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
| 2026-12-04 11:05 UTC | fresh TOC gate + first RED execution | ✅ valid RED evidence | docs re-read; canonical nav specs compared; hydration race fixed inside the final spec. Headed run fails at `nav-virtual-groups-cascade.spec.ts:48` because current root ordering ends with `CRM`, not `System` — a true target-behavior failure. Tests 2–3 did not run after the first serial failure | commit RED spec; remaining spec coverage stays open |

> Child of `feature-nav-virtual-groups-redesign.md`. The parent is the sole semantic authority. Do not re-decide architecture here.

## Status: 🟠 WIP — Plan date: 2026-12-04 10:47 UTC / 11:47 local

| # | Task | Status | When | Notes |
|---|---|--------|------|-------|
| 1 | Fresh TOC gate: re-read workflow, E2E/auth/testid docs, parent plan sections A+B+C, and audit every touched repo | ✅ done | 2026-12-04 | docs re-read; FE audit clean with existing open branch |
| 2 | Write final persistent FE E2E `src/e2e/nav-virtual-groups-cascade.spec.ts` encoding parent Part C rows 1–5 | ⏳ partial | 2026-12-04 | initial CRM/enum/System cascade coverage written; first valid RED signature captured; favorites/breadcrumb/sidebar coverage still missing |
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
