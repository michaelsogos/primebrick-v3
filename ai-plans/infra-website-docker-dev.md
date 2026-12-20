
---

## TIC probe ledger — 2026-12-20 evening session (continued)

### Probe results (all measured on this machine, byte-level)

**P1 — base image constraint (HARD)**: workerd publishes NO musl build — only
glibc linux-x64. Alpine is architecturally impossible for the website dev
container. `node:24-bookworm-slim` verified working. (Workspace `.npmrc`
never needed musl either — all existing lanes are glibc.)

**P2 — fs events DO cross virtiofs now (2026-12-20, Docker Desktop current)**:
measured edit→visible latency through the mount: **1.35s / 1.34s / 1.33s**
over three cycles, no polling config. Svelte client-module invalidation
verified byte-level (transformed module serves new content ≤3s after edit).
The chancellor-era measurement (no events, 45ms/stat) NO LONGER HOLDS —
stat latency measured ~2ms. NO POLLING WATCHER NEEDED. Doctrine updated by
evidence: polling fallback stays available via env activation, default off.

**P3 — workerd SQLite crash on virtiofs (ROOT CAUSE of container death)**:
workerd persists KV/session state in `.wrangler/state` (project tree =
virtiofs). SQLite SHM/mmap is unsupported on virtiofs →
`SQLITE_IOERR_SHMOPEN` → workerd fatal → container exits(1). Fix direction:
named volume shadow over `.wrangler` (same proven pattern as node_modules
shadow). Deploy artifacts in `.wrangler/deploy` are host-only, shadowing is
dev-container-local and harmless.

**P4 — pnpm 12 config**: `pnpm.onlyBuiltDependencies` in package.json is
IGNORED (warning printed — field retired). Correct home verified:
`pnpm-workspace.yaml` at project root, `onlyBuiltDependencies:` list —
config resolution empirically confirmed (`pnpm config get` returns the
list). `.npmrc` bracket entries are legacy syntax, not honored by pnpm 12.

**P5 — shadow install verified**: fresh volume install → workerd binary +
`@esbuild/linux-x64` (glibc) materialize; pages /en/, /it/use-cases/tech-leader/,
/de/use-cases/cto/ all serve **200** from container; workerd runs and renders.

**P6 — port mapping**: host 4321 belongs to the user's live host dev server
(never kill). Probe used 4322:4321. Coexistence vs replacement is a design
decision for TOC (end-user contract: one server, container-owned).

### Open design items for TOC
- entrypoint: install-if-needed (warm measured ~9s) then `astro dev --host 0.0.0.0`
- `.wrangler` shadow volume + node_modules shadow volume + pnpm store volume
- dev-stack.mjs SERVICES entry (herald/chancellor reference shape)
- multi-stage Dockerfile (runtime+dev) per arch doctrine W21
- RED spec: end-user contract — boot in container, edit→reload cycle, no
  zombie possible (cache never on Windows fs), SQLite persistence native

### Probe round 2 — pnpm toolchain decision + astro lock discovery (2026-12-20 late)

**P7 — pnpm 12 allowBuilds mechanism found then ABANDONED**: pnpm 12's correct
approval shape is `allowBuilds:` map in `pnpm-workspace.yaml` (strictDepBuilds
defaults true). BUT the yaml file itself BREAKS pnpm 9 on the host
("packages field missing or empty" — v9 requires a non-empty packages field in
any pnpm-workspace.yaml). User regression introduced and cured in-session
(yaml deleted, host pnpm 9.15.9 verified alive again). DECISION: pin
**pnpm 9.15.9 in the container** — identical to host, zero config drift, build
scripts run natively (approvals are a v10+ invention). `npm install -g
pnpm@9.15.9` in the boot chain. Verified: INSTALL_EXIT 0, 2m40s cold-link,
1s warm no-op. The experimental `.npmrc`/`package.json` edits were fully
reverted — the host tree needs NO multi-arch materialization because the
container never consumes host binaries (shadow volume design).

**P8 — astro dev lock collision (CRITICAL discovery)**: astro dev writes its
instance lock `.astro/dev.json` {pid, port} IN THE PROJECT TREE — shared
across host and every container. Container N writes pid 1 (its namespace),
container N+1 reads it and sees its own pid 1 alive → "Another astro dev
server is already running" → boot refused. Host/container lock collisions
are the same shape. CURE: `.astro` gets its own shadow volume — third and
final shadow. The full shadow set: `node_modules`, `.wrangler`, `.astro`.

### Probe round 3 — polling cure validated, TIC COMPLETE (2026-12-20 night)

**P9 — round-1 "events propagate" was an artifact**: the shared `.astro` dir
let the container inherit the HOST server's freshness. In the fully isolated
design (own `.astro` shadow volume) fs events confirmed NOT crossing —
chancellor doctrine stands for the watcher. CURE: `PRIMEBRICK_CONTAINER_DEV=1`
env → conditional polling watcher in astro.config.mjs (committed ebed014 on
feature/website-docker-dev). Validated end-to-end in the isolated container:
new route discovered in ≤6s, edit propagated in ≤4s, pages 200.

**P10 — `.astro/dev.json` lock survives in the volume across container
restarts**: pid-namespace collision (the new container's own pid 1 looks
alive). Boot chain must `rm -f .astro/dev.json` before exec — the fresh
container is always the legitimate lock owner. (`astro dev --force` rejected:
it may signal the stale pid, which IS the container's own init.)

**TIC FINAL DESIGN — all pieces empirically proven**:
- base `node:24-bookworm-slim` (glibc; workerd has no musl build)
- pnpm 9.15.9 pinned in the boot chain (identical to host, zero config drift)
- shadow volumes ×3: `node_modules`, `.wrangler`, `.astro` + pnpm store volume
- boot chain: install (1s warm / 2m40s cold-link) → rm dev.json lock →
  `node node_modules/astro/bin/astro.mjs dev --host 0.0.0.0`
- env `PRIMEBRICK_CONTAINER_DEV=1` → polling watcher (config committed)
- zombie impossibility is STRUCTURAL: vite cache lives in the Linux-native
  volume, Windows file-locking never touches it
- RAM: container ~1.7 GB total (node+workerd+vite) — dev-acceptable

**TOC remaining**: Dockerfile multi-stage (runtime+dev per W21), dev-stack.mjs
entry, boot entrypoint script, RED spec end-user contract (boot in container,
edit→reload, no-zombie structural test), enforcement, coexistence-vs-replacement
decision for the host dev server, then user migration.
