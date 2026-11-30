# `@IanaOf` + write-once lifecycle + the coordinated datetime-iana widget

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
| fe-v3/docs/dev-guide/entity-metadata.mdx:214-222 | `datetime_iana_toggle` is TODAY a meta-authored type payload `{record_iana_field}` consumed by the datetime list renderer | the migration target: authored → derived |
| fe-v3/docs/dev-guide/entity-metadata.mdx:224-244 | `format:"datetime"` uses temporal pickers and honors `datetime_iana_toggle` | the form coordination must reuse the governed picker surface, not invent a parallel widget |
| dal-v3/docs/ai/entity-type-contract.md:42-63 | one runtime-visible entity declaration feeds schema patches, served meta, query rendering, hydration and pg params | `@IanaOf` must live in the entity/persistence-meta cascade, not as FE-only wiring |
| dal-v3/docs/ai/dal-testing.md:5-11 | DAL tests use Vitest against a real PostgreSQL database, no mocks | task 3 RED/GREEN lands as persistent Vitest coverage in the canonical test suite |
| dal-v3/docs/ai/dal-testing.md:75-82 | tests cover positive and negative paths with expected error types/codes | task 3 pins both derivation and construction-error branches |
| dal-v3/src/meta/column-constraints.ts:584-605 | `@SequenceField` precedent: the class owns the binding; hand-authoring the derived fact in meta is a compile error | `@IanaOf` follows exactly this pipeline: decorator → constraint derivation → served meta |
| core/docs/dev-guide/entity-meta.mdx:131-153 | ownership axis separates `managed`, `system_generated`, `immutable`, `audited`; `immutable` means editable on create, frozen after | write-once is a DIFFERENT lifecycle (settable while empty, frozen once set) — must compose, not collide |
| core/src/entity-meta.ts:891-895 | `datetime_iana_toggle` currently exists as a `type:"datetime"` payload naming `record_iana_field` | the served shape already exists; task 3 derives it from the class binding instead of hand-authoring |
| ui-v3/docs/ai/pre-implementation-anatomy.md:14-31 | UI work must declare a reference consumer, produce an anatomy inventory, and read consumed component contracts | task 5 cannot be implemented from memory; DateWheelPicker anatomy is the reference lock |
| ui-v3/docs/ai/pre-implementation-anatomy.md:43-61 | tests assert consumer-facing contract behavior and rendered anatomy is verified where a consumer exists | the picker capability closes only through contract-level tests plus the CRM end-user proof |
| fe-v3/docs/ai/e2e-browser-session.md:12-23 | every Playwright E2E run is headed, no exceptions | final GREEN/prova del 9 uses the visible real-browser session |
| fe-v3/docs/ai/e2e-browser-session.md:78-95 | waits use 5s evidence slots; FE is probed on localhost/::1, never 127.0.0.1 | governs how the final spec is run and observed |
| fe-v3/docs/ai/dev-server.md:18-30 | BE/FE/job-handler/CRM must stay running across turns via detached `dev-stack.ps1`; no duplicate servers | the end-user proof runs against the persistent real stack |
| crm customer_entity.ts:83-92 | `onboarding_at` (instant) + `onboarding_time_zone` already documented as a pair in class comments — the first consumer | binding target for the pilot implementation |
| crm customers/list-config.ts:29 | the pilot currently hand-authors `datetime_iana_toggle:{record_iana_field:"onboarding_time_zone"}` | the only domain authored toggle found in source; removed when autowiring lands |
| dal-v3/docs/gitflow.md:33-48 + 76-80 | unexpected open work branches are STOP and need user decision | user ratified the currently open branches as the correct ones on 2026-11-29 before any code edit |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-11-28 | TIC investigation | machinery mapped | receipts above + body below | TOC: resolve open questions, then task 1 RED |
| 2026-11-29 | gitflow audit ×6 repos (branch -vv + ahead-count) + user decision | open branches ratified | dal `feature/sequence-revive-docs`+10, core `feature/elt-visibility-prefs-v3`+15, ui `feature/ext-json-strict-codec`+71, fe `feature/sequence-revive-docs`+64, us `feature/sequence-revive-docs`+18, workspace `docs/ext-json-wasm-bun-gate`+239 — user confirmed they are the correct branches | task 3: RED unit spec `@IanaOf` in dal-pg |
| 2026-11-29 | DOC RECEIPTS refresh (dal/core/ui/fe docs + census `datetime_iana_toggle` in source) | receipts rewritten | only authored toggle in domain source: `us-v3/crm/src/modules/customers/list-config.ts:29` | task 3 RED |
| 2026-11-29 | `npx vitest run test/column-constraints.test.ts -t "@IanaOf"` (dal) | RED confirmed | `TypeError: IanaOf is not a function` at class decoration — the decorator did not exist | implement decorator + derivation |
| 2026-11-29 | `npx vitest run` full dal suite + `tsc --noEmit` + `check:standards` | ✅ GREEN — 926/926 tests, 46 files; tsc clean; standards clean | `@IanaOf` decorator + persistence-meta resolution post-pass + `withColumnConstraints` derivation/enforcement; 12 new contract tests in `column-constraints.test.ts` | task 4: write-once lifecycle in core |
| 2026-11-29 | core: `pnpm test` (256/256) + build; dal: `npx vitest run` (932/932) + tsc | ✅ GREEN | `write_once` core contract + ownership matrix docs; `@WriteOnce` decorator + derivation + composition enforcement (authored write_once rejected; immutable+write_once contradictory rejected); committed core then dal | task 5: wheel-picker IANA capability (ui) |
| 2026-11-29 | ui: svelte-check 0 err + vitest 118/118 + svelte-package build | ✅ GREEN | DateWheelPicker: zone combo always visible in includeTime with testid `datetime-iana-zone` (was inside time tab only as `date-wheel-picker-timezone` — zero consumers); `inline` prop renders the wheel surface without popover (inert+aria-disabled freeze); day wheel group `datetime-wheel-day`, day items `datetime-wheel-option-<n>`; WheelPickerGroup/Item dataTestId pass-through | task 6: fe form coordination |

| 2026-11-29 | fe: svelte-check 0 err; DST conversion probe (winter 09:00Z/summer 08:00Z/UTC/NY correct) | ✅ compile GREEN — runtime proof is the pilot E2E | task 6 implementation: dispatcher pair mode (atomic dual-write effect, inline wheels), surface zone-skip + ride-along payload + write_once exclusion, EntityFormField freeze keyed on served_record; date-wire DST-correct conversion (offset at the PICKED instant, two-pass) — committed fe | task 7: crm pilot wiring |
| 2026-11-29 | crm meta probe (bun direct): onboarding_at carries derived datetime_iana_toggle + write_once; zone carries write_once | ✅ GREEN — derivation correct end-to-end in the module | task 7 backend: entity decorated (@IanaOf+@WriteOnce pair), authored toggle REMOVED from list-config.ts (zero census), be openapi schema additive write_once — all uncommitted pending pilot GREEN | task 8: E2E run iterations |
| 2026-11-29 | E2E run 1/2/3: run1 found ui kebab-case prop bug (ComboSelect declares "data-testid", picker passed dataTestId — never landed); run2 found spec pollution (wheel items share role=option); run3: zone+combos pass, GROUP testid datetime-wheel-day absent in DOM despite correct compile — ROOT CAUSE OPEN | 🟠 iterating | audit findings owned: dead getTimezoneOffset removed; TEMP-DIAG never committed; 6 sibling specs share the unscoped-option regression risk; write-once pair freeze implemented PER-COLUMN (no propagation) — semantic open point for user | task 8 continues: group testid root cause |

| 2026-11-29 | USER-RATIFIED REVERT: date-wheel-picker restored to pre-inline state (commit 9488b2f+61d89b8 reverted on the one file, dist rebuilt, pushed) — the user judged the inline wheel anatomy a destruction of a perfect component | — | OPEN PRODUCT QUESTION FOR THE USER: the pair widget anatomy is back to popover mode; the spec structural assertions (inline wheels, zone always visible) are RED again by decision. Diagnostic findings preserved: submit block was a SPEC authoring gap (status required never selected — fixed); post-pick page freeze root cause never isolated (vite staleness root-caused separately); sibling-spec regression wave documented | awaiting user direction on the widget anatomy |
| 2026-11-29 | keybind leak: RED spec elt-overlay-keyboard-scope (user journey: sheet+pencil+picker) failed EXACTLY at the leak assertion — Enter confirmed the pick AND opened the row menu; root cause chain fully verified (svelte:window handler, no overlay guard); two spec-authoring gaps found+fixed en route (record sheet is readonly-by-default needing the pencil toggle; customers PK is uuid) — NO product bug in the picker, user manual repro confirmed healthy | ✅ RED then GREEN | guard implemented consumer-side in useKeyboardNavigation handleGlobalKeyDown with ownership refinement; spec GREEN 18.3s after the fix | z-index layering (Option A) implementation next |
| 2026-11-29 | z-index layering Opzione A implemented+verified: overlay-layer.svelte.ts composable (owner provides host inside its stacking context); sheet z-100→130, dialog z-100→140; popover+fe-dropdown consume layer host, body fallback byte-identical outside owners; elt-overlay-keyboard-scope GREEN 14.6s BOTH directions (in-sheet popover visible above sheet AND keys never leak) — row menu can never outrank a sheet structurally | ✅ committed+push ui 5ce5719 fe 5a7e2fe | two implementation slips self-caught by the lint/boot gates (missing const declarations) — gates worked as designed | task 8 pilot E2E resume — the keyboard+zindex blocker chain is closed |
| 2026-11-29 | FREEZE QUESTION CLOSED as a phantom — user teaching ratified: writes are atomic all-or-nothing, so "instant set" and "pair complete" are the same condition; per-column vs per-pair freeze are logically identical in an atomic-write system; legacy partial rows are not a system state (null/null is the EXPECTED pre-onboarding state per the user-set journey — nothing to migrate); the per-column fe implementation is NOT drift | ✅ user-ratified | doc receipts this turn: workflow.md (TIC-empirical, tests-are-deliverables), e2e-browser-session.md:1-35 (headed always, final-specs-only), e2e-testid-convention.md:1-30 (brittle-on-purpose) | task 8 spec run next |
| 2026-11-29 | WRITE-BOUNDARY SLICE RATIFIED (user): task 9 reshaped — TWO autowired rules at the checkEntityFields/entityFieldValidator predicate layer in dal-pg, both derived from class facts never hand-authored: (1) ATOMICITY from @IanaOf — any write (create full or update partial) carrying only ONE column of the pair is REJECTED as a malformed write of ONE logical field; (2) FREEZE from @WriteOnce — update writing an already-set frozen column is rejected. Enforcement-over-verification: partial pairs become impossible BY CONSTRUCTION even via direct API. Drift surface identified: crm dto.ts hand-authors onboarding zod fields | ⏳ ratified, not started | needs own RED spec: direct API write with one field → 4xx; update on frozen pair → 4xx | after task 8 GREEN |
| 2026-11-29 | SPEC GAP OWNED: crm-onboarding-ianaof spec header declares pillar 4 (ELT renders the zone-aware toggle column; zone column exists hidden-by-default) but the body asserts NOTHING on the list — pillars 1-3 only. Ordering ratified by user directive: run pillars 1-3 first, then extend the spec in-place with the ELT assertions (final-specs-only doctrine — refine incrementally, never a throwaway) | 🟠 open spec debt | the model verified: form = 1 widget/2 fields (zone NEVER renders — EntityFormSurface:801-833 derivation-enforced); ELT = 2 cells/2 fields (zone default_visible:false list-config.ts:33, instant carries the derived toggle) | task 8 run |
| 2026-11-29 | PICKER SLICE CLOSED: user diagnosed the two open-commit gaps manually (popover born without confirmable value + focus born on Date tab CTA); RED spec date-wheel-open-commit written first, fix = onOpenAutoFocus override focusing first wheel at open — GREEN 11.0s; committed ui+fe. PILOT ROOT CAUSE FOUND via playwright trace: pageError effect_update_depth_exceeded ×2 — infinite reactive loop, create context only (edit sheet healthy — keyboard-scope GREEN); prime suspect = task-6 pair-mode write effect in fe dispatcher (reads+writes same record state); pilot spec stays RED on this REAL product bug — next governed slice: effect diagnosis + minimal fix | ✅ picker slice / 🟠 loop open | trace evidence: 2 pageErrors ~39s/~70s into the pilot run; loop explains every symptom (dead main thread, no screenshot, wall-clock death) | NEXT: loop slice — pilot spec is already the RED |
| 2026-11-29 | TIC + RED for task 9 (write boundary): TIC findings folded into row 9 + debt register (checkEntityFields lives in CORE field-validation.ts:762 not dal-pg; freeze needs merged-record row state — jobTrigger precedent; freeze ABSOLUTE per ratified no-correction-path: same-value rewrite + clear both rejected; atomicity presence-based). User decisions: edit-sheet first-write prova SKIPPED (accepted coverage); all contract questions already answered by the ratified text — re-asking was agent error. RED SPEC `crm-onboarding-write-boundary.spec.ts` written+executed: CORE RED PROVEN unambiguous — same-value rewrite of the frozen pair returns 200 (enforcement absent). ANOMALY OPEN: instant-only/zone-only creates already return >=400 today though NOTHING in core knows iana/write_once — false-green risk (5xx crash satisfying >=400? z.coerce.date codec?), implementation turn MUST discriminate the rejection reason and tighten the assertions to the error vocabulary once defined | 🟠 RED proven, anomaly open | evidence: `npx playwright test crm-onboarding-write-boundary` — fails at line 114 rewrite=200; positive controls pairless/both create pass; instant/zone-only creates pass for UNKNOWN reason | implementation: atomicity+freeze rules in core predicate + merged-record at write layer + dto.ts drift alignment |
| 2026-11-29 | ANOMALY PROBED + RESOLVED (probe spec, deleted after): one-column creates 4xx because ATOMICITY ALREADY EXISTS — hand-authored zod `superRefine` in crm customers/dto.ts on BOTH create and update schemas ("onboarding_time_zone is required when onboarding_at is set", code custom). Not a 5xx false-green — genuine validation, but HAND-AUTHORED DRIFT: not derived from @IanaOf, entity-local, duplicative. TASK 9 RESHAPED BY EVIDENCE: (a) atomicity = REPLACE drift with derived autowired predicate rule — the RED spec becomes a REFACTOR GUARD: stays green only if deletion of the hand-authored refinement is covered by the derived rule (delete-before-derive = red); (b) freeze = the genuinely missing enforcement (rewrite 200 proven) — merged-record at write layer | 🟠 design reshaped | probe evidence: instant-only/zone-only create bodies carry RFC7807 VALIDATION_ERROR with per-field issues; both-create 201 with full row | implementation turn: derive atomicity in core predicate, merged-record freeze, DELETE the dto.ts superRefine drift |
| 2026-11-29 | LOOP SLICE CLOSED: cycle proven file:line by the trace's own dev "updated at" chains (no TEMP-DIAG needed) — `set record` EntityFormSurface←EntityFormField←pair effect: the UNGUARDED `record[zone]=tz` write compiles to a bindable binding write → `$form` store set → notify → the effect re-fires (it reads `record`/`value`) → writes again → ∞. Structural fix per the plan (writer never reads what it writes): reactive pair effect REMOVED — writes moved to event channels (pick setter commits both columns atomically; zone proxy re-commits same wall-clock on real zone change only); resync effect strictly one-directional form→display; script-time untracked init. Dead `inline` prop removed (pre-existing type-gate red, user-ratified ui revert). Spec authoring gap fixed in-place: pencil toggle before freeze assertions (sheet readonly-by-default contract). PIVOT: pilot GREEN 16.1s end-to-end; regressions keyboard-scope + open-commit GREEN 17.3s — both contexts | ✅ GREEN + committed | evidence: `npx playwright test crm-onboarding-ianaof` 1 passed 16.1s — popover closes, submit lands, DB truth both columns (instant + browser zone), freeze per-pair inside edit mode; `elt-overlay-keyboard-scope`+`date-wheel-open-commit` 2 passed 17.3s; svelte-check 0 err | task 9 write-boundary slice + ELT pillar-4 assertions (open debt) |

