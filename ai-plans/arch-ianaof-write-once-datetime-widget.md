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
| 7 | list autowiring: the toggle column derives FROM the class binding; authored `datetime_iana_toggle` becomes compile error | ⏳ partial | 2026-11-29 | migration done (census zero, probe GREEN); commit pending pilot GREEN |
| 8 | pilot: crm onboarding pair end-to-end + GREEN + prova del 9 | ⏳ not done | — | |
| 9 | write-path enforcement: repository `update`/`updateMany` reject changes to frozen write-once columns (atomic, CTE-level) | ⏳ not done | — | hardening follow-up — UI freeze is task 6; direct-API bypass needs the write boundary; deferred because the update CTE machinery (optimistic lock + unique-conflict raise + zero-row disambiguation) deserves a focused slice |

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
