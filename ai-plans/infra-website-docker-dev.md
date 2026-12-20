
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

---

## TOC — sostituzione secca (user decision 2026-12-21, verbatim "sostituzione secca")

### Lane ownership consolidation
`feature-website-docker-dev.md` (parallel plan, never-executed duplicate TIC,
zero probes, several technical guesses already falsified by P1-P10) is
ABSORBED into this plan — this is the lane of record. No competing session
active (single website container = my probe).

### DOC RECEIPTS — TOC phase
| doc:line | what it says | how it applies |
|---|---|---|
| `primebrick-us-v3/chancellor/Dockerfile:40-71` | dev = additive sibling stage, same base machine, credentials runtime-only, boot chain in image CMD, WORKSPACE_ROOT_IN_CONTAINER loud-fail contract | website Dockerfile follows: base(dev-machine)+dev stages, chain in CMD, same env contract |
| `primebrick-workspace/scripts/dev-stack.mjs:153-186` | converged entry shape: image/container/mounts/env/workdir/publish; image must be pre-built or honest failure; port held by foreign pid = refusal | the website entry mirrors this shape exactly, port 4321 published — foreign-holder refusal IS the sostituzione-secca enforcement at runtime |
| `primebrick-us-v3/scripts/dev-refuse-host.mjs` | host dev refusal wired as dev script — loud, teaches the dev-stack way | website `pnpm run dev` becomes the refusal (host path dead per user decision) |
| `primebrick-us-v3/scripts/fleet-docker-dev.test.mjs` | end-user fleet spec pattern: node:test, health on published ports, container owns the port | the website docker-dev spec mirrors it: scripts/docker-dev.test.mjs, pages 200, edit-reload, structural zombie-impossibility |
| user verbatim 2026-12-21 | "sostituzione secca" | port 4321 belongs to the container; the host dev path dies — enforcement included |
| `.devin/rules/dev-server.md` (website) | port 4321 doctrine, harness reuses :4321 when healthy | container on 4321 keeps every rule/harness valid byte-identical — harness reuses the container as-is |
| probe ledger P1-P10 (this plan) | all measured constraints | the implementation encodes exactly the proven design, nothing else |

### TOC design (from proven probe evidence)
- **Dockerfile** `primebrick-v3-website/Dockerfile`: `base` = node:24-bookworm-slim
  + pnpm@9.15.9 baked; `dev` = additive (env contract + EXPOSE + CMD chain).
  No runtime stage: production IS Cloudflare Workers, no production container
  exists — documented honestly in the file.
- **CMD chain**: loud-fail without WORKSPACE_ROOT_IN_CONTAINER → cd website →
  `pnpm install --frozen-lockfile` (1s warm no-op, self-heals lockfile drift) →
  `rm -f .astro/dev.json` (stale lock, P10) → exec astro dev --host 0.0.0.0.
- **dev-stack entry** `website`: mounts = tree rw + 3 named shadow volumes
  (website-nm → node_modules, website-wrangler → .wrangler, website-astro →
  .astro) + pnpm store volume; env = WORKSPACE_ROOT_IN_CONTAINER +
  PRIMEBRICK_CONTAINER_DEV=1; publish 4321:4321. NO network needed (standalone).
- **enforcement**: website `dev` script → refusal teaching dev-stack (host dead).
  Harness exclusion documented: ephemeral spec servers are short-lived
  verification infrastructure, not the dev loop — untouched.
- **RED spec** `scripts/docker-dev.test.mjs`: dev-stack start idempotence,
  pages 200 ×sample, edit→reload cycle, .vite never on NTFS (structural),
  container owns the port.

## TOC EXECUTION LEDGER — 2026-12-21 night (sostituzione secca shipped)

