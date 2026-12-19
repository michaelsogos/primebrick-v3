# Ops — temp L1 conservative cleanup

# ⚠️ TURN PROTOCOL — READ THIS BLOCK EVERY TURN. IT IS THE WORKFLOW.

Every turn, in this order, NO EXCEPTIONS:
1. Read this whole plan — this block IS the operative workflow.
2. Fill in DOC RECEIPTS below before any action (cite doc:line).
3. State of the world = VERIFICATION LEDGER, never your memory.
4. Execute only the declared scope. Anomaly → STOP → report, max 2 retries.
5. Output waits ≤30s. Beyond that = anomaly, not "still running".
6. TIC verifies everything verifiable BEFORE execution — probes, tests,
   web research, simulations, live-stack queries are MANDATORY in TIC
   whenever a question is open. Writing "verify in TOC" is a protocol
   violation. TOC transcribes the plan: zero analysis — an open question
   in TOC means the plan is defective, stop and return to TIC. Every TOC
   ends with the definitive E2E test on the real stack.
7. Before closing: write verdict + ledger + next step into the plan.
8. Prova del 9: every state claim carries `file:line` — if you cannot
   cite it, you did not verify it, it is an assumption.

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| `primebrick-fe-v3/docs/ai/workflow.md:186-200` | governed work runs under an open plan; the plan is the ledger and must be updated | this cleanup executes only the rows below and records evidence here |
| `primebrick-fe-v3/docs/ai/workflow.md:139-150` | TOC is transcription; it ends with the definitive spec GREEN plus end-user proof on the real stack | the persistent verification artifact is written and run RED before deletion, then GREEN after deletion |
| `primebrick-fe-v3/docs/ai/dev-server.md:21-28` | dev-stack state lives in `temp/dev/<service>.json`; logs live in `D:\git\primebrick\temp\logs` | both paths are explicit preservation invariants, never deletion targets |
| `primebrick-fe-v3/docs/ai/e2e-browser-session.md:45-48` | `pw-edge-profile` is a Playwright-owned Edge profile that persists Cache API so downloaded AI models survive across runs | `Default\Service Worker` is excluded; only regenerable browser caches are targets |
| `primebrick-workspace/ai-plans/lighthouse-a11y-vpat-plan.md:34-43` | `temp/lighthouse` was empirical scratch; the final lighthouse architecture uses committed specs and the shared Edge session | `temp/lighthouse/profile` is a removable scratch browser profile; small scratch reports/scripts outside `profile/` stay untouched |
| `primebrick-workspace/ai-plans/PLAN-CONVENTIONS.md:104-113` | update the task table and commit plan changes | the final turn ledger records evidence and the workspace commit hash |
| `primebrick-fe-v3/docs/ai/temp-files.md:22-29` | temp files belong under `D:\git\primebrick\temp` and temporary cleanup must be verified empirically | deletion is limited to explicitly enumerated temp paths and verified by the persistent artifact |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-10 15:21 CET | hardlink-aware Node scan of both temp trees | ✅ baseline | L1 targets total **2168.54 MiB allocated**; breakdown in Part A | write spec artifact |
| 2026-12-10 15:21 CET | Win32_Process command-line scan limited to `msedge.exe`, `node.exe`, `bun.exe`, `chrome.exe` | ✅ precondition | `NO ACTIVE TARGET PROCESS` for `pw-edge-profile`, `temp\lighthouse\profile`, `temp\mt-probe` | re-check immediately before deletion |
| 2026-12-10 15:21 CET | HTTP probes | ✅ baseline | FE `http://localhost:5173` → 200; BE `:3001/api/v1/health` → 200; job-handler `:3006` and CRM `:3007` health → 401 (reachable, auth wall) | repeat after cleanup |
| 2026-12-10 15:28 CET | `Get-PSDrive D` sampled 4× over 30s | ⚠️ measurement confound | free bytes decreased ~110 MB in 30s from unrelated system activity; exact deleted bytes are primary proof, drive-free delta only directional | use exact allocation accounting in spec/proof |
| 2026-12-10 15:32 CET | `node ai-plans/artifacts/temp-cleanup-l1-verify.mjs` | ✅ expected RED | `TEMP_CLEANUP_L1_RED_OR_FAILED`; exit 1; 13/13 targets present, 2168.54 MiB | execute closed-set deletion |
| 2026-12-10 15:33 CET | Win32_Process target scan + `Get-PSDrive D` | ✅ precondition | `NO ACTIVE TARGET PROCESS`; `FreeBytesBefore=77610917888` | delete closed set |
| 2026-12-10 15:33 CET | Node `fs.rmSync` closed-set deletion | ✅ done | 13/13 targets deleted; exact allocated bytes removed **2,273,876,992** = **2168.54 MiB**; elapsed 2979 ms | run GREEN spec |
| 2026-12-10 15:34 CET | `node ai-plans/artifacts/temp-cleanup-l1-verify.mjs` | ✅ GREEN | `TEMP_CLEANUP_L1_GREEN`; exit 0; all targets absent; all 7 preservation invariants present; AI cache >2.5 GiB; FE 200, BE 200, job-handler 401, CRM 401 | measure end-user disk outcome |
| 2026-12-10 15:34 CET | preservation probe | ✅ GREEN | `Service Worker` allocated bytes **3,758,957,056** = **3584.82 MiB**; `mt-probe/probe.mjs`, `lighthouse/auth-audit.mts`, `temp/dev`, `temp/logs` all exist | measure end-user disk outcome |
| 2026-12-10 15:34 CET | `Get-PSDrive D` before/after | ✅ end-user proof | `FreeBytesAfter=79885914112`; delta **+2,274,996,224 bytes** = **+2169.61 MiB** = **+2.119 GiB**; exact target bytes 2168.54 MiB, residual measurement noise only +1.07 MiB | update ledger and commit |
| 2026-12-10 15:37 CET | git commit + push | ✅ pushed | evidence commit `6e1fa4a` (`plan(ops): temp L1 cleanup evidence and verification artifact`) pushed to `origin/feature/nav-virtual-groups-red-specs`; unrelated `pnpm-workspace.yaml` left uncommitted | close task table |

