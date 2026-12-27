// WP-D spec — forwarder durability: the last mile of a job fire is never
// silently lost.
//
// END-USER CONTRACT under test (what the operator of the platform sees):
//   D1 — DELIVERY SURVIVES TARGET DOWNTIME (regression net — harness truth):
//        the victim service (crm) is DOWN when a one-shot job fires at its
//        durable callable; the fire waits in the mesh instead of dying;
//        when the service returns the work executes — the run completes
//        `succeeded`, exactly once. Already green pre-fix (stream capture
//        exists) — it validates the harness is truthful, and must NEVER
//        regress.
//   D2 — UNCARRIERABLE FIRE IS VISIBLY FAILED, NEVER SILENT (the new truth):
//        a one-shot targeting `crm.emit_fake_event` — a catalog-known
//        callable that no stream can ever capture (request/reply route —
//        uncapturable BY DESIGN) — must produce a run VISIBLY `failed`
//        with the dispatch cause within 90 seconds of the fire. Pre-fix
//        the lossy publish evaporates and the run hangs `dispatched`
//        forever: the operator sees a job that neither ran nor failed.
//        The negative fire happens while crm is down, so even in the
//        pre-fix world nothing executes — zero side effects either way.
//   D3 — regression: the normal fire path is intact — a one-shot targeting
//        `chancellor.sequence_revive` completes `succeeded` while the
//        victim dance happens around it.
//   D4 — regression: catalog validation is intact — creating a trigger
//        targeting a never-declared subject is REFUSED at write time.
//
// Harness posture: victim lifecycle rides docker stop/start of
// primebrick-crm-dev (the PoC brick — expendable by design, nothing
// critical depends on it); operator probes ride the governed entity API;
// fixture SQL for reads/teardown only. Fire times are dynamic — the wait
// budget is computed from the armed schedule, never a fixed window
// (the WP-C lesson: fixed windows expire seconds before the fire).
//
// Timeline: victim stopped before the fire moment, restarted after the
// negative window — total wall ~9 minutes, no dead waiting.

import assert from 'node:assert/strict';
import { test, before, after } from 'node:test';
import { spawnSync } from 'node:child_process';
import {
  mintEphemeralAdminActor,
  loginActor,
  destroyEphemeralActor,
} from './test-auth-actor.mjs';

const BE = process.env.BE_BASE_URL ?? 'http://localhost:3001';
const ADMIN = 'e2e_wpd_forwarder_admin';
const RUN_TOKEN = Date.now().toString(36);
const VICTIM_CONTAINER = 'primebrick-crm-dev';
const FIRE_LAG_MS = 3 * 60_000; // arm-to-fire — proven punctual (+1s) in the WP-C prova
const NEGATIVE_VISIBILITY_BUDGET_MS = 90_000; // D2 — failed must surface fast post-fire
const CRM_BOOT_BUDGET_MS = 150_000; // container start → durable consumer resumed

function psql(sql) {
  const result = spawnSync('docker', ['exec', '-i', 'primebrick-postgres-18', 'psql', '-U', 'primebrick', '-d', 'primebrick', '-qAt'], {
    input: sql,
    encoding: 'utf8',
    timeout: 15000,
  });
  return (result.stdout ?? '').trim();
}

function docker(...args) {
  const result = spawnSync('docker', args, { encoding: 'utf8', timeout: 30000 });
  return { code: result.status, out: (result.stdout ?? '').trim(), err: (result.stderr ?? '').trim() };
}

