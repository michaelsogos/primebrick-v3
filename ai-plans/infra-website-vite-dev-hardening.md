# Infra: website vite dev hardening — zombie-killer (optimizeDeps noDiscovery) + platformProxy toggle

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
9. Non-vacuity: every prova del 9 carries evidence the problem existed
   BEFORE the fix — a proof that could never fail proves nothing.
10. Stop-gate mechanical: implementation edit without pre-existing RED
    spec / spec never executed GREEN in-session / missing commit / plan
    not updated — each BLOCKS the turn's closure.

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| `primebrick-v3-website/.devin/rules/dev-server.md` (vite cache corruption section) | zombie state signature verified 2026-12-18: vite overlay "file does not exist in deps_ssr", never self-heals; cause = upstream vite cold-start race vitejs/vite#22432 × restarts × Windows file-locking, stochastic, no fix in our control | the zombie-killer removes the preconditions (scanner + mid-run re-optimization) instead of fighting the symptom |
| `primebrick-v3-website/node_modules/.pnpm/vite@8.1.4_*/node_modules/vite/dist/node/index.d.ts:899-904` | `noDiscovery: true` → only `include` deps optimized, "The scanner isn't run for cold start in this case. CJS-only dependencies must be present in include during dev" | the lever exists in the exact vite version in use (8.1.4) — verified in the installed package, not in web docs |
| `primebrick-v3-website/node_modules/.vite/deps_ssr/_metadata.json` | the SSR-optimized deps are ALL framework internals (`@astrojs/cloudflare/*`, `@astrojs/svelte/server.js`, `astro`, `astro/app*`, `astro/assets*`) — zero user deps | the `include` list is derivable byte-exact from the metadata — pinning the status quo, no guessing |
| `primebrick-v3-website/specs/support/ephemeral-server.mjs:26-37` | ephemeral harness boots programmatic `dev()` with isolated tmp cacheDir because "a re-optimization from ANY process invalidates the hashed dep files a running dev server holds in memory" | the corruption mechanism is already documented in-repo; spec reuses this primitive |
| `primebrick-v3-website/src/pages/api/contact.ts:66-79` | API endpoints read secrets via dynamic `import('cloudflare:workers')` — a virtual module that exists only through the Cloudflare dev emulation | platformProxy-off behavior of the API endpoints is THE open question — spike decides before the toggle design is final |
| `primebrick-v3-website/src/lib/investors/token.ts:28-37` + `access-request.ts:98-100` | investors flow already carries LOCAL_DEV fallbacks (`resolveDevSecret`, `LOCAL_DEV_INVESTORS_HMAC_SECRET`) — designed to run without real secrets in dev | evidence the dev-without-real-bindings path is a designed mode, not an afterthought |
| live measurement 2026-12-20 | `workerd.exe` PID 199872, WorkingSet 199,258,112 bytes (~190 MB) — spawned by `platformProxy: { enabled: true }` hardcoded in astro.config.mjs:9 | non-vacuity: the RAM cost exists NOW, measured, not hypothesized |
| `primebrick-v3-website/docs/gitflow.md:14-31` | closing branches only via governed tool; `git flow` fine for `feature start` | branch lifecycle for this lane |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-20 | TIC evidence collection | ✅ done | doc receipts above — vite 8.1.4 types, deps_ssr metadata, workerd 190MB live, endpoint import anatomy | PROCEED given by user 2026-12-20 ("procedi con 2 seguendo la dottrina alla lettera") → TOC |
| 2026-12-20 20:06 | RED spec run | genuine RED 2/4 | workerd 2→3 on default boot (non-vacuity), config contract absent | spike |
| 2026-12-20 20:15 | platformProxy env toggle spike | DEAD OPTION | grep in adapter v14 dist: ZERO hits — silently ignored legacy, controls nothing | find real owner |
| 2026-12-20 20:16 | spawn probe | workerd EAGER at boot | baseline 1→2 at boot banner before any hit — lazy hypothesis dead | prerenderEnvironment test |
| 2026-12-20 20:17 | prerenderEnvironment node spike | no effect | identical numbers — workerd structural to @cloudflare/vite-plugin dev arch | conditional adapter test |
| 2026-12-20 20:18 | dev-without-adapter spike | BREAKS SITE | workerd zero BUT home 500: svelte transform never runs; control with discovery-on identical — adapterless dev not viable | RAM intervention IMPOSSIBLE config-only |
| 2026-12-20 20:20 | cache inspection top-level noDiscovery | partial propagation | client frozen (23 clean) but deps_ssr 203 incl 83 .d.ts+thesvg — scanner noise, top-level does NOT propagate | environments key |
| 2026-12-20 20:25 | environments ssr+astro noDiscovery | astro frozen, ssr NOT | deps_astro empty; deps_ssr still 203/83dts — plugin-owned env | cf plugin investigation |
| 2026-12-20 20:30 | cf plugin dist analysis | ROOT CAUSE | index.mjs:54073 — plugin FORCES noDiscovery:false + entries:worker main + ignoreOutdatedRequests on worker env; user config loses empirically incl entries:[] attempt | ssr scanner architecturally mandatory |


