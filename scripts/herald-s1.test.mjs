// herald-s1.test.mjs — RED end-user spec, slice S1 of arch-notification-system.md
//
// Contract: the Herald brick exists as a parallel copy of emailsender, fully
// renamed, schema-sovereign, with per-channel subjects, zero rewire of the
// existing platform. End-user results pinned here (plan §D.3):
//   G1 — herald is censused: service_registry row + shell modules surface
//   G2 — schema `herald` with the copied tables + user_locked seeds en-US/it-IT
//   G3 — callable `herald.send.email` censused (visible to the trigger form)
//   G4 — RBAC enforced on the herald entity surface (denial actor denied, admin allowed)
//   G5 — end-to-end send: provider configured via the governed entity API →
//        trigger fired → mail rendered+sent → sender_log row + provider capture
//   G6 — emailsender regression: still censused, enabled, sender_log intact
//
// Harness doctrine: the spec is a real client of the platform. Provider writes
// go through the governed entity API (post-FLE the key seals service-side —
// raw SQL is impossible BY DESIGN). The trigger fire path is the production
// wiring (job-handler durable machinery), never a test backdoor.
//
// Run: node --test scripts/herald-s1.test.mjs   (from primebrick-workspace)

import assert from 'node:assert/strict';
import { test, before, after } from 'node:test';
import { execSync, spawnSync } from 'node:child_process';
import { createServer } from 'node:http';
import { randomBytes } from 'node:crypto';
import {
  mintEphemeralAdminActor,
  mintEphemeralUserActor,
  loginActor,
  destroyEphemeralActor,
} from './test-auth-actor.mjs';
import { snapshotBrevoProvider, restoreBrevoProvider } from './fake-brevo-provider-guard.mjs';

// anti-clobbering contract (2026-12-20 — the shared-fleet brevo key was
// destroyed twice by harness repoints that never restored): the snapshot is
// module-level so it ALWAYS precedes the first repoint, whatever the hooks.
const brevoProviderSnap = snapshotBrevoProvider();

const BE = process.env.BE_BASE_URL ?? 'http://localhost:3001';
const ADMIN = 'e2e_herald_admin';
const USER = 'e2e_herald_user';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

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

// ── fake brevo capture server ────────────────────────────────────────────────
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
let userToken;
let adminUsername;
let userUsername;

before(async () => {
  const admin = await mintEphemeralAdminActor(ADMIN);
  adminUsername = admin.username;
  adminToken = await loginActor({ username: admin.username, password: admin.password });
  const user = await mintEphemeralUserActor();
  userUsername = user.username;
  userToken = await loginActor({ username: user.username, password: user.password });
});

after(async () => {
  restoreBrevoProvider(brevoProviderSnap); // the fleet singleton must outlive the run — never leave the fake behind
  await destroyEphemeralActor(adminUsername).catch(() => {});
  await destroyEphemeralActor(userUsername).catch(() => {});
});

// ── G1 — herald censused ─────────────────────────────────────────────────────
test('G1: herald is censused in service_registry and in the shell modules surface', async () => {
  const row = psql(`SELECT code || '|' || coalesce(base_url,'') || '|' || coalesce(is_enabled::text,'') FROM public.service_registry WHERE code='herald' AND deleted_at IS NULL`);
  assert.ok(row.startsWith('herald|'), `service_registry must census herald — got: ${row || '(no row)'}`);
  assert.match(row, /:3008/, `herald base_url must be the dev port 3008 — got: ${row}`);
  const schemas = psql(`SELECT coalesce(schemas::text,'') FROM public.service_registry WHERE code='herald'`);
  assert.match(schemas, /herald/, `herald must own the herald schema in census — got: ${schemas}`);

  const mods = await apiJson(adminToken, 'GET', '/api/v1/modules');
  assert.equal(mods.status, 200, `modules census must answer 200 — got ${mods.status}`);
  assert.match(mods.text, /herald/i, 'the shell modules surface must contain the herald module');
});

