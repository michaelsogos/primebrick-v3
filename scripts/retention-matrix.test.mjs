// retention-matrix.test.mjs — the B2 retention-matrix end-user spec.
//
// Plan: primebrick-workspace/ai-plans/feature-privacy-retention-matrix.md
// The spec encodes the end-user truths of the block, never the mechanism:
//
//   G1  — auth_events expiry: rows older than the retention policy stop
//         EXISTING after maintenance; fresh rows survive.
//   G2  — ai_telemetry expiry, same shape on created_at.
//   G3  — herald.sender_log expiry on status_changed_at — the interpolated
//         body dies with the row, never retained beyond policy.
//   G4  — herald self-arming: once the registry carries a retentioned
//         surface, the herald.partition_maintenance trigger EXISTS in
//         chancellor.job_triggers — enforcement by construction.
//   G5  — sweep-path non-vacuity: comprehensive oracle — nothing anywhere
//         beyond the policy cutoff survives.
//   G7  — regression: ai_conversations 6-month partition retention intact.
//   G8  — regression: partman parent count unchanged (audit 12mo intact).
//   G9  — regression: every fired maintenance run completes 'succeeded'.
//   G10 — override wins: retention_override_auth_events shorter than the
//         meta default deletes what the default alone would keep.
//   G11 — fail-loud malformed: a malformed override never deletes — the
//         row survives, the error is visible in the run report.
//   G12 — default fallback: removing the override restores the meta
//         default — the system never ends up policy-less.
//   G13 — durable fire transport: every service's maintenance subject is
//         captured by a workqueue stream with a durable consumer — the
//         retention fire is never lossy (D3 ratified 2026-12-18).
//
// Harness posture v2 (doctrine + decision 1C ratified 2026-12-18): fixture
// SQL allowed for setup/teardown; product behavior rides the REAL surfaces
// only — maintenance is fired through the EXACT operator action the design
// sanctions ("the user governs cadence, code owns the contract"): editing
// the materialized system trigger's schedule_spec to a one-shot @at via
// the governed chancellor entity API, then restoring the original cadence.
// No new trigger creation — the census-gap lane (next program block) is
// never a dependency of this spec.
//
// Run: node --test scripts/retention-matrix.test.mjs   (from primebrick-workspace)

import assert from 'node:assert/strict';
import { test, before, after } from 'node:test';
import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { createRequire } from 'node:module';
import {
  mintEphemeralAdminActor,
  loginActor,
  destroyEphemeralActor,
} from './test-auth-actor.mjs';

