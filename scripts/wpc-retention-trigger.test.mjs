// wpc-retention-trigger.test.mjs — the WP-C retention-bounds + trigger-constraint end-user spec.
//
// Plan: primebrick-workspace/ai-plans/arch-nats-durability-campaign.md (WP-C)
// The spec encodes the end-user truths of the block, never the mechanism:
//
//   W1 — EVERY stream in the mesh declares a bounded message-lifetime horizon
//        inside the ratified envelope (floor 1h, cap 7d): zero infinite
//        streams. End truth: data inside the mesh cannot outlive the
//        declared bound on any lane — the encryption key-trimming (which
//        already destroys generations after 7 days) stops being contradicted
//        by eternal ciphertext.
//   W2 — LIVE INVARIANT: no stream holds a message older than min(its declared
//        bound, the 7d cap). The garbage never accumulates — a permanent
//        guard-dog, green today only by accident of youth.
//   W3 — CONTINUITY: a recurring system job survives the destruction of its
//        live schedule declaration (the expiry/crash archetype): within one
//        reconcile cycle it is armed again AND fires to success. End truth:
//        "i job notturni continuano a partire anche quando il mondo si rompe"
//        — the property that makes bounding the JOBS stream safe.
//   W4 — EXACTLY-ONCE: a one-shot (@at) job fires exactly once and is never
//        re-armed — zero duplicate executions even after reconcile cycles.
//   W5 — BIRTH BY CONSTRUCTION: a service registering a durable route (the
//        exact boot-path of every brick) finds its work stream born already
//        bounded — retention is not opt-in, it is construction.
//   W6 — CREATOR INVARIANT (guard-dog; enforcement proof lives in chancellor
//        integration tests per ratified split): every machine-materialized
//        trigger (system_key set) in the live census is run_as 'system' —
//        no machine-created job ever impersonates a human lane.
//   W7 — regression: the operator creating an author-lane trigger through the
//        governed entity API is still ACCEPTED — the human path is untouched.
//
// Harness posture: JetStream control-plane inspection rides a direct
// @nats-io manager connection (control plane is not mesh traffic); the
// service-birth probe rides the real sealed fabric through the helper in
// the be-v3 module-resolution context; operator probes ride the governed
// entity API; fixture SQL for reads/teardown only.
//
// Timeline note: W3/W4 are bounded by chancellor's reconcile cycle
// (reconcile_interval_ms, dev=300s) — the fast checks run while the world
// cooks. Total wall ~9-10 minutes.
// Run: node --test scripts/wpc-retention-trigger.test.mjs

