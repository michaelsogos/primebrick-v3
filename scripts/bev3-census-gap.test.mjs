// bev3-census-gap.test.mjs — the census-gap end-user spec.
//
// Plan: primebrick-workspace/ai-plans/arch-bev3-census-gap.md
// The spec encodes the end-user truths of the block, never the mechanism:
//
//   C1 — an operator write creating a trigger targeting
//        `api.partition_maintenance` through the governed chancellor entity
//        API is ACCEPTED — today the census validation rejects it 400 as
//        unknown, even though the callable exists and runs every night.
//   C2 — same truth for `api.sequence_revive`.
//   C3 — non-vacuity census evidence: the api registry row carries
//        endpoints.callables with both subjects and their payload
//        contracts — today the key is absent entirely.
//   C4 — regression: microservice targets keep validating
//        (`ai.partition_maintenance` accepted) — the widening must not
//        break the existing catalog.
//   C5 — regression fossils stay invisible: a write targeting
//        `job.partition_maintenance` (the decommissioned job-handler, whose
//        fossil row still carries a callables key) is still REJECTED —
//        the widening must never resurrect dead services.
//   C6 — a fired `api.sequence_revive` run reaches terminal `succeeded` —
//        today every run in history failed with the SQL typing error
//        "could not determine data type of parameter $1" (7/7). Fired
//        through the exact operator path: cadence-edit of the materialized
//        system trigger, cadence restored in a finally.
//   C7 — enrollment completeness regression: the api row still carries its
//        events+entities census after the fix — the re-enrollment composes,
//        never clobbers.
//   C8 — events validation: a trigger binding `events.api.user_profile.on.locked`
//        (a real api emit, already powering the herald notification rule)
//        is ACCEPTED — the events census filter widened consistently.
//
// Harness posture: fixture SQL for reads/teardown only; behavior rides the
// REAL governed surfaces — entity API writes exactly as the operator form
// performs them. Run: node --test scripts/bev3-census-gap.test.mjs

import assert from 'node:assert/strict';
import { test, before, after } from 'node:test';
import { spawnSync } from 'node:child_process';
import {
  mintEphemeralAdminActor,
  loginActor,
  destroyEphemeralActor,
} from './test-auth-actor.mjs';

const BE = process.env.BE_BASE_URL ?? 'http://localhost:3001';
const ADMIN = 'e2e_census_gap_admin';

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


/** Discover one live microservice callable (online, not reserved) whose
 *  payload contract has no required fields — the environment-adaptive
 *  regression target. Fixture read only; the behavior under test is the
 *  governed write. */
function discoverLiveMicroserviceCallable() {
  return psql(`SELECT c->>'subject' FROM public.service_registry r, jsonb_array_elements(r.endpoints->'callables'->'callables') c WHERE r.deleted_at IS NULL AND r.status='online' AND COALESCE(r.is_reserved,false) IS NOT TRUE AND r.is_enabled IS NOT FALSE AND c->>'subject' LIKE r.code || '.%' AND (c->'payload_schema'->>'required') IS NULL ORDER BY r.code LIMIT 1`) || undefined;
}

let adminToken;
const createdTriggerUuids = [];

/** The exact operator-form write: create a scheduled trigger through the
 *  governed chancellor entity API. Returns the HTTP truth. Probe names are
 *  run-unique: the entity's uniqueness covers soft-deleted rows, so a
 *  constant name would 409 on the second spec run even though the operator
 *  write itself is perfectly legal. */
const RUN_TOKEN = Date.now().toString(36);
async function operatorCreateTrigger(token, { name, target_subject, event_subject }) {
  const entity = {
    name: `${name}-${RUN_TOKEN}`,
    target_subject,
    run_as: 'author',
    schedule_spec: event_subject ? null : '0 5 * * *',
  };
  if (event_subject) entity.event_subject = event_subject;
  const res = await apiJson(token, 'POST', '/svc/chancellor/api/v1/entities/job_trigger', { entity });
  const row = res.json?.row ?? res.json?.entity ?? res.json;
  if ((res.status === 200 || res.status === 201) && row?.uuid) createdTriggerUuids.push(row.uuid);
  return res;
}

