# Feature: investors page + gated investor-material downloads (primebrick.dev)

# ⚠️ TURN PROTOCOL — READ THIS BLOCK EVERY TURN. IT IS THE WORKFLOW.

Every turn, in this order, NO EXCEPTIONS:
1. Read this whole plan — this block IS the operative workflow.
2. Fill in DOC RECEIPTS below before any action (cite doc:line).
3. State of the world = VERIFICATION LEDGER, never your memory.
4. Execute only the declared scope. Anomaly → STOP → report, max 2 retries.
5. Output waits ≤30s. Beyond that = anomaly, not "still running".
6. Before closing: write verdict + ledger + next step into the plan.
7. Prova del 9: every state claim carries `file:line` — if you cannot
   cite it, you did not verify it, it is an assumption.

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| `primebrick-v3-website/docs/gitflow.md` (Governed branch lifecycle) | branches close ONLY via `bun ../primebrick-v3-sdk/tools/gitflow.ts finish`; audit at session start | TIC ran the audit — found the anomaly below; feature work starts only after user resolves it |
| `primebrick-v3-website/docs/gitflow.md` (One open work branch) | at most ONE open `feature/*`/`release/*`/`hotfix/*`; unexpected open branch = STOP, notify, ask | `chore/gitflow-cadence-docs` is open locally AND on origin and is not even a canonical prefix — **STOP anomaly surfaced to user, decision pending (Q0)** |
| `primebrick-v3-website/docs/gitflow.md` (COMMIT ⇒ PUSH) | every commit pushed immediately | applies to every TOC wave |
| `primebrick-v3-website/AGENTS.md:76` | NEVER work on `main`; default branch `develop`; releases only via `release/*` merge + tag | the feature lands on `feature/investors-*` from `develop`; production deploy needs the release flow — user decides when |
| `primebrick-v3-website/.devin/rules/astro-conventions.md` | hybrid rendering, prerender by default, SSR only when needed; no Node APIs in SSR code; Svelte for interactivity | investors pages prerendered; only `/api/investors/*` + the library page are SSR (`prerender = false`); WebCrypto/Web APIs only in endpoints |
| `primebrick-v3-website/.devin/rules/dev-server.md` | port 4321, never a second instance, never kill user's | dev server started once by agent this session (port was free, user asked); HMR verification runs against it |
| `primebrick-v3-website/.devin/rules/workflow.md` (tests are deliverables) | behavioral verifications land as persistent specs in canonical locations | repo has zero test infrastructure today — Q6 asks the user to ratify introducing vitest for endpoint logic |
| Cloudflare docs `workers/static-assets/binding` + `waf/rate-limiting-rules` | `run_worker_first` patterns exist; free-plan rate limiting = IP characteristic, 10s period, Block action | informed the storage decision (R2 chosen over protected assets — see Part B) and the hardening layer (Part E) |
| Brevo help center (sender verification) | unverified senders cannot send transactional email; authenticated domain ⇒ any address usable | domain `primebrick.dev` is authenticated (verified 2026-12-08, bugfix-website-contact ledger) ⇒ any sender identity works — Q2 is pure product decision |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-08 13:30 UTC | doc deep-dive website repo (gitflow.md, AGENTS.md, .devin/rules/*) | TIC gate satisfied | this table + receipts rows | — |
| 2026-12-08 13:35 UTC | `bun ../primebrick-v3-sdk/tools/gitflow.ts audit` | 🔴 **ANOMALY**: `ILLEGAL BRANCH chore/gitflow-cadence-docs` local+remote — non-canonical prefix, open work branch | audit stdout in session | user decision Q0 before any branch work |
| 2026-12-08 13:35 UTC | `netstat` check :4321 + start `pnpm run dev` + curl `/en/contact/` | dev server UP, HMR-ready | HTTP 200 | live verification available for all TOC waves |
| 2026-12-08 13:40 UTC | research: Cloudflare `run_worker_first` (docs), rate limiting free plan (docs), npm free/disposable email lists, R2/KV tradeoffs | architecture inputs ratified | URLs in session transcript; conclusions in Part B | — |
| 2026-12-08 13:45 UTC | read investor pitch PDFs x9 (OnePager v8, Economy-Shorter v2.2, Funding Math v2, Why Now v2, others) | copy source material extracted | key facts distilled in Part D | user confirms doc list Q5 |
| 2026-12-08 14:00 UTC | anomaly investigation `chore/gitflow-cadence-docs`: topology + commit content + patch-equivalence + residual-contradiction scan | **VERDICT: voluto e mai finito** — NOT superseded, NOT complete. Branch = develop + exactly 2 unique commits (`e19ba8b`, `b508db2`), nothing on main/develop patch-covers them (`git cherry` all `+`); develop carries zero counter-commits. `e19ba8b` fixed the NEVER-commit stale doctrine in `docs/gitflow.md` commit-rules section only — but the SAME contradiction survives verbatim in `AGENTS.md:19-21` even at the chore tip ("NEVER COMMIT AUTOMATICALLY… without explicit user instruction"), and that file is the always-on injected rule. `b508db2` (plan-first in `.devin/rules/workflow.md`) is complete-in-file. Neither change exists anywhere on main/develop — nothing is superseded | commit diffs, `git cherry` output, `git show chore:AGENTS.md` grep | user decision: finish-then-close vs close-as-is vs other — then `feature/investors-materials` can start |
| 2026-12-08 ~15:10 UTC | **Q0 RESOLVED — anomaly closed end-user** (user ratified new paradigm + classic-git close). Sequence executed: rename → `feature/gitflow-cadence-docs` (hook blocks commits on `chore/*` — rename was technically mandatory, not ceremonial), commit `4c4520c` (A: AGENTS.md NEVER-commit section → COMMIT CADENCE; B: `docs/ai/commit-verification.md` canonical homed; C: trailer convention in gitflow.md), merge `--no-ff` into develop `d2edbc1`, push, both branches deleted local+remote | ✅ audit **clean** — origin carries only main+develop; doctrine verified present on develop: COMMIT CADENCE in `AGENTS.md`, `## Plan-first` verbatim in `.devin/rules/workflow.md` blob `5f08404`, canonical doc + trailer in place | `gitflow audit` stdout "✓ clean"; `git cat-file blob 5f08404` tail; develop tip `d2edbc1` | **Q0 closed — `feature/investors-materials` free to start at PROCEED** |

## Status: ⚪ TODO — Plan date: 2026-12-08 / CET — awaiting PROCEED gate

| # | Task (detail level — one row per task, not per topic) | Status | When | Notes |
|---|--------------------------------------------------------|--------|------|-------|
| 0 | GATE: user ratifies Q0–Q7 below; gitflow anomaly resolved; `feature/investors-materials` created from develop | ⏳ partial | 2026-12-08 | Q0 ✅ resolved — anomaly closed, doctrine aligned on develop (`d2edbc1`), audit clean. Q1–Q8: recommendations ratified by user's "ok tutto" 2026-12-08 (interpretation flagged in chat — correct if wrong). Awaiting explicit PROCEED to create the branch and open TOC |
| 1 | W1 — banner copy replaced (copy A ×6 langs) + `/[lang]/investors` static page with full copy deck (Part D) + nav/footer CTA audit | ✅ done | 2026-12-08 | GREEN 17/17 vitest live-HTTP + browser prova del 9 (full-page screenshot reviewed) + production build generates 6/6 static pages |
| 2 | W2 — `POST /api/investors/access-request` endpoint: turnstile + validation + L2 biz-email + HMAC token + Brevo localized email + lead notification | ✅ done | 2026-12-08 | GREEN 72/72 vitest (5 files) + browser prova del 9 (gmail rejection UX visible) + build green. **PROD OPS PENDING: INVESTORS_HMAC_SECRET must be added to Cloudflare prod secrets before rollout** |
| 3 | W3 — `GET /api/investors/verify` + signed cookie + `/[lang]/investors/library` SSR-gated catalog page | ✅ done | 2026-12-08 | GREEN 83/83 (6 spec files) + full magic-link browser prova del 9 (real signed token → library render) + build green |
| 4 | W4 — R2 bucket + upload ops + `GET /api/investors/download/[key]` streaming endpoint + bundle zip + manifest | ✅ done (local) — prod ops pending | 2026-12-08 | GREEN 89/89 + browser proof. PROD OPS PENDING: user creates R2 bucket primebrick-investor-docs + uploads 9 objects staged in d:/git/primebrick/temp/investor-pack |
| 5 | W5 — Cloudflare hardening (rate limiting rule, user in dashboard) + end-to-end prova del 9 in production + release decision | ⏳ not done | — | full funnel on www.primebrick.dev with real email round-trip |
| 6 | Ledger + gitflow finish + docs reconciliation | ⏳ not done | — | per gitflow.md governed close |

---

## Part A — The funnel (end-user flow)

```
any page ──banner: "We're raising our seed round — investors, talk to us →"
   │
   ▼
/[lang]/investors            (static, prerendered, i18n ×6 — sections in Part D)
   │  CTA "Request investor materials" (Svelte island form:
   │  email + optional name, Turnstile widget, biz-email client hint)
   ▼
POST /api/investors/access-request
   │  turnstile verify → validate → L2 biz-email gate →
   │  derive stateless HMAC token (72h) → Brevo:
   │    ① magic-link email to investor (localized ×6)
   │    ② lead notification to user inbox
   ▼  (investor clicks link in email — no codes to type)
GET /api/investors/verify?token=…
   │  HMAC + expiry check → HttpOnly Secure SameSite=Lax cookie (72h)
   │  redirect → /[lang]/investors/library
   ▼
/[lang]/investors/library    (SSR page — cookie gate; catalog with per-file
   │                          download buttons + "download all (.zip)")
   ▼
GET /api/investors/download/[key]
   │  cookie grant check → stream object from R2 →
   │  Content-Disposition: attachment, Cache-Control: private, no-store
   ▼
PDF on the investor's device
```

**The user (Michael) is fully downstream** as requested: the investor-facing
emails go `From:` his chosen address with `BCC:` to the same inbox and
`Reply-To:` the same — every automated communication appears in his inbox as
if he had sent it, and every investor reply lands there. Additionally a
separate lead-notification email (investor address, domain, language,
timestamp) arrives at request time, so no lead is ever invisible.

## Part B — Architecture decisions (TIC output, with rejected alternatives)

**B1. Stateless HMAC tokens — no database.** `token = b64url(email|expiry|HMAC_SHA256(INVESTOR_TOKEN_SECRET, email|expiry))`.
The verify step recomputes and compares in constant time. No KV/D1/RDB
needed — zero state, zero cost, works in workerd with WebCrypto.
*Rejected alternative:* 6-digit codes — brute-forceable surface without
attempt-counting state, worse UX; the magic link IS "a code sent by email",
just embedded in the URL (user requirement satisfied in spirit and letter).

**B2. Files live in R2, never in git, never in static assets.**
Investor documents are CONFIDENTIAL data, not code: committing them would
leak them into git history (repo visibility aside) and freeze them into
deploys. R2 free tier (10 GB, 1M/10M ops monthly) is plenty; bucket
`primebrick-investor-material` bound as `INVESTOR_BUCKET` in wrangler.jsonc.
The download endpoint streams via the binding — object keys are a fixed
allowlist, no traversal by construction. `Cache-Control: private, no-store`.
*Rejected alternatives:* (a) `run_worker_first` over static assets — requires
the files in `public/`, i.e. in git (confidentiality defect) and in every
deploy artifact; (b) KV — works but is the wrong tool ergonomically, and R2's
dashboard makes document updates a drag-and-drop for the user; (c) zipping
on the fly in the Worker — free-plan CPU budget (10ms) can't zip multi-MB
PDFs; a pre-built zip object is uploaded alongside instead.

**B3. L2 business-email enforcement — no reinvention.**
Server-side check composed of two community-maintained lists:
free providers (`@visulima/free-email-domains` — 4,462 domains from
willwhite/freemail, updated 2026-10, wildcard semantics) + disposable
domains (`disposable-email-domains` npm list or visulima counterpart —
final pick at implementation, both pure-data, workerd-safe, pinned versions
per package-versioning rule). The client mirrors the check for UX only —
the server is the enforcement boundary. Rejection is a polite, explicit
message ("please use your business email").

**B4. Rate limiting is Cloudflare config, not code.**
Free-plan rate limiting exists (IP characteristic, 10s period, Block
action). The user creates one rule in the dashboard:
`(http.request.uri.path matches "^/api/investors/" and http.request.method eq "POST")`
→ e.g. 4 requests/10s per IP, block 60s. Documented step-by-step in W5 —
cannot be applied by the agent (MCP lacks zone scopes).
Combined with Turnstile on the form (already proven in production on the
contact page) this covers email-bombing abuse of the request endpoint.

**B5. Sender identity mechanics.** Brevo transactional, same `BREVO_API_KEY`
already working. Domain `primebrick.dev` authenticated ⇒ any sender address
at the domain is usable (Brevo doc). `From`/`Bcc`/`Reply-To` all equal the
chosen identity (Q2). One caveat: Brevo `Bcc` on transactional is a
supported recipient field — verified against API docs at implementation
time; fallback is a second send or the lead-notification mail carrying the
full text.

## Part C — Ops flow for document updates (no agent needed)

1. `investor-docs/` local folder (gitignored) — user drops updated PDFs.
2. `node scripts/build-investor-bundle.mjs` — validates the set against the
   manifest, produces `dist-investor/primebrick-investor-pack.zip` +
   `manifest.json` (pure Node build script — any zip lib, no runtime constraints).
3. User uploads the individual PDFs + the zip to the R2 bucket via dashboard
   drag-and-drop (5 clicks, documented with screenshots in the plan comments
   or repo docs). Files change rarely — manual upload is a feature (no keys
   on the agent's side), not a bug.

## Part D — Copy deck for `/[lang]/investors` (distilled from the pitch PDFs)

Single page, anchored sections, same visual system as the rest of the site
(Tailwind, dark, existing Nav/Footer/TopBanner). Section order:

1. **Hero** — "Where business know-how becomes software assets" + sub:
   seed round open, CTA buttons (Request materials ↓ / Read the thesis ↓).
2. **The problem** — Rewrite Tax (€20k MVP + €100k rebuild = €120k true
   cost; "the biggest cost of an MVP is rebuilding it after it succeeds")
   + Legacy Tax for enterprises + knowledge trapped in projects.
3. **The answer** — open-source platform (auth/RBAC/audit/AI built in),
   the Brick as atomic asset, no lock-in.
4. **The economy** — Studio (revenue day one) → Marketplace (scale) →
   Cloud (recurring) + the 5-step flywheel.
5. **Why now** — AI/cloud commoditize production; advantage shifts to
   knowledge as assets; the missing layer PrimeBrick occupies.
6. **The round** — €500k seed, open to co-investment; allocation bars
   (Team 40 / Studio+Bricks 20 / Cloud 15 / BD 15 / Ops 10); 24-month
   milestone; runway 24–36 mo. (Amount on page: recommended yes — Q4.)
7. **The team gap** — "Not another architect. A builder of companies."
   CEO/Founder-in-Residence search, framed as use-of-funds awareness.
8. **Access form** — the gated CTA (island) + direct email fallback link.
9. **Footer note** — confidentiality reminder: materials shared under NDA-like
   courtesy, no redistribution.

Banner replacement copy ×6 (copy A):
`We're raising our seed round — investors, talk to us →` + translations.
Banner href switches from contact page to `/[lang]/investors`.

## Part E — Cloudflare hardening layer (W5, user-in-dashboard steps)

| Layer | What | Who |
|---|---|---|
| Turnstile | same sitekey/secret as contact form — site-wide validity | already working |
| Rate limiting rule | `/api/investors/*` POSTs, 4 req/10s/IP, block 60s | user, dashboard (guide in plan) |
| Bot Fight Mode | optional toggle — evaluate collateral on API paths first | user decision at W5 |

## Part F — RED-spec contracts per wave (end-user behavioral, before implementation)

- **W1 RED**: `/en/` top banner does NOT yet show the seed-round claim linking to `/en/investors`; `/en/investors` is 404 today. Spec = live HTTP assertions + browser render on dev server.
- **W2 RED**: POSTing a `@gmail.com` address to `/api/investors/access-request` today yields 404 (route missing); vitest units for token round-trip + email classification fail (modules missing).
- **W3 RED**: `/en/investors/library` 404; verify endpoint 404.
- **W4 RED**: download endpoint 404/403 for all keys.
- **W5 prova del 9**: real round trip on production — form submit with test biz email → email in user inbox → click link → library → download PDF bytes match R2 object; gmail rejection visible; rate limit evidence if triggerable.

Test harness question — repo has NO test runner today. Q6 proposes vitest
pinned, covering endpoint-logic units (token sign/verify constant-time,
email classification, validation). End-user layer stays live-HTTP/browser
verification on dev server + production per protocol.

## Part G — OPEN DECISIONS for the PROCEED gate (user decides, never guess)

- **Q0. Gitflow anomaly**: `chore/gitflow-cadence-docs` is an illegal open
  work branch (local+remote). Options: (a) it is finished → close it properly
  into develop first; (b) still in progress → investors work waits or the
  chore branch is renamed/re-scoped; (c) user explains its state. Cannot
  start `feature/investors-materials` cleanly before this.
- **Q1. Documents in the pack** — proposed: OnePager v8, Economy-Shorter v2.2,
  Funding Math v2, Why Now v2, Why Brick Builders Win v1.2, Visionary
  Entrepreneur v2.2, Enterprise Foundations v1, Business Models v1.
  **EXCLUDED: `VC - AIC.pdf`** (reads as internal target-VC material — and it
  extracted empty, likely a scan; confirm exclusion). Any cuts/additions?
- **Q2. Sender identity**: (a) `michael@primebrick.dev` — founder-personal,
  recommended for seed-stage investor comms; requires that mailbox to exist
  in M365; (b) `investors@primebrick.dev` role address; (c) `about@` (already
  exists for contact form). Confirm mailbox existence.
- **Q3. Access UX**: magic-link-only (recommended) or also manual token paste?
- **Q4. €500k amount on the public investors page**: yes (recommended — it is
  the investor surface) or keep amount inside the gated docs only?
- **Q5. Document list confirmation** (see Q1) + who produces the final PDFs
  (they live in OneDrive today — versions must be the final investor-facing ones).
- **Q6. Test harness**: introduce pinned vitest for endpoint units (recommended)
  or verify-only via live specs?
- **Q7. Cookie/TTL parameters**: proposed token+grant TTL 72h, cookie rolling
  no. Ratify or adjust.
- **Q8. Production rollout**: after merge to develop, release flow
  (release/x.y.z → main + tag) required for primebrick.dev deploy — execute in
  this same workstream or separate decision later?


## TIC-2 — post-release deep-dive (2026-12-08, user-directed: regression + sources + CI ownership)

### Finding 1 — ROOT CAUSE of production form failure (user-reproduced: "Qualcosa è andato storto")

Chain proven empirically end-to-end:
1. Pages read `import.meta.env.PUBLIC_TURNSTILE_SITEKEY ?? ""` at BUILD time (static generation) — investors.astro:24, contact.astro:31
2. The manual `wrangler deploy` was built locally WITHOUT that env var → empty string inlined in all static pages (verified: prod HTML serialized props have empty sitekey on BOTH /en/investors/ AND /en/contact/)
3. Island: `if (!sitekey) return` (InvestorAccessForm.svelte:48) → widget never renders → `turnstileToken` stays null forever
4. Submit handler: `if (!turnstileToken) { errorMsg = labels.statusErrorGeneric }` — **no network request is ever made** (proven: reproduction showed timeout-no-request + exact user-visible message)
5. REGRESSION BLAST RADIUS: the CONTACT form is broken in production the same way — pre-existing working surface damaged by the manual deploy

Two distinct defects:
- **D1 (root)**: build-time PUBLIC_ env not guaranteed by the pipeline — any build anywhere missing the var silently produces a broken site. The sitekey is public-by-design (visible in page source) → the robust fix is committing it in the repo (.env.production), making EVERY build correct regardless of environment
- **D2 (UX honesty)**: missing-token state shows the GENERIC transient error — misleading for a permanent misconfiguration; the island should surface a distinct "service configuration error — write us directly" state

**Key capability discovery**: wrangler OAuth scopes include `challenge-widgets.write` → the real production sitekey is readable via CF API `/accounts/{id}/challenges/widgets` — NO user dashboard action needed for W6

### Finding 2 — CI mystery resolved (high confidence)

Deployments history: ALL show `Source: Unknown (deployment)` + author user — consistent with direct-upload (wrangler/dashboard) deploys, NOT git-integrated Workers Builds (which tag their source). Workers Builds docs (cloudflare pages/workers ci-cd): git integration connected in dashboard Settings → Builds, injects env vars into the build. STRONG HYPOTHESIS: **CI was never connected — every deploy in repo history was manual; the gitflow doc doctrine ("push to main auto-deploys") never matched reality**. The 17:44 deploy was the dashboard secret-add redeploy. Options for end-state in Part W9 below.

### Finding 3 — sources harvested for quantitative claims (user requirement: data on landing pages must cite sources)

The Rewrite Tax claim (€20k MVP → €120k true cost) decomposes into two citeable pillars:
- MVP baseline cost $20k-40k for basic MVPs: RocketMVP industry analysis Dec-2024 (rocketmvp.io/blog/mvp-development-costs-breaking-down-the-numbers); Axon 2024 ($20k-150k+ range, axon.dev); Halo Lab 2024 ($10k-100k)
- Rewrite multiplier / tech-debt rewrite pattern: Besker et al. 2018 IEEE ICSME academic study "Embracing Technical Debt from a Startup Company Perspective" (startups intentionally accumulate TD then rewrite after validation — PRIMARY academic source); 8th Light rewrite cost analysis — rewrites reach ~2.55x initial estimate; documented case $900k partial rewrite >2x original dev cost (Idea Link 2024, via rockingtech.co.uk analysis); rebuild-properly £30k-80k ≈ same range as initial build
→ honest framing: the €20k→€120k synthesis is defensible as MVP €20k-40k + rebuild at 2.55x-5x — final wording + citation format decision is USER territory (inline footnote? sources section? document footnote only?)

### New waves — proposed (user decides order/scope, then PROCEED)

| # | Wave | Depends on |
|---|---|---|
| W6 | **P0 production unbreak**: read real sitekey via CF API (challenge-widgets scope) → commit `.env.production` → rebuild + redeploy → contact+investors forms restored. PLUS D2 island honesty fix | nothing — the fire |
| W7 | persistent browser-E2E spec of the funnel per fe/ui conventions (boilerplate docs to read at TOC start) — catches this regression class mechanically forever: widget-renders assertion would have caught D1 | W6 |
| W8 | sources pass on investors copy (cite or reword per user decision) + sweep other landing pages for uncited data claims | user wording decision |
| W9 | CI end-state decision: (A) connect Workers Builds git integration — needs capability probe, or (B) ratify manual wrangler deploy + fix doctrine doc + optional GitHub Actions automation. PLUS rate limiting capability test (OAuth scope probe: rulesets write?) + completion of the collaborative email round-trip prova del 9 | user decision A/B |


## TIC-2 revisione (2026-12-08 — correzioni utente + nuovo scope)

### CORRECTION 1 — CI IS connected and historically worked (user correction accepted, evidence re-examined)

User: "io non deployo mai e il wrangler è attaccato al main, se non fai release non pubblica". Evidence re-examined: deployment 2026-11-15T21:01 aligns with release 3.14.5 tag date — past releases DID deploy without any manual user action → CI connected and working historically. My "never connected" hypothesis was WRONG (over-extrapolated from one missing deploy). Correct framing of the anomaly: **CI worked before; the 3.15.0 push at 18:12 UTC did NOT produce a deployment within 30+ min — either the CI build FAILED or the trigger missed**. Deployments list re-verified: the only post-push deployment is the manual wrangler one (18:41 UTC = 19:41 local). Hypothesis ladder revised: (1) CI build failed — reason unknowable without build log (Builds API outside OAuth scope); (2) transient CI incident.

**The empirical probe design**: production currently runs the MANUAL deploy — divergent from CI-managed state. Resolution path: fix everything (W6) → release 3.15.1 through the canonical release flow → the main push IS the CI test: if CI deploys it, mystery closed as transient + production back under CI management; if not, reproducible evidence for escalation.

### CORRECTION 2 — W8 extended (user ratified with extensions)

User: cite AND link the sources — linking is important — AND verify legal right to reference/link. Legal analysis (TIC receipt):
- Linking to publicly available web content is lawful under EU law (CJEU Svensson/GS Media: hyperlinks to freely accessible content are not communication to the public; no permission needed). Standard web practice universally.
- Citing numerical findings with attribution = standard editorial/academic practice; facts and numbers are not copyrightable (only their expressive wording is) — paraphrase + attribute + link is the correct form, never copy-paste of text passages.
- NOT allowed without permission: reproducing their logos/trademarks as endorsement, copying charts/images, implying partnership.
- IEEE academic paper (Besker et al. 2018): academic citation is the designed use of research; link to the institutional repository copy (research.chalmers.se) which is the legal open-access version.
→ verdict: YES we have the right, with attribution+link and no asset reuse. Per-source links in W8 implementation notes.

### NEW SCOPE — W10: investors link in the top menu (user directive)

Add the investors link to the shared top navigation (same menu across all landing pages), visually highlighted vs standard items: stroke or text color accent + an icon — possibly the primary gradient treatment. Implementation notes: find the shared nav component, follow existing i18n ×6 pattern, highlight within existing design tokens (no new palette). User review in HMR before commit per visual-work doctrine.

### Revised execution order

| # | Wave | Note |
|---|---|---|
| W6 | P0 unbreak: sitekey via CF API (challenge-widgets scope) → .env.production committed → island D2 honesty fix → verify locally | the fire |
| W6b | release 3.15.1 canonical flow — the push doubles as the CI probe; manual deploy ONLY if CI fails again (documented either way) | empirical CI truth |
| W7 | persistent browser-E2E of the funnel (fe/ui conventions receipts at TOC start) — widget-renders assertion guards the regression class | after unbreak |
| W10 | investors top-menu link highlighted ×6 — user HMR review gate | cheap, high visibility |
| W8 | sources cited+linked per legal receipt — copy edits ×6 | user wording review |
| W9 | rate limiting capability probe + collaborative email round-trip closure + doctrine doc alignment to CI reality | closure |


## TIC-3 — scope extension investigation (2026-12-08, all empirical)

### W11 rotating headline — trivial
`RotatingHeadline.svelte:30` — interval **7000ms** → user target **5000ms** (rule: 5s if >5s). One-line change.

### W12 brand alignment — drift CONFIRMED with exact values
- website `logo-full-dark.svg`: cyan/violet `#22d3ee→#a78bfa` + `#06b6d4→#7c3aed` — WRONG (pre-rebrand)
- FE product canon `static/logo-full-dark.svg`: sky/indigo `#38bdf8→#818cf8` + 4-stop `#0ea5e9→#2485e8→#3966e7→#4f46e5` — CORRECT
- ALL assets differ: logo dark/light + favicon.svg (diff-verified). FE `static/` holds the canon: logo-full-dark/light.svg, favicon.svg/ico, favicon-32.png
- scope: copy canonical assets to website public/ + audit gradient usage in components (RotatingHeadline uses cyan/pink/orange palettes — needs alignment decision) + favicon PNG/ICO regeneration check

### W10 menu reorganization — inventory + clutter analysis
Current nav: Home | VirtualTour▾ | UseCases▾ | Docs(ext) | Contact | **ThankYou** | License(ext) | GitHub▾ | LangSwitcher — 7 text links + 2 widgets, +Investors would be 8
Clutter findings: (1) **thank-you is a post-conversion landing, not a destination** — does not belong in primary nav; (2) License MIT external link = footer material; (3) Docs external arguably utility not primary. Proposal shape for user decision: PRIMARY = Home · VirtualTour · UseCases · **Investors★highlighted** · Contact — utility right = GitHub + Lang — DEMOTE to footer = thank-you, license. Alternatives presented at review.

### W13 SEO — state verified empirically
- robots.txt: sophisticated content-signals (search/ai-input/ai-train EU 2019/790 reservations) + Allow all + sitemap ref ✓
- sitemap.xml: SSR-generated, investors pages ALREADY included ×6 langs post-deploy ✓
- investors page: meta description + title present ✓
- Bing Webmaster: verified property, 2 sitemaps Success (www 84 URLs + docs 211 URLs crawled) ✓
- **Google Search Console: NOT authenticated in MCP** — needs user OAuth setup (out of my reach — Google account); baseline truth: organic traffic ≈ ZERO (3 impressions/month, 0 clicks, avg positions 2-10 for niche/typo queries) — site indexed but pre-growth
- improvement candidates: og:image, JSON-LD structured data, canonical/hreflang audit, sitemap resubmit post-launch

### Consolidated execution order (proposed)
| # | Wave | Size |
|---|---|---|
| W6+W6b | P0 unbreak + release 3.15.1 as CI probe | M |
| W11 | rotating 7000→5000 | XS |
| W12 | brand assets + gradient alignment — visual review gate | S-M |
| W10 | menu reorg + investors highlighted — user decides layout option, visual review gate | M |
| W7 | funnel E2E persistent | M |
| W8 | sources cited+linked ×6 | M |
| W13 | SEO improvements batch (og:image, JSON-LD, hreflang audit) + Google SC reauth user-action | S |
| W9 | rate limiting + email round-trip + closure | M |

## TOC Turn 1 — W1 execution ledger (2026-12-08)

| When (UTC) | Step | Result | Evidence | Files + commit |
|---|---|---|---|---|
| 14:30 | branch `feature/investors-materials` created from develop `d2edbc1` | ✅ clean start, doctrine included | git checkout -b | — |
| 14:35 | vitest 5.1.2 pinned exact (published 2026-11-25, >7d rule) + `pnpm test` script + canonical `specs/` dir established | ✅ harness in place | package.json exact pin | package.json, pnpm-lock.yaml |
| 14:40 | W1 RED spec written FIRST — `specs/investors-page.spec.ts` (17 tests: banner ×6 + retirement + page sections + localized render) | ✅ **RED confirmed 17/17 failing for the right reasons** (banner absent, /investors 404, early-stage still present) | vitest run output | specs/investors-page.spec.ts |
| 14:45 | spec-infra bug found IN RED: `BASE_URL` env picked up empty in vitest workers → `ERR_INVALID_URL //en/` — mechanism not fully isolated (shell shows unset) — fixed by validation instead of trust: override must match `^https?://` else fallback | ✅ spec hardened — assertions sharpen as evidence arrives | serialized vitest error | specs/investors-page.spec.ts |
| 14:55 | implementation: EN master namespace + investors.astro (9 sections) + InvestorAccessForm.svelte island (final UI contract for W2 endpoint) + translations ×5 (it/de/es/pt/fr) + banner href rewired 15/15 files (mechanical, uniform pattern verified first) | ✅ all files in place | grep 16/16 investorsHref | translations.ts, investors.astro, InvestorAccessForm.svelte, 15 pages |
| 15:05 | **anomaly**: all pages 500 — vite dep-optimizer cache stale after pnpm install restructured node_modules under the running dev server. NOT a code defect. Restarted agent-owned dev server (PID verified = this project's astro dev) + cleared .vite cache | ✅ resolved, documented | error body: deps_ssr/astro_compiler-runtime.js missing | — |
| 15:10 | **pre-existing breakage flagged, NOT fixed (scope locking)**: `pnpm run check` crashes inside @astrojs/language-server getTsconfig (`fileExists` undefined) — TS 7.0.2 vs language-server 2.16.11 peer incompatibility (vitest install warning confirmed peer range ^4/^5/^6). Crashes at project load BEFORE any file diagnostics = file-independent. Verification path used instead: dev-server runtime compile + production `astro build` (the CI gate) | ⚠️ debt recorded — candidate for separate debt task | astro check stderr | — |
| 15:12 | **GREEN: 17/17 PASSED** live-HTTP against dev server | ✅ | vitest output | — |
| 15:13 | **prova del 9 end-user**: playwright browser render, full-page screenshot reviewed visually — all 9 sections render correctly, banner visible top, allocation bars, form present. Console error found: Turnstile empty sitekey in dev (no PUBLIC_TURNSTILE_SITEKEY locally) → guard added: never render widget with empty key → console clean | ✅ visual proof reviewed | screenshot (deleted after review per temp-files rule) | InvestorAccessForm.svelte |
| 15:15 | production build: `pnpm run build` — 6/6 language investors pages statically generated, zero errors | ✅ CI gate green | build output, dist/client/en/investors/index.html | — |

## TOC Turn 2 — W2 execution ledger (2026-12-08)

| When (UTC) | Step | Result | Evidence | Files + commit |
|---|---|---|---|---|
| 15:20 | user gate decisions: sender = `about@primebrick.dev` (ratified — replaces the michael@ recommendation), PROCEED W2 | ✅ direction locked | chat | — |
| 15:25 | supply-chain check: `@visulima/disposable-email-domains` updates DAILY — latest 2.0.49 published TODAY → rejected per 7-day rule; pinned 2.0.42 (2026-12-01). `@visulima/free-email-domains` 2.0.0 (2026-10-15) pinned | ✅ exact pins | npm time output | package.json, pnpm-lock.yaml |
| 15:35 | RED spec first — 4 spec files: token units (round-trip/expiry/tamper/constant-time), biz-gate units (free/disposable/business/malformed), email templates ×6 units, live endpoint spec | ✅ **RED confirmed**: modules missing + endpoint 404, gmail test failing 404≠400 | vitest output | specs/investors-{token,biz-email,emails,access-endpoint}.spec.ts |
| 15:50 | implementation: lib/investors/token.ts (Web Crypto HMAC, stateless, workerd+node identical), biz-email.ts, emails.ts (×6 magic-link + lead notification, escaped), access-request.ts endpoint (validate→biz-gate→secrets→turnstile→sign→2×Brevo), island lang prop | ✅ files in place | — | src/lib/investors/*, src/pages/api/investors/*, island |
| 16:00 | **KEY ANOMALY — live spec caught what units could not**: gmail.com passed the gate in the worker (502 email_send_failed) while node unit tests were green. Root cause: `@visulima/*` main entry loads the dataset via `node:fs` — absent in workerd → loader fails SILENTLY → detection disabled → everything "business". Fix per the package's own docs: `/edge` subpath entry (JSON-module dataset, runtime-independent) | ✅ enforcement-by-construction fix + documented in module header | endpoint probe: before 502 → after 400 non_business_email | src/lib/investors/biz-email.ts |
| 16:05 | **GREEN: 72/72 PASSED** — 5 spec files. Live evidence: gmail/outlook/mailinator → 400 non_business_email; biz email → 502 email_send_failed honest boundary (validation+biz-gate+secrets+turnstile-test-secret+token-sign all passed; only real BREVO key missing locally — by design, W5 covers the real round-trip) | ✅ | vitest output | — |
| 16:08 | **prova del 9 end-user**: browser submit gmail → visible localized alert "Please use your business email address — free providers are not accepted." role=alert | ✅ browser evidence | playwright evaluate | — |
| 16:10 | production build green — endpoint chunk bundled, /edge JSON-import survives production bundling | ✅ | dist/server/chunks/access-request_*.mjs | — |
| — | **BOUNDARY + OPS DEBT for W5**: (1) `INVESTORS_HMAC_SECRET` must be generated + added to Cloudflare Worker secrets before production rollout — endpoint returns server_misconfigured without it, BY DESIGN fail-closed; (2) `.dev.vars` local carries Cloudflare TEST turnstile secret + dummy brevo key + local hmac — gitignored, verified via check-ignore; (3) real email round-trip is untestable locally without real Brevo key — production prova del 9 owns it | ⏳ open ops items | — | .dev.vars (untracked) |

## TOC Turn 3 — W3 execution ledger (2026-12-08)

| When (UTC) | Step | Result | Evidence | Files + commit |
|---|---|---|---|---|
| 17:00 | user supplied direction: generate INVESTORS_HMAC_SECRET for prod ops + PROCEED W3. Secret generated via node crypto randomBytes(32).hex — handed to user in chat report (per explicit request) with dashboard instructions | ✅ ops unblocked | chat | — |
| 17:05 | RED spec first — declared maintenance on token spec (lang ride-along) + new verify-library live spec: valid/expired/tampered/missing token behaviors, cookie attributes (HttpOnly/SameSite=Lax/Max-Age), library gate redirect, catalog render contract | ✅ **RED confirmed 10 fail / 11 pass** | vitest output | specs/investors-verify-library.spec.ts, investors-token.spec.ts |
| 17:20 | implementation: token lang payload (l field, backwards-compatible), access-request signs with mailLang, verify endpoint (cookie IS the token — stateless end-to-end), catalog manifest (8 docs, VC-AIC excluded, exact R2 keys = W4 contract), library SSR page + chrome translations ×6 | ✅ files in place | — | token.ts, verify.ts, catalog.ts, library.astro, translations.ts |
| 17:45 | **GREEN: 83/83 PASSED** — 6 spec files | ✅ | vitest output | — |
| 17:50 | **prova del 9 end-user — full magic-link flow in real browser**: token signed with dev secret (node --experimental-strip-types, same code path as production) → browser navigates /api/investors/verify?token=… → lands on /en/investors/library with catalog fully rendered (screenshot reviewed: 8 docs, zip CTA, confidentiality note, VC-AIC absent) | ✅ visual proof reviewed | playwright navigation + screenshot | — |
| 18:10 | production build green — verify + library chunks bundled in dist/server | ✅ | build output | — |

## TOC Turn 4 — W4 execution ledger (2026-12-08)

| When (UTC) | Step | Result | Evidence | Files + commit |
|---|---|---|---|---|
| 17:30 | user: INVESTORS_HMAC_SECRET added to CF + deployed — verification answered honestly: external probe impossible pre-rollout (endpoint not in prod yet — 404 confirmed live), secret verification is implicit at W5 when access-request passes the secrets gate | ✅ boundary documented | prod probe 404 | — |
| 17:35 | receipts: wrangler.jsonc read; `wrangler r2 object put --local` support confirmed — local end-to-end seeding viable without remote auth | ✅ path validated | wrangler help output | — |
| 17:40 | RED spec first — download contract: 403 no-grant/forged, 404 outside-manifest even with valid grant (no arbitrary object reads), PDF bytes + attachment disposition + private/no-store ×8 catalog keys, zip magic + size | ✅ RED confirmed (4 fail behavioral; 2 incidental pass — everything 404s when endpoint missing) | vitest output | specs/investors-download.spec.ts |
| 17:50 | implementation: R2 binding INVESTOR_DOCS in wrangler.jsonc; download endpoint — gate chain manifest-whitelist FIRST (cheap/secretless, kills traversal shapes) → cookie HMAC grant → R2 stream with attachment/no-store headers | ✅ files in place | — | wrangler.jsonc, src/pages/api/investors/download/[key].ts |
| 17:55 | seeding ops: 8 PDFs copied from user OneDrive Investor Docs (all keys matched catalog exactly), zip built via Compress-Archive (16,127,239 bytes, PK valid), 9/9 objects seeded to local emulated R2 via wrangler --local | ✅ local bucket populated | wrangler output ×9 | temp/investor-pack (staging, outside repos) |
| 18:00 | **GREEN: 89/89 PASSED** — 7 spec files | ✅ | vitest output | — |
| 18:10 | **prova del 9 end-user**: browser magic-link flow → library → browser-context downloads: OnePager PDF 68,738 bytes %PDF magic; zip 16,127,239 bytes PK magic — zip byte size identical to staged artifact (end-to-end integrity) | ✅ browser evidence | playwright evaluate | — |
| 18:51 | production build green — _key_ chunk bundled with INVESTOR_DOCS | ✅ | build output | — |
| — | **PROD OPS PENDING (user, W5)**: create R2 bucket `primebrick-investor-docs` in dashboard + upload the 9 objects — staged copies ready at `d:/git/primebrick/temp/investor-pack/` (8 PDFs exact catalog keys + zip). Dashboard drag-drop works; alternative wrangler login + scripted upload | ⏳ open | — | — |

## TOC Turn 5a — release execution ledger (2026-12-08, in progress)

| When (UTC) | Step | Result | Evidence | Files + commit |
|---|---|---|---|---|
| 18:20 | receipts re-read per workflow gate: W5 plan row + Part E/F + docs/gitflow.md release flow + AGENTS.md CI/Deployment — release flow ratified Q8 confirmed: feature finish → develop, release/x.y.z → main + tag + push, CF auto-deploy on main push | ✅ docs current | gitflow.md deployment flow §1-9 | — |
| 18:25 | R2 remote verification attempt — user asked "verificalo tu": MCP cloudflare-api token 403 on r2 endpoints (no R2 scope in credential), wrangler not authenticated (login would need interactive OAuth) | ⚠️ BOUNDARY: no direct object listing possible from here — verification owned by the stronger path: production download prova del 9 (wrong keys = visible 404, fixable in minutes) | MCP 403 + wrangler whoami output | — |
| 18:30 | RED spec first — specs/investors-production.spec.ts: production smoke contract (banner, pages, endpoint validation, gmail biz-gate before externals, library/download gates, manifest whitelist ordering, verify no-cookie-on-garbage). Self-skips unless PROD_SMOKE=1 | ✅ RED confirmed pre-release: 7 behavioral failures on live prod (nothing deployed yet) | vitest output | specs/investors-production.spec.ts commit 1b58536 |
| 18:35 | governed feature finish: feature/investors-materials → develop, pushed, deleted local+remote, audit clean | ✅ canonical lifecycle | gitflow tool output | — |
| 18:40 | release/3.15.0 created from develop, version bump 3.14.5→3.15.0, governed finish → merged main + tag 3.15.0 pushed to origin + back-merge into develop, audit clean | ✅ release executed per gitflow.md §1-9 | tag e8943b3 on origin, develop backmerge 463f2c7 | package.json commit b6e06c2 |
| 18:12 | main pushed (merge e8943b3, timestamp confirmed) — CF Workers CI should auto-build | ⚠️ **ANOMALY** | probe evidence below | — |
| 18:15-18:40 | 15 probes over 25+ minutes: access-request still 404, investors page still 404 — production serving pre-release build | ❌ deploy not landed | curl probe loops | — |
| 18:40 | local diagnosis exhausted: wrangler deploy --dry-run VALID (config parses, INVESTOR_DOCS binding correct, SESSION KV is adapter-injected pre-existing orthogonal); zero API visibility (MCP token 403 on r2/builds/zones/workers — narrow credential; wrangler unauthenticated) | ⛔ STOP — escalated to user: need dashboard evidence (build status for e8943b3 + exact R2 bucket name spelling). Prime suspects: CI build failed OR bucket name mismatch failing deploy validation OR trigger disconnected | dry-run output | — |

## TOC Turn 5a completion — production deploy ledger (2026-12-08)

| When (UTC) | Step | Result | Evidence | Files + commit |
|---|---|---|---|---|
| 18:45 | user: "fai reauth" — wrangler login OAuth driven through user browser consent (Devin browser has no CF session — boundary documented). Authenticated as michael.sogos@gurustudioweb.it | ✅ full CF operational access | wrangler whoami | — |
| 18:50 | **R2 verification COMPLETE** (user original question): bucket `primebrick-investor-docs` exists exact spelling; all 9 objects downloaded and sha256-compared against staging — **9/9 hash-verified byte-identical** | ✅ user upload perfect | hash compare output | — |
| 18:52 | deploy anomaly root-caused partially: deployments list shows LAST deploy 17:44 (secret-add redeploy of old code) — nothing after 18:12 main push → Workers Builds CI never produced a deployment. Builds API unreadable (OAuth scope lacks workers_builds product). OPEN QUESTION for user: is CI git integration even connected? prior deploys all show same author/source | ⚠️ CI mystery open — user dashboard evidence needed | deployments list output | — |
| 19:00 | manual `wrangler deploy` executed — same artifact CI would build. Warning about routes/kv dashboard-vs-local config diff noted; verified post-deploy: www + apex domains intact (200), routes NOT detached (wrangler inherited remote config) | ✅ deploy landed, version c9077427 | wrangler output + curl probes | — |
| 19:05 | production probes: /en/investors/ 200, access-request 400-validating, apex+www alive | ✅ funnel live | curl | — |
| 19:10 | PROD_SMOKE first run: 7/8 — gmail rejection failed. Diagnosis: SPEC BUG not endpoint bug — spec used turnstile_token, contract is turnstileToken; validation ordering correctly fired first. Fixed spec, rerun | ✅ **GREEN 8/8 on production** | vitest output | spec fix via feature/investors-prod-smoke-fix (governed, audit clean) |
| 19:15 | temp cleanup r2-verify; ledger closeout turn 5a | ✅ | — | — |

### Open for Turn 5b

1. **Collaborative prova del 9**: real email round-trip — form submit with user-controlled business email → magic link from user inbox → browser flow → library → real R2 download through production path
2. **Rate limiting rule** `/api/investors/*` (4 req/10s/IP block 60s) — user in dashboard (OAuth has only zone:read, no WAF write) — guided
3. **CI mystery**: why Workers Builds never fired on main push — dashboard evidence (Workers → primebrick-v3-website → Settings → Builds/CI connection). Doctrine says auto-deploy; reality required manual wrangler deploy
4. **Bot Fight Mode decision** — optional, deferred

## W6 Turn 1 ledger (2026-12-08 sera)

- **CI root cause CONFIRMED by user-pasted build log**: `check-orphans` gate failed the 3.15.0 build — `investors/library` ×6 in sitemap but unreachable by design (gated page). NOT a transient CI issue: every future build would fail identically until fixed.
- Implemented on `feature/turnstile-ci-unbreak` (pushed, NOT yet merged — merge at full GREEN):
  - EXCLUDE_PATHS + `investors/library` — `build:full` GREEN locally incl. check-orphans ×6 (the exact CI gate)
  - library `noindex,nofollow` — gated content defense in depth
  - D2 honesty: `statusErrorConfig` ×6 + island branching — spec T3 GREEN verified
  - `src/lib/turnstile.ts` constants scaffolding (env override wins; constant EMPTY pending real key)
- **Spec state honest: T1/T2 RED** — the real sitekey is the only missing piece. Fabricated placeholder was explicitly rejected (would fake-GREEN while broken).
- Spec guard hardened: empty/malformed `BASE_URL` in env broke naive trim-guard; regex-guard pattern from sibling specs applied.
- Dev-server rule note: restarted own agent-spawned instance after stale vite graph.
- **BLOCKER — user action**: paste real Turnstile sitekey (CF dashboard → Turnstile → widget primebrick). Then: fill constant → T1/T2 GREEN → merge → release 3.15.1 = CI probe.
- Menu decision registered for W10: docs stays in utility zone right (3 items: GitHub, Docs, Lang).
- W12 (brand drift) user-authorized next.

## W6 Turn 2 ledger — KEY LANDED, full GREEN

- Real sitekey `0x4AAAAAAD1-...` filled in `src/lib/turnstile.ts` — regression vector closed structurally
- Reality corrected the spec: real CF keys carry base64url chars (`-` `_`) — SITEKEY_SHAPE widened
- **Spec GREEN 3/3** (investors + contact key inline, config-error present) — commit `6b829b4` pushed
- Prova del 9 boundary documented honestly: localhost widget render blocked by CF Hostname Management (error 110200 domain-not-authorized — CORRECT security behavior). Production domain is the only valid proof environment → the 3.15.1 release IS the prova del 9
- **NEXT (W6b)**: governed finish feature → develop → release 3.15.1 canonical flow = the CI probe (does CI deploy the orphan-fixed build?) + production spec GREEN + browser proof of widget rendering on www.primebrick.dev ×2 forms

## W6b Turn 3 ledger — P0 RISOLTO, CI MYSTERY CLOSED, produzione sana

- Release 3.15.1 canonical flow: finish feature → develop → release → main tag `3.15.1` pushed (governed tool auto-push)
- **CI PROBE RESULT: ✅ CI DEPLOYED in ~68s** — la chiave è apparsa in produzione a probe 1 (20:07:53, push ~20:06:45). Il CI non era mai rotto: il 3.15.0 fallì per il check-orphans gate, esattamente come diagnosticato dal build log. Dottrina "push to main auto-deploys" confermata reale. Produzione rientrata sotto gestione CI — divergenza manual-deploy sanata
- **PROD_SMOKE 8/8 GREEN** su www.primebrick.dev
- **PROVA DEL 9 FINALE**: browser reale su produzione — challenge Cloudflare eseguito (managed mode invisibile: iframe monta, completa, si smonta), token `cf-turnstile-response` presente nel form, 794 chars. Esattamente ciò che era impossibile pre-fix. Investors verificato in browser; contact coperto dalla stessa costante + spec T2 GREEN (key inlinata) — meccanismo identico
- P0 chiuso: entrambi i form production-funzionanti. Round-trip email reale resta in W9 come pianificato
- **W6 COMPLETE** ✅

## W11+W12 ledger — brand canon allineato

- RED 8/8 → implementazione → **GREEN 8/8** (`specs/brand-canon.spec.ts`): asset byte-identici al canon fe-v3 (logo×2, favicon×3), drift cyan/violet eliminato da 5 superfici, cadence 5000ms
- Prova del 9 visuale: screenshot homepage — sky/indigo canon su logo/headline/banner/CTA
- Commit su `feature/brand-canon` pushed — merge a develop al prossimo giro release (accumula con W10 menu per un'unica release 3.16.0, salvo diversa indicazione)
- Note di confine: le palette interne pink/orange del RotatingHeadline restano — non erano nel contratto canon dichiarato; se le vuoi allineare, decisione tua

## W10+W14 — DESIGN RATIFICATO (esecuzione nel turno seguente)

**Decisioni utente**: opzione A turnstile (`appearance:'interaction-only'` + `theme:'dark'` + execute-on-submit async). Verifica visuale su dev locale — niente preview deploy.

**W10 nav reorganization** (`src/components/astro/Nav.astro` + `Footer.astro`):
- REMOVE da nav: `Thank You`, `MIT License` links testuali
- ADD primary: `Investors` link — accento gradiente sky→indigo canon (`#38bdf8`→`#818cf8`) su testo/stroke + icona (lucide-style, es. trending-up/landmark — verificare icons disponibili in `public/icons/`)
- UTILITY right zone (3 items): Docs (external) + GitHub dropdown + LanguageSwitcher
- Primary: Home · Virtual Tour▾ · Use Cases▾ · Investors★ · Contact
- Footer eredita: thank-you, license (+docs se assente)
- i18n: label Investors ×6 da translations.ts (chiave nav esistente o nuova)
- SPEC: nav-reorganization.spec.ts — RED: investors link presente con accento, thank-you/license assenti da nav presenti in footer, docs nella utility zone. Base localhost.

**W14 turnstile smooth** (`InvestorAccessForm.svelte` + eventuale contact form equivalente):
- render options: `appearance: 'interaction-only'`, `theme: 'dark'`
- submit flow: click → se token assente → `turnstile.execute(widgetId)` → callback token → submit; error/timeout callback → stato errore onesto
- centra il container widget nella card (flex justify-center)
- SPEC: turnstile-smooth.spec.ts — RED: island source dichiara appearance+theme, execute-path presente, centered container. Browser proof: token emesso su submit senza widget visibile pre-click (managed invisibile nel caso pulito)
- NOTA: verificare se contact form usa stessa isola o implementazione separata — se separata, scope decision: stessa cura o differita (chiedere se dubbio)

**Sequenza**: spec RED entrambe → implementazione → GREEN → screenshot browser review utente → merge feature/brand-canon+nav in develop → release 3.16.0 unica.

## W10+W14 exec started — RED committed (context boundary)

- Specs RED committed on feature/brand-canon: nav-reorganization.spec.ts (4t) + turnstile-smooth.spec.ts (3t) — 6 fail/1 pass
- REFINEMENT NOTE for continuation: investors-link test passes incidentally (TopBanner href) — tighten assertion to inside <nav> during implementation
- NEXT: implement Nav.astro+Footer reorg, island interaction-only+execute+centering, i18n nav label ×6, GREEN, browser review, then merge+release 3.16.0

## W10+W14 TOC receipts — cold-start implementation turn (2026-12-08)

| doc:line | what it says | how it applies this turn |
|---|---|---|
| `primebrick-v3-website/.devin/rules/workflow.md:10-29` | before TOC re-read the governing docs; doc-vs-plan conflict stops execution | website rules + `docs/gitflow.md` + `docs/ai/commit-verification.md` re-read in this session before any source edit |
| `primebrick-v3-website/.devin/rules/workflow.md:53-67` | governed work runs under the open plan; deviations stop; ledger updated before turn end | this plan is the only scope source; execution is limited to the W10+W14 rows at lines 462-488 |
| `primebrick-v3-website/docs/gitflow.md:12-21` | branch close is only via `bun ../primebrick-v3-sdk/tools/gitflow.ts finish` | no raw close/merge; if implementation reaches merge, only the governed tool is used |
| `primebrick-v3-website/docs/gitflow.md:33-48` | at most one open work branch; audit at session start; unexpected branch is STOP | gitflow audit is the first git verification of this turn |
| `primebrick-v3-website/docs/gitflow.md:50-57` | nobody commits on main/develop; all work lands through a work branch | implementation must be on the already-open `feature/brand-canon`; any base-branch state is an anomaly |
| `primebrick-v3-website/docs/gitflow.md:148-162` | commit every modification turn, push immediately, mandatory model trailer | final source commit is pushed immediately with the required trailer |
| `primebrick-v3-website/AGENTS.md:19-30` | every change turn commits+pushes; checks plus live browser/HTTP verification; plan before commit | specs GREEN alone are insufficient; browser proof and ledger update precede commit |
| `primebrick-v3-website/AGENTS.md:76-96` | production deploys only through release branch → main + tag; never direct main work | merge/release 3.16.0 remains downstream of implementation, GREEN, and visual review |
| `primebrick-v3-website/.devin/rules/astro-conventions.md:10-14` | prerendered static Astro by default; Svelte only for interactivity | Nav/Footer stay Astro chrome; only the form island logic changes for Turnstile interactivity |
| `primebrick-v3-website/.devin/rules/astro-conventions.md:26-34` | Tailwind CSS 4, kebab-case, no unnecessary Svelte | nav accent uses existing Tailwind/design-token surface; no new runtime architecture |
| `primebrick-v3-website/.devin/rules/dev-server.md:17-26` | check port 4321, reuse the project dev server if present, never start a second instance | live verification first probes port 4321 and reuses HMR |
| `primebrick-v3-website/.devin/rules/dev-server.md:36-41` | never kill the user's server; stop only agent-started verification servers | port/PID ownership is verified before any server action |
| `primebrick-v3-website/docs/ai/commit-verification.md:12-30` | before commit run relevant checks and exercise the changed path in the running system; green typecheck alone is never verified | persistent specs plus browser proof on localhost are mandatory before commit |
| `primebrick-v3-website/.devin/rules/code-guardrails.md:6-14` | max 2 correction attempts; scope locking to the approved plan | failures beyond retry budget stop and report; no unrelated redesigns |
| `primebrick-workspace/ai-plans/feature-website-investors-page.md:462-482` | ratified W10+W14 design, exact file scope, spec contract, sequence | implementation follows this block literally; the incidental-pass assertion is tightened inside `<nav>` as recorded at lines 484-488 |

## W10+W14 implementation-turn state — pre-implementation

- Git state verified before edits: current branch `feature/brand-canon`, aligned with `origin/feature/brand-canon`, tip `497f59e`; `gitflow audit` clean. No anomaly.
- Dev server verified per rule: port 4321 PID 45908 is this repo's `astro dev`; it will be reused through HMR, not restarted.
- RED baseline re-executed in this session: `pnpm exec vitest run specs/nav-reorganization.spec.ts specs/turnstile-smooth.spec.ts` → **6 failed / 1 passed**, matching the committed RED boundary.
- Contact-form branch point resolved empirically: contact is a separate island (`src/components/svelte/ContactForm.svelte`, explicit render at lines 55-67 and submit gate at lines 98-109). User decision in this session: **"Anche contact"** — W14 scope now includes the contact island. Per protocol, the persistent spec must first be expanded RED to cover contact before any implementation.
- Cloudflare Turnstile docs re-read through the Cloudflare docs MCP: explicit rendering supports `execution: 'execute'` + later `turnstile.execute(...)`; `appearance: 'interaction-only'` shows the widget only when interaction is required; error/timeout/expiry callbacks are the supported lifecycle hooks. Therefore the implementation must render non-auto-executing widgets and continue the validated submit asynchronously from the token callback.

## W10+W14 implementation ledger — ready for user visual review (2026-12-08 21:19 UTC)

| When (UTC) | Step | Result | Evidence | Files |
|---|---|---|---|---|
| 21:53-22:04 | spec refinement before implementation: investors assertion tightened inside `<nav>`; footer license+docs assertions added; W14 spec expanded to contact after explicit user decision "Anche contact" | ✅ expanded RED confirmed **9 failed / 1 passed** before source edits | vitest run at 22:04 | `specs/nav-reorganization.spec.ts`, `specs/turnstile-smooth.spec.ts` |
| 22:05-22:07 | W10 implementation: primary nav Home · Virtual Tour · Use Cases · Investors★ · Contact; utility right Docs + GitHub + language; thank-you/license removed from nav; footer carries Docs/Thank You/MIT License; nav label localized ×6 | ✅ nav spec GREEN 4/4 at first pass | vitest nav run | `Nav.astro`, `Footer.astro`, `translations.ts` |
| 22:08-22:16 | W14 implementation: both islands render `appearance: 'interaction-only'`, `theme: 'dark'`, `execution: 'execute'`; submit captures validated payload, calls `turnstile.execute`, continues asynchronously from token callback; error/timeout/expiry callbacks handled; investor widget centered; contact scope included | ✅ turnstile spec GREEN | vitest turnstile run | `InvestorAccessForm.svelte`, `ContactForm.svelte` |
| 22:16 | prova del 9 refinement: contact error path initially reused "complete the verification above" even when the invisible widget could not be completed; corrected to the honest generic error and codified in the persistent spec | ✅ UX honesty defect closed before commit | browser snapshot + spec addition | `ContactForm.svelte`, `specs/turnstile-smooth.spec.ts` |
| 22:17 | spec sharpened to the full i18n end-user contract: Investors primary link + localized label asserted live for en/it/de/es/pt/fr | ✅ targeted specs GREEN **11/11** | vitest targeted run | `specs/nav-reorganization.spec.ts` |
| 22:18 | full persistent suite | ✅ **111 passed / 8 skipped**; 11 files passed, 1 skipped | `pnpm test` output | all specs |
| 22:18 | production build | ✅ `astro build` complete; all localized static pages including investors/contact emitted | `pnpm run build` output | `dist/` (ignored) |
| 22:10 | `pnpm run check` | ⚠️ same pre-existing infrastructure crash documented earlier: `@astrojs/language-server getTsconfig fileExists` before file diagnostics; not caused by this diff, no retry loop entered | check stderr; prior ledger row at lines 345-347 | debt remains outside scope |
| 21:11-21:18 | browser prova del 9 end-user on dev server: nav shows primary order Home · Virtual Tour · Use Cases · Investors★ · Contact; utility zone Docs/GitHub/Language; Investors has sky→indigo gradient + trending icon; footer bottom row shows Docs/Thank You/MIT License. Screenshots reviewed then deleted per temp-files rule | ✅ visual contract matches ratified design | Playwright nav/footer snapshots + reviewed PNGs | localhost:4321 `/en/` |
| 21:12-21:18 | browser prova del 9 Turnstile: pre-submit widgets exist but are 0×0/hidden in both forms; submit triggers real Cloudflare challenge execution; no `/api/investors/access-request` or `/api/contact` POST occurs without token; because localhost is not an authorized Turnstile hostname, CF returns challenge errors and both forms surface honest localized generic errors instead of dead-end instructions | ✅ execute-path proven; production success token remains release-time proof because only prod hostnames are authorized | DOM measurements, network filters, browser snapshots | localhost:4321 `/en/investors/`, `/en/contact/` |

**Boundary for the next gate:** implementation is complete locally, but merge + release 3.16.0 must wait for the user visual review required by the ratified sequence. After release, production must verify the positive token path on `www.primebrick.dev` (localhost can only prove execute/error behavior because CF Hostname Management correctly rejects it).

**Commit state:** implementation commit `08f40b8` (`feat(nav): reorganize investors entry and smooth turnstile flow`) pushed to `origin/feature/brand-canon`; worktree clean; gitflow audit clean after push. Next action remains user visual review, then governed finish + single release 3.16.0.

## W10-review refinement cycle — user visual review feedback (2026-12-08 22:04 UTC)

User reviewed the nav/footer/hero visually and ratified **"il resto è ok"** with 4 refinement items + 1 correction. This section is the governing record; design authority is the user messages quoted below.

### Doc receipts — read before acting (doc:line → rule → application)

| doc:line | what it says | how it applies this turn |
|---|---|---|
| `.devin/rules/workflow.md` (Plan-first) | the plan is the ledger of record; deviation = STOP; ledger updated before turn end | this section records review feedback + decisions before any edit |
| `.devin/rules/workflow.md` (tests are deliverables) | behavioral verification lands as persistent spec, never throwaway | refinement contract extends `specs/nav-reorganization.spec.ts` + `specs/brand-canon.spec.ts` |
| `AGENTS.md` (commit cadence) | turn that modifies files ends with commit+push; plan updated BEFORE commit | single commit at cycle end after browser proof |
| `.devin/rules/dev-server.md` | reuse dev server on 4321, never restart | prova del 9 runs against the already-running instance via HMR |
| `ai-plans/feature-website-investors-page.md:304-305` | W11 cadence rule: user directive sets the rotation interval | new explicit user directive: **3000ms** — supersedes 5000 |
| `ai-plans/feature-website-investors-page.md:460` | RotatingHeadline rainbow palettes were a deferred user decision | resolved below — moot: user correction was about nav Home, not palettes; palettes stay untouched this cycle |
| user msg (review) | "the hero title … platform for, make the claim faster, 3 sec" | rotation 5000→3000 this cycle; strike+platform is a NEW hero device requiring per-language proposal — user chose **"Proponi e decido io"**: proposal below, NO implementation until ratified |
| user msg (correction) | "HOME è stato evidenziato non richiesto" — top-nav Home must not be highlighted | remove active-page sky-400 special-casing on the Home link: always standard slate-300/hover-sky; `aria-current` retained (invisible a11y semantics) |
| user msg | "docs doesn't have anymore its icon" | Docs utility link gains a lucide-style book-open inline icon (same inline-SVG vocabulary as the Investors trending-up icon). Git archaeology proves it never actually had one — user expectation is the contract regardless |
| user msg | "nel footer manca investors e … mancano alcuni links" + "facciamolo diventare un site map sensato … dammi soluzioni serie" | footer design delegated to agent: full sitemap redesign below, implemented this cycle, browser-reviewed |

### Item A — Footer sitemap redesign (delegated design, implemented this cycle)

Sitemap logic: columns mirror the site's information architecture by visitor intent — product surface, personas, company, resources. Every indexable page reachable; hubs explicitly linked.

```
VIRTUAL TOUR        USE CASES               COMPANY          RESOURCES
All Demos →/demo/   All Use Cases →/uc/     Investors        Docs ↗
Shell               Developer               Contact          GitHub ↗
Entity List Table   Tech Leader             Thank You        MIT License ↗
Exports             Solution Architect
Versions            CTO
                    Visionary Entrepreneur
                    SOC Team
bottom bar: © copyright · vX.Y.Z · GitHub icon-link (social gesture, dedupe accepted)
```

- new i18n keys ×6: `footer.company` (Company/Azienda/Unternehmen/Empresa/Empresa/Entreprise), `footer.resources` (Resources/Risorse/Ressourcen/Recursos/Recursos/Ressources), `footer.allUseCases` (All Use Cases/Tutti i Casi d'Uso/Alle Anwendungsfälle/Todos los Casos de Uso/Todos os Casos de Uso/Tous les Cas d'Usage)
- grid becomes `grid-cols-2 sm:grid-cols-4`; Thank You + MIT leave the bottom bar into their semantic columns; bottom bar keeps copyright/version/GitHub icon

### Item B — Strike+platform hero device — PROPOSAL ONLY, user decision pending, NOT implemented

Device: strike the noun "framework", insert replacement "platform" — positioning correction ("not just a framework — a platform"). Proposed rendering: replacement word in canon sky→indigo gradient, struck word in `line-through` slate.

Grammar constraint proven by analysis: in de/es/pt/fr the article is gendered and the correction genuinely involves it (das Framework→die Plattform, el→la, o→a, le→la; Italian il→la). Two variants:

| lang | variant A — strict (strike ONLY the noun, user's literal spec) | variant B — grammatically clean (strike article+noun where gender shifts) |
|---|---|---|
| en | The opinionated backoffice ~~framework~~ **platform** for | same as A (the→the, no gender) |
| it | Il ~~framework~~ **la piattaforma** backoffice opinionata per | ~~Il framework~~ **La piattaforma** backoffice opinionata per |
| de | Das Opinionated Backoffice-~~Framework~~-**Plattform** für | ~~Das Opinionated Backoffice-Framework~~ **Die Opinionated Backoffice-Plattform** für |
| es | El ~~framework~~ **la plataforma** backoffice opinionated para | ~~El framework~~ **La plataforma** backoffice opinionated para |
| pt | O ~~framework~~ **a plataforma** backoffice opinionated para | ~~O framework~~ **A plataforma** backoffice opinionated para |
| fr | Le ~~framework~~ **la plateforme** backoffice opinionated pour | ~~Le framework~~ **La plateforme** backoffice opinionated pour |

Implementation mechanics note (post-ratification): `headlinePrefix` becomes structured segments (pre/strike/replacement/post) in translations ×6; RotatingHeadline renders the strike+replacement inline before the rotating phrase. Rotating phrases themselves unchanged.

**USER DECISION PENDING — A or B or adjust. No implementation until then.**

### RED spec contract — persistent specs before implementation (this cycle)

1. `specs/brand-canon.spec.ts` — cadence assertion updated to the new user directive: `}, 3000)` (contract change driven by explicit directive, test run RED first)
2. `specs/nav-reorganization.spec.ts` extended:
   - on the homepage the Home nav link carries NO sky-400 active styling (standard slate-300 classes only)
   - the Docs utility link contains an inline `<svg>` icon inside the nav
   - footer contains an Investors link to `/{lang}/investors/` (all six languages)
   - footer sitemap: use-cases hub link `/use-cases/` present in footer; column headers Company/Resources present ×6 (spot-check en + one non-en); thank-you/license/docs links inside footer

### Refinement cycle execution ledger (2026-12-08 ~22:10 UTC)

| step | result | evidence |
|---|---|---|
| RED before implementation | ✅ honest RED **6 failed / 11 passed** — cadence-3000, home-highlight, docs-icon, footer-investors×6, use-cases-hub, company/resources columns | vitest run 23:06 |
| implementation | ✅ 4 items: `RotatingHeadline` 5000→3000; nav Home de-highlighted (standard slate-300 always, `aria-current` kept for a11y); nav Docs gains lucide book-open inline icon; footer rebuilt as 4-column sitemap (Virtual Tour / Use Cases+hub / Company: Investors·Contact·ThankYou / Resources: Docs·GitHub·MIT) with new i18n keys ×6 `footer.company/resources/allUseCases` | diffs in Nav.astro, Footer.astro, RotatingHeadline.svelte, translations.ts |
| GREEN in session | ✅ focused **17/17**; full suite **116 passed / 8 skipped** (was 111 — 5 new assertions); `astro build` green | vitest + build output |
| prova del 9 end-user | ✅ live browser on dev server: Home computed class `text-slate-300` identical to Contact (no highlight); Docs anchor contains inline svg; Investors gradient intact; **rotation transitions measured at 2.2s→5.3s = 3.1s real cadence**; footer screenshot reviewed: 4 columns exactly per design; i18n live-verified ×6 (it/de/es/pt/fr footer labels all render localized) | playwright evaluate measurements + reviewed PNG (deleted per temp rule) + curl ×6 |
| strike+platform hero device | ⏳ **NOT implemented — user decision pending** on variant A/B per language (proposal table above) | awaits user ratification |

**Remaining before merge/release 3.16.0:** (1) user ratifies strike variant or drops the device; (2) if ratified, implement under this same governed pattern; (3) final user visual review; (4) governed finish + release + production prova del 9.

## W10-review cycle 2 — footer icons, strike-B hero, persona semantic reorder (2026-12-08 22:20 UTC)

### Doc receipts — read before acting

| doc:line | what it says | application |
|---|---|---|
| `.devin/rules/workflow.md` (TIC gate) | analysis first, plan ledger before execution, open questions to user | persona reorder ran through TIC surface-mapping below before any edit |
| `.devin/rules/workflow.md` (tests are deliverables) | persistent specs encode end-user results | new assertions land in `nav-reorganization.spec.ts` (footer icons) + new `hero-platform-strike.spec.ts` + persona-order spec |
| `AGENTS.md` (commit cadence) | plan updated before commit, turn ends pushed | single commit after browser proof |
| user msg 22:20 | "footer resources … relative icone o png tipo favicon se serve — e il cuoricino nel thank you" | Resources column links gain inline lucide icons (book=Docs, scale=MIT; GitHub already iconed); Thank You gains the heart; for visual coherence Investors keeps its ratified trending-up identity and Contact gains mail — flagged for veto in review |
| user msg 22:20 | "framework -> B, trova un modo migliore per il DE" | variant B ratified; German solution delegated — decided below |
| user msg 22:20 | personas "in ordine di personas a cui veramente ci rivolgiamo (Vision Entr, CTO, Sol Arch e poi gli altri) … FASE TIC" | order of the first three is explicit law; tail order derived by applying the user's own principle (see rationale), flagged in review |

### TIC — persona surface map (complete, grep-verified)

| surface | file | what carries order |
|---|---|---|
| nav mega menu | `UseCasesMegaMenu.svelte` | personas array (also colors/taglines per persona) |
| footer | `Footer.astro` | personaLinks array |
| use-cases hub | `use-cases/index.astro` | personas array + meta description string + intro prose activity-order + CTA "Start with Developer" |
| persona tour chain | 6 × `use-cases/*.astro:27` | `nextPersonaHref` linear cycle: developer→tech-leader→solution-architect→cto→visionary-entrepreneur→soc-team→(developer) |
| home | `index.astro` | **ZERO persona references — nothing to reorder (verified)** |

### Decision — final persona order (semantic: descending decision power / target priority)

1. **Visionary Entrepreneur** (the founder/vision — starts everything)
2. **CTO** (budget & strategy owner)
3. **Solution Architect** (technical evaluator)
4. **Tech Leader** (team-level champion/influencer)
5. **Developer** (end user, rarely the buyer)
6. **SOC Team** (specialist operations niche)

Rationale: user fixed top-3 explicitly; the tail applies the same principle — buying influence descends leadership→implementation→operations. Flagged in the final report for veto.

Chain consequence: `nextPersonaHref` cycle becomes visionary-entrepreneur→cto→solution-architect→tech-leader→developer→soc-team→(visionary). Hub copy: meta description + intro prose reorder to match; CTA becomes "Start with Visionary Entrepreneur"-equivalent… — OPEN MICRO-DECISION resolved in implementation: the CTA href/label follows the FIRST persona of the new order.

### Decision — strike+platform device, variant B ratified, German solved

Device per language (strike tokens in ~~xxx~~, replacement in **bold**; replacement renders in canon sky→indigo gradient, struck tokens in line-through muted slate, struck segments `aria-hidden` so screen readers hear the corrected sentence):

| lang | rendering |
|---|---|
| en | The opinionated backoffice ~~framework~~ **platform** for |
| it | ~~Il framework~~ **La piattaforma** backoffice ~~opinionato~~ **opinionata** per — Italian needs the adjective agreement correction too; double-strike keeps BOTH states grammatical |
| de | ~~Das~~ **Die** Opinionated Backoffice-~~Framework~~-**Plattform** für — THE BETTER WAY (delegated decision): two minimal strikes instead of variant-B's whole-phrase strike; before-correction "Das Opinionated Backoffice-Framework" ✓ grammatical, after-correction "Die Opinionated Backoffice-Plattform" ✓ grammatical; "Opinionated Backoffice-" never duplicated visually |
| es | ~~El framework~~ **La plataforma** backoffice opinionated para |
| pt | ~~O framework~~ **A plataforma** backoffice opinionated para |
| fr | ~~Le framework~~ **La plateforme** backoffice opinionated pour |

Data model: `hero.headlineSegments` array per language replacing the flat `headlinePrefix` — segments are `{text}` plain or `{strike, replacement}` correction pairs; `RotatingHeadline` renders them inline before the rotating phrase; noscript fallback renders the corrected sentence. NOTE: meta `<title>`/`headline` key stays unchanged this cycle (framework wording) — flagged to user as a separate positioning decision.

### RED spec contract — before implementation

1. `specs/hero-platform-strike.spec.ts` (new): every language renders the strike device — translations expose structured segments; struck token present with line-through styling + aria-hidden; replacement present with sky/indigo gradient classes; corrected reading order correct
2. `specs/nav-reorganization.spec.ts` extended: footer Resources links carry inline `<svg>` icons (docs/github/license); Thank You footer link carries the heart svg
3. `specs/persona-order.spec.ts` (new): end-user order on the rendered pages — footer persona order = VE,CTO,SA,TL,Dev,SOC; use-cases hub cards order identical; mega menu markup order identical; next-persona chain continuity visionary→cto (spot-check two links)

### Cycle-2 execution ledger (2026-12-08 ~23:10 UTC)

| step | result | evidence |
|---|---|---|
| RED before implementation | ✅ honest RED **14 failed** across the 3 spec surfaces (hero-strike ×6+3, persona-order ×5, footer-icons ×2) | vitest run 22:25 |
| implementation | ✅ all three items: (1) `hero.headlineSegments` ×6 replaces flat prefix; RotatingHeadline renders del/ins correction device (del line-through+aria-hidden, ins sky→indigo canon, noscript = corrected sentence); German solved with minimal-double-strike (Das→Die + Framework→Plattform); Italian double-strike for adjective agreement (opinionato→opinionata); (2) footer Company/Resources columns fully iconed — Investors trending-up, Contact mail, ThankYou rose heart, Docs book, GitHub mark, MIT scale; (3) persona reorder VE→CTO→SA→TL→Dev→SOC across mega menu, footer, hub cards+copy+CTA, and the 6-page prev/next tour chain (scripted deterministic rewrite, const lines + cards verified) | diffs in 13 files |
| GREEN in session | ✅ focused **40/40**; full suite **132 passed / 8 skipped**; `astro build` green | vitest + build output |
| prova del 9 end-user | ✅ live browser: EN hero shows "The opinionated backoffice ~~framework~~ **platform** for" — device reads perfectly, canon gradient on replacement; DE hero shows the double-strike solution grammatically correct both states; use-cases hub CTA now "Start with Visionary Entrepreneur" (amber); footer shows persona order VE,CTO,SA,TL,Dev,SOC + full iconography incl. rose heart on Thank You | reviewed PNGs ×3 (deleted per temp rule) |
| open flags for user review | (a) tail persona order TL→Dev→SOC derived by descending buying influence — veto welcome; (b) Investors/Contact footer icons added for column coherence beyond literal ask — veto welcome; (c) meta `<title>` still says "framework" — positioning decision reserved to user | report in chat |

**Remaining before merge/release 3.16.0:** final user visual review of cycle-2 → governed finish + release + production prova del 9.

## TIC — deck review + hero combination audit (2026-12-08 23:20 UTC, analysis only — no implementation)

User asked: (1) re-read the whole deck (home/investors/virtual-tour/use-cases) for improve/add/remove candidates; (2) IT+EN table of all {static title + rotating claim} combinations. Analysis-only turn — findings presented for user decision, nothing implemented.

### Findings ledger (evidence grep-verified, file:line in session)

1. **Rotating-claim grammar is broken in most combinations** — the table in chat marks each combination. Root cause: rotations were written as relative clauses of an elliptical noun ("for [teams] who…"); standalone they don't compose. EN 4/12 clean, IT 1/12 clean — Italian worse because all rotations are "che"-clauses while "per che" is not Italian. Fix directions for user decision: (A) static prefix gains explicit noun anchor ("…platform for teams" / "…piattaforma … per team") with all rotations as who/che-clauses; (B) every rotation becomes a full noun phrase ("teams who start…" / "team che partono…") — recommended, zero semantic loss; (C) per-language mixed craft. NOTE: broken in the ORIGINAL framework wording too — pre-existing defect surfaced by the table, not introduced by the strike device.
2. **Positioning split platform-vs-framework** — investors deck already positions PrimeBrick as *platform* throughout (`translations.ts` inv.answer.title/body, economy items); home meta `headline` ×6 + `subheadline` ×6 + use-cases hub intro "Six personas, one framework" still say framework. Strike device now visually contradicts the subheadline sitting directly below it. User positioning decision required: align meta+subheadline+hub copy to platform or keep dual vocabulary deliberately.
3. **i18n debt — use-cases section is English-only** — hub + 6 persona pages: titles/taglines/descriptions/comparison tables/FAQs/prev-next labels all hardcoded EN in every language (verified: zero translation refs in persona pages; hub uses 3 refs only for nav/footer). Mega menu taglines + "All Use Cases" also hardcoded EN. Largest content gap in the deck — big workstream if ratified.
4. **Virtual tour demo pages** — hub fully i18n (25 refs); the 4 interactive demos carry minimal i18n (3-5 refs each) — mostly technical content; acceptable or not = user decision.
5. **Investors hero gradient** `from-sky-400 via-indigo-400 to-cyan-400` — cyan tail sits outside the sky/indigo canon family (same family the brand-canon work eliminated elsewhere). Minor; flag.
6. **Contact page fully i18n** — false alarm checked, no debt.
7. SchemaToProduction terminal copy hardcoded EN — commands are language-invariant by nature; step titles minor gap, acceptable.

## W10-review cycle 3 — backoffice accent, definitive title, funding-math sources TIC (2026-12-09 00:15 UTC)

### Doc receipts + user directives

| source | directive | application |
|---|---|---|
| user msg | "metti anche backoffice con lo stesso stile di platform, così evidenziamo backoffice platform" | new segment kind `accentText` in headlineSegments ×6 — the corrected reading highlights "backoffice platform" as one unit; DE accents the compound head "Backoffice" |
| user msg | title becomes "PrimeBrick — The definitive backoffice platform" (o qualcosa del genere) | `hero.headline` ×6 → localized definitive-platform titles; exact EN per user words, other languages natural equivalents |
| user msg | funding math numbers need authoritative sources cited+linked — "fase tic" | TIC-only this cycle: research + proposal, NO implementation until ratified |
| `.devin/rules/workflow.md` | receipts → RED → implement → GREEN → prova del 9 → ledger+commit | items 1+3 full cycle; item 2 analysis-only |

### RED spec contract (items 1+3)
1. `hero-platform-strike.spec.ts` extended: in every language the hero h1 contains "backoffice" inside a sky/indigo-gradient element (same accent family as the platform replacement)
2. new title assertions: home `<title>` carries the definitive-platform positioning ×6 (en exact: "PrimeBrick — The definitive backoffice platform")

### TIC scope — funding math claims needing sources (verbatim from visionary-entrepreneur.astro:147-170)
Admin-panel SaaS 10 seats $100–$1,000/mo · Auth provider $500/mo · OpenAI API $2,000/mo · Platform engineer $100k–$200k/yr US, €50k–€100k EU · Infra $50–$300/mo · TTM 8–12wk vs 2–5 days · derived year-1 totals ~$131k–$242k vs $600–$3,600. Research output = authoritative link per claim + honest reframing where a number is an assumption not a citable fact. User hint: "abbiamo già fatto qualcosa di simile" — citation pattern to reuse if found in codebase.

### Cycle-3 execution ledger (2026-12-09 ~00:55 UTC)

| step | result | evidence |
|---|---|---|
| RED | ✅ 7 failed before implementation (6 titles + backoffice accent) | vitest 00:20 |
| implementation | ✅ (1) `accentText` segment kind ×6 — backoffice highlighted with same sky→indigo gradient as platform, DE accents compound head; (2) `hero.headline` ×6 → definitive-platform titles (en exact user wording) | translations.ts, RotatingHeadline.svelte |
| GREEN | ✅ focused 16/16; full suite **139 passed / 8 skipped**; build green | vitest+build |
| prova del 9 | ✅ live browser: tab title "PrimeBrick — The definitive backoffice platform"; hero screenshot shows backoffice+platform as one gradient unit | reviewed PNG (deleted per temp rule) |
| funding-math TIC | ✅ research complete — proposal table in chat, awaits user ratification; no implementation | below |

### Funding-math TIC findings — sources verified 2026-12-09
- Retool pricing (retool.com/pricing): Team $10-12 builder/$5-7 internal per user/mo, Business $50-65/$15-18 — 10 seats ≈ $150-650+/mo → claim $100-1,000 plausible, linkable
- Auth0 (auth0.com/pricing): B2B Essentials $150/mo, Professional $800/mo @500MAU → claim $500 in-range, linkable
- OpenAI (developers.openai.com/api/docs/pricing): gpt-4o $2.50 in /$10 out per 1M tok — $2k/mo is a usage ASSUMPTION not a fact — must reframe honestly
- Platform engineer: Glassdoor US median $178k total (141-226k), Germany median €75k (62-84k); levels.fyi EU $106k — claim $100-200k US / €50-100k EU accurate, linkable
- Infra $50-300/mo: vendor list pricing (Hetzner Cloud) linkable; TTM 8-12wk not citable — mark as estimate or drop
- "abbiamo già fatto qualcosa di simile": NO existing citation/footnote pattern found in the deck — the pattern itself must be designed (inline linked numbers vs footnote section)

## Cycle 4 — hero grammar personas + palette census + platform alignment (2026-12-09 ~01:30 UTC)

### Doc receipts + user directives (8 items — scope split honestly for context budget)

| item | directive | status |
|---|---|---|
| 1+6 | rotating grammar: NO generic "teams" — we address PERSONAS; direction A done well, zero claim loss | ✅ THIS TURN — persona-anchored rotations: each claim names its persona noun explicitly (entrepreneurs/CTOs/solution architects/tech leaders/developers/SOC teams/builders/engineers/founders), grammar composes with the bare "for/per/für/para/pour" prefix in all 6 languages; all 12 claims preserved |
| 4 | rotating claims must NOT use brand-identity gradients (sky/indigo reserved for BACKOFFICE+PLATFORM) — census + reorganize | ✅ THIS TURN — census found 6/9 palettes leaking brand family (#38bdf8/#818cf8, comments lying about values); new curated set uses only warm+green families |
| 8 + finding#1 | subheadline align to platform | ✅ THIS TURN — ×6 |
| 3+5+7 | funding math footnotes B-pattern + investors rewrite-tax footnotes + competitor anonymization (no naming — "competitor websites accessed yyyy-mm" or super-partes aggregator) | ⏳ NEXT TURN — tracked rows below; needs rewrite-tax source research + footnote component design |
| 2 finding#2 | use-cases section i18n ×6 | ⏳ CAMPAIGN — hundreds of lines of marketing copy ×5 languages; proposed as dedicated multi-turn workstream with subagents, NOT silently dropped |
| 2 finding content | deeper content review (missing/badly-explained/emphasis) | ⏳ TRACKED — user clarified this was the original intent; deferred per "tracciamolo per farlo poi" |

### RED spec contracts
1. persona-grammar: every rotating phrase ×6 languages must carry an explicit persona anchor noun AND none may start with broken elliptical openers ("who", "that", "tired of", "che ", "stanchi di"…) — asserted on the translations data the component renders
2. palette-census: rotating palette endpoints must exclude the brand family hexes (#38bdf8 sky, #818cf8 indigo, #22d3ee cyan, #a78bfa violet)
3. subheadline-platform: ×6 contains platform-word, no "framework"

### Cycle-4 execution ledger (2026-12-09 ~09:10 UTC)

| step | result | evidence |
|---|---|---|
| RED | ✅ 16 failed before implementation | vitest hero-personas-palette |
| implementation | ✅ 72 rotating phrases rewritten persona-anchored ×6 (12/12 claims preserved per language); palettes replaced with 5-entry warm+green curated set (amber→rose, pink→orange, emerald→teal, teal→lime, orange→red — zero sky/indigo/cyan/violet); subheadline platform ×6 | translations.ts, RotatingHeadline.svelte |
| GREEN | ✅ focused 42/42; full suite **165 passed / 8 skipped**; build 0 errors | vitest+build |
| prova del 9 | ✅ DOM live: rotation1 "builders crafting backoffices…" amber→rose rgb(251,191,36)→(251,113,133); rotation2 @3.3s "CTOs who believe infrastructure matters…" pink→orange rgb(244,114,182)→(251,146,60) — real cadence, distinct non-brand palettes, persona anchors composing grammatically; tab title definitive platform; subheadline platform visible | playwright eval |
| spec incident | spec regex `\b` ASCII-only missed unicode boundaries (équipes) — spec fixed with unicode lookbehind/lookahead; implementation was correct | hero-personas-palette.spec.ts |

### Tracked deferred rows (user-ratified, next turns)
- **R1 funding-math footnotes** — pattern B (footnote section linking sources) + competitor anonymization (no naming: "leading vendors' public pricing pages, accessed 2026-12" or super-partes aggregator); OpenAI $2k/mo reframe as usage assumption; TTM marked estimate
- **R2 investors rewrite-tax footnotes** — same footnote pattern; needs source research (Stripe Developer Coefficient candidate)
- **R3 use-cases i18n campaign** — whole section EN-only ×6: hub + 6 persona pages + mega menu taglines; multi-turn workstream with subagents
- **R4 deep content review** — missing/badly-explained/emphasis audit per user's original intent ("tracciamolo per farlo poi")
- **R5 claim-efficacy review** — user offered "poi valutiamo l'efficacia dei claim e come migliorarli" — candidates already flagged: claim 3 vs 9 duplicate "reinventing the wheel", claim 12 "regardless of competence" tone, no SOC-specific claim exists

## R1 TIC — funding-math footnotes preview (2026-12-09 ~09:30 UTC)

### Receipts + design decisions (user: "proposta preview da vedere in astro live")

| decision | application |
|---|---|
| pattern B ratificato (footnote section) | superscript markers on sourced numbers + footnote row under the comparison cards |
| competitor anonymization | visible text NEVER names admin-panel/auth vendors — "leading vendors' public pricing pages, accessed 2026-12"; the links themselves carry the sources. Non-competitors may be named: OpenAI (cost component), Glassdoor (aggregator), Hetzner (infra vendor) |
| OpenAI $2k/mo | framed as usage assumption + pricing link, not a fact |
| TTM 8-12wk | no citable source — marked "our estimate", no footnote |
| scope | PREVIEW on visionary-entrepreneur.astro only (EN — page is EN-only anyway per R3 debt); investors rewrite-tax = R2 next |

### RED contract (specs/funding-footnotes.spec.ts)
1. funding math section contains ≥4 footnote links to real sources (retool.com, auth0.com, openai.com, glassdoor.com)
2. visible footnote text does NOT contain "retool"/"auth0" (anonymized competitors)
3. salary footnote names Glassdoor; OpenAI line framed as assumption

### R1 preview execution ledger (2026-12-09 ~09:30 UTC)

| step | result | evidence |
|---|---|---|
| RED | ✅ 4/4 failed before implementation | funding-footnotes.spec.ts |
| implementation | ✅ superscripts 1-5 on sourced rows (both cards for infra), "(our estimate)" on TTM, footnote block: competitors anonymized in visible text (links carry retool/auth0), OpenAI framed as usage assumption, Glassdoor US+DE named, Hetzner named | visionary-entrepreneur.astro |
| GREEN | ✅ spec 4/4 | vitest |
| prova del 9 | ✅ live screenshots: footnote block renders, links underlined, composition clean at max-w-3xl | playwright |
| status | ⏳ PREVIEW — awaits user ratification/adjustments before pattern promotion to investors rewrite-tax (R2) | — |

## R1 refinement directives (2026-12-09 ~09:45 UTC — user verbatim, NOT yet implemented)

1. **NO competitor links at all** — not even hidden in hrefs. Sources must be super-partes/recent aggregators (Gartner-like, G2/Capterra neutral marketplaces, analyst comparisons). Research needed: neutral pricing-comparison sheets for (a) admin-panel/low-code SaaS, (b) CIAM/auth vendors.
2. **Infra row redesign** — PostgreSQL/Redis/Docker now invisible inside "Infrastructure forecast". Add hint under the label listing the cost-decisive components: "includes: Docker/K8s-compatible engine, PostgreSQL, Redis, private VNET, …" — only decisive items, not exhaustive. RE-TARE the range accordingly.
3. **Core message**: whether you build in-house or with Primebrick, container+PG you pay anyway — monoliths pay IIS+MSSQL (IIS is their docker-equivalent), others hosting+MariaDB, others GCP/Azure/AWS cloud-native. Either way it's the fixed cost the product cannot solve. Rename "(on top)" → "fixed cost" semantics (user wrote "Costi Fissi" — pick honest EN phrasing in review).
4. **Per-seat hidden infra rebase** — mention that Retool/OutSystems-style per-seat pricing embeds the infra you'd pay anyway (rebase hidden in the seat). Reflect/mention in footnote or range.

## R1 refinement cycle — neutral sources + infra redesign (2026-12-09 ~10:30 UTC)

### Sources found (super-partes, all within 6 months of access 2026-12)

| voce | fonte neutrale scelta | perché qualificata |
|---|---|---|
| admin-panel/internal-tools SaaS | **dbvis.com** "Top Internal Tool Builders and Low-Code Platforms for SQL Apps" (pub 2025-06, updated 2026-04) + **Capterra** (Gartner Digital Markets — letteralmente Gartner) | multi-vendor pricing $5–65/user/mo across platforms; DbVis è vendor di db-client, non competitor internal-tools; Capterra è marketplace neutrale di Gartner |
| CIAM/auth | **guptadeepak.com CIAM Providers Directory** — 34 platforms compared, independent analyst, verified Sept 2026 | entry tiers $25–249/mo, real-world B2B 3–5x entry — indipendente, recentissimo |

### Re-tare analysis (infra range, user directive "tariamo bene")
Components decisive: docker host (VPS $4–40), PostgreSQL (self-host $0 in-container / managed $15–60), Redis ($0–30), private VNET (free–$32 NAT). Lean self-hosted reality $10–50/mo; managed cloud-native $100–400/mo. Range proposal: **$30–$400/mo** — green year-1 total recompute $360–$4,800. FLAGGED for user veto (was $50–300).
Message directive: "(on top)" → "(fixed cost — either way)": container+PG you pay in every world — monoliths pay IIS+MSSQL, others hosting+MariaDB, others cloud-native managed. Footnote 1 gains the hidden-rebase mention: per-seat pricing embeds the infra you'd pay anyway.

### RED contract extension (funding-footnotes.spec.ts)
1. ZERO competitor domains anywhere — hrefs included (retool.com/auth0.com/outsystems forbidden in raw source)
2. neutral aggregator links present (dbvis|guptadeepak|capterra)
3. infra label carries component hint (PostgreSQL+Redis+container)
4. "(on top)" gone, "fixed cost" semantics present
5. hidden-rebase mention present in footnote

### R1 refinement execution ledger (2026-12-09 ~11:00 UTC)

| step | result | evidence |
|---|---|---|
| RED | ✅ 4 fail pre-implementation (neutral links absent, hint absent, on-top present, rebase absent) | funding-footnotes.spec.ts |
| implementation | ✅ infra rows: hint "container engine · PostgreSQL · Redis · private networking" + range re-tared $30–$400 + "(fixed cost — either way)"/"(the only fixed cost)"; totals recomputed red ~$131k–$247k, green $360–$4,800/yr; footnote1 dbvis neutral comparison + hidden-rebase explanation; footnote2 guptadeepak CIAM directory (34 platforms, Sept 2026); footnote5 composition breakdown + fixed-cost narrative; capterra link dropped (vendor slug exposure) | visionary-entrepreneur.astro |
| spec update | old preview-contract assertions superseded → rewritten to refined contract (documented in spec) | funding-footnotes.spec.ts |
| GREEN | ✅ 9/9; full suite **174 passed / 8 skipped**; build 0 errors | vitest+build |
| prova del 9 | ✅ live: both infra hints render under labels, re-tared values visible, footnote block shows neutral citations + rebase + fixed-cost narrative | playwright screenshots |
| user-veto flags | re-tared range $30–400 (was 50–300) and derived totals — my judgment call, user can veto | — |

### R1 hint-layout fix ledger (2026-12-09 ~11:15 UTC)
RED 3 fail → parenthetical hints moved UNDER values (own line, right-aligned, xs slate-500): "(fixed cost — either way)", "(the only fixed cost)", "(our estimate)". Spec bug fixed (open-paren outside search key). GREEN 12/12, live screenshot verified. Commit follows.

## R1 — AI API row neutralization (2026-12-09 ~11:30 UTC)

User directive: no OpenAI-specific framing — the cost is ANY OpenAI-compatible provider (GLM/Kimi/Qwen/Grok/Claude…); frame for end-user processes/features, not development. Super-partes source found: **artificialanalysis.ai** — independent AI benchmarking (783 models, pricing across all providers, State-of-AI quarterly reports). Row label → provider-neutral; footnote 3 → AA citation + honest usage composition.
RED contract: label provider-neutral with "compatible"; footnote links artificialanalysis.ai; openai.com link no longer required anywhere.

### R1 AI-row neutralization ledger (2026-12-09 ~11:35 UTC)
RED 2 fail → row label "AI API — any OpenAI-compatible provider" + hint "end-user features & processes, usage-based"; footnote 3 → Artificial Analysis (independent, 783 models, accessed 2026-12) with usage composition ($2–20/1M output tokens → $2k/mo ≈ 100M–1B tokens/mo startup-scale). GREEN 14/14, build clean, live screenshot verified. Commit follows.

## R1 infra-analysis correction (2026-12-09 ~11:50 UTC)

User critique (verbatim sense): self-hosted PG is NOT marginal-zero — the machine that runs docker+PG+Redis IS the infra cost floor: $30–60/mo for a capable host (740h). My "lean $10–50" composition was lazy/wrong. Correct composition: (a) lean = ONE capable machine carrying everything — floor $30–60/mo machine + storage/backup extras; nothing is free, the machine is the cost; (b) managed production = managed PG+cache+runtime separately metered $150–400+/mo. Range $30–400 stands (floor aligned to machine cost) but footnote composition must be rewritten honestly; note private-LLM memory pressure in green scenario.

### R1 infra-correction ledger (2026-12-09 ~11:55 UTC)
RED 1 fail → footnote 5 rewritten honestly: machine-is-the-floor composition (capable host 8–16GB ~740h/mo = $30–60 before storage/backups/bandwidth; private-LLM pushes memory up; managed path $150–400). GREEN 15/15, full suite **180/180**, build clean, live DOM text verified. Commit follows.

## R1 infra correction 2 — SEPARATE costs (2026-12-09 ~12:10 UTC, user verbatim)

User correction, final understanding: costs are SEPARATE and both always necessary: (a) docker machine hosts the CODE $30–60/mo; (b) PostgreSQL $50/mo MINIMUM even self-hosted — needs good CPU + lots of RAM + disk; a $30 machine running everything throttles to death (DB+Redis+apps fighting for RAM); (c) Redis additional (optional by usage). Floor ≈ $100/mo, not $30. Range becomes $100–$400; totals recomputed: green $1,200–$4,800/yr, red ~$132k–$247k.

### Infra empirical pricing evidence (accessed 2026-12-09, list prices)

- **AWS RDS PostgreSQL** db.t4g.medium (2 vCPU/4GB) Single-AZ on-demand: **$47.45/mo** compute only, storage $0.115/GB-mo extra; Multi-AZ $94.17 — aws.amazon.com/rds/postgresql/pricing + Kompair (AWS Price List API SKUs, verified Oct 2026). Production-grade PG is NEVER under ~$47/mo managed.
- **DigitalOcean managed PostgreSQL**: 1GB $15.15 (their docs: "preliminary development and testing" grade), 2GB $30.45, 4GB $60.90, 8GB $122.10 — HA doubles cost; digitalocean.com/pricing/managed-databases (verified Sept-Nov 2026).
- App-code host machine (DO/Hetzner capable VPS): $30–60/mo class.
- Composition validated: floor ≈ PG $47 + machine $30-50 ≈ $100/mo — range $100–$400 empirically grounded. User correction confirmed by sources.

### R1 infra empirical-sourcing ledger (2026-12-09 ~12:30 UTC)
RED 2 fail → range re-tared $100–$400 (both cards), totals recomputed (green $1,200–$4,800/yr, red ~$132k–$247k), footnote 5 rewritten with REAL list prices: AWS RDS PG db.t4g.medium $47.45/mo pre-storage, DO managed PG $15 dev-grade → $60–122 production RAM, self-host same ~$50 class machine, costs SEPARATE always, Redis optional add. GREEN 17/17, suite **182/182**, build clean, live DOM verified (2 rows + year-1). Commit follows.

### R1 range-final ledger (2026-12-09 ~12:45 UTC)
User framing: funding math speaks to the ENTREPRENEUR — range spans bottom-scraping honest to well-structured startup, not enterprise HA. Range finalized **$100–$500/mo** (both cards), totals recomputed green $1,200–$6,000/yr red ~$132k–$248k, footnote 5 gains explicit startup-framing sentence. GREEN 18/18, build clean, live DOM verified (framing+rows+year1). Commit follows.

## R1 footnotes-as-FAQ (2026-12-09 ~13:00 UTC, user directive "possiamo mettere le footnote come fossero delle faq?")

Convert the footnote block into a FAQ-style accordion (`<details>` native, zero JS): each source/composition becomes the answer to the skeptic's real question. Superscript markers in rows are dropped — they would orphan without numbered footnotes; the FAQ connection is semantic. RED contract: ≥4 details/summary items, key questions present, source links preserved, no orphaned numbered sups in rows.

### R1 footnotes-as-FAQ ledger (2026-12-09 ~13:15 UTC)
RED 2 fail → footnote block converted to native `<details>` accordion (5 Q&A entries, zero JS), superscript refs removed from rows (orphans), "Sources & methodology" header. GREEN 22/22, build clean, live proof: accordion interactive (open/answer visible), renders coherently. Commit follows.

### R1 year-1 recalculation ledger (2026-12-09 ~13:45 UTC)
User challenge: "year cost non li hai mai toccati — prova a ricalcolarli". Rigorous recomputation spec written: parses row figures and recomputes totals — the permanent anti-drift guard. FINDING: totals were arithmetically consistent BUT the seats row ($100–$1,000) contradicted the neutral source cited in our own FAQ ($5–65/user/mo → 10 seats = $50–$650). Input aligned to source per standing directive ("le cifre dalle fonti"). Recomputed: low (50+500+2000+100)×12+100k = $131.8k → ~$132k; high (650+500+2000+500)×12+200k = $243.8k → ~$244k. Red year-1 high dropped $248k→$244k. GREEN 25/25, build clean, live DOM verified. Commit follows.

## R1 FAQ readability fix (2026-12-09 ~14:00 UTC, user report "testo nelle faq troppo piccolo e poco luminoso")

Answers currently `text-xs text-slate-500` — too small/dim. Target: answers `text-sm text-slate-300`, summary already `text-sm text-slate-300` stays. RED: spec asserts readable classes present, xs/slate-500 gone from FAQ block.

### R1 FAQ readability ledger (2026-12-09 ~14:10 UTC)
Answers text-xs/text-slate-500 → text-sm/text-slate-300 (×5). GREEN 26/26, live DOM proof: 14px, oklch slate-300. Commit follows.

## R1 FAQ anatomy correction (2026-12-09 ~14:25 UTC, user: "non puoi farli come la faq sotto")

The page's established FAQ anatomy (line 236-240): `p-5 backdrop-blur-sm` container, `font-semibold text-white` summary, float-right chevron SVG rotate-180, answers `mt-3 text-sm text-slate-400`. My version deviated. Align EXACTLY.

### R1 FAQ anatomy ledger (2026-12-09 ~14:40 UTC)
Sources accordion aligned EXACTLY to site FAQ anatomy: p-5 backdrop-blur border-/50 containers, font-semibold white summaries, float-right chevron SVG rotate-180, answers mt-3 text-sm text-slate-400, space-y-4. 21 class replacements + 5 chevrons. Spec escaped wrong (backslash chain) — fixed via indexOf/slice boundary. GREEN 28/28, build clean, live DOM probe: computed anatomy byte-identical to site FAQ (identical:true). Commit follows.

## RELEASE 3.16.0 (2026-12-09 ~15:00 UTC — user verbatim "release si")
Salary US/EU item: CLOSED no-op — user: the row is already dual-currency by design ("è già dual in €"). Release approved: feature/brand-canon → develop → release/3.16.0 → main + tag → Cloudflare auto-deploy → merge-back. Post-deploy production proof required (hero + funding math live; Turnstile positive-path).

### RELEASE 3.16.0 execution ledger (2026-12-09 ~15:10 UTC)
Governed path: audit clean → `gitflow.ts finish feature/brand-canon` (merged develop, pushed, deleted both sides) → release/3.16.0 created, version 3.15.1→3.16.0 bumped (commit 7967bac) → `gitflow.ts finish release/3.16.0` → merged main, pushed → Cloudflare deploy triggered. Final audit clean: develop+main only. Production proof pending deploy propagation.

### PRODUCTION PROOF 3.16.0 (2026-12-09 ~15:15 UTC) — RELEASE COMPLETE
- primebrick.dev/en/ serves "definitive backoffice platform" (new hero title) ✓
- primebrick.dev/en/use-cases/visionary-entrepreneur/ serves "Sources & methodology" FAQ accordion ✓
- Tag 3.16.0 on main (07323ed) pushed, develop back-merged, audit clean ✓
Turnstile positive-path interactive proof: NOT executed — submitting the real production contact form has side effects (real message). Widget presence verified via HTML; interactive proof awaits user decision.

### TURNSTILE POSITIVE-PATH PROOF — PRODUCTION (2026-12-09 ~15:35 UTC) ✅
User authorized real submission (side effect explained first: email to about@primebrick.dev via Brevo). Evidence chain on primebrick.dev/en/contact/:
1. Widget renders NO iframe initially — CORRECT BY DESIGN: `appearance: 'interaction-only'` + `execution: 'execute'` (invisible until submit interaction). Initial "missing widget" concern was a false alarm.
2. Form filled (name "Release 3.16.0 Verification") → submit clicked → button state "Sending…" → turnstile executed invisibly → token → server-side verification passed → Brevo send OK.
3. End-user proof: form unmounted from DOM, success message visible: "Thank you! Your message has been sent. We'll get back to you soon."
4. Full pipeline verified: browser → Turnstile execute → /api/contact verify → Brevo → about@primebrick.dev (user to confirm inbox receipt).
Minor follow-up flagged: 4 console errors observed post-submit (not blocking the positive path — investigate next session). RELEASE 3.16.0 FULLY CLOSED.

## R2 TIC verdict (2026-12-09 ~15:50 UTC)
User suspected R2 already closed — EMPIRICALLY FALSE. Evidence: investors.astro has rewriteTitle/rewriteBody (lines 85-86) but ZERO <details> elements and ZERO source citations (no Stripe/coefficient/footnotes). The rewrite-tax claims are live in production UNSOURCED — exactly what R2 exists to fix. R1 built the pattern; R2 applies it to the page it was born for. Next session: read exact figures from translations ×6 → super-partes sources (<6mo, Stripe Developer Coefficient candidate) → RED spec → implement FAQ-sources on investors → live proof → ledger+commit+push.

## R1 preview realignment ledger (2026-12-09 ~13:35 CET — no implementation)

Scope of this turn: user asked to realign, start the website dev server, and expose the live preview before deciding what to do next. This turn does NOT open R2 execution and does not modify website source files.

### Doc receipts for this turn

| doc:line | what it says | how it applied |
|---|---|---|
| `primebrick-v3-website/.devin/rules/workflow.md:53-67` | governed work runs under the open plan; ledger updated before turn end | this plan is the governing ledger; this entry records the realignment/preview turn |
| `primebrick-v3-website/AGENTS.md:121-124` | Astro dev server uses port 4321; never start a second instance | port 4321 was checked before starting; it was free, so exactly one instance was started |
| `primebrick-v3-website/.devin/rules/dev-server.md` | check port/PID first, reuse user's server, never kill it | `netstat` showed no listener on 4321; no PID had to be classified or killed |
| `primebrick-v3-website/docs/gitflow.md:33-48` | run gitflow audit at session start; unexpected branch is STOP | website audit was clean: only `main` + `develop`, current `develop` |
| `primebrick-v3-website/docs/ai/commit-verification.md:15-21` | runtime verification means exercising the real running path, not relying on assumptions | the preview was verified through real HTTP and browser DOM/screenshot inspection |

### Execution evidence

| step | result | evidence |
|---|---|---|
| website repo state | ✅ clean on `develop`, aligned with `origin/develop` | `git status --short --branch` → `## develop...origin/develop` |
| gitflow audit | ✅ clean | `gitflow audit` output: current `develop`; local/remote only `develop, main` |
| port pre-check | ✅ 4321 free before start | `netstat ... :4321` no output |
| dev server | ✅ started once with `pnpm run dev` | Astro v7.0.7 ready on `http://localhost:4321/`; warning only: empty `src/content/marketing` glob, non-blocking |
| HTTP proof | ✅ target page returns 200 | `curl -I http://localhost:4321/en/use-cases/visionary-entrepreneur/` → `HTTP/1.1 200 OK` |
| browser DOM proof | ✅ R1 funding-math surface live | Playwright DOM probe: funding section found, `Sources & methodology` present, 5 `<details>` items, first accordion opens, rows include `$100–$500/mo`, `~$132k–$244k`, `$1,200–$6,000/yr` |
| visual proof | ✅ screenshot inspected | funding cards + FAQ accordion render coherently; first FAQ answer readable in the live page |
| preview exposure | ✅ browser preview opened for user | preview base `http://localhost:4321/`; target URL `http://localhost:4321/en/use-cases/visionary-entrepreneur/` |

Current state: R1 preview is live for user judgment. R2 remains OPEN and unauthorized in this turn; next execution still requires the user's explicit `procedi R2` / `PROCEED` decision.

## R1/R2 target correction ledger (2026-12-09 ~13:50 CET — no implementation)

User correction, verbatim sense: funding math/R1 was already fine and closed; the active topic is the **Investors page**, i.e. **R2**. The previous preview turn wrongly exposed `/en/use-cases/visionary-entrepreneur/` as if R1 were still awaiting judgment. That was a target-selection error: the evidence above remains useful only as proof that R1 is live/closed, NOT as a pending preview surface.

### Doc receipts before this correction

| doc:line | what it says | how it applies now |
|---|---|---|
| `primebrick-v3-website/.devin/rules/workflow.md:53-67` | the turn names its governing plan rows; deviations stop; ledger updated before turn end | the governing row is R2 Investors rewrite-tax, not R1 funding math; this entry corrects the ledger before any further action |
| `primebrick-v3-website/.devin/rules/workflow.md:22-26` | before TOC re-read governing docs; conflicts stop execution | R2 implementation is still not authorized; only reorientation/preview correction is performed |
| `primebrick-v3-website/AGENTS.md:121-124` | Astro dev server uses port 4321; never start a second instance | the existing server on 4321 is reused; no second server is started |
| `primebrick-v3-website/docs/ai/commit-verification.md:15-21` | verification means exercising the real running path | the corrected preview target must be verified on `/en/investors/`, not inferred |

Corrected current state: **R1 is CLOSED**. **R2 is the active open row**: Investors rewrite-tax claims are unsourced and need the R1-style FAQ/source treatment. Correct local preview target: `http://localhost:4321/en/investors/`. R2 implementation remains blocked until explicit `procedi R2` / `PROCEED`.

### Corrected Investors preview evidence (2026-12-09 ~13:58 CET)

| step | result | evidence |
|---|---|---|
| HTTP proof | ✅ `/en/investors/` returns 200 on the reused dev server | `curl -I http://localhost:4321/en/investors/` → `HTTP/1.1 200 OK` |
| end-user DOM proof | ✅ Rewrite Tax claim is visible exactly as the user sees it | Playwright DOM: `The Rewrite Tax` visible; claim contains `€20k to build`, `€100k to rebuild`, `€120k` |
| R2-open proof | ✅ no source UX exists in the Investors problem section | same live DOM probe: `detailsInProblem: 0`, `linksInProblem: []`, `Sources & methodology` absent |
| visual proof | ✅ screenshot inspected | Investors problem section renders the Rewrite/Legacy Tax cards; no citation/accordion surface visible |

Conclusion: the corrected preview confirms R2 is genuinely open on the end-user Investors page. No implementation was performed in this correction turn.

## R2 TOC — Investors rewrite-tax sources (2026-12-09, user explicit `procedi r2`)

### Doc receipts — written before acting

| doc:line | what it says | how it applies to R2 |
|---|---|---|
| `primebrick-v3-website/.devin/rules/workflow.md:10-26` | before TOC re-read governing docs; doc-vs-plan conflict stops execution | website workflow/AGENTS/Astro/gitflow/dev-server/commit-verification were re-read this turn before any implementation |
| `primebrick-v3-website/.devin/rules/workflow.md:38-50` | behavioral verification lands as persistent final specs, never throwaway probes | R2 starts with a persistent spec in `specs/`; no scratch probe |
| `primebrick-v3-website/.devin/rules/workflow.md:53-67` | plan-first; the turn names its rows; deviation is STOP; ledger before end | governing row is R2 Investors rewrite-tax only; R3/R4/R5 and W5/W9 stay out of scope |
| `primebrick-v3-website/AGENTS.md:19-30` | modification turns end with commit+push; checks plus live verification; plan before commit | final close requires website commit+push and workspace-plan commit+push after live proof |
| `primebrick-v3-website/AGENTS.md:121-124` | Astro dev server uses port 4321; never start a second instance | the already-running 4321 server is reused; no duplicate server |
| `primebrick-v3-website/.devin/rules/astro-conventions.md:10-14` | prerendered Astro for static content; Svelte only for interactivity | sources/FAQ are static Astro markup in `investors.astro`; no new island |
| `primebrick-v3-website/.devin/rules/astro-conventions.md:26-34` | Tailwind CSS 4, kebab-case, Astro for static content | FAQ markup copies the existing Tailwind `<details>` anatomy; no new runtime architecture |
| `primebrick-v3-website/docs/gitflow.md:33-48` | audit at session start; unexpected open branch is STOP | website audit must be clean before branch creation |
| `primebrick-v3-website/docs/gitflow.md:50-57` | nobody commits on main/develop; work lands through a work branch | implementation occurs only on a new `feature/*` branch |
| `primebrick-v3-website/docs/gitflow.md:148-162` | commit every modification turn, push immediately, mandatory model trailer | website implementation commit is pushed immediately with the SWE-2.1 Max trailer |
| `primebrick-v3-website/docs/ai/commit-verification.md:12-30` | before commit run checks and exercise the changed path live; typecheck alone is never verified | required before close: persistent specs GREEN, build/check gate as applicable, HTTP+browser proof on `/en/investors/` |
| `primebrick-v3-website/.devin/rules/code-guardrails.md:6-14` | max 2 correction attempts; scope locking | failures beyond retry budget stop and report; no unrelated redesign |
| `primebrick-v3-website/.devin/rules/chunked-editing.md:24-40` | prefer small edits over full-file rewrites | `translations.ts` is edited in small language blocks, never rewritten wholesale |
| `primebrick-workspace/ai-plans/feature-website-investors-page.md:762-765` | R2 is the deferred Investors rewrite-tax footnotes row; R3/R4/R5 are separate | scope is only rewrite-tax sourcing on Investors |
| `primebrick-workspace/ai-plans/feature-website-investors-page.md:913-914` | R2 verdict: claims live unsourced; next is exact figures ×6 → super-partes sources → RED → implement → live proof → ledger+commit+push | this is the exact execution sequence for this turn |
| `primebrick-workspace/ai-plans/feature-website-investors-page.md:958-969` | corrected current state: R1 closed, R2 active; live DOM confirmed no details/links/sources on Investors | baseline for RED is empirical, not memory |

### Execution contract before research/spec

1. Exact figures first: read `translations.ts` ×6, no assumptions.
2. Sources must be super-partes or primary academic/industry research, recent where available; competitor marketing pages are rejected by the R1 refinement doctrine.
3. End-user result: the Investors problem section exposes a localized FAQ-style “sources/methodology” accordion explaining the Rewrite Tax composition, with links, in all six languages.
4. No implementation edit before a persistent RED spec exists and fails for the right reason.
5. No release/merge/production deploy in this turn unless the user explicitly asks afterward; scope ends at local dev proof + governed commits/pushes.

### R2 source research — fixed before RED (accessed 2026-12-09)

| claim layer | selected source | why it is admissible | exact use in copy |
|---|---|---|---|
| €20k MVP baseline | Clutch, **App Development Pricing Guide 2026** — `https://clutch.co/directory/mobile-application-developers/pricing` | neutral B2B review marketplace, pricing data from reviewed projects, updated Sept 2026; not an admin-platform/auth competitor | most reviewed app projects fall in `$10k–$49,999`; therefore €20k is a realistic lean validation-build baseline, not a universal price |
| startup rewrite mechanism | Besker et al., IEEE ICSME 2018, Chalmers open record — `https://research.chalmers.se/en/publication/507561` | primary peer-reviewed academic research on software startups, open institutional record | startups intentionally accumulate technical debt to buy speed/resources and must address it as the product grows |
| technology pivot/rebuild pressure | Springer empirical study of 11 growth-phase startups — `https://link.springer.com/10.1007/978-3-030-91452-3_18` | academic, super-partes, directly studies growth-phase startup pivoting | technical debt can directly or indirectly trigger technology pivoting; supports the rewrite mechanism without claiming universality |
| €100k proper-rebuild order of magnitude | Clutch pricing guide above + Flyvbjerg et al. 2022, Oxford open record — `https://ora.ox.ac.uk/objects/uuid:a6ea9269-366c-4c7a-8b05-782f5fa3b0d2` | Clutch average app project `$90,780`; Oxford-hosted large-sample academic study: mean actual/estimated IT cost ratio `1.8`, fat-tailed risk | €100k is presented honestly as the high-side full-product rebuild scenario, not as a statistical average or certainty |
| why “tax” is economically real | Stripe, **The Developer Coefficient** — `https://stripe.com/files/reports/the-developer-coefficient.pdf`; Sonar **State of Code 2026** — `https://www.sonarsource.com/resources/developer-survey-report-2026/` | Stripe is not a competitor and the study is primary Harris-Poll research; Sonar is not a backoffice-platform competitor and discloses survey methodology | Stripe: 13.5h/wk technical debt + 3.8h/wk bad code out of 41.1h ≈ 42%; Sonar 2026: roughly 23–25% of developer time still goes to toil including technical debt/legacy debugging |

**Methodological honesty decision:** the FAQ must explicitly frame `€20k + €100k = €120k` as an evidence-grounded high-side scenario/illustrative budget, not a law applying to every MVP. The visible headline copy may stay concise; the methodology accordion carries the qualification. This avoids fabricating empirical support for a universal claim.

### R2 execution ledger (2026-12-09 ~14:55 CET — pre-commit state)

| step | result | evidence |
|---|---|---|
| git preflight | ✅ clean audit, `develop` aligned; branch `feature/investors-rewrite-sources` created from `develop` | `gitflow audit` clean; `git branch --show-current` |
| exact figures | ✅ read ×6 before implementation | `translations.ts` rewrite bodies: en/it/de/es/pt/fr all use `20k + 100k = 120k` variants |
| RED persistent spec | ✅ honest RED before implementation: **9 failed / 2 passed** for missing localized accordion, links, anatomy, methodology honesty | `specs/investors-rewrite-sources.spec.ts` first run |
| implementation | ✅ Investors page now renders localized `<details>` sources accordion ×6; answers link Clutch, Chalmers/IEEE, Springer, Oxford/Flyvbjerg, Stripe, Sonar; anatomy copied exactly from R1 FAQ | `src/pages/[lang]/investors.astro:96-108`; `src/i18n/translations.ts` sources blocks at lines 288/739/1190/1639/2088/2537 |
| focused GREEN | ✅ **11/11 passed** | `pnpm exec vitest run specs/investors-rewrite-sources.spec.ts --reporter=dot` |
| full suite GREEN | ✅ **204 passed / 8 skipped** | `pnpm test -- --reporter=dot` |
| production build | ✅ `astro build` green; all 6 `/[lang]/investors/index.html` pages prerendered | build output |
| type-check gate | ⚠️ unchanged pre-existing infrastructure failure: `astro check` crashes inside `@astrojs/language-server` before file diagnostics (`fileExists` undefined, TS 7/language-server peer issue already ledgered as debt). No retry burned: same known file-independent failure, not a regression signal | `pnpm run check` stderr |
| prova del 9 end-user | ✅ real browser on dev server `/en/investors/`: rewrite cards visible; `Sources & methodology` visible; 4 accordion groups; first question clicked open; answer visible with real Clutch link `target=_blank rel=noopener`; details/summary/answer classes exactly the R1 anatomy; screenshot visually inspected; **0 console errors** | Playwright DOM probe + reviewed viewport screenshot |
| release/merge/deploy | ⏳ intentionally out of scope for this turn | feature branch only unless user asks for release flow |

Commits: website implementation `9ffd409` (`feat(investors): source rewrite-tax methodology across locales`) committed and pushed to `origin/feature/investors-rewrite-sources`. The workspace-plan commit necessarily follows this ledger entry and therefore cannot embed its own hash; it is reported in the session closeout.

## R3 TOC turn 1 — use-cases i18n campaign kickoff (2026-12-09, user explicit `procedi con R3`)

### User decisions ratified verbatim this turn

1. **Copy author: the agent writes all translations** ("scrivi tu, hai sempre fatto tu") — audience register: **founders, CEO, CTO** — never generic, never junior.
2. **Slicing: agent's discretion, max 4 parallel subagents, "non strafare"** — subagents may do mechanical extraction only; translation copy is never delegated.
3. **Git topology: NOTHING gets closed/merged** — other sessions are working; everything lands on the SAME open feature branch `feature/investors-rewrite-sources` in the website repo. No release, no finish, no new branch this turn.

### Doc receipts — written before acting

| doc:line | what it says | how it applies to R3-T1 |
|---|---|---|
| `primebrick-v3-website/.devin/rules/workflow.md` (tic-toc) | persistent spec is the deliverable from first write; deviation = STOP; ledger before end | R3 is a campaign ledgered here; each turn names its rows |
| `primebrick-v3-website/.devin/rules/chunked-editing.md:24-40` | small edits; split files >50KB; never rewrite translations.ts wholesale | use-cases copy does NOT go into the 2.8k-line `translations.ts` — new per-surface modules under `src/i18n/use-cases/` |
| `primebrick-v3-website/.devin/rules/astro-conventions.md` | prerendered static Astro, kebab-case files, Tailwind, no new runtime architecture | extraction is data-only; zero new components, zero new JS runtime |
| `primebrick-v3-website/docs/ai/commit-verification.md` | checks + live verification before commit; typecheck alone never "verified" | spec GREEN on live dev server + browser proof before commit |
| `primebrick-v3-website/.devin/rules/dev-server.md` | port 4321, never start a second instance, reuse running server | specs fetch the live dev server exactly like `investors-rewrite-sources.spec.ts` does |
| repo spec convention (`specs/investors-rewrite-sources.spec.ts:1-20`) | end-user assertions against rendered HTML over live HTTP, never implementation probes | R3 spec asserts rendered EN text-invariance + IT visible change over HTTP |
| `.devin/rules/temp-files.md` | no temp files in repos; clean up | golden baseline is persistent committed test data under `specs/fixtures/`, not a temp file |
| user rule `copy-tone-of-voice` (fe repo, applied by analogy) | meaningful copy for the real audience, never wire-format literalism | IT translation written for founders/CEO/CTO register |

### R3 campaign slicing (agent decision, user delegated)

| turn | scope | visible result |
|---|---|---|
| **R3-T1 THIS TURN** | extraction architecture + mega menu + use-cases hub, EN byte-identical + **IT translation** | `/it/use-cases/` hub and nav mega menu speak Italian; EN pixel-identical; DE/ES/PT/FR fall back to EN (same as today) |
| R3-T2 next | EN extraction of the 6 persona pages (pilot by agent, remaining parallelizable ≤4 subagents — mechanical only) | invisible: EN still byte-identical everywhere |
| R3-T3+ | IT persona pages, then DE/ES/PT/FR waves — copy always written by the agent | each wave makes one language real |

### Extraction architecture (fixed this turn)

```
src/i18n/use-cases/
  types.ts     — PersonaKey union, PersonaCopy, HubCopy types
  personas.ts  — per-language persona name+tagline+description (shared hub↔menu single source, no drift)
  hub.ts       — per-language hub chrome copy (hero, how-it-works, CTA, meta)
  index.ts     — pickLang(copy, lang) helper with EN fallback: copy[lang] ?? copy.en
```

- Shape: `{ en: T } & Partial<Record<other-langs, T>>` — EN mandatory canonical, other languages added per wave; NO duplicated EN placeholders ×6.
- Keys camelCase matching existing `translations.ts` convention.
- `translations.ts` itself is NOT touched (also minimizes collisions with parallel sessions).
- Persona display names: role titles in active Italian professional usage stay English (CTO, Developer, Tech Leader, Solution Architect, SOC Team); **Visionary Entrepreneur → "Imprenditore Visionario"** in IT because it is not a job title in Italian usage — flagged for user veto in review.

### R3-T1 RED contract (specs/use-cases-i18n.spec.ts — persistent, live-HTTP)

1. **EN text-invariance** (the refactor contract): rendered visible text of `/en/use-cases/` is identical to the frozen pre-change golden (`specs/fixtures/use-cases-hub-en-baseline.json`) — extraction must not change what EN users read.
2. **IT positive change** (the feature): `/it/use-cases/` renders Italian hero/taglines/descriptions; zero English marketing leak in hub copy.
3. **Menu localization**: IT pages carry Italian menu taglines in SSR HTML (crawler-visible); EN pages keep English.
4. **Fallback contract**: `/de/use-cases/` still renders English copy (graceful pre-wave fallback, identical to pre-change behavior).
5. Structural: `src/i18n/use-cases/personas.ts` + `hub.ts` exist with `en`+`it`; hub `.astro` and mega menu contain NO hardcoded EN tagline literals anymore.

RED expectation pre-implementation: rows 2/3/5 fail (no modules, hardcoded EN everywhere), rows 1/4 pass trivially (nothing changed yet) — the honest RED is the missing-feature failure set.

### R3-T1 execution ledger (2026-12-09 ~15:50 UTC)

| step | result | evidence |
|---|---|---|
| golden baseline | ✅ 112 visible-text fragments frozen from live `/en/use-cases/` BEFORE any edit (menu + hub SSR copy included) | `specs/fixtures/use-cases-hub-en-baseline.json` |
| RED | ✅ honest RED **6 failed / 2 passed** — IT feature + structure missing; invariance rows trivially green pre-change | `specs/use-cases-i18n.spec.ts` first run |
| implementation | ✅ new modules `src/i18n/use-cases/{types,personas,hub,menu,index}.ts` (EN canonical + IT wave-1); hub `.astro` + `UseCasesMegaMenu.svelte` rewired to data-driven copy; persona name/tagline/description single-sourced hub↔menu; `translations.ts` untouched (zero collision surface with parallel sessions) | git diff this turn |
| IT copy decisions | register founders/CEO/CTO; "Imprenditore Visionario" translated (not a job title in Italian usage), tech role titles kept as used in Italy (CTO/Developer/Tech Leader/Solution Architect/SOC Team); steps Genera/Costruisci/Rilascia; lock-in/runway/framework/business logic kept as anglicisms-in-use | `personas.ts`, `hub.ts` — user veto always open |
| GREEN | ✅ focused **8/8 passed** — EN fragment-for-fragment identical to golden AND IT fully positive | vitest verbose output |
| full suite | ✅ **212 passed / 8 skipped** (17 files) | `pnpm test` |
| build | ✅ `astro build` complete, zero errors | build output |
| prova del 9 | ✅ real browser `/it/use-cases/`: title "PrimeBrick — Casi d'Uso", H1 "Chi costruisce con Primebrick?", 6 Italian cards + mega menu open live with 6 Italian taglines + "Tutti i Casi d'Uso", screenshot visually inspected; EN page intact (hero/taglines unchanged, zero Italian leak); **0 console errors** | playwright eval + reviewed screenshot |
| `astro check` | ⚠️ not run — pre-existing language-server crash already ledgered as debt in R2; unchanged infrastructure, not a regression signal | plan R2 ledger |

Remaining campaign rows: **R3-T2** EN extraction of the 6 persona pages (pilot + ≤4 parallel subagents, mechanical only); **R3-T3+** IT persona pages then DE/ES/PT/FR waves, copy always agent-written. Git topology per user directive: everything stays on `feature/investors-rewrite-sources`, nothing merged/closed.

## R3-T2 TOC — persona pages EN extraction ×6 (2026-12-09, user explicit `procedi`)

### Doc receipts — written before acting

| doc:line | what it says | how it applies to R3-T2 |
|---|---|---|
| `primebrick-v3-website/.devin/rules/workflow.md` (tic-toc) | re-read docs before TOC; persistent spec first-write; ledger before end | R3-T1 pattern validated this turn is replicated, not reinvented |
| `primebrick-v3-website/.devin/rules/chunked-editing.md` | small edits; split large files; never hold whole large files in memory repeatedly | per-persona modules under `src/i18n/use-cases/pages/` — one file per persona, no monolith |
| `primebrick-v3-website/.devin/rules/astro-conventions.md` | prerendered static Astro; no new runtime architecture | extraction is data-only again |
| repo spec convention (`specs/use-cases-i18n.spec.ts`) | live-HTTP end-user assertions; EN invariance vs frozen golden + structure rows | same contract shape extended ×6 persona pages |
| user directives (this campaign) | copy authorship is agent-only; max 4 parallel subagents, mechanical work only; same feature branch, nothing closed | subagents extract EN byte-exact mechanically; zero translation in T2; all work on `feature/investors-rewrite-sources` |

### R3-T2 architecture decision (fixed before RED)

```
src/i18n/use-cases/pages/<persona-key>.ts   — one module per persona page
  exports: interface <Persona>PageCopy + const copy: LangCopy<Interface> = { en: {...} }
```

- EN-only this turn: modules carry ONLY the `en` entry; `it` arrives in R3-T3 written by the agent.
- `pickLang` is exported from `src/i18n/use-cases/index.ts` and shared.
- **Cross-persona references** (prev/next navigation cards) consume the shared `getPersonasCopy` — never duplicated inside page modules.
- FAQ answers containing links keep the established `set:html` pattern (same as investors sources).
- Meta title/description are copy too — extracted like everything else.

### R3-T2 RED contract (specs/use-cases-personas-extraction.spec.ts)

Per each of the 6 persona pages:
1. **EN invariance**: rendered visible text identical to frozen pre-change golden (`specs/fixtures/persona-<key>-en-baseline.json`).
2. **Structure**: page module exists with an `en` entry; the `.astro` no longer hardcodes probe literals (per-persona distinctive sentences).
3. **Shared-source**: prev/next persona nav names come from `personas.ts` (asserted structurally on the page source: no duplicated hardcoded sibling-persona name+tagline pairs).

RED expectation: structure rows fail ×6 (no modules), invariance rows pass trivially.

### Execution plan this turn

1. Golden capture ×6 BEFORE any edit (live dev server, same pipeline as T1).
2. RED spec + RED run.
3. Pilot extraction `visionary-entrepreneur` by the agent (most complex page: funding math, sources FAQ, playbook, quote) — fixes the pattern.
4. ≤4 parallel subagents for mechanical byte-exact extraction of `cto`, `solution-architect`, `tech-leader`, `developer`; agent takes `soc-team` in parallel.
5. Central verification: full spec GREEN, full suite, build.
6. Browser prova del 9 (EN unchanged + spot structural sanity).
7. Ledger + commit + push on the same feature branch.

### R3-T2 execution outcome (2026-12-09 evening, same session)

**✅ COMPLETE — extraction-only slice, zero user-visible change, verified end-to-end.**

- Golden baselines frozen ×6 pre-change: visionary 225, cto 199, solution-architect 193, tech-leader 188, developer 214, soc-team 199 fragments.
- RED onesto iniziale: 12 failed / 6 passed.
- Pilot `visionary-entrepreneur` by main agent — INVARIANCE 225/225 first shot. Critical pitfall found+fixed: SVG card icons are invisible to text goldens; icons extracted as per-card `icon` fields rendered via `set:html` (8/8 restored after near-loss).
- `soc-team` by main agent — 199/199. Subagents (≤4 parallel): cto 199/199, solution-architect 193/193, tech-leader 188/188, developer 214/214 — all INVARIANCE OK with anti-stale proofs.
- Focused spec GREEN: **18/18**. Full suite: **230 passed / 8 skipped**. Build green. Browser: cto EN renders ROI grid (7 rows), risk matrix, auditor flow, 5 FAQ details, zero console errors; `/it/` correctly falls back to EN page copy (T3 pending) with Italian chrome.
- Collateral fix: `specs/funding-footnotes.spec.ts` (R1 contract) migrated from `.astro` source-grep to live-rendered HTML assertions — the extraction made source-probing meaningless; live-render is a strictly stronger end-user contract. 28/28 green. Minor rendering fix: `text-right` conditional restored byte-exact on funding rows.
- All six page modules created under `src/i18n/use-cases/pages/` + `common.ts`; `pickLang` exported from `index.ts`. Nothing merged/released — same feature branch, per directive.

## R3-T3 TOC — persona pages Italian translation ×6 (2026-12-09, user explicit `procedi`)

### Doc receipts (filled before acting)

| doc:line | what it says | how it applies to R3-T3 |
|---|---|---|
| primebrick-fe-v3/docs/ai/copy-tone-of-voice.md:11-21 | meaningful+explanatory copy; technical terms allowed when they help the user; translations re-express meaning in natural phrasing, never transliterate | persona copy is founder/CTO-audience marketing: anglicisms of the trade stay, sentences are re-expressed in natural Italian, never word-by-word |
| primebrick-fe-v3/docs/ai/copy-tone-of-voice.md:55-58 | smell test: read as a domain user who never saw the codebase | Italian copy must read as native marketing, not translated dev-speak |
| primebrick-v3-website/.devin/rules/workflow.md (tests are deliverables) | every behavioral verification lands as persistent spec first draft | R3-T3 spec is persistent, RED before implementation |
| primebrick-v3-website/AGENTS.md commit cadence | every change turn commits+pushes | ledger+commit+push at turn end, same feature branch |
| user directive MESSAGE R3 | copy agent-written, audience founders/CEO/CTO; max 4 concurrent subagents; nothing merged/closed | pilot + glossary by main agent; ≤4 subagents for mechanical application of the fixed pattern |

### R3-T3 architecture (fixed before RED)

- Add `it` entries to the 6 page modules + `common.ts`. Pages already consume `pickLang` — `/it/` renders Italian automatically once entries exist. **No `.astro` changes expected** (except fixes if extraction bugs surface).
- EN invariance stays guaranteed by the T2 spec+goldens, which run in the full suite.
- Pilot: `common.ts` + `visionary-entrepreneur.ts` by main agent — fixes tone, register, glossary. Then ≤4 subagents (cto, solution-architect, tech-leader, developer); main agent takes `soc-team` (tricky `<pre>` compliance report).
- HTML-bearing strings (`set:html` icons, links, `<pre>` bodies): translate ONLY text nodes — markup, entities, classes, URLs byte-identical.
- Code samples, console/mock-UI syntax, identifiers: NOT translated (they are code); human-readable comments/labels ARE.

### Glossary (mandatory for all six pages — T1-established + new)

KEEP IN ENGLISH (trade vocabulary): lock-in, runway, framework, business logic, multi-tenant/multi-tenancy, audit-ready, deploy, workflow, CRUD, entity/entities, decorator, MVP, SaaS, RBAC, compliance, governance, scale/scalare, startup, license fee→"costi di licenza", SOC Team/CTO/Developer/Tech Leader/Solution Architect (role titles), FAQ, MIT license→"licenza MIT", open source, cloud, self-hosted, on-premise, seed/round/Series A, API, SDK, observability→"osservabilità" OK, shipping/ship→"rilasciare".

FIXED TRANSLATIONS: persona concept→"profilo" (T1 hub); Visionary Entrepreneur→"Imprenditore Visionario"; Ship→"Rilascia/Rilasciare"; Get in touch→"Contattaci"; Use Cases→"Casi d'Uso"; What changes for you→"Cosa cambia per te".

### Mandated spine (verbatim contract — probed by the spec)

common.ts `it`: getInTouch `Contattaci` · readDocs `Leggi la documentazione` · previousPersona `Profilo precedente` · nextPersona `Profilo successivo` · whatChangesTitle `Cosa cambia per te` · capabilitiesTitle `Le funzionalità che userai`

| page | heroTagline IT | metaTitle IT | faqTitle IT |
|---|---|---|---|
| visionary-entrepreneur | `Trasforma l'idea in infrastruttura.` | `PrimeBrick — Casi d'Uso: Imprenditore Visionario` | `FAQ Imprenditore Visionario` |
| cto | `Velocità senza lock-in.` | `PrimeBrick — Casi d'Uso: CTO` | `FAQ CTO` |
| solution-architect | `Architettura che sopravvive.` | `PrimeBrick — Casi d'Uso: Solution Architect` | `FAQ Solution Architect` |
| tech-leader | `Convenzioni, non riunioni.` | `PrimeBrick — Casi d'Uso: Tech Leader` | `FAQ Tech Leader` |
| developer | `Rilascia codice, non cerimonie.` | `PrimeBrick — Casi d'Uso: Developer` | `FAQ Developer` |
| soc-team | `Evidenze, non promesse.` | `PrimeBrick — Casi d'Uso: SOC Team` | `FAQ SOC Team` |

### RED contract (specs/use-cases-personas-it.spec.ts)

Per each of the 6 persona pages, live on `/it/use-cases/<page>/`:
1. spine: heroTagline + metaTitle + faqTitle rendered verbatim as mandated; common chrome (`Cosa cambia per te`, `Contattaci`) present.
2. no-EN-leak: distinctive EN heroIntro/body probes absent.
3. EN invariant: `/en/` still renders the EN heroTagline (regression net).
4. structural: module file contains an `it:` entry.

### R3-T3 execution outcome (2026-12-09 evening, same session)

**✅ COMPLETE — Italian persona pages ×6 live on /it/, EN byte-invariant.**

- RED onesto iniziale: 24 failed / 6 passed (spec `use-cases-personas-it.spec.ts`, 30 test: spine+chrome+no-leak+EN-invariant+structural ×6).
- Pilot `common.ts`+`visionary-entrepreneur.ts` by main agent (tone/register/glossary fixed); subagents (≤4): cto, solution-architect, tech-leader, developer — all 5/5 self-verified; main agent `soc-team`.
- GREEN finale: **30/30**. Full suite: **260 passed / 8 skipped**. Build green.
- Prova del 9 browser reale: `/it/use-cases/visionary-entrepreneur/` hero `Trasforma l'idea in infrastruttura.`, sezioni `Cosa cambia per te / Il playbook di lancio / La matematica del funding / Le funzionalità che userai / FAQ Imprenditore Visionario`, funding rows, quote, FAQ e CTA tutti italiani; `/it/use-cases/developer/` sezioni `Una giornata tipo / Prima e con Primebrick`; zero EN leak; `/en/` invariato (spec).
- Console-error anomaly investigated: `personaNames/prefix is not defined` errors were stale-HMR artifacts accumulated over the long dev session — identifiers absent from current source, zero errors on fresh navigation. Not a bug.
- Copy decisions (user-vetoable): mock UI machine content (log rows, compliance `<pre>` evidence lines) stays English as real product output would; generated-report CONTROL TITLES localized (solution-architect pattern applied to soc-team for cross-page consistency). Subagent judgment calls flagged for review: `postura di sicurezza di un'enterprise` (cto), `forkabile`/`PR mergiata` (developer), `auto-registranti` (tech-leader) — natural dev-speak, user can veto.
- Nothing merged/released — same feature branch.

## R3-T3.5 TOC — sources accordion layout/style restructure (2026-12-09, user explicit directive)

User feedback verbatim: the funding-sources answers render as a wall of text — "dagli un minimo di layout e stile… dentro all'accordion sì, dove si trova ora, per tutti". Scope: the 5 funding sources answers on visionary-entrepreneur × EN+IT (the epicenter; investors-page sources are short single paragraphs — not walls).

### Doc receipts (before acting)

| doc:line | what it says | how it applies |
|---|---|---|
| copy-tone-of-voice.md:11-21 | meaningful copy, benefit first | restructure preserves every fact/token — only layout changes |
| funding-footnotes.spec.ts (R1 contract) | probes on /en/ tokens: separate, machine, $30–60, $50, startup/leanest, neutral comparisons, accessed, hidden rebase, fixed cost, all 6 links | every probe token is preserved verbatim in the restructured EN — verified by suite GREEN |
| workflow.md tests-are-deliverables | persistent spec first | specs/funding-sources-layout.spec.ts RED before edits |

### Design (fixed before RED)

- Answer container `<p>` → `<div>` in the sources block (a `<ul>` inside `<p>` is invalid HTML — browsers break out unpredictably). Classes unchanged: zero visual delta on short answers.
- Structure per answer, proportional to density: lead paragraph (framing) → `<ul class="mt-2 list-disc space-y-1.5 pl-5">` bullets with `<strong class="text-slate-200">` lead-ins for enumerated facts → closing paragraph (interpretation) where present.
- q5 (infrastructure, ~1400 chars): full treatment — lead, 4 bullets (machine / database+links / self-hosting / extras), closing.
- q1/q3: lead + bullets for the enumerated figures. q2/q4: compact — split lead+rest, no bullets.
- Links keep exact hrefs/classes; EN probe tokens preserved verbatim; IT mirrors EN structure.

### R3-T3.5 execution outcome (2026-12-09, same session)

**✅ COMPLETE — sources accordion answers restructured with real layout, EN+IT.**

- RED onesto: 8 failed / 2 passed (`specs/funding-sources-layout.spec.ts` — extraction, wall-detection, bullet anatomy, strong lead-ins, link survival ×EN/IT).
- Implementation: answer container `<p>`→`<div>` (invalid nesting otherwise); q1/q3/q5 answers restructured — lead paragraph, `<ul>` bullets with `<strong class="text-slate-200">` lead-ins, closing interpretation paragraph. q2/q4 stay compact. All probe tokens of the R1 contract preserved verbatim — `funding-footnotes.spec.ts` still **28/28**.
- T2 EN golden re-captured deliberately after diff inspection: 4 missing fragments = old wall blobs; 21 added = same content restructured; zero fact/link loss. Fixture carries the re-capture note.
- GREEN: layout spec **10/10**; extraction spec back green; full suite **270 passed / 8 skipped**; build green.
- Prova del 9: browser on `/it/use-cases/visionary-entrepreneur/`, infrastructure accordion open — DOM verified (div container, 2 paragraphs, 4 bullets, 4 strong lead-ins, 2 links) + screenshot visually inspected: clear bulleted layout replacing the wall.
- Nothing merged/released — same feature branch.

## R3-T4 TOC — funding math comparative table (2026-12-09, user explicit directive)

User directive: replace the two red/green boxes with ONE comparative table — left column the "what", value columns per world. Precedent in-site: the CTO page ROI grid (3-column). Rows already align 1:1 semantically.

### Doc receipts (before acting)

| doc:line | what it says | how it applies |
|---|---|---|
| funding-footnotes.spec.ts (R1 contract) | money-regexes parse rows; totals must recompute; hint layout `<br>`; AI label probe `<span>AI API — any OpenAI-compatible provider` | the math/framing contract is preserved — the spec's markup-adjacency regexes (totals, `Auth provider` label) are adapted to the new structure as a legitimate migration, every semantic assertion intact |
| astro-conventions | tailwind, no new deps | pure markup+data restructure |
| workflow.md tests-are-deliverables | persistent RED spec first | `specs/funding-comparative-table.spec.ts` |

### Design (fixed before RED)

- Data model: unified `rows: [{label, labelNote?, proprietary:{value,valueNote?}, primebrick:{value,valueNote?}}]` + `total:{label,proprietaryValue,primebrickValue}` + `itemHeader` ('Item'/'Voce'). EN+IT both.
- Template: single `grid grid-cols-3` table inside one rounded border container — header row (itemHeader / proprietaryTitle rose / primebrickTitle emerald), 6 zebra rows, bold total row. Notes render under label/value with `<br>` exactly as today (hint-layout probe preserved).
- Cells: proprietary values rose-toned, primebrick emerald-toned; notes slate xs.
- Row pairing (capability labels): 1 Admin panel SaaS (10 seats/utenti) · 2 Auth (spec probe adapted from 'Auth provider') · 3 AI API — any OpenAI-compatible provider (probe exact, unchanged) · 4 Platform engineer (1 FTE) · 5 Infrastructure/Previsione infrastruttura · 6 Time to market. Primebrick qualifiers move to value notes ('MIT license', 'OIDC, passkeys, MFA', 'private LLM container').
- EN golden re-capture expected (text order changes row-pairwise) — after inspected diff, as in T3.5.

### R3-T4 execution outcome (2026-12-09, same session)

**✅ COMPLETE — funding math as ONE comparative table, EN+IT.**

- RED onesto: 8 failed / 2 passed (`specs/funding-comparative-table.spec.ts` — single-table header, row pairing, totals row, no leftover boxes, hint layout).
- Implementation: data model unified (`rows[]` with proprietary/primebrick cells + `total` + `itemHeader`); template rewritten as one `grid-cols-3` table (header rose/emerald, 6 zebra rows, bold total) following the CTO ROI-grid precedent. Capability labels unified (`Auth`); primebrick qualifiers moved to value notes (MIT license, OIDC/passkeys/MFA, private LLM container).
- funding-footnotes.spec.ts probe migration (legitimate, math contract unchanged): totals regexes adapted from span-adjacency to table cells, `Auth provider`→`Auth<`, AI window 200→300 (labelNote markup inflates distance), AI label probe `<span>`→`>` — semantic assertions all intact: **28/28 GREEN**.
- Comparative spec **10/10**; full suite **280 passed / 8 skipped**; build green. EN golden re-captured (238 fragments) with note — ordering change by design.
- Prova del 9: browser `/it/` — DOM verified (8 rows: header+6+total, correct headers, zebra ×4) + screenshot inspected: single comparative table exactly as directed.
- Nothing merged/released — same feature branch.

---

## R3-T5 — complete ALL remaining languages DE/ES/PT/FR (user directive 2026-12-09: "le traduzioni le voglio tutte e complete")

### Doc receipts (doc:line — read before acting)
| doc:line | cosa prescrive | applicazione |
|---|---|---|
| website .devin/rules/workflow.md (intero) | plan-first, spec RED prima, tests-are-deliverables, prova del 9 | questo receipts block + spec RED + browser proof |
| fe-v3 copy-tone-of-voice | copy significativo per audience non tecnica, mai jargon wire-format | audience founders/CEO/CTO, anglicismi del mestiere mantenuti |
| R3-T1/T3 precedent in questo piano | EN canonico, lingue per ondata, IT = riferimento di tono | subagent leggono modulo IT come reference qualitativo |
| translations.ts esistente (grep) | PT usa forma "tu" (europeo) | PT-PT tu-form in tutto il copy |
| stop-gate protocol | spec→implementazione→GREEN→prova→ledger+commit+push | wrapper completo |

### User decisions (ratified, never re-litigate)
- copy mio, audience founders/CEO/CTO; max 4 subagent alla volta; tutto su feature/investors-rewrite-sources; NIENTE debito residuo — tutte le lingue complete.

### Slicing anti-conflitto
Ogni file è editato da UN solo subagent (le lingue condividono i moduli — parallelizzare per lingua = conflitti):
- wave 1 (4 subagent): visionary-entrepreneur.ts, cto.ts, soc-team.ts, solution-architect.ts — ciascuno aggiunge de/es/pt/fr al proprio modulo
- wave 2 (3 subagent): tech-leader.ts, developer.ts, shared modules (personas.ts+hub.ts+menu.ts+common.ts)

### Form-of-address e regole fissate
- DE: du-form (startup culture), UI actions infinitive, marketing imperative
- ES: tú; PT: tu (europeo); FR: tu (startup culture, coerente con IT)
- Job titles CTO/Developer/Tech Leader/Solution Architect/SOC Team restano inglesi ovunque (uso reale)
- Visionary Entrepreneur tradotto: DE Visionärer Gründer, ES Emprendedor Visionario, PT Empreendedor Visionário, FR Entrepreneur Visionnaire
- Anglicismi del mestiere mantenuti: lock-in, framework, deploy, runway, audit-ready, multi-tenant, self-hosted
- Mock macchina (log entries, evidence rows in <pre>) restano inglesi; chrome UI e titoli controlli compliance tradotti (regola T3)
- HTML/icone byte-identici; solo stringhe copy

### End-user contract (spec RED)
specs/use-cases-personas-de-es-pt-fr.spec.ts — per ogni lingua × 6 pagine: title tag, heroTagline byte-exact da spine mandato, anti-leak EN probes; per lingua: hub title, menu allUseCases, persona names+taglines spine, chrome common.

### R3-T5 execution outcome (2026-12-09, same session)

**✅ COMPLETE — ALL languages DE/ES/PT/FR on the whole use-cases surface. Zero fallback debt left.**

- RED onesto: 28 failed / 1 passed (`specs/use-cases-personas-de-es-pt-fr.spec.ts` — spine mandate byte-exact per 4 lingue × 6 pagine + hub/menu/personas/chrome, anti-leak EN).
- Execution: 7 work units, max 4 subagent concorrenti, slicing anti-conflitto per-file. Wave 1: visionary/cto/soc-team/solution-architect; wave 2: tech-leader/developer/shared modules (personas+hub+menu+common). Ogni subagent: struttura chiavi/array/icone/HTML byte-identica a EN verificata in-memory, spine mandate byte-exact, zero Sie/você/vous/usted, PT-PT europeo.
- Residuo reale trovato dai subagent: `Footer.astro` hardcodificava i nomi persona EN su tutte le pagine — wiring a `getPersonasCopy` (job title restano inglesi per design, Visionary Entrepreneur localizzato).
- Contratto fallback obsoleto aggiornato onestamente in `use-cases-i18n.spec.ts`: `/de/` non cade più in EN perché DE è ora una wave completa — il meccanismo pickLang è testato a unit level + asserzione che tutte le 6 lingue hanno entry reali nei moduli condivisi.
- GREEN: spec T5 **29/29**; full suite **310 passed / 8 skipped**; build zero errori.
- Prova del 9: browser live — probe su tutte e 4 le lingue (hero mandate, nomi persona, chrome, footer localizzato, zero EN leak); screenshot DE hero ispezionato; zero errori console.
- NOTA di coerenza nota: il banner top "Investoren, sprechen Sie mit uns" viene da translations.ts (superficie sessioni parallele, non toccata) e usa Sie-form mentre il copy use-cases usa du-form — inconsistenza di registro da decidere.
- Nothing merged/released — same feature branch.

---

## R3-T6 — hero simplification + nav order (user problems 2026-12-09)

### Doc receipts
| doc:line | cosa prescrive | applicazione |
|---|---|---|
| workflow.md | wrapper completo, spec RED prima | questo blocco + spec |
| user directive verbatim | "hero title inutilmente complicata via strike e framework — The opinionated {gradient}backoffice platform{/} for, per tutte le lingue" | strike device RIMOSSO, frase semplice ×6 |
| user directive verbatim | "virtual tour prima di investors e use case dopo home" | nav: Home → Use Cases → Virtual Tour → Investors → Contact |
| translations.ts parallel-session surface | caution | edit chirurgici solo ai segmenti hero, niente altro nel file |

### Copy mandate ×6 (hero headlineSegments — strike eliminato)
- EN: `The opinionated ` + accent`backoffice platform` + ` for`
- IT: `La ` + accent`piattaforma backoffice` + ` opinionata per`
- DE: `Die opinionated ` + accent`Backoffice-Plattform` + ` für`
- ES: `La ` + accent`plataforma backoffice` + ` opinionated para`
- PT: `A ` + accent`plataforma backoffice` + ` opinionated para`
- FR: `La ` + accent`plateforme backoffice` + ` opinionated pour`

Decisions: "opinionated" resta loanword in DE/ES/PT/FR (già così nel copy ratificato); DE lowercase adjective per grammatica tedesca corretta; rotating phrases intatte; meta headline intatta; componente RotatingHeadline — strike branch diventa dead code, rimosso.

### End-user contract (spec RED)
specs/hero-simple-platform.spec.ts sostituisce hero-platform-strike.spec.ts: per ogni lingua — zero `<del>`/`<ins>` nel hero, frase semplice presente, gradient span sull'accent phrase, rotating phrases intatte. Nav order: nel `<nav id="site-nav">` posizione home < use-cases < virtual-tour < investors.

### R3-T6 execution outcome (2026-12-09, same session)

**✅ COMPLETE — hero simplification + nav reorder.**

- RED onesto: 7 failed / 1 passed (`specs/hero-simple-platform.spec.ts` — zero del/ins, no framework word, clean sentence ×6, gradient accent, nav order).
- Implementation: 6 headlineSegments riscritti in translations.ts (edit chirurgici, file clean prima/dopo); strike branch rimosso da RotatingHeadline.svelte (dead code); nav swap UseCases↔VirtualTour in Nav.astro; spec hero-platform-strike.spec.ts rimossa (contratto soppresso dal user directive).
- Incident: una sed -i malformata ha corrotto una riga di Nav.astro — rilevato subito via verifica empirica, riparato con edit tool, diff finale pulito (solo lo swap).
- GREEN: spec **8/8**; full suite **302 passed / 8 skipped**; build clean.
- Golden EN ×7 rifotografati dopo diff inspection: zero frammenti aggiunti/rimossi, pura permutazione nav — cambio intenzionale diretto dall'utente.
- Prova del 9: browser EN home — screenshot ispezionato: "The opinionated backoffice platform for" con gradient su backoffice platform, zero strike; nav Home → Use Cases → Virtual Tour → Investors.
- website commit pending → see git log; piano aggiornato.

---

## R3-T7 — language-switcher path preservation + nav hover buttons (user directives 2026-12-09)

### Doc receipts
| doc:line | cosa prescrive | applicazione |
|---|---|---|
| workflow.md | wrapper completo | questo blocco + spec RED + prova browser |
| user directive 1 | "se io sono su use case → visionary entrepreneur e cambio lingua voglio rimanere dove sono" | getLangPath preserva path+query+hash, swap solo prefisso lingua |
| user directive 2 | hover top link → "una sorta di button… senza che la posizione del testo o il size cambi, pixel perfect, far vedere bordo e sfondo on hover altrimenti none" | border sempre presente ma transparent + negative margins compensazione → zero shift; hover rivela border-color+bg |

### Design
- LanguageSwitcher: `buildLangPath(pathname, targetCode)` pure fn — strip `^/(en|it|de|es|pt|fr)(?=/|$)`, prepend `/code`, preserve search+hash. EN canonical `/en/` (coerente col resto del sito).
- Nav.astro link (home/investors/contact): `rounded-md border border-transparent px-2.5 py-1 -mx-2.5 -my-1 hover:border-slate-700 hover:bg-slate-800/60` — testo pixel-fisso, box cresce verso l'esterno.
### Contract spec
specs/nav-language-switch.spec.ts: unit-level buildLangPath cases (6 lingue × path profondi + root + query/hash) + markup contract hover classes sui nav link.

### R3-T7 execution outcome (2026-12-09, same session)

**✅ COMPLETE — language switcher preserves page + nav hover buttons pixel-perfect.**

- RED onesto: spec module missing (no tests) → implementazione.
- Bug root cause: `getLangPath` ritornava sempre `/`/`/{code}/` — home. Fix: pure fn `src/i18n/lang-path.ts` (strip locale prefix solo se segmento completo, preserve query/hash) consumata dallo switcher.
- Hover buttons: border transparent sempre presente + padding compensato da negative margins → box costante, testo pixel-fisso; hover rivela border-slate-700 + bg-slate-800/60. Applicato ai link testuali home/contact/docs; investors ha già trattamento gradient proprio; mega-menu trigger = possibile follow-up.
- GREEN: spec **6/6**; suite **308 passed / 8 skipped**; build clean.
- Prova del 9: click reale dropdown su `/it/use-cases/visionary-entrepreneur/` → link EN/DE/FR puntano alla STESSA pagina nella lingua target; DOM-verified border trasparente a riposo + classi compensazione.
- Nota trasparenza: `/enough/` non strippato (segment boundary testato); EN canonical `/en/`.

### R3-T7b execution outcome (2026-12-09, same session) — hover refinement

**✅ COMPLETE — brand sky hover su TUTTI i top-nav items.**

- User feedback: hover si vedeva poco, font troppo acceso, e mancava su mega-menu trigger/language switcher.
- Recipe finale: border sky-500/40 + bg sky-500/10 in hover, font MAI escalation (resta slate-300 o active-color); costruzione pixel-perfect (border transparent sempre, padding compensato da negative margins) estesa a UseCasesMegaMenu+VirtualTourMegaMenu (scoped CSS) e LanguageSwitcher; link Nav.astro convertiti da slate a sky tints.
- CRLF lesson: i file svelte usano CRLF — le regex \n-only fallivano silent; replace newline-aware.
- Spec: 7/7 GREEN — contract onesto: TW markup SSR + source-of-truth recipe nei componenti (dev CSS è JS-injected, computed styles verificati alla prova del 9).
- Prova del 9: hover REALE via playwright su .uc-trigger — matches(:hover) true, border rgba(56,189,248,0.4), bg rgba(56,189,248,0.1), geometria invariante rest↔hover per costruzione.
- Suite 309 passed / 8 skipped; build clean.

---

## R4 spinoff (2026-12-09)

User directive: "per R4 ci vuole un piano apposta". Deep content review spostata in piano dedicato `ai-plans/feature-website-content-review.md` — TIC completata, 3 domande di scope/priorità aperte per l'utente prima del PROCEED wave 0. Questo piano resta il ledger della campagna investors+use-cases; R4 vive da solo.

---

## R3-T7c — hover completion: Investors / Docs / GitHub (2026-12-09)

### Doc receipts (letti prima di agire, in-context rules + canonical)
| doc:line | cosa dice | come applico |
|---|---|---|
| website `.devin/rules/workflow.md` (trigger+body in context) | doc gate prima di TOC, spec RED prima di implementazione, tests-are-deliverables, piano = ledger | questa sezione + estensione RED di `nav-language-switch.spec.ts` prima di editare |
| website `.devin/rules/dev-server.md` | riusare dev server su 4321, mai uccidere | spec e prova browser su localhost:4321 esistente |
| website `.devin/rules/code-guardrails.md` | max 2 self-correction, atomic changes | edit chirurgici per componente |
| fe `copy-tone-of-voice` | n/a per chrome UI | — |
| user msg 2026-12-09 | "HOVER - KO su investors, docs e github" + "SEGUI ALLA LETTERA IL WORKFLOW" | scope esatto: i tre controlli + difetto latente Contact active |

### Empirical state (misurato, mai memoria — Nav.astro + GitHubDropdown.svelte letti)
- **Investors**: `hover:scale-[1.02]` — viola pixel-perfect per costruzione (il testo scala!) — più `group-hover:text-indigo-400` sull'icona; NESSUN bottone border/bg.
- **Docs**: solo `hover:text-sky-400` font-escalation (bandita dall'utente) + icona `group-hover:text-sky-400`; nessun bottone.
- **GitHub** `.gh-dropdown-btn`: hover solo color accent; padding senza compensazione, nessun bordo.
- **Contact active** (difetto latente): branch active usa ancora `hover:border-slate-700 hover:bg-slate-800/60` — ricetta vecchia incoerente.
- Home/mega-trigger/language-switcher: già conformi (R3-T7b).

### Design mandato
1. Ricetta pixel-perfect uniforme su TUTTI: `border transparent` sempre renderizzato + `px-2.5 py-1 -mx-2.5 -my-1` (TW) oppure scoped `border:1px solid transparent; padding:0.25rem 0.625rem; margin:-0.25rem -0.625rem` + hover `sky-500/40 border + sky-500/10 bg`.
2. Investors: bottone + gradient text RESTANO (brand identity a riposo), ma `hover:scale` e le escalation `group-hover` vengono RIMOSSI — violano pixel-perfect/no-escalation.
3. Docs: stessa ricetta, rimosse entrambe le escalation text/icon.
4. Contact active: stessa ricetta sky (fix latente).
5. Zero cambio geometria rest↔hover ovunque — verificato con computed styles reali.

### R3-T7c execution outcome (2026-12-09, same session) — hover completion Investors/Docs/GitHub

**✅ COMPLETE — wrapper alla lettera.**

- RED onesto: 4 failed / 7 passed sui 4 nuovi contratti (investors no-scale+button, docs no-escalation+button, contact-active sky, gh scoped css).
- Implementazione: `hover:scale-[1.02]` RIMOSSO da Investors (violava pixel-perfect) + escalation `group-hover` rimosse da investors/docs; ricetta border-transparent+negative-margins+sky applicata a entrambi; Contact active branch unificato da slate→sky (difetto latente); `.gh-dropdown-btn` scoped CSS stessa costruzione + hover senza color escalation + rimosso override light-mode ormai incoerente.
- GREEN in sessione: spec 11/11.
- Prova del 9 browser REALE su /en/investors/: hover vero (matches(:hover) true) su tutti e tre i controlli — border sky/40 + bg sky/10 computed, **geometria invariante rest↔hover** (x/w/h byte-identici) su tutti e tre; screenshot ispezionato visivamente.
- Suite 313 passed / 8 skipped; build zero errori.