## Status: 🔴 BLOCKED on user decision (A/B/C) — partial freeze verified, RAM intervention dead by architecture — Plan date: 2026-12-20

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | Feature branch `feature/vite-dev-hardening` via governed gitflow | ✅ done | 20:05 | from develop |
| 2 | RED spec `specs/vite-dev-hardening.spec.ts` — end-user behavioral pins | ✅ done | 20:07 | genuine RED 2/4 before implementation (non-vacuity satisfied) |
| 3 | Spike empirico completo — TUTTE le vie config-only testate | ✅ done | 20:30 | verdicts in ledger: platformProxy dead option, workerd eager+structural, adapterless dev breaks svelte, cf plugin force-wins on ssr env |
| 4 | Implement astro.config.mjs freeze: noDiscovery client+astro+ssr-keys | ✅ done | 20:35 | partial by architecture — client+astro frozen verified byte-level; ssr scanner plugin-forced, cannot freeze |
| 4b | platformProxy/RAM toggle — ARCHITECTURALLY IMPOSSIBLE | 🚫 dropped | 20:30 | evidence chain in ledger: dead option, eager spawn, adapterless = broken site. RAM cost structural to adapter |
| 5 | GREEN spec run in-session (reconciled spec: canary + cache-frozen + config contract) | ⏳ not done | — | stop-gate mechanical |
| 6 | Decisione utente A/B/C pendente — ship parziale / revert totale / patch plugin | ⏳ blocked | — | presented in chat with full evidence 20:45 |
| 7 | Full suite + typecheck regression | ⏳ not done | — | after user decision |
| 8 | Doc text proposal for dev-server docs — user approval needed per governance | ⏳ not done | — | after user decision |
| 9 | Ledger + commit + push WIP state on feature branch | ⏳ in progress | — | stop-gate closure |

<!-- Status values: ✅ done · ⏳ not done · ⏳ partial · 🚫 dropped. -->

---

## Part A — The problem, verified

**Zombie state** (documented in `.devin/rules/dev-server.md`, verified 2026-12-18, hit
twice in production sessions): vite dev corrupts its own optimize-deps cache — the
scanner discovers deps mid-run, re-optimization rewrites `node_modules/.vite/deps_ssr`
under Windows file-locking, running server holds stale hashes → every route 500/overlay,
never self-heals. Root upstream: vitejs/vite#22432 (open), stochastic, not fixable by us.

**The preconditions are removable**: re-optimization requires the scanner. vite 8.1.4
(installed) supports `optimizeDeps.noDiscovery` — scanner never runs, only `include`d
deps are optimized, deps set is frozen at boot. Missing CJS dep = loud immediate error
at first request (honest failure), never silent mid-run corruption.

**The RAM cost**: `platformProxy: { enabled: true }` hardcoded boots workerd.exe —
measured 190 MB resident — to emulate Cloudflare bindings in dev. Consumers of those
bindings: exactly 2 API endpoints (`api/contact.ts`, `api/investors/access-request.ts`).
Everything else on the site (99% of daily work) never touches them. The investors flow
already carries local-dev fallback secrets by design.

## Part B — The two interventions (config-only, reversible)

### B1 — zombie-killer in `astro.config.mjs` vite section
```
optimizeDeps: {
  noDiscovery: true,
  include: [ <exact framework entries from deps_ssr/_metadata.json, spike-verified> ],
  exclude: ['simple-icons'],
}
```
Open question for spike: whether SSR-environment optimization in vite 8 needs the same
keys under a separate `ssr.optimizeDeps` / environment config — decided empirically by
inspecting what the fresh cache contains after boot + full-route crawl.

### B2 — platformProxy toggle in `astro.config.mjs`
```
platformProxy: { enabled: process.env.PRIMEBRICK_CF_PROXY === '1' }
```
Default OFF (the RAM saving materializes in daily work); opt-in ON for endpoint work.
Spike must answer: with proxy off, does `import('cloudflare:workers')` resolve in dev
(vite-plugin alias independent of proxy?) and what do the endpoints return — honest
500 `server_misconfigured` (acceptable, documented) or module-resolution crash
(needs mitigation)? The answer is baked into the doc proposal (task 8).


## Part C — RED spec design (specs/vite-dev-hardening.spec.ts)

Self-contained: boots its own probe servers via the ephemeral-server.mjs primitive
(extended to expose its cacheDir — small infra extension, in scope).

1. Behavioral, proxy-off: count workerd PIDs, boot probe server (default env),
   assert /en/ + one use-case page 200, count workerd again (MUST be unchanged —
   zero spawned), touch-cycle x3 on a source file (mtime-only, non-destructive)
   with re-probes (all stays 200), deps _metadata.json hash stable across cycles.
2. Behavioral, proxy-on toggle: count workerd, boot probe with PRIMEBRICK_CF_PROXY=1,
   count increased by >=1 (toggle works), /en/ 200.
3. Config contract (static): astro.config.mjs carries the ratified mechanism —
   guards against silent regression of the config itself.

RED before implementation: test 1 fails (workerd spawns today — proxy hardcoded on),
test 3 fails (no such config). Genuine non-vacuous RED.

## Part D — Acceptance criteria

- Spec RED before, GREEN after, executed in-session (stop-gate).
- Ephemeral probe with default env: zero new workerd, full probe routes 200 across
  touch cycles, deps hash frozen.
- Ephemeral probe with toggle: workerd spawns, routes 200 — endpoint work possible.
- Full suite + typecheck green.
- Prova del 9 documented with byte-level evidence in ledger.

---

> **Lifecycle rules**: plans live here; only fully-done plans move to
> COMPLETED/ (one-way archive). Drift MUST be re-homed to an open plan before
> archiving. See PLAN-CONVENTIONS.md.
