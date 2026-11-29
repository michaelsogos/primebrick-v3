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
| fe-v3/docs/dev-guide/entity-metadata.mdx:209-213 | `datetime_iana_toggle` is TODAY a meta-authored type payload `{record_iana_field}` — the contract the class binding must REPLACE with autowiring | the migration target: authored → derived |
| dal-v3/src/meta/column-constraints.ts:584-605 | `@SequenceField` precedent: the class owns the binding; hand-authoring the derived fact in meta is a compile error | `@IanaOf` follows exactly this pipeline: decorator → constraint derivation → served meta |
| core/src/entity-meta.ts:583-592 | `immutable` lifecycle exists: editable on create, frozen on update | write-once is a DIFFERENT lifecycle (settable while empty, frozen once set) — must compose, not collide |
| crm customer_entity.ts:80-90 | `onboarding_at` (instant) + `onboarding_time_zone` already documented as a pair in class comments — the first consumer | binding target for the pilot implementation |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-11-28 | TIC investigation | machinery mapped | receipts above + body below | TOC: resolve open questions, then task 1 RED |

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
| 3 | `@IanaOf` decorator + `withColumnConstraints` derivation (dal-pg) | ⏳ not done | — | SequenceField pipeline |
| 4 | write-once lifecycle in core meta + enforcement | ⏳ not done | — | compose vs `immutable` |
| 5 | wheel-picker IANA capability (ui) — the picker returns the zone of the picked instant | ⏳ not done | — | design ratified: "must be able to RETURN the IANA" |
| 6 | form coordination: one widget writes BOTH columns; never a separate IANA combo (fe) | ⏳ not done | — | |
| 7 | list autowiring: the toggle column derives FROM the class binding; authored `datetime_iana_toggle` becomes compile error | ⏳ not done | — | migration of list-config.ts:29 |
| 8 | pilot: crm onboarding pair end-to-end + GREEN + prova del 9 | ⏳ not done | — | |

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
