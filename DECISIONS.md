# Decisions

## 2026-10-19 — De-AI the shared kit and build the first paper mock-up

**What:** Removed the generated-page fingerprint from `sites/core` (pill radii,
gradient sheen, hover lift, glow shadows, hero wash, backdrop blur, pulsing
dots, reveal-on-scroll, striped placeholders), added the `plumbing-paper` token
preset, and built `sites/smp-plumbing` on it. `check-mockup.mjs` now fails the
shared kit on gradients/shadows/pill radii and warns on page stylesheets.
**Why:** The core stylesheet was where the tells lived, so fixing one page would
have left them on every future one. Paper + serif was chosen over another dark
palette because the existing dark plumbing preset already owns "emergency at
9pm"; the pitch needs a direction that does not look like a SaaS landing page.
A page-local `page.css` was added because the theme contract is tokens only.
**Watch:** `aplus-auto/shop.css` still triggers the three kit warnings and needs
migrating. The SMP target is unverified: call the number before delivery. Also
fixed while building: the shared `.ruled-row` mobile grid put the title in a
2rem track and overlapped every service on a phone.

## 2026-10-19 — Published email becomes a first-class outreach channel

**What:** `scraper/audit.py` now runs `scraper/contact.extract` over the page it
already fetched; the address lands in `AuditResult.evidence["email"]`, a new
`Email` CSV column, and the queue's `Lead`. `parse_leads.py` treats that address
as a channel and prefers email copy (with a reply-to-unsubscribe line) over cold
text.
**Why:** The lead list was phone-only on 985 of 1,165 rows, but a cold call
interrupts where a CAN-SPAM email does not. The address is taken only from the
business's own published markup, so nothing is guessed. Considered scraping a
second `/contact` page, but that multiplies live fetches across the whole queue
for a marginal yield; homepage extraction was the honest, cheap first step.
**Watch:** Three false-positive classes were found while wiring this and are now
pinned by tests: "at" inside `dataLayer`/`urgentcarelocations`, a payment
processor's address on the prospect's page (off-site corporate mailboxes are
dropped, free mailboxes kept), and a viewport tag without `width=device-width`
being called a missing tag. `export_to_crm.py` does not yet carry the new column.

## 2026-10-20 — Replace hardcoded mockups with a prospect-driven engine

**What:** Added `web/`, a SvelteKit 5 app that reads `LocalOutreachProspect`
records, generates clinic content, classifies a theme from the industry, and
routes tenants by hostname. Booking posts through a server proxy.
**Why:** Hardcoding one client in product code does not scale and hid myhairloss
details in every future preview. A pure generator keeps the scraped record as
the only source and lets the same routes serve every prospect; SvelteKit was
chosen over a static template because host routing and the booking proxy need a
server. Theme classification uses industry keywords rather than a manual field
so new prospects do not need hand-tuning.
**Watch:** Booking returns 503 until `BOOKING_WEBHOOK_URL` and `BOOKING_API_KEY`
are bound; that is intentional, not a placeholder. `web/prospects/*.json` are
real business records. Preview pages are noindex by default and only the
`?prospect=` selector can switch tenants locally. Add a new prospect as JSON,
then run check/test/build.

## 2026-10-20 — Adopt Slag guardrails as the completion gate
**What:** Installed the local `slag` CLI, exposed `/slag-*` globally, added the Slag MCP server, wired `typecheck`/`test`/`build` into `slag.config.json`, and ignored the retired `sites/` kit. Moved the archived kit docs to `sites/README.md`.
**Why:** The guardrail is only real if the audit sees the app and fails on evidence, not vibes. `sites/` is explicitly not built or deployed, so auditing it created noise instead of protecting product code.
**Watch:** Audit is down from 27 errors to 4. The remaining `fact-drift` errors are structural: the deployable app is nested in `web/`, D1 is used via Worker bindings with no driver dependency, Cloudflare Access lives at the edge rather than in app auth code, and the schema exists only as SQL migrations. `slag gate` will fail until those are either implemented or the facts are revised with Jake.

