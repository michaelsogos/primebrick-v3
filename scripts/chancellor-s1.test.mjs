// chancellor-s1.test.mjs — RED end-user spec, slice S1 of
// ai-plans/job-handler-to-chancellor-rename.md (tasks 3+7+9).
//
// THE end-user truth this spec encodes — the state of the world AFTER the
// single-active cutover, never the mechanism (plan §G.1):
//
//   S1-1  — registry truth: `chancellor` censused+enabled+online on :3006;
//           `job` no longer enabled/online.
//   S1-2  — HTTP truth: `/svc/chancellor/api/v1/openapi.json` answers 200
//           through the real proxy; `/svc/job/...` fails closed (404/502).
//   S1-3  — schema truth: schema `chancellor` exists with the entity tables
//           plus the handwritten `translations` surface.
//   S1-4  — config seeds: the exact 8 seed keys with the transformed values
//           (service_code=chancellor, http_port=3006, …).
//   S1-5  — translation corpus: 299 keys / 2083 rows copied verbatim with the
//           `chancellor.*` namespace; `chancellor.module.name` = "Chancellor"
//           in all seven languages.
//   S1-6  — system triggers rematerialized under `chancellor.job_triggers`
//           with schedule mirrors on `jobs.schedule.chancellor.<uuid>`.
//   S1-7  — end-to-end fire: a trigger created through the REAL
//           `/svc/chancellor` entity API executes a REAL callable
//           (herald.send.email through the production wiring) and lands a
//           terminal row in `chancellor.job_runs` — never in `job.job_runs`.
//   S1-8  — shell census truth: the modules surface exposes the Chancellor
//           module on `/system/chancellor` and no enabled `/system/job`.
//   S1-9  — JOBS stream truth: durable consumers are `chancellor-*`;
//           the old `job-*` consumer cursors are gone.
//   S1-10 — port truth: the process on :3006 identifies as `chancellor`
//           through its public health surface, never as `job`.
//
// Harness posture: identical doctrine as herald-s1 — fixture SQL allowed for
// setup/teardown, product behavior rides the REAL endpoints only. The fake
// Brevo capture server proves the callable actually executed.
//
// Run: node --test scripts/chancellor-s1.test.mjs   (from primebrick-workspace)

import assert from 'node:assert/strict';
import { test, before, after } from 'node:test';
import { spawnSync } from 'node:child_process';
import { createServer } from 'node:http';
import { randomBytes } from 'node:crypto';
import { createRequire } from 'node:module';
import {
  mintEphemeralAdminActor,
  loginActor,
  destroyEphemeralActor,
} from './test-auth-actor.mjs';
import { snapshotBrevoProvider, restoreBrevoProvider } from './fake-brevo-provider-guard.mjs';

// anti-clobbering contract (2026-12-20 — the shared-fleet brevo key was
// destroyed twice by harness repoints that never restored): the snapshot is
// module-level so it ALWAYS precedes the first repoint, whatever the hooks.
const brevoProviderSnap = snapshotBrevoProvider();

const BE = process.env.BE_BASE_URL ?? 'http://localhost:3001';
const ADMIN = 'e2e_chancellor_s1_admin';
const RUN = randomBytes(4).toString('hex');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ── psql over the dev container (fixture SQL — setup/teardown/readback only) ─
function psql(sql) {
  const result = spawnSync('docker', ['exec', '-i', 'primebrick-postgres-18', 'psql', '-U', 'primebrick', '-d', 'primebrick', '-qAt'], {
    input: sql,
    encoding: 'utf8',
    timeout: 15000,
  });
  return (result.stdout ?? '').trim();
}
function psqlMaybe(sql) {
  try {
    return { ok: true, out: psql(sql) };
  } catch (err) {
    return { ok: false, err: String(err.stderr ?? err.message) };
  }
}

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
async function listJobsConsumers() {
  const req = createRequire('D:/git/primebrick/primebrick-be-v3/package.json');
  const { connect } = req('@nats-io/transport-node');
  const { jetstreamManager } = req('@nats-io/jetstream');
  const nc = await connect({ servers: process.env.E2E_NATS_URL ?? 'nats://127.0.0.1:4222', timeout: 5000 });
  try {
    const jsm = await jetstreamManager(nc);
    const names = [];
    for await (const c of jsm.consumers.list('JOBS')) names.push(c.name);
    return names;
  } finally {
    await nc.drain().catch(() => {});
  }
}