// ── G2 — schema + tables + seeds ─────────────────────────────────────────────
test('G2: schema herald exists with the copied tables and the user_locked seeds', () => {
  const tables = psqlMaybe(`SELECT string_agg(table_name, ',' ORDER BY table_name) FROM information_schema.tables WHERE table_schema='herald'`);
  assert.ok(tables.ok, `herald schema must exist — psql error: ${tables.err ?? ''}`);
  for (const t of ['config_entries', 'email_templates', 'email_template_sections', 'providers', 'providers_pii', 'sender_log']) {
    assert.ok(tables.out.includes(t), `herald schema must contain table ${t} — got: ${tables.out}`);
  }
  const langs = psql(`SELECT string_agg(language_iso, ',' ORDER BY language_iso) FROM herald.email_templates WHERE code='user_locked' AND deleted_at IS NULL`);
  assert.match(langs, /en-US/, `user_locked must be seeded en-US — got: ${langs}`);
  assert.match(langs, /it-IT/, `user_locked must be seeded it-IT — got: ${langs}`);
});

// ── G3 — callable censused ───────────────────────────────────────────────────
test('G3: callable herald.send.email is censused in service_registry endpoints', () => {
  const endpoints = psql(`SELECT coalesce(endpoints::text,'') FROM public.service_registry WHERE code='herald'`);
  assert.match(endpoints, /herald\.send\.email/, `herald.send.email must be declared as a callable — endpoints: ${endpoints.slice(0, 200)}`);
});

// ── G4 — RBAC enforcement on the entity surface ──────────────────────────────
test('G4: herald entity surface enforces permissions — denial actor denied, admin allowed', async () => {
  const denied = await apiJson(userToken, 'GET', '/svc/herald/api/v1/entities/email_template/list?limit=5');
  assert.ok(denied.status === 401 || denied.status === 403, `denial actor must be denied on herald entities — got ${denied.status}`);
  const allowed = await apiJson(adminToken, 'GET', '/svc/herald/api/v1/entities/email_template/list?limit=5');
  assert.equal(allowed.status, 200, `admin must read herald email_template list — got ${allowed.status}: ${allowed.text.slice(0, 200)}`);
});