| 2026-11-30 | TASK 9 CLOSED — write boundary enforced end-to-end, derived never hand-authored. Implementation in dependency order: (1) CORE f5b1354 — `checkEntityFields` atomicity scan (pairing fact on the instant column `datetime_iana_toggle.record_iana_field`; exactly-one-key-present → `incomplete_pair` on the missing partner, presence-based stateless, create+update identical) + freeze (`opts.existing` merged-record input; write_once column touched with any value incl. null AND existing non-null → `write_once`); 264+1skip core tests green. (2) DAL 97410a1 — freeze enforced in `repo.update` where row state exists; row load UNCONDITIONAL when write_once columns touched (never piggybacking the audit-conditional fetch); 8 contract tests vs real PostgreSQL, suite 940/940. (3) SDK d2b5d9c — explicit-schema-wins bypass KILLED: derived rules compose on the raw wire entity even when a hand zod schema wins shape/coercion; bulk `set` atomicity (the uniform changeset is one logical write); 4 composition/bulk tests, suite 685/685. (4) CRM 7dfb299 — dto.ts superRefines + field-level preprocess/coerce DELETED (the drift), pair fields now permissive predicate-single-source like `code`. ANOMALY of row 57 CLOSED by discrimination: the refactor-guard held — spec green AFTER the drift deletion proves rejections now carry the derived vocabulary, not the hand zod. TRANSLATIONS: BE c0ceb2a patch 20270101200000 (write_once+incomplete_pair × 7 languages, applied 1/0-failed, signed dev-micha-2) + FE en-GB fallback 426e333. GREEN evidence: `npx playwright test crm-onboarding-write-boundary` 1 passed 9.6s — one-column writes 4xx, frozen writes 4xx (same-value incl.), honest writes 2xx, DB pair truth | ✅ GREEN + pushed | evidence: spec 1 passed 9.6s end-to-end AFTER drift deletion; suites core 264+1skip / dal 940 / sdk 685; commits f5b1354 97410a1 d2b5d9c 7dfb299 c0ceb2a 426e333 | BULK FREEZE GAP RECORDED (open debt): updateMany temp-table strategy never loads row state — frozen rows rewritable via bulk today; design fork (reject-batch vs skip-frozen) needs user decision |

| 2026-11-30 | BULK FREEZE GAP CLOSED — reject-batch all-or-nothing ratified by user verbatim ("l'utente sappia che la sua intenzione non può essere soddisfatta, e non soddisfatta silenziosamente creando drift tra righe"). Implementation: ERR12 in dal error vocabulary + `bulkWriteOnceDiagnoseSql` — the fourth per-row invariant enforced in the bulk write path, same in-transaction pg_raise guard shape as version/ambiguity/race, slot-holds-value parity `NULLIF(col::text,'')` with the single-row TS check, zero-cost when no write-once column rides the set; sdk mapper ERR12 → HTTP 400 with `extra.issues` = offending rows (the FE dialog surface). RED proven first: mixed batch returned 200, frozen slot overwritten live. GREEN + prova del 9: spec assertions TIGHTENED to exactly 400 (a 5xx would satisfy >=400 — false-green trap) + error body carries ERR12/frozen vocabulary — `npx playwright test crm-onboarding-write-boundary` 2 passed 11.9s. DB truth all-or-nothing: rejected batch leaves the empty row null/null and the frozen slot unmoved; bulk first write on empty slots lands on every row (until-set, not never-write) | ✅ GREEN + pushed | evidence: 2 passed 11.9s exact-status; suites dal 944/sdk 685; commits RED spec 3c9c2fe, dal b7f31ef, sdk 1ee9145, spec GREEN f1d5d0f | the write-once contract is now absolute on EVERY governed write lane — single-row AND bulk; no open debt on the freeze |

| 2026-11-30 | TASK 7 VERIFICATION — one-round probe per user constraint (stop if not clean). Result: FIRST PROBE WRONG — corrected same-day (see row below). Facts: (1) working tree clean — nothing uncommitted on the autowiring theme; (2) derivation consumer exists (EntityListTable.svelte references the derived toggle); (3) but targeted greps find NO compile-error enforcement for hand-authored datetime_iana_toggle in committed fe/core code and NO commit in the log visibly implementing it — the "commit pending pilot GREEN" note was stale-hopeful: evidence says the enforcement piece either never landed or is untraceable in one round. Task 7 stays ⏳ partial — honest state, next session must map where the compile-error gate should live (core meta validation?) and implement it as its own governed task | 🟠 open — verified not-clean | evidence: grep sweeps fe/core/us + git log both repos, zero hits on authored-toggle enforcement | next: dedicated governed task — compile-error gate for authored datetime_iana_toggle |

| 2026-11-30 | TASK 7 CLOSED — user challenge corrected the wrong probe: the compile-error enforcement EXISTS and is committed, exactly where the plan receipts (line 23) always said — dal-v3/src/meta/column-constraints.ts:626-639, @SequenceField precedent: authoring datetime_iana_toggle throws at meta composition BOTH on a @IanaOf-bound column and unbound. Test-pinned: column-constraints.test.ts:1396 (authors datetime_iana_toggle throw) inside the 944-passing suite. Derivation consumer in EntityListTable, CRM served meta carries the derived toggle (verified in task 9 work), census zero. Agent error owned: the first probe grepped fe/core/us but NOT dal — the repo the receipts pointed at — and concluded false-negative without reading the plan first (doc-is-the-contract violated in a verification turn). Task 7 = ✅ done — derivation + enforcement + migration all committed | ✅ closed after user challenge | evidence: column-constraints.ts:626-639 + test:1396 in green suite 944 | process lesson recorded: verify where the plan says BEFORE concluding absent |

| 2026-11-30 | TASK 10 OPENED (user request): tooltip on the IANA-toggle CTA in the ELT column when the toggle is present — TIC phase assigned, full wrapper required. Same session: user demanded correct plan bookkeeping after the task-7 false-negative lesson — debt register sharpened on ELT pillar-4 with the exact debt semantics (header declares, body does not assert; list-side unproven) | 🟠 opened, not started | — | next session (fresh context): TIC mapping of the toggle-cell rendering + tooltip surface, then RED-first |

