# FE boot logging quality — no-console enforcement, session-logging root fixes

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
| primebrick-v3-core/src/logger.ts:8 | every library MUST route diagnostics through core `logger`, never raw console | migration target foundation |
| primebrick-v3-core/src/logger.ts:1-30 | env-neutral logger, transport hook, buffer-and-replay, default console floor | FE adoption is behavior-preserving even before transport wiring |
| primebrick-v3-sdk/tools/check-standards.ts:151 | `--write-baseline` REMOVED — debt can never be minted | no-console rule activates only when census is zero or user-approved declared debt |
| primebrick-v3-sdk/tools/check-standards.ts:334 | config-gated rules: absent from repo config = rule off | `no-console` lands as GATED rule, activated per-repo |
| primebrick-fe-v3/docs/ai/workflow.md | TIC empirical, census in plan, enforcement over verification | census runs in TOC turn 1 as checker output |
| ai-plans/observability-fe-logs-rum-apm.md | FE createLogger(scope) design + BE ingest — "FE: NO logger standard (raw console.*)" | console migration target = FE observability logger built on core floor |
| primebrick-fe-v3/docs/ai/e2e-browser-session.md | lanes, workers=1, 5s budget | spec shape for B1 verification |
| primebrick-v3-sdk/src/lifecycle/logger.ts:166-200 | canonical colored format: blue ts, level colors (debug gray/info cyan/warn yellow/error red), [service#version] magenta fixed-width, NO_COLOR/FORCE_COLOR honored, ESC via fromCharCode | core floor upgrade must conform — same visual language |
| primebrick-fe-v3/docs/ai/auth-session.md:13-15 | HttpOnly refresh cookie invisible to JS — boot MUST probe `POST /auth/refresh` to detect a cross-tab session | B1: probe stays mandatory; only the failure CLASSIFICATION changes |
| primebrick-fe-v3/docs/ai/auth-session.md:45-46 | fresh tab = empty sessionStorage but possibly valid cookie; refresh throw → clear + `bootState='form'` | caller contract is uniform catch — classification is logging-only, throw semantics unchanged |
| primebrick-fe-v3/src/lib/auth/session-check.ts:75-104 | pre-fix state: `logger.error` at the failure point AND again in the catch-all — one failure, two renderings; RFC7807 `internal_code` discarded | B1 single classified log point; `REFRESH_TOKEN_MISSING` = expected anonymous state = silent |
| primebrick-fe-v3/src/routes/(app)/+layout.svelte:31-35 | census gate: loadShellNav kicked in component init (NOT onMount) BY DESIGN to hold first render — fires in SSR where no session can exist | fix = browser-only kick preserving client semantics |
| primebrick-fe-v3/src/routes/(app)/[...path]/+page.ts:1-10 | ssr=false + documented deadlock: load() awaiting an enqueued 401 never settles — blank page | load() is NOT the answer here; client-only kick is |
| primebrick-fe-v3/src/lib/backend-availability.svelte.ts:200 | flushHealthChip() module-level is state-only, no fetch — NOT the eager-fetch source | eliminated suspect — evidence over assumption |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2025-12-14 | check-standards src --profile=fe | census done | 150 no-console violations / 60 files — full list in primebrick-workspace/temp/no-console-census-2025-12-14.txt | user reviews exception analysis, then burn-down |
| 2025-12-14 | SDK commit 5842abc | pushed | feature/no-console-standard — rule implemented, regex unit-verified (7 cases) | FE migration |
| 2025-12-14 turn-2 | core wireCoreConsoleTransport | typecheck+build green, pushed | core feature/no-console-standard — console floor owned by core, zero FE exceptions | FE logger wiring |
| 2025-12-14 turn-2 | codemod 60/60 files | census no-console ZERO (from 150) | full-file migration console.X→logger.X, scope from basename, $lib or depth-relative imports; fixes during verification: console.log→.info mapping (method absent), __dirname→import.meta.url in ESM spec | spec run |
| 2025-12-14 turn-2 | playwright no-console-usage.spec.ts | SPEC GREEN 1 passed (11.4s) | census zero proven through canonical checker execSync; transport wiring verified live in Node teardown output (`2026-12-04T21:53:53Z info [globalTeardown]`) | typecheck triage |
| 2025-12-14 turn-2 | svelte-check post-migration | RED — 55 errors / 15 files | first wave 144 (non-variadic signature) fixed structurally via variadic rest→meta normalization; residue unclassified | triage → zero → activate rule → prova del 9 |
| 2025-12-14 turn-3 | user decisions recorded | — | (1) nav-virtual-groups-cascade.spec.ts STAYS committed in FE feature/no-console-standard — no history rewrite, annotated in feature-nav-virtual-groups-redesign.md; (2) ledger detail update ordered; (3) gitflow audit: 3 open FE work branches — known debt from revert/dialog slices, closure decision deferred to user | continue typecheck triage |
| 2025-12-14 turn-3 | typecheck triage | root causes found+fixed | (a) codemod `<script[^>]*>` regex broke on `>` inside generics attr — EntityListTable repaired from develop original; (b) variadic body never actually applied — real meta normalization implemented (lone object→meta, else extra tuple); verified only 1 generics file existed | typecheck rerun |
| 2025-12-14 turn-3 | svelte-check 8732 files | GREEN — 0 errors 0 warnings | machine output COMPLETED line | lint + activation |
| 2025-12-14 turn-3 | eslint --max-warnings=0 | GREEN clean | exit 0 no output | — |
| 2025-12-14 turn-3 | no-console activated in .devin/check-standards.json | enforcement LIVE | `check-standards: clean [profile=fe]` with rule active — census zero precondition honored, no baseline minting | prova del 9 |
| 2025-12-14 turn-3 | prova del 9 — dev-stack restart fe, probe / + /login | END-USER VERIFIED | both http=200; canonical log shows `2026-12-04T22:09:38.365Z error [api] No local session…` — ISO timestamp + level + scope vs bare `[api]` before; boot log clean, vendor-ensure build 15.28s, vite ready 2361ms | spec rerun |
| 2025-12-14 turn-3 | playwright no-console-usage.spec.ts | GREEN re-verified 1 passed (11.0s) | post-fix run in this session | commit+push done (fe + workspace) |
| 2025-12-14 turn-4 | user complaint: raw SSR warning line + no colors | TIC root causes | (a) `void shellNav.loadShellNav()` in (app)/+layout component init fires in SSR — no session server-side → deterministic 401 noise; design comment documents deliberate non-onMount kick for gate; deadlock doc in [...path]/+page.ts excludes load() as answer; (b) core defaultWrite plain — never conformed to SDK colored format | spec RED first |
| 2025-12-14 turn-4 | spec boot-log-quality RED then GREEN | RED confirmed on live noise → GREEN 1 passed (2.1s) | zero-noise contract after / + /login probes, tee pipe quiescence evidence, WAIT_BUDGET_MS — the wait-budget gate caught MY OWN 30s literal during predev: enforcement working on the author | prova del 9 |
| 2025-12-14 turn-4 | implementation | done | layout census kick browser-gated (client gate semantics unchanged); api.ts 401 session machinery browser-only (SSR plain failure, noiseless); colored core floor (FORCE_COLOR already set by dev-stack:251 in every window); identity wiring in host-bindings because package.json is a vite capability — logger.ts env-neutral invariant preserved (playwright regression caught+fixed same turn) | verify |
| 2025-12-14 turn-4 | prova del 9 + regression | END-USER VERIFIED | probes 200 with log ending clean at vite-ready — zero noise lines; ANSI proof cat -v: `^[[94m` blue ts, level colors, `^[[95m[fe^[[35m#3.6.6` magenta tag col-26; dialog-strip-geometry GREEN 1 passed (12.6s) — real session flow unbroken | commit+push done (core, fe) |
| 2025-12-14 turn-4 | gates | all green | svelte-check 0 err 8733 files, lint clean, check-standards clean [profile=fe] | — |

## Status: 🟢 DONE (reconciled 2026-12-05)

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | A1 — `no-console` gated rule in check-standards.ts (SDK branch) | ✅ done | 2025-12-14 | commit 5842abc pushed; CRLF escaping pitfall hit+fixed |
| 2 | A2 — activate rule in FE `.devin/check-standards.json` | ✅ done | 2025-12-14 | — | SEQUENCING DECISION: activation is the FINAL burn-down step — activating now makes predev red and dev server unbootable during migration, blocking verification of the fixes themselves |
| 3 | A3 — census | ✅ done | 2025-12-14 | 150 violations / 60 files: 31 in e2e (25 in global.setup+teardown), ~119 app code; 84 error / 34 log / 20 warn / 10 debug / 2 info |
| 4 | B1 — token-refresh classification: REFRESH_TOKEN_MISSING = silent expected anonymous; single log point; real failures stay error | ⏳ not done | — | session-check.ts dedup :426/:441 |
| 5 | A4 — migrate console.* → logger | ✅ done | 2025-12-14 | — | FE createLogger minimal slice first |
| 6 | C — optimizeDeps.include empirical census (TIC avanzata, separate decision) | ⏳ not done | — | after A census |
| 7 | SSR session-machinery browser-only fix (probeHealth + apiFetch 401 branch) | ⏳ not done | — | approved direction A |

<!-- Status values: ✅ done · ⏳ not done · ⏳ partial · 🚫 dropped -->

---

## Context — verified census evidence (TIC, 2025-12-14)

console.* file counts per repo (rg empirical):
- FE: **51 files** — the outlier
- BE: 1, US: 0, SDK: 3, core: 2, UI: 2 — convention-clean; their few sites are sanctioned floors (logger defaultWrite)

Root causes established in TIC (user-approved):
- **A**: session machinery (`apiFetch` 401 branch, probeHealth) runs during SSR where sessionStorage cannot exist — noise by construction; FE never adopted any logger; no console rule exists anywhere (checker nor eslint)
- **B**: one refresh failure logged twice in two formats (session-check.ts:426 payload + :441 Error); REFRESH_TOKEN_MISSING is an expected anonymous state misclassified as error
- **C**: vite lazy dep discovery → mid-session reload; fix = explicit optimizeDeps.include derived empirically from vite's own discovery output

## Decision log (user, 2025-12-14)
- A: proceed TOC — check FIRST, then census, then fix per observability plan; minimize exceptions, surface any to user
- B: B1 approved — internal_code classification
- C: census first, then decide (TIC avanzata)

## Open question resolved during TIC
Baseline minting is gone — therefore activation order matters: rule implemented and census produced FIRST; FE gate activation happens in the same branch and stays red only until burn-down completes inside the same branch. No baseline growth without explicit user approval.

---

## Census analysis for user review (2025-12-14)

Full verbatim list: `primebrick-workspace/temp/no-console-census-2025-12-14.txt`.

Top offenders: use-ai-assistant (9), useRowActions (6), useExport (6), users/create (5), use-ai-chat (5) — long tail of 3-4 per file across routes/(app)/system/settings and lib/entity-list composables.

Exception candidates surfaced for user decision (none approved yet):
1. **e2e/global.setup.ts + global.teardown.ts (25 sites)** — Playwright global infra runs in NODE, nobody wires a logger transport there; core logger pre-wire emissions are BUFFERED-NEVER-SURFACED by contract in unwired environments → operator-facing test diagnostics would vanish. Options: (a) wire a console passthrough transport explicitly at setup start (correct usage, not exception), (b) declared allowPaths. Recommendation: (a) — zero exceptions.
2. **scripts/dev/prod node files outside src** — not scanned, non-issue.
3. Everything else migrates mechanically: console.X → logger.X once the FE logger exists.

Sequencing consequence: the FE logger (minimal slice of observability plan — createLogger(scope) on core floor) must exist BEFORE mass migration. Proposed next turn: implement minimal src/lib/observability/logger.ts per observability plan Part 1 (console formatting only, no OTel/ingest yet), then migrate, then activate rule at zero.

### turn-5 ledger — B1 token-refresh classification (2026-12-04 late)
- RED: boot-log-quality.spec.ts extended with real-browser test — anonymous chromium visits /login, waits login-username-input (bootState=form evidence), asserts zero noise signatures in canonical log delta. FAILED pre-fix exactly on the double [Token Refresh] lines (1 failed/1 passed).
- Implementation session-check.ts: (1) failure point carries RFC7807 internal_code on the thrown Error (custom-prop idiom — same one SDK logger safeSerialize honors); (2) single classified log point in the catch — REFRESH_TOKEN_MISSING silent (expected anonymous state per auth-session.md:13-15 probe mandate), everything else one error line with detail+code; (3) dedup: the double rendering collapsed — pre-fix log even showed the Error-object rendering EMPTY (core floor drops non-enumerables) proving the second line carried zero information.
- Gate self-correction: check:stringify caught String(error) at session-check.ts:110 — canonical catch-var form per docs/ai/display-coercion.md applied (instanceof Error guard + toDisplayString fallback, import verified at ui/utils/format-date.ts:121).
- GREEN: boot-log-quality 2 passed (browser test exercises the real anonymous boot); dialog-strip-geometry 1 passed (real login/session regression unharmed).
- Prova del 9 in the canonical log itself: pre-fix lines at 22:45/22:54 show the double error; after HMR 23:55 reloads of session-check.ts, the spec-driven browser boot produced ZERO Token Refresh lines.

### turn-6 TIC — issue C optimizer census (2026-12-05)
Receipts:
- vite.dev/guide/dep-pre-bundling: "After the server has already started, if a new dependency import is encountered that isn't already in the cache, Vite will re-run the dep bundling process and reload the page if needed" — the reload mechanism is BY DESIGN, not a glitch.
- same doc: "If the dependency is large (many internal modules) or CommonJS, then you should include it" — optimizeDeps.include is the canonical fix surface.
- same doc: cache invalidated by lockfile/config/NODE_ENV — adding include entries costs ONE re-bundle, then stable.
- vite.config.ts current state: include=['html2pdf.js'] only; 61 deps in node_modules/.vite/deps/_metadata.json optimized set (empirical current truth).

### C census — cold-boot empirical harvest (2026-12-05)
Method: dev-stack stop fe → rm node_modules/.vite (96M cache, regenerable) → cold start → real-browser crawl of 9 representative areas via temp probe spec (deleted after measurement).

**Lazy discovery happens in TWO batches — the first AT STARTUP itself:**

Batch 1 — 00:28:52, triggered by the very first page load (health probe/warmup), 26 deps:
`@codemirror/lang-json, @codemirror/language, @codemirror/lint, @internationalized/date, @lezer/highlight, @lucide/svelte, @zxcvbn-ts/core, @zxcvbn-ts/language-common, @zxcvbn-ts/language-en, bits-ui, codemirror, croner, cronstrue/dist/cronstrue-i18n.js, dompurify, esm-env, formsnap, json-bigint, runed, shiki, svelte-sonner, svelte-toolbelt, tailwind-merge, tailwind-variants, tailwindcss/colors, vscode-json-languageservice, vscode-languageserver-textdocument`

Batch 2 — 00:29:57, deep-navigation discovery during crawl, 9 deps:
`@eslint-community/regexpp, @microsoft/fetch-event-source, countries-list, countries-list/currencies, libphonenumber-js, marked, mermaid, paneforge, svelte-motion`

Cross-validation: (a) union converges with the user's original session paste (22 deps — partial snapshot of same set); (b) final metadata count 61 == pre-census warm-state count — crawl coverage matches real usage; (c) mechanism confirmed: vite's initial scan statically MISSES these because they sit behind lazy boundaries (dynamic imports, lazy routes) — reloading is by-design per vite docs receipt.

Cost inversion insight: cold start currently pays scan-bundle + 2 serial re-bundles + 2 page reloads. With include-list it pays ONE bundling pass, zero reloads. Net win even at startup, not just mid-session.

Decision: user chose coverage (a) — full 9-area crawl in the invariant spec.
Spec design (two layers, RED-capable honestly):
- Layer 1 static: vite.config optimizeDeps.include must cover the census-35 + html2pdf.js — deterministic, RED right now (include has only html2pdf.js).
- Layer 2 runtime end-user: real-browser crawl → zero `dependencies optimized:`/`reloading` lines in log delta. Trivially green on warm cache, critically red on future cold-cache regressions (new lazy dep without include entry → discovery lines name it).
RED constraint acknowledged: warm cache masks runtime discovery — layer 2's decisive proof is the cold-boot prova del 9 in step 5.

### turn-6 closure — C optimizer pinned (2026-12-05)
- RED: layer-1 static oracle failed pre-fix naming 35 missing deps; in serial mode crawl correctly skipped.
- First implementation WRONG for 4 deps — caught by prova del 9, not by the spec: cold restart still rebundled at 00:41:58 naming croner/cronstrue/dist/cronstrue-i18n.js/dompurify/esm-env. Root cause empirically isolated: those 4 exist ONLY in primebrick-v3-ui/node_modules (ui-only — verified physical layout for all census deps; fe-local ones bundled fine). Plain include entries resolve from FE root where the packages don't exist → silently skipped → lazy discovery anyway. THE LESSON: census harvesting gives dep NAMES; the include FORM depends on resolution context — plain for fe-resolvable, nested '@primebrick/ui > X' for ui-only (vite-canonical syntax for deps of linked packages).
- Spec self-own fixed: oracle extraction poisoned by apostrophe in comment prose ("vite's") pair-quoting across the array — comments stripped before extraction.
- GREEN: 4 passed (39.2s) — SSR noise, anonymous boot, static oracle, runtime crawl all green.
- Prova del 9 cold boot: restart with invalidated cache → zero `dependencies optimized:` lines, zero `reloading` across entire startup+crawl; metadata shows the 4 nested entries scan-time bundled; vite ready 3614ms single pass.
- Residual friction NOTED (not fixed, separate scope): globalSetup reachability probe times out in the cold-transform window right after restart — first e2e run post-restart flakes, retry passes. Candidate hardening: retry budget in globalSetup assertReachable.

### turn-7 — bigint class bug (surfaced by C crawl, user-mandated close)
Receipts:
- primebrick-v3-core/src/ext-json.ts:14-18 — "ALL integer-valued numbers become native bigint… No number|bigint ambiguity for consumers" — codec contract DELIBERATE, not negotiable.
- primebrick-fe-v3/src/lib/entity-form/wire-version.ts:5-12 — "version on the wire is bigint BY CONSTRUCTION… a number version is never wire-legitimate" — codebase already internalized the contract for version; api-types.ts number declarations are the residual lie.
- primebrick-fe-v3/src/lib/api-types.ts:359 — `duration_ms: number | null` type lie; runtime delivers bigint.
- vite unhandled-error passthrough: `[vite] (client) [Unhandled error]` is the end-user visible crash signature in canonical log.
- The error message itself prescribes the fix pattern: "Cannot mix BigInt and other types, USE EXPLICIT CONVERSIONS" — honest bigint types + explicit Number() at known-small arithmetic boundaries is the language-canonical, contract-conformant fix.

### turn-7 closure — bigint class bug closed (2026-12-05)
- RED: crawl spec extended with zero-`[Unhandled error]` invariant — failed live capturing exactly 5 fmtDuration crash lines from /system/settings/migrations.
- Class census CONCLUSION: fmtDuration was the ONLY live arithmetic-on-wire-bigint site. vram_elapsed_ms (use-ai-assistant) is a client-side Date.now() timer; memory_fast_mb (BrowserClientInfo) is browser-measured caps — both false positives, no wire involvement.
- Doctrine resolution: nav-ordering.ts ord() is the user-ratified (2026-11-27) canonical pattern — small-domain wire integers coerce with explicit Number() AT THE CONSUMER BOUNDARY; types stay domain-typed. Not whack-a-mole: the crawl invariant is the enforcement net for recurrence.
- Fix: fmtDuration applies the doctrine verbatim (Number(ms) once, arithmetic on the coerced value).
- GREEN: 4 passed (37.7s) — zero unhandled errors in full crawl.
- Prova del 9: /system/settings/migrations renders real durations (52 ms, 6 ms, 0 ms) — the previously crashing page now serves its table.
- typecheck: 0 errors/0 warnings; check-stringify clean.


> **Reconciliation 2026-12-05 (empirical, plan-hygiene sweep)**: all slices verified in-session 2026-12-05: A (SSR noise), B1 (token-refresh classification), C (optimizeDeps census+pinning incl. nested-form correction), bigint consumer-boundary fix — spec boot-log-quality 4/4 green repeatedly, prova del 9 on canonical log. Status was stale WIP. ARCHIVED.
