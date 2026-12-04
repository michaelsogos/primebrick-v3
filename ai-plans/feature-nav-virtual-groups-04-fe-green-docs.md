# Feature nav virtual groups — child 04: FE implementation, GREEN proof, docs

# ⚠️ TURN PROTOCOL — READ THIS BLOCK EVERY TURN. IT IS THE WORKFLOW.

Every turn: read this plan and named parent sections; fill receipts; execute only scope; anomaly/drift → STOP → ask; update ledger/status; commit + push.

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| `primebrick-fe-v3/docs/ai/workflow.md:17-46` | docs before code | mandatory fresh TOC gate |
| `primebrick-fe-v3/docs/ai/e2e-browser-session.md:12-38` | headed final specs only | GREEN E2E/prova del 9 |
| `primebrick-fe-v3/docs/ai/commit-verification.md:18` | typecheck alone is never verified | browser/HTTP/DB proof required |
| `primebrick-fe-v3/docs/dev-guide/app-shell.mdx:151-159` | old shell anatomy doc | required rewrite target after behavior lands |

## VERIFICATION LEDGER
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-04 10:47 UTC | plan split | ✅ encoded | child owns FE implementation, end-user GREEN and docs reconciliation | wait for child 03 |

> Child of `feature-nav-virtual-groups-redesign.md`. Parent remains sole semantic authority.

## Status: ⚪ TODO — Plan date: 2026-12-04 10:47 UTC / 11:47 local

| # | Task | Status | When | Notes |
|---|---|--------|------|-------|
| 1 | Entry gate: child 03 BE/US wave GREEN and committed/pushed | ⏳ not done | — | do not start otherwise |
| 2 | Implement FE root projection/cascade/favorites/breadcrumb/sidebar/current-location marker exactly per parent B5 and A7–A11 | ⏳ not done | — | `primebrick-fe-v3` |
| 3 | Update compatibility consumers listed in parent B5 “Compatibility consumers” | ⏳ not done | — | leaf-only recursive traversal everywhere |
| 4 | Run child 01 FE E2E specs GREEN headed on the real stack | ⏳ not done | — | no headless carve-out |
| 5 | Execute parent Part D prova del 9: browser + HTTP + DB evidence | ⏳ not done | — | end-user result, not mechanism |
| 6 | Rewrite affected dev-guide docs and reconcile parent/child ledgers; commit + push | ⏳ not done | — | only then parent can approach completion |

## Scope boundary

No changes to core/sdk/dal/be/us contracts here unless an anomaly is first stopped, explained, and the parent plan is updated with user approval.
