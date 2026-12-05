# feature-dev-src-hmr-revert — revert dev to src-alias HMR, delete dist watch-chain

**Status**: 🟢 VERIFIED
**Created**: 2026-12-04

## Problem

Since 69d43ff7/ef1ec53 (2026-12-03 17:44) FE dev consumes ui/core PREBUNDLED from
dist with a watch-chain (spawned watchers, dist observation, optimizer restarts).
The chain has an intrinsic write-race: `svelte-package --watch` emits broken
intermediate vendor depth directly into the consumed dist, and its initial burst
at every FE boot re-breaks dist exactly when the first SSR request arrives
(measured: preflight clean → burst 19:21:31 → SSR 500 19:21:37). The motivation
(parallel-e2e saturation) ceased to exist the same day at 21:03 (eb346931):
massive E2E moved to vite preview, dev-HMR is workers=1 only. User decision:
revert to src-alias, delete the whole chain.

## DOC RECEIPTS

| doc:line | what it says | consequence |
|---|---|---|
| fe `docs/ai/e2e-environments.md:13` | dev-HMR = single spec `--workers=1`, max 10 tests | saturation cannot occur in dev lane; prebundle motivation void |
| fe `docs/ai/e2e-environments.md:20-26` | massive verification only on vite preview; measured 18/20 preview vs 10-11/20 dev | preview is the parallel lane, not dev |
| fe `vite.config.ts` comments @69d43ff7^ | src aliases + optimizeDeps.exclude was the prior working construction | revert target exists in git history |
| ui `package.json` build/prepare | `svelte-package && node scripts/fix-vendor-depth.mjs` | full builds are the only correct dist producers |

## End-user contract under test

1. FE dev serves ui/core from SRC aliases — vite native HMR, no spawned watchers.
2. ui has no `scripts/watch.mjs` and no `watch` script; core has no `watch` script.
3. Fresh FE boot: first probe of `/` answers non-500, log free of SSR depth errors.
4. dialog-strip-geometry spec GREEN in the reverted world.
5. vendor plane + typecheck still work (dist produced only by full builds).

## Tasks

| # | Task | Status |
|---|------|--------|
| 1 | RED static spec: src aliases present, no lib-watch, no lib optimizeDeps.include, no watch scripts | ✅ |
| 2 | Impl FE vite.config revert (aliases reconciled to 29 ui exports + 10 core exports) | ✅ |
| 3 | Delete ui watch.mjs + watch scripts ui/core; docs rewrite fe+ui dev-server | ✅ |
| 4 | GREEN static spec in session | ✅ |
| 5 | Prova del 9: fresh boot probe 200/no-500 + dialog spec GREEN on real stack | ✅ |
| 6 | Ledger + commit + push all repos | ⏳ |

## Ledger

- 2026-12-04 TIC: user decisions — full revert confirmed; primebrickLibWatch and both lib watch scripts deleted as part of the revert (they ARE the refactor being reverted); vendor-ensure preflight kept (serves vendor plane regardless). Branches `feature/dev-src-hmr-revert` in fe/ui/core.
- 2026-12-04 RED→impl→GREEN: `dev-src-alias.spec.ts` RED confirmed (aliases missing), then implementation: vite.config.ts src-alias block restored byte-exact from `69d43ff7^` (verified all 21 ui + 10 core targets exist in src), primebrickLibWatch deleted, lib optimizeDeps.include removed, exclude restored; ui `scripts/watch.mjs` deleted; `watch` script removed from ui+core package.json; docs rewritten in fe+ui dev-server.md. Two gate fixes in the spec itself: extJsonParse (standards) + semantic assertions without useless escapes (lint) — the gates caught them at predev, observability surfaced them immediately.
- 2026-12-04 prova del 9 part 1: fresh FE boot — first probe `/` → **http=200** (21.5s cold transform, the accepted old-world cost), ZERO SSR errors, no depth failures, no optimizer restart. 5 zombie watchers from pre-revert boots found and killed (agent-owned orphans). Static spec GREEN 1.1s.
- 2026-12-04 warning triage: `fetch eagerly during SSR` + `session-expired dialog` messages are PRE-EXISTING (identical in 19:06-19:11 pre-revert logs), unauthenticated-probe behavior, non-fatal — separate-plan candidate, not this slice.
- 2026-12-04 prova del 9 part 2: dialog-strip-geometry spec GREEN in the reverted world — first run measured cold-transform compilation (doctrine-predicted, no SSR errors in log), warm rerun **1 passed (15.4s)**. End-user evidence: full login → dict page → row creation → delete dialog → strip geometry inside box, all through src-aliased libs with native HMR.


> **Reconciliation 2026-12-05 (empirical, plan-hygiene sweep)**: empirical in-tree evidence 2026-12-05: vite.config src aliases present (26 alias refs), ui watch.mjs absent, develop carries the merged work — task 6 outcome proven even though the ledger ceremony was never closed. ARCHIVED.
