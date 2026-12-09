# Bugfix — US Docker deploy contract

# ⚠️ TURN PROTOCOL — READ THIS BLOCK EVERY TURN. IT IS THE WORKFLOW.

Every turn, in this order, NO EXCEPTIONS:
1. Read this whole plan — this block IS the operative workflow.
2. Fill in DOC RECEIPTS below before any action (cite doc:line).
3. State of the world = VERIFICATION LEDGER, never your memory.
4. Execute only the declared scope. Anomaly → STOP → report, max 2 retries.
5. Output waits ≤30s. Beyond that = anomaly, not "still running".
6. Before closing: write verdict + ledger + next step into the plan.
7. Prova del 9: every state claim carries `file:line` — if you cannot cite it, you did not verify it, it is an assumption.

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| primebrick-us-v3/docs/ai/workflow.md:127-140 | tests are deliverables; persistent final specs only | deploy contract gets a persistent spec before implementation |
| primebrick-us-v3/docs/ai/workflow.md:170-206 | empirical or nothing; anomalies STOP; plan ledger mandatory | the `.dockerignore`/CI contradiction is fixed only after empirical proof |
| primebrick-us-v3/docs/ai/commit-verification.md:6-33 | every change turn commits after relevant runtime verification; plan first | commits path-scoped after spec GREEN + Docker proof |
| primebrick-us-v3/docs/gitflow.md:5-10,33-63 | commit⇒push; audit first; one open work branch | current sole open branch is reused; foreign dirty files excluded |
| primebrick-us-v3/docs/ai/enforcement-over-verification.md:1-27 | enforce at construction time; tests are second net | deploy script removes the poisonous ignore file when constructing context |
| primebrick-us-v3/AGENTS.md:101-115 | Docker image is built over a self-contained `pnpm deploy` artifact | preserves the ratified vendored-artifact architecture |
| primebrick-us-v3/.github/workflows/check-standards.yml:78-124 | CI reconstructs sibling pnpm workspace for workspace deps | docker CI follows the same empirical workspace-reconstruction pattern |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-09 | gitflow audit | ✅ sole open branch `feature/nav-virtual-groups-red-specs`; foreign dirty job-handler files present and excluded | session shell output | write RED spec |
| 2026-12-09 | docker build ai | ❌ anomaly reproduced: legacy `.dockerignore` in deploy context excludes `node_modules`/`dist` | `DOCKER_BUILD_STATUS=1` previous turn | fix construction contract |
| 2026-12-09 | workflow inspection | ❌ `build-docker.yml` still uses `context: ./emailsender`, predating `pnpm deploy` contract | workflow lines 42-51 | rewrite CI to produce/use deploy artifact |
| 2026-12-09 | persistent spec RED→GREEN | ✅ `scripts/deploy-contract.test.mjs` sharpened through three real failures: missing dist/copy enforcement, release-invariant cwd, absolute symlink normalization; final 3/3 GREEN | node --test output | real deploy proof |
| 2026-12-09 | deploy artifact reconstruction | ✅ empirical root causes fixed at construction: `pnpm deploy` npm-pack semantics omitted gitignored `dist` while copying source/test files; legacy `.dockerignore` poisoned payload; 1032 absolute pnpm symlinks were normalized to artifact-relative links; service self-link now targets artifact root | `DEPLOY_STATUS=0`, deploy log | docker build |
| 2026-12-09 | real docker build | ✅ `DOCKER_BUILD_STATUS=0` for `primebrick-us-ai-contract-proof:local` | build output | image probe |
| 2026-12-09 | real image probe | ✅ payload present: node_modules/dist/db-meta/scripts/docs/notices/manifest/SPDX/GPL+LGPL texts; forbidden absent: src/test/.env/.devin/.dockerignore; `@primebrick/sdk`, `@primebrick/dal-pg`, `zod` real imports OK inside container | docker run probe, `PROBE_STATUS=0` | ledger + commit |

## Status: ✅ DONE — Plan date: 2026-12-09 UTC

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | Persistent RED spec for deploy-context contract + CI contract | ✅ done | us `85d9f77` | end-user outcome proven: real image contains runtime payload and licensing files |
| 2 | Fix deploy artifact construction so legacy source `.dockerignore` cannot poison the Docker context | ✅ done | us `85d9f77` | also closes missing-dist artifact semantics and artifact-local symlink normalization |
| 3 | Rewrite Docker release CI around `deploy-service.mjs` + `temp/deploy-out/<svc>` | ✅ done | us `85d9f77` | matrix over 6 services, synthetic sibling workspace, release invariant cwd fixed |
| 4 | GREEN spec in-session | ✅ done | us `85d9f77` | 3/3 node:test assertions GREEN |
| 5 | Prova del 9: real docker build + image inspection/container command for ai | ✅ done | us `85d9f77` | docker build green; licensing payload present; forbidden source paths absent; runtime dependency imports OK |
| 6 | Ledger + path-scoped commit + push | ✅ done | us `85d9f77` + workspace ledger commit | workspace ledger carried by this plan commit; foreign dirty files excluded |

---

## Scope decision (user PROCEED after TIC)

Keep the ratified architecture: CI/workspace builds and verifies first, `pnpm deploy --prod` vendors the exact runtime closure, Docker image packages that artifact. Do not return to source-context multi-stage builds while `workspace:*` deps exist.

Root cause discovered in TIC:

- old source-context `.dockerignore` correctly excluded `node_modules`/`dist` when Docker built from source;
- current deploy context is already the final artifact, so those paths are payload;
- `pnpm deploy` copies the legacy `.dockerignore` into the artifact, poisoning the context;
- `build-docker.yml` was never migrated by commit `59cbad7` and still uses `context: ./emailsender`.

## Acceptance criteria

1. `temp/deploy-out/<svc>` never carries a `.dockerignore` that excludes runtime payload.
2. CI produces the deploy artifact before Docker build and uses that artifact as context.
3. Real `ai` image builds successfully.
4. Inside the real image exist `/app/node_modules`, `/app/dist`, `/app/THIRD-PARTY-NOTICES.md`, `/app/licensing-manifest.json`, `/app/licensing-sbom.spdx.json`, `/app/licenses/GPL-3.0-or-later.txt`, `/app/licenses/LGPL-3.0-or-later.txt`.
5. `.env`, `src`, `test` do not exist in the runtime image payload.
