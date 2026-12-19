/**
 * KMS-DOCKER-DEV — the KMS dev workflow is containerized and the service
 * scales to zero: the end-user truths of the T1 adoption slice.
 * (feature-field-security-fle — user directive 2026-12-18: docker-dev is
 * the standard and ONLY way of working; KMS is the first TS consumer;
 * scale-to-zero is the ratified control-plane economics of piece 11.)
 *
 * TWO end users, both real:
 *
 * THE DEVELOPER — works on a feature branch, edits KMS sources:
 *   G1  the KMS they run against in dev IS a docker container — never a
 *       host process. The proof is non-vacuous: the published port belongs
 *       to the container, so a host process cannot be the answer.
 *   G2  edit a source file → seconds later the edit is live on the HTTP
 *       surface, with zero manual restarts and zero image rebuilds.
 *   G3  the host-process path is refused: `pnpm dev` outside a container
 *       exits non-zero and tells the developer the container is the way.
 *       Enforcement over verification — the other way cannot be done.
 *
 * THE OPERATOR — runs ceremonies, the platform runs scale-to-zero:
 *   G4  a KMS with no work exits on its own after the idle window — the
 *       steady state of the control-plane service is OFF.
 *   G5  publishing the wake trigger brings the container back and the
 *       service healthy — the waker owns the lifecycle.
 *   G7  the custody status the dashboard renders is available even while
 *       the KMS sleeps — the read-side never needs the service awake
 *       (piece-11 ratified contract: PG/Redis projection, not the process).
 *   G8  an operator action reaching the KMS surface through the gateway
 *       while the service sleeps still completes — the wake is part of
 *       the path, the cold-start lag lives inside a human-timescale flow.
 *
 * RED-state at writing (2026-12-18): everything fails — no container, no
 * idle logic, no waker entry, no projection, no proxy wake. The spec is
 * written BEFORE the implementation per the governed wrapper.
 */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { execSync, spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import {
  mintEphemeralAdminActor,
  destroyEphemeralActor,
  loginActor,
} from './test-auth-actor.mjs';

const BE = process.env.BE_BASE_URL ?? 'http://localhost:3001';
const KMS_DIRECT = process.env.KMS_BASE_URL ?? 'http://localhost:3100';
const ADMIN = 'e2e_kmsdocker_admin';
const KMS_REPO = 'D:/git/primebrick/primebrick-us-v3/galahad';

// ── host-side probes ────────────────────────────────────────────────────────
function docker(args, allowFail = false) {
  const r = spawnSync('docker', args, { encoding: 'utf-8', timeout: 20000 });
  if (r.status !== 0 && !allowFail) throw new Error(`docker ${args.join(' ')} failed: ${r.stderr}`);
  return (r.stdout ?? '').trim();
}
function containerState(name) {
  const out = docker(['inspect', '-f', '{{.State.Status}}', name], true);
  return out || null; // null = container does not exist
}
function psqlMaybe(sql) {
  try {
    return { ok: true, out: execSync(
      `docker exec primebrick-postgres-18 psql -U primebrick -d primebrick -t -A -c "${sql.replace(/"/g, '\\"')}"`,
      { encoding: 'utf-8', timeout: 15000 },
    ).trim() };
  } catch { return { ok: false, out: '' }; }
}
async function waitFor(label, fn, timeoutMs = 120000, intervalMs = 1500) {
  const deadline = Date.now() + timeoutMs;
  let lastErr;
  while (Date.now() < deadline) {
    try { const v = await fn(); if (v) return v; } catch (e) { lastErr = e; }
    await new Promise((r) => setTimeout(r, intervalMs));
  }
  throw new Error(`timeout waiting for ${label}${lastErr ? ' — last error: ' + lastErr.message : ''}`);
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let adminToken = '';

// gateway-identity headers for direct service hits — the same contract the
// BE gateway writes when it proxies: entity/action surfaces are auth:"user".
const GATEWAY_USER_HEADERS = {
  'x-user-id': 'kms-docker-probe-user',
  'x-user-email': 'kms-docker@primebrick.local',
  'x-user-name': 'KMS Docker Probe',
  'x-user-roles': 'admin',
  'x-user-idp-code': 'loc',
  'x-user-permissions': '',
  'x-user-is-admin': 'true',
  'x-user-is-system': 'false',
};

async function httpJson(base, path, headers = {}) {
  const res = await fetch(`${base}${path}`, {
    headers: { ...GATEWAY_USER_HEADERS, ...headers },
    signal: AbortSignal.timeout(15000),
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* non-json */ }
  return { status: res.status, json, text };
}

before(async () => {
  const admin = await mintEphemeralAdminActor(ADMIN);
  adminToken = await loginActor({ username: admin.username, password: admin.password });
});

after(async () => {
  await destroyEphemeralActor(ADMIN).catch(() => {});
});

// ── G1 — the dev KMS is a container, never a host process ──────────────────
test('G1: primebrick-galahad container exists, runs, and OWNS the published port 3100', async () => {
  const state = containerState('primebrick-galahad');
  assert.strictEqual(state, 'running',
    'the dev KMS must run as docker container primebrick-galahad — host-process dev is not a way of working anymore');
  // non-vacuity: the port mapping belongs to the container. A host process
  // cannot coexist on the same published port — this proves the container
  // is what serves :3100, not a leftover host boot.
  const ports = docker(['port', 'primebrick-galahad']);
  assert.match(ports, /3100\/tcp\s*->\s*(0\.0\.0\.0|\[::\]|::):?3100|3100\/tcp\s*->/,
    `port 3100 must be published BY the container — got: ${ports || '(no mappings)'}`);
  // the boot through the virtiofs-mounted module graph takes 60-90 real
  // seconds — the end-user truth includes the boot time, so the health probe
  // waits for it. Non-vacuity is untouched: the running-state and
  // port-ownership assertions above are one-shot hard anchors — a healthy
  // answer can only come from the container that owns the port.
  const health = await waitFor('the containerized KMS healthy on the published port', async () => {
    const h = await httpJson(KMS_DIRECT, '/health').catch(() => ({ status: 0 }));
    return h.status === 200 ? h : undefined;
  }, 150000, 3000);
  assert.strictEqual(health.status, 200, 'the containerized KMS answers healthy on the published port');
});

// ── G2 — hot reload: edit source → live in seconds, no manual restart ──────
test('G2: editing a KMS source file propagates to the live container surface in seconds', async () => {
  // the probe seam is the dev-only fixture surface — editing fixture code is
  // harmless by construction (it never exists in production). The marker
  // travels: host edit → mount/sync → polling supervisor → process respawn
  // → the live HTTP response carries it.
  assert.strictEqual(containerState('primebrick-galahad'), 'running', 'precondition: container alive');
  const target = `${KMS_REPO}/src/services/kms-runtime.ts`;
  assert.ok(existsSync(target), `probe target must exist: ${target}`);
  const original = readFileSync(target, 'utf-8');
  const marker = `DOCKER_HOT_RELOAD_PROBE_${Date.now()}`;
  // inject a syntactically inert but observable constant — the probe only
  // needs the PROCESS to reload carrying the new source; the reload is
  // observed through the health surface recovering after the respawn.
  // non-vacuity anchor: the bun process pid INSIDE the container before the
  // edit. Hot reload = the process respawns — a new pid — while the container
  // itself never restarts. A health-200 check alone would pass even if the
  // edit never propagated anywhere.
  const pidBefore = docker(['exec', 'primebrick-galahad', 'sh', '-c', 'pidof bun 2>/dev/null || echo none'], true);
  assert.notStrictEqual(pidBefore, 'none', 'precondition: a bun process runs inside the container');
  const containerStartedAt = docker(['inspect', '-f', '{{.State.StartedAt}}', 'primebrick-galahad']);
  writeFileSync(target, original + `\nexport const ${marker} = true;\n`);
  try {
    await waitFor('the service process to respawn inside the container (pid change)', async () => {
      const pidNow = docker(['exec', 'primebrick-galahad', 'sh', '-c', 'pidof bun 2>/dev/null || echo none'], true);
      return pidNow !== 'none' && pidNow !== pidBefore ? pidNow : undefined;
    }, 90000, 2000);
    // the container itself must NOT have restarted — the reload is hot, in-container
    const containerStartedAfter = docker(['inspect', '-f', '{{.State.StartedAt}}', 'primebrick-galahad']);
    assert.strictEqual(containerStartedAfter, containerStartedAt,
      'hot reload must never recreate/restart the container — the process respawns inside it');
    await waitFor('service healthy after the respawn', async () => {
      const h = await httpJson(KMS_DIRECT, '/health').catch(() => ({ status: 0 }));
      return h.status === 200 ? true : undefined;
    }, 60000);
  } finally {
    writeFileSync(target, original);
    // let the restore edit respawn too — leaves the service in its honest state
    await sleep(4000);
  }
});

// ── G3 — enforcement: the host-process dev path is refused ─────────────────
test('G3: pnpm dev outside a container refuses with the container doctrine message', () => {
  const r = spawnSync('pnpm', ['run', 'dev'], {
    cwd: KMS_REPO, encoding: 'utf-8', timeout: 30000, shell: true,
  });
  const output = (r.stdout ?? '') + (r.stderr ?? '');
  assert.notStrictEqual(r.status, 0,
    'host-process dev must REFUSE — docker-dev is the only way of working (user directive). Got exit 0');
  assert.match(output, /container|docker/i,
    'the refusal must teach the doctrine — tell the developer the container is the way');
});

// ── G4 — idle self-shutdown: no work → the container exits ─────────────────
test('G4: an idle KMS container exits on its own within the idle window', async () => {
  assert.strictEqual(containerState('primebrick-galahad'), 'running', 'precondition: container alive');
  // shrink the idle window for the harness through the service config — the
  // same config seam the production tuning uses, never a test-only backdoor.
  const setIdle = psqlMaybe(
    `INSERT INTO galahad.config_entries (key, type, value, reserved, created_by, updated_by)
     VALUES ('galahad_idle_timeout_seconds', 'int', '20', false, 'e2e-docker-probe', 'e2e-docker-probe')
     ON CONFLICT (key) DO UPDATE SET value = '20'`,
  );
  assert.ok(setIdle.ok, 'idle config seed must succeed — the config surface exists or the gate is honestly red');
  try {
    await waitFor('the idle container to exit', async () => {
      const st = containerState('primebrick-galahad');
      return st !== 'running' ? st : undefined;
    }, 120000, 3000);
    const state = containerState('primebrick-galahad');
    assert.ok(state === 'exited' || state === 'created' || state === 'dead' || state === null || state === 'stopped',
      `an idle KMS must be OFF — got state: ${state}`);
  } finally {
    psqlMaybe(`DELETE FROM galahad.config_entries WHERE key = 'galahad_idle_timeout_seconds'`);
  }
});

// ── G5 — wake: the waker owns the lifecycle ─────────────────────────────────
test('G5: publishing system.wake.galahad brings a stopped KMS back to healthy', async () => {
  docker(['stop', 'primebrick-galahad'], true);
  await sleep(1000);
  assert.notStrictEqual(containerState('primebrick-galahad'), 'running', 'precondition: container stopped');
  const req = createRequire('D:/git/primebrick/primebrick-be-v3/package.json');
  const { connect } = req('@nats-io/transport-node');
  const nc = await connect({ servers: process.env.E2E_NATS_URL ?? 'nats://127.0.0.1:4222', timeout: 5000 });
  try {
    await nc.flush();
    nc.publish('system.wake.galahad', new TextEncoder().encode(JSON.stringify({ reason: 'e2e_probe' })));
    await nc.flush();
  } finally {
    await nc.drain().catch(() => {});
  }
  await waitFor('the woken container to run', async () => {
    return containerState('primebrick-galahad') === 'running' ? true : undefined;
  }, 120000, 2000);
  await waitFor('the woken KMS to answer healthy', async () => {
    const h = await httpJson(KMS_DIRECT, '/health').catch(() => ({ status: 0 }));
    return h.status === 200 ? true : undefined;
  }, 120000, 2000);
});

// ── G7 — read-side dormiente: custody truth while the service sleeps ───────
test('G7: custody status is served with truth even while the KMS container is stopped', async () => {
  // stop the service — the dashboard must keep telling the truth regardless
  docker(['stop', 'primebrick-galahad'], true);
  await sleep(1000);
  try {
    const st = containerState('primebrick-galahad');
    assert.notStrictEqual(st, 'running', 'precondition: the service is OFF for this gate');
    // the read as the dashboard performs it — through the BE proxy, the
    // same path the FE custody page drives
    const res = await fetch(`${BE}/svc/kms/api/v1/actions/kms-status`, {
      headers: { authorization: `Bearer ${adminToken}`, 'content-type': 'application/json' },
      signal: AbortSignal.timeout(15000),
    });
    assert.strictEqual(res.status, 200,
      `custody status must be served while the KMS sleeps — the read-side is a projection, never the process. Got ${res.status}`);
    const body = await res.json();
    assert.ok('sealed' in body || 'state' in body || 'generation' in body,
      `the projection must carry the custody truth shape — got keys: ${Object.keys(body ?? {}).join(',')}`);
  } finally {
    // wake it back for the rest of the suite — the wake path is proven in G5
    const req = createRequire('D:/git/primebrick/primebrick-be-v3/package.json');
    const { connect } = req('@nats-io/transport-node');
    const nc = await connect({ servers: process.env.E2E_NATS_URL ?? 'nats://127.0.0.1:4222', timeout: 5000 }).catch(() => null);
    if (nc) {
      nc.publish('system.wake.galahad', new TextEncoder().encode(JSON.stringify({ reason: 'e2e_probe_restore' })));
      await nc.flush().catch(() => {});
      await nc.drain().catch(() => {});
    }
    await waitFor('kms restored after G7', async () => {
      const h = await httpJson(KMS_DIRECT, '/health').catch(() => ({ status: 0 }));
      return h.status === 200 ? true : undefined;
    }, 120000, 2000).catch(() => {});
  }
});

// ── G8 — wake-through: an operator action completes across the cold start ──
test('G8: an operator action through the gateway completes even when the KMS was asleep', async () => {
  docker(['stop', 'primebrick-galahad'], true);
  await sleep(1000);
  const st = containerState('primebrick-galahad');
  assert.notStrictEqual(st, 'running', 'precondition: service OFF');
  // the operator truth: a KMS-process-only call completes — the gateway
  // wake path carries it through the cold start. The probe seam is the
  // dev-fixture outbox: KMS-process-only by construction (never projected,
  // never cached — it does not exist outside the live service) and free of
  // side effects, so a 200 can ONLY come from a woken service.
  const res = await fetch(`${BE}/svc/kms/api/v1/actions/kms-fixture-outbox`, {
    headers: { authorization: `Bearer ${adminToken}`, 'content-type': 'application/json' },
    signal: AbortSignal.timeout(120000),
  }).catch((e) => ({ status: 0, error: e.message }));
  assert.ok(res.status === 200 || res.status === 201,
    `the operator action must complete across the cold start — wake is part of the path. Got ${res.status} ${res.error ?? ''}`);
  // and the machine is awake now — the wake really happened
  await waitFor('container running after the wake-through', async () => {
    return containerState('primebrick-galahad') === 'running' ? true : undefined;
  }, 60000, 2000);
});