// ── G5 — end-to-end send through the production wiring ───────────────────────
test('G5: provider configured via governed API → trigger fire → mail sent → sender_log + provider capture', async (t) => {
  // RED-state short-circuit: no point attempting the flow when the brick is absent.
  const present = psql(`SELECT count(*) FROM public.service_registry WHERE code='herald' AND deleted_at IS NULL`);
  assert.notEqual(present, '0', 'herald brick must be censused before the send flow can run');

  const fake = await startFakeBrevo();
  const probeToken = `HERALD-E2E-${randomBytes(4).toString('hex')}`;
  const recipient = `herald-e2e-${randomBytes(4).toString('hex')}@example.com`;
  let triggerUuid;
  try {
    // 1. configure the brevo provider of herald THROUGH THE GOVERNED ENTITY API
    //    (post-FLE the api_key seals service-side — a real client write).
    const providerWrite = await apiJson(adminToken, 'POST', '/svc/herald/api/v1/entities/provider', {
      entity: {
        provider: 'brevo',
        api_key: 'fake',
        api_endpoint: fake.url,
        from_email: 'herald-e2e@primebrick.local',
        from_name: 'Herald E2E',
      },
    });
    assert.ok(providerWrite.status === 200 || providerWrite.status === 201, `provider write via governed API must succeed — got ${providerWrite.status}: ${providerWrite.text.slice(0, 250)}`);

    // 2. fixture template with a unique probe token in the body — SQL is fine
    //    here (templates are not field-secured), same posture as the platform fixtures.
    psql(`INSERT INTO herald.email_templates (uuid, code, language_iso, subject, body_html, body_text, created_by, updated_by, version)
          VALUES ('${uuidV7()}', 'herald_e2e_probe', 'en-US', 'probe ${probeToken}', '<p>${probeToken}</p>', '${probeToken}', 'herald-e2e-spec', 'herald-e2e-spec', 1)`);

    // 3. arm a one-shot trigger aimed at the herald callable — the production
    //    wiring: durable schedule fire → payload_map → herald.send.email.
    const fireAt = new Date(Date.now() + 12000).toISOString();
    const triggerWrite = await apiJson(adminToken, 'POST', '/svc/job/api/v1/entities/job_trigger', {
      entity: {
        name: `herald-e2e-spec-${Date.now()}`,
        schedule_spec: `@at ${fireAt}`,
        target_subject: 'herald.send.email',
        run_as: 'author',
        payload_map: {
          request_id: { kind: 'inject', inject: 'uuid' },
          template_code: { kind: 'const', value: 'herald_e2e_probe' },
          language_iso: { kind: 'const', value: 'en-US' },
          to: { kind: 'const', value: [recipient] },
        },
      },
    });
    assert.ok(triggerWrite.status === 200 || triggerWrite.status === 201, `trigger write must succeed — got ${triggerWrite.status}: ${triggerWrite.text.slice(0, 300)}`);
    triggerUuid = triggerWrite.json?.uuid ?? triggerWrite.json?.entity?.uuid ?? triggerWrite.json?.row?.uuid;

    // 4. the mail lands: sender_log row carries recipient + rendered probe token.
    // taken-charge is asynchronous by contract: the row first appears in
    // 'sending' (persisted, not yet executed) — the gate waits the TERMINAL
    // state, never the first appearance.
    const logRow = await waitFor('herald sender_log row terminal state', () => {
      const out = psqlMaybe(`SELECT status || '|' || coalesce(recipients::text,'') || '|' || coalesce(substring(interpolated_sent_message from 1 for 200),'') FROM herald.sender_log WHERE recipients::text LIKE '%${recipient}%' AND status <> 'sending' ORDER BY sent_at DESC NULLS LAST LIMIT 1`);
      return out.ok && out.out ? out.out : undefined;
    }, 120000);
    assert.match(logRow, new RegExp(recipient.replace(/[.@]/g, '\\$&')), `sender_log recipients must carry the probe recipient — got: ${logRow}`);
    assert.match(logRow, new RegExp(probeToken), `sender_log interpolated content must carry the rendered probe token — got: ${logRow.slice(0, 200)}`);

    // 5. the provider actually received the send — the wire capture.
    await waitFor('fake brevo capture', () => (fake.received.length > 0 ? fake.received : undefined), 15000, 1000);
    const captureText = JSON.stringify(fake.received);
    assert.match(captureText, new RegExp(recipient.replace(/[.@]/g, '\\$&')), `the brevo wire must carry the recipient — capture: ${captureText.slice(0, 300)}`);
  } finally {
    if (triggerUuid) {
      await apiJson(adminToken, 'DELETE', `/svc/job/api/v1/entities/job_trigger/${triggerUuid}`).catch(() => {});
    } else {
      psqlMaybe(`UPDATE job.job_triggers SET deleted_at=now(), deleted_by='herald-e2e-spec-cleanup' WHERE name LIKE 'herald-e2e-spec-%' AND deleted_at IS NULL`);
    }
    psqlMaybe(`DELETE FROM herald.providers_pii WHERE entity_uuid IN (SELECT uuid FROM herald.providers WHERE from_email='herald-e2e@primebrick.local')`);
    psqlMaybe(`DELETE FROM herald.providers WHERE from_email='herald-e2e@primebrick.local'`);
    psqlMaybe(`DELETE FROM herald.email_templates WHERE code='herald_e2e_probe'`);
    await fake.close();
  }
});

// ── G6 — emailsender regression ──────────────────────────────────────────────
test('G6: emailsender regression — still censused, enabled, sender_log intact', () => {
  const row = psql(`SELECT code || '|' || coalesce(is_enabled::text,'') FROM public.service_registry WHERE code='emailsender' AND deleted_at IS NULL`);
  assert.match(row, /emailsender\|true/, `emailsender must remain censused and enabled during coexistence — got: ${row}`);
  const logCount = psqlMaybe(`SELECT count(*) FROM emailsender.sender_log`);
  assert.ok(logCount.ok, `emailsender.sender_log must remain readable — err: ${logCount.err ?? ''}`);
  const endpoints = psql(`SELECT coalesce(endpoints::text,'') FROM public.service_registry WHERE code='emailsender'`);
  assert.match(endpoints, /emailsender\.send/, 'emailsender.send callable must remain censused — zero rewire invariant');
});