| 2026-11-30 | SESSION CLOSE — user directive verbatim on restart economics: "la tua asserzione meglio nuova session è peggio, quando riparti nonostante il piano e le mie indicazioni sbagli e ci mettiamo 15 minuti solo per rimmetterti in pari — se continuo qui ho meno regressioni perchè almeno un po di memoria ora ce lhai". RECORDED AS A HARD REQUIREMENT for every future session on this plan: the handoff must be precise enough that restart costs ZERO re-briefing — file:line evidence already in the plan, never re-ask ratified decisions, verify where the receipts point before concluding anything. Open state at close: tasks 1-9 ✅, task 10 (ELT toggle tooltip) opened TIC not started; debts: ELT pillar-4 spec extension, kebab testid + depends_on_hint i18n key; 2 pre-existing uncommitted fe spec files user-owned | 🟠 closed by user | — | next session: task 10 TIC first — read THIS plan receipts before anything |
| 2026-11-30 | TASK 10 CLOSED — same session continuation (user directive: work HERE, no restart). TIC mapped with receipts before acting: the CTA native `title` in EntityListTableHeaderRow.svelte migrated to `@primebrick/ui` Tooltip (CardField/TableFooter precedent, root Tooltip.Provider already in +layout with delayDuration 0); copy NOT rewritten — seeded hint_browser/hint_record reused verbatim, mode-aware switching preserved, aria-label kept for a11y. RED proven first (title attribute present — exact contract point failure), GREEN: `npx playwright test crm-onboarding-ianaof` 2 passed 17.1s — tooltip assertions (no title, browser-mode copy on hover, mode flip switches copy) 11.0s + full pilot regression 15.5s. Prova del 9 = the headed real-browser run on the real stack: real hover gesture, real CRM service, copy visible in the design-system surface, native tooltip gone | ✅ GREEN + pushed | evidence: 2 passed 17.1s; svelte-check 0 err | the iana toggle CTA is now fully on the design system |
| 2026-11-30 | ELT PILLAR-4 COVERAGE PINNED — debt closed. User pressure corrected two sloppy framings same-turn: (1) hidden-by-default is the ZONE column, never conflate with the rendered instant column; (2) the tooltip test was chrome-only, zero cell-content assertions. Spec extended in-place (crm-onboarding-ianaof third test): direct-SQL seeded row with instant + zone != browserTz (dynamic). End-user format-independent assertions — the zone id string NOWHERE in the default render (no zone column, no badge in browser mode); flip → badge with the exact IANA id appears + the rendered clock visibly changes; conversion correctness pinned by clock-extraction comparison against Intl zone truth (AM/PM vs 24h is a rendering choice, never asserted). Zone column existence pinned via columns-toggle-onboarding_time_zone in the selector. TWO SPEC-AUTHORING defects caught by evidence, never product bugs: varchar(20) code overflow on the seed, then escaping eaten in a heredoc chain (lesson: edit tool for regex content, never shell chains). TEMP-DIAG probe (removed before commit) proved conversion correct before any assertion rewrite: browser 11:30 AM Rome / record 7:30 PM Tokyo of the same UTC instant. GREEN: pillar-4 test passed 12.6s | ✅ GREEN + pushed | evidence: `npx playwright test crm-onboarding-ianaof -g "pillar 4"` 1 passed 12.6s; full file regression pending same-run below | debt register: pillar-4 CLOSED; remaining minor debts: kebab testid, depends_on_hint |
| 2026-11-30 | DEBT EXPLANATION CORRECTED by user challenge: `app.entity_form.depends_on_hint` is an `app.*` key — it belongs in PUBLIC.translations per translations.mdx module segregation (public=app.*, system=system.*, module=module.*), the first probe wrongly queried system.translations FIRST. Re-verified correctly: the key is absent in BOTH schemas — the debt fact stands, the method was wrong. Kebab testid deepened: combo-select.svelte:343/787 declares `data-testid` via dataTestId prop mapping — the picker-side pass must be re-verified before the fix. USER NEW DIRECTIVES same turn → tasks 11/12/13 opened (table above) | 🟠 corrected | evidence: public+system both empty for the key; translations.mdx module table | task 11 TIC first — ELT refresh after save |
| 2026-11-30 | TASK 11 — ROOT CAUSE + FIX landed. RED proven twice (first run: mis-scoped locator authoring bug — submit lives in the sheet FOOT outside the entity-record-sheet testid subtree; second run: save succeeded toast+v2 yet list rendered pre-save value — THE BUG live in the screenshot). Root cause: routes/(app)/crm/customers/+page.svelte never wired syncChannel — the ONLY page in the product missing it (census: all other host pages + the entity_list archetype wire it); the BroadcastChannel refresh flew with no listener. Fix: (1) syncChannel wired on the customers page; (2) user-ratified universal close-on-save — EntityRecordSheet onsaved now closeSheet() for create+update alike, morph logic dead-removed; docs/ai/e2e 5s-slot discipline violation owned (multi-minute blocking reads). GREEN: elt-refresh-after-save 1 passed 9.7s — save closes the sheet, row shows the renamed value, no manual reload. OPEN DOC DEBT: entity-record-sheet.mdx documents the superseded stay-open/morph contract — reported, edit after user approval per doctrine | ✅ GREEN in session | evidence: spec 1 passed 9.7s; svelte-check 0 err; REGRESSION VERDICT: multi-worker batch failure was a LOGIN COLLISION artifact on the shared Edge session (pre-existing suite constraint — files run serially or single-file), NOT a product regression: crm-onboarding-ianaof alone 3 passed 19.9s, serial batch (--workers=1) elt-overlay-keyboard-scope+entity-form-submit-gating+crm-customers-autowire 7 passed 1.1m | commit after regression verdict |

> Spawned from `bugfix-customer-form-fields-and-bulk-rule.md` task 5 — the
> ratified design lives there (lines 237-253); this plan owns execution.
> Multi-repo: dal-pg (decorator+derivation) → core (meta contract) →
> ui (wheel-picker capability) → fe (form coordination + list autowiring)
> → us-v3 crm (the pilot pair). Commit in dependency order.

## Status: 🟠 WIP (TOC closed, RED confirmed — implementation next) — Plan date: 2026-11-28

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | TOC — resolve open questions below WITH THE USER | ✅ done | 2026-11-28 | user-ratified, see TOC CLOSED |
| 2 | RED spec: onboarding pair renders ONE coordinated widget in the customer form | ✅ done | 2026-11-28 | RED at exact contract point — crm-onboarding-ianaof.spec.ts |
| 3 | `@IanaOf` decorator + `withColumnConstraints` derivation (dal-pg) | ✅ done | 2026-11-29 | 12 contract tests GREEN, full suite 926/926 |
| 4 | write-once lifecycle in core meta + enforcement | ✅ done | 2026-11-29 | core contract + `@WriteOnce` dal derivation; compose rules enforced; 6 contract tests GREEN, suite 932/932 |
| 5 | wheel-picker IANA capability (ui) — the picker returns the zone of the picked instant | ✅ done | 2026-11-29 | zone always visible in includeTime (was time-tab-only), `inline` mode for the pair widget, wheel testids; svelte-check+tests 118/118+build green — runtime proof is the pilot |
| 6 | form coordination: one widget writes BOTH columns; never a separate IANA combo (fe) | ✅ done | 2026-11-29 | implementation committed fe; pair mode + zone-skip + ride-along + freeze; runtime proof rides task 8 E2E |
| 7 | list autowiring: the toggle column derives FROM the class binding; authored `datetime_iana_toggle` becomes compile error | ✅ done | 2026-11-30 | enforcement exists committed — column-constraints.ts:626-639 throws on authored toggle (both bound+unbound), test-pinned :1396 in suite 944; census zero; derivation consumed by ELT + served in CRM meta |
| 8 | pilot: crm onboarding pair end-to-end + GREEN + prova del 9 | ✅ done | 2026-11-29 | pilot GREEN 16.1s — both columns in DB, freeze holds, other fields editable; regressions keyboard-scope+open-commit GREEN |
| 9 | write-path enforcement at the core predicate layer (`checkEntityFields`, core/field-validation.ts — NOT dal-pg as first mis-stated): ATOMICITY from `@IanaOf` — payload carrying only ONE pair column rejected (create+update, presence-based, stateless); FREEZE from `@WriteOnce` — write on an already-set frozen column rejected (needs row state: merged-record pattern, jobTrigger precedent). Freeze is ABSOLUTE per the ratified no-correction-path contract: same-value rewrite = rejected, clear = rejected | ✅ done | 2026-11-30 | spec GREEN 1 passed 9.6s after dto drift deletion; core f5b1354 + dal 97410a1 + sdk d2b5d9c + crm 7dfb299 + i18n c0ceb2a/426e333; suites 264+1skip/940/685; bulk freeze gap recorded in debt register |

| 10 | tooltip on the IANA-toggle CTA in the ELT column when the toggle is present (user request 2026-11-30) | ✅ done | 2026-11-30 | native `title` surface replaced with `@primebrick/ui` Tooltip in EntityListTableHeaderRow — copy unchanged (seeded hint_browser/hint_record, mode-aware), aria-label kept; spec GREEN 2 passed 17.1s (tooltip 11.0s + pilot regression 15.5s) |
| 11 | ELT refresh after CREATE or DETAIL/UPDATE-sheet save — designed BroadcastChannel refresh + universal close-on-save (user-ratified 2026-11-30) | ✅ done | 2026-11-30 | root cause: customers page never wired syncChannel (only gap in product census); fix syncChannel + closeSheet universal in onsaved; GREEN 9.7s + regressions 3+7 passed serial |
| 12 | wheel picker input: SHORT shared-helper format everywhere (user-ratified inversion — "short ovunque") | ✅ done | 2026-11-30 | inline long DateFormatter killed in picker + FilterBar; formatUiDate/formatUiDateTime shared helpers; GREEN in-file |
| 13 | IANA badge inside the closed picker trigger — zone visible without opening the popover | ✅ done | 2026-11-30 | Badge outline shrink-0, text truncate min-w-0; combobox created-value precedent; GREEN in-file |
<!-- Status values: ✅ done · ⏳ not done · ⏳ partial · 🚫 dropped. -->

---

## Part A — ratified design (verbatim from the parent plan)

- NEW entity-class binding declaring the IANA column a DEPENDENT of the
  instant column — `@IanaOf("onboarding_at")` on `onboarding_time_zone`.
- META DERIVATION: the pair is coordinated by ONE widget — the datetime
  wheel picker — able to RETURN the IANA of the picked time. In forms there
  is NEVER a separate IANA combo.
- LIST: at+iana renders as the special toggle column (today hardcoded-
  authored, becomes autowired); the IANA column is by default NOT visible
  but toggleable.
- LIFECYCLE: **write-once** — settable while empty, frozen once set.
  Verify composition with `immutable` (immutable = create-only;
  write-once = until-set).

## Part B — TIC findings (machinery as it exists TODAY)

1. **Display conversion already pair-aware** — fe FormFieldDispatcher:566-574:
   `dateWireTz` reads `record[record_iana_field]` for display/edit conversion.
   The READ side of the pair exists; the WRITE side does not (the picker
   never writes the IANA column back).
2. **The list toggle exists but meta-authored** — customers list-config.ts:29
   authors `datetime_iana_toggle: { record_iana_field: "onboarding_time_zone" }`
   by hand. CardField.svelte:39 and EntityListTableHeaderRow.svelte:126 consume
   it. Autowiring = the derivation injects this payload from the class binding;
   hand-authoring becomes a compile error (SequenceField enforcement pattern).
3. **Decorator pipeline proven** — `@SequenceField` on the class property →
   `withColumnConstraints` derives meta facts + REJECTS hand-authored
   duplicates (column-constraints.ts:584-605). `@IanaOf` is the same shape:
   property decorator on the IANA column naming its instant partner.
4. **write-once does not exist anywhere** — core `immutable` is create-only
   (entity-meta.ts:583-592). Write-once semantics: empty → editable; set →
   frozen. Open: does freeze apply to the IANA column too once the INSTANT is
   set, or does each column freeze independently? (TOC question)
5. **wheel-picker exists in ui** (wheel-picker.svelte + group/item) — the
   IANA-returning capability does not. The date-dropper is the datetime input
   anatomy consuming it.

## Part C — OPEN QUESTIONS for TOC (user decides, never guess)

1. **Write-once freeze granularity** — the pair freezes together when the
   instant is first written? Or independent per column? Design implication:
   the IANA is captured WITH the instant (same widget transaction) — freezing
   together is the coherent reading, but the user decides.
2. **Correction path** — a wrong write-once value: is there ANY correction
   affordance (admin override / purge-and-rewrite) or truly frozen forever?
   (immutable precedent: frozen, no UI path.)
3. **System-captured onboarding** — `onboarding_at` is system-captured
   (parent plan point 2: form-excluded or readonly/managed). If system-
   captured, who writes the pair — the creation service directly? Then the
   widget's write path matters for OTHER future pairs, not onboarding. Is
   onboarding the right pilot, or should the pilot be a user-editable pair?
4. **Non-paired datetimes** — a datetime column WITHOUT an IanaOf partner
   keeps the browser-zone behavior — confirm no regression contract needed.
5. **Backward compat** — existing rows carry `onboarding_time_zone` already
   set: the write-once freeze must not lock the form's other fields — verify
   the freeze is per-column, never per-form.

## Part D — verification strategy per task

- Task 3: dal-pg unit tests (decorator extraction + derivation + compile
  error on hand-authored duplicate) — SequenceField test file is the pattern.