// ── fake brevo capture server — the wire proof the callable executed ────────
async function startFakeBrevo() {
  const received = [];
  const server = createServer((req, res) => {
    if (req.method === 'POST') {
      let body = '';
      req.on('data', (c) => (body += c));
      req.on('end', () => {
        let parsed;
        try { parsed = JSON.parse(body); } catch { parsed = body; }
        received.push({ url: req.url, body: parsed, at: Date.now() });
        res.writeHead(201, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ messageId: `fake-${randomBytes(6).toString('hex')}` }));
      });
    } else {
      res.writeHead(200).end('{}');
    }
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  return {
    port,
    url: `http://127.0.0.1:${port}`,
    received,
    close: () => new Promise((r) => server.close(r)),
  };
}

let adminToken;

before(async () => {
  const admin = await mintEphemeralAdminActor(ADMIN);
  adminToken = await loginActor({ username: admin.username, password: admin.password });
  assert.ok(adminToken, 'admin token must mint');
});

after(async () => {
  restoreBrevoProvider(brevoProviderSnap); // the fleet singleton must outlive the run — never leave the fake behind
  // best-effort fixture teardown — rows keyed by this run's markers only.
  psqlMaybe(`UPDATE chancellor.job_triggers SET deleted_at=now(), deleted_by='chancellor-s1-cleanup' WHERE name LIKE 'chancellor-s1-%' AND deleted_at IS NULL`);
  psqlMaybe(`DELETE FROM herald.providers_pii WHERE entity_uuid IN (SELECT uuid FROM herald.providers WHERE from_email='chancellor-s1@primebrick.local')`);
  psqlMaybe(`DELETE FROM herald.providers WHERE from_email='chancellor-s1@primebrick.local'`);
  psqlMaybe(`DELETE FROM herald.email_templates WHERE code='chancellor_s1_probe'`);
  psqlMaybe(`DELETE FROM herald.sender_log WHERE recipients::text LIKE '%chancellor-s1-%'`);
  await destroyEphemeralActor(ADMIN).catch(() => {});
});

// ── S1-1 — registry truth ────────────────────────────────────────────────────
test('S1-1: chancellor is censused enabled+online on :3006 — job is not enabled/online', () => {
  const row = psql(`SELECT code || '|' || coalesce(base_url,'') || '|' || coalesce(is_enabled::text,'') || '|' || coalesce(status,'') FROM public.service_registry WHERE code='chancellor' AND deleted_at IS NULL`);
  assert.ok(row.startsWith('chancellor|'), `service_registry must census chancellor — got: ${row || '(no row)'}`);
  assert.match(row, /:3006/, `chancellor base_url must be the dev port 3006 — got: ${row}`);
  assert.match(row, /\|true\|online$/, `chancellor must be enabled+online — got: ${row}`);
  const schemas = psql(`SELECT coalesce(schemas::text,'') FROM public.service_registry WHERE code='chancellor' AND deleted_at IS NULL`);
  assert.match(schemas, /chancellor/, `chancellor must own the chancellor schema in census — got: ${schemas}`);

  const legacy = psql(`SELECT count(*) FROM public.service_registry WHERE code='job' AND is_enabled AND status='online' AND deleted_at IS NULL`);
  assert.equal(legacy, '0', `job must NOT be enabled+online after the cutover — got ${legacy} live rows`);
});

// ── S1-2 — HTTP truth through the real proxy ─────────────────────────────────
test('S1-2: /svc/chancellor serves — /svc/job fails closed', async () => {
  const open = await apiJson(adminToken, 'GET', '/svc/chancellor/api/v1/openapi.json');
  assert.equal(open.status, 200, `/svc/chancellor openapi must answer 200 — got ${open.status}: ${open.text.slice(0, 150)}`);

  const list = await apiJson(adminToken, 'GET', '/svc/chancellor/api/v1/entities/job_trigger/list?limit=1');
  assert.equal(list.status, 200, `chancellor entity surface must answer 200 — got ${list.status}: ${list.text.slice(0, 150)}`);

  const legacy = await apiJson(adminToken, 'GET', '/svc/job/api/v1/entities/job_trigger/list?limit=1');
  assert.ok(
    legacy.status === 404 || legacy.status === 502,
    `/svc/job must fail closed after the cutover (404 service-not-found or 502 service-offline) — got ${legacy.status}`,
  );
});

