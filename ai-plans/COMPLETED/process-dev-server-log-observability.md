# process-dev-server-log-observability — startup errors must be impossible to miss

**Status**: 🟠 BLOCKED — doctrine/tooling complete; dialog verification blocked by pre-existing svelte-check errors
**Created**: 2026-12-04

# ⚠️ TURN PROTOCOL — READ THIS BLOCK EVERY TURN. IT IS THE WORKFLOW.

Every governed turn follows the wrapper: doc receipts first, RED evidence
before implementation, GREEN in session, proof on the real stack, ledger +
commit. Anomaly → STOP → report.

## Problem (empirical evidence)

During dialog-grid verification, `dev-stack` started FE. The agent probed the
wrong path `../temp/logs/fe.log`, then reasoned from the missing port as if the
boot might merely be slow. The real canonical log `temp/logs/fe.log` already
contained the hard failure:

```text
svelte-check found 9 errors and 0 warnings in 5 files
ELIFECYCLE Command failed with exit code 1
```

This is a process failure, not a service-timing question. The doctrine and the
tooling currently allow the agent to miss it.

## DOC RECEIPTS

| doc:line | what it says | how it applies |
|---|---|---|
| `primebrick-fe-v3/docs/ai/dev-server.md` golden rules | agent owns lifecycle; detached dev-stack; logs live in `temp/logs/`; verify ports answer | lifecycle must expose real output, not only state files/ports |
| `primebrick-fe-v3/docs/ai/e2e-environments.md` | dev-HMR lane is required for single-spec RED→GREEN; preview requires all checks | a failed predev/typecheck blocks both lanes; no bypass |
| `docs/ai/enforcement-over-verification.md` | enforce at construction/lint time, not by discipline alone | dev-stack must surface fatal output mechanically, not rely on memory |
| workspace `AGENTS.md` | normative docs live in each repo; workspace governance locations are not edited without approval | update repo dev-server docs, not workspace governance files |

## End-user/operator contract under test

When a governed service is started or restarted:

1. the agent must know the canonical log path from the dev-stack state/output,
   never by reconstructing or guessing a path;
2. fatal startup output (`ELIFECYCLE`, `Command failed`, `svelte-check found N errors`)
   must be surfaced immediately by dev-stack itself;
3. “port not listening yet” is never an acceptable diagnosis when fatal output
   already exists in the log;
4. warnings/errors in service output must be reported before any further claim;
5. silence/no log growth for >30s is itself an anomaly;
6. a `logs` command must exist so the agent can stream/tail the canonical log
   without hand-computing paths.

## RED spec before implementation

Persistent mechanical spec: `primebrick-workspace/scripts/dev-stack-observability.test.mjs`.

It must initially fail because the current implementation lacks:

- fatal log scan during startup polling;
- canonical `logs` command;
- fatal excerpt in startup result.

## Tasks

| # | Task | Status |
|---|------|--------|
| 1 | RED mechanical spec for fatal-log detection + canonical logs command | ✅ |
| 2 | Implement dev-stack observability helpers + startup fail-fast + logs command | ✅ |
| 3 | GREEN mechanical spec in this session | ✅ |
| 4 | Update dev-server doctrine in every product repo with mandatory log observation rules | ✅ |
| 5 | Real-stack proof: rerun FE start/restart and show the predev failure surfaced by dev-stack, without bypassing it | ✅ |
| 6 | Ledger + commit + push, then return to dialog verification decision | ⏳ |

## Explicit non-goals

- Do not fix the 9 Svelte implicit-any errors as part of this task unless the
  user explicitly orders it.
- Do not bypass predev/typecheck/lint.
- Do not edit workspace governance files (`AGENTS.md`, `.devin/`).
- Do not treat warnings as automatically fatal unless the command exits nonzero;
  they must be visible and reported.

## Ledger

- 2026-12-04 incident evidence: wrong path inspected (`../temp/logs/fe.log`);
  canonical log later read at `temp/logs/fe.log` and contained the exact
  predev failure. Branches opened before edits:
  workspace/core/dal/be/us/sdk `feature/dev-server-log-observability`;
  FE/UI already have `feature/dialog-grid-geometry-verification` open.

- 2026-12-04 GREEN: `node --test scripts/dev-stack-observability.test.mjs` 7/7, including syntax check, pre-spawn/fresh-boot scan, log rotation.
- 2026-12-04 real-stack proof: `node scripts/dev-stack.mjs start fe` returned `FAILED — fatal startup output in canonical log` with the actual `svelte-check found 9 errors` + `ELIFECYCLE` excerpt. No bypass. The underlying 9 implicit-any errors remain unresolved and still block dialog verification.
- 2026-12-04 implementation iteration evidence: initial offset scanning was insufficient because `tee.exe` truncates logs; fixed by rotating current log to `<service>.prev.log` and scanning fresh boot from byte zero.

- 2026-12-04 doctrine commits pushed: fe `3f9e282d` on `feature/dialog-grid-geometry-verification`; ui `802b604` on `feature/dialog-grid-geometry-verification`; be `73e4403`, us `d7e1643`, sdk `702c280`, dal `10c44f2`, core `0b7c600` on `feature/dev-server-log-observability`. Workspace tooling commit `d23b87c`.


> **Reconciliation 2026-12-05 (empirical, plan-hygiene sweep)**: empirical in-tree evidence 2026-12-05: dev-stack.mjs logs/observability commands present and used all session; doctrine applied today (canonical restart). Task 6 outcome merged. ARCHIVED.
