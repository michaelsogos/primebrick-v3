#!/usr/bin/env node
/**
 * devstack-spec-env.spec.mjs — end-user result spec for the dev-stack v1.2
 * spec-env command (arch-devstack-uat-naming.md DESIGN v1.2, user mandate
 * verbatim 2026-12-28: "farei in modo che nel dev stack ci sia un comando tipo
 * start spec env — oggi NATS domani potrebbe contenere NATS più Redis").
 *
 * What this codifies — the result AS THE USER SEES IT, never the mechanism:
 *
 *   S1. `dev-stack start spec-env` births the lifecycle fixture broker as
 *       container `spec-nats-lifecycle` — ARC naming, never the legacy
 *       `nats-lifecycle-spec` shape;
 *   S2. the fixture carries the compose-project label of the specs group
 *       (prime-bricks-specs) — visible and auditable in docker ps;
 *   S3. the fixture has ZERO host bind mounts and publishes 4229 (the
 *       lifecycle contract port);
 *   S4. the broker answers NATS on localhost:4229 — positive proof, the
 *       fixture is usable, never a corpse;
 *   S5. `dev-stack stop spec-env` removes the container — zero residue in
 *       docker ps -a: the environment dies by command, never by memory;
 *   S6. zero legacy zombies: no container named `nats-lifecycle-spec` exists
 *       in any state — the permanent-by-design shape is dead.
 *
 * Behavioral note: the spec executes the real start/stop lifecycle — safe BY
 * DESIGN because spec-env fixtures exist to be started and stopped. If a lane
 * is mid-measurement on the fixture, the spec run disrupts it — acceptable:
 * the spec is the lifecycle owner, lanes re-run cheap.
 *
 * Run: node scripts/devstack-spec-env.spec.mjs
 */

import { execFileSync } from 'node:child_process';
import net from 'node:net';

const CHECKS = [];
let failures = 0;

function check(name, fn) {
  CHECKS.push([name, fn]);
}

function sh(cmd, args, opts = {}) {
  return execFileSync(cmd, args, { encoding: 'utf8', timeout: 30000, stdio: ['pipe', 'pipe', 'pipe'], ...opts }).trim();
}

function docker(args) {
  return sh('docker', args);
}

function inspect(name) {
  try {
    return JSON.parse(docker(['inspect', name]))[0];
  } catch {
    return null;
  }
}

function devstack(args) {
  return sh('node', ['scripts/dev-stack.mjs', ...args], { cwd: new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1') });
}

function allContainerNames() {
  try {
    return docker(['ps', '-a', '--format', '{{.Names}}']).split('\n').filter(Boolean);
  } catch {
    return [];
  }
}

async function natsAnswers(port) {
  return new Promise((resolve) => {
    const sock = new net.Socket();
    const timer = setTimeout(() => { sock.destroy(); resolve(false); }, 4000);
    sock.once('error', () => { clearTimeout(timer); resolve(false); });
    sock.connect(port, '127.0.0.1', () => {
      // NATS server speaks first — an INFO frame. Any bytes prove a live broker.
      sock.once('data', (data) => {
        clearTimeout(timer);
        sock.destroy();
        resolve(data.toString('utf8', 0, 200).includes('INFO'));
      });
    });
  });
}

const FIXTURE = 'spec-nats-lifecycle';
const LEGACY = 'nats-lifecycle-spec';
const GROUP_SPECS = 'prime-bricks-specs';

// ── lifecycle execution: start first, checks measure the started state ──
let startOutput = '';
let startError = null;
try {
  startOutput = devstack(['start', 'spec-env']);
} catch (e) {
  startError = e;
}

check('S1: `dev-stack start spec-env` births fixture spec-nats-lifecycle (ARC naming)', () => {
  if (startError) return `start fallito: ${String(startError.message).slice(0, 120)}`;
  return inspect(FIXTURE) ? true : `nessun container ${FIXTURE}`;
});

check('S2: fixture carries group label prime-bricks-specs', () => {
  const c = inspect(FIXTURE);
  if (!c) return 'container assente';
  const label = c.Config?.Labels?.['com.docker.compose.project'];
  return label === GROUP_SPECS ? true : `label '${label}' invece di '${GROUP_SPECS}'`;
});

check('S3: zero host bind mounts + port 4229 published', () => {
  const c = inspect(FIXTURE);
  if (!c) return 'container assente';
  const binds = (c.HostConfig?.Binds ?? []).filter((b) => !b.includes('docker.sock'));
  if (binds.length > 0) return `bind mounts presenti: ${binds.join(', ')}`;
  const ports = c.HostConfig?.PortBindings?.['4222/tcp'];
  if (!ports?.some((p) => p.HostPort === '4229')) return `porta 4229 non pubblicata: ${JSON.stringify(c.HostConfig?.PortBindings)}`;
  return true;
});

check('S4: broker answers NATS INFO on localhost:4229 (positive proof)', async () => {
  const c = inspect(FIXTURE);
  if (!c) return 'container assente';
  if (!c.State?.Running) return 'container non running';
  return (await natsAnswers(4229)) ? true : 'nessuna risposta INFO su 4229 in 4s';
});

check('S5: `dev-stack stop spec-env` removes the fixture — zero residue', () => {
  const before = inspect(FIXTURE);
  if (!before) return 'non misurabile: mai nato (S1 rossa)';
  try {
    devstack(['stop', 'spec-env']);
  } catch (e) {
    return `stop fallito: ${String(e.message).slice(0, 120)}`;
  }
  return inspect(FIXTURE) ? 'container ancora presente dopo stop' : true;
});

check('S6: zero legacy zombies — no nats-lifecycle-spec in any state', () => {
  return allContainerNames().includes(LEGACY) ? `zombie legacy presente: ${LEGACY}` : true;
});

// ── runner ──
for (const [name, fn] of CHECKS) {
  try {
    const result = await fn();
    if (result === true) {
      console.log(`GREEN  ${name}`);
    } else {
      failures++;
      console.log(`RED    ${name} — ${result}`);
    }
  } catch (e) {
    failures++;
    console.log(`RED    ${name} — ${String(e.message).slice(0, 120)}`);
  }
}
console.log(`\n${CHECKS.length - failures}/${CHECKS.length} GREEN`);
process.exit(failures === 0 ? 0 : 1);