// ── S1-3 — schema truth ──────────────────────────────────────────────────────
test('S1-3: schema chancellor exists with the entity tables plus translations', () => {
  const tables = psqlMaybe(`SELECT string_agg(table_name, ',' ORDER BY table_name) FROM information_schema.tables WHERE table_schema='chancellor'`);
  assert.ok(tables.ok, `chancellor schema must exist — psql error: ${tables.err ?? ''}`);
  for (const t of ['config_entries', 'job_schedules', 'job_runs', 'job_triggers', 'job_triggers_audit', 'sequences', 'sequences_audit', 'sequence_counters', 'translations']) {
    assert.ok(tables.out.includes(t), `chancellor schema must contain table ${t} — got: ${tables.out || '(empty schema)'}`);
  }
});

// ── S1-4 — config seeds ──────────────────────────────────────────────────────
test('S1-4: chancellor.config_entries carries the exact transformed seed corpus', () => {
  const rows = psqlMaybe(`SELECT key || '=' || coalesce(value,'') FROM chancellor.config_entries WHERE deleted_at IS NULL ORDER BY key`);
  assert.ok(rows.ok, `chancellor.config_entries must be readable — err: ${rows.err ?? ''}`);
  const map = Object.fromEntries(rows.out.split('\n').filter(Boolean).map((l) => {
    const i = l.indexOf('=');
    return [l.slice(0, i), l.slice(i + 1)];
  }));
  const expected = {
    nats_url: 'nats://127.0.0.1:4222',
    service_code: 'chancellor',
    http_port: '3006',
    service_base_url: 'http://localhost:3006',
    be_base_url: 'http://localhost:3001',
    auth_mode: 'GATEWAY',
    auth_roles_path: 'roles',
    reconcile_interval_ms: '300000',
  };
  for (const [k, v] of Object.entries(expected)) {
    assert.equal(map[k], v, `config ${k} must be ${v} — got: ${map[k] ?? '(missing)'}`);
  }
});

// ── S1-5 — translation corpus ────────────────────────────────────────────────
test('S1-5: chancellor.translations carries the verbatim corpus — module label is Chancellor in 7 languages', () => {
  const counts = psqlMaybe(`SELECT count(DISTINCT key) || '|' || count(*) FROM chancellor.translations WHERE deleted_at IS NULL`);
  assert.ok(counts.ok, `chancellor.translations must exist — err: ${counts.err ?? ''}`);
  const [keys, rowsTotal] = counts.out.split('|');
  assert.equal(keys, '299', `chancellor.translations must carry 299 distinct keys — got ${keys}`);
  assert.equal(rowsTotal, '2083', `chancellor.translations must carry 2083 rows (verbatim corpus) — got ${rowsTotal}`);

  const stray = psql(`SELECT count(*) FROM chancellor.translations WHERE key LIKE 'job.%' AND deleted_at IS NULL`);
  assert.equal(stray, '0', `no translation key may keep the job.* namespace — got ${stray}`);

  const labels = psql(`SELECT count(*) || '|' || count(*) FILTER (WHERE value='Chancellor') FROM chancellor.translations WHERE key='chancellor.module.name' AND deleted_at IS NULL`);
  assert.equal(labels, '7|7', `chancellor.module.name must be "Chancellor" in all 7 languages — got rows|chancellor-valued: ${labels}`);
});

