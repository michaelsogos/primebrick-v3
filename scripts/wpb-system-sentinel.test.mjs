// wpb-system-sentinel.test.mjs — the WP-B system-sentinel end-user spec.
//
// Plan: primebrick-workspace/ai-plans/arch-nats-durability-campaign.md (WP-B)
// The spec encodes the end-user truths of the block, never the mechanism:
//
//   W1 — a SYSTEM identity calling `crm.emit_fake_event` (a user-permissioned
//        callable the system has no legitimate business on) is DENIED.
//        Today the isSystem double-bypass (rbac branch + `*` permissions)
//        accepts it — proven live 2026-12-18: a system-stamped fire at
//        herald.send.email was taken in charge (sender_log row exists).
//   W2 — POSTURE GUARD (ratified reframe 2026-12-18, user decision):
//        the config.get boot lane stays open BY RATIFIED DESIGN — boot-time
//        callers carry no identity and mesh auth is honor-system anyway;
//        closing it is theater. What makes the open posture SAFE is that
//        shared config carries no secret material BY DESIGN (secrets live
//        in the vault, never in config_entries). This check pins exactly
//        that property: the config.get payload must never contain
//        secret-shaped keys. If anyone ever adds secret material to the
//        shared config, this goes red — the guard dog of the accepted risk.
//   W3 — regression: the operator trigger write through the governed
//        chancellor entity API keeps validating — user-lane traffic is
//        untouched by the block.
//   W4 — regression: a system-fired job (chancellor.sequence_revive) still reaches
//        terminal succeeded — the nightly chain must survive the sentinel
//        migration (forwarder stamps + sdk mounts declarations).
//   W7 — regression: a SYSTEM identity calling `config.get` is ACCEPTED —
//        the infra boot lane must keep working (before: vacuous verify;
//        after: sentinel-declared). THE most dangerous regression of the
//        block — if this dies, no service boots.
//   W8 — regression: a SYSTEM-stamped fire at `herald.send.email` (the
//        mixed archetype — auth-lane emails ride system, operator sends
//        ride users) keeps being taken in charge.
//   W9 — the catalog declares the truth: `herald.send.email` permissions
//        include `_system_process` alongside the user permission (mixed),
//        `crm.emit_fake_event` does NOT carry the sentinel (user-only).
//        Today no sentinel exists anywhere.
//
// Dropped from the end-user spec BY DESIGN (ledgered in the plan): the
// trigger-creator lane constraint (creator system → run_as system only) —
// the materialize caller identity derives from transport-level service
// attestation the probe cannot and must not fake; covered by chancellor
// integration tests at implementation time.
//
// Harness posture: mesh probes ride the REAL sealed fabric (vault-derived
// keys, sdk serialization) through a helper executed in the be-v3 module
// resolution context; operator probes ride the governed entity API;
// fixture SQL for reads/teardown only.
// Run: node --test scripts/wpb-system-sentinel.test.mjs

import assert from 'node:assert/strict';
import { test, before, after } from 'node:test';
import { spawnSync } from 'node:child_process';
import { copyFileSync, rmSync, existsSync } from 'node:fs';
import {
  mintEphemeralAdminActor,
  loginActor,
  destroyEphemeralActor,
} from './test-auth-actor.mjs';