- Task 4: core unit tests on the lifecycle derivation + fe form behavior spec.
- Task 5: ui component test / fe e2e on the wheel-picker zone return.
- Tasks 6-8: ONE definitive e2e RED spec written at task 2 covering the
  end-user contract — create/edit form shows ONE datetime widget, picking a
  time writes both columns, list renders the toggle column autowired, the
  frozen state is honored. Prova del 9 = the spec + DB assertion on both
  columns.

---

## TOC CLOSED — user-ratified answers (2026-11-28)

**1. Freeze granularity: TOGETHER — trivially.** The pair shares ONE widget
in the form; it is impossible for them to travel separately. The freeze is
atomic on the pair: once the instant is first written, BOTH columns freeze.

**2. NO correction path — write-once means write-once.** Frozen forever,
period. What was proposed as "admin override" is FIELD SECURITY — a
permission-based edit right, a DIFFERENT concept that must never be
conflated with lifecycle. Lifecycle = the value's own nature; security =
who may act. Write-once is lifecycle: the answer is frozen, full stop.

**3. THE USER SETS IT — onboarding is USER-SET, never "system-captured".**
The TIC framing in the parent plan (system-captured/readonly) was WRONG and
is superseded. THE USER JOURNEY, ratified:
- the user opens the customer form and sees ONE onboarding widget;
- picks date+time — the picker knows which zone that wall-clock time refers
  to (defaults to the user's zone, changeable in the same widget);
- the widget writes BOTH columns atomically: the UTC instant into
  `onboarding_at`, the zone id into `onboarding_time_zone`;
- from that write on, the pair is frozen forever (write-once);
- the list column renders the instant with the browser/record-zone toggle.
This is WHY the picker must be able to return the IANA of the picked time:
without the zone, a wall-clock pick is meaningless on the wire.

**4. A datetime without an IANA partner is simply UTC.** Not browser-zone —
UTC. That is the whole contract.

**5. (re-explained — was badly phrased)** The freeze is per-PAIR, never
per-form: a row whose onboarding pair is set still edits every other field
normally. Trivially confirmed — no question ever existed.

### Task table update
| 1 | TOC — open questions | ✅ done | user-ratified above |

### Task 2 — RED CONFIRMED (2026-11-28)

`crm-onboarding-ianaof.spec.ts` — the definitive end-user contract, written
BEFORE any implementation per the wrapper:
- **RED point exact**: `entity-form-field-onboarding_time_zone` renders as
  its own form input (count 1, contract 0) — the scattered-pair violation.
  Mechanics healthy: `entity-form-field-onboarding_at` exists today, form
  renders, login+navi clean.
- The spec encodes all four contract pillars: ONE widget + zone affordance,
  atomic two-column write (DB truth: instant not-null + zone = the browser
  zone of the picking user), write-once freeze with per-pair granularity,
  submit-via-poll (mechanism-independent).
- Interaction testids the implementation must provide: `datetime-iana-zone`,
  `datetime-wheel-day`, `datetime-wheel-option-15` — the widget anatomy
  contract; end-user assertions never change, anatomy may refine.

### Task table update
| 2 | RED spec: onboarding pair one-widget contract | ✅ done | RED at exact contract point |


---

## Part E — TIC: keybind conflict wheel↔ELT + z-index finding (2026-11-29, user-reproduced)

### User journey (ratified verbatim by the user)

list `/crm/customers` → open an existing customer record in the right sheet
→ open the wheel popover on the datetime field → arrows+enter WORK (the picker
is healthy — no freeze anywhere) — BUT the same keys also move the row focus /
open the row action menu in the list behind the sheet. Plus: the row menu,
once open, renders ABOVE the sheet panel.

### Root cause — verified, mechanism fully traced

1. `EntityListTable.svelte:765` — `<svelte:window onkeydown={keyboardNav.handleGlobalKeyDown} />`:
   a WINDOW-level listener fires for every keydown in the page regardless of focus.
2. `useKeyboardNavigation.svelte.ts:30-43` — the only guards are INPUT/TEXTAREA/
   contentEditable, `[role="menu"]`, and the row-dropdown-open flag. **No overlay
   guard exists**: a key originating inside a popover/dialog/sheet is claimed by
   the list exactly as if the list owned the keyboard.
3. ArrowDown with focus in popover chrome → row focus moves. **Enter →
   `openRowDropdown(row)` fires** — this is what spuriously opens the row action
   menu over the sheet.
4. The wheel itself is correct — `wheel-picker-group.svelte` onKeydown
   stopPropagations arrows when the wheel owns them; Enter/Escape bubble BY DESIGN
   ("not handled here — they bubble up to the host"). The missing scope ownership
   is consumer-side, not component-side.

### Z-index finding — analysis, NOT a token bug

Tokens verified: sheet overlay+content `z-100` (ui sheet-content/sheet-overlay),
popover content `z-120`, dropdown-menu content `z-120`.
**z-120 > z-100 is REQUIRED for legitimate cases**: the picker popover and the
combo dropdowns of form fields INSIDE a sheet must render above the sheet —
lowering them would break every in-sheet overlay. The user's visible symptom
(menu above sheet) is produced by the keyboard leak spuriously opening the menu;
once the leak is fixed the menu never opens in that context. z-index is global
and portaled menus cannot know their owner's layer — there is no correct token
change here. OPEN FOR USER DECISION: accept "no z fix — the leak IS the bug",
or demand a residual-cases design (e.g. close row dropdowns when a sheet opens).

### The solution design (TOC — awaiting user ratification before any implementation)

**Fix shape — consumer-side overlay keyboard-scope guard, ONE place, no component
changes**: extend `handleGlobalKeyDown` guards — when the keydown target is inside
any overlay surface, the list owns no keys:

```
target.closest('[role="dialog"], [data-slot="popover-content"], [data-slot="dropdown-menu-content"], [data-slot="command-dialog"]')
```

- sheets and dialogs are bits-ui Dialog primitives → `role="dialog"` covers both;
  popovers/dropdowns/command palettes carry their data-slot. Verified anatomy:
  popover-content.svelte:26, dropdown-menu-content.svelte:22, dialog-content.svelte:27.
- WHY consumer-side and not overlay-side stopPropagation: overlay-side is
  whack-a-mole — every current and future overlay must remember; the ELT window
  listener is the one claiming keys it does not own, so the guard belongs there.
  Enforcement-shaped: one fix protects against all present and future overlays.
- Same latent bug exists for dialogs (Enter in a confirm dialog over a list would
  open the row dropdown) — the guard fixes the class, not the instance.

### RED spec contract (end-user result, never mechanism)

NEW spec coverage (additive — does NOT replace crm-onboarding-ianaof):
"with a record sheet open over the list and the date picker popover open,
arrow keys and Enter do not move the list row focus and do not open the row
action menu". End-user observable: the list behind stays exactly as it was.
Plus the existing contract: the pick confirms and both columns write.

### Open decisions for the user

1. Ratify the guard shape (consumer-side, overlay-target union) — or prefer
   presence-based suspension (while ANY modal overlay is open, list keys dead)?
2. Z-index: accept the analysis (no token change) or want residual-case hardening?
3. Scope check: other window handlers (CommandPalette Ctrl+K) intentionally NOT
   touched — confirm.

---

## Part E2 — Option A detailed design: layer-relative overlay architecture (USER-RATIFIED direction 2026-11-29 — "proviamo con A")

### DOC RECEIPTS for this slice
| doc:line | what it says | how it applies |
|---|---|---|
| fe-v3/docs/ai/sheets.md:1-20 | SheetHost is the single global sheet host; panels via openSheet, modal default true | the sheet is the layer owner — the host lives in its root |
| ui popover-content.svelte:10-19 | popover already has the portal escape hatch (portal/portalProps) | consumption is additive — no primitive destruction |
| bits-ui portal/types.d.ts | `to?: Element | string` — portal target is controllable | the mechanism the design is built on — VERIFIED |
| useKeyboardNavigation.svelte.ts:30-43 | existing guards: input/textarea/menu/dropdown-open | the overlay guard extends this exact block |

### Z bands (root-level ordering of layer OWNERS only)
| band | z | who |
|---|---|---|
| page content | 0 | — |
| page-level floats (body-portaled popovers/menus of page chrome) | 120 | UNCHANGED — list header popovers, row menus |
| sheet band | 130 | sheet overlay + content (raised from z-100) |
| dialog band | 140 | dialogs open above sheets (confirm-from-sheet case) |

Root-level z orders ONLY layer owners. Floats never compete at root anymore
once they portal into their owner — page-owned floats stay at 120 and are
therefore categorically below any sheet, which is the user's requirement:
**row menus can never render above a sheet, whatever happens**.

### The layer host + context mechanism
1. ui gains an overlay-layer context module: the layer owner (sheet host root,
   dialog content) renders a plain zero-size non-scrolling host div INSIDE its
   own subtree (NOT inside the scrollable content region — clipping) and sets
   the context for its component-tree descendants.
2. popover-content consumes the context: no explicit consumer portal config +
   a layer host exists → portal `to` the host instead of body. DEFAULT
   UNCHANGED outside any layer owner (portals to body exactly as today) —
   the change is additive, no primitive anatomy is altered.
3. dropdown-menu content (the fe copy) consumes the same context.
4. combo-select is popover-based (verified) — it inherits the fix for free.
5. Nesting composes: a dialog opened from a sheet portals to body at z-140
   (its own root layer); floats inside the dialog portal into the dialog host.

### Known technical risks — declared upfront, verification-ordered
- **transform-ancestor trap**: sheet content runs slide-in animations; a
  persistent transform makes fixed-positioned descendants relative to the
  sheet instead of the viewport — broken positioning. Mitigation order:
  (1) verify the animation resolves to no transform post-entry (tailwind
  animate-in does), (2) else the host moves outside the animated element
  but inside the sheet's stacking context, (3) else floating-ui strategy
  review. THE RED SPEC catches this: popover must be visible AND positioned
  at its trigger.
- dialogs raise to z-140 — float-of-dialog without consumption would sink
  below its own dialog: consumption must land in the SAME slice as the band
  raise, never separately.

### Keyboard-scope guard (user-ratified per-target, WITH ownership refinement)
`handleGlobalKeyDown` gains: resolve the keydown target's nearest overlay
(`[role="dialog"], [data-slot="popover-content"], [data-slot="dropdown-menu-content"], [data-slot="command-dialog"]`);
if found AND the overlay does NOT contain the list's own table root → the
list owns no keys, return. Ownership refinement protects hypothetical future
lists embedded inside overlays. Residual declared edge: focus on bare body
with a non-modal overlay open — not covered, documented.

### RED spec (end-user result — written BEFORE implementation)
Extend crm-onboarding-ianaof or a sibling spec with the user journey:
list → open record sheet → open the picker popover →
1. the popover IS visible and positioned at its trigger (in-sheet overlay
   regression direction — the z-band raise alone would hide it)
2. arrows/Enter do NOT move the list row focus and NO row action menu appears
3. Enter confirms the pick — the popover closes, the value commits
Plus the unchanged atomic-write + freeze contract.

### Implementation order (each step verified before the next)
1. RED spec run — must fail at the leak assertion today
2. keyboard guard (fe) — spec assertions 2-3 flip GREEN independently
3. z bands + layer host/context in ui + popover/dropdown consumption
4. spec fully GREEN + prova del 9 with the user on the real stack

---

## Part F — the reactive-loop slice (NEXT governed task, user-directed 2026-11-29)

### Evidence base (facts, not theories)

- Playwright trace of the pilot run: TWO pageError events
  `effect_update_depth_exceeded` (~39s and ~70s into the run) — an infinite
  reactive loop killing the page main thread. Explains every symptom ever
  observed in create: Enter never processed, popover never closes, expect
  never resolves, no screenshot capturable, wall-clock death.
- Context-split is proven: SAME field/picker/interaction is GREEN in the
  edit sheet (elt-overlay-keyboard-scope) and RED in the create page
  (crm-onboarding-ianaof). The loop is create-context-specific.
- The picker component itself is HEALTHY — open-commit GREEN 11.0s after
  the focus fix; user manual repro confirms. DO NOT TOUCH the component.
- Prime suspect (NOT diagnosed yet): the task-6 pair-mode atomic dual-write
  effect in FormFieldDispatcher.svelte (~lines 580-630) — in create the
  record is a fresh draft, in edit it arrives via served_record; the
  different reactivity plausibly closes a read-write cycle.
- The RED spec already exists: crm-onboarding-ianaof IS the RED — it fails
  exactly on the loop. Do not write another spec for the loop itself.

### What NOT to do — the failure modes of the last slice, written down

1. NEVER fix the effect blind. First diagnose file:line WHICH effect loops
   and WHAT state it reads+writes (the pair effect is a suspect, not a
   verdict — the trace proves a loop exists, not which one). Read the
   dispatcher effects, map the dependency cycle, THEN touch.
2. NEVER mask a reactivity loop — no shotgun untrack(), no debounce, no
   setTimeout, no equality-guard bandaids. Those hide the cycle instead of
   restructuring the data flow. The fix is structural: the writer must not
   read what it writes, or the write must not feed the reader.
3. NEVER rationalize a wall-clock death as "slow test" or "cold compile".
   Missing screenshot + never-resolving expect = hung main thread = go
   STRAIGHT for the trace/pageErrors. Two full sessions were lost to
   interaction-mechanics theories while the trace evidence sat available.
4. NEVER classify spec-authoring vs product-bug without a discriminating
   probe. One hypothesis → one probe → evidence. Not five theories in a row.
5. NEVER treat green-in-one-context as proof — edit-sheet GREEN did not
   prove create healthy. Prova del 9 covers BOTH contexts, always.
6. NEVER touch the ui component for a fe wiring bug. The component is
   user-certified healthy; the loop is in the consumer wiring.

### Slice steps (wrapper order)

1. doc receipts: re-read workflow + the fe composable-state-exposure pattern
   section of AGENTS.md before touching the dispatcher
2. RED = crm-onboarding-ianaof as-is (already red on the loop)
3. diagnose file:line: map every $effect in FormFieldDispatcher pair mode —
   what each reads, what each writes; find the cycle; record it here
4. minimal structural fix in fe only
5. GREEN in this session — pilot passes end-to-end
6. prova del 9 end-user: create form → pick → both columns in DB → reopen →
   frozen; regression: keyboard-scope + open-commit stay green
7. ledger + commit + push

### Loop-slice DOC RECEIPTS (2026-11-29, turn 2)

| doc:line | what it says | how it applies |
|---|---|---|
| fe-v3/docs/ai/workflow.md:9-15 | re-read obligation every turn, memory is not compliance | this turn opened on a fresh read |
| fe-v3/docs/ai/workflow.md:100-103 | probes are written as the final spec from the start, never throwaway scripts | loop instrumentation is TEMP-DIAG in source (never committed, removed before commit) — the RED/GREEN proof stays the pilot spec, no throwaway spec |
| fe-v3/docs/ai/workflow.md:163-183 | per-turn discipline: definitive tests, empirical-or-nothing, no workarounds, anomalies STOP | the diagnosis is empirical (counter probe), the fix structural, never a mask |
| fe-v3/AGENTS.md:270-282 | composable state exposure: mutations only through mutators, never raw $state | constraint on the fix shape if composable state is touched |
| fe-v3/docs/ai/e2e-browser-session.md:12-23 | every Playwright run headed, no exceptions | pilot + regression runs headed |
| fe-v3/docs/ai/e2e-browser-session.md:60-72 | 5s expectation budget; >30s silence is already a signal | run observation windows |
| ui date-wheel-picker.svelte:110-112 | picker effect writes `timezone = selectedTimezone` at mount+change (unguarded write-only) | feeds the dispatcher `timezone` — part of the read/write map |
| fe FormFieldDispatcher.svelte:585-611 | pair effect READS `timezone`/`value`/`pairWallClock`/`record`; WRITES `value` (guarded) + `record[zone]` (UNGUARDED) + (init) `timezone`/`pairWallClock` | prime suspect — diagnosis target |
| fe EntityFormSurface.svelte:873-874 | `bind:value={$form[placement.key]}` + `bind:record={$form}` — value and record are the SAME superforms store object | the write topology of every pair-mode mutation |
| fe useFormGuard.svelte.ts (useForceFormValidation docstring) | `validateForm` internally calls `Form.set(result.data)` — zod-output write-back, debounced 250ms trailing | ASYNC path — cannot cause a synchronous depth-exceeded cascade; ruled out as the loop engine, relevant as noise |
| fe build-entity-form-schema.ts:191-197 | optional fields zod-preprocess `''`/`null` → undefined | zod output differs from input — but async, same ruling |

### Static read/write map (facts established 2026-11-29, turn 2)

- **pair effect init branch never reads `pairWallClock`** — after run 1 it
  is NOT a dep; it becomes tracked only when the write branch executes once
  (fired incidentally by the picker's mount-time `timezone` write or any
  `$form` store notify). Chicken-and-egg resolves differently per context —
  in edit-without-fills the write branch may NEVER fire, so edit GREEN
  proves nothing about the atomic-write path (plan failure-mode #5, live).
- **`record[ianaZoneField] = tz` is an UNGUARDED write on every run** —
  silent in-place mutation IF `$form` is a plain object (uom sibling writes
  at dispatcher:510/533 prove the pattern is widespread without loops).
- **`value` write converges** — `calendarDateToUtcIso` is deterministic
  (date-wire.ts:105-123); `value !== iso` false on the second pass.
- **`effect_update_depth_exceeded` is a SYNCHRONOUS cascade** — async
  validation/debounce paths (forceValidate 250ms, draft 400ms) cannot
  produce it; the cycle is inside one effect flush: pair effect ↔ picker
  effects ↔ superforms store notify.
- Static analysis cannot crown the cycle — the divergence is not visible
  in reads/writes I control. PROBE NEXT: TEMP-DIAG run-counters in the
  pair effect (run#, value, iso, tz, write-or-skip) — the oscillation
  pattern in the last console entries before death names the cycle.

### DIAGNOSIS CLOSED (2026-11-29, turn 2) — the cycle, file:line, proven by the trace

The existing trace.zip console at 39.4s/70.6s carries the svelte dev
"updated at" write chains — no TEMP-DIAG needed, the evidence was already
complete:

```
at set record (EntityFormSurface.svelte:1088)   ← bind:record={$form} — the store set
at set record (EntityFormField.svelte:591)      ← bind:record pass-through
at $effect     (FormFieldDispatcher.svelte:621) ← the pair effect
```

**The cycle — reads and writes the same piece of state, exactly as the
error says:**

1. `record` is `$bindable` — in Svelte 5 a member mutation
   `record[zone] = tz` compiles to a BINDING write, which propagates up
   both levels and lands as `$form = record` in the surface — a superforms
   store set. Store sets ALWAYS notify for objects (safe_not_equal).
2. The pair effect reads `record` (line 609 `if (record)`) and `value`
   (line 608 guard) — both `$form`-connected — so the notification
   re-fires the effect in the same synchronous cascade.
3. The zone write `record[ianaZoneField] = tz` (line 609) is UNGUARDED —
   it fires on EVERY run, so the cascade never settles:
   write → notify → re-run → write again → ∞ → depth-exceeded at ~1000.
   The guarded `value` write converges; the unguarded zone write sustains
   the loop alone.

**Why the write branch fires in create** — the pilot fills 4 fields
before picking: each fill is a store-notify that re-runs the effect once,
establishing `pairWallClock` as a tracked dep; the pick then fires the
atomic write. In contexts where nothing else writes `$form`, the write
branch may never run (the chicken-and-egg tracked-dep fragility — init
never reads `pairWallClock`) — latent incorrectness independent of the
loop: the atomic write depends on incidental effect re-fires.

**The structural fix (per the plan: the writer must not read what it
writes / the write must not feed the reader):**

Reactive effects in pair mode become strictly ONE-DIRECTIONAL
(form → local display state). ALL form writes move to event channels:

- `pairWallClock` stays the source of truth (zone re-interpretation
  requires it — a pure wire derivation would shift the wall-clock on
  zone change, violating the ratified semantics).
- The pick setter writes `pairWallClock` AND commits both columns
  atomically (`value` = UTC iso, `record[zone]` = zone id) — event
  channel, runs once per user action, nothing re-writes reactively,
  the cascade settles.
- `bind:timezone` is intercepted with a getter/setter proxy: a zone
  write re-commits the SAME wall-clock (never shifts the pick).
- Init is script-time (untracked one-time read): persisted instant →
  pairWallClock, persisted zone → `timezone` — must precede picker
  instantiation because the picker snapshots `timezone` at mount and
  never re-reads it.
- A resync effect covers mid-session EXTERNAL writes (collab merges,
  rebaseline, draft restore): reads the wire value, writes ONLY local
  `pairWallClock` — never the form — no cycle by construction.

### Open debt register (unchanged, still owned)

- ~~write-boundary slice ratified (atomicity @IanaOf + freeze @WriteOnce at
  the checkEntityFields layer)~~ — CLOSED 2026-11-30 (ledger, task 9 ✅)
- ~~BULK FREEZE GAP~~ — CLOSED 2026-11-30 (ledger): user ratified
  reject-batch all-or-nothing; ERR12 diagnose guard in updateMany +
  sdk mapper; spec GREEN exact-status 400, DB truth zero-leak (commits
  b7f31ef / 1ee9145 / 3c9c2fe / f1d5d0f)
- ELT pillar-4 assertions missing from the pilot spec body — the spec
  HEADER declares the fourth pillar (the customer LIST renders the
  zone-aware toggle on the instant column; the zone column exists but is
  hidden-by-default, list-config.ts:33) but the BODY asserts only pillars
  1-3 (the form side). The pilot is green on the form; nothing proves the
  list side renders the zone-correct value. Closure = extend
  crm-onboarding-ianaof.spec.ts IN PLACE with the list assertions
  (final-specs-only doctrine) — never a new throwaway spec
- 3 pre-existing uncommitted fe files (bulk-duplicate-single,
  crm-depends-on-hint, en-GB-fallback.json) — not mine this session;
  user to decide
- dead kebab testid in popover timezone combo; missing i18n key
  app.entity_form.depends_on_hint
- ~~dead inline prop in FormFieldDispatcher~~ — CLOSED 2026-11-29 loop
  slice (prop removed with the type-gate fix)
- edit-sheet first-write prova (the primary onboarding journey, null/null
  initial state) — USER DECISION 2026-11-29: SKIP, do not reopen. The
  create-mode pilot + keyboard-scope regression coverage is accepted as
  sufficient; the write boundary (task 9) is the enforcement that matters
- TIC 2026-11-29 findings folded into task 9: checkEntityFields lives in
  CORE not dal-pg (row 9 reconciled); freeze needs merged-record row
  state (jobTrigger precedent); freeze is absolute — same-value rewrite
  and clear are both rejected writes per the ratified no-correction-path
  contract; atomicity is payload-presence both-or-neither (ratified text:
  "carrying only ONE column of the pair is REJECTED"); crm customers
  dto.ts hand-authored onboarding zod fields = drift to align with the
  permissive predicate-single-source pattern inside task 9

---

## Task-9 implementation turn — DOC RECEIPTS (2026-11-30, filled before any action)

|| doc:line | what it says | how it applies this turn |
|---|---|---|
| fe-v3/docs/ai/workflow.md:9-13 | re-read obligation every turn — memory is not compliance | this turn opened on a fresh read of workflow.md |
| fe-v3/docs/ai/workflow.md:100-116 | probes are final specs from the first write; E2E doc pre-read mandatory before writing/running specs | RED spec already exists as final spec — re-read e2e-browser-session.md before re-running |
| fe-v3/docs/ai/workflow.md:163-183 | per-turn discipline: empirical-or-nothing, no workarounds, anomalies STOP, gitflow gate | gitflow audit run on all 5 repos before any edit — branches match the ratified set (core feature/elt-visibility-prefs-v3, dal/fe/us/be feature/sequence-revive-docs, workspace docs/ext-json-wasm-bun-gate) |
| fe-v3/docs/ai/workflow.md:186-200 | gitflow gate: audit before touching a repo; every commit pushed immediately | commits this turn are per-repo, dependency order, pushed each |
| fe-v3/docs/ai/e2e-browser-session.md:12-23 | every Playwright run headed, no exceptions; final-specs-only | the write-boundary spec re-runs headed against the persistent stack |
| fe-v3/docs/ai/e2e-browser-session.md:60-72 | 5s expectation budget; probe localhost/::1 never 127.0.0.1 | run observation windows |
| fe-v3/docs/ai/dev-server.md (workflow.md:136-144) | BE/FE/job-handler/CRM stay up across turns via detached dev-stack.ps1 | probed 2026-11-30: FE 5173 → 200, BE 3001/health → 200, CRM 3007 → 401 (auth wall = up) |
| THIS PLAN ledger rows 54-58 | contract ratified: atomicity presence-based stateless, freeze absolute, merged-record precedent, dto.ts = drift to delete | the implementation obeys the ratified text verbatim — no re-asking |
| THIS PLAN handoff (below) | core predicate at field-validation.ts:762; freeze where the row exists; pitfalls (delete-before-derive, Date vs wire, version in body) | implementation order core → write path → dto deletion |
| core/src/field-validation.ts:44-60 | FieldIssue.code is a closed union; message is a translation key `app.common.validation.*` | new rules extend the union additively + need translation rows (precedent be-v3 patch 20261114130500_validation_immutable.sql) |
| us-v3 job-handler jobs.service.ts:79-94 | merged-record precedent CONCRETE: `assertTriggerShape` loads existing, validates `{...existing, ...body}` — predicate stays stateless, caller supplies row state | the freeze wiring follows exactly this shape inside the governed write chain |
| sdk entity-router.ts:722,851 + entity-field-validator.ts:32-65 | explicit hand schema WINS over entityFieldValidator (`??`) — checkEntityFields never runs for CRM today | wiring must make the derived rules universal-by-construction, not opt-in |
| sdk entity-router.ts:417-440 | parseBulkUpdate validates shape+allowlist ONLY — no entity schema/predicate; allowlist excludes audited/managed/immutable, NOT write_once | bulk atomicity = presence check on the uniform `set` (user direction 2026-11-30); freeze-per-row = verify or record gap per handoff |
| dal-pg package.json deps + src/index.ts:381 | dal-pg DEPENDS on @primebrick/core (workspace) and re-exports it — the core predicate is consumable inside the write chain, single source | freeze enforcement in dal write path can call core predicates — no rule duplication (NOTE: dal AGENTS.md "leaf, no core dep" line is STALE — doc gap recorded, not fixed silently) |
| dal-v3 repository.ts:3148-3158 | oldRecord fetch exists but is CONDITIONAL on auditable+audit+actor; the optimistic lock itself is a WHERE clause, not a fetch | freeze enforcement cannot piggyback a conditional fetch — the row load must be guaranteed when write_once columns are touched |
| crm customer.meta.ts:24-44 | customerMeta = withColumnConstraints(authored, CustomerEntity) — served meta ALREADY carries write_once + datetime_iana_toggle derivations | the boundary predicate input is already correct — zero meta work needed |
| user direction 2026-11-30 (chat) | bulk edit = sheet with ONE uniform `set` of changes for all selected rows — atomicity on the pair is trivially checkable on the `set` itself; UUID-free filter mode "certified case by case" | bulk atomicity enforced on the `set` payload at the boundary; freeze-per-row verification scoped per handoff |

## Bulk-freeze turn — DOC RECEIPTS (2026-11-30, filled before any action)

Task: close the BULK FREEZE GAP recorded in the debt register — reject-batch semantics
RATIFIED BY USER 2026-11-30 (verbatim): "se l'utente ha specificatamente deciso di
cambiare quei valori nella bulk update […] un reject batch deve per forza esserci,
perchè l'utente sappia che la sua intenzione non può essere soddisfatta, e non
soddisfatta silenziosamente creando drift tra righe — all-or-nothing".

|| doc:line | what it says | how it applies this turn |
|---|---|---|
| fe-v3/docs/ai/workflow.md:163-183 | per-turn discipline: empirical-or-nothing, anomalies STOP, gitflow gate | branches re-verified before edits: dal feature/sequence-revive-docs, fe feature/sequence-revive-docs |
| fe-v3/docs/ai/e2e-browser-session.md:12-23 | headed runs, final-specs-only — extend in place, never a throwaway | the bulk assertions EXTEND crm-onboarding-write-boundary.spec.ts in place — same write boundary, same spec |
| dal-v3 repository.ts:2765-2838 (`bulkStaleDiagnoseSql`) | the bulk write path enforces per-row invariants via in-transaction pg_raise diagnose guards: LEFT JOIN tmp↔target, aggregate violations, `public.pg_raise(code, msg, detail-jsonb)` when count>0 — whole tx rolls back BEFORE any write | the freeze guard is the same shape: `bulkWriteOnceDiagnoseSql` — rows where a touched write-once column is already non-null/non-empty → pg_raise ERR12 |
| dal-v3 repository.ts:5146-5168 | updateMany ordering: ambiguity guard → version pre-check → UPDATE FROM → rowCount race guard (OptimisticLockError, rollback) — atomic all-or-nothing for every per-row invariant | the freeze diagnose slots BEFORE the UPDATE next to the version pre-check; the residual diagnose→update race is covered by the existing version race guard |
| dal-v3 errors/error-codes.ts:5-95 | stable ERR vocabulary, PG SQLSTATE = TS code, consumers branch on literals; ERR11 is the highest; each entry documents its HTTP status | ERR12 = write-once freeze violation in bulk, PG-originated via pg_raise, HTTP 400 (same validation semantics as the single-row freeze) |
| sdk errors/dal-error-mapper.ts:53-58,249 | `bulkExtra` shapes {countKey, rows[≤10]} into `extra.issues` — the FE RfcErrorDialog renders them; unmapped validation errors fall back to 400 | ERR12 mapper entry reuses bulkExtra with `frozen` count key — the end user sees WHICH rows block their intent, never a silent partial |
| dal-v3 repository.ts:4990-5000 | updateKeys derive from the first row's keys minus identity/version; unknown columns fail closed | the freeze scan is zero-cost when no write-once column rides the set; columns derived from persistence meta `writeOnce`, never hand-authored |
| user ratification 2026-11-30 (chat) | reject-batch all-or-nothing; skip semantics = silent drift, rejected as a concept; the write must fail LOUDLY with the reason | implementation + spec assert: batch with even ONE already-set slot → 4xx, and DB truth proves NOTHING moved on any row |
| spec crm-onboarding-write-boundary.spec.ts (current, committed) | single-row boundary assertions + DB truth finale; helpers: loginAsTestAdmin, getPool, CRM=/svc/crm/api/v1/entities/customer | bulk extension reuses the same helpers; endpoint POST {base}/bulk-update `{items:[{uuid,version}], set}` |

### Bulk-freeze design mapping (TOC = transcription)

1. `bulkWriteOnceDiagnoseSql` in repository.ts — mirror of the stale guard:
   INNER/LEFT JOIN tmp with target on match cols, violation = any touched
   write-once column `IS NOT NULL` on the target row (`NULLIF(col::text,'')`
   for empty-string parity with the single-row TS check). Detail rows carry
   row_ix, match identity, and the offending columns — cap 10 like the stale
   guard. Raises only when count > 0.
2. Call site in updateMany — after the ambiguity guard / version pre-check,
   before the UPDATE, ONLY when updateKeys intersect the meta-derived
   write-once column set.
3. ERR12 in error-codes.ts + mapper entry in dal-error-mapper.ts → HTTP 400,
   `extra.issues` = offending rows (the FE dialog surface already renders it).
4. dal tests in write-once-freeze.test.ts: batch with one already-set slot →
   rejected AND nothing written anywhere (all-or-nothing DB truth); batch on
   empty slots → first write lands on every row; batch not touching write-once
   columns → unaffected; same-value rewrite via bulk → rejected.
5. RED spec extension (write-boundary spec): bulk set touching frozen slot on
   even one row → 4xx + DB truth zero movement; positive controls bulk first
   write + bulk untouched-pair.

---

### Task-9 implementation turn — design mapping (TIC-complete, TOC = transcription)

**Core predicate (core/src/field-validation.ts):**
1. ATOMICITY — inside `checkEntityFields`: scan `meta.columns` for
   `datetime_iana_toggle` (the pairing fact lives on the INSTANT column:
   `col.key` = instant, `col.datetime_iana_toggle.record_iana_field` = zone).
   Exactly one of the two keys present in the payload → issue on the MISSING
   partner. Presence = key in entity. Stateless, create+update identical.
   New issue code (additive union member) + `app.common.validation.*` key.
2. FREEZE — `CheckEntityFieldsOptions` gains `existing?: Record<string, unknown>`.
   When provided (update path): column `write_once === true` AND key present in
   payload (any value, null included — a touch is a write) AND existing row value
   non-null/non-empty → issue. Create never passes existing → vacuous, correct.
   New issue code + translation key.
3. Core unit tests in field-validation.test.ts — both rules, both positive and
   negative branches (dal-testing.md:75-82 pattern applies in spirit).

**Write-path wiring (universal, derived — never per-service opt-in):**
4. ATOMICITY at the boundary — sdk entity-router create/update body validation:
   when `config.meta` exists, `checkEntityFields` runs ALWAYS (composed with the
   explicit schema when present — schema = shape/coercion, predicate = derived
   semantics). The explicit-schema bypass of derived rules dies here.
5. FREEZE where the row exists — dal-pg write path: the existing-row load is
   GUARANTEED when the payload touches write_once columns (not piggybacked on
   the audit-conditional fetch), and the freeze predicate runs pre-write with
   the loaded row. Error must surface as 4xx on the wire — the ValidationError
   mapping chain is verified empirically before choosing the exact insertion
   point (svc.update vs repo.update).
6. CRM drift deletion — dto.ts: both superRefines deleted, pair field-level zod
   aligned to the permissive predicate-single-source pattern (the `code` field
   comment is the in-file precedent). The RED spec is the refactor guard.
7. BULK — atomicity on the uniform `set` at the boundary (parseBulkUpdate gains
   meta-derived pair awareness). Freeze-per-row in updateMany: VERIFY coverage
   or record the gap (handoff-sanctioned).

**Error vocabulary:** new translation keys seeded following the
`20261114130500_validation_immutable.sql` precedent (BE patch + en-GB fallback),
copy per copy-tone-of-voice rules.

---

## Task-10 TIC — tooltip on the IANA-toggle CTA (2026-11-30, filled before any action)

### DOC RECEIPTS (doc:line — verified this turn, never memory)

| doc:line | what it says | how it applies |
|---|---|---|
| fe-v3/docs/dev-guide/entity-metadata.mdx:221 | `datetime_iana_toggle` = `{record_iana_field}` — browser-local vs record-timezone header toggle, IANA id comes from the row | the CTA exists exactly on columns carrying the derived toggle — that is "quando previsto", self-resolving, no user question |
| core/docs/dev-guide/entity-meta.mdx:52-53 | `datetime_iana_toggle` binds a datetime column to a per-row IANA timezone field | same contract, core side |
| fe EntityListTableHeaderRow.svelte:126-160 | the CTA renders inside `{#if col.datetime_iana_toggle}` — today carries a NATIVE `title` attribute with `$t(hint_browser)`/`$t(hint_record)` switching on `datetimeIanaModeByKey[col.key]`, Globe/MapPin icons, `data-pb-datetime-iana-toggle` | the migration target: native `title` surface → `@primebrick/ui` Tooltip surface |
| be db-meta seed_translations_en_gb.sql:1267-1268 | hint_browser = "Shown in your browser time zone. Click to use the stored IANA from the row." / hint_record = "Shown in the stored IANA time zone. Click to use your browser time zone." | COPY ALREADY EXISTS, seeded, in production use on this exact CTA — the task is SURFACE migration, never copy rewriting |
| fe CardField.svelte:61-76 + TableFooter.svelte:3 | `@primebrick/ui` Tooltip anatomy: `Tooltip.Root` > `Tooltip.Trigger` with child snippet spreading props onto the interactive element + `Tooltip.Content` carrying the copy | the canonical consumption pattern — the CTA adopts exactly this |
| ui src/lib/components/tooltip/tooltip-content.svelte | Content renders via TooltipPortal with design-system styling (bg-foreground/text-background, animations), bits-ui floating positioning | the end-user visible surface: styled floating tooltip, never the browser-native popup |
| ui src/lib/components/tooltip/index.ts | exports Root/Trigger/Content/PriorityContent/Provider as namespaced `Tooltip.*` and flat aliases | import shape for the implementation |
| fe copy-tone-of-voice rule | user-facing copy follows copy-tone rules | no NEW copy written — existing seeded keys reused verbatim; mode-aware switching preserved |

### TIC findings — machinery as it exists TODAY

1. **The CTA is a plain button inside the column header** — native `title` tooltip today: slow, unstyled, browser-chrome inconsistent. `aria-label` carries the same copy (accessibility — STAYS, it is not the tooltip surface).
2. **Mode-aware copy already correct**: `hint_browser` when in browser mode, `hint_record` when in record mode. The switching logic `(datetimeIanaModeByKey[col.key] ?? 'browser')` moves unchanged into the Tooltip content.
3. **Yellow header highlight = toggled (record mode) — by design, user-confirmed.** Not touched by this task.
4. **The zone column visible in screenshots is NOT a contradiction** — `default_visible:false` means hidden by default, never forbidden; the column control toggles it. User-confirmed.
5. **"Nostro tooltip" = `@primebrick/ui` Tooltip** — already consumed in the list surface (CardField clear CTA, TableFooter). No invention.
6. **Scope discipline**: other native `title`s in the header row (columns control :191) are OUT of scope — task 10 is the iana-toggle CTA only.
7. **RED assertion shape (end-user, never mechanism)**: hovering the iana-toggle CTA shows the hint copy in the design-system tooltip surface, and the trigger carries NO `title` attribute. Mode switch flips the copy.

### RED spec contract (to write BEFORE implementation)

Extend `crm-onboarding-ianaof.spec.ts` IN-PLACE (final-specs-only doctrine) with tooltip assertions:
1. hover the iana-toggle CTA → the seeded hint copy for the current mode appears in the rendered tooltip surface;
2. the CTA button carries NO `title` attribute (the native surface is gone);
3. after clicking the CTA (mode flips), the copy switches to the other hint key — the mode-aware contract survives the migration.

### Open questions — NONE. Copy exists (seeded), placement exists (the CTA itself), pattern exists (CardField precedent). "Quando previsto" self-resolves: the tooltip exists exactly when the CTA renders, i.e. on columns carrying the derived toggle. No guessing, no user decision pending.

---

## Pillar-4 slice — DOC RECEIPTS (2026-11-30, filled before any action)

| doc:line | what it says | how it applies |
|---|---|---|
| crm customers/list-config.ts:29 | `onboarding_at` — the INSTANT column: type datetime, order 7, `default_visible: true`, NO hand-authored toggle (derived since task 7) | the toggle/rendering surface under test — visible by default |
| crm customers/list-config.ts:33 | `onboarding_time_zone` — the ZONE column: type text, order 14, `default_visible: false` | a DISTINCT assertion: absent from the default table, present in the column selector — never conflate with the rendered _at column (user correction 2026-11-30) |
| fe src/lib/entity-list/format-datetime-iana-cell.ts:15-27 | mode browser → `formatListCellValue` (browser zone); mode record → `formatUiDateTimeInTimeZone(raw, lang, tz)` with the row's stored zone, fallback browser when tz empty | the zone-aware rendering contract the spec pins |
| fe format-datetime-iana-cell.ts:30-60 | `formatDatetimeCellDisplay` returns `{text, iana}` — the iana badge is non-null ONLY in record mode | the badge discriminates modes end-user-visibly: record mode = zone id badge, browser mode = none |
| fe TableCell.svelte:184-186 | `isDatetimeIanaRecordMode` — record mode per column key, default browser | flip behavior is per-column, user-driven via the CTA |
| user screenshot 2026-11-30 | cells render the converted time + zone pill (America/New_York, Asia/Tokyo, Europe/Rome) in record mode; yellow header = toggled | the behavior EXISTS and works — this slice is COVERAGE PINNING, not a bugfix: GREEN at first run confirms+pins, RED exposes a real regression |

### Design — two distinct column assertions, never conflated

1. **Instant column (`onboarding_at`)** — seed a customer via direct SQL with a known UTC
   instant + zone Z ≠ browserTz (chosen dynamically). Browser mode (default): cell renders
   the browser conversion, NO zone badge. Click the toggle CTA: cell text CHANGES to the
   record-zone conversion AND the zone id badge appears. The conversion delta + badge
   presence/absence are the end-user contract — format-agnostic (no string equality on
   localized dates, hour-level Intl comparison only).
2. **Zone column (`onboarding_time_zone`)** — absent from the default table render (no
   header cell for it), present as an available option inside the column selector
   (`data-testid="elt-column-selector"`).

---

## Task-11 TIC — ELT refresh after save (2026-11-30, filled before any action)

### DOC RECEIPTS (doc:line — verified this turn)

| doc:line | what it says | how it applies |
|---|---|---|
| fe entity-list-table.mdx:295 | `syncChannel` — BroadcastChannel name (receiver mode; child form pages post `refresh`) | the ALREADY-DESIGNED refresh the user demands — never invent a new one |
| fe useSyncChannel.svelte.ts:1-60 | sender mode posts 'refresh' via notifyParentRefresh; receiver mode fires onRefresh; same-tab delivery works across DISTINCT channel objects (sender instance excluded, per BroadcastChannel semantics) | the mechanism is viable same-tab (sheet case) AND cross-tab (popup case) |
| fe useEntityList.svelte.ts:790-797 | receiver: onRefresh → refreshRows() if bootstrapped — a refetch preserving sorting/page/filters state | exactly the user's requirement: refresh with state intact, already designed |
| fe EntityFormSurface.svelte:387/396 | after BOTH update and create saves: notifyParentRefresh() fires; sender channel `primebrick_${entity}_sync` (:648) | the poster exists at the single source of truth — the form surface itself |
| fe BuiltinEntityListPage.svelte:49 | wires syncChannel `primebrick_${entity}_sync` — matching name | receiver exists on builtin list pages |
| fe EntityRecordSheet.svelte:242-243 (comment) | "the surface already rebaselined, notified the parent list and cleared the draft slot" | the design INTENT documents the chain as working — the user reports it does not |
| fe EntityTablePage.svelte:228/239/259 | sheet open paths: row edit (entity.record+edit), create (mode:create), row detail | the in-sheet save is the same-tab case |

### The tension — mechanism exists on paper, user observes staleness

The chain exists end-to-end in code. Yet the user is adamant the list does not refresh.
Per debugging doctrine: REPRODUCE first, never fix blind. Candidate fault lines to test
empirically (in order): (a) receiver missing on some list wiring (syncChannel optional);
(b) timing — sender channel created in onMount vs save fired before mount (unlikely);
(c) BroadcastChannel not delivering same-tab in practice; (d) the refresh fires but the
user-observed surface is a DIFFERENT one (card view? another list consumer?). The RED spec
IS the reproduction: sheet edit-save-close → row must show new value without manual reload.

---

## Task-11 TIC CLOSED — root cause + ratified contract + implementation design (2026-11-30)

### ROOT CAUSE — file:line, definitive, census-backed

The refresh mechanism exists end-to-end and always did — EXCEPT one wire:

- SENDER: EntityFormSurface.svelte:387/396 fires notifyParentRefresh() after BOTH
  update and create saves; channel primebrick_${entity}_sync (:648, sender mode).
- RECEIVER WIRING RULE: useEntityList.svelte.ts:790-797 — the receiver exists ONLY
  if opts.syncChannel is passed; onRefresh → refreshRows() preserving sort/page/filters.
- THE GAP: src/routes/(app)/crm/customers/+page.svelte mounts EntityTablePage with
  basePath/storageKeyPrefix/error keys but NO syncChannel — the only page in the
  product missing it. CENSUS EVIDENCE: system/emailsender/providers, emailsender/templates,
  settings/clients, settings/organizations, settings/roles (×2), settings/users ALL wire
  syncChannel; the archetype path (page-resolver entity_list → BuiltinEntityListPage.svelte:49)
  always wires primebrick_${entity}_sync. The broadcast flew with no listener — save
  succeeded (toast, version bump v1→v2 proven in the failure screenshot) while the list
  rendered the pre-save value. THE USER'S BUG, reproduced live in the RED spec.
- BroadcastChannel semantics verified: same-tab delivery works across DISTINCT channel
  objects (the sender instance alone is excluded) — the design is viable same-tab
  (sheet-over-list) and cross-tab (popup nav) with zero mechanism changes.

### USER-RATIFIED CONTRACT (2026-11-30, verbatim pressure — never re-ask)

1. After a CREATE or DETAIL/UPDATE sheet save, the underlying ELT MUST refresh using
   the ALREADY-DESIGNED refresh — never workarounds, never new mechanisms — preserving
   sorting, page and filters (refreshRows() already does exactly this).
2. The save MUST ALSO CLOSE THE SHEET — universally, create and update alike. The user
   lands back on the list; the list IS the post-save surface. ("il save deve anche
   chiudere la sheet", confirmed "si si esatto, e deve refreshare la lista").
3. Spec authoring discipline: NEVER click without asserting presence/state first —
   assert visible+enabled/editable before every interaction, so failures land at the
   exact contract point with clean evidence.

### DOC FACTS READ (bird's-eye, as ordered)

- docs/ai/sheets.md — SheetHost single global host; commit-close semantics are a
  PER-PANEL documented choice, never accidental; dirty-close guard native-confirm funnel.
- dev-guide/components/entity-record-sheet.mdx — DOCUMENTS THE SUPERSEDED CONTRACT:
  update save "rebaselines and widgets return to readonly" (stay-open), create save
  "morphs into update mode on the created row". BOTH SUPERSEDED by the 2026-11-30
  ratification (universal close-on-save). DOC UPDATE OWED — report, never silent-edit.
- docs/ai/e2e-browser-session.md — 5s evidence slots; agent reads output in ≤30s windows;
  headed always; final-specs-only. VIOLATED this turn (multi-minute blocking reads) —
  owned, corrected.

### SPEC-AUTHORING FACTS (proven by failure evidence)

- entity-form-submit renders in the sheet FOOT — OUTSIDE the entity-record-sheet
  testid subtree: sheet-scoped locator resolves zero forever; page-level locator correct.
- First RED run: click hung 90s on the mis-scoped locator (never a product bug).
- Second RED run: submit landed, save succeeded, Escape did not close the sheet —
  moot under the new contract: the SAVE closes the sheet, no manual close in the flow.
- EntityRecordSheet.svelte:572 — the submit testid lives in the panel footer chrome.

### IMPLEMENTATION DESIGN (receipts above; execution next)

1. routes/(app)/crm/customers/+page.svelte — add syncChannel="primebrick_customer_sync"
   (entity API name singular — matches the sender). STATUS: EDIT LANDED, uncommitted.
2. EntityRecordSheet.svelte onsaved — universal closeSheet() after commit; the
   create→update morph logic becomes dead under the new contract and is removed with it;
   import closeSheet from sheet-manager. STATUS: first splice failed on anchor mismatch
   (exact current text must be re-read before editing — no blind sed chains).
3. Spec final form already written: assert-before-click discipline, save → sheet hidden,
   row shows renamed value. RED proven twice — implementation now flips it GREEN.
4. Verification: full GREEN run + regression (crm-onboarding-ianaof, sheet flows) +
   svelte-check; prova del 9 = the headed run itself.
5. Ledger + commit + push; doc discrepancy on entity-record-sheet.mdx REPORTED in the
   ledger and to the user (doc edit after approval per doctrine).

---

## NEXT-SESSION HANDOFF — task 9 write boundary (read this FIRST, you know nothing)

### Where you are
Task 8 (pilot UI) is CLOSED: create-mode atomic write proven end-to-end with DB truth,
freeze in edit mode, regressions green. Committed+pushed everywhere. Task 9 = the write
boundary: enforcement of pair atomicity + write-once freeze at the API layer, so direct
API writes cannot malform the pair. RED spec EXISTS and is committed:
`primebrick-fe-v3/src/e2e/crm-onboarding-write-boundary.spec.ts` — do NOT write another.

### Why (the ratified contract — never re-ask the user)
- The pair (onboarding_at + onboarding_time_zone) is ONE logical field: any write
  (create/update) carrying only ONE column is malformed → 4xx. Presence-based, stateless.
- `@WriteOnce` freeze is ABSOLUTE (no correction path): once set, ANY write touching a
  frozen column is rejected — same-value rewrite AND clear included.
- Rules must be DERIVED from class facts (`@IanaOf`/`@WriteOnce` meta) — never hand-authored.
- Pre-onboarding state null/null is legitimate: pairless create must keep passing (positive control).

### Current state of the world (probed 2026-11-29 — trust this, it is evidence)
- ATOMICITY ALREADY EXISTS as hand-authored zod `superRefine` drift in
  `primebrick-us-v3/crm/src/modules/customers/dto.ts` — create schema (~lines 70-89),
  update schema (~lines 94-127, semantics `hasAt !== hasTz` → error). It works but is
  entity-local hand-authored duplication. TASK: DELETE it, REPLACE with the derived rule.
  The RED spec is your refactor guard: it stays green only if the derived rule covers
  the deletion. Delete-before-derive = red.
- FREEZE DOES NOT EXIST anywhere: same-value rewrite of the frozen pair returns 200
  (the proven core RED). This is the genuinely missing enforcement.
- Nobody outside the entity write path writes onboarding_at — no automation conflicts.
- crm dto.ts ALSO hand-authors field-level zod for the pair (lines ~33-46, preprocess/
  coerce) — drift vs the permissive predicate-single-source pattern (see the `code` field
  comment in the same file). Align inside task 9.

### Where things live (the implementation terrain)
- Core predicate: `primebrick-v3-core/src/field-validation.ts:762` `checkEntityFields`
  (meta, entity, {partial}) — stateless. ATOMICITY goes here: read pairing from
  `col.datetime_iana_toggle?.record_iana_field` in meta columns; if exactly one of the
  pair keys is present in the payload → issue on the missing partner.
- Freeze needs the EXISTING ROW (write_once = writable until first set — immutable is NOT
  the same). Merged-record precedent: `jobTriggerShapeIssues` (same file) documents
  "on partial, fields not present are treated from the merged record the caller passes".
  Follow that pattern: extend the predicate layer so the write caller passes the merged
  (or existing) record; freeze issue when a write_once column is already non-null in the
  existing row and the write touches it (any value, same-value included).
- Write path callers that run the predicate: `primebrick-be-v3/src/http/entity-write.ts:97`
  and the US routers (crm service) — MAP the exact us wiring before editing (grep
  checkEntityFields in primebrick-us-v3). Enforcement must live where the row is fetched
  for the optimistic lock — that is where the existing record exists.
- Decorated entity (source of the class facts): `primebrick-us-v3/crm/src/domain/entities/customer_entity.ts:89-97`.
- Meta derivation already serves the facts: onboarding_at carries `datetime_iana_toggle`
  + `write_once`; zone carries `write_once` (dal-pg withColumnConstraints, tasks 3-4 done).
- bulk-update uses the same updateBody schema/predicate — it inherits enforcement for
  atomicity automatically; VERIFY the freeze also covers bulk paths or record the gap.

### The wrapper for the implementation turn (mandatory)
1. Receipts FIRST: re-read workflow.md + this plan + write doc:line receipts in the ledger.
2. RED already exists — re-run it to confirm still red on freeze:
   `cd primebrick-fe-v3 && npx playwright test crm-onboarding-write-boundary` (dev stack must be up).
3. Implement: core predicate rules (+ tests in core suite) → us wiring + DELETE the dto.ts
   superRefine + align field-level zod drift → be if the merged record must flow through it.
4. GREEN in-session: same command, 1 passed. Positive controls must stay green
   (pairless create, both create, untouched-pair update).
5. Prova del 9: HTTP-level — the spec IS the HTTP truth; confirm DB pair never moved.
6. Ledger + commit dependency order (core → us → be → fe if touched) with model trailer,
   push each. Update the task-table row 9 + ledger, close the open-debt entries you fixed.

### Pitfalls (failure modes already paid for — do not re-pay)
- Do NOT break the hand-authored refinement before the derived rule is wired — order matters.
- zod `z.coerce.date()` in dto produces Date objects; the predicate receives wire values —
  match the type each layer actually sees before writing comparisons.
- `version` travels in the update body (`?version=N` was WRONG — it is `entity.version` —
  verify in entity-write.ts before trusting either).
- The freeze comparison is on the EXISTING row state, not the payload: writing null to an
  unset column is a no-op, writing anything (even same value) to a set column is rejected.

### 2026-11-30 — tasks 12+13 TIC COMPLETE — direction CORRECTED by user: SHORT everywhere, input currently long (the bug), short makes room for the IANA badge

**USER CORRECTION (verbatim sense, 2026-11-30): "io voglio short ovunque — così si crea spazio per la badge".** My initial parse of task 12 was INVERTED: the user was REPORTING the current state (input uses LONG HUMAN — "16 maggio 2026 alle ore ..."), not prescribing it. Desired: SHORT ("16 mag 2026, ...") — which is exactly the shared-helper vocabulary — so the trigger has room for the IANA badge (task 13). All TIC evidence is consistent with this reading: every input path already renders long, and that IS the bug.

**Doc/code receipts (read before acting):**
- `primebrick-v3-ui/docs/dev-guide/components/date-wheel-picker.mdx` (full) — props contract, popover anatomy.
- `date-wheel-picker.svelte:31-32` — INLINE `new DateFormatter(uiLang(), { dateStyle:"long", timeStyle:"medium" })` for the trigger (:312) + `monthFormatter { month:"short" }` for wheel items (wheel items stay as-is — not in scope).
- `primebrick-v3-ui/src/lib/utils/format-date.ts:44-58` — `formatUiDate` (day 2-digit, month SHORT, year numeric); `:61-77` — `formatUiDateTime` (+ hour numeric, minute/second 2-digit, locale default hour cycle, NO hour12 override); `:80-118` — `formatUiDateTimeInTimeZone` same vocabulary in a given zone. THESE ARE THE CANONICAL SHORT HELPERS the user cited ("vedi table cell datetime formatter") — same package as the picker, direct import, no new abstraction.
- `formatUiDateTime` empirical: it-IT → "16 mag 2026, 16:30:00" — EXACTLY the user's desired shape.
- `FilterBar.svelte:50-51` — SECOND inline dateStyle:"long" duplicate — same violation; "short ovunque" means migrate it too.
- `combo-select.svelte:26,189,196-204,324-349` — NEW/created-value precedent: `Badge` from `../badge/badge.svelte` + `badgeClassesFromToken/colorCssFromToken` from `../../colors/badge.js`; created-value anatomy in the trigger's selected surface (:349 area) — the exact precedent for an inline badge next to trigger text.
- `FormFieldDispatcher.svelte:1383-1392` — picker mounted with `bind:timezone={pairTimezone.value}` — the trigger HAS the selected zone available as the `timezone` bindable prop already; the badge reads it, zero new wiring.
- ui docs inventory: no dedicated truncation doc in primebrick-v3-ui/docs/dev-guide (only numeric-input/sequence/state-hero/etc.); truncation vocabulary = tailwind `truncate`/`min-w-0` as already used in the trigger Button (`w-full justify-between` — the text span must truncate, badge never shrinks).
- Empirical Intl proof: it-IT long produces "16 maggio 2026 alle ore 16:30:00" = current (bug); short helper produces "16 mag 2026, 16:30:00" = desired.

**Design (derived, zero open questions):**
1. Trigger text: replace inline df with `formatUiDateTime`/`formatUiDate` (timeOnly: out of helper scope — time-only has no date format issue; keep existing inline time-only formatter).
2. IANA badge: when `includeTime` and a `timezone` is selected, render the zone id as a small badge on the right side of the trigger text (before the Calendar icon) — the user sees the zone WITHOUT opening the popover (today invisible — "non si vede ora altrimenti").
3. Truncation: text span truncates with ellipsis when too long; badge + icon never compress (flex-shrink-0); no CSS hacks — standard tailwind vocabulary.
4. FilterBar inline long formatter migrates to the shared helper in the same wave ("short ovunque").

**Next wrapper steps:** RED spec extension in-place in `crm-onboarding-ianaof.spec.ts` (trigger text is short-format end-user assertion + IANA badge visible in trigger) → implement → GREEN → prova del 9 → ledger+commit.

### 2026-11-30 — tasks 12+13 ✅ CLOSED — short shared-helper format + IANA badge in trigger

**Wrapper evidence:**
1. Receipts + design in the TIC entry above (written before acting).
2. RED proven on the real stack: new in-place test in `crm-onboarding-ianaof.spec.ts` failed exactly on the long month in the trigger ("the trigger must NOT render the long month" — Received: true). March seed (discriminative short-vs-long prefix in every shell locale); month names computed live in-page, never hardcoded.
3. Implementation — no workarounds: (a) `date-wheel-picker.svelte` — inline long `DateFormatter` DELETED, trigger + min-validation consume `formatUiDate`/`formatUiDateTime` shared helpers (timeOnly keeps a plain time formatter — no calendar involved); badge = design-system `Badge variant="outline"` with `data-testid="date-wheel-picker-iana-badge"`, rendered when `includeTime && timezone`; truncation anatomy: text span `min-w-0 flex-1 truncate`, badge+icon `shrink-0` — standard tailwind flex vocabulary, zero CSS hacks; (b) `FilterBar.svelte` applied-filter chips migrated to the same helpers ("short ovunque").
4. GREEN in session: the new test 8.5-8.9s; FULL FILE regression 4 passed 40.3s serial (create/freeze + tooltip + pillar-4 + tasks 12+13) — the wheel-picking flow survives the anatomy change.
5. Prova del 9: the assertions ARE the end-user surface — rendered trigger innerText carries the short month and NOT the long one; the zone id is a visible badge inside the CLOSED trigger (no popover opened) in the real browser on the real stack.
6. svelte-check 0 errors both repos (ui + fe). Commits in dependency order: ui first, then fe, then this ledger.

### 2026-11-30 — kebab testid debt ✅ CLOSED — the revert had rolled back the fix

**Root cause, archaeologically complete:** the fix EXISTED as `0488b2f` ("pass data-testid kebab-case to ComboSelect") but the user-ratified revert `b5ec7fb` restored the pre-inline file state — silently undoing it. ComboSelect declares the prop kebab-case (`combo-select.svelte:343` — `"data-testid": dataTestId` in the $props destructuring, rendered at :787); the picker passed camelCase `dataTestId`, which lands in restProps and never renders.

**Wrapper evidence:** (2) RED — in-place assertion in the pilot's first test (click Time tab, the combo's testid must be visible) failed exact-point: element not found even with the tab active; (3) fix: one line — `data-testid="date-wheel-picker-timezone"` kebab; (4) GREEN in-session 17.7s — full create/freeze flow intact; (5) the GREEN run IS the browser truth — the attribute lands in the real DOM; (6) ledger + commits. Cosmetic debt register: only `depends_on_hint` remains (owned by parent-plan task 4).
