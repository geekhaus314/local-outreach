# WebRehabSTL / Local Outreach — Session Handoff

Updated: 2026-12-16

## Operating rules
- Optimize for paid work, qualified conversations, and long-term credibility—not activity or cosmetic output.
- Use evidence-first claims. If a check is blocked or inconclusive, classify it for human review.
- Commit and push completed changes on feature branches. Open/update PRs. Keep production, DNS, Cloudflare settings, and live cutovers unchanged unless explicitly required for a safe, authorized release.
- Avoid repeated polling and repeated repository discovery. Inspect once, act, validate once, report the exact state.
- Never fabricate client logos, testimonials, revenue, metrics, biography, dates, or credentials.

## Current project branches

### Local Outreach
- Repository: https://github.com/geekhaus314/local-outreach
- Branch: `feat/evidence-first-lead-qualification`
- PR: https://github.com/geekhaus314/local-outreach/pull/14
- Latest observed head: `70b459f823eaab13ce6cb123419097aaf3be16f9`
- Cloudflare Pages preview build: **successful**
- Preview: https://ae625535.stlouiswebmaster.pages.dev
- Branch preview: https://feat-evidence-first-lead-qua.stlouiswebmaster.pages.dev
- Production remains on the existing `master` deployment. Do not switch production.
- PR remains draft/open; not merged.
- Azure Pipelines on the latest observed head: Python 3.10 failed (2 errors / 2 warnings); Python 3.8, 3.9, 3.11 were still running when last checked. A fresh all-green CI result has NOT been verified. Azure DevOps logs require Microsoft sign-in.
- Main work: inconclusive network checks, missing listing URLs, redirects, and ambiguous business identity are not presented as verified website defects; review-required leads are kept out of opportunity rankings; optional growth signals are not treated as proof of poor quality; outreach copy is made neutral when evidence is inconclusive.
- Continue by inspecting the failing Python 3.10 annotations/logs once the run completes, fix only evidenced failures, push, and validate. Do not merge while CI is failing or unresolved.

### WebRehabSTL redesign
- Repository: https://github.com/geekhaus314/site-rehab-stl
- Branch: `feat/founder-forward-redesign`
- PR: https://github.com/geekhaus314/site-rehab-stl/pull/7
- Latest observed head: `9868228541b319566160b99ad4980e99aec6f1e7`
- PR remains draft/open; not merged.
- Direction: hybrid studio identity with a prominent real founder; restrained motion; reduced-motion accessibility.
- Existing branch references `/about/jake-viefhaus.webp` as the founder portrait. User has now also supplied a portrait image in this conversation; decide whether to replace/use it only after confirming the exact asset is copied into the repository and previewed. Do not invent bio details.
- Cloudflare Workers Builds preview was previously blocked by an authentication error. No production domain or settings changed. A Cloudflare dashboard browser inspection was initiated but was not confirmed complete; do not repeatedly poll it without a specific need.

## Resume and professional presence

### Resume URL findings
- HTML resume is available at https://pwn4g3.pages.dev/resume
- The page currently titles itself “Jake Viefhaus (pwn4g3) — Full-Stack Developer for Hire”.
- The linked PDF URL https://pwn4g3.pages.dev/resume/resume.pdf returned **404** during this session. Fix the link or generate/publish the PDF before directing employers to it.
- Resume content retrieved from the HTML page:
  - Headline: IT Support & Networking — Computer Science Student.
  - Summary: IT support/networking-focused CS student in Florissant; Windows/Linux/macOS; networking fundamentals, DNS/domain administration, production infrastructure; pursuing a B.S. in Computer Science (Cybersecurity Engineering Concentration).
  - Skills include Windows, Ubuntu/Debian, macOS, Kali, TCP/IP, DNS, routing/switching, Wi-Fi, Cloudflare Pages/Workers/DNS/Wrangler, R2, D1, OWASP Top 10, Nmap, Burp Suite, nuclei, Python, Bash, PowerShell, JS/TS, Java, SQL, Git/GitHub, GitHub Actions, Docker.
  - Experience is listed under two generic “Independent” headings without dates or distinct role titles. This weakens credibility and chronology.
  - Strong documented claims include operating a 16-service Cloudflare Workers backend, 11 D1 migrations, multi-tenant B2B/B2C wholesale e-commerce infrastructure covering 100+ SKU categories, production DNS/deployment/uptime work, and authorized vulnerability research.
  - Education lists Webster University (transferring from CTU; expected graduation 2029) and CTU coursework/Dean's List.