## 2026-10-22 — White-label freelance machine: multi-vertical prospects + navigable admin + scraper wiring
**What:** Seeded 19 real prospect records from `leads.csv` into `web/prospects/` spanning HVAC, roofing, restaurant, automotive, plumbing, dental, veterinary, retail, pest, pool, fitness, electrical, locksmith, landscaping, moving, painting, construction, window, and salon verticals. Rewrote `web/src/routes/admin/+page.svelte` as a tabbed dashboard with Pipeline, Prospects, Audits, Pitches, Previews, Bookings, and Job Runs tabs — full CRUD over every entity from the `admin.console` fact. Added `web/src/routes/api/admin/import-leads/` (POST imports all 1,165 CSV leads into D1) and `web/src/routes/api/admin/scrape/` (POST triggers `run_scraper.py`). Added `web/wrangler.toml` binding D1 as `DB` and applied migrations locally. Imported all 1,165 leads into local D1 with zero errors.
**Why:** The engine was running on a single prospect (`royal-kutz`) and the admin only showed prospects + bookings. To serve "any business" and "expand ALOT," every vertical needs a navigable record, pitch, and mockup — all reachable from one admin portal. The scraper must be triggerable from the same UI so the pipeline is scraper → D1 → admin → pitch → mockup, not disconnected tools.
**Watch:** `web/` is untracked in git — nothing under it appears in `git log`/`git diff`. The dev server runs on port 5175 (5173/5174 were in use). Booking returns 503 until `BOOKING_WEBHOOK_URL`/`BOOKING_API_KEY` are bound. `slag gate` still fails on structural fact-drift (nested app root, D1 binding without driver dep, edge-only Access auth, migrations-only schema) — revise facts or implement before claiming done.

## 2026-10-22 — Per-vertical theme system: every category gets its own design language
**What:** Replaced the 3 shared generic themes (`clinical-trust`, `premium-luxury`, `modern-wellness`) with 13 vertical-specific themes, each a complete design system with distinct typography, color, geometry, shadow, and chrome. Built `web/src/lib/data/vertical-themes.ts` (theme token definitions per vertical), rewrote `web/src/app.css` with vanilla CSS `[data-theme]` blocks (zero dependencies, zero shared startup tropes), rewrote `web/src/lib/data/themes.ts` to expose vertical themes, updated `web/src/lib/content/engine.ts` to resolve theme via `verticalThemeForKind(kind)`, updated `web/src/lib/verticals/meta.ts` to map each vertical to its theme ID, updated `web/src/hooks.server.ts` to set `data-theme` on the HTML element per tenant, and updated `web/src/app.html` JS bootstrap for the new theme names. Hair restoration → `hair-restoration-clinical`, SMP → `smp-ink`, laser → `laser-precision`, salon → `salon-wellness`, restaurant → `restaurant-luxury`, automotive → `automotive-industrial`, roofing → `roofing-storm`, hvac → `hvac-service`, plumbing → `plumbing-emergency`, electrical → `electrical-circuit`, dental → `dental-clinical`, veterinary → `veterinary-warm`, retail → `retail-boutique`, unmatched → `general-honest`.
**Why:** Three shared themes read as AI-slop cookie-cutter. Business owners buying a $1,200 site need their category to look distinct — a hair transplant clinic should not look like a roofing company or a restaurant. Each vertical theme is a complete design system, not just a color swap. Vanilla CSS is a hard requirement; no Tailwind, no shared component library, no gradient sheens, no pill radii, no hover lift.
**Watch:** Old theme names (`clinical-trust`, `premium-luxury`, `modern-wellness`) no longer exist — any prospect record or DB row storing them will fall back to `classifyProspectTheme` which assigns the correct vertical theme automatically. Tests updated to reference new theme names.