// ── S1-6 — system triggers rematerialized ────────────────────────────────────
test('S1-6: system triggers rematerialize in chancellor.job_triggers with chancellor schedule subjects', () => {
  const sysKeys = psqlMaybe(`SELECT coalesce(string_agg(DISTINCT system_key, ',' ORDER BY system_key),'') FROM chancellor.job_triggers WHERE system_key IS NOT NULL AND deleted_at IS NULL`);
  assert.ok(sysKeys.ok, `chancellor.job_triggers must be readable — err: ${sysKeys.err ?? ''}`);
  for (const expected of ['chancellor.partition_maintenance', 'chancellor.sequence_revive', 'api.partition_maintenance', 'herald.sequence_revive']) {
    assert.ok(sysKeys.out.includes(expected), `system trigger ${expected} must be materialized — got: ${sysKeys.out || '(none)'}`);
  }
  const heraldRule = psql(`SELECT count(*) FROM chancellor.job_triggers WHERE system_key LIKE 'herald.rule.%' AND deleted_at IS NULL`);
  assert.ok(Number(heraldRule) >= 1, `the herald notification-rule trigger must rematerialize — got ${heraldRule}`);

  const badSubjects = psql(`SELECT count(*) FROM chancellor.job_schedules WHERE schedule_subject LIKE 'jobs.schedule.job.%'`);
  assert.equal(badSubjects, '0', `no chancellor schedule mirror may keep the jobs.schedule.job.* owner segment — got ${badSubjects}`);
  const goodSubjects = psql(`SELECT count(*) FROM chancellor.job_schedules WHERE schedule_subject LIKE 'jobs.schedule.chancellor.%'`);
  assert.ok(Number(goodSubjects) >= 1, `armed schedules must use jobs.schedule.chancellor.<uuid> — got ${goodSubjects}`);
});

