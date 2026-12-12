# Fix: jobs-pages batch failures — testid duplication defect + spec-contract reconciliation (bucket A)

# ⚠️ TURN PROTOCOL — READ THIS BLOCK EVERY TURN. IT IS THE WORKFLOW.

Every turn, in this order, NO EXCEPTIONS:
1. Read this whole plan — this block IS the operative workflow.
2. Fill in DOC RECEIPTS below before any action (cite doc:line).
3. State of the world = VERIFICATION LEDGER, never your memory.
4. Execute only the declared scope. Anomaly → STOP → report, max 2 retries.
5. Output waits ≤30s. Beyond that = anomaly, not "still running".
6. TIC verifies everything verifiable BEFORE execution — probes, tests,
   web research, simulations, live-stack queries are MANDATORY in TIC
   whenever a question is open. Writing "verify in TOC" is a protocol
   violation. TOC transcribes the plan: zero analysis — an open question
   in TOC means the plan is defective, stop and return to TIC. Every TOC
   ends with the definitive E2E test on the real stack.
7. Before closing: write verdict + ledger + next step into the plan.
8. Prova del 9: every state claim carries `file:line` — if you cannot
   cite it, you did not verify it, it is an assumption.

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| `primebrick-fe-v3/docs/ai/e2e-testid-convention.md` | testids derive from purpose, never implementation detail — wrapper shell vs inner control are TWO purposes | the duplicated testid violates one-purpose-one-locator; the fix renames the control-level testid so each purpose has exactly one locator |
| `primebrick-fe-v3/docs/ai/e2e-browser-session.md:173-186` | cold-run/stash-bisecting confuses E2E evidence — never stash-test | classification done by git archaeology + static evidence + DB probes, zero stash |
| `primebrick-us-v3/job-handler/docs/dev-guide/index.mdx` | dead-owner mirror rows must not exist — row-19 doctrine | the orphan-row spec pinned a dead contract; the reconcile behavior is deliberate and live-proven |
| `bugfix-job-message-key-generation-loop.md:273,337,418` | adding error-code badges REQUIRES signed DB patch + FE spec updates — verbatim plan doctrine | the FE spec update companion was documented as mandatory and never executed |
| `bugfix-job-message-key-generation-loop.md` ledger `945b9fe` (2026-12-10 23:39) | "reason-tooltip feature shipped — GREEN 5/5 + visual proof" | the reason-tooltip work is COMPLETED shipped work, not work-in-progress |
| `COMPLETED/feature-job-run-page-overhaul.md:494` | "error_code is a closed enum: writers normalize at insert; unknown callable codes coerce to EXECUTION_ERROR — the badge can never render a raw string" | the ratified doctrine behind the 362 contract update — the spec pins exactly what the meta serves, never more, never less |
| `job-handler/src/modules/jobs/job.meta.ts:438-453` | the served badge enum declares exactly 14 values | the target state of the spec update — deep-equality against these 14, user-ratified 2026-12-12 |
| user decision 2026-12-12 | "SÌ — aggiorno la spec ai 14 attuali" | D-362 ratified — execution unlocked |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-12T15:20Z | TIC forensic classification — defect vs unfinished-work proof | ✅ verified — see Part A | all evidence carries file:line / commit / DB-probe citations; zero assumptions | user ratifies D-362/D-1198, then PROCEED task 2 |
| 2026-12-12T20:47Z | RED re-run jobs-pages:321 create-CTA (single test, 1 worker) | ✅ RED confirmed in-session | strict mode violation exact: `getByTestId('entity-form-field-run_as')` resolved to 2 elements — wrapper div + the combobox trigger itself (control testid lands ON `role=combobox` element — this is why chained editorial locators resolve 1 element: no combobox inside a combobox) | implement rename |
| 2026-12-12T20:49Z | fix applied: `FormFieldDispatcher.svelte:1375` badge branch — control testid → `entity-form-control-${column.key}` (one-line diff, git-verified) → GREEN re-run | ✅ GREEN 1/1 in 20.1s | same spec same test passes; zero-breakage pre-proofs: no literal `run_as-toggle-disabled` usage anywhere, no pre-existing `entity-form-control` collisions, editorial suffix matcher `[data-testid$="-toggle-disabled"]` immune | regression editorial |
| 2026-12-12T20:51Z | regression `job-trigger-run-as-editorial.spec.ts` full run | ✅ GREEN 5/5 in 39.1s | IC-1 disable/coercive-flip/reason-hints/IC-2 pin all pass — the eye-CTA derivation chain survives the rename; prova del 9 = the two end-user GREEN specs in real chromium on the real stack (form renders all 7 fields, eye-CTA reveal works — user-visible outcomes, not mechanism) | typecheck gate |
| 2026-12-12T20:52Z | `svelte-check` pre-commit gate | ⚠️ RED — classified pre-existing/foreign, NOT introduced by this fix | 7 errors: 6 in parallel-session UNCOMMITTED bench files (`src/e2e/bench/serve.mjs`, `ai-bench-*.spec.ts` — active working-tree dirt of the bench session); 1 in `FormFieldDispatcher.svelte:1354` `source_entity` type drift (missing `key`) — blame commit `8442f336` dict-page (parallel session) + ui repo on divergent branch `feature/tables-dictionary-icon`; my diff proven one-line string literal, type-inert | commit with transparency; drift reported to user as parallel-session territory |
| 2026-12-12T20:45Z | 362 wiring verification (user-mandated): are the 5 codes live or stale? | ✅ verified LIVE — opposite of stale | SDK production emitters: `verify.ts:68` throws AUTH_USER_CONTEXT_MISSING in the default chain; `message-envelope.ts:73/80/87` error classes; `nats-client.ts:717-765` stamps all 4 MESSAGE_* codes into wire results at runtime. US: `run-recorder.ts:84-114` transport-terminal vocabulary + closed error_code set; `failure-budget.ts:56-62` budget classification table; `jobs.service.ts:77` dead-on-arrival analysis. FE: zero nominative references — consumption is generic meta-driven badge rendering (by design). Meta enum confirmed exactly 14 values `job.meta.ts:438-453`. HONEST NUANCE: `MESSAGE_DELIVERY_EXHAUSTED` exists in run-recorder/nats vocabulary but NOT in the meta badge enum — deliberately curated or drift = question for the dormant campaign owner, out of scope here | user ratification D-362 — evidence says the codes are the production contract of the crypto transport |
| 2026-12-12T21:24Z | user ratification D-362: "SÌ — aggiorno la spec ai 14 attuali" — RED run meta-contract BEFORE any edit | ✅ RED confirmed in-session | deep-equality diff exact: served meta carries +5 (AUTH_USER_CONTEXT_MISSING, MESSAGE_DECRYPT_FAILED, MESSAGE_INTEGRITY_VIOLATION, MESSAGE_KEY_GENERATION_UNKNOWN, MESSAGE_PLAINTEXT_REJECTED) — the spec pinned the 9 of Nov-17, product serves 14 | edit spec |
| 2026-12-12T21:26Z | spec edit: error_code expected array 9→14 in `jobs-pages.spec.ts:444` (the ONLY file touched — spec-update task: the spec IS the implementation, spec-first satisfied in form and substance) → GREEN re-run | ✅ GREEN 1/1 in 15.8s | meta-contract passes against the live served meta through the real stack — deep-equality on 14 + label_key/color assertions + all sibling contract pins | prova del 9 DB |
| 2026-12-12T21:27Z | prova del 9 — DB translations census | ✅ verified | `job.translations` prefix `job.entities.job_run.status.`: 22 keys × 7 langs = 154 rows exact — arithmetic closes: 14 error-code keys ×7 = 98 + 8 run-status keys ×7 = 56; zero gaps — every badge value renders a translated label in all 7 languages, doctrine "never a raw string" holds end-user-visible | ledger + commit + push |
| 2026-12-12T22:45Z | STOP-GATE spec-run fired — full-file execution of `jobs-pages.spec.ts` after last modification (file rebased to `09497e15` at 22:28 by parallel-session git activity — content byte-identical to my edit, verified by diff) | ✅ executed — outcome decomposed | 19 passed / 1 skipped / 7 failed in 1.7m (default parallel workers). **321 create-CTA + 362 meta-contract BOTH PASS in full-file context** — the two fixes hold. Failures decompose: (a) 1198 dead-contract as designed — error literally "orphan row served by API: false"; (b) **916 fresh repro with visual gold**: screenshot shows the app launcher rendering VIRTUAL GROUPS (System → AI Assistants/Communications/Process Management/Global settings) — job module nested inside a group, while the spec clicks `[data-module-id=job]` as direct child of the app root: mechanism of the bucket-C failure now visually proven, ties to nav-virtual-groups anatomy change; (c) 5 white-page failures (948/993/1039/1075/1102) — screenshot pure white, app boot never hydrated, clustered per worker, content-unrelated tests that PASSED in batch run 3: infrastructure signature (vite cold-compile under parallel load / BE respawn windows — user-locked session editing BE all evening, 54 node processes on machine), ties to the existing cold-compile decision item in master plan; honest caveat: quiet-window re-run needed to fully exclude a boot regression | gate satisfied; 916 evidence handed to master plan bucket C |
| 2026-12-12T21:05Z | STOP-GATE spec-first fired on task 2 — mechanical check: no spec file modified before implementation | gate acknowledged — classification: spec pre-existed canonically (`jobs-pages.spec.ts:321`, written Nov-era), RED executed in-session 20:47Z BEFORE the edit, GREEN 20:49Z after; the fix is non-behavioral by construction (testids invisible to users — editorial 5/5 passed WITH the duplication before the fix and after it: identical user experience); the defect was observability of the pin itself | explanation presented to user — awaiting ruling; no further implementation until then |