## Status: 🟢 DONE — Plan date: 2026-12-10 14:38 UTC / 15:38 CET

| # | Task (detail level — one row per task, not per topic) | Status | When | Notes |
|---|--------------------------------------------------------|--------|------|-------|
| 1 | Inventory temp usage, hardlink behavior, active references and preservation invariants | ✅ done | 2026-12-10 | empirical baseline: L1 targets 2168.54 MiB; no active target process; docs cited above |
| 2 | Write persistent verification artifact `ai-plans/artifacts/temp-cleanup-l1-verify.mjs` and run it RED before deletion | ✅ done | 2026-12-10 | RED verified in-session: exit 1, 13/13 targets present, 2168.54 MiB |
| 3 | Delete only L1 conservative targets: `lighthouse/profile`, `mt-probe/node_modules`, enumerated regenerable Edge caches | ✅ done | 2026-12-10 | 13/13 targets deleted; exact allocated bytes removed 2168.54 MiB; preservation invariants intact |
| 4 | Run verification artifact GREEN and prove real outcome: exact bytes removed + live stack HTTP responses + preserved AI cache | ✅ done | 2026-12-10 | GREEN exit 0; free space +2.119 GiB; FE 200, BE 200, job-handler/CRM auth-wall 401; Service Worker 3584.82 MiB preserved |
| 5 | Update this ledger/task table, commit only this plan + verification artifact, push workspace branch | ✅ done | 2026-12-10 | evidence commit `6e1fa4a` pushed; closure ledger update committed/pushed next; unrelated `pnpm-workspace.yaml` left uncommitted |

---

## Part A — Exact execution scope

### Deletion targets (explicit closed set)

- `D:\git\primebrick\temp\lighthouse\profile` — measured 771.68 MiB allocated.
- `D:\git\primebrick\temp\mt-probe\node_modules` — measured 584.44 MiB allocated. The small probe `.mjs` files stay.
- Regenerable Edge caches under `D:\git\primebrick\temp\pw-edge-profile`:
  - `Default\Cache` — 430.97 MiB
  - `Default\Code Cache` — 295.44 MiB
  - `Crashpad` — 29.12 MiB
  - `BrowserMetrics` — 28.00 MiB
  - `Snapshots` — 6.01 MiB
  - `GrShaderCache` — 11.16 MiB
  - `ShaderCache` — 0.54 MiB
  - `GPUPersistentCache` — 3.33 MiB
  - `Default\GPUCache` — 1.57 MiB
  - `Default\DawnWebGPUCache` — 5.76 MiB
  - `Default\DawnGraphiteCache` — 0.54 MiB

Measured total target allocation: **2168.54 MiB** (~2.12 GiB).

### Explicit preservation invariants

These must still exist after cleanup:

- `D:\git\primebrick\temp\pw-edge-profile\Default\Service Worker` with allocated size > 2.5 GiB — the AI model Cache API layer.
- `D:\git\primebrick\temp\pw-edge-profile\Default\Service Worker\CacheStorage` — the persisted transformers cache location.
- `D:\git\primebrick\temp\pw-edge-profile\Default\Session Storage` — E2E session storage.
- `D:\git\primebrick\temp\dev` and `D:\git\primebrick\temp\logs` — live dev-stack state/logs.
- `D:\git\primebrick\temp\mt-probe\probe.mjs` — conservative retention of probe source.
- `D:\git\primebrick\temp\lighthouse\auth-audit.mts` — conservative retention of small scratch audit scripts/reports outside `profile/`.

### Measurement caveat

`D:` free space was actively shrinking during baseline measurement because of unrelated processes. Therefore the end-user proof uses two lenses:

1. **Primary objective proof:** exact allocated bytes of the closed target set before deletion and their absence afterward.
2. **Secondary directional proof:** `Get-PSDrive D` free bytes immediately before/after deletion. This delta may understate the cleanup because unrelated writes continue during deletion.

No `node_modules` pnpm-hardlink cleanup, no lucide cleanup, no `deploy-out`, no whole `pw-edge-profile`, no `Service Worker` deletion are in scope.

---

## Final verdict

L1 closed successfully on 2026-12-10: **2168.54 MiB allocated target bytes deleted**, measured end-user free-space increase **+2.119 GiB** on `D:`. The persistent verification artifact is GREEN in-session; the live dev stack still answers as before; the transformers Service Worker cache remains preserved at **3584.82 MiB**. No residual L1 work remains. Future optional cleanup decisions (AI model cache, lucide scratch clones, pnpm store pruning, `deploy-out`) are explicitly out of scope and require separate user approval.
