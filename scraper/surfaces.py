"""Optional presence files and metadata -- observations, not defects.

These checks describe what appeared in the fetched HTML or at a conventional
root path. They are not requirements, do not affect website health or lead
qualification, and must not be turned into prospect-facing defect claims.

Only a clean 404/410 establishes that a root file was absent. A timeout,
refused connection, bot block, or 5xx means the check did not find out.
"""

from __future__ import annotations

import re
from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass, field
from urllib.parse import urlparse

from .http_client import fetch_page

# Relative path -> what it is for, and the sentence to use if it is missing.
# The sentence is a fact about the file, not an opinion about the business.
TEXT_SURFACES: dict[str, dict[str, str]] = {
    "robots.txt": {
        "label": "No robots.txt at site root",
        "why": "optional crawler instructions",
        "quote": (
            "I didn't find a robots.txt file at the site root. This is optional; "
            "crawling may still be controlled by page metadata and other signals."
        ),
    },
    "sitemap.xml": {
        "label": "No sitemap.xml at site root",
        "why": "optional page discovery file",
        "quote": (
            "I didn't find a sitemap.xml file at the site root; search engines "
            "may still discover pages through links and other signals."
        ),
    },
    ".well-known/security.txt": {
        "label": "No security.txt contact file",
        "why": "optional published vulnerability-reporting contact",
        "quote": (
            "I didn't find a security.txt file at the standard location. It is "
            "optional and mainly useful when a business maintains a security contact."
        ),
    },
}

# Cheap HTML features that are polish rather than breakage. Same zero-penalty
# rule as the files above.
META_CHECKS: dict[str, dict] = {
    "canonical": {
        "pattern": re.compile(r'rel\s*=\s*["\']canonical', re.I),
        "label": "No canonical URL",
        "quote": (
            "I didn't find a canonical link tag in the fetched HTML; this may be fine "
            "for pages with one intended URL."
        ),
    },
    "og_image": {
        "pattern": re.compile(r'property\s*=\s*["\']og:image', re.I),
        "label": "No social preview image",
        "quote": (
            "I didn't find an Open Graph image tag in the fetched HTML; social "
            "platforms may choose a fallback image."
        ),
    },
    "og_title": {
        "pattern": re.compile(r'property\s*=\s*["\']og:title', re.I),
        "label": "No Open Graph title tag",
        "quote": (
            "I didn't find an Open Graph title tag in the fetched HTML; platforms "
            "may use the page title or another fallback."
        ),
    },
    "og_description": {
        "pattern": re.compile(r'property\s*=\s*["\']og:description', re.I),
        "label": "No Open Graph description tag",
        "quote": (
            "I didn't find an Open Graph description tag in the fetched HTML; "
            "platforms may use other page text as a fallback."
        ),
    },
    "json_ld": {
        "pattern": re.compile(r'application/ld\+json', re.I),
        "label": "No structured data",
        "quote": (
            "I didn't find JSON-LD structured data in the fetched HTML; search engines "
            "may still use visible content and other sources for business details."
        ),
    },
}


@dataclass
class Surface:
    """One presence file, and what we actually learned about it.

    Three states, not two, and the third one is the important one. A timeout, a
    refused connection and a bot block all look like "no file" if you only
    record yes/no -- which is how a large roofing company with a perfectly good
    robots.txt got told it had none. ``absent`` is only ever set on a clean 404.
    """
    path: str
    present: bool = False
    absent: bool = False       # confirmed 404/410 -- safe to state as a fact
    status: int | None = None
    note: str = ""
    body: str = ""


@dataclass
class SurfaceReport:
    files: dict[str, Surface] = field(default_factory=dict)
    meta: dict[str, bool] = field(default_factory=dict)

    @property
    def missing(self) -> list[str]:
        """Files confirmed absent by a clean 404/410 response."""
        return [path for path, surface in self.files.items() if surface.absent]

    @property
    def unknown(self) -> list[str]:
        """Files whose presence could not be established."""
        return [
            path for path, surface in self.files.items()
            if not surface.present and not surface.absent
        ]

    def has(self, path: str) -> bool:
        s = self.files.get(path)
        return bool(s and s.present)


def origin_of(url: str) -> str:
    """scheme://host for a URL, which is where presence files actually live.

    Resolving them against the current page instead is a quiet, expensive bug:
    a check run on https://example.com/service-areas/st-louis/ asked for
    /service-areas/st-louis/robots.txt, got a confident 404, and reported a
    roofing company with a working robots.txt as having none.
    """
    parsed = urlparse(url if "//" in url else f"https://{url}")
    if not parsed.scheme or not parsed.netloc:
        return ""
    return f"{parsed.scheme}://{parsed.netloc}"


def check_text_files(url: str, timeout: int | None = None) -> dict[str, Surface]:
    """Fetch each presence file once. Never raises, never blocks.

    Only a clean 404 counts as "not there". A timeout, a refused connection, a
    bot block and a 5xx all mean *we did not find out*, and saying "you have no
    robots.txt" on the strength of a failed request is how a roofing company with
    a perfectly good robots.txt ended up on a list of things to fix. Those cases
    come back with neither ``present`` nor ``absent`` set, and the caller stays
    quiet about them.

    Fetched in parallel: three sequential requests per site turned a ten-second
    audit into a minute, and one slow host stalled every site behind it.
    """
    paths = list(TEXT_SURFACES)
    out: dict[str, Surface] = {p: Surface(path=p) for p in paths}
    base = origin_of(url)
    if not base:
        return out

    def probe(path: str) -> tuple[str, Surface]:
        surface = Surface(path=path)
        try:
            page = fetch_page(f"{base}/{path}", timeout=timeout)
        except Exception as exc:  # a missing file must never fail the audit
            surface.note = f"{type(exc).__name__}"
            return path, surface

        surface.status = page.status
        body = (page.html or "").strip()

        if page.status is not None and 200 <= page.status < 300 and body:
            # Guard against soft-404s: plenty of hosts answer 200 with a
            # "page not found" body, which would read as a real robots.txt.
            head = body[:400].lower()
            if "404" not in head and "not found" not in head and len(body) > 20:
                surface.present = True
                surface.body = body[:2000]
        elif page.status in (404, 410):
            surface.absent = True
        else:
            surface.note = page.error or f"HTTP {page.status}"
        return path, surface

    with ThreadPoolExecutor(max_workers=len(paths)) as pool:
        for path, surface in pool.map(probe, paths):
            out[path] = surface
    return out


def check_metadata(html: str) -> dict[str, bool]:
    """Boolean map of the polish-level HTML features."""
    return {key: bool(spec["pattern"].search(html)) for key, spec in META_CHECKS.items()}


def robots_blocks_everything(body: str) -> bool:
    """True for a robots.txt that disallows the entire site.

    Worth catching loudly: a business that has paid someone to block crawlers,
    or shipped a security setting meant for staging, has quietly removed
    itself from every search engine.
    """
    disallow_all = re.search(r'^\s*disallow\s*:\s*/\s*$', body, re.I | re.M)
    if not disallow_all:
        return False
    # A wildcard User-agent followed by Disallow: / is a real pattern in
    # development. Ignore it if the file also opens everything up for somebody.
    allows = re.search(r'^\s*allow\s*:\s*/\s*$', body, re.I | re.M)
    return not allows