// ── S1-7 — end-to-end fire through the production wiring ─────────────────────
test('S1-7: trigger created via /svc/chancellor executes herald.send.email — terminal run in chancellor.job_runs, never in job.job_runs', async () => {
  // RED-state short-circuit: no point attempting the flow when the brick is absent.
  const present = psql(`SELECT count(*) FROM public.service_registry WHERE code='chancellor' AND deleted_at IS NULL`);
  assert.notEqual(present, '0', 'chancellor brick must be censused before the fire flow can run');

  const fake = await startFakeBrevo();
  const probeToken = `CHANCELLOR-S1-${RUN}`;
  const recipient = `chancellor-s1-${RUN}@example.com`;
  let triggerUuid;
  try {
    // 1. configure the herald brevo provider THROUGH THE GOVERNED ENTITY API —
    //    same posture as herald-s1 (the key seals service-side, raw SQL is
    //    impossible by design post-FLE). Upsert semantics: repoint a leftover row.
    const providerList = await apiJson(adminToken, 'GET', '/svc/herald/api/v1/entities/provider/list?limit=10');
    const existing = (providerList.json?.rows ?? []).find((r) => r.provider === 'brevo');
    if (existing) {
      const write = await apiJson(adminToken, 'PUT', `/svc/herald/api/v1/entities/provider/${existing.uuid}`, {
        entity: {
          uuid: existing.uuid,
          version: existing.version,
          provider: 'brevo',
          api_key: 'fake',
          api_endpoint: fake.url,
          from_email: 'chancellor-s1@primebrick.local',
          from_name: 'Chancellor S1 E2E',
        },
      });
      assert.ok(write.status === 200, `herald provider update must succeed — got ${write.status}: ${write.text.slice(0, 250)}`);
    } else {
      // Convergent create — the dev lanes run foreign herald fixtures in
      // parallel that wipe+recreate this same row mid-flight (documented
      // cross-lane turbulence). A 409 means the row materialized between
      // our list and our create: re-read and converge through the update
      // path instead of dying on the race. Max 3 rounds, then honest fail.
      let created = false;
      let lastStatus = 0;
      let lastText = '';
      for (let round = 0; round < 3 && !created; round++) {
        const write = await apiJson(adminToken, 'POST', '/svc/herald/api/v1/entities/provider', {
          entity: {
            provider: 'brevo',
            api_key: 'fake',
            api_endpoint: fake.url,
            from_email: 'chancellor-s1@primebrick.local',
            from_name: 'Chancellor S1 E2E',
          },
        });
        lastStatus = write.status;
        lastText = write.text;
        if (write.status === 200 || write.status === 201) { created = true; break; }
        if (write.status !== 409) break;
        const relist = await apiJson(adminToken, 'GET', '/svc/herald/api/v1/entities/provider/list?limit=10');
        const winner = (relist.json?.rows ?? []).find((r) => r.provider === 'brevo');
        if (winner) {
          const upd = await apiJson(adminToken, 'PUT', `/svc/herald/api/v1/entities/provider/${winner.uuid}`, {
            entity: {
              uuid: winner.uuid,
              version: winner.version,
              provider: 'brevo',
              api_key: 'fake',
              api_endpoint: fake.url,
              from_email: 'chancellor-s1@primebrick.local',
              from_name: 'Chancellor S1 E2E',
            },
          });
          lastStatus = upd.status;
          lastText = upd.text;
          created = upd.status === 200;
        }
      }
      assert.ok(created, `herald provider write must succeed — got ${lastStatus}: ${lastText.slice(0, 250)}`);
    }

    // 2. fixture template carrying the unique probe token.
    psql(`INSERT INTO herald.email_templates (uuid, code, language_iso, subject, body_html, body_text, created_by, updated_by, version)
          VALUES ('${uuidV7()}', 'chancellor_s1_probe', 'en-US', 'probe ${probeToken}', '<p>${probeToken}</p>', '${probeToken}', 'chancellor-s1-spec', 'chancellor-s1-spec', 1)`);

    // 3. arm a one-shot trigger aimed at the herald callable — THROUGH THE
    //    CHANCELLOR ENTITY API. This is THE production wiring under test:
    //    schedule declaration → due-forwarder → trampoline → herald.
    const fireAt = new Date(Date.now() + 12000).toISOString();
    const triggerWrite = await apiJson(adminToken, 'POST', '/svc/chancellor/api/v1/entities/job_trigger', {
      entity: {
        name: `chancellor-s1-${RUN}`,
        schedule_spec: `@at ${fireAt}`,
        target_subject: 'herald.send.email',
        run_as: 'author',
        payload_map: {
          request_id: { kind: 'inject', inject: 'uuid' },
          template_code: { kind: 'const', value: 'chancellor_s1_probe' },
          language_iso: { kind: 'const', value: 'en-US' },
          to: { kind: 'const', value: [recipient] },
        },
      },
    });
    assert.ok(triggerWrite.status === 200 || triggerWrite.status === 201, `trigger write via /svc/chancellor must succeed — got ${triggerWrite.status}: ${triggerWrite.text.slice(0, 300)}`);
    triggerUuid = triggerWrite.json?.uuid ?? triggerWrite.json?.entity?.uuid ?? triggerWrite.json?.row?.uuid;
    assert.ok(triggerUuid, `the trigger response must carry the uuid — got: ${triggerWrite.text.slice(0, 200)}`);

    // 4. the terminal run lands in chancellor.job_runs — completed/failed is
    //    terminal; what matters is that CHANCELLOR recorded the execution.
    const runRow = await waitFor('terminal chancellor.job_runs row', () => {
      const out = psqlMaybe(`SELECT status || '|' || schedule_subject FROM chancellor.job_runs WHERE trigger_uuid='${triggerUuid}' AND status IN ('succeeded','failed') ORDER BY created_at DESC LIMIT 1`);
      return out.ok && out.out ? out.out : undefined;
    }, 120000);
    assert.match(runRow, /^succeeded\|/, `the run must complete successfully — got: ${runRow}`);
    assert.match(runRow, /jobs\.schedule\.chancellor\./, `the run's schedule subject must carry the chancellor owner segment — got: ${runRow}`);

    // 5. divergence proof: the legacy schema must record NOTHING for this trigger.
    const legacyRuns = psqlMaybe(`SELECT count(*) FROM job.job_runs WHERE trigger_uuid='${triggerUuid}'`);
    assert.ok(
      !legacyRuns.ok || legacyRuns.out === '0',
      `job.job_runs must NOT record the chancellor-fired run — got ${legacyRuns.out} rows`,
    );

    // 6. the callable really executed: herald rendered+dispatched the mail.
    const logRow = await waitFor('herald sender_log terminal row', () => {
      const out = psqlMaybe(`SELECT status FROM herald.sender_log WHERE recipients::text LIKE '%${recipient}%' AND status <> 'sending' ORDER BY sent_at DESC NULLS LAST LIMIT 1`);
      return out.ok && out.out ? out.out : undefined;
    }, 60000);
    assert.ok(logRow, `herald must log the dispatch for ${recipient}`);

    // 7. and the wire capture proves the provider call happened.
    await waitFor('fake brevo capture', () =>
      fake.received.find((m) => JSON.stringify(m.body).includes(recipient)) ?? null,
    30000, 1000);
  } finally {
    if (triggerUuid) {
      const cur = await apiJson(adminToken, 'GET', `/svc/chancellor/api/v1/entities/job_trigger/${triggerUuid}`).catch(() => null);
      const version = cur?.json?.version ?? cur?.json?.row?.version;
      if (version !== undefined) {
        await apiJson(adminToken, 'DELETE', `/svc/chancellor/api/v1/entities/job_trigger/${triggerUuid}?version=${version}`).catch(() => {});
      }
    }
    psqlMaybe(`UPDATE chancellor.job_triggers SET deleted_at=now(), deleted_by='chancellor-s1-cleanup' WHERE name LIKE 'chancellor-s1-%' AND deleted_at IS NULL`);
    psqlMaybe(`DELETE FROM herald.providers_pii WHERE entity_uuid IN (SELECT uuid FROM herald.providers WHERE from_email='chancellor-s1@primebrick.local')`);
    psqlMaybe(`DELETE FROM herald.providers WHERE from_email='chancellor-s1@primebrick.local'`);
    psqlMaybe(`DELETE FROM herald.email_templates WHERE code='chancellor_s1_probe'`);
    psqlMaybe(`DELETE FROM herald.sender_log WHERE recipients::text LIKE '%${recipient}%'`);
    await fake.close();
  }
});