// Victim lifecycle rides the dev fabric, never raw docker start: the dev
// containers run AutoRemove — `docker stop` DESTROYS (that IS the honest
// crash simulation), and only dev-stack knows how to respawn the service
// (image, mounts, dev-watch command line). Hard-won lesson of the first
// RED run: docker start on an auto-removed container fails "No such
// container" and the victim never comes back.
function devStack(...args) {
  const result = spawnSync('node', ['scripts/dev-stack.mjs', ...args], {
    encoding: 'utf8',
    timeout: 60000,
    cwd: new URL('..', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1'),
  });
  return { code: result.status, out: (result.stdout ?? '').trim(), err: (result.stderr ?? '').trim() };
}

async function apiJson(token, method, path, body) {
  const res = await fetch(`${BE}${path}`, {
    method,
    headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch {}
  return { status: res.status, json, text };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitFor(label, fn, budgetMs, intervalMs = 5000) {
  const deadline = Date.now() + budgetMs;
  for (;;) {
    const v = await fn();
    if (v) return v;
    if (Date.now() > deadline) return undefined;
    await sleep(intervalMs);
  }
}

let adminToken;
const createdTriggerUuids = [];
const fires = {}; // name → { uuid, target, fireAtMs }

async function createOneShot(token, name, targetSubject, fireAtIso, payloadMap, runAs = 'system') {
  const create = await apiJson(token, 'POST', '/svc/chancellor/api/v1/entities/job_trigger', {
    entity: {
      name,
      target_subject: targetSubject,
      run_as: runAs,
      schedule_spec: `@at ${fireAtIso}`,
      ...(payloadMap ? { payload_map: payloadMap } : {}),
    },
  });
  assert.ok(
    create.status === 200 || create.status === 201,
    `precondition: one-shot ${name} creation — got ${create.status}: ${create.text.slice(0, 250)}`,
  );
  const row = create.json?.row ?? create.json?.entity ?? create.json;
  assert.ok(row?.uuid, `precondition: one-shot ${name} uuid captured`);
  createdTriggerUuids.push(row.uuid);
  return row.uuid;
}

function runStatus(triggerUuid) {
  return psql(`SELECT status || '|' || coalesce(error_code,'') FROM chancellor.job_runs WHERE trigger_uuid='${triggerUuid}' ORDER BY created_at DESC LIMIT 1`);
}

function runCount(triggerUuid) {
  return Number(psql(`SELECT count(*) FROM chancellor.job_runs WHERE trigger_uuid='${triggerUuid}'`) || '0');
}

before(async () => {
  const actor = await mintEphemeralAdminActor(ADMIN);
  assert.ok(actor, 'precondition: ephemeral admin actor minted');
  adminToken = await loginActor(actor);

  // crm must be RUNNING at setup (a leftover kill from a crashed run would
  // silently corrupt the timeline) — dev-stack start never duplicates.
  const preStart = devStack('start', 'crm');
  assert.ok(preStart.code === 0, `precondition: victim fabric start — ${preStart.err.slice(0, 200)}`);
  const up = await waitFor('crm running at setup', async () => {
    const s = docker('inspect', VICTIM_CONTAINER, '--format', '{{.State.Status}}');
    return s.out === 'running' ? true : undefined;
  }, 30000, 2000);
  assert.ok(up, 'precondition: victim container running at setup');

  const fireAt = new Date(Date.now() + FIRE_LAG_MS);
  const fireAtIso = fireAt.toISOString();

  fires.positive = {
    uuid: await createOneShot(adminToken, `wpd-d1-positive-${RUN_TOKEN}`, 'crm.sequence_revive', fireAtIso),
    target: 'crm.sequence_revive',
    fireAtMs: fireAt.getTime(),
  };
  fires.negative = {
    uuid: await createOneShot(
      adminToken,
      `wpd-d2-negative-${RUN_TOKEN}`,
      'crm.emit_fake_event',
      fireAtIso,
      { event: { kind: 'const', value: 'events.crm.customer.on.changed' } },
      'author',
    ),
    target: 'crm.emit_fake_event',
    fireAtMs: fireAt.getTime(),
  };
  fires.regression = {
    uuid: await createOneShot(adminToken, `wpd-d3-regression-${RUN_TOKEN}`, 'chancellor.sequence_revive', fireAtIso),
    target: 'chancellor.sequence_revive',
    fireAtMs: fireAt.getTime(),
  };

  // The victim goes down BEFORE the fire moment — the fires land in a
  // world where crm has no listener.
  const stop = docker('stop', VICTIM_CONTAINER);
  assert.ok(stop.code === 0, `precondition: victim stop — ${stop.err.slice(0, 200)}`);
  const down = await waitFor('crm stopped', async () => {
    const s = docker('inspect', VICTIM_CONTAINER, '--format', '{{.State.Status}}');
    return s.out !== 'running' ? true : undefined;
  }, 20000, 1000);
  assert.ok(down, 'precondition: victim really down before the fire window');
  console.log(`setup complete — victim down, three one-shots armed for ${fireAtIso.slice(11, 19)}Z; world cooking`);
});

after(async () => {
  // The victim comes back NO MATTER WHAT — a spec crash must never leave
  // a platform brick down in the shared dev mesh.
  devStack('start', 'crm');
  for (const uuid of createdTriggerUuids) {
    const read = await apiJson(adminToken, 'GET', `/svc/chancellor/api/v1/entities/job_trigger/${uuid}`).catch(() => null);
    const row = read?.json?.row ?? read?.json;
    if (row?.version !== undefined) {
      const del = await apiJson(adminToken, 'DELETE', `/svc/chancellor/api/v1/entities/job_trigger/${uuid}?version=${row.version}`).catch(() => null);
      if (!del || del.status >= 300) {
        console.log(`WARN: trigger ${uuid} delete returned ${del?.status ?? 'n/a'} — manual cleanup needed`);
      }
    }
  }
  await destroyEphemeralActor(ADMIN).catch(() => {});
});

// ── D4 — regression: catalog validation refuses undeclared targets ─────────
// Runs while the world cooks — the fast check first.
test('D4: regression — creating a trigger targeting a never-declared subject is REFUSED', async () => {
  const res = await apiJson(adminToken, 'POST', '/svc/chancellor/api/v1/entities/job_trigger', {
    entity: {
      name: `wpd-d4-neverdeclared-${RUN_TOKEN}`,
      target_subject: `wpd.never.declared.${RUN_TOKEN}`,
      run_as: 'system',
      schedule_spec: '0 5 * * *',
    },
  });
  assert.ok(
    res.status >= 400,
    `catalog validation must refuse an undeclared target — got ${res.status}: ${res.text.slice(0, 250)}`,
  );
  assert.match(res.text, /not a declared callable/i, 'the refusal names the truth');
});

// ── D2 — THE NEW TRUTH: uncarrierable fire fails visibly, never silent ─────
test('D2: a fire toward an uncapturable callable is visibly FAILED within 90s — never silent', async () => {
  // Wait for the fire moment itself before measuring the visibility budget.
  const fireMs = fires.negative.fireAtMs;
  const untilFire = fireMs - Date.now();
  if (untilFire > 0) await sleep(untilFire + 5000);
  const verdict = await waitFor(
    'negative run failed',
    async () => {
      const s = runStatus(fires.negative.uuid);
      return s.startsWith('failed') ? s : undefined;
    },
    NEGATIVE_VISIBILITY_BUDGET_MS,
    5000,
  );
  assert.ok(
    verdict,
    `the fire toward crm.emit_fake_event (catalog-known but uncapturable reqrep) must surface as FAILED ` +
      `within ${NEGATIVE_VISIBILITY_BUDGET_MS / 1000}s of the fire — a silent loss is the pre-WP-D world. ` +
      `Observed: '${runStatus(fires.negative.uuid) || 'no run'}'`,
  );
});

// ── D1 — regression net: delivery survives target downtime ─────────────────
test('D1: the fire at a durable callable survives the target being DOWN — executes after restart, exactly once', async () => {
  // Wait for the negative visibility window to close first — the victim
  // restart is sequenced after it so the negative fire in the pre-fix
  // world can never execute (zero side effects).
  const fireMs = fires.positive.fireAtMs;
  const restartAt = fireMs + NEGATIVE_VISIBILITY_BUDGET_MS + 10_000;
  const untilRestart = restartAt - Date.now();
  if (untilRestart > 0) await sleep(untilRestart);

  const start = devStack('start', 'crm');
  assert.ok(start.code === 0, `victim restart via fabric — ${start.err.slice(0, 200)}`);
  console.log('victim restarting — waiting for the waiting fire to be consumed and executed');

  const verdict = await waitFor(
    'positive run succeeded',
    async () => {
      const s = runStatus(fires.positive.uuid);
      return s.startsWith('succeeded') ? s : undefined;
    },
    CRM_BOOT_BUDGET_MS + 120_000,
    8000,
  );
  assert.ok(
    verdict,
    `the fire at crm.sequence_revive must survive the victim being down and complete after restart. ` +
      `Observed: '${runStatus(fires.positive.uuid) || 'no run'}'`,
  );
  const count = runCount(fires.positive.uuid);
  assert.equal(count, 1, `exactly-once — expected 1 run row for the one-shot fire, observed ${count}`);
});

// ── D3 — regression: the normal fire path is intact ────────────────────────
test('D3: regression — a normal one-shot fire to chancellor.sequence_revive completes succeeded', async () => {
  const verdict = await waitFor(
    'regression run succeeded',
    async () => {
      const s = runStatus(fires.regression.uuid);
      return s.startsWith('succeeded') ? s : undefined;
    },
    // Chancellor is up throughout — the fire completes seconds after the
    // schedule; the budget covers the fire lag remainder plus execution.
    Math.max(fires.regression.fireAtMs - Date.now(), 0) + 120_000,
    8000,
  );
  assert.ok(
    verdict,
    `the regression fire must complete succeeded. Observed: '${runStatus(fires.regression.uuid) || 'no run'}'`,
  );
});