before(async () => {
  const admin = await mintEphemeralAdminActor(ADMIN);
  adminToken = await loginActor({ username: admin.username, password: admin.password });
});

after(async () => {
  // world-clean: every trigger the spec created dies through the same
  // governed surface, then the ephemeral actor.
  for (const uuid of createdTriggerUuids.splice(0)) {
    const read = await apiJson(adminToken, 'GET', `/svc/chancellor/api/v1/entities/job_trigger/${uuid}`).catch(() => null);
    const row = read?.json?.row ?? read?.json;
    if (row?.version !== undefined) {
      await apiJson(adminToken, 'DELETE', `/svc/chancellor/api/v1/entities/job_trigger/${uuid}?version=${row.version}`).catch(() => {});
    }
  }
  await destroyEphemeralActor(ADMIN).catch(() => {});
});

// ── C1 — api.partition_maintenance becomes schedulable by the operator ────
test('C1: operator trigger write targeting api.partition_maintenance is ACCEPTED', async () => {
  const res = await operatorCreateTrigger(adminToken, {
    name: 'census-c1-probe',
    target_subject: 'api.partition_maintenance',
  });
  assert.ok(
    res.status === 200 || res.status === 201,
    `the write must be accepted — the callable exists and runs nightly. got ${res.status}: ${res.text.slice(0, 300)}`,
  );
});

// ── C2 — api.sequence_revive becomes schedulable by the operator ──────────
test('C2: operator trigger write targeting api.sequence_revive is ACCEPTED', async () => {
  const res = await operatorCreateTrigger(adminToken, {
    name: 'census-c2-probe',
    target_subject: 'api.sequence_revive',
  });
  assert.ok(
    res.status === 200 || res.status === 201,
    `the write must be accepted — got ${res.status}: ${res.text.slice(0, 300)}`,
  );
});

// ── C3 — non-vacuity: the api registry row carries the callables census ───
test('C3: api service_registry row carries endpoints.callables with payload contracts', () => {
  const out = psql(`SELECT jsonb_array_length(COALESCE(endpoints->'callables'->'callables', '[]'::jsonb)) FROM public.service_registry WHERE code='api' AND deleted_at IS NULL`);
  assert.ok(Number(out) >= 2, `api row must carry at least 2 census callables (partition_maintenance + sequence_revive) — got ${out || '0/none'}`);
  const subjects = psql(`SELECT string_agg(c->>'subject', ',' ORDER BY c->>'subject') FROM public.service_registry r, jsonb_array_elements(r.endpoints->'callables'->'callables') c WHERE r.code='api' AND r.deleted_at IS NULL`);
  assert.ok(subjects.includes('api.partition_maintenance'), `census must carry api.partition_maintenance — got: ${subjects}`);
  assert.ok(subjects.includes('api.sequence_revive'), `census must carry api.sequence_revive — got: ${subjects}`);
  const withSchema = psql(`SELECT count(*) FROM public.service_registry r, jsonb_array_elements(r.endpoints->'callables'->'callables') c WHERE r.code='api' AND r.deleted_at IS NULL AND c->'payload_schema' IS NOT NULL`);
  assert.ok(Number(withSchema) >= 2, `census callables must carry their payload contracts — the catalog IS the contract, not a name list`);
});

// ── C4 — regression: microservice targets keep validating ─────────────────
test('C4: regression — operator write targeting a live microservice callable still ACCEPTED', async () => {
  const target = discoverLiveMicroserviceCallable();
  assert.ok(target, 'precondition: at least one microservice callable must be live in the census — the world is unhealthy otherwise');
  const res = await operatorCreateTrigger(adminToken, {
    name: 'census-c4-probe',
    target_subject: target,
  });
  assert.ok(
    res.status === 200 || res.status === 201,
    `microservice census must stay intact (${target}) — got ${res.status}: ${res.text.slice(0, 300)}`,
  );
});

