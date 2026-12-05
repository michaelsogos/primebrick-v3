# Bugfix — confirm dialogs (delete/restore) lost open/close animations; export dialogs fine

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

## DOC RECEIPTS
| doc:line | what it says | how it applies this turn |
|---|---|---|
| fe src/lib/entity-list/EntityOpConfirmHost.svelte header | "the ONE confirm channel for runEntityOp — mounted once in (app)/+layout" | the host owns confirm rendering — the mounting pattern here is the fix site |
| fe src/lib/entity-list/EntityOpConfirmHost.svelte `{#if req}` + `open={true}` | dialogs are conditionally INSTANTIATED and born-open | closing impossible by construction: settleEntityOpConfirm nulls req → component destroyed same-frame, exit animation can never play; enter janky because mount+open coincide |
| fe src/lib/components/entity-list-table/components/EntityListTableDialogs.svelte:99 | export/html/duplicate dialogs ALWAYS mounted, `open` reactive | the reference architecture — explains the user's "drift" mystery: same BorderedDialog primitive, different host pattern |
| ui src/lib/components/dialog-bordered.svelte | ONE BorderedDialog primitive, tone branches static per instance | confirmed: no drift inside the component itself — user question answered |
| git history: `{#if req}` born in 144edba0 (2026-11-20) with the host | pattern present since the confirm-gate architecture exists | not a recent regression in host code — broken-by-design since birth; user-perceived regression plausibly amplified by recent overlay portaling/geometry work (5ce5719, ea66453) |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-05 | TIC investigation | ROOT CAUSE | confirm host instantiates `{#if req}`/`open={true}` — destroyed synchronously on settle; export host always-mounted | spec RED |

## Status: 🟢 DONE (reconciled 2026-12-05)

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | spec RED — exit-animation presence contract | ✅ done | 2026-12-05 | RED samples=0 pre-fix; GREEN post |
| 2 | implementation — confirmOpen visual flag + onOpenChangeComplete teardown + threading through 4 dialogs | ✅ done | 2026-12-05 | fe+ui |
| 3 | GREEN + regression gate 8/8 + ledger + commit/finish | ✅ done | 2026-12-05 | |

## Root cause (TIC — evidence above)

The user's drift question answered: the Dialog component IS one — but TWO host
architectures exist. Export/duplicate: always-mounted, reactive `open` → bits-ui
Presence plays enter/exit. Delete/restore confirms: conditionally instantiated
`{#if req}` with `open={true}` hardwired → born-open (janky enter) and destroyed
the same frame the user settles (req nulls) → exit animation IMPOSSIBLE by
construction. Regression perception: pattern existed since 2026-11-20, recent
overlay/geometry work plausibly changed what the eye catches.

## Fix design (canonical bits-ui pattern)

- host owns local reactive `open` — req arrives → mount closed, open=true next
  tick (clean enter); settle → resolve promise immediately (op timing
  unchanged) but req CLEARED only on `onOpenChangeComplete(false)` — the exit
  animation plays fully first
- busy flow: verify in use-entity-op.svelte.ts whether dialog must stay open
  during in-flight op (isDeleting/isRestoring props exist) — close timing
  follows op completion, not the click
- spec: behavioral presence assertion — post-settle the content survives the
  exit window then disappears; never assert CSS/mechanism
| 2026-12-05 | playwright dialog-confirm-animation | RED pre-fix PERFETTO: samples=0 — "dialog vanished within ~0ms of cancel" | same-frame destruction provata empiricamente: exit animation impossibile | implementazione |
| 2026-12-05 | mid-fix anomaly owned | script edit silent-fail | handler function non inserita (anchor mismatch) → ReferenceError opening rotta — intercettata da spec fallita a linea 83 + vite log; fix esplicito | GREEN |
| 2026-12-05 | playwright dialog-confirm-animation | GREEN 1 passed (13.0s) | dialog sopravvive la finestra exit poi esce pulito | regression |
| 2026-12-05 | playwright entity-op-confirm-gate | GREEN 8 passed (56.4s) | cancel zero-requests, confirm exactly-one, bulk/restore intatti — state machine change senza regressioni | ledger+commit |


> **Reconciliation 2026-12-05 (empirical, plan-hygiene sweep)**: closed+finished 2026-12-05: confirmOpen separation + onOpenChangeComplete teardown; spec RED samples=0 pre-fix, GREEN post; regression gate 8/8. ARCHIVED.