- Rewrite should target two versions: (1) IT Support / Systems / Network Technician / Junior Cloud Operations; (2) Junior Full-Stack / Cloudflare Platform / Automation Engineer. Lead with measured production outcomes and real client systems, not an inflated “senior full-stack” identity. Keep exact dates, job titles, scope, and education status accurate.
- Do not add metrics that are not verifiable. Gather missing employment dates, role titles, project ownership/contribution details, and current school/degree status from the user or records before finalizing.
- LinkedIn connector search identified: https://www.linkedin.com/in/webrehabstl
- LinkedIn is not signed in through the available browser profile. Public connector search by Jake Viefhaus found this URL, but profile contents have not yet been inspected. For a thorough review, connect LinkedIn in the browser and then inspect the profile. Do not assume profile contents from the URL alone.

## Lead notification requirement

User wants an immediate notification whenever someone submits a form, requests a free audit, or contacts WebRehabSTL.

- A current tenant booking handler exists at `web/src/routes/api/booking/+server.ts`. It validates form input, persists a booking to D1, then calls a tenant-configured webhook using environment variables. This appears to be a booking endpoint for tenant demo/client sites, not yet proof that WebRehabSTL's own free-audit form is monitored.
- A booking webhook failure currently returns an error after the request is already persisted. Preserve durable intake and implement a notification outbox/retry pattern so a notification outage does not lose a lead or mislead the visitor.
- Next: locate the WebRehabSTL free-audit/contact form routes and confirm every intake path writes to D1. Add one centralized event notification service with:
  1. durable event record (request ID, event type, timestamp, source/page, consent, delivery state);
  2. immediate owner email using existing Resend configuration;
  3. optional Discord webhook and Telegram bot delivery via server-side secrets;
  4. retry/backoff and deduplication; never expose bot tokens/webhook URLs in client code;
  5. an admin inbox/count of new, notified, failed, and unread leads.
- Do not install Firebase solely for notifications unless the existing Cloudflare/D1 + Resend + optional messaging webhook path proves inadequate. No messaging credentials or recipient chat IDs have been configured or verified yet.
- After implementation, submit test leads only in a staging/preview environment; never create fake live leads or message real channels without explicit test-target configuration.

## Income-first next actions (ordered)
1. Fix and verify the resume PDF URL; produce a truthful, quantified two-track resume.
2. Inspect the LinkedIn profile after the user connects it; align headline, About, Featured, projects, and experience to the two job tracks.
3. Make WebRehabSTL intake observable: verify every form path, persist leads, and notify the owner.
4. Make Local Outreach evidence-first PR pass CI; validate sample leads with known good sites and known real failures; do not bulk-send outreach.
5. Finish the founder-forward WebRehabSTL preview and conversion improvements; only then consider production release.
6. Create a focused weekly job/outreach pipeline with tracked applications, targeted local prospects, follow-ups, and booked conversations.

## Known scope boundaries
- `local-outreach` is currently the Cloudflare Pages production-serving repository/project for webrehabstl.com. `site-rehab-stl` is a separate intended redesign repository/project. Do not assume it is the production origin or switch domains.
- `slagtech-agent-control` remains a separate public npm package. Site-specific policy config stays local to the site repository; do not claim npm release until published.
- No production deployment, DNS switch, outreach send, or paid purchase was performed as part of this handoff.