## 2026-10-30 — Swap raw fetch for the official Resend SDK; quiet slag audit
**What:** Replaced hand-rolled `fetch('https://api.resend.com/emails')` in `/api/checkup` with the official `resend` npm SDK (added to `web/package.json`), and cleaned up README wording ("bigint" typo → "preview site") plus three slag suppressions.
**Why:** slag flagged the README's Resend claim as claim-without-implementation because it audits dependency declarations against the root directory only (the app is nested in `web/`); shipping the SDK rather than suppressing the claim makes the doc claims verifiable. Two suppressions remain (SDK location note + the auditor's own "coming soon" detection phrase in audit.ts) — both non-security rules with on-line reasons.
**Watch:** Nothing functional changed, but note `npm warn install-scripts` on install ( normale for this setup). Re-run `npx slag verify` + `npx slag gate` before any future claim of done.

## 2026-10-31 — Root-cause: Pages project never built the app; fixed .gitignore + build config
**What:** Discovered the stlouiswebmaster Pages project was deploying raw repo files (empty build_command/destination). First CI build failed: `.gitignore`'s bare `data/` pattern also matched `web/src/lib/data/`, so themes.ts/agency.ts etc. were never committed. Anchored the pattern to `/data/`, committed the four missing files, set project build_config (root `web`, `npm ci && npm run build`, dest `.svelte-kit/cloudflare`) and retried.
**Why:** The "restore db.ts" incident and this were the same class of bug: files existing locally but never reaching git. The bare-glob ignore was easy to miss because local builds always passed.
**Watch:** Landing now serves 200 on webrehabstl.com/www; /api/checkup returns 503 until `RESEND_API_KEY` + `BOOKING_FROM_EMAIL` are set as Pages production env vars. Any future "works on my machine" failure on this repo: first run `git ls-files web/src` from a fresh clone and diff real builds, not local ones.

## 2026-10-31 — Locked roadmap: landing overhaul + two-proof IA + hustle-machine phases
**What:** Jake approved the plan: rebuild the agency landing with motion/interactive components (audit demo, ticker, stats, stepper, gallery, hardened form), add /work (production client results) and /designs (template catalog + budget packages) as separate proof surfaces wired to real generated mockup previews, port the evidence-driven pitch engine + urgency sorter from parse_leads.py into the TS app, and add a full SEO/trust layer (robots fix for agency host, ads.txt, security.txt, sitemap, JSON-LD, OG).
**Why:** 88 measured leads are sitting in leads.csv while the site tells instead of shows; /work and /designs are separate on purpose — paid-custom vs budget-buy are different conversations. Manual review of checkups first so a brand-new sender domain doesn't burn reputation on auto-sends.
**Watch:** Still blocked on two facts from Jake: the /work client URL list and /designs package pricing + buy flow (Stripe vs form). Those two pages get built only when answered; no dead links in the nav until then.