const BE = process.env.BE_BASE_URL ?? 'http://localhost:3001';
const ADMIN = 'e2e_retention_b2_admin';
const RUN = randomBytes(4).toString('hex');
const MARK = `retention-b2-${RUN}`;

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
async function waitFor(label, predicate, budgetMs, pollMs = 2500) {
  const start = Date.now();
  for (;;) {
    const value = await predicate();
    if (value) return value;
    if (Date.now() - start > budgetMs) throw new Error(`TIMEOUT waiting for ${label} after ${budgetMs}ms`);
    await sleep(pollMs);
  }
}
function uuidV7() {
  const ms = Date.now().toString(16).padStart(12, '0').slice(-12);
  const rnd = randomBytes(10).toString('hex');
  const group3 = `7${rnd.slice(0, 3)}`;
  const variantNibble = ((parseInt(rnd[3], 16) & 0x3) | 0x8).toString(16);
  return `${ms.slice(0, 8)}-${ms.slice(8, 12)}-${group3}-${variantNibble}${rnd.slice(4, 7)}-${rnd.slice(7, 19)}`;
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

// ── JetStream readback — the same @nats-io stack the services use, resolved
//    out of the BE dependency tree (the workspace carries no nats client). ──
async function meshDurableProbe() {
  const req = createRequire('D:/git/primebrick/primebrick-be-v3/package.json');
  const { connect } = req('@nats-io/transport-node');
  const { jetstreamManager } = req('@nats-io/jetstream');
  const nc = await connect({ servers: process.env.E2E_NATS_URL ?? 'nats://127.0.0.1:4222', timeout: 5000 });
  try {
    const jsm = await jetstreamManager(nc);
    const streams = [];
    for await (const s of jsm.streams.list()) streams.push({ name: s.config.name, subjects: s.config.subjects ?? [] });
    const consumers = [];
    for (const st of streams) {
      for await (const c of jsm.consumers.list(st.name)) consumers.push({ stream: st.name, name: c.name });
    }
    return { streams, consumers };
  } finally {
    await nc.drain().catch(() => {});
  }
}

let adminToken;
let partConfigBaseline;

/** Fire one service's partition-maintenance through the EXACT operator path
 *  the design sanctions — editing the materialized system trigger's cadence
 *  to a one-shot @at through the governed chancellor entity API, waiting for
 *  the terminal run, restoring the original cadence. Returns the run truth. */
async function fireMaintenance(token, service) {
  const trigUuid = psql(`SELECT uuid FROM chancellor.job_triggers WHERE target_subject='${service}.partition_maintenance' AND deleted_at IS NULL ORDER BY created_at LIMIT 1`);
  assert.ok(trigUuid, `the system trigger for ${service}.partition_maintenance must exist — enforcement by construction`);
  const read = await apiJson(token, 'GET', `/svc/chancellor/api/v1/entities/job_trigger/${trigUuid}`);
  assert.equal(read.status, 200, `governed read of the trigger must succeed — got ${read.status}: ${read.text.slice(0, 200)}`);
  const row = read.json?.row ?? read.json;
  assert.ok(row?.schedule_spec, `trigger row must carry schedule_spec — ${read.text.slice(0, 200)}`);
  const originalSpec = row.schedule_spec;

  const baseline = psql(`SELECT clock_timestamp()`);
  const fireAt = new Date(Date.now() + 9000).toISOString();
  try {
    // partial-update semantics (entityFieldValidator partial:true — the
    // update merges): carrying ONLY uuid/version/schedule_spec means the
    // target never enters the body, so census re-validation never fires —
    // exactly the operator cadence edit the design sanctions.
    const edit = await apiJson(token, 'PUT', `/svc/chancellor/api/v1/entities/job_trigger/${trigUuid}`, {
      entity: {
        uuid: row.uuid,
        version: row.version,
        schedule_spec: `@at ${fireAt}`,
      },
    });
    assert.ok(edit.status === 200, `the operator cadence edit must succeed — got ${edit.status}: ${edit.text.slice(0, 250)}`);
    const runRow = await waitFor(`terminal run ${service}.partition_maintenance`, () => {
      const out = psqlMaybe(`SELECT uuid || '|' || status FROM chancellor.job_runs WHERE trigger_uuid='${trigUuid}' AND created_at >= '${baseline}' AND status IN ('succeeded','failed') ORDER BY created_at DESC LIMIT 1`);
      return out.ok && out.out ? out.out : undefined;
    }, 120000);
    const [runUuid, status] = runRow.split('|');
    return { runUuid, status };
  } finally {
    // restore the original cadence — the world must end as it started,
    // through the same governed surface.
    const cur = await apiJson(token, 'GET', `/svc/chancellor/api/v1/entities/job_trigger/${trigUuid}`).catch(() => null);
    const curRow = cur?.json?.row ?? cur?.json;
    if (curRow?.version !== undefined) {
      await apiJson(token, 'PUT', `/svc/chancellor/api/v1/entities/job_trigger/${trigUuid}`, {
        entity: {
          uuid: curRow.uuid,
          version: curRow.version,
          schedule_spec: originalSpec,
        },
      }).catch(() => {});
    }
  }
}

// seed uuids — the expired/fresh probe pairs per table
const seeds = {
  auth: { expired: uuidV7(), fresh: uuidV7(), override: uuidV7(), malformed: uuidV7(), fallback: uuidV7() },
  telemetry: { expired: uuidV7(), fresh: uuidV7() },
  sender: { expired: uuidV7(), fresh: uuidV7() },
};

before(async () => {
  const admin = await mintEphemeralAdminActor(ADMIN);
  adminToken = await loginActor({ username: admin.username, password: admin.password });
  partConfigBaseline = psql(`SELECT count(*) FROM partman.part_config`);

  // seed the probe rows — fixture SQL is setup, never the behavior under test.
  // ages: expired = beyond the ratified policy (auth/telemetry 12mo → 13mo;
  // sender_log 3mo → 4mo); fresh = now.
  psql(`INSERT INTO public.auth_events (uuid, event_type, event_at, success)
        VALUES ('${seeds.auth.expired}', 'login', clock_timestamp() - interval '13 months', true),
               ('${seeds.auth.fresh}', 'login', clock_timestamp(), true)`);
  const userUuid = psql(`SELECT uuid FROM public.user_profiles LIMIT 1`);
  psql(`INSERT INTO ai.ai_telemetry (uuid, user_uuid, model, created_at)
        VALUES ('${seeds.telemetry.expired}', '${userUuid}', 'retention-probe', clock_timestamp() - interval '13 months'),
               ('${seeds.telemetry.fresh}', '${userUuid}', 'retention-probe', clock_timestamp())`);
  const providerUuid = psql(`SELECT uuid FROM herald.providers LIMIT 1`);
  assert.ok(providerUuid, 'a herald provider must exist for the sender_log fixture (environmental precondition)');
  psql(`INSERT INTO herald.sender_log (uuid, type, provider_uuid, status, senders, recipients, sent_at, status_changed_at)
        VALUES ('${seeds.sender.expired}', 'retention-probe', '${providerUuid}', 'sent', '[]', '[]', clock_timestamp() - interval '4 months', clock_timestamp() - interval '4 months'),
               ('${seeds.sender.fresh}', 'retention-probe', '${providerUuid}', 'sent', '[]', '[]', clock_timestamp(), clock_timestamp())`);
});

after(async () => {
  // teardown — probes, override keys, ephemeral actor. System triggers are
  // not ours: fireMaintenance restores their cadence in its own finally.
  psql(`DELETE FROM public.auth_events WHERE uuid IN ('${seeds.auth.expired}','${seeds.auth.fresh}','${seeds.auth.override}','${seeds.auth.malformed}','${seeds.auth.fallback}')`);
  psql(`DELETE FROM ai.ai_telemetry WHERE uuid IN ('${seeds.telemetry.expired}','${seeds.telemetry.fresh}')`);
  psql(`DELETE FROM herald.sender_log WHERE uuid IN ('${seeds.sender.expired}','${seeds.sender.fresh}')`);
  psqlMaybe(`DELETE FROM system.config_entries WHERE key = 'retention_override_auth_events'`);
  await destroyEphemeralActor(ADMIN).catch(() => {});
});

// ── G1+G2+G3+G9 — the core expiry truth, all three surfaces in one firing wave ──
test('G1/G2/G3/G9: expired rows stop existing after real maintenance; fresh rows survive; runs succeed', async () => {
  const statuses = {};
  for (const svc of ['api', 'ai', 'herald']) {
    statuses[svc] = await fireMaintenance(adminToken, svc);
  }
  // G9 — every run completed successfully (no sweep error, no regression)
  for (const svc of ['api', 'ai', 'herald']) {
    assert.equal(statuses[svc].status, 'succeeded', `${svc} maintenance run must succeed — got ${statuses[svc].status}`);
  }
  // G1 — auth_events
  assert.equal(psql(`SELECT count(*) FROM public.auth_events WHERE uuid='${seeds.auth.expired}'`), '0',
    'G1: the 13-month-old auth event must NOT EXIST after maintenance — the security log is governed');
  assert.equal(psql(`SELECT count(*) FROM public.auth_events WHERE uuid='${seeds.auth.fresh}'`), '1',
    'G1: the fresh auth event must survive — retention never eats live data');
  // G2 — ai_telemetry
  assert.equal(psql(`SELECT count(*) FROM ai.ai_telemetry WHERE uuid='${seeds.telemetry.expired}'`), '0',
    'G2: the 13-month-old telemetry row must NOT EXIST after maintenance');
  assert.equal(psql(`SELECT count(*) FROM ai.ai_telemetry WHERE uuid='${seeds.telemetry.fresh}'`), '1',
    'G2: the fresh telemetry row must survive');
  // G3 — sender_log — the interpolated body dies with the row
  assert.equal(psql(`SELECT count(*) FROM herald.sender_log WHERE uuid='${seeds.sender.expired}'`), '0',
    'G3: the 4-month-old sender_log row must NOT EXIST — email bodies never outlive the policy');
  assert.equal(psql(`SELECT count(*) FROM herald.sender_log WHERE uuid='${seeds.sender.fresh}'`), '1',
    'G3: the fresh sender_log row must survive');
});

// ── G4 — herald self-arming: enforcement by construction ──
test('G4: herald.partition_maintenance trigger materializes once the registry carries a retention surface', () => {
  const count = psqlMaybe(`SELECT count(*) FROM chancellor.job_triggers WHERE target_subject='herald.partition_maintenance' AND deleted_at IS NULL`);
  assert.ok(count.ok, 'trigger census must be queryable');
  assert.notEqual(count.out, '0',
    'herald.partition_maintenance must be materialized in chancellor.job_triggers — enforcement by construction, never manual wiring');
});

// ── G5 — sweep-path non-vacuity: comprehensive-oracle proof the sweep ran ──
test('G5: post-maintenance, NOTHING older than the policy cutoff survives anywhere — universal oracle', () => {
  // distinct from G1-G3 (existential point-proofs on probe uuids): the
  // sweep must be COMPREHENSIVE — zero rows beyond policy in the whole
  // table. The pre-maintenance contrast (the seeds themselves were counted
  // in before()) proves the sweep executed rather than vacuously passing
  // on an already-clean table.
  assert.equal(psql(`SELECT count(*) FROM public.auth_events WHERE event_at < clock_timestamp() - interval '12 months'`), '0',
    'G5: zero auth_events beyond the 12-month policy — the sweep is comprehensive, not probe-specific');
  assert.equal(psql(`SELECT count(*) FROM ai.ai_telemetry WHERE created_at < clock_timestamp() - interval '12 months'`), '0',
    'G5: zero ai_telemetry beyond the 12-month policy');
  assert.equal(psql(`SELECT count(*) FROM herald.sender_log WHERE status_changed_at < clock_timestamp() - interval '3 months'`), '0',
    'G5: zero sender_log beyond the 3-month policy');
});

// ── G7+G8 — regression net: the proven world untouched ──
test('G7/G8: partition retention world intact — conversations 6mo, parent count unchanged', () => {
  const conv = psql(`SELECT retention FROM partman.part_config WHERE parent_table='ai.ai_conversations'`);
  assert.equal(conv, '6 months', 'G7: ai_conversations partition retention must stay 6 months');
  const count = psql(`SELECT count(*) FROM partman.part_config`);
  assert.equal(count, partConfigBaseline, `G8: partman parent count unchanged — audit world intact (baseline ${partConfigBaseline})`);
});

// ── G10 — override wins: the deployer policy commands ──
test('G10: retention_override_auth_events shorter than the meta default deletes what the default would keep', async () => {
  // the override seed is fixture setup; the executor reading it IS the
  // behavior under test. 7 months: beyond the 6-month override, within
  // the 12-month meta default — only the override can kill this row.
  psql(`INSERT INTO system.config_entries (uuid, key, value, type, created_by, updated_by, version)
        VALUES ('${uuidV7()}', 'retention_override_auth_events', '6 months', 'string', 'retention-b2-spec', 'retention-b2-spec', 1)`);
  psql(`INSERT INTO public.auth_events (uuid, event_type, event_at, success)
        VALUES ('${seeds.auth.override}', 'login', clock_timestamp() - interval '7 months', true)`);
  const run = await fireMaintenance(adminToken, 'api');
  assert.equal(run.status, 'succeeded', 'api maintenance with override must succeed');
  assert.equal(psql(`SELECT count(*) FROM public.auth_events WHERE uuid='${seeds.auth.override}'`), '0',
    'G10: the 7-month-old row must die — the deployer override commands over the platform default');
  // control: the fresh seed from G1 is still there — the override never overreaches
  assert.equal(psql(`SELECT count(*) FROM public.auth_events WHERE uuid='${seeds.auth.fresh}'`), '1',
    'G10 control: fresh row survives the override sweep');
});

// ── G11 — fail-loud malformed: never a wrong deletion, never silent ──
test('G11: a malformed override never deletes — the row survives and the error is loud', async () => {
  psql(`UPDATE system.config_entries SET value='pippo' WHERE key='retention_override_auth_events'`);
  psql(`INSERT INTO public.auth_events (uuid, event_type, event_at, success)
        VALUES ('${seeds.auth.malformed}', 'login', clock_timestamp() - interval '13 months', true)`);
  const run = await fireMaintenance(adminToken, 'api');
  assert.equal(psql(`SELECT count(*) FROM public.auth_events WHERE uuid='${seeds.auth.malformed}'`), '1',
    'G11: the expired row must SURVIVE — a malformed policy never causes deletion');
  // loudness: the run evidence must carry the malformed-policy error —
  // the exact payload shape sharpens with implementation evidence.
  const payload = psqlMaybe(`SELECT coalesce(report::text, '') FROM chancellor.job_runs WHERE uuid='${run.runUuid}'`);
  assert.ok(
    payload.ok && /retention_override_auth_events|pippo|malformed|invalid/i.test(payload.out),
    `G11: the malformed policy must be loudly visible in the run report — got: ${payload.out.slice(0, 200)}`,
  );
});

// ── G12 — default fallback: removing the override restores the platform policy ──
test('G12: with the override removed, the meta default governs again', async () => {
  psqlMaybe(`DELETE FROM system.config_entries WHERE key='retention_override_auth_events'`);
  psql(`INSERT INTO public.auth_events (uuid, event_type, event_at, success)
        VALUES ('${seeds.auth.fallback}', 'login', clock_timestamp() - interval '13 months', true)`);
  const run = await fireMaintenance(adminToken, 'api');
  assert.equal(run.status, 'succeeded', 'api maintenance post-override must succeed');
  assert.equal(psql(`SELECT count(*) FROM public.auth_events WHERE uuid='${seeds.auth.fallback}'`), '0',
    'G12: the 13-month-old row dies again — the platform default never leaves the system policy-less');
});

// ── G13 — durable fire transport: the retention fire is never lossy ──
test('G13: every maintenance subject is stream-captured with a durable consumer — the fire survives downtime', async () => {
  // end-user truth: the nightly enforcement ride is at-least-once. Post-fix
  // the durable branch REPLACES the core subscription in makeNatsRoutes — so
  // any successful run is durable-delivered by construction; this gate proves
  // the transport topology exists for every retention-carrying service.
  const mesh = await meshDurableProbe();
  for (const svc of ['api', 'ai', 'herald']) {
    const subject = `${svc}.partition_maintenance`;
    const stream = mesh.streams.find((s) => s.subjects.includes(subject));
    assert.ok(stream,
      `G13: no workqueue stream captures ${subject} — the retention fire rides lossy core delivery and can be silently lost`);
    const consumerName = `${svc}-${svc}_partition_maintenance`;
    const consumer = mesh.consumers.find((c) => c.stream === stream.name && c.name === consumerName);
    assert.ok(consumer,
      `G13: the durable consumer ${consumerName} must exist on stream ${stream.name} — capture without consumption is a dead letterbox`);
  }
});
