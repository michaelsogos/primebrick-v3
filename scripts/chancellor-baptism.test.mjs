/**
 * CHANCELLOR BAPTISM / job-handler dismissione — the final end-user spec
 * (job-handler-to-chancellor-rename.md, Part G.2 — written BEFORE the
 * decommission, per doctrine: the definitive RED that codifies the state
 * of the world AFTER the old brick is gone, never the mechanism).
 *
 * THE end-user truths this spec encodes:
 *
 *   B1 — a real admin arms a real trigger through the real `/svc/chancellor`
 *        entity API → the schedule fires on time → the real callable
 *        (`herald.send.email`) executes → the terminal row lands in
 *        `chancellor.job_runs` — the engine is alive without the old brick.
 *   B2 — querying `job.job_runs` FAILS — after the schema drop the failed
 *        query itself is the strongest divergence witness: there is no
 *        parallel universe where a run could have landed.
 *   B3 — service registry truth: chancellor enabled, zero enabled `job` rows.
 *   B4 — `primebrick-us-v3/job-handler/src` no longer exists in the tree.
 *   B5 — schema `job` no longer exists in the database.
 *   B6 — the modules census exposes Chancellor on `/system/chancellor` and
 *        no enabled module owns `/system/job`.
 *   B7 — port truth: the process on :3006 identifies as `chancellor` through
 *        its public health surface — the old process can never come back
 *        without colliding with the live one.
 *   B8 — JOBS stream truth: durable consumers are `chancellor-*` — no `job-*`
 *        consumer cursor exists.
 *   B9 — ENTITY_EVENTS stream truth: no `jh-*` durable cursor survives; every
 *        live event-trigger binding is owned by a `chancellor-events-*`
 *        consumer. (Added during the task-11 inventory — the engine created
 *        its event listeners with the fossil `jh-` prefix, a rename residual
 *        the textual codemod could never match.)
 *
 * RED-state at writing (2026-12-18): B2/B4/B5 must fail — the folder and the
 * schema still exist by design (the destructive checkpoint is task 11, after
 * explicit user confirmation). B1/B3/B6/B7/B8 are already-green invariants
 * the decommission must never break — that mixture IS the non-vacuity proof:
 * the spec can fail in both directions.
 *
 * Non-vacuity pre-evidence lives in the plan ledger (Part G.3): before the
 * rename, registry `job` online/enabled on :3006, schema `job` with live
 * rows, `/svc/job` + `/system/job` served, `.job.` owner segments and `job-*`
 * consumers — every one of those truths now points at Chancellor or is closed.
 *
 * Harness posture: identical doctrine as herald-baptism/chancellor-s1 —
 * fixture SQL allowed for setup/teardown/readback, product behavior rides
 * the REAL endpoints only.
 *
 * Run: node --test scripts/chancellor-baptism.test.mjs   (from primebrick-workspace)
 */