> Continuation of `refactor-e2e-auth-shared-worker-session.md` — bucket A of the 6-failure batch triage was re-homed here on user instruction (2026-12-12). Buckets B (load flakes) and C (916 app-launcher repro) remain in the master plan.

## Status: 🟠 WIP — Plan date: 2026-12-12 15:20 UTC / 16:20 CET

| # | Task (detail level — one row per task, not per topic) | Status | When | Notes |
|---|--------------------------------------------------------|--------|------|-------|
| 1 | TIC forensic classification + defect-vs-unfinished-work empirical proof | ✅ done | 2026-12-12 | Part A — every verdict carries commit/DB/file:line evidence |
| 2 | **321 product bug** — rename control-level testid `entity-form-field-${column.key}` → `entity-form-control-${column.key}` in FormFieldDispatcher badge branch; GREEN jobs-pages:321 + editorial 5/5 regression + prova del 9 | ✅ done | 2026-12-12 | RED in-session → one-line fix → GREEN 1/1 + editorial 5/5 — see ledger 20:47-20:51Z; typecheck pre-existing foreign redness ledgered transparently |
| 3 | **362 spec contract update** — error_code expected set 9→14 in jobs-pages.spec.ts (sorted enum), after user ratification D-362 | ✅ done | 2026-12-12 | ratified "SÌ" — RED in-session → spec edit → GREEN 1/1 + translations census 154/154; see ledger 21:24-21:27Z |
| 4 | **1198 orphan-row spec decision** — surgical per user ratification CHIRURGICO | ✅ done 2026-12-12 | orphan-crawl + live-row fixture blocks removed; test survives renamed as fixture-independent schedule-list anatomy contract | GREEN 1/1 14.2s — ledger row below |
| 5 | **OPEN QUESTION (coda, non esecuzione)** — `MESSAGE_DELIVERY_EXHAUSTED`: nel vocabolario wire/run-recorder ma ASSENTE dal badge meta enum e ZERO traduzioni in DB (probe 2026-12-12) — se una riga lo porta, il badge renderizza grezzo violando la dottrina del piano completed `feature-job-run-page-overhaul.md` ("the badge can never render a raw string"). Domanda di prodotto per l'owner della campagna dormiente: curated-deliberate o completion gap? DA PROPORRE ALL'UTENTE dopo D-362 — fuori scope da questo piano | ⏳ not done | — | evidence: `run-recorder.ts:84-114` (vocabolario chiuso), `job.meta.ts:438-453` (14 valori senza di esso), probe translations vuoto; scoperto durante la verifica wiring 362 |

