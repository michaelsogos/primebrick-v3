# OPS — transversal release 2026-12-23 (all 7 repos, patch increment)

> Lane: rs-lane execution, user-directed transversal operation.
> User verbatim directive: "le altre lane sono tutte ferme, procedi a committare
> il working tree dei vari container o lane al fine di fare il finish di tutte
> le features in develop, release, patch increment, finish release to main to
> develop come sempre. sarà tutto spaccato ma appena riprendiamo ognuno riprende
> il lavoro e fixa tutto ! ognuno."
> Consciously accepted: incomplete in-flight work lands in develop; lanes
> fix-forward at resume. HARD CONSTRAINT noted to user: release-chain builds
> every repo — compile-broken state physically prevents the release.

## Doc receipts (census closure)

- `primebrick-us-v3/docs/gitflow.md` — governed lifecycle: finish-only close,
  one open work branch, release flow version-sync + back-merge; release-chain
  is THE release procedure (lines 186-210, "Release enforcement 2026-12-03")
- `primebrick-v3-sdk/tools/release-chain.ts:1-353` — operator contract:
  preflight dead-stops on open work branches/dirty trees; ARTIFACT_PATHS
  excluded noise; per-repo: develop ff-pull → release/X.Y.Z → version-sync
  verify → full build → docs commit → governed finish → postcondition verify
- `primebrick-v3-sdk/tools/gitflow.ts:173-285` — finish mechanics: merge
  --no-ff into base, ABORTS on conflicts (resolve in branch first), push,
  delete local+remote; idempotent re-runnable
- census measured 2026-12-23 (this session): branch/dirty state all repos,
  lane worktrees all clean, py-lane develop divergence ahead2/behind2

## Pre-state measured (before touching anything)

- develop ahead of main: us 347, fe 244, sdk 186, be 103, dal 64 commits
- orphans (merged, never closed): dal/bun-purge+platfix-audit, us/bun-142-fleet
  +lancelot-b2-node-purge+wfle6-erasure-brick, be/bun-142-be,
  origin-only us+sdk/wpd-forwarder-durability
- in-flight foreign: drive-explorer-r7 (sdk+ui+us+fe), bedivere-scaffold,
  boilerplate-realignment, security-lane (sdk), scan-l3-always-on(+dev) (us),
  logger-deterministic-meta-format (sdk)
- rs-lane chain stacked: blaise-t1 → avalon-write → blaise-t3 → t4 → t5
- dirty main checkouts: core/ui licensing phantom (line-endings, no content
  diff), core+sdk api-reference.mdx real diff
- py-lane develop divergence: local wmsv2 merge never pushed

## Execution ledger

- [x] py-lane divergence resolved: merge origin/develop into local develop
  (clean, 1 file), pushed develop 0c3ae79..a0bc9e2 — wmsv2 work preserved
  in develop on origin. py worktree detached, develop freed.