import assert from 'node:assert/strict';
import { test, before, after } from 'node:test';
import { spawnSync } from 'node:child_process';
import { createServer } from 'node:http';
import { randomBytes } from 'node:crypto';
import { existsSync } from 'node:fs';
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
const ADMIN = 'e2e_chancellor_baptism_admin';
const RUN = randomBytes(4).toString('hex');
const US_DIR = process.env.US_DIR ?? 'D:/git/primebrick/primebrick-us-v3';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ── psql over the dev container (fixture SQL — setup/teardown/readback only) ─
function psql(sql) {
  // ON_ERROR_STOP — plain psql exits 0 even when statements fail, which let
  // a broken ON CONFLICT clause silently skip the template fixture insert
  // while herald's dispatch then failed on the missing template. Fixture
  // errors must be loud: the harness is evidence, never noise.
  const result = spawnSync('docker', ['exec', '-i', 'primebrick-postgres-18', 'psql', '-v', 'ON_ERROR_STOP=1', '-U', 'primebrick', '-d', 'primebrick', '-qAt'], {
    input: sql,
    encoding: 'utf8',
    timeout: 15000,
  });
  if (result.status !== 0) throw new Error(result.stderr ?? 'psql failed');
  return (result.stdout ?? '').trim();
}
function psqlMaybe(sql) {
  try {
    return { ok: true, out: psql(sql) };
  } catch (err) {
    return { ok: false, err: String(err.message ?? err) };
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
  // time-ordered uuid, same shape the platform uses — fixture rows only.
  const now = Date.now().toString(16).padStart(12, '0');
  const rand = randomBytes(10).toString('hex');
  return `${now.slice(0, 8)}-${now.slice(8, 12)}-7${rand.slice(0, 3)}-${(parseInt(rand.slice(3, 5), 16) & 0x3f | 0x80).toString(16)}${rand.slice(5, 7)}-${rand.slice(7)}`.slice(0, 36);
}

async function apiJson(token, method, path, body) {
  const headers = {};
  if (token) headers.cookie = `access_token=${token}`;
  if (body !== undefined) headers['content-type'] = 'application/json';
  // bounded wait — a fetch without signal can hang forever on a half-open
  // socket while foreign lanes restart the backend, and a pending fetch
  // inside the provider guardian keeps the whole test process alive past
  // completion (empirically proven on the first hardened run).
  const res = await fetch(`${BE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(8000),
  });
  const text = await res.text();
  let json;
  try { json = JSON.parse(text); } catch { json = undefined; }
  return { status: res.status, json, text };
}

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

// ── fake brevo — the capture surface proving the callable executed ──────────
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
      res.writeHead(200); res.end('ok');
    }
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  return {
    received,
    url: `http://127.0.0.1:${port}`,
    close: () => new Promise((r) => {
      // keep-alive sockets owned by herald/guardian clients would otherwise
      // linger past close() and hold the event loop open — destroy them.
      server.closeAllConnections?.();
      server.close(r);
    }),
  };
}

let admin;
let adminToken;

before(async () => {
  admin = await mintEphemeralAdminActor(ADMIN);
  adminToken = await loginActor({ username: admin.username, password: admin.password });
  assert.ok(adminToken, 'admin token must mint');
});

after(async () => {
  restoreBrevoProvider(brevoProviderSnap); // the fleet singleton must outlive the run — never leave the fake behind
  psqlMaybe(`DELETE FROM herald.email_templates WHERE code='chancellor_baptism_probe'`);
  psqlMaybe(`DELETE FROM herald.sender_log WHERE recipients::text LIKE '%chancellor-baptism-${RUN}%'`);
  psqlMaybe(`UPDATE chancellor.job_triggers SET deleted_at=now(), deleted_by='chancellor-baptism-cleanup' WHERE name LIKE 'chancellor-baptism-%' AND deleted_at IS NULL`);
  await destroyEphemeralActor(ADMIN).catch(() => {});
});

// ── B1 — the engine is alive without the old brick: real fire end-to-end ────
test('B1: trigger via /svc/chancellor fires on time — herald.send.email executes — terminal run in chancellor.job_runs', async () => {
  const fake = await startFakeBrevo();
  const probeToken = `CHANCELLOR-BAPTISM-${RUN}`;
  const recipient = `chancellor-baptism-${RUN}@example.com`;
  let triggerUuid;
  // hoisted above the try — `let` inside the try block is invisible to the
  // finally clause (separate block scope): the ReferenceError both masked the
  // real failure AND kept the guardian looping forever past process end.
  let guardianStopped = false;
  try {
    // 1. repoint the herald brevo provider at this run's fake server THROUGH
    //    THE GOVERNED ENTITY API — convergent upsert posture (foreign lanes
    //    wipe+recreate the row mid-flight; documented cross-lane turbulence).
    const providerList = await apiJson(adminToken, 'GET', '/svc/herald/api/v1/entities/provider/list?limit=10');
    const existing = (providerList.json?.rows ?? []).find((r) => r.provider === 'brevo');
    const providerEntity = (uuid, version) => ({
      entity: {
        ...(uuid ? { uuid, version } : {}),
        provider: 'brevo',
        api_key: 'fake',
        api_endpoint: fake.url,
        from_email: 'chancellor-baptism@primebrick.local',
        from_name: 'Chancellor Baptism E2E',
      },
    });
    if (existing) {
      const write = await apiJson(adminToken, 'PUT', `/svc/herald/api/v1/entities/provider/${existing.uuid}`, providerEntity(existing.uuid, existing.version));
      assert.ok(write.status === 200, `herald provider update must succeed — got ${write.status}: ${write.text.slice(0, 250)}`);
    } else {
      let created = false;
      let lastStatus = 0;
      let lastText = '';
      for (let round = 0; round < 3 && !created; round++) {
        const write = await apiJson(adminToken, 'POST', '/svc/herald/api/v1/entities/provider', providerEntity());
        lastStatus = write.status;
        lastText = write.text;
        if (write.status === 200 || write.status === 201) { created = true; break; }
        if (write.status !== 409) break;
        const relist = await apiJson(adminToken, 'GET', '/svc/herald/api/v1/entities/provider/list?limit=10');
        const winner = (relist.json?.rows ?? []).find((r) => r.provider === 'brevo');
        if (winner) {
          const upd = await apiJson(adminToken, 'PUT', `/svc/herald/api/v1/entities/provider/${winner.uuid}`, providerEntity(winner.uuid, winner.version));
          lastStatus = upd.status;
          lastText = upd.text;
          created = upd.status === 200;
        }
      }
      assert.ok(created, `herald provider write must succeed — got ${lastStatus}: ${lastText.slice(0, 250)}`);
    }

    // 1b. PROVIDER GUARDIAN — cross-lane turbulence is documented: foreign
    //     herald fixtures steal/repoint this singleton mid-flight (the first
    //     RED run proved it empirically — the row visible afterwards carried
    //     another lane's endpoint and timestamp). The guardian re-converges
    //     the row onto THIS run's fake server every 3s for the whole fire
    //     window — harness robustness, the asserted truths unchanged: the
    //     capture still must happen on the wire, never assumed.
    const guardian = (async () => {
      while (!guardianStopped) {
        try {
          const list = await apiJson(adminToken, 'GET', '/svc/herald/api/v1/entities/provider/list?limit=10');
          const row = (list.json?.rows ?? []).find((r) => r.provider === 'brevo');
          if (row && row.api_endpoint !== fake.url) {
            await apiJson(adminToken, 'PUT', `/svc/herald/api/v1/entities/provider/${row.uuid}`, providerEntity(row.uuid, row.version));
          }
        } catch { /* turbulence tolerated — the capture assertion is the arbiter */ }
        await sleep(3000);
      }
    })();
    guardian.catch(() => {});

    // 2. fixture template carrying the unique probe token.
    psql(`INSERT INTO herald.email_templates (uuid, code, language_iso, subject, body_html, body_text, created_by, updated_by, version)
          VALUES ('${uuidV7()}', 'chancellor_baptism_probe', 'en-US', 'probe ${probeToken}', '<p>${probeToken}</p>', '${probeToken}', 'chancellor-baptism', 'chancellor-baptism', 1)
`);

    // 3-6. the fire chain, attempt-looped: the brevo provider row is a
    //    singleton fought over by parallel lanes (empirically: herald's
    //    dispatch failed with "unable to connect" because the row was stolen
    //    in the exact dispatch second, despite the guardian). The retry only
    //    re-rolls the environmental dice — assertion strictness unchanged:
    //    success still requires the full real chain, never assumed.
    const attemptErrors = [];
    let captured = false;
    for (let attempt = 1; attempt <= 2 && !captured; attempt++) {
      if (attempt > 1) await sleep(2000);
      const senderLogBaseline = Number(psqlMaybe(`SELECT count(*) FROM herald.sender_log WHERE recipients::text LIKE '%${recipient}%'`).out || '0');
      try {
        // arm a one-shot trigger THROUGH THE CHANCELLOR ENTITY API — the
        // production wiring under test: declaration → scheduler →
        // due-forwarder → trampoline → herald. No harness shortcuts.
        const fireAt = new Date(Date.now() + 12000).toISOString();
        const triggerWrite = await apiJson(adminToken, 'POST', '/svc/chancellor/api/v1/entities/job_trigger', {
          entity: {
            name: `chancellor-baptism-${RUN}-a${attempt}`,
            schedule_spec: `@at ${fireAt}`,
            target_subject: 'herald.send.email',
            run_as: 'author',
            payload_map: {
              request_id: { kind: 'inject', inject: 'uuid' },
              template_code: { kind: 'const', value: 'chancellor_baptism_probe' },
              language_iso: { kind: 'const', value: 'en-US' },
              to: { kind: 'const', value: [recipient] },
            },
          },
        });
        if (triggerWrite.status !== 200 && triggerWrite.status !== 201) {
          attemptErrors.push(`attempt ${attempt}: trigger write got ${triggerWrite.status}: ${triggerWrite.text.slice(0, 200)}`);
          continue;
        }
        triggerUuid = triggerWrite.json?.uuid ?? triggerWrite.json?.entity?.uuid ?? triggerWrite.json?.row?.uuid;

        // the terminal run lands in chancellor.job_runs — `succeeded` is the
        // canonical terminal vocabulary (never `completed` — that
        // transcription bug is ledgered in the plan).
        const runRow = await waitFor('terminal chancellor.job_runs row', () => {
          const out = psqlMaybe(`SELECT status || '|' || schedule_subject FROM chancellor.job_runs WHERE trigger_uuid='${triggerUuid}' AND status IN ('succeeded','failed') LIMIT 1`);
          return out.ok && out.out ? out.out : undefined;
        }, 120000);
        if (!runRow.startsWith('succeeded|')) {
          attemptErrors.push(`attempt ${attempt}: run did not succeed — got: ${runRow}`);
          continue;
        }
        if (!/jobs\.schedule\.chancellor\./.test(runRow)) {
          attemptErrors.push(`attempt ${attempt}: schedule subject lacks the chancellor owner segment — got: ${runRow}`);
          continue;
        }

        // the callable really executed: herald logged a NEW terminal dispatch
        // row AND the wire capture proves the provider call happened.
        await waitFor('herald sender_log terminal row', () => {
          const out = psqlMaybe(`SELECT count(*) FROM herald.sender_log WHERE recipients::text LIKE '%${recipient}%' AND status <> 'sending'`);
          return out.ok && Number(out.out || '0') > senderLogBaseline ? out.out : undefined;
        }, 60000);
        await waitFor('fake brevo capture', () =>
          fake.received.find((m) => JSON.stringify(m.body).includes(recipient)) ?? null,
        30000, 1000);
        captured = true;
      } catch (err) {
        attemptErrors.push(`attempt ${attempt}: ${String(err.message ?? err).slice(0, 250)}`);
      }
    }
    assert.ok(captured,
      `the full fire chain must complete end-to-end on at least one attempt — evidence:\n  ${attemptErrors.join('\n  ')}`);
  } finally {
    guardianStopped = true;
    if (triggerUuid) {
      const cur = await apiJson(adminToken, 'GET', `/svc/chancellor/api/v1/entities/job_trigger/${triggerUuid}`).catch(() => null);
      const version = cur?.json?.version ?? cur?.json?.row?.version;
      if (version !== undefined) {
        await apiJson(adminToken, 'DELETE', `/svc/chancellor/api/v1/entities/job_trigger/${triggerUuid}?version=${version}`).catch(() => {});
      }
    }
    await fake.close();
  }
});

// ── B2 — the strongest divergence witness: job.job_runs is not a table ──────
test('B2: querying job.job_runs FAILS — the schema is dropped, there is no parallel universe', () => {
  const legacy = psqlMaybe(`SELECT count(*) FROM job.job_runs LIMIT 1`);
  assert.ok(!legacy.ok,
    `job.job_runs must NOT be queryable after the decommission — the query succeeded with: ${legacy.out}. ` +
    `The failed query itself is the divergence witness: no run can ever have landed in the old world.`,
  );
  assert.match(legacy.err ?? '', /job\.job_runs|does not exist|schema/i,
    `the failure must be the missing relation/schema — got: ${(legacy.err ?? '').slice(0, 200)}`);
});

// ── B3 — service registry truth ─────────────────────────────────────────────
test('B3: chancellor censused+enabled — zero enabled job rows in service_registry', () => {
  const chancellor = psqlMaybe(
    `SELECT count(*) FROM public.service_registry WHERE code='chancellor' AND is_enabled AND deleted_at IS NULL`,
  );
  assert.equal(chancellor.out, '1', 'chancellor must be censused and enabled');
  const legacy = psqlMaybe(
    `SELECT count(*) FROM public.service_registry WHERE code='job' AND is_enabled AND deleted_at IS NULL`,
  );
  assert.equal(legacy.out, '0',
    `no enabled job row may survive in service_registry — got ${legacy.out} live rows`);
});

// ── B4 — the brick directory is gone ────────────────────────────────────────
test('B4: primebrick-us-v3/job-handler/src no longer exists in the tree', () => {
  assert.ok(!existsSync(`${US_DIR}/job-handler/src`),
    `primebrick-us-v3/job-handler must be deleted — directory still present`);
});

// ── B5 — the schema is gone ─────────────────────────────────────────────────
test('B5: schema job no longer exists in the database', () => {
  const present = psqlMaybe(`SELECT count(*) FROM information_schema.schemata WHERE schema_name='job'`);
  assert.equal(present.out, '0', `schema job must be dropped — got ${present.out} schemata`);
});

// ── B6 — the modules census truth ───────────────────────────────────────────
test('B6: modules census exposes Chancellor on /system/chancellor — no enabled /system/job', async () => {
  const mods = await apiJson(adminToken, 'GET', '/api/v1/modules');
  assert.equal(mods.status, 200, `modules census must answer 200 — got ${mods.status}`);
  const list = Array.isArray(mods.json) ? mods.json : (mods.json?.modules ?? mods.json?.rows ?? []);
  assert.ok(Array.isArray(list) && list.length > 0, `modules census must parse to a non-empty list — head: ${mods.text.slice(0, 200)}`);

  const chancellor = list.find((m) => m.id === 'chancellor');
  assert.ok(chancellor, `the modules surface must census the chancellor module — ids: ${list.map((m) => m.id).join(',')}`);
  assert.ok((chancellor.route_prefixes ?? []).includes('/system/chancellor'),
    `chancellor must own /system/chancellor — got: ${JSON.stringify(chancellor.route_prefixes)}`);

  const legacy = list.find((m) => (m.route_prefixes ?? []).includes('/system/job') && m.enabled !== false);
  assert.ok(!legacy,
    `no enabled module may own /system/job after the decommission — got: ${legacy ? JSON.stringify({ id: legacy.id, enabled: legacy.enabled }) : '(none)'}`);
});

// ── B7 — port truth: :3006 identifies as chancellor ─────────────────────────
test('B7: the process on :3006 identifies as chancellor through its public health surface', async () => {
  const health = await fetch('http://localhost:3006/health', { signal: AbortSignal.timeout(4000) }).catch(() => null);
  assert.ok(health, 'chancellor health endpoint must answer on :3006');
  const body = await health.text();
  assert.match(body, /chancellor/, `the health surface must identify as chancellor — got: ${body.slice(0, 200)}`);
  assert.ok(!/"service"\s*:\s*"job"/.test(body) && !/primebrick-job/.test(body),
    `the health surface must NEVER identify as the old service — got: ${body.slice(0, 200)}`);
});

// ── B8 — JOBS stream consumer truth ─────────────────────────────────────────
test('B8: durable consumers on the JOBS stream are chancellor-* — zero job-* cursors survive', async () => {
  const consumers = await listJobsConsumers();
  const legacyConsumers = consumers.filter((c) => c.startsWith('job-'));
  assert.deepEqual(legacyConsumers, [], `no job-* consumer may survive — got: ${legacyConsumers.join(',')}`);
  for (const expected of ['chancellor-results-recorder', 'chancellor-due-forwarder-user', 'chancellor-due-forwarder-system']) {
    assert.ok(consumers.includes(expected), `durable ${expected} must exist on JOBS — got: ${consumers.join(',') || '(none)'}`);
  }
});

// ── B9 — ENTITY_EVENTS consumer truth: the fossil prefix is gone ────────────
test('B9: ENTITY_EVENTS durables — zero jh-* cursors; live event bindings owned by chancellor-events-*', async () => {
  const req = createRequire('D:/git/primebrick/primebrick-be-v3/package.json');
  const { connect } = req('@nats-io/transport-node');
  const { jetstreamManager } = req('@nats-io/jetstream');
  const nc = await connect({ servers: process.env.E2E_NATS_URL ?? 'nats://127.0.0.1:4222', timeout: 5000 });
  try {
    const jsm = await jetstreamManager(nc);
    const names = [];
    for await (const c of jsm.consumers.list('ENTITY_EVENTS')) names.push(c.name);

    const fossils = names.filter((n) => n.startsWith('jh-'));
    assert.deepEqual(fossils, [],
      `no jh-* durable cursor may survive the decommission — got: ${fossils.join(',')}. ` +
      `These are read positions of the dead service generation; the live ones must be owned by chancellor-events-*`);

    // the live event-trigger bindings in chancellor.job_triggers must each
    // have their chancellor-owned listener — the herald rule is the canonical
    // witness (events.api.user_profile.on.locked → herald.notify).
    const liveEventSubjects = psql(
      `SELECT DISTINCT event_subject FROM chancellor.job_triggers WHERE deleted_at IS NULL AND event_subject IS NOT NULL AND suspended_at IS NULL`,
    ).split('\n').filter(Boolean);
    for (const subject of liveEventSubjects) {
      const expected = `chancellor-${subject.replace(/[.>*]+/g, '-').replace(/-$/, '')}`;
      assert.ok(names.includes(expected),
        `live event binding ${subject} must be owned by durable ${expected} — got consumers: ${names.join(',') || '(none)'}`);
    }
  } finally {
    await nc.drain().catch(() => {});
  }
});
