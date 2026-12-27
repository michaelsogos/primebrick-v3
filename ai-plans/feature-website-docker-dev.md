> ⚠️ **ABSORBED 2026-12-21 — superseded by `infra-website-docker-dev.md`**:
> this plan was a never-executed duplicate TIC of the same lane. The lane of
> record is `infra-website-docker-dev.md`, which carries the full probe-validated
> design (P1-P10 measured). Several guesses below were falsified by measurement
> (Alpine impossible — no musl workerd; website NOT in the pnpm workspace).
> Kept for audit trail only — do not execute from this file.

# Website docker-dev — il dev server del sito vive in container, lo zombie muore alla radice

# ⚠️ TURN PROTOCOL — READ THIS BLOCK EVERY TURN. IT IS THE WORKFLOW.

Every turn, in this order, NO EXCEPTIONS:
1. Read this whole plan — this block IS the operative workflow.
2. Fill in DOC RECEIPTS below before any action (cite doc:line).
3. State of the world = VERIFICATION LEDGER, never your memory.
4. Execute only the declared scope. Anomaly → STOP → report, max 2 retries.
5. Output waits ≤30s. Beyond that = anomaly, not "still running".
6. TIC verifies everything verifiable BEFORE execution — probes mandatory.
   Writing "verify in TOC" is a protocol violation.
7. Before closing: write verdict + ledger + next step into the plan.
8. Prova del 9: every state claim carries file:line evidence.
9. Non-vacuity: every prova del 9 carries evidence the problem existed BEFORE.
10. Stop-gate mechanical: implementation without pre-existing RED spec /
    spec never GREEN in-session / missing commit / plan not updated BLOCKS closure.

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| `chancellor-docker-dev.md` ledger 2026-12-18 14:40 | fs events do NOT cross Windows bind mounts — content syncs, events die; polling watcher mandatory | vite dev in container must use chokidar polling (server.watch.usePolling or env) — never event-based watching |
| `chancellor-docker-dev.md` TOC-4 blocked-evidence | `bun x vite build` in container fails: Windows-only esbuild/rollup binaries in shared node_modules | the website node_modules carries @esbuild/win32-x64 + @img/sharp-win32-x64 (censused 2026-12-21) — container needs its own Linux install, never the host one |
| `chancellor/Dockerfile` dev stage | production-shaped even in dev, credentials runtime-only, WORKSPACE_ROOT_IN_CONTAINER injected by dev-stack, boot without it = loud failure | the website dev container follows the same doctrine: same base shape, same loud-failure discipline |
| `chancellor-docker-dev.md` Parte A F1-a verbatim | "sviluppiamo in docker ... simuliamo la vera produzione senza incognite OS dependant. QUESTO È L-OBIETTIVO" | the lane IS the ratified end-state applied to the website — not a workaround |
| user verbatim 2026-12-21 | "devi riparare affinchè non ci siano zombi e si lavori in docker dev se non hai altre soluzioni" | direct order — the lane mandate |
| `infra-website-vite-dev-hardening.md` ledger | zombie = Windows file-locking during vite cache re-optimization (vitejs/vite#22432), incurable on Windows config-only; ssr scanner plugin-forced | in container the corruption chain does not exist physically (POSIX semantics, cache never on NTFS) — root-cause removal, and the freeze/patch questions dissolve |
| `primebrick-v3-website/.devin/rules/dev-server.md` | port 4321 doctrine, zombie cure procedure, harness reuse contract | the container dev server keeps port 4321 published — every harness/spec/rule stays valid unchanged |
| vite `server.watch` docs (node_modules types) | usePolling option exists for exactly the network-fs/docker case | HMR mechanism inside container — no external watcher wrapper needed (vite reloads internally, unlike the bun services) |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-21 | docker ps census | 🟢 docker-dev world live | chancellor-dev, lancelot-dev, avalon-dev, crm-dev, kay-dev, galahad, py-boilerplate running NOW | the website is the only brick left outside |
| 2026-12-21 | native binaries census website node_modules | 🔴 confirmed | @esbuild+win32-x64@0.28.1, @img+sharp-win32-x64@0.34.5/0.35.3 in .pnpm — Windows binaries, dead in Linux | install strategy is THE design problem |
| 2026-12-21 | lane ownership check | clear | consolidation plan covers website branch-hygiene only; no lane owns website-in-docker | this lane |

## Status: ⚪ TIC — Plan date: 2026-12-21

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | TIC probe: plain node:24 container boot + mount visibility + stat latency through virtiofs | ⏳ not done | — | measures the physics before any design |
| 2 | TIC probe: install strategy — named volume over node_modules + pnpm install inside container (time cost cold/warm, store volume sharing) | ⏳ not done | — | THE hard problem — options measured, never guessed |
| 3 | TIC probe: astro dev boots in container off the Linux install, port 4321 published, /en/ 200 | ⏳ not done | — | the core feasibility proof |
| 4 | TIC probe: HMR through polling — edit on host → measurable reload latency + cache NEVER on NTFS | ⏳ not done | — | end-user latency number, honest |
| 5 | TIC probe: astro check/build gates in container (the lifecycle chain must survive — predev/prebuild) | ⏳ not done | — | gates are enforcement, never optional |
| 6 | Design finalization in plan (Dockerfile dev stage, dev-stack entry, install entrypoint, watch config) | ⏳ not done | — | after probes |
| 7 | RED spec end-user contract (boot in container, routes 200, edit→reload visible, zombie impossible by construction) | ⏳ not done | — | doctrine wrapper |
| 8 | Implementation TOC | ⏳ not done | — | after PROCEED-shaped user direction (already given 2026-12-21) |
| 9 | GREEN + prova del 9 + ledger + commit | ⏳ not done | — | |

<!-- Status values: ✅ done · ⏳ not done · ⏳ partial · 🚫 dropped. -->

---

## Parte A — Perché questa lane esiste (il ragionamento completo, mai riaprire senza contro-decisione)

Zombie state del dev server website: vite riscrive la cache deps a runtime; su Windows
la riscrittura incorre in lock NTFS/libuv che corrompono la cache in modo irreversibile
(vitejs/vite#22432 aperto, mai fixato). Dimostrato 2026-12-20 nella lane vite-dev-hardening:
config-only non può curare — lo scanner dell ambiente ssr è forzato dal plugin Cloudflare,
l emulator è strutturale, adapterless rompe svelte. In container Linux la catena causale
non esiste fisicamente: POSIX semantics, cache mai su NTFS. La direzione è anche l end-state
ratificato di tutto il workspace (docker-dev, F1-a). Il branch feature/vite-dev-hardening
resta parcheggiato: nel mondo container la sua domanda si dissolve (decidere a fine lane
se chiuderlo unmerged o salvare la spec-sentinella).

## Parte B — Differenze strutturali rispetto ai microservizi (design inputs)

1. Runtime NODE, non bun: astro dev è node. Base image node:24-alpine o slim — mai oven/bun.
2. Nessun watcher esterno: vite ha il suo watcher interno (chokidar) — serve solo usePolling
   nel container. Il pattern dev-watch.mjs dei servizi bun NON si applica.
3. Install strategy: il tree host montato porta node_modules Windows. Il container deve avere
   i suoi node_modules Linux — candidato principale: named volume che shadowa node_modules
   + install all entrypoint (misurare costo). pnpm store: volume condiviso per non riscaricare.
4. Porta 4321 pubblicata — le regole dev-server/harness restano identiche byte-per-byte.
5. Workspace pnpm: il website vive nel workspace-wide store — verificare come l install
   in-container risolve (probe 2).
