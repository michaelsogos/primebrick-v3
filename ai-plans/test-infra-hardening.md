# Test-infra hardening — rulesets test alignment + globalSetup cold-start probe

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
| fe/docs/gitflow.md "GitHub rulesets are active on all 7 repos" + "rulesets reject them as violations" | server-side rulesets are part of the documented enforcement architecture | the third ruleset governed-work-branch-names is documented intentional design — the TEST is stale, not the tool |
| sdk commit bc47276 2026-12-04 "feat(gitflow): enforce canonical branch prefixes" | the work-branch-names ruleset was added deliberately yesterday | test expectations must encode the three-ruleset contract incl. creation-blocking semantics |
| fe/src/e2e/global.setup.ts assertReachable | single 5s fetch, no retry — first run after cold vite restart flakes in the transform window (3 occurrences today) | retry budget belongs in the probe; end-user result: first e2e run after cold restart passes unassisted |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-05 | vitest github-rulesets | RED documented | 2 failed: expects 2 rulesets got 3; find-by-target grabs wrong branch ruleset | align expectations + add third-ruleset contract coverage |
| 2026-12-05 | fe e2e first-run post-restart | RED documented empirically today ×3 | assertReachable timeout in cold-transform window; retry passes | spec the retry budget |

## Status: 🟠 WIP — Plan date: 2026-12-05 01:45 UTC

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | rulesets test alignment — three-ruleset contract + creation-blocking coverage | ⏳ not done | — | sdk branch feature/rulesets-test-alignment |
| 2 | globalSetup probe retry budget — cold-restart first-run green unassisted | ⏳ not done | — | fe branch feature/e2e-cold-start-probe |

---

## Slice 1 — rulesets test alignment (sdk)

End-user result: the test suite encodes the REAL documented contract — 3 rulesets
(tag immutability, base-branch protection, work-branch vocabulary creation-block),
so a future regression of any of the three is caught by name.

Design facts (tools/github-rulesets.ts):
- governed-work-branch-names: target branch, ~ALL minus canonical excludes
  (main, develop, feature/*, release/*, hotfix/*), rule `creation` only,
  zero bypass actors — inverted-target design blocks non-canonical creation
- governed-base-branches: main+develop, non_fast_forward + deletion
- governed-release-tags: total immutability

Fix: expectations 2→3 rulesets; find base-branches BY NAME (find-by-target
is ambiguous with two branch rulesets); new test encoding the vocabulary
ruleset contract. Prova del 9: live GitHub state read-only comparison
or negative push probe.

## Slice 2 — globalSetup probe retry (fe)

End-user result: `pnpm test:e2e` first run after a cold vite restart passes
without manual retry — the probe tolerates the cold-transform window.

Design: assertReachable gains a retry budget (~30s total, 1s interval) —
still fails fast with the documented dev-server error when the stack is
genuinely down (budget expiry, same message). Spec (vitest unit): server
fixture that 500s/delays for N seconds then heals → probe succeeds; dead
server → probe throws the documented error within bounded time. Prova del 9:
cold vite restart (cache intact — the real restart case), immediate e2e run.