const BE = process.env.BE_BASE_URL ?? 'http://localhost:3001';
const ADMIN = 'e2e_wpb_sentinel_admin';
const BE_V3 = 'D:/git/primebrick/primebrick-be-v3';
const HELPER_SRC = new URL('./wpb-mesh-probe-helper.mjs', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1');
const HELPER_DST = `${BE_V3}/temp-wpb-mesh-runtime.mjs`;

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

/** The mesh probe vehicle: rides the real sealed fabric. The helper file is
 *  copied into be-v3 for module resolution, executed with bun development
 *  conditions (the same resolution the dev services use), and emits exactly
 *  one PROBE_RESULT json line. */
function meshProbe(args) {
  const result = spawnSync('bun', ['--conditions=development', 'temp-wpb-mesh-runtime.mjs', JSON.stringify(args)], {
    cwd: BE_V3,
    encoding: 'utf8',
    timeout: 45000,
  });
  const line = (result.stdout ?? '').split('\n').find((l) => l.startsWith('PROBE_RESULT:'));
  assert.ok(line, `mesh probe must emit PROBE_RESULT — stdout: ${(result.stdout ?? '').slice(0, 400)} stderr: ${(result.stderr ?? '').slice(0, 300)}`);
  return JSON.parse(line.slice('PROBE_RESULT:'.length));
}

let adminToken;
const createdTriggerUuids = [];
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

function discoverLiveMicroserviceCallable() {
  return psql(`SELECT c->>'subject' FROM public.service_registry r, jsonb_array_elements(r.endpoints->'callables'->'callables') c WHERE r.deleted_at IS NULL AND r.status='online' AND COALESCE(r.is_reserved,false) IS NOT TRUE AND r.is_enabled IS NOT FALSE AND c->>'subject' LIKE r.code || '.%' AND (c->'payload_schema'->>'required') IS NULL ORDER BY r.code LIMIT 1`) || undefined;
}

before(async () => {
  copyFileSync(HELPER_SRC, HELPER_DST);
  const admin = await mintEphemeralAdminActor(ADMIN);
  adminToken = await loginActor({ username: admin.username, password: admin.password });
});

after(async () => {
  for (const uuid of createdTriggerUuids.splice(0)) {
    const read = await apiJson(adminToken, 'GET', `/svc/chancellor/api/v1/entities/job_trigger/${uuid}`).catch(() => null);
    const row = read?.json?.row ?? read?.json;
    if (row?.version !== undefined) {
      await apiJson(adminToken, 'DELETE', `/svc/chancellor/api/v1/entities/job_trigger/${uuid}?version=${row.version}`).catch(() => {});
    }
  }
  await destroyEphemeralActor(ADMIN).catch(() => {});
  if (existsSync(HELPER_DST)) rmSync(HELPER_DST, { force: true });
});

// ── W1 — system identity denied on a user-only callable ──────────────────
test('W1: system identity calling crm.emit_fake_event (user-only callable) is DENIED', async () => {
  const probe = meshProbe({
    mode: 'reqrep',
    identity: 'system',
    subject: 'crm.emit_fake_event',
    payload: { event: 'events.crm.customer.on.changed' },
  });
  console.log('W1 probe verdict:', JSON.stringify(probe).slice(0, 300));
  assert.equal(
    probe.accepted,
    false,
    `a system identity has no legitimate business on a user-permissioned callable — the isSystem double-bypass must be dead. verdict: ${JSON.stringify(probe).slice(0, 250)}`,
  );
});

// ── W2 — posture guard: the open boot lane never leaks secret material ───
test('W2: the config.get payload carries ZERO secret-shaped keys (the open-lane posture is safe)', async () => {
  const probe = meshProbe({
    mode: 'reqrep',
    identity: 'user-noperm',
    subject: 'config.get',
    payload: {},
  });
  assert.equal(probe.accepted, true, `precondition: the boot lane answers (open by ratified design). verdict: ${JSON.stringify(probe).slice(0, 250)}`);
  assert.ok(probe.reply, 'precondition: the lane answered with a config payload');
  const config = JSON.parse(probe.reply);
  // Recursively scan every key path of the shared config: nothing whose
  // name even SMELLS like secret material may be present. Secrets live in
  // the vault by platform design — config_entries is operational config.
  // key-name smell test — bare 'token' deliberately absent: operational
  // config legitimately carries token TTLs/lifetimes (durations, not
  // material). This guard pins secret MATERIAL, never operational numbers.
  const SECRET_SHAPE = /secret|password|passwd|private_key|credential|apikey|api_key/i;
  const offenders = [];
  const walk = (node, path) => {
    if (node === null || typeof node !== 'object') return;
    for (const [k, v] of Object.entries(node)) {
      const p = path ? `${path}.${k}` : k;
      if (SECRET_SHAPE.test(k)) offenders.push(p);
      walk(v, p);
    }
  };
  walk(config, '');
  assert.deepEqual(
    offenders,
    [],
    `the open boot lane posture is safe ONLY while shared config carries no secrets — secret-shaped keys found: ${offenders.join(', ')}`,
  );
});

// ── W3 — regression: operator trigger write keeps validating ─────────────
test('W3: regression — operator write targeting a live microservice callable still ACCEPTED', async () => {
  const target = discoverLiveMicroserviceCallable();
  assert.ok(target, 'precondition: at least one microservice callable must be live in the census');
  const res = await operatorCreateTrigger(adminToken, {
    name: 'wpb-w3-probe',
    target_subject: target,
  });
  assert.ok(
    res.status === 200 || res.status === 201,
    `user-lane operator traffic must stay intact (${target}) — got ${res.status}: ${res.text.slice(0, 300)}`,
  );
});

// ── W4 — regression: a system-fired job still reaches terminal succeeded ─
test('W4: regression — a fired chancellor.sequence_revive system job completes succeeded', async () => {
  const trigUuid = psql(`SELECT uuid FROM chancellor.job_triggers WHERE target_subject='chancellor.sequence_revive' AND deleted_at IS NULL ORDER BY created_at LIMIT 1`);
  assert.ok(trigUuid, 'the materialized system trigger for chancellor.sequence_revive must exist');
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
    const runRow = await waitFor('terminal run chancellor.sequence_revive', () => {
      const out = psqlMaybe(`SELECT status || '|' || COALESCE(report::text, '') FROM chancellor.job_runs WHERE trigger_uuid='${trigUuid}' AND created_at >= '${baseline}' AND status IN ('succeeded','failed') ORDER BY created_at DESC LIMIT 1`);
      return out.ok && out.out ? out.out : undefined;
    }, 120000);
    const [status, report] = runRow.split('|');
    assert.equal(
      status,
      'succeeded',
      `the system-fire chain must survive the sentinel migration — forwarder stamping + sdk mount declarations compose. report: ${report.slice(0, 300)}`,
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

// ── W7 — regression: system identity accepted on the infra config lane ───
test('W7: regression — system identity calling config.get is ACCEPTED (the boot lane lives)', async () => {
  const probe = meshProbe({
    mode: 'reqrep',
    identity: 'system',
    subject: 'config.get',
    payload: {},
  });
  console.log('W7 probe verdict:', JSON.stringify(probe).slice(0, 300));
  assert.equal(
    probe.accepted,
    true,
    `the infra boot lane must keep answering service identity — before via explicit declaration, the lane must NEVER die or no service boots. verdict: ${JSON.stringify(probe).slice(0, 250)}`,
  );
});

// ── W8 — regression: system-stamped fire at the mixed callable ───────────
test('W8: regression — system-stamped fire at herald.send.email (mixed archetype) is taken in charge', async () => {
  const requestId = `wpb-w8-${RUN_TOKEN}`;
  const probe = meshProbe({
    mode: 'fire',
    identity: 'system',
    subject: 'herald.send.email',
    payload: {
      request_id: requestId,
      template_code: 'wpb_probe_nonexistent',
      to: ['probe@example.invalid'],
      variables: {},
      initiated_by: 'wpb-probe',
    },
    settleMs: 6000,
    evidence_sql: 'SELECT request_id, status FROM herald.sender_log WHERE request_id = $1',
    evidence_params: [requestId],
  });
  console.log('W8 probe verdict:', JSON.stringify(probe).slice(0, 300));
  assert.ok(
    probe.evidence_rows > 0,
    `the auth-lane email flow rides system identity — the mixed route must keep accepting it (user-perm + sentinel declaration). verdict: ${JSON.stringify(probe).slice(0, 250)}`,
  );
});

// ── W9 — the catalog declares the truth ──────────────────────────────────
test('W9: census catalog declares _system_process exactly where legitimate', () => {
  const heraldPerms = psql(`SELECT c->'permissions' FROM public.service_registry r, jsonb_array_elements(r.endpoints->'callables'->'callables') c WHERE r.code='herald' AND r.deleted_at IS NULL AND c->>'subject'='herald.send.email'`);
  assert.ok(
    heraldPerms.includes('_system_process'),
    `herald.send.email is the mixed archetype — its census permissions must declare the sentinel alongside the user permission. got: ${heraldPerms || 'none'}`,
  );
  assert.ok(
    heraldPerms.includes('herald.send.email'),
    `the user permission must survive — mixed means BOTH lanes. got: ${heraldPerms || 'none'}`,
  );
  const crmPerms = psql(`SELECT c->'permissions' FROM public.service_registry r, jsonb_array_elements(r.endpoints->'callables'->'callables') c WHERE r.code='crm' AND r.deleted_at IS NULL AND c->>'subject'='crm.emit_fake_event'`);
  assert.ok(
    !crmPerms.includes('_system_process'),
    `crm.emit_fake_event is user-only — the sentinel must NOT leak onto routes the system has no business on. got: ${crmPerms || 'none'}`,
  );
});