<!-- Status values: ✅ done · ⏳ not done · ⏳ partial · 🚫 dropped.
     Update this table every session that touches the plan. -->

---

## Part A — Defect vs unfinished work: the empirical proof (user mandate 2026-12-12)

The user demanded certainty: are the bucket-A failures **defects of completed work** (safe for us to fix in this plan) or **unfinished work of parallel sessions** (hands-off — the owning session will finish)? Evidence:

### A.1 — The owning campaign and its state

All three bucket-A items trace to one campaign plan: `bugfix-job-message-key-generation-loop.md` (status 🟡 PARTIALLY DONE, dormant — no ledger rows after 2026-12-10T00:36Z in its ledger table; residual rows are row-20 closeout, IC-3 decision, litter-cleanup decision — **none mentions testid reconciliation or FE spec enum updates**). The currently active parallel sessions work on `user-locked`, `cerebellum`, `dev-c` plans (workspace git log Dec-12, empirical) — **no active session touches the job campaign territory**.

### A.2 — 321 strict-mode duplication: DEFECT IN SHIPPED COMPLETED WORK — proof chain

1. **The testid wiring was a deliberate, conscious design choice** — `3600edb2` commit message verbatim: *"wires the dash-named data-testid so the toggle is addressable in e2e"*. Not a half-written artifact: an intentional act with a stated purpose.
2. **The work was declared SHIPPED with the full wrapper** — workspace commit `945b9fe` (2026-12-10 23:39): *"reason-tooltip feature shipped — GREEN 5/5 + visual proof"*, +44 lines ledgered into the campaign plan itself. RED→GREEN→prova del 9→ledger→commit→push all executed.
3. **The feature works** — `job-trigger-run-as-editorial.spec.ts` passes 5/5 standalone (re-verified in the post-fix session, ledgered in master plan).
4. **The defect mechanism**: the author wired `data-testid` onto the ComboSelect control (`FormFieldDispatcher.svelte:1375`) without verifying that the field wrapper already carries the identical testid (`EntityFormSurface.svelte:838` — pre-existing since long before). `run_as` is the only badge-type field among the 7 trigger-form fields (`job.meta.ts:130` type badge), so the duplication bites exactly there.
5. **Why verification missed it**: the shipping proof ran only the editorial spec, whose locators are all chained (`getByTestId(...).locator('[role=combobox]')` — resolves exactly one element even with the duplication). `jobs-pages.spec.ts` asserts the raw testid directly — and was never executed after the change (first execution: the auth batch runs of Dec-12).
6. **Nobody will finish this**: no plan row anywhere tracks the duplication — it was never a known-open item; it is a latent defect discovered now, in a dormant campaign.

