# Feature nav virtual groups — child 02: core/sdk/dal contract wave

# ⚠️ TURN PROTOCOL — READ THIS BLOCK EVERY TURN. IT IS THE WORKFLOW.

Every turn: read this plan and named parent sections; fill receipts; execute only scope; anomaly/drift → STOP → ask; update ledger/status; commit + push.

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| `primebrick-fe-v3/docs/ai/workflow.md:17-46` | docs before code in every touched repo | mandatory fresh TOC gate |
| `primebrick-v3-core/AGENTS.md:39-47` | core is env-neutral root; dal/sdk are sibling branches | prevents dependency-tree violations |
| `primebrick-v3-sdk/docs/dev-guide/cache-layer.mdx:343-346` | SDK has zero DAL dependency | seam must stay zero-dependency |
| `primebrick-dal-v3/src/builtin/builtin-register.ts:5-14` | SDK/DAL cross only through documented globalThis seam | sequence contribution migration boundary |

## VERIFICATION LEDGER
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-04 10:47 UTC | plan split | ✅ encoded | child owns core/sdk/dal implementation after child 01 RED specs | wait for child 01 completion |

> Child of `feature-nav-virtual-groups-redesign.md`. Parent remains sole semantic authority.

## Status: ⚪ TODO — Plan date: 2026-12-04 10:47 UTC / 11:47 local

| # | Task | Status | When | Notes |
|---|---|--------|------|-------|
| 1 | Entry gate: child 01 RED specs exist, fail for right reasons, and parent ledger is propagated | ⏳ not done | — | do not start otherwise |
| 2 | Implement core contract exactly per parent B1: recursive nav nodes/groups, remove sibling wire shape, placement metadata, structural constants, core-owned `ModuleNavContribution` | ⏳ not done | — | `primebrick-v3-core` |
| 3 | Implement SDK validation/derivation/merge exactly per parent B2–B3 | ⏳ not done | — | `primebrick-v3-sdk` |
| 4 | Implement DAL sequence builtin contribution exactly per parent B3 “DAL boundary” | ⏳ not done | — | `primebrick-dal-v3`; no DAL↔SDK dependency |
| 5 | Run focused contract/unit specs + typecheck/build per repo | ⏳ not done | — | GREEN only against child 01 specs |
| 6 | Update parent ledger/tasks, commit + push each touched repo | ⏳ not done | — | stop for user review |

## Scope boundary

No BE/US/FE production implementation here. Any need to reinterpret parent semantics is a STOP, not a local design decision.
