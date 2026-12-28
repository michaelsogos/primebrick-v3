#!/usr/bin/env node
/**
 * dev-stack — governed lifecycle for the Primebrick dev stack.
 *
 * The old dev-stack.ps1 spawned `cmd /c pnpm run dev` detached and forgot
 * the PID: its only "idempotency" was a non-atomic port check, so repeated
 * invocations accumulated zombie cmd→pnpm→node→bun trees that never died.
 *
 * This manager is actually idempotent:
 *   - every started service records a state file (pid + port + cmdline)
 *     in temp/dev/<name>.json — re-running `start` REUSES a live service,
 *     never spawns a duplicate;
 *   - a serialized lockfile prevents two concurrent invocations from
 *     racing the port check;
 *   - `stop` kills the whole process TREE (taskkill /T /F on Windows,
 *     killpg on posix) — no orphan grandchildren;
 *   - `status` shows tracked vs untracked; `reap` kills untracked
 *     primebrick dev processes (zombies from the old script).
 *
 * Usage:
 *   node dev-stack.mjs start [name...]   start all or named services
 *   node dev-stack.mjs stop [name...]    tree-kill tracked services
 *   node dev-stack.mjs restart [name...] stop + start
 *   node dev-stack.mjs status            table of tracked/untracked/ports
 *   node dev-stack.mjs logs <name> [--follow]  tail the canonical service log
 *   node dev-stack.mjs reap [--dry]      kill untracked primebrick dev procs
 *
 * Contract: docs/ai/dev-server.md — never duplicate, never kill
 * user-started processes, stack must survive the agent shell (detached).
 */
