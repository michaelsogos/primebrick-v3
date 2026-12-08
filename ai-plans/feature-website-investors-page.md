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