## 2026-10-31 — Phase 1 landing overhaul shipped locally (not yet deployed)
**What:** Rebuilt the agency landing: sticky blurred header, drifting grid hero, real-check-name ticker marquee, interactive audit demo widget (steps through actual check labels/penalties from lib/server/audit.ts, labeled simulated), 38-point/458-sites stats band, hover-stepper process, 6 problem cards, split checkup section with timeline, one-line footer. Added honeypot + in-memory 5/hour IP rate limit + bait-accepted response on /api/checkup; aria-live alert on the form.
**Why:** Landing was all text and no signal. Stats are measured (38 distinct check codes counted from audit.ts; 458 leads.csv rows; demo penalties are the engine's real ones), so the "show, don't tell" shift stays inside the no-invented-facts guardrail. Motion is pure CSS/Svelte (no deps) and every animation is disabled under prefers-reduced-motion.
**Watch:** Not committed yet - committing/pushing deploys to prod automatically (wait for Jake). Boot: honeypot rate-limit state is per-isolate (auto-reset on redeploy) - good enough for now, CF WAF rule is the Phase 4 upgrade.

## 2026-10-31 — Agency palette, comparison table, host SEO, state tracking
**What:** Landing gets its own dark OKLCH token block scoped to `.page` (tenant previews keep vertical themes). Added a "What gets replaced" table with qualitative-only rows. Agency host now serves real robots.txt, sitemap.xml, /.well-known/security.txt and ProfessionalService JSON-LD instead of 404ing. Added STATE.md + state.json.
**Why:** Dark palette comes from Jake's edge-first brief but stays inside SvelteKit/D1; scoping tokens avoids touching the vertical theme registry and its tests. Comparison table is qualitative because no competitor timings were measured. Robots/sitemap were a live 404 on webrehabstl.com, which blocks indexing outright.
**Watch:** Palette choice is visual taste, not verified; revert by deleting the `.page` token block. security.txt Expires is hardcoded to 2027-10-31 and must be bumped.

## 2026-11-03 — Remove stale wrangler.toml and align Pages project name
**What:** Deleted `web/wrangler.toml` (empty `database_id`, conflicting `local-outreach-engine` name) so the adapter reads the canonical `web/wrangler.jsonc`. Renamed that config and the `deploy` script from `clinic-engine` to `stlouiswebmaster`, the actual Pages project.
**Why:** Two wrangler configs with different names/DB ids made local builds and deploys disagree with production; `wrangler pages deploy --project-name clinic-engine` targeted a project that does not exist. One config with the real project name removes that ambiguity.
**Watch:** Deploy now targets `stlouiswebmaster` directly; the GitHub integration remains the normal path. Checkout/`npm run deploy` no longer creates a stray `clinic-engine` project.

## 2026-11-04 — Agency proof surfaces + lead hardening shipped locally
**What:** Rebuilt the agency site around approved proof: `/work` (myhairloss.com, Angie Viefhaus, Kanan E), `/designs` with a request-a-quote form and no prices, `/services` plus six service pages, agency `/privacy`, dark/light palette toggle, and a landing with proof strip, sample 38 checks, about, FAQ, and phone CTA. Added `/api/quote`, shared `leadEmail`/`rateLimit`, and changed `/api/checkup` to persist first and return 202 when email is unavailable.
**Why:** Jake confirmed the open facts: all lead goals, those three clients, quote-only designs, both palettes, and the public phone. Quote-only avoids inventing prices; persist-first keeps leads in D1 when Resend is down or unconfigured.
**Watch:** Production still has no `RESEND_API_KEY`/`BOOKING_FROM_EMAIL`, so checkup and quote email show as not sent until Jake sets them. Work screenshots are real but localized; outbound client links must stay https. No commit or push yet — review first.

## 2026-11-05 — Resend key installed as a Pages secret; domain still unverified
**What:** Set `RESEND_API_KEY` and `BOOKING_FROM_EMAIL` (`Web Rehab STL <hello@webrehabstl.com>`) as production secrets on the `stlouiswebmaster` Pages project. Verified the key against the Resend API: `webrehabstl.com` exists but is `failed`; the DKIM TXT, `send` MX, `send` SPF TXT, and `rsend` CNAME records are absent from DNS.
**Why:** Jake supplied a fresh key, and these were the last app-side blockers for lead email. The Wrangler token lacks DNS write, so the records must be added from a token or dashboard with DNS access.
**Watch:** No deploy happened (per the local-only instruction), so live code is unchanged. Email stays unsent until the four DNS records are published and the domain verifies. The key was pasted in chat — rotate it after setup and update the secret.

## 2026-12-30 — Restore Jake's agency theme engine and emblem
**What:** Replaced the PR #15 tan/orange Playfair/Jakarta agency look with a five-theme engine (Nocturne, Matrix, Cyan, Paper, Blueprint) upgraded from pwnhaus and site-rehab-stl. Added a pre-paint bootstrap, persistent theme dock, the PR #12 mended-signal emblem restyled per theme, Jake's approved headshot, and the HeroScene wireframe with cursor-drift, touch, reduced-motion, and lazy Three.js loading. Instant report, estimator, rate limiting, `.info` redirect, tenant previews, and admin are unchanged.
**Why:** Jake rejected the merged redesign and asked for the previously discussed alternative vibe and theme engine. HeroScene and HeroThree never moved the mesh away from the cursor, so drift was added on top of his component.
**Watch:** Do not merge until Jake approves. Master deploys to production.
