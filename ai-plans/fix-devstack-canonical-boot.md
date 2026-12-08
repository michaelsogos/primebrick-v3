# Fix — dev-stack canonical boot & session leftovers

> Opened 2026-12-08. User order: solve ALL remaining environment problems
> in this session, no quick-and-dirty — JH restarts following dev-server.md
> + test docs, canonically (dev-stack tracked), not ad-hoc detached.

## Doc receipts

- dev-server.md:1-84 (agent owns lifecycle; detached via dev-stack.ps1 ONLY;
  temp/dev/<name>.json state; logs at temp/logs/ multi-repo root; stack MUST
  survive the turn) · dev-server.md:130-164 (port ownership procedure —
  empirical parent-chain classification, orphan vs user-started)
- workflow.md:1-50 (re-read obligation, PROCEED unlock)
- Empirical: `bunx tsc --noEmit` in job-handler → exactly 3 errors, all in
  src/__tests__/nav-declaration.test.ts: `.default` (line 21) and `.href`
  (lines 27, 46) missing on `ModuleNavNode` — the user's nav-virtual-groups
  RED spec compiles against a type surface the SDK does not declare yet.
  predev → check:types gates the canonical boot → the whole chain is blocked.

## Task table

| # | task | status |
|---|---|---|
| 1 | Unblock check:types — implement the nav TYPE surface the user's RED spec compiles against (type-level, faithful to their spec as design oracle; NOT the runtime feature — the spec stays RED by design) | open |
| 2 | Restart job-handler CANONICALLY: classify+kill the untracked dev-hot chain per ownership procedure, boot via dev-stack tracked, verify canonical log + temp/dev state file | open |
| 3 | Verify full stack tracked & healthy end-of-turn (all ports answer, dev-stack status clean) | open |
| 4 | Cleanup stale temp artifacts (mint-e2e-admin.mjs — October leftover) + verify zero residuals | open |

## Non-goals

- Implementing the user's nav-virtual-groups runtime feature (their RED work)
- Touching the runtime behavior of nav declaration beyond what tsc requires