// ── C5 — regression: fossils stay invisible ───────────────────────────────
test('C5: regression — write targeting fossil job.partition_maintenance still REJECTED', async () => {
  const res = await operatorCreateTrigger(adminToken, {
    name: 'census-c5-probe',
    target_subject: 'job.partition_maintenance',
  });
  assert.ok(
    res.status === 400 || res.status === 422,
    `the decommissioned job-handler must NEVER validate — the widening must not resurrect fossils. got ${res.status}: ${res.text.slice(0, 200)}`,
  );
});

// ── C6 — sequence_revive fired for real reaches terminal succeeded ────────
test('C6: a fired api.sequence_revive run completes succeeded (never once in history before the fix)', async () => {
  const trigUuid = psql(`SELECT uuid FROM chancellor.job_triggers WHERE target_subject='api.sequence_revive' AND deleted_at IS NULL ORDER BY created_at LIMIT 1`);
  assert.ok(trigUuid, 'the materialized system trigger for api.sequence_revive must exist');
  const read = await apiJson(adminToken, 'GET', `/svc/chancellor/api/v1/entities/job_trigger/${trigUuid}`);
  assert.equal(read.status, 200);
  const row = read.json?.row ?? read.json;
  const originalSpec = row.schedule_spec;
  const baseline = psql(`SELECT clock_timestamp()`);
  const fireAt = new Date(Date.now() + 9000).toISOString();
  try {
    const edit = await apiJson(adminToken, 'PUT', `/svc/chancellor/api/v1/entities/job_trigger/${trigUuid}`, {
      entity: { uuid: row.uuid, version: row.version, schedule_spec: `@at ${fireAt}` },
    });
    assert.ok(edit.status === 200, `cadence edit must succeed — got ${edit.status}: ${edit.text.slice(0, 250)}`);
    const runRow = await waitFor('terminal run api.sequence_revive', () => {
      const out = psqlMaybe(`SELECT status || '|' || COALESCE(report::text, '') FROM chancellor.job_runs WHERE trigger_uuid='${trigUuid}' AND created_at >= '${baseline}' AND status IN ('succeeded','failed') ORDER BY created_at DESC LIMIT 1`);
      return out.ok && out.out ? out.out : undefined;
    }, 120000);
    const [status, report] = runRow.split('|');
    assert.equal(
      status,
      'succeeded',
      `the run must succeed — every run in history failed with "could not determine data type of parameter $1". report: ${report.slice(0, 300)}`,
    );
  } finally {
    const cur = await apiJson(adminToken, 'GET', `/svc/chancellor/api/v1/entities/job_trigger/${trigUuid}`).catch(() => null);
    const curRow = cur?.json?.row ?? cur?.json;
    if (curRow?.version !== undefined) {
      await apiJson(adminToken, 'PUT', `/svc/chancellor/api/v1/entities/job_trigger/${trigUuid}`, {
        entity: { uuid: curRow.uuid, version: curRow.version, schedule_spec: originalSpec },
      }).catch(() => {});
    }
  }
});

// ── C7 — enrollment completeness regression: events+entities survive ──────
test('C7: api row keeps its events+entities census — re-enrollment composes, never clobbers', () => {
  const hasEvents = psql(`SELECT endpoints ? 'events' FROM public.service_registry WHERE code='api' AND deleted_at IS NULL`);
  const hasEntities = psql(`SELECT endpoints ? 'entities' FROM public.service_registry WHERE code='api' AND deleted_at IS NULL`);
  assert.equal(hasEvents, 't', 'events census must survive the re-enrollment');
  assert.equal(hasEntities, 't', 'entities census must survive the re-enrollment');
});

// ── C8 — events validation widened consistently ───────────────────────────
test('C8: operator write binding events.api.user_profile.on.locked is ACCEPTED', async () => {
  const target = discoverLiveMicroserviceCallable();
  assert.ok(target, 'precondition: at least one microservice callable must be live in the census');
  const res = await operatorCreateTrigger(adminToken, {
    name: 'census-c8-probe',
    target_subject: target,
    event_subject: 'events.api.user_profile.on.locked',
  });
  assert.ok(
    res.status === 200 || res.status === 201,
    `a real api emit must validate — the herald notification rule already proves the subject exists. got ${res.status}: ${res.text.slice(0, 300)}`,
  );
});