// ── S1-8 — shell census truth ────────────────────────────────────────────────
test('S1-8: modules surface exposes Chancellor on /system/chancellor — no enabled /system/job', async () => {
  const mods = await apiJson(adminToken, 'GET', '/api/v1/modules');
  assert.equal(mods.status, 200, `modules census must answer 200 — got ${mods.status}`);
  const list = Array.isArray(mods.json) ? mods.json : (mods.json?.modules ?? mods.json?.rows ?? []);
  assert.ok(Array.isArray(list) && list.length > 0, `modules census must parse to a non-empty list — head: ${mods.text.slice(0, 150)}`);

  const chancellor = list.find((m) => m.id === 'chancellor');
  assert.ok(chancellor, `the modules surface must census the chancellor module — ids: ${list.map((m) => m.id).join(',')}`);
  assert.ok((chancellor.route_prefixes ?? []).includes('/system/chancellor'), `chancellor must own /system/chancellor — got: ${JSON.stringify(chancellor.route_prefixes)}`);
  assert.equal(chancellor.label_key, 'chancellor.module.name', `chancellor label key must be namespaced — got: ${chancellor.label_key}`);
  assert.equal(chancellor.part_of, 'system', `chancellor must live under part_of=system — got: ${chancellor.part_of}`);

  const legacy = list.find((m) => (m.route_prefixes ?? []).includes('/system/job') && m.enabled !== false);
  assert.ok(!legacy, `no enabled module may own /system/job after the cutover — got: ${legacy ? JSON.stringify({ id: legacy.id, enabled: legacy.enabled }) : '(none)'}`);
});

// ── S1-9 — JOBS stream consumer truth ────────────────────────────────────────
test('S1-9: JOBS stream durables are chancellor-* — old job-* consumers are gone', async () => {
  const names = await listJobsConsumers();
  for (const expected of ['chancellor-results-recorder', 'chancellor-due-forwarder-user', 'chancellor-due-forwarder-system']) {
    assert.ok(names.includes(expected), `durable ${expected} must exist on JOBS — got: ${names.join(',') || '(none)'}`);
  }
  const legacy = names.filter((n) => n.startsWith('job-'));
  assert.deepEqual(legacy, [], `no job-* consumer may survive the cutover — got: ${legacy.join(',')}`);
  const fossils = names.filter((n) => n === 'job-rules-reloader' || n === 'job-triggers-reloader');
  assert.deepEqual(fossils, [], `fossil reloaders must not be recreated — got: ${fossils.join(',')}`);
});

// ── S1-10 — port identity truth ──────────────────────────────────────────────
test('S1-10: the process on :3006 identifies as chancellor through public health', async () => {
  const res = await fetch('http://localhost:3006/health', { signal: AbortSignal.timeout(5000) });
  assert.equal(res.status, 200, `:3006 health must answer 200 — got ${res.status}`);
  const body = await res.json();
  assert.equal(body.service, 'chancellor', `:3006 must serve service=chancellor, never primebrick-job — got: ${body.service}`);
});