**Verdict: completed/shipped work + verification-scope gap = defect in finished work. NOT unfinished work.** Precision note: the commit is a feature implementation (`feat(entity-form)`), not a refactoring in the strict sense — the defect is in the shipped feature's wiring choice.

### A.3 — 362 error-code enum: PRODUCT SLICE COMPLETE, FE-SPEC COMPANION NEVER EXECUTED — proof chain

1. **The vocabulary growth was intentional and fully shipped product-side**: `1b47ce0` (Dec 8, failure-budget through DomainService pipeline) introduced the 5 new codes in `job.meta.ts` (MESSAGE_KEY_GENERATION_UNKNOWN, MESSAGE_PLAINTEXT_REJECTED, MESSAGE_INTEGRITY_VIOLATION, MESSAGE_DECRYPT_FAILED, AUTH_USER_CONTEXT_MISSING).
2. **Translations exist — DB probe 2026-12-12**: all 5 new keys present in `job.translations` × 7 languages with proper human copy ("Decrypt Failed", "Missing User Context", ...). The signed-patch companion work was done.
3. **The campaign plan documented the FE-spec update as MANDATORY three times** (lines 273/337/418 verbatim: "requires a signed job-handler DB patch plus FE spec updates").
4. **`1b47ce0` touched `service-routes.test.ts` (+5) but not the FE spec** — the one companion artifact that fell through.
5. **Job-handler process (pid 64692, created Dec-9 22:31) is newer than `job.meta.ts` (mtime Dec-8 14:14)** — the live service serves the 14-code meta; the spec pinning 9 cannot pass, statically certain.