| ts | action | verdict | evidence |
|---|---|---|---|
| 21:40 | RED spec scripts/docker-dev.test.mjs first run | 🔴 RED genuine — exit 1, nothing existed | no Dockerfile/image/entry |
| 21:42 | Dockerfile multi-stage (base+dev, pnpm 9.15.9 baked, CMD boot chain) | ✅ built in 5s | image primebrick-website:dev |
| 21:43 | dev-stack entry website (3 shadow volumes rw + store, publish 4321) | ✅ | dev-stack.mjs:290-320 |
| 21:43 | enforcement: dev script → dev-refuse-host.mjs, predev killed | ✅ verified loud refusal in-session | pnpm run dev → [FATAL] teaching text |
| 21:45 | migration: zombie PID 194084 retired (dead weight, port already free), dev-stack start website | ✅ :4321 UP | dev-stack output |
| 21:47 | spec GREEN **6/6 in-session** (18.9s) | ✅ boot idempotent, pages 200, edit→visible 4.9s, structural volume proof, 3-cycle health, port ownership | spec-out.txt |
| 21:49 | regression suite round 1: 2 failures — vitest sweeping scripts/ + toolchain spec pinning the dead chain | diagnosed, cured | vitest-out.txt |
| 21:52 | contract migration: toolchain spec dev-pins → refusal contract; vitest exclude scripts/**; AGENTS.md dev row + lifecycle + dev-server section; rules/dev-server.md rewritten for the container world | ✅ | files in commit |
| 21:56 | regression suite round 2: **1207 passed / 0 failed** | ✅ FULL GREEN | vitest-out2.txt |
| 21:55 | prova del 9 browser (playwright MCP): /en/ title correct, /it/use-cases/tech-leader/ renders **7/7 canonical proofs in order**, zero console errors | ✅ end-user truth on the real stack | playwright session |
| — | ANOMALY (open, honest record): the first dev-stack container died once at ~21:47 after the spec's rapid edit cycles — no trace (--rm), cause undetermined. Suspects: Docker Desktop VM memory pressure (fleet + 1.7GB container) or a vite program-reload crash race. The replacement container survived the FULL vitest suite + browser session (7+ min under load). Not blocking — watch item; if recurrent, investigate memory limits/restart policy in dev-stack entries. | ⚠️ | ledger |

### Non-vacuity statement
The problem existed before: zombie PID 194084 was literally degraded
(process alive, zero responses) THIS EVENING on the host path — the disease
the lane cures, live. RED→GREEN verified in-session. The structural proof is
not behavioral luck: node_modules/.vite physically cannot be written by
Windows because the container writes it inside a Linux-native volume.

### Open items for the user / next turns
- vite-dev-hardening branch disposition (A/B/C) — in the docker world its
  marginal value is small; recommend closing unmerged or extracting the
  sentinel spec. User decides.
- Container memory/restart policy hardening IF the death anomaly recurs.
- Docs/agents surfaces in OTHER repos still teaching host dev for the
  website — out of this lane's scope, flag for consolidation lanes.

## LANE CLOSURE — 2026-12-21 night (user: "chiudi tutto e pusha tutto")

| action | verdict | evidence |
|---|---|---|
| finish feature/website-docker-dev → develop (--no-ff 16778ab), pushed | ✅ | develop carries the whole lane; branch deleted local+remote (merged, safe) |
| close feature/vite-dev-hardening UNMERGED (website repo) — user-authorized; value evaporated in the docker world, knowledge preserved in this ledger | ✅ | deleted local+remote (was 029f80b) |
| prova del 9 post-closure: container unaffected by the branch switches (develop now == lane content), /en/ /it/ /fr/ 200, zero residual reloads, Up 24+min continuous | ✅ | curl probes in-session |
| workspace repo NOT restructured — it is a shared lifeline: polyglot lanes are committing ledgers to its current branch RIGHT NOW. dev-stack entry + this plan are pushed and safe there. Hygiene of that repo's branching is a meta-topic for the consolidation lanes, not this lane. | noted | branch survey 2026-12-21 |

**LANE STATE: COMPLETE.** The zombie is dead by construction, the container is
the dev server, the work is durable on develop. Watch item stays: the single
container death anomaly (memory-pressure suspect).