import assert from 'node:assert/strict';
import { test, before, after } from 'node:test';
import { spawnSync } from 'node:child_process';
import { copyFileSync, rmSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import {
  mintEphemeralAdminActor,
  loginActor,
  destroyEphemeralActor,
} from './test-auth-actor.mjs';

const BE = process.env.BE_BASE_URL ?? 'http://localhost:3001';
const ADMIN = 'e2e_wpc_retention_admin';
const BE_V3 = 'D:/git/primebrick/primebrick-be-v3';
const HELPER_SRC = new URL('./wpc-mesh-probe-helper.mjs', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1');
const HELPER_DST = `${BE_V3}/temp-wpc-mesh-runtime.mjs`;
const RUN_TOKEN = Date.now().toString(36);
const FLOOR_MS = 3600_000;
const CAP_MS = 7 * 24 * 3600_000;
const PROBE_STREAM = 'WPCPROBE';
const PROBE_SUBJECT = `wpcprobe.work.${RUN_TOKEN}`;

const require = createRequire('D:/git/primebrick/primebrick-v3-sdk/src/index.ts');
const { connect } = require('@nats-io/transport-node');
const { jetstreamManager } = require('@nats-io/jetstream');

function psql(sql) {
  const result = spawnSync('docker', ['exec', '-i', 'primebrick-postgres-18', 'psql', '-U', 'primebrick', '-d', 'primebrick', '-qAt'], {
    input: sql,
    encoding: 'utf8',
    timeout: 15000,
  });
  return (result.stdout ?? '').trim();
}
function psqlMaybe(sql) {
  const result = spawnSync('docker', ['exec', '-i', 'primebrick-postgres-18', 'psql', '-U', 'primebrick', '-d', 'primebrick', '-qAt'], {
    input: sql,
    encoding: 'utf8',
    timeout: 15000,
  });
  return { ok: result.status === 0, out: (result.stdout ?? '').trim(), err: (result.stderr ?? '').trim() };
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(label, predicate, budgetMs, pollMs = 4000) {
  const start = Date.now();
  for (;;) {
    const value = await predicate();
    if (value) return value;
    if (Date.now() - start > budgetMs) throw new Error(`TIMEOUT waiting for ${label} after ${budgetMs}ms`);
    await sleep(pollMs);
  }
}
async function apiJson(token, method, path, body) {
  const headers = {};
  if (token) headers.cookie = `access_token=${token}`;
  if (body !== undefined) headers['content-type'] = 'application/json';
  const res = await fetch(`${BE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json;
  try { json = JSON.parse(text); } catch { json = undefined; }
  return { status: res.status, json, text };
}
function meshProbe(args) {
  const result = spawnSync('bun', ['--conditions=development', 'temp-wpc-mesh-runtime.mjs', JSON.stringify(args)], {
    cwd: BE_V3,
    encoding: 'utf8',
    timeout: 45000,
  });
  const line = (result.stdout ?? '').split('\n').find((l) => l.startsWith('PROBE_RESULT:'));
  assert.ok(line, `mesh probe must emit PROBE_RESULT — stdout: ${(result.stdout ?? '').slice(0, 400)} stderr: ${(result.stderr ?? '').slice(0, 300)}`);
  return JSON.parse(line.slice('PROBE_RESULT:'.length));
}

// ── shared state ─────────────────────────────────────────────────────────
let adminToken;
let jsm;
let natsConn;
const createdTriggerUuids = [];
const victim = { uuid: undefined, originalSpec: undefined, baseline: undefined, scheduleSubject: undefined, fireAtMs: 0 };
const oneshot = { uuid: undefined, baseline: undefined };
const RECURRING_FIRE_LAG_MS = 8 * 60_000; // victim fire: reconcile rescue (5min worst) + 3min margin
const ONESHOT_FIRE_LAG_MS = 2 * 60_000;

async function streamList() {
  const out = [];
  for await (const s of jsm.streams.list()) out.push(s);
  return out;
}
async function oldestMessageAgeMs(stream) {
  const info = await jsm.streams.info(stream);
  if (!info.state.messages || info.state.messages === 0) return { ageMs: 0, messages: 0 };
  const first = await jsm.streams.getMessage(stream, { seq: info.state.first_seq }).catch(() => null);
  if (!first) return { ageMs: undefined, messages: info.state.messages };
  return { ageMs: Date.now() - Number(first.time), messages: info.state.messages, subject: first.subject };
}

before(async () => {
  copyFileSync(HELPER_SRC, HELPER_DST);
  const admin = await mintEphemeralAdminActor(ADMIN);
  adminToken = await loginActor({ username: admin.username, password: admin.password });
  natsConn = await connect({ servers: process.env.NATS_URL ?? 'nats://localhost:4222' });
  jsm = await jetstreamManager(natsConn);

  // victim recurring trigger: edit to a near-future fire so the whole
  // lifecycle is observable in-session (restored in after()).
  victim.uuid = psql(`SELECT uuid FROM chancellor.job_triggers WHERE target_subject='chancellor.sequence_revive' AND deleted_at IS NULL ORDER BY created_at LIMIT 1`);
  assert.ok(victim.uuid, 'precondition: the chancellor.sequence_revive system trigger exists');
  victim.scheduleSubject = `jobs.schedule.chancellor.${victim.uuid}`;
  const read = await apiJson(adminToken, 'GET', `/svc/chancellor/api/v1/entities/job_trigger/${victim.uuid}`);
  assert.equal(read.status, 200);
  const row = read.json?.row ?? read.json;
  victim.originalSpec = row.schedule_spec;
  victim.baseline = psql(`SELECT clock_timestamp()`);
  victim.fireAtMs = Date.now() + RECURRING_FIRE_LAG_MS;
  const fireAt = new Date(victim.fireAtMs).toISOString();
  const edit = await apiJson(adminToken, 'PUT', `/svc/chancellor/api/v1/entities/job_trigger/${victim.uuid}`, {
    entity: { uuid: row.uuid, version: row.version, schedule_spec: `@at ${fireAt}` },
  });
  assert.ok(edit.status === 200, `precondition: victim cadence edit — got ${edit.status}: ${edit.text.slice(0, 250)}`);

  // one-shot victim: created through the real operator path — run_as system
  // by a human creator is the legitimate operator shape (B5 ratified).
  const oneShotAt = new Date(Date.now() + ONESHOT_FIRE_LAG_MS).toISOString();
  const create = await apiJson(adminToken, 'POST', '/svc/chancellor/api/v1/entities/job_trigger', {
    entity: {
      name: `wpc-w4-oneshot-${RUN_TOKEN}`,
      target_subject: 'chancellor.sequence_revive',
      run_as: 'system',
      schedule_spec: `@at ${oneShotAt}`,
    },
  });
  assert.ok(create.status === 200 || create.status === 201, `precondition: one-shot creation — got ${create.status}: ${create.text.slice(0, 250)}`);
  const createdRow = create.json?.row ?? create.json?.entity ?? create.json;
  oneshot.uuid = createdRow?.uuid;
  assert.ok(oneshot.uuid, 'precondition: one-shot uuid captured');
  createdTriggerUuids.push(oneshot.uuid);
  oneshot.baseline = psql(`SELECT clock_timestamp()`);

  // the out-of-band destruction: purge the victim's LIVE declaration —
  // the expiry/crash archetype. W3 proves the world heals.
  await waitFor('victim declaration live', async () => {
    const m = await jsm.streams.getMessage('JOBS', { last_by_subj: victim.scheduleSubject }).catch(() => null);
    return m ? true : undefined;
  }, 60000);
  await jsm.streams.purge('JOBS', { filter: victim.scheduleSubject });
  const gone = await jsm.streams.getMessage('JOBS', { last_by_subj: victim.scheduleSubject }).catch(() => null);
  assert.ok(!gone, 'precondition: victim declaration is really gone after the purge');
  console.log('setup complete — victim declaration destroyed out-of-band, one-shot armed; world cooking');
});

after(async () => {
  if (victim.uuid && victim.originalSpec !== undefined) {
    const cur = await apiJson(adminToken, 'GET', `/svc/chancellor/api/v1/entities/job_trigger/${victim.uuid}`).catch(() => null);
    const curRow = cur?.json?.row ?? cur?.json;
    if (curRow?.version !== undefined) {
      await apiJson(adminToken, 'PUT', `/svc/chancellor/api/v1/entities/job_trigger/${victim.uuid}`, {
        entity: { uuid: curRow.uuid, version: curRow.version, schedule_spec: victim.originalSpec },
      }).catch(() => {});
    }
  }
  for (const uuid of createdTriggerUuids.splice(0)) {
    const read = await apiJson(adminToken, 'GET', `/svc/chancellor/api/v1/entities/job_trigger/${uuid}`).catch(() => null);
    const row = read?.json?.row ?? read?.json;
    if (row?.version !== undefined) {
      await apiJson(adminToken, 'DELETE', `/svc/chancellor/api/v1/entities/job_trigger/${uuid}?version=${row.version}`).catch(() => {});
    }
  }
  if (jsm) await jsm.streams.delete(PROBE_STREAM).catch(() => {});
  await destroyEphemeralActor(ADMIN).catch(() => {});
  if (natsConn) await natsConn.close().catch(() => {});
  if (existsSync(HELPER_DST)) rmSync(HELPER_DST, { force: true });
});

// ── W1 — every mesh stream declares a bounded horizon inside the envelope ─
test('W1: zero infinite streams — every mesh stream declares max_age within [1h, 7d]', async () => {
  const streams = await streamList();
  assert.ok(streams.length > 0, 'precondition: the mesh has streams');
  const offenders = [];
  for (const s of streams) {
    const maxAgeMs = s.config.max_age ? Number(s.config.max_age) / 1e6 : 0;
    if (!maxAgeMs || maxAgeMs < FLOOR_MS || maxAgeMs > CAP_MS) {
      offenders.push(`${s.config.name}(max_age=${maxAgeMs ? `${(maxAgeMs / 3600_000).toFixed(1)}h` : 'infinite'})`);
    }
  }
  console.log(`W1 census: ${streams.length} streams, offenders: ${offenders.length}`);
  assert.deepEqual(
    offenders,
    [],
    `mesh data must not outlive its declared bound — every stream carries a staleness horizon in the ratified envelope (floor 1h, cap 7d). offenders: ${offenders.join(', ')}`,
  );
});

// ── W2 — live invariant: nothing older than the bound survives ───────────
test('W2: no stream holds messages older than min(declared bound, 7d cap)', async () => {
  const streams = await streamList();
  const offenders = [];
  for (const s of streams) {
    const declaredMs = s.config.max_age ? Number(s.config.max_age) / 1e6 : Infinity;
    const effectiveMs = Math.min(declaredMs, CAP_MS);
    const oldest = await oldestMessageAgeMs(s.config.name);
    if (oldest.ageMs !== undefined && oldest.ageMs > effectiveMs + 60_000) {
      offenders.push(`${s.config.name}(oldest=${(oldest.ageMs / 3600_000).toFixed(1)}h)`);
    }
  }
  assert.deepEqual(
    offenders,
    [],
    `the garbage never accumulates — messages older than the bound must be physically gone. offenders: ${offenders.join(', ')}`,
  );
});

// ── W5 — birth by construction: a new durable service stream is born bounded
test('W5: a service durable-route registration finds its work stream born bounded', async () => {
  await jsm.streams.delete(PROBE_STREAM).catch(() => {});
  const probe = meshProbe({ mode: 'register-durable', serviceCode: 'wpcprobe', subject: PROBE_SUBJECT });
  console.log('W5 probe verdict:', JSON.stringify(probe).slice(0, 250));
  assert.equal(probe.registered, true, `precondition: the probe service registers its durable route — verdict: ${JSON.stringify(probe).slice(0, 250)}`);
  const info = await jsm.streams.info(PROBE_STREAM).catch(() => null);
  assert.ok(info, `precondition: the ${PROBE_STREAM} stream was born`);
  const maxAgeMs = info.config.max_age ? Number(info.config.max_age) / 1e6 : 0;
  assert.ok(
    maxAgeMs >= FLOOR_MS && maxAgeMs <= CAP_MS,
    `retention must be construction, not opt-in — a newborn service stream carries the ratified bound. got max_age=${maxAgeMs ? `${(maxAgeMs / 3600_000).toFixed(1)}h` : 'infinite'}`,
  );
});

// ── W6 — creator invariant: no machine-made trigger impersonates humans ──
test('W6: every machine-materialized trigger in the live census is run_as system', () => {
  const offenders = psql(`SELECT count(*) FROM chancellor.job_triggers WHERE system_key IS NOT NULL AND run_as != 'system' AND deleted_at IS NULL`);
  assert.equal(
    offenders || '0',
    '0',
    `a machine can never create jobs that fire with a human identity — machine-materialized triggers must all be run_as system. offenders: ${offenders}`,
  );
});

// ── W7 — regression: operator author-lane creation stays accepted ────────
test('W7: regression — operator creating an author-lane trigger is ACCEPTED', async () => {
  const res = await apiJson(adminToken, 'POST', '/svc/chancellor/api/v1/entities/job_trigger', {
    entity: {
      name: `wpc-w7-author-${RUN_TOKEN}`,
      target_subject: 'chancellor.sequence_revive',
      run_as: 'author',
      schedule_spec: '0 5 * * *',
    },
  });
  const row = res.json?.row ?? res.json?.entity ?? res.json;
  if ((res.status === 200 || res.status === 201) && row?.uuid) createdTriggerUuids.push(row.uuid);
  assert.ok(
    res.status === 200 || res.status === 201,
    `the human creation path is untouched by the machine constraint — got ${res.status}: ${res.text.slice(0, 300)}`,
  );
});

// ── W3 — continuity: recurring job survives declaration destruction ──────
test('W3: the recurring victim is rescued and fires to success after its declaration was destroyed', async () => {
  const resurrected = await waitFor('victim declaration resurrected by reconcile', async () => {
    const m = await jsm.streams.getMessage('JOBS', { last_by_subj: victim.scheduleSubject }).catch(() => null);
    return m ? true : undefined;
  }, 6 * 60_000);
  assert.ok(resurrected, 'the reconcile must re-arm the destroyed declaration within its cycle');
  console.log('W3: declaration resurrected — waiting for the fire');
  // the wait budget is anchored to the fire instant, not to the rescue
  // confirmation: fire time + execution time (WP-B measured ~13s) + margin.
  const fireWaitMs = Math.max(60_000, victim.fireAtMs - Date.now() + 3 * 60_000);
  const runRow = await waitFor('victim terminal run', () => {
    const out = psqlMaybe(`SELECT status FROM chancellor.job_runs WHERE trigger_uuid='${victim.uuid}' AND created_at >= '${victim.baseline}' AND status IN ('succeeded','failed') ORDER BY created_at DESC LIMIT 1`);
    return out.ok && out.out ? out.out : undefined;
  }, fireWaitMs);
  assert.equal(
    runRow,
    'succeeded',
    `the nightly chain survives world-breakage by construction — destroyed schedules heal and fire. got: ${runRow}`,
  );
});

// ── W4 — exactly-once: a one-shot fires once and is never re-armed ───────
test('W4: the one-shot job fired exactly once — zero duplicates across reconcile cycles', async () => {
  // by the time this runs the one-shot fire instant (setup +2min) is long
  // past and at least one reconcile cycle has healed the mirror — count.
  const count = psql(`SELECT count(*) FROM chancellor.job_runs WHERE trigger_uuid='${oneshot.uuid}' AND status IN ('succeeded','failed','dispatched','lost')`);
  assert.equal(
    count,
    '1',
    `a one-shot must shoot exactly once — a re-armed @at-in-the-past would fire a duplicate immediately. runs found: ${count}`,
  );
  const finalStatus = psql(`SELECT status FROM chancellor.job_runs WHERE trigger_uuid='${oneshot.uuid}' ORDER BY created_at DESC LIMIT 1`);
  assert.equal(finalStatus, 'succeeded', `the single shot must complete — got ${finalStatus}`);
});