import { spawn, execFileSync, execSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync, unlinkSync, mkdirSync, openSync, closeSync, statSync, renameSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import net from 'node:net';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const STATE_DIR = resolve(ROOT, 'temp', 'dev');
const LOG_DIR = resolve(ROOT, 'temp', 'logs');
const LOCK = resolve(STATE_DIR, 'dev-stack.lock');
const isWin = process.platform === 'win32';

// virtiofs internal mount path for the workspace tree — Docker Desktop
// exposes the host filesystem inside the VM at /mnt/host/<drive-letter>/<path>
// and TRANSLATES Windows junctions into symlinks pointing at that same
// prefix. Mounting the tree at exactly this path makes every node_modules
// junction resolve inside the container byte-identically to the host
// (probe-ledgered, chancellor-docker-dev Parte B.2). On linux/mac clones
// symlinks are native-posix — the correct mount target is the path itself,
// which is exactly what this derivation returns. Clone-aware by construction:
// ROOT moves with the clone, never a hardcoded string.
function virtiofsRoot(hostPath) {
  const posix = hostPath.replace(/\\/g, '/');
  const m = posix.match(/^([A-Za-z]):(.*)/);
  if (!m) return posix;
  return `/mnt/host/${m[1].toLowerCase()}${m[2]}`;
}
const VIRTIOFS_ROOT = virtiofsRoot(ROOT);

const SERVICES = [
  // lancelot — the platform gateway (be-v3 copy strategy, arch-dynamic-port-fabric
  // R.25/R.26), docker-dev ONLY. User directives 2026-12-20: "BE MORTO;
  // IMPERITURAM MORTEM" — the be-v3 host entry died here, never to be
  // resurrected — and "LO LANCI DA DOCKER, SEMPRE": the gateway runs as a
  // prime-bricks container like the rest of the fleet. Same converged shape
  // as the bricks; the published 3001 keeps every consumer transparent
  // (vite proxy -> localhost:3001; bricks -> host.docker.internal:3001).
  { name: 'lancelot',    dir: resolve(ROOT, 'primebrick-us-v3/lancelot'),    port: 3001,
    docker: {
      image: 'primebrick-lancelot:dev',
      container: 'primebrick-lancelot-dev',
      network: 'primebrick-infra-net',
      mounts: [[ROOT, VIRTIOFS_ROOT, 'rw']],
      env: {
        DATABASE_URL: 'postgres://primebrick:primebrick_dev@primebrick-postgres-18:5432/primebrick',
        PRIMEBRICK_MIGRATION_TRUST: 'dev',
        PRIMEBRICK_DEV_CONTAINER: '1',
      },
      workdir: `${VIRTIOFS_ROOT}/primebrick-us-v3/lancelot`,
      cmd: `bun ${VIRTIOFS_ROOT}/primebrick-us-v3/scripts/dev-watch.mjs --cwd ${VIRTIOFS_ROOT}/primebrick-us-v3/lancelot --watch src,db-meta,${VIRTIOFS_ROOT}/primebrick-v3-sdk/src,${VIRTIOFS_ROOT}/primebrick-dal-v3/src,${VIRTIOFS_ROOT}/primebrick-v3-core/src,${VIRTIOFS_ROOT}/primebrick-decimal/src -- bun --conditions=development src/index.ts`,
      publish: [3001, 3001],
    } },
  { name: 'fe',          dir: resolve(ROOT, 'primebrick-fe-v3'),             port: 5173 },
  // herald — transactional communications, docker-dev ONLY (user directive
  // 2026-12-19: the WHOLE fleet migrates into containers, herald first —
  // lane arch-dynamic-port-fabric). Same converged shape as chancellor/kms:
  // one bind mount of the whole tree at the virtiofs path — node_modules
  // junctions resolve byte-identically (probe-ledgered). The host-process
  // path is dead: the brick's config rows are container-shaped, a host boot
  // finds loopback infra coordinates that do not exist.
  { name: 'herald',      dir: resolve(ROOT, 'primebrick-us-v3/herald'),      port: 3008,
    docker: {
      image: 'primebrick-herald:dev',
      container: 'primebrick-herald-dev',
      network: 'primebrick-infra-net',
      mounts: [[ROOT, VIRTIOFS_ROOT, 'rw']],
      env: {
        DATABASE_URL: 'postgres://primebrick:primebrick_dev@primebrick-postgres-18:5432/primebrick',
        // Migration-key trust is a property of the TARGET DATABASE, not of
        // the process shape (reference pattern: chancellor entry).
        PRIMEBRICK_MIGRATION_TRUST: 'dev',
        PRIMEBRICK_DEV_CONTAINER: '1',
        // Advertise truth (arch-dynamic-port-fabric R.11): the brick registers
        // the UNIVERSAL docker-dev address — reachable from the host AND from
        // fellow containers. localhost:<port> would be host-only truth and
        // actively wrong intra-fabric (from another container it is that
        // container's own loopback). Boot-construction env: the host-published
        // port mapping is unknowable from inside the container by construction.
        PRIMEBRICK_ADVERTISE_URL: 'http://host.docker.internal:3008',
      },
      workdir: `${VIRTIOFS_ROOT}/primebrick-us-v3/herald`,
      cmd: `bun ${VIRTIOFS_ROOT}/primebrick-us-v3/scripts/dev-watch.mjs --cwd ${VIRTIOFS_ROOT}/primebrick-us-v3/herald --watch src,db-meta,${VIRTIOFS_ROOT}/primebrick-v3-sdk/src,${VIRTIOFS_ROOT}/primebrick-dal-v3/src,${VIRTIOFS_ROOT}/primebrick-v3-core/src,${VIRTIOFS_ROOT}/primebrick-decimal/src -- bun --conditions=development src/index.ts`,
      publish: [3008, 3008],
    } },
  { name: 'nimue',  dir: resolve(ROOT, 'primebrick-us-v3/nimue'),     port: 3004,
    docker: {
      image: 'primebrick-nimue:dev',
      container: 'primebrick-nimue-dev',
      network: 'primebrick-infra-net',
      mounts: [[ROOT, VIRTIOFS_ROOT, 'rw']],
      env: {
        DATABASE_URL: 'postgres://primebrick:primebrick_dev@primebrick-postgres-18:5432/primebrick',
        PRIMEBRICK_MIGRATION_TRUST: 'dev',
        PRIMEBRICK_DEV_CONTAINER: '1',
        PRIMEBRICK_ADVERTISE_URL: 'http://host.docker.internal:3004',
      },
      workdir: `${VIRTIOFS_ROOT}/primebrick-us-v3/nimue`,
      cmd: `bun ${VIRTIOFS_ROOT}/primebrick-us-v3/scripts/dev-watch.mjs --cwd ${VIRTIOFS_ROOT}/primebrick-us-v3/nimue --watch src,db-meta,${VIRTIOFS_ROOT}/primebrick-v3-sdk/src,${VIRTIOFS_ROOT}/primebrick-dal-v3/src,${VIRTIOFS_ROOT}/primebrick-v3-core/src,${VIRTIOFS_ROOT}/primebrick-decimal/src -- bun --conditions=development src/index.ts`,
      publish: [3004, 3004],
    } },
  { name: 'kay'    ,  dir: resolve(ROOT, 'primebrick-us-v3/kay'),     port: 3005,
    docker: {
      image: 'primebrick-kay:dev',
      container: 'primebrick-kay-dev',
      network: 'primebrick-infra-net',
      mounts: [[ROOT, VIRTIOFS_ROOT, 'rw']],
      env: {
        DATABASE_URL: 'postgres://primebrick:primebrick_dev@primebrick-postgres-18:5432/primebrick',
        PRIMEBRICK_MIGRATION_TRUST: 'dev',
        PRIMEBRICK_DEV_CONTAINER: '1',
        PRIMEBRICK_ADVERTISE_URL: 'http://host.docker.internal:3005',
      },
      workdir: `${VIRTIOFS_ROOT}/primebrick-us-v3/kay`,
      cmd: `bun ${VIRTIOFS_ROOT}/primebrick-us-v3/scripts/dev-watch.mjs --cwd ${VIRTIOFS_ROOT}/primebrick-us-v3/kay --watch src,db-meta,${VIRTIOFS_ROOT}/primebrick-v3-sdk/src,${VIRTIOFS_ROOT}/primebrick-dal-v3/src,${VIRTIOFS_ROOT}/primebrick-v3-core/src,${VIRTIOFS_ROOT}/primebrick-decimal/src -- bun --conditions=development src/index.ts`,
      publish: [3005, 3005],
    } },
  // chancellor — jobs engine, docker-dev ONLY (chancellor-docker-dev lane,
  // user directive 2026-12-18: the container is the ONLY way of working —
  // the host-process path is dead, enforced in the brick's own scripts).
  // Same converged shape as kms: one bind mount of the whole tree at the
  // virtiofs path — node_modules junctions resolve byte-identically
  // (probe-ledgered). Always-on in dev — never persist, never waker-managed.
  { name: 'chancellor',  dir: resolve(ROOT, 'primebrick-us-v3/chancellor'),  port: 3006,
    docker: {
      image: 'primebrick-chancellor:dev',
      container: 'primebrick-chancellor-dev',
      network: 'primebrick-infra-net',
      mounts: [[ROOT, VIRTIOFS_ROOT, 'rw']],
      env: {
        DATABASE_URL: 'postgres://primebrick:primebrick_dev@primebrick-postgres-18:5432/primebrick',
        // Migration-key trust is a property of the TARGET DATABASE, not of
        // the process shape: the container is production-shaped (NODE_ENV=
        // production — sdk 0.0.0.0 bind) yet migrates the shared dev
        // database whose patches are dev-signed. Explicit posture — the
        // brick's allowedTrust reads it (reference pattern for the fleet).
        PRIMEBRICK_MIGRATION_TRUST: 'dev',
        // mounts the devwatch probe route (D7 hot-reload measurement) —
        // absent in every production shape, the surface does not exist there
        PRIMEBRICK_DEV_CONTAINER: '1',
        // Advertise truth — same converged shape as herald/avalon/crm/nimue:
        // since the gateway itself runs in a container (lancelot cutover
        // 2026-12-20), a localhost base_url is unreachable from inside the
        // gateway container. The omission pre-dates the cutover and only
        // became fatal there — ledgered drive S4 sighting.
        PRIMEBRICK_ADVERTISE_URL: 'http://host.docker.internal:3006',
      },
      workdir: `${VIRTIOFS_ROOT}/primebrick-us-v3/chancellor`,
      cmd: `bun ${VIRTIOFS_ROOT}/primebrick-us-v3/scripts/dev-watch.mjs --cwd ${VIRTIOFS_ROOT}/primebrick-us-v3/chancellor --watch src,db-meta,${VIRTIOFS_ROOT}/primebrick-v3-sdk/src,${VIRTIOFS_ROOT}/primebrick-dal-v3/src,${VIRTIOFS_ROOT}/primebrick-v3-core/src,${VIRTIOFS_ROOT}/primebrick-decimal/src -- bun --conditions=development src/index.ts`,
      publish: [3006, 3006],
    } },
  // crm — docker-dev ONLY (fleet wave, arch-dynamic-port-fabric). Same
  // converged shape as herald/chancellor. Host boot is dead: the config
  // rows are container-shaped since 20261219153000.
  { name: 'crm',         dir: resolve(ROOT, 'primebrick-us-v3/crm'),         port: 3007,
    docker: {
      image: 'primebrick-crm:dev',
      container: 'primebrick-crm-dev',
      network: 'primebrick-infra-net',
      mounts: [[ROOT, VIRTIOFS_ROOT, 'rw']],
      env: {
        DATABASE_URL: 'postgres://primebrick:primebrick_dev@primebrick-postgres-18:5432/primebrick',
        PRIMEBRICK_MIGRATION_TRUST: 'dev',
        PRIMEBRICK_DEV_CONTAINER: '1',
        PRIMEBRICK_ADVERTISE_URL: 'http://host.docker.internal:3007',
      },
      workdir: `${VIRTIOFS_ROOT}/primebrick-us-v3/crm`,
      cmd: `bun ${VIRTIOFS_ROOT}/primebrick-us-v3/scripts/dev-watch.mjs --cwd ${VIRTIOFS_ROOT}/primebrick-us-v3/crm --watch src,db-meta,${VIRTIOFS_ROOT}/primebrick-v3-sdk/src,${VIRTIOFS_ROOT}/primebrick-dal-v3/src,${VIRTIOFS_ROOT}/primebrick-v3-core/src,${VIRTIOFS_ROOT}/primebrick-decimal/src -- bun --conditions=development src/index.ts`,
      publish: [3007, 3007],
    } },
  { name: 'avalon',  dir: resolve(ROOT, 'primebrick-us-v3/avalon'),     port: 3009,
    docker: {
      image: 'primebrick-avalon:dev',
      container: 'primebrick-avalon-dev',
      network: 'primebrick-infra-net',
      mounts: [[ROOT, VIRTIOFS_ROOT, 'rw']],
      env: {
        DATABASE_URL: 'postgres://primebrick:primebrick_dev@primebrick-postgres-18:5432/primebrick',
        PRIMEBRICK_MIGRATION_TRUST: 'dev',
        PRIMEBRICK_DEV_CONTAINER: '1',
        PRIMEBRICK_ADVERTISE_URL: 'http://host.docker.internal:3009',
      },
      workdir: `${VIRTIOFS_ROOT}/primebrick-us-v3/avalon`,
      cmd: `bun ${VIRTIOFS_ROOT}/primebrick-us-v3/scripts/dev-watch.mjs --cwd ${VIRTIOFS_ROOT}/primebrick-us-v3/avalon --watch src,db-meta,${VIRTIOFS_ROOT}/primebrick-v3-sdk/src,${VIRTIOFS_ROOT}/primebrick-dal-v3/src,${VIRTIOFS_ROOT}/primebrick-v3-core/src,${VIRTIOFS_ROOT}/primebrick-decimal/src -- bun --conditions=development src/index.ts`,
      publish: [3009, 3009],
    } },
  { name: 'blaise',   dir: resolve(ROOT, 'primebrick-us-v3/blaise'),      port: 3010,
    docker: {
      image: 'primebrick-blaise:dev',
      container: 'primebrick-blaise-dev',
      network: 'primebrick-infra-net',
      mounts: [[ROOT, VIRTIOFS_ROOT, 'rw']],
      env: {
        DATABASE_URL: 'postgres://primebrick:primebrick_dev@primebrick-postgres-18:5432/primebrick',
        PRIMEBRICK_MIGRATION_TRUST: 'dev',
        PRIMEBRICK_DEV_CONTAINER: '1',
        PRIMEBRICK_ADVERTISE_URL: 'http://host.docker.internal:3010',
      },
      workdir: `${VIRTIOFS_ROOT}/primebrick-us-v3/blaise`,
      cmd: `bun ${VIRTIOFS_ROOT}/primebrick-us-v3/scripts/dev-watch.mjs --cwd ${VIRTIOFS_ROOT}/primebrick-us-v3/blaise --watch src,db-meta,${VIRTIOFS_ROOT}/primebrick-v3-sdk/src,${VIRTIOFS_ROOT}/primebrick-dal-v3/src,${VIRTIOFS_ROOT}/primebrick-v3-core/src,${VIRTIOFS_ROOT}/primebrick-decimal/src -- bun --conditions=development src/index.ts`,
      publish: [3010, 3010],
    } },
  // bedivere — security detection and anomaly custody, docker-dev ONLY
  // (security lane, arch-security-detection-alerting-breach-response task 11).
  // Same converged shape as the fleet: one bind mount of the whole tree.
  // Dormant-capable per zero-instance vision — detectors publish to durable
  // NATS queues; asleep bedivere loses nothing.
  { name: 'bedivere', dir: resolve(ROOT, 'primebrick-us-v3/bedivere'),   port: 3011,
    docker: {
      image: 'primebrick-bedivere:dev',
      container: 'primebrick-bedivere-dev',
      network: 'primebrick-infra-net',
      mounts: [[ROOT, VIRTIOFS_ROOT, 'rw']],
      env: {
        DATABASE_URL: 'postgres://primebrick:primebrick_dev@primebrick-postgres-18:5432/primebrick',
        PRIMEBRICK_MIGRATION_TRUST: 'dev',
        PRIMEBRICK_DEV_CONTAINER: '1',
        PRIMEBRICK_ADVERTISE_URL: 'http://host.docker.internal:3011',
      },
      workdir: `${VIRTIOFS_ROOT}/primebrick-us-v3/bedivere`,
      cmd: `bun ${VIRTIOFS_ROOT}/primebrick-us-v3/scripts/dev-watch.mjs --cwd ${VIRTIOFS_ROOT}/primebrick-us-v3/bedivere --watch src,db-meta,${VIRTIOFS_ROOT}/primebrick-v3-sdk/src,${VIRTIOFS_ROOT}/primebrick-dal-v3/src,${VIRTIOFS_ROOT}/primebrick-v3-core/src,${VIRTIOFS_ROOT}/primebrick-decimal/src -- bun --conditions=development src/index.ts`,
      publish: [3011, 3011],
    } },
  // kms — memory-mesh key custody, FIRST TypeScript brick on the docker-dev
  // standard (feature-field-security-fle T1, user directive 2026-12-18: the
  // container is the ONLY way of working — host-process dev does not exist).
  // One bind mount of the whole tree at the virtiofs path — node_modules
  // junctions resolve byte-identically (probe-ledgered). persist: the
  // container survives its own idle exit — scale-to-zero needs a stopped
  // container the waker can start, never a vanished one. KMS_FIXTURE=1 is
  // the dev outbox capture (mailbox stand-in) — never a production mode.
  { name: 'galahad',     dir: resolve(ROOT, 'primebrick-us-v3/galahad'),     port: 3100,
    docker: {
      image: 'primebrick-galahad:dev',
      container: 'primebrick-galahad',
      network: 'primebrick-infra-net',
      persist: true,
      mounts: [[ROOT, VIRTIOFS_ROOT, 'rw']],
      env: {
        DATABASE_URL: 'postgres://primebrick:primebrick_dev@postgres:5432/primebrick',
        KMS_FIXTURE: '1',
        // production socket shape without the production trust posture —
        // the published port is unreachable on a loopback bind by
        // construction (polyglot-platform deployment-shape variable).
        BIND_HOST: '0.0.0.0',
      },
      workdir: `${VIRTIOFS_ROOT}/primebrick-us-v3/galahad`,
      cmd: `bun ${VIRTIOFS_ROOT}/primebrick-us-v3/scripts/dev-watch.mjs --cwd ${VIRTIOFS_ROOT}/primebrick-us-v3/galahad --watch src,db-meta,${VIRTIOFS_ROOT}/primebrick-v3-sdk/src,${VIRTIOFS_ROOT}/primebrick-dal-v3/src,${VIRTIOFS_ROOT}/primebrick-v3-core/src,${VIRTIOFS_ROOT}/primebrick-decimal/src -- bun --conditions=development src/index.ts`,
      publish: [3100, 3100],
    } },
  // python dev-watch fixture — opt-in only: `start` without names skips
  // `optional` entries so the python demo never boots uninvited into the
  // user's stack; named start (`start py-dev-demo`) runs it explicitly.
  // W22 dev-container doctrine: python services run CONTAINERIZED on the
  // dev image — same machine as production by construction, host SAC and
  // native-dep drift are outside the brick's world. The container joins
  // primebrick-infra-net like every real deployment; sources arrive as
  // bind mounts reproducing the workspace layout under /ws so relative-path
  // self-mounting (parents[N] math) resolves unchanged inside.
  { name: 'py-dev-demo', dir: resolve(ROOT, 'primebrick-v3-sdk-py'), port: 3019, optional: true,
    docker: {
      image: 'primebrick-py-boilerplate:dev',
      container: 'primebrick-py-dev-demo',
      network: 'primebrick-infra-net',
      mounts: [[resolve(ROOT, 'primebrick-v3-sdk-py'), '/ws/primebrick-v3-sdk-py', 'rw']],
      env: { BIND_HOST: '0.0.0.0', PYTHONUNBUFFERED: '1', PYTHONDONTWRITEBYTECODE: '1', FORCE_COLOR: '1' },
      workdir: '/ws/primebrick-v3-sdk-py',
      cmd: 'python fixtures/dev-demo/dev_watch.py fixtures/dev-demo/src/main.py --watch fixtures/dev-demo/src:src',
      publish: [3019, 3019],
    } },
  // boilerplate — the python clone-source template turned permanent citizen
  // (option B, user decision 2026-12-18, arch-polyglot-python-microservices
  // §13.67): what you clone IS what runs. W-CONV.1 converged geometry (2026-12-27):
  // the SAME shape as every sibling brick — ONE whole-constellation mount at /ws,
  // zero bespoke /app+/libs layout, zero PYTHONPATH library injection: the brick's
  // own bootstrap resolves the sibling product libraries relatively (parents[4],
  // layout-independent). Internal brick: NO host port publish — traffic enters
  // through the gateway proxy with instance-pin selection (R4 doctrine); the
  // advertise is the intra-fabric container-DNS truth. Group prime-bricks-dev:
  // a lane development instance, never UAT.
  { name: 'boilerplate', dir: resolve(ROOT, 'primebrick-us-v3/py-boilerplate'), port: 3020, optional: true,
    docker: {
      image: 'primebrick-py-boilerplate:dev',
      container: 'boilerplate-py',
      network: 'primebrick-infra-net',
      group: 'prime-bricks-dev',
      mounts: [
        [ROOT, '/ws', 'rw'],
      ],
      env: {
        DATABASE_URL: 'postgres://primebrick:primebrick_dev@postgres:5432/primebrick',
        PRIMEBRICK_ADVERTISE_URL: 'http://boilerplate-py:3020',
        PYTHONPATH: '/ws/primebrick-us-v3/py-boilerplate/src',
        PYTHONUNBUFFERED: '1', PYTHONDONTWRITEBYTECODE: '1',
      },
      workdir: '/ws/primebrick-us-v3/py-boilerplate',
      cmd: 'python dev_watch.py -m boilerplate --watch src:db-meta',
    } },
  // rs-boilerplate — the rust clone-source template turned permanent citizen
  // (same fusion doctrine as the python citizen: what you clone IS what runs).
  // The compiled-language dev loop: whole-workspace /ws mount (the brick's
  // cargo path deps reach the sibling rs repos byte-identically to the host
  // layout), the target dir overlaid as a named volume (cargo's small-file
  // IO over a virtiofs bind mount would dominate the dev loop), the lane's
  // shared cargo registry volumes, and the polling watcher (fs events do not
  // propagate through Windows bind mounts — lane doctrine since W22).
  { name: 'rs-boilerplate', dir: resolve(ROOT, 'primebrick-us-v3/rs-boilerplate'), port: 3021, optional: true,
    docker: {
      image: 'primebrick-rs-boilerplate:dev',
      container: 'primebrick-rs-boilerplate',
      network: 'primebrick-infra-net',
      mounts: [
        [ROOT, '/ws', 'rw'],
        ['primebrick-rs-boilerplate-target', '/ws/primebrick-us-v3/rs-boilerplate/target', 'rw'],
        ['primebrick-rs-cargo-registry', '/usr/local/cargo/registry', 'rw'],
        ['primebrick-rs-cargo-git', '/usr/local/cargo/git', 'rw'],
      ],
      env: {
        NODE_ENV: 'production',
        DATABASE_URL: 'postgres://primebrick:primebrick_dev@postgres:5432/primebrick',
      },
      workdir: '/ws/primebrick-us-v3/rs-boilerplate',
      cmd: 'bash scripts/dev-watch.sh',
      publish: [3021, 3021],
    } },
  // website — the product site dev server, docker-dev ONLY (user decision
  // 2026-12-21: "sostituzione secca" — port 4321 belongs to the container,
  // the host dev path is dead). The zombie corruption (vite cache rewrite ×
  // Windows file-locking, vitejs/vite#22432) has no physical way to exist:
  // node_modules is a Linux-native named-volume shadow, never the NTFS tree.
  // The three shadow volumes are structural, never optional (probe ledger
  // infra-website-docker-dev P3/P8/P10, measured 2026-12-20):
  //   node_modules — in-container pnpm install lands Linux binaries here;
  //                  the host tree stays pure-Windows, never consumed
  //   .wrangler    — workerd SQLite dies on virtiofs (SQLITE_IOERR_SHMOPEN)
  //   .astro       — the dev.json instance lock + content caches are
  //                  per-container: the lock records a namespaced pid
  // No cmd: the image CMD owns the boot chain (install → lock-clean → exec
  // astro dev), exactly like the chancellor doctrine — dev-stack injects
  // the clone-aware root through the env contract.
  { name: 'website',     dir: resolve(ROOT, 'primebrick-v3-website'),        port: 4321,
    docker: {
      image: 'primebrick-website:dev',
      container: 'primebrick-website-dev',
      mounts: [
        [ROOT, VIRTIOFS_ROOT, 'rw'],
        ['primebrick-website-nm', `${VIRTIOFS_ROOT}/primebrick-v3-website/node_modules`, 'rw'],
        ['primebrick-website-wrangler', `${VIRTIOFS_ROOT}/primebrick-v3-website/.wrangler`, 'rw'],
        ['primebrick-website-astro', `${VIRTIOFS_ROOT}/primebrick-v3-website/.astro`, 'rw'],
        ['primebrick-pnpm-store', '/root/.local/share/pnpm/store', 'rw'],
      ],
      env: {
        WORKSPACE_ROOT_IN_CONTAINER: VIRTIOFS_ROOT,
      },
      publish: [4321, 4321],
    } },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const pad = (s, n) => String(s).padEnd(n).slice(0, n);

function stateFile(name) { return resolve(STATE_DIR, `${name}.json`); }
function readState(name) {
  try { return JSON.parse(readFileSync(stateFile(name), 'utf8')); } catch { return null; }
}
function writeState(name, st) {
  mkdirSync(STATE_DIR, { recursive: true });
  writeFileSync(stateFile(name), JSON.stringify(st, null, 2));
}
function clearState(name) { try { unlinkSync(stateFile(name)); } catch {} }

/** Whole live process table, one shot: [{pid,ppid,name,cmdline}] */
function processTable() {
  try {
    // Two corruption layers, both fixed inside PowerShell (verified live
    // 2026-12-08 — MSYS2 bash.exe cmdlines carry newlines + box-drawing
    // glyphs):
    //  1. raw \x00-\x1f chars in real cmdlines — ConvertTo-Json emits them
    //     verbatim (PS 5.1 never escapes control chars) → -replace strips
    //     them at the source, while the .NET string is still exact;
    //  2. piped stdout uses the OEM codepage (cp850/437) — glyphs like →/─
    //     re-encode to single bytes (0x1A…) that node decodes as control
    //     chars → OutputEncoding forced to UTF-8 so bytes match chars.
    // Without both, JSON.parse throws and the whole table silently degraded
    // to [] — every detection (launcher poll, pidAlive, reap) blind.
    const out = execFileSync('powershell', ['-NoProfile', '-Command',
      `[Console]::OutputEncoding=[Text.Encoding]::UTF8; Get-CimInstance Win32_Process | Select-Object ProcessId,ParentProcessId,Name,@{n='CommandLine';e={($_.CommandLine -replace '[\\x00-\\x1f]',' ')}} | ConvertTo-Json -Compress`],
      { encoding: 'utf8', timeout: 20000, windowsHide: true });
    const rows = JSON.parse(out || '[]');
    return (Array.isArray(rows) ? rows : [rows]).map((r) => ({
      pid: r.ProcessId, ppid: r.ParentProcessId, name: r.Name, cmd: r.CommandLine || '',
    }));
  } catch {
    return [];
  }
}

/** PID of the process LISTENING on a TCP port, or null */
function portOwner(port) {
  try {
    const out = execFileSync('powershell', ['-NoProfile', '-Command',
      `$c = Get-NetTCPConnection -LocalPort ${port} -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1; if ($c) { $c.OwningProcess }`],
      { encoding: 'utf8', timeout: 15000, windowsHide: true }).trim();
    const pid = parseInt(out, 10);
    return Number.isFinite(pid) && pid > 0 ? pid : null;
  } catch { return null; }
}

/** Is the TCP port accepting connections right now? */
function portOpen(port) {
  return new Promise((res) => {
    const s = net.connect(port, '127.0.0.1');
    s.once('connect', () => { s.destroy(); res(true); });
    s.once('error', () => res(false));
    s.setTimeout(1500, () => { s.destroy(); res(false); });
  });
}

function pidAlive(pid, procs) {
  return procs ? procs.some((p) => p.pid === pid) : processTable().some((p) => p.pid === pid);
}

function stripAnsi(text) {
  return text.replace(/\u001b\[[0-9;]*m/g, '');
}

function logSize(log) {
  try { return statSync(log).size; } catch { return 0; }
}

function readLogChunk(log, offset = 0) {
  try {
    if (!existsSync(log)) return '';
    const buf = readFileSync(log);
    if (buf.length < offset) offset = 0; // tee truncates the log on each boot
    if (buf.length <= offset) return '';
    return stripAnsi(buf.subarray(offset).toString('utf8'));
  } catch { return ''; }
}

function tailText(text, lines = 80) {
  const rows = stripAnsi(text).split(/\r?\n/).filter((line, i, arr) => line.length || i < arr.length - 1);
  return rows.slice(-lines).join('\n').trimEnd();
}

function tailLog(log, lines = 80) {
  try { return existsSync(log) ? tailText(readFileSync(log, 'utf8'), lines) : ''; } catch { return ''; }
}

const FATAL_LOG_PATTERNS = [
  /ELIFECYCLE/i,
  /Command failed with exit code/i,
  /svelte-check found [1-9]\d* errors/i,
  /EADDRINUSE/i,
  /Unhandled(?: Promise)? Rejection/i,
  /Fatal error/i,
];
const WARNING_LOG_PATTERN = /(^|\s)(?:warn|warning|deprecated|experimental)(?::|\s|$)/i;

function scanLogFindings(text) {
  const lines = stripAnsi(text).split(/\r?\n/);
  const fatalIndex = lines.findIndex((line) => FATAL_LOG_PATTERNS.some((re) => re.test(line)));
  const warnings = lines.filter((line) => WARNING_LOG_PATTERN.test(line)).slice(-6);
  if (fatalIndex < 0) return { fatal: null, warnings };
  const start = Math.max(0, fatalIndex - 5);
  const end = Math.min(lines.length, fatalIndex + 8);
  return {
    fatal: {
      line: lines[fatalIndex],
      excerpt: lines.slice(start, end).join('\n').trim(),
    },
    warnings,
  };
}

function fatalLogFinding(log, offset) {
  const findings = scanLogFindings(readLogChunk(log, offset));
  return findings.fatal ? { ...findings.fatal, warnings: findings.warnings } : null;
}

function formatStartupWarnings(warnings) {
  if (!warnings.length) return '';
  return '\nWARNINGS in startup output — inspect before proceeding:\n' + warnings.join('\n');
}

/** Kill a whole process tree rooted at pid. */
function killTree(pid) {
  try {
    if (isWin) execFileSync('taskkill', ['/PID', String(pid), '/T', '/F'], { stdio: 'ignore', timeout: 15000 });
    else process.kill(-pid, 'SIGKILL'); // detached spawn = own pgid on posix
    return true;
  } catch { return false; }
}

// ── docker backend (W22 dev-container doctrine) ──────────────────────────
// A docker-backed service is tracked by BOTH the launcher pid (the headed
// window teeing `docker run` output into the canonical log, exactly like
// process services) AND the container name — the truth of "alive" is the
// container state, because a killed client never stops the container and a
// dead container leaves the window hanging on Read-Host.
function dockerReady() {
  try { execFileSync('docker', ['version', '--format', '{{.Server.Version}}'], { stdio: 'pipe', timeout: 10000, windowsHide: true }); return true; } catch { return false; }
}
function dockerImageExists(image) {
  try { execFileSync('docker', ['image', 'inspect', image], { stdio: 'pipe', timeout: 10000, windowsHide: true }); return true; } catch { return false; }
}
function dockerContainerRunning(name) {
  try {
    return execFileSync('docker', ['inspect', '-f', '{{.State.Running}}', name],
      { encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'], timeout: 10000, windowsHide: true }).trim() === 'true';
  } catch { return false; }
}
function dockerContainerExists(name) {
  try { execFileSync('docker', ['inspect', name], { stdio: 'pipe', timeout: 10000, windowsHide: true }); return true; } catch { return false; }
}
function dockerRmForce(name) {
  try { execFileSync('docker', ['rm', '-f', name], { stdio: 'pipe', timeout: 15000, windowsHide: true }); return true; } catch { return false; }
}
/** The `docker run` command line for a docker-backed service entry. */
function dockerRunCommand(svc) {
  const d = svc.docker;
  const toPosix = (p) => p.replace(/\\/g, '/');
  // persist entries keep their container after exit — scale-to-zero services
  // must exist in the stopped state or the waker has nothing to start.
  const parts = d.persist
    ? ['docker', 'run', '--name', d.container]
    : ['docker', 'run', '--rm', '--name', d.container];
  // Docker Desktop grouping (user directive 2026-12-19): brick containers carry
  // the compose-project label 'prime-bricks' so the dashboard groups the fleet —
  // infra services live in the sibling group 'prime-infra' (be-v3 infra compose).
  // The label is grouping metadata only — no compose manages these containers.
  parts.push('--label', `com.docker.compose.project=${d.group ?? 'prime-bricks'}`);
  if (d.network) parts.push('--network', d.network);
  if (d.publish) parts.push('-p', `${d.publish[0]}:${d.publish[1]}`);
  for (const [host, cont, mode] of d.mounts ?? []) parts.push('-v', `${toPosix(host)}:${cont}:${mode ?? 'ro'}`);
  // FORCE_COLOR always inside the container (user directive 2026-12-21): stdout
  // is a pipe through docker attach — without the explicit hint bun/chalk
  // disables colors. NOT ssh: the output path never crosses ssh; the measured
  // truth was the missing -e forwarding (host env never enters containers).
  parts.push('-e', 'FORCE_COLOR=1');
  for (const [k, v] of Object.entries(d.env ?? {})) parts.push('-e', `${k}=${v}`);
  if (d.workdir) parts.push('-w', d.workdir);
  parts.push(d.image);
  if (d.cmd) parts.push(d.cmd);
  return parts.join(' ');
}

/** Serialized section — stale locks (dead holder) are stolen. */
async function withLock(fn) {
  mkdirSync(STATE_DIR, { recursive: true });
  const deadline = Date.now() + 30000;
  for (;;) {
    try {
      const fd = openSync(LOCK, 'wx');
      writeFileSync(fd, String(process.pid)); closeSync(fd);
      break;
    } catch {
      // Lock held — steal it if the holder is dead or older than 2 min.
      try {
        const holder = parseInt(readFileSync(LOCK, 'utf8'), 10);
        const stale = !Number.isFinite(holder) || !pidAlive(holder) ||
          Date.now() - (await import('node:fs')).statSync(LOCK).mtimeMs > 120000;
        if (stale) { try { unlinkSync(LOCK); } catch {} continue; }
      } catch { continue; }
      if (Date.now() > deadline) throw new Error('dev-stack: lock wait timeout');
      await sleep(250);
    }
  }
  try { return await fn(); } finally { try { unlinkSync(LOCK); } catch {} }
}

/** One tracked service start — assumes lock held. Returns a status line. */
async function startOne(svc, procs) {
  const st = readState(svc.name);
  if (svc.docker) {
    // docker backend: the container is the truth of "alive", never the
    // launcher window. Prechecks fail honestly before any window opens.
    if (!dockerReady()) {
      return `${pad(svc.name, 12)} FAILED — docker CLI/daemon unreachable (is Docker Desktop running?)`;
    }
    if (!dockerImageExists(svc.docker.image)) {
      return `${pad(svc.name, 12)} FAILED — image '${svc.docker.image}' missing — build it first (dev-container doctrine: one Dockerfile, dev target)`;
    }
    if (dockerContainerRunning(svc.docker.container)) {
      return `${pad(svc.name, 12)} already running (container ${svc.docker.container}, :${svc.port})`;
    }
    dockerRmForce(svc.docker.container); // stopped leftover — never trust --rm alone
    if (st && pidAlive(st.pid, procs)) killTree(st.pid); // zombie window of a dead container
  } else if (st && pidAlive(st.pid, procs)) {
    return `${pad(svc.name, 12)} already running (pid ${st.pid}, :${svc.port})`;
  }
  if (st) clearState(svc.name); // stale record — dead pid

  const owner = portOwner(svc.port);
  if (owner) {
    return `${pad(svc.name, 12)} port ${svc.port} held by FOREIGN pid ${owner} — not started (resolve owner per dev-server.md)`;
  }

  mkdirSync(LOG_DIR, { recursive: true });
  const log = resolve(LOG_DIR, `${svc.name}.log`);
  const previousLog = resolve(LOG_DIR, `${svc.name}.prev.log`);
  try { if (existsSync(log)) renameSync(log, previousLog); } catch {}
  const bootLogOffset = 0;
  // windowsVerbatimArguments + no inner quotes: Node's own escaping of
  // embedded quotes makes `cmd /c` exit instantly and silently (verified
  // empirically). Stack paths contain no spaces — fail loudly if that
  // ever changes instead of quoting around it.
  if (/[\s"]/.test(svc.dir) || /[\s"]/.test(log)) {
    return `${pad(svc.name, 12)} path contains spaces/quotes — not started (fix paths, quoting unsupported)`;
  }
  // Headed windows (user preference): `start "TITLE"` is the Windows-native
  // way to open a named, visible console window — node-detached powershell
  // dies instantly in this environment (verified: cmd detached works,
  // powershell detached does not). A per-service launcher .ps1 + -File is
  // required because `-Command`/redirected stdin exits immediately too.
  // Tee-Object shows live output in the window AND keeps the log file for
  // diagnosis; the window stays open on non-zero exit (Read-Host).
  const launcher = resolve(STATE_DIR, `${svc.name}.ps1`);
  // UTF-8 BOM is REQUIRED: Windows PowerShell 5.1 reads BOM-less .ps1
  // files as ANSI (Windows-1252) — the em-dash mojibakes into the title.
  // Stream recipe (all empirically verified):
  // - Everything downstream of powershell stays in cmd at BYTE level:
  //   `2>&1` merge inside cmd (PS's own merge wraps stderr lines in
  //   NativeCommandError dumps), `tee.exe` (resolution: see ensureTee —
  //   NOT on machine PATH) writes raw UTF-8+ANSI to the log AND passes
  //   it to the console untouched —
  //   Tee-Object writes UTF-16 and pipes kill TTY-color detection.
  // - `chcp 65001` + [Console]::OutputEncoding: the spawned console's
  //   codepage is 850/1252 → UTF-8 output mojibakes (ÔÇö for —).
  // - FORCE_COLOR keeps ANSI on through the pipe.
  // - UTF-8 BOM above: PS 5.1 reads BOM-less .ps1 as ANSI.
  // docker backend: the exact same headed-window + tee recipe carries the
  // attached `docker run` output — node spawns docker.exe directly so no
  // MSYS path translation ever enters the picture (unlike Git bash -v usage).
  const runCmd = svc.docker ? dockerRunCommand(svc) : (svc.cmd ?? 'pnpm run dev');
  writeFileSync(launcher,
    `﻿$host.ui.RawUI.WindowTitle='${svc.name.toUpperCase()} — primebrick'\r\n` +
    `Set-Location '${svc.dir}'\r\n` +
    `$env:FORCE_COLOR='1'\r\n` +
    // per-service env (non-docker services) — harness-mode variables like
    // KMS_FIXTURE belong to the dev harness, never to the service .env.
    Object.entries(svc.env ?? {}).map(([k, v]) => `$env:${k}='${String(v).replace(/'/g, "''")}'\r\n`).join('') +
    `[Console]::OutputEncoding = [Text.Encoding]::UTF8\r\n` +
    `cmd /c "chcp 65001 >nul & ${runCmd} 2>&1 | tee.exe ${log}"\r\n`);
  // auto-close per user directive 2026-12-21: no Read-Host — the window dies
  // with the process; error evidence lives in the log file (temp/logs),
  // never on the user's desktop.
  let child;
  if (isWin) {
    // `start` returns immediately — the real service root is the powershell
    // whose cmdline contains our unique launcher path; find it by polling.
    spawn('cmd.exe', ['/c', `start "${svc.name.toUpperCase()} — primebrick" powershell -NoProfile -ExecutionPolicy Bypass -File ${launcher}`],
      { stdio: 'ignore', windowsVerbatimArguments: true }).unref();
    child = null;
    for (let i = 0; i < 40 && !child; i++) {
      await sleep(250);
      const p = processTable().find((x) => /powershell\.exe$/i.test(x.name) && x.cmd.includes(launcher));
      if (p) child = { pid: p.pid };
    }
    if (!child) return `${pad(svc.name, 12)} FAILED — powershell -File never appeared (launcher ${launcher})`;
  } else {
    const envPrefix = Object.entries(svc.env ?? {}).map(([k, v]) => `${k}='${String(v).replace(/'/g, "'\\''")}'`).join(' ');
    child = spawn('sh', ['-c', `cd "${svc.dir}" && ${envPrefix ? envPrefix + ' ' : ''}${runCmd} > "${log}" 2>&1`],
      { detached: true, stdio: 'ignore' });
    child.unref();
  }

  writeState(svc.name, {
    pid: child.pid, port: svc.port, dir: svc.dir,
    cmd: runCmd, started_at: new Date().toISOString(), log,
    ...(svc.docker ? { backend: 'docker', container: svc.docker.container } : {}),
  });

  // Wait for the port (up to 30s), but never treat the port as the primary
  // evidence. The canonical log is scanned continuously; fatal predev/boot
  // output is a hard failure even while the headed wrapper remains alive on
  // Read-Host. Only bytes appended after this start are classified, so stale
  // failures from a previous boot do not poison the new one.
  for (let i = 0; i < 60; i++) {
    const fatal = fatalLogFinding(log, bootLogOffset);
    if (fatal) {
      return pad(svc.name, 12) + ' FAILED — fatal startup output in canonical log ' + log + ':\n' + fatal.excerpt;
    }
    if (await portOpen(svc.port)) {
      const bootFindings = scanLogFindings(readLogChunk(log, bootLogOffset));
      return pad(svc.name, 12) + ' started pid ' + child.pid + ' — :' + svc.port + ' UP  (log: ' + log + ')' + formatStartupWarnings(bootFindings.warnings);
    }
    if (!pidAlive(child.pid)) {
      clearState(svc.name);
      const excerpt = tailLog(log, 60);
      return pad(svc.name, 12) + ' FAILED — spawned pid ' + child.pid + ' exited early (canonical log ' + log + ')' + (excerpt ? '\n' + excerpt : '');
    }
    await sleep(500);
  }
  const fatal = fatalLogFinding(log, bootLogOffset);
  const excerpt = tailLog(log, 60);
  if (fatal) {
    return pad(svc.name, 12) + ' FAILED — fatal startup output in canonical log ' + log + ':\n' + fatal.excerpt;
  }
  return pad(svc.name, 12) + ' started pid ' + child.pid + ' — :' + svc.port + ' not listening yet after 30s — NO silent boot assumption; inspect canonical log ' + log + (excerpt ? '\n--- last log lines ---\n' + excerpt : '\n(log file missing or empty)');
}

async function stopOne(svc) {
  const st = readState(svc.name);
  if (svc.docker) {
    // docker backend: killing the launcher tree alone never stops the
    // container — the rm -f is the real stop, the tree-kill only closes
    // the headed window. Works even with no state file (leftover container).
    const removed = dockerRmForce(svc.docker.container);
    const hadPid = st && pidAlive(st.pid);
    if (hadPid) killTree(st.pid);
    clearState(svc.name);
    for (let i = 0; i < 20 && await portOpen(svc.port); i++) await sleep(300);
    if (!removed && !hadPid) return `${pad(svc.name, 12)} nothing to stop — no container, no launcher`;
    return `${pad(svc.name, 12)} stopped (container ${svc.docker.container} ${removed ? 'removed' : 'was absent'}${hadPid ? ' + launcher tree killed' : ''})`;
  }
  if (!st) return `${pad(svc.name, 12)} no state — not managed (nothing to stop)`;
  if (!pidAlive(st.pid)) { clearState(svc.name); return `${pad(svc.name, 12)} pid ${st.pid} already dead — state cleared`; }
  killTree(st.pid);
  clearState(svc.name);
  for (let i = 0; i < 20 && await portOpen(svc.port); i++) await sleep(300);
  return `${pad(svc.name, 12)} stopped (tree pid ${st.pid} killed)`;
}

async function cmdLogs(services, follow) {
  const offsets = new Map();
  for (const svc of services) {
    const st = readState(svc.name);
    const log = st?.log || resolve(LOG_DIR, `${svc.name}.log`);
    console.log(`--- ${svc.name} canonical log: ${log} ---`);
    if (!existsSync(log)) {
      console.log('(missing)');
      offsets.set(svc.name, { log, offset: 0 });
      continue;
    }
    const text = tailLog(log, 80);
    console.log(text || '(empty)');
    offsets.set(svc.name, { log, offset: logSize(log) });
  }
  if (!follow) return;
  for (;;) {
    for (const svc of services) {
      const cur = offsets.get(svc.name);
      const chunk = readLogChunk(cur.log, cur.offset);
      if (chunk) {
        const nl = String.fromCharCode(10);
        process.stdout.write(chunk.endsWith(nl) ? chunk : chunk + nl);
        cur.offset = logSize(cur.log);
      }
    }
    await sleep(1000);
  }
}

async function cmdStatus() {
  const procs = processTable();
  for (const s of SERVICES) {
    const st = readState(s.name);
    const alive = st && pidAlive(st.pid, procs);
    const owner = portOwner(s.port);
    const ownerP = owner ? procs.find((p) => p.pid === owner) : null;
    const tag = s.docker
      ? dockerContainerRunning(s.docker.container) ? `TRACKED ctr ${s.docker.container}` : st || owner ? `UNTRACKED${owner ? ` pid ${owner}` : ' container'}` : 'down'
      : st && alive ? `TRACKED pid ${st.pid}` : st ? 'STALE state' : owner ? `UNTRACKED pid ${owner}` : 'down';
    const who = ownerP ? ` (${ownerP.name}: ${ownerP.cmd.slice(0, 60)})` : '';
    console.log(`  ${pad(s.name, 12)} :${s.port}  ${pad(tag, 34)}${who}`);
  }
  // v1.2 — la sezione spec-env: le fixture di misura sono visibili sempre,
  // anche da spente — l'ambiente che non si vede e' l'ambiente che si scorda.
  try {
    const { specEnvStatus } = await import('./dev-stack-uat.mjs');
    console.log('  spec-env (fixture misura — dev-stack start/stop spec-env):');
    for (const line of specEnvStatus()) console.log(line);
  } catch { /* il modulo spec-env e' best-effort nello status legacy */ }
  // prime-infra — il substrato permanente della macchina (compose family in
  // primebrick-workspace/infra/, casa canonica ratificata 2026-12-28). Lo
  // status lo vede sempre: l'infrastruttura che non si vede si scorda.
  console.log('  infra (substrato — docker compose -f infra/docker-compose.postgres.yml):');
  for (const line of infraStatus()) console.log(line);
}

/** I container della famiglia compose prime-infra — visibili per label,
 *  anche spenti: lo stato fermo e' un fatto, non un'assenza. */
function infraStatus() {
  let out;
  try {
    out = execFileSync('docker', ['ps', '-a', '--filter', 'label=com.docker.compose.project=prime-infra',
      '--format', '{{.Names}}\t{{.Status}}'], { encoding: 'utf8', timeout: 15000, stdio: ['ignore', 'pipe', 'ignore'] });
  } catch { return ['    (docker non raggiungibile)']; }
  if (!out.trim()) return ['    (nessun container infra — famiglia mai avviata su questa macchina)'];
  return out.trim().split('\n').sort().map((line) => {
    const [name, ...rest] = line.split('\t');
    return '    ' + name + ': ' + rest.join(' ');
  });
}

/**
 * Ancestor classification, per docs/ai/dev-server.md: a chain that reaches
 * a live terminal under the IDE means USER-STARTED — never reaped.
 */
function ownerClass(pid, procs) {
  const byPid = new Map(procs.map((p) => [p.pid, p]));
  const DEV = /^(cmd|node|bun|sh|bash|pnpm|deno)\.exe$/i;
  const IDE = /code|windsurf|devin|windowsterminal|wt\.exe|ptyhost/i;
  let cur = byPid.get(pid);
  let root = cur && DEV.test(cur.name) ? cur : null;
  const seen = new Set();
  const chain = new Set([pid]);
  while (cur && !seen.has(cur.ppid)) {
    seen.add(cur.ppid);
    const p = byPid.get(cur.ppid);
    if (!p) break;                     // parent dead/exited → detached orphan
    chain.add(p.pid);
    if (IDE.test(p.name) || IDE.test(p.cmd)) return { klass: 'user', root, chain };
    if (DEV.test(p.name)) root = p;    // keep walking: highest dev-chain root
    cur = p;
  }
  return { klass: 'orphan', root: root || cur, chain };
}

/** Zombies: dev processes we have no state file for — cmdline-matched,
 *  plus whatever holds a service port (bun --hot uses a relative cmdline
 *  with no repo path, so ports are the reliable key). */
function findZombies(procs) {
  const tracked = new Set(SERVICES.map((s) => readState(s.name)?.pid).filter(Boolean));
  const byCmd = new Set();
  const pat = /primebrick[\\/].*(pnpm[^\n]*\bdev|dev-hot\.mjs|--hot\s|tsx[^\n]*watch|vite\b|dev_watch\.py)|pnpm[^\n]*\bdev\b|dev_watch\.py/i;
  const candidates = procs.filter((p) => pat.test(p.cmd) && !tracked.has(p.pid));
  const classified = new Map();
  for (const p of candidates) {
    const c = ownerClass(p.pid, procs);
    if (c.chain && [...c.chain].some((q) => tracked.has(q))) continue; // inside a tracked tree
    if (c.klass === 'orphan' && c.root) byCmd.add(c.root.pid);
    if (c.klass === 'user') classified.set(p.pid, 'user');
  }
  // Port owners of managed ports — untracked → walk to their dev root.
  // The listener (bun/node) is never the tracked root itself — the
  // tracked cmd.exe root is an ANCESTOR: skip only if the chain hits it.
  for (const s of SERVICES) {
    const owner = portOwner(s.port);
    if (!owner || tracked.has(owner)) continue;
    const c = ownerClass(owner, procs);
    if (c.chain && [...c.chain].some((p) => tracked.has(p))) continue; // ours
    if (c.klass === 'user') { classified.set(owner, 'user'); continue; }
    if (c.root) byCmd.add(c.root.pid);
  }
  const roots = procs.filter((p) => byCmd.has(p.pid));
  const users = procs.filter((p) => classified.has(p.pid));
  return { roots, users };
}

async function cmdReap(dry) {
  const procs = processTable();
  const { roots, users } = findZombies(procs);
  for (const u of users) console.log(`  USER-STARTED pid ${u.pid} ${u.name} — kept (chain reaches IDE terminal)`);
  if (!roots.length) { if (!users.length) console.log('  no untracked primebrick dev processes'); return; }
  console.log(`  ${roots.length} zombie root tree(s):`);
  for (const r of roots) console.log(`    pid ${r.pid}  ${r.name}  ${r.cmd.slice(0, 90)}`);
  if (dry) { console.log('  --dry: nothing killed'); return; }
  for (const r of roots) {
    killTree(r.pid);
    console.log(`  killed tree pid ${r.pid}`);
  }
}

// tee.exe is NOT on the machine PATH — it exists only in Git usr/bin.
// It resolves when the launch chain descends from Git Bash, which injects
// usr/bin into every Windows child's PATH. A launch from pure PowerShell/
// cmd dooms every service window to instant death ("tee.exe non
// riconosciuto") + a Read-Host hang that looks like a slow boot
// (diagnosed 2026-11-27). Probe BEFORE spawning: if tee is missing from
// PATH but Git's well-known install exists, prepend it to our own PATH —
// every spawned window inherits it. If neither resolves, fail fast before
// opening doomed windows (docs/ai/dev-server.md — "Launch context").
/** Scan substrate ensure (user directive 2026-12-23: "WARMUP AUTOMATICO
 *  SEMPRE, MAI DISATTIVARLO IN DEV"): the L3 ClamAV pipeline must exist in
 *  dev without provisioning ceremonies — waker running, avscan container
 *  present (running or stopped, both legal), both images built. When every
 *  piece is in place the cost is four fast docker probes and we skip;
 *  anything missing invokes provision-avscan.mjs (idempotent,
 *  compose-reconciling — it owns image builds and the prime-infra group).
 *  Failure is loud, never silent: with L3 enabled an unprovisioned
 *  substrate strands every upload in scan-pending forever. */
function ensureScanSubstrate() {
  const probe = (a) => {
    try { return execFileSync('docker', a, { encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'], timeout: 15000, windowsHide: true }).trim(); }
    catch { return null; }
  };
  const wakerRunning = probe(['inspect', '-f', '{{.State.Running}}', 'primebrick-waker']) === 'true';
  const avscanExists = probe(['inspect', '-f', '{{.State.Status}}', 'primebrick-avscan']) !== null;
  const imagesPresent = probe(['image', 'inspect', 'primebrick-waker:dev']) !== null && probe(['image', 'inspect', 'primebrick-avscan:dev']) !== null;
  if (wakerRunning && avscanExists && imagesPresent) return;
  console.log('  scan-substrate: pieces missing — invoking provision-avscan.mjs (idempotent self-heal)');
  try {
    execFileSync('node', [resolve(ROOT, 'primebrick-us-v3/scripts/provision-avscan.mjs')], { stdio: 'inherit', windowsHide: true });
  } catch (err) {
    console.error(`  scan-substrate provisioning FAILED — uploads will strand in scan-pending: ${err.message}`);
  }
}

function ensureTee() {
  if (!isWin) return;
  try {
    execFileSync('where.exe', ['tee.exe'], { stdio: 'pipe' });
    return; // on PATH — nothing to do
  } catch { /* not on PATH — try the fallback */ }
  const gitBin = 'C:\\Program Files\\Git\\usr\\bin';
  if (existsSync(gitBin + '\\tee.exe')) {
    const key = Object.keys(process.env).find((k) => k.toUpperCase() === 'PATH') || 'PATH';
    process.env[key] = gitBin + ';' + (process.env[key] || '');
    return;
  }
  console.error(`FATAL: tee.exe not found on PATH nor at ${gitBin} — service windows pipe through tee.exe. Install Git for Windows or launch from a Git Bash chain (docs/ai/dev-server.md — "Launch context"). Nothing was started.`);
  process.exit(1);
}

const [cmd = 'status', ...rawArgs] = process.argv.slice(2);
const flags = new Set(rawArgs.filter((a) => a.startsWith('--')));
const args = rawArgs.filter((a) => !a.startsWith('--'));

// ── v1.1 dispatch (arch-devstack-uat-naming DESIGN v1.1) — intercepts BEFORE
// the legacy service validation: the lane command's second argument is a lane
// SLUG, never a service name — validating it against SERVICES killed every
// invocation with "unknown service(s)" before the command could even start
// (measured dead-on-arrival 2026-12-28: `lane herald drivex` — the documented
// example — never reached cmdLane). Doctrine: bare `start` acts on NOTHING —
// it teaches. The UAT pipeline is explicit-only (`--uat`); lane instances are
// a dedicated command; machine-dev brick shape is dead (machine checkouts are
// the develop photocopy serving UAT only — development lives in lanes).
if (cmd === 'lane') {
  const { cmdLane } = await import('./dev-stack-uat.mjs');
  await cmdLane(args[0], args[1]);
  process.exit(0);
}
// v1.2 — spec-env: le fixture di supporto alle spec (nats-lifecycle oggi,
// estensibile per dati). Intercettato prima della validazione servizi perche'
// 'spec-env' non e' un brick — e' l'ambiente di misura governato.
if (args[0] === 'spec-env' && (cmd === 'start' || cmd === 'stop' || cmd === 'restart')) {
  const { cmdSpecEnvStart, cmdSpecEnvStop } = await import('./dev-stack-uat.mjs');
  if (cmd === 'stop') await cmdSpecEnvStop();
  else await cmdSpecEnvStart();
  process.exit(0);
}
if (flags.has('--uat')) {
  const { cmdUatStart, cmdUatStop } = await import('./dev-stack-uat.mjs');
  if (cmd === 'stop') await cmdUatStop(args);
  else if (cmd === 'start' || cmd === 'restart') await cmdUatStart(args);
  else { console.error(`--uat non si applica a '${cmd}' — vale per start/stop/restart`); process.exit(1); }
  process.exit(0);
}
if ((cmd === 'start' || cmd === 'restart') && args.length === 0) {
  const { printGuidance } = await import('./dev-stack-uat.mjs');
  printGuidance();
  process.exit(0);
}
if ((cmd === 'start' || cmd === 'restart') && args.some((a) => SERVICES.find((s) => s.name === a)?.docker)) {
  const dead = args.filter((a) => SERVICES.find((s) => s.name === a)?.docker);
  console.error(`RIFIUTO — la forma machine-dev dei brick e' morta (arch-devstack-uat-naming v1.1): ${dead.join(', ')}`);
  console.error('i checkout macchina servono solo la UAT. Per la UAT: dev-stack start --uat — per lo sviluppo: dev-stack lane <brick> <slug>');
  process.exit(2);
}

// Docker-aware surface for lane/UAT containers — they are NOT in the SERVICES
// table (the lane command mints `<brick>-<slug>` names at runtime), so the
// legacy validation would kill even the remedy cmdLane itself teaches
// (`dev-stack logs <container>` measured dead 2026-12-28 — same dead-door class
// as the lane command). Container names are extracted and served straight from
// docker; what remains falls through to the legacy validation as before.
if ((cmd === 'logs' || cmd === 'stop') && args.length) {
  const ctr = args.filter((a) => !SERVICES.some((s) => s.name === a) && dockerContainerExists(a));
  if (ctr.length) {
    for (const c of ctr) {
      if (cmd === 'logs') {
        const dargs = flags.has('--follow') ? ['logs', '-f', c] : ['logs', '--tail', '80', c];
        try { execFileSync('docker', dargs, { stdio: 'inherit', windowsHide: true }); }
        catch { console.error(`docker logs ${c} fallito`); process.exit(1); }
      } else {
        try {
          execFileSync('docker', ['stop', c], { stdio: 'pipe', timeout: 30000, windowsHide: true });
          console.log(`${c} fermato`);
        } catch { console.error(`docker stop ${c} fallito`); process.exit(1); }
      }
    }
    for (const c of ctr) args.splice(args.indexOf(c), 1);
    if (args.length === 0) process.exit(0);
  }
}

// Legacy service validation — AFTER the v1.1 intercepts: it governs only the
// legacy commands (status/stop/logs/reap and the pid-mode service table).
// bare commands skip `optional` entries (opt-in services like python dev
// fixtures/bricks) — they run only when named explicitly.
const names = args.length ? SERVICES.filter((s) => args.includes(s.name)) : SERVICES.filter((s) => !s.optional);
if (args.length && names.length !== args.length) {
  console.error(`unknown service(s): ${args.filter((a) => !SERVICES.some((s) => s.name === a)).join(', ')}`);
  console.error(`known: ${SERVICES.map((s) => s.name).join(', ')}`);
  process.exit(1);
}

if (cmd === 'status') { await cmdStatus(); process.exit(0); }
if (cmd === 'logs') { await cmdLogs(names, flags.has('--follow')); process.exit(0); }
if (cmd === 'reap') { await cmdReap(flags.has('--dry')); process.exit(0); }
if (cmd === 'stop' || cmd === 'start' || cmd === 'restart') {
  if (cmd !== 'stop') { ensureTee(); ensureScanSubstrate(); }
  await withLock(async () => {
    const procs = processTable();
    if (cmd !== 'start') for (const s of names) console.log(await stopOne(s));
    if (cmd !== 'stop') for (const s of names) console.log(await startOne(s, procs));
  });
  process.exit(0);
}
console.error(`unknown command '${cmd}' — start|stop|restart|status|logs|reap`);
process.exit(1);