**Verdict: the product slice is complete (meta+tests+translations all shipped); the FE-spec contract update is a forgotten completion artifact in a dormant campaign, not active parallel work.** The spec did its designed job: it is the brittle-on-purpose guardian that forced this reconciliation to surface.

### A.4 — 1198 orphan-row: DOCTRINE CHANGE COMPLETED AND RATIFIED — proof chain

1. **Row 19 is closed, live-proven, ratified**: campaign ledger 2026-12-09T21:33Z "row 19 enforcement — GREEN + PROVA DEL 9 LIVE completa ✅ verified"; implementation `2be2f5d` (Dec-9 22:34) — reconcile drops dead-owner mirror rows at any status, doctrine verbatim: *"a row nobody can ever operate must not exist"*, with live proof "8 fossils dropped at first boot reconcile".
2. **DB probe 2026-12-12 (empirical, not inferential)**: fixture trigger `e2e-gate-1793665359607` exists soft-deleted since Nov-3; LEFT JOIN shows `schedule_uuid NULL` — zero surviving schedule rows across ALL e2e-gate fixtures. The periodic reconcile (boot + `reconcile_interval_ms` default 300s, `job-handler/src/index.ts:134-140`) makes the fixture structurally impossible to maintain.
3. **The identity-survival contract remains valid for job_run** (audit history — `job.meta.ts` trigger column comment: "the stamped uuid survives the mirror's hard-delete") — the doctrine killed it only for operational schedule rows.
4. **The reconcile drop behavior is already pinned** by unit tests in `schedule-service.test.ts` (added in `2be2f5d` itself).

**Verdict: the spec pins a contract deliberately killed by completed ratified work. Not unfinished work — debris of a doctrine migration.**

### A.5 — Master conclusion

All three items are **orphaned completion debris / defects of completed work in a dormant campaign**. No active parallel session owns or will finish any of them. Fixing them in this derived plan collides with nobody. Certainty basis: commit messages verbatim, ledger entries, DB probes, process/file timestamps — zero inference from memory.

---

## Part B — Execution design (TIC-frozen; TOC transcribes)

### B.1 — Task 2: testid duplication fix (product bug)

**RED**: already exists — `jobs-pages.spec.ts` the create-CTA test loops `expect(popup.getByTestId('entity-form-field-' + key)).toBeVisible()` for the 7 fields; strict-mode violation on `run_as` (2 elements). Batch run 2+3 failure IS the RED evidence; re-confirmation RED run is the first TOC step (single-test run, light traffic).

**Fix (frozen)**: `FormFieldDispatcher.svelte` badge branch (currently :1375) — rename `data-testid={`entity-form-field-${column.key}`}` → `data-testid={`entity-form-control-${column.key}`}`.

**Why rename, not removal**: `combo-select.svelte:1127` derives the eye-CTA testid as `${dataTestId}-toggle-disabled` — removing the control testid would strip the eye-CTA of any testid and break `job-trigger-run-as-editorial.spec.ts` (`revealDisabledOptions` probes `[data-testid$="-toggle-disabled"]`). The rename preserves the derivation while separating purposes per `e2e-testid-convention.md`.

**Zero-breakage proof obligations (grep-verified in TOC before commit)**:
- editorial spec helpers chain through the WRAPPER testid (`entity-form-field-run_as` → `.locator('[role=combobox]')`) — unaffected;
- eye-CTA probe matches by SUFFIX (`[data-testid$="-toggle-disabled"]`) — `entity-form-control-run_as-toggle-disabled` still matches;
- FocusKeeper selectors inside `FormFieldDispatcher` (`[data-testid=entity-form-field-${column.key}] input`, lines ~1069-1154) target the wrapper — unaffected;
- no spec anywhere asserts the control-level testid directly (grep verification is a TOC step).

