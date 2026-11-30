# arch-reason — the `@reason` field-binding architecture (reasons attached to ANY field, first use case: soft-delete reason on deleted_at)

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
| <fill in> | | |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| | | | | |

> Continuation of `bugfix-customer-form-fields-and-bulk-rule.md` — the `@reason`
> concept was REGISTERED there (its :255-277, verbatim below) when
> `status_reason` was dropped as dead weight (task 7, ✅ 2026-11-30). The
> ratified scope note: "this is a multi-repo architecture feature of its own —
> it gets its own plan file when started". This IS that plan file. User-directed
> start 2026-11-30 — priority over the parent plan's residual dict/bulk tasks.

## Status: 🟠 WIP (TIC phase — machinery mapping not started) — Plan date: 2026-11-30

| # | Task (detail level — one row per task, not per topic) | Status | When | Notes |
|---|--------------------------------------------------------|--------|------|-------|
| 1 | TIC — map the `@IanaOf` machinery end-to-end as the closest precedent (core decorator → dal meta derivation → form widget → write-path enforcement → list rendering) | ⏳ not done | — | the architectural template this feature mirrors |
| 2 | TIC — the soft-delete flow TODAY: delete CTA → confirm dialog → write path that sets deleted_at; census every surface (list row action, sheet action, bulk) | ⏳ not done | — | first use case rides this flow |
| 3 | TIC — the dialog/confirm architecture: confirm-with-input shapes owned by the action-chrome family — verify reuse for the DIALOG MERGE | ⏳ not done | — | ratified design constraint |
| 4 | TIC — enumerator vocabulary machinery: how 2-level enumerators + badge-treated columns work today; how a branch-scoped L2 vocabulary binds | ⏳ not done | — | the L1/L2 graph needs it |
| 5 | TOC — open questions presented to user, ratified answers recorded | ⏳ not done | — | user decides, never guess |
| 6 | design final: `@reason` class binding shape, meta derivation contract, write-path enforcement, dialog merge anatomy | ⏳ not done | — | |
| 7 | RED spec — end-user contract: deleting a customer asks WHY inside the same confirm dialog; the reason lands on the row | ⏳ not done | — | final-specs-only doctrine |
| 8 | implementation + GREEN + prova del 9 + ledger + commits | ⏳ not done | — | |

<!-- Status values: ✅ done · ⏳ not done · ⏳ partial · 🚫 dropped.
     Update this table every session that touches the plan. -->

---

## Part A — the RATIFIED design (verbatim from the parent plan :255-277 — never re-ask)

- `@reason`-style class binding attachable to ANY column — auto-derives a
  `{source_field}_reason` TEXT column, badge-treated in meta, bound to a
  2-level enumerator graph.
- Graph semantics: L1 = the source field's own value partition (e.g. for
  `deleted_at`: NULL | DATE). A branch may have NO sub-reasons (then the
  reason writes NULL / is not asked) or an L2 enumerator vocabulary answering
  the branch question ("why are you deleting the customer?").
- REAL FIRST USE CASE — soft-delete reason on `deleted_at`: deleting a
  customer must ask the reason.
- DIALOG MERGE — user asked: avoid two dialogs for predictable vertical
  actions? **ANSWER: yes, merge** — any action whose write touches a
  @reason-bound field embeds the reason step INSIDE its own confirm dialog:
  one dialog, confirm copy + required reason combobox (L2 vocabulary of the
  branch the action leads into). The delete confirm becomes
  "sure? + why?" atomically. The dialog architecture already owns
  confirm-with-input shapes (action-chrome plan family) — verify reuse in TOC.
- SCOPE: multi-repo architecture feature — core (class binding), dal (meta
  derivation + DDL auto-derivation), us (crm first binding on deleted_at),
  fe (form/list rendering + dialog merge).

## Part B — TIC findings (fill as the mapping proceeds)

<empty — TIC not started>

## Part C — OPEN QUESTIONS for TOC (user decides, never guess)

<fill during TIC — candidate questions already visible:

1. Does the reason column follow the source field's write-once semantics
   (frozen once the branch is entered) or stay editable (correction of a
   misattributed reason)?
2. Bulk delete: the merge dialog asks ONE reason for the whole batch or is
   bulk excluded from @reason enforcement?
3. L1 partition is meta-derived from the source field type (nullable instant
   → NULL | DATE) or explicitly authored per binding?
4. Where does the reason render in the list/sheet: own hidden-by-default
   column (write-once badge-treated) or nested under the source field?

>

---

> **Lifecycle rules**: plans live here; only fully-done plans move to
> `COMPLETED/` (one-way archive — nothing inside is ever revisited).
> Drift (unresolved tasks/notes) MUST be re-homed to an open plan before
> archiving. See `PLAN-CONVENTIONS.md` — it is the normative doc.
