# Feature nav virtual groups — child 01: definitive RED specs

# ⚠️ TURN PROTOCOL — READ THIS BLOCK EVERY TURN. IT IS THE WORKFLOW.

Every turn, in this order, NO EXCEPTIONS:
1. Read this whole plan and the parent plan sections named below.
2. Fill DOC RECEIPTS before acting.
3. State of the world = VERIFICATION LEDGER, never memory.
4. Execute only declared scope. Anomaly/drift → STOP → ask user.
5. Before closing: update ledger/status, commit + push.

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| `primebrick-fe-v3/docs/ai/workflow.md:9-15` | workflow re-read every turn | mandatory gate |
| `primebrick-fe-v3/docs/ai/workflow.md:84-107` | TIC empirical; final persistent specs only | this child writes only final RED specs |
| `primebrick-fe-v3/docs/ai/e2e-browser-session.md:12-38` | headed browser, final specs only | governs the E2E spec |
| `primebrick-fe-v3/docs/ai/e2e-testid-convention.md:23-58` | semantic testids, no text/CSS locators | governs locators |

## VERIFICATION LEDGER
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-04 10:47 UTC | plan split | ✅ encoded | parent plan is canonical; this child owns RED specs only | write no implementation here |

> Child of `feature-nav-virtual-groups-redesign.md`. The parent is the sole semantic authority. Do not re-decide architecture here.

## Status: ⚪ TODO — Plan date: 2026-12-04 10:47 UTC / 11:47 local

| # | Task | Status | When | Notes |
|---|---|--------|------|-------|
| 1 | Fresh TOC gate: re-read workflow, E2E/auth/testid docs, parent plan sections A+B+C, and audit every touched repo | ⏳ not done | — | first executable action after PROCEED |
| 2 | Write final persistent FE E2E `src/e2e/nav-virtual-groups-cascade.spec.ts` encoding parent Part C rows 1–5 | ⏳ not done | — | must fail for missing virtual-group behavior |
| 3 | Update final persistent `nav-popover-creates.spec.ts` and `nav-leaf-ordering.spec.ts` expectations per parent Part C rows 6–7 | ⏳ not done | — | no temporary probes |
| 4 | Write/update SDK/DAL/BE/US validator and derivation specs per parent Part C rows 8–9 | ⏳ not done | — | contract-level RED |
| 5 | Run focused RED specs and record exact failure signatures in this ledger | ⏳ not done | — | failure must be for the right reason |
| 6 | Update parent ledger/task propagation, commit + push | ⏳ not done | — | turn ends stopped for user review |

## Scope boundary

This child writes tests only. It MUST NOT implement production code. If writing a spec exposes missing testids or ambiguity in parent Part C, STOP and ask before inventing locators or semantics.

Required parent reading before work:
- Part A §§A1–A11 (semantic model);
- Part B §§B1–B6 (contract/design);
- Part C rows 1–9 (exact RED expectations);
- Part D (end-user acceptance).