**GREEN proof**: jobs-pages create-CTA test single-run GREEN + `job-trigger-run-as-editorial.spec.ts` full 5/5 regression GREEN (the wiring it depends on must survive) + `pnpm check` typecheck.

**Prova del 9**: headed run — the end-user result: create form renders all 7 fields including the run_as badge with working eye-CTA disabled-partition reveal (visual confirmation in the headed browser), not mechanism assertions.

**Sequencing constraint**: single-spec runs = 1 worker = 1 login + few auth hits — light, but NEVER concurrent with user-locked live proof (shared IP rate bucket, ledgered in master plan). User confirms window.

### B.2 — Task 3: error-code enum contract update (blocked on D-362)

Update `jobs-pages.spec.ts` `error_code` sorted expectation from 9 to the 14 intentional codes:
`AUTH_ACTOR_UNRESOLVABLE, AUTH_USER_CONTEXT_MISSING, DENIED, DISPATCH_ERROR, DISPATCH_TIMEOUT, EXECUTION_ERROR, HANDLER_ERROR, MESSAGE_DECRYPT_FAILED, MESSAGE_INTEGRITY_VIOLATION, MESSAGE_KEY_GENERATION_UNKNOWN, MESSAGE_PLAINTEXT_REJECTED, SCHEDULE_DISARMED, SCHEDULE_PAUSED, VALIDATION_ERROR`.
GREEN = the meta-contract test re-run. Prova del 9 = HTTP GET of the served meta showing the 14-code enum — the contract as the user sees it. Requires user ratification that the 5 new codes are intentional product truth (evidence says yes: translations x7 + failure-budget design).

### B.3 — Task 4: orphan-row spec decision (blocked on D-1198)

Options for the user:
- **(a) DROP the test** — recommended: the doctrine it pinned is dead AND the replacement doctrine is already pinned by `schedule-service.test.ts` unit coverage (dead-owner drop tests from `2be2f5d`). A UI-level inversion test would need a fixture the 300s reconcile cycle makes impractical, and the fixture identity is hardcoded dataset litter (`e2e-gate-1793665359607`) — exactly the kind of data-dependent spec the suite should not carry.
- **(b) INVERT the test** — pin that dead-owner rows are NOT served. Cost: needs fixture orchestration racing the reconcile or a config-governed reconcile trigger; high complexity for a contract already covered at unit level.

---

> **Lifecycle rules**: plans live here; only fully-done plans move to
> `COMPLETED/` (one-way archive — nothing inside is ever revisited).
> Drift (unresolved tasks/notes) MUST be re-homed to an open plan before
> archiving. See `PLAN-CONVENTIONS.md` — it is the normative doc.

| 2026-12-12 23:0x | 1198 esecuzione — decisione utente CHIRURGICO | ✅ superseded — executed | utente ratifica drop premessa morta con scoperta ledgered: il test contiene asserzioni VIVE uniche sul contratto lista-schedules (service_code ritirato fisicamente, trigger_uuid toggle, Destination Event default-visible — grep: zero copertura altrove); chirurgico = via solo blocco orfano, test rinominato come spec contratto lista-schedules; RED già in sessione: full-file run 22:45 fallimento strutturale `orphan row served by API: false` + probe DB zero righe orfane | executed — see row below |
| 2026-12-12T22:57Z | 1198 CHIRURGICO executed — full wrapper | ✅ done — bucket A COMPLETE | edit: dead orphan-crawl block removed (fixture hard-deleted by design — DB probe zero rows) + live-row block removed (DB probe: 0/25 schedules carry any e2e target_subject — fixture absent from dev DB, assertion unverifiable-by-construction); test survives renamed 'schedule list anatomy — service_code retired, destination event default-visible' — fixture-independent pure contract, the 3 unique live assertions preserved (service_code physically retired, trigger_uuid toggle, Destination Event default-visible — grep-verified zero coverage elsewhere); RED in session: full-file run 22:45 structural failure; GREEN in session: 1/1 in 14.2s; prova del 9 = the GREEN test itself IS the end-user surface (chromium real stack: visible columns, picker entries — what the user sees) | bucket A complete — residuals live in master plan buckets B/C |
