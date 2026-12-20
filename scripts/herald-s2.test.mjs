// herald-s2.test.mjs — RED end-user spec, slice S2 of arch-notification-system.md
//
// Contract: the notification-rules engine — HERALD RULES arm JH TRIGGERS, JH
// listens and passes through, HERALD processes. End-user results pinned here
// (plan §design implementation-grade S2, ratifiche F1/F2/F3 del 2026-12-17):
//   G1 — the rules domain is censused: `notification_rule` entity surface on
//        herald + callable `herald.notify` in service_registry endpoints
//   G2 — RBAC enforced on the rules surface (denial actor denied, admin allowed)
//   G3 — arming is end-user visible: a rule created through the governed entity
//        API arms a job_trigger row the admin can see in the job surface —
//        right event binding, target herald.notify, run_as system
//   G4 — the chain fires end-to-end: event fired through the platform's own
//        choreography (one-shot trigger → crm.emit_fake_event → the event) →
//        the notification is delivered: BOTH recipients (static const AND
//        dynamic path resolved from the event payload), the template rendered
//        with the event-derived variable, in the rule's fixed language;
//        sender_log rows land terminal
//   G5 — disable is the cascade: deleting the rule soft-deletes the trigger —
//        the event refires into SILENCE
//   G6 — re-enable is the reverse cascade: restoring the rule restores the
//        trigger — the chain delivers again
//   G7 — regressions: herald.send.email human door + emailsender brick intact
//
// Harness doctrine (same as S1): the spec is a real client of the platform.
// The rule writes go through the governed entity API because the arming
// cascade lives in that write path — SQL on the rules table would be a
// backdoor around the very machinery under test. The event fire path is the
// production wiring — never a hand-published NATS message.
//
// Run: node --test scripts/herald-s2.test.mjs   (from primebrick-workspace)

import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import { createServer } from 'node:http';
import { randomBytes } from 'node:crypto';
import {
  mintEphemeralAdminActor,
  mintEphemeralUserActor,
  destroyEphemeralActor,
  loginActor,
} from './test-auth-actor.mjs';
import { snapshotBrevoProvider, restoreBrevoProvider } from './fake-brevo-provider-guard.mjs';

// anti-clobbering contract (2026-12-20 — the shared-fleet brevo key was
// destroyed twice by harness repoints that never restored): the snapshot is
// module-level so it ALWAYS precedes the first repoint, whatever the hooks.
const brevoProviderSnap = snapshotBrevoProvider();

const BE = process.env.BE_BASE_URL ?? 'http://localhost:3001';
const ADMIN = 'e2e_herald_s2_admin';

function psql(sql) {
  return execSync(
    `docker exec primebrick-postgres-18 psql -U primebrick -d primebrick -t -A -c "${sql.replace(/"/g, '\\"')}"`,
    { encoding: 'utf8' },
  ).trim();
}
function psqlMaybe(sql) {
  try {
    return { ok: true, out: psql(sql) };
  } catch (error) {
    return { ok: false, error };
  }
}
async function waitFor(label, predicate, budgetMs, pollMs = 2500) {
  const deadline = Date.now() + budgetMs;
  for (;;) {
    const value = await predicate();
    if (value) return value;
    if (Date.now() > deadline) throw new Error(`timeout waiting for ${label}`);
    await new Promise((r) => setTimeout(r, pollMs));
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

// ── fake brevo capture server — identical posture to S1 ─────────────────────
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
  fake = await startFakeBrevo();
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
  if (fake) await fake.close().catch(() => {});
});

// ── G1 — the rules domain is censused ────────────────────────────────────────
test('G1: notification_rule entity surface and herald.notify callable are censused', async () => {
  const endpoints = psqlMaybe(
    `SELECT count(*) FROM public.service_registry WHERE code='herald' AND deleted_at IS NULL AND endpoints::text LIKE '%herald.notify%'`,
  );
  assert.ok(endpoints.ok && endpoints.out !== '0', 'herald.notify must be censused in service_registry endpoints');

  const meta = await apiJson(adminToken, 'GET', '/svc/herald/api/v1/entities/notification_rule/meta');
  assert.equal(meta.status, 200, `notification_rule meta must be served — got ${meta.status}: ${meta.text.slice(0, 200)}`);
});

// ── G2 — RBAC on the rules surface ──────────────────────────────────────────
test('G2: rules surface enforces permissions — denial actor denied, admin allowed', async () => {
  const denied = await apiJson(userToken, 'GET', '/svc/herald/api/v1/entities/notification_rule/list');
  assert.ok(denied.status === 401 || denied.status === 403, `the denial actor must be rejected — got ${denied.status}`);
  const allowed = await apiJson(adminToken, 'GET', '/svc/herald/api/v1/entities/notification_rule/list');
  assert.equal(allowed.status, 200, `the admin must read the rules surface — got ${allowed.status}: ${allowed.text.slice(0, 200)}`);
});

// ── shared chain fixture — created once for G3-G6, the cascade lifecycle ────
const probeToken = `HERALD-S2-${randomBytes(4).toString('hex')}`;
const staticRecipient = `s2-static-${randomBytes(4).toString('hex')}@example.com`;
const templateCode = `s2_probe_${randomBytes(3).toString('hex')}`;
let fake;
let ruleUuid;
let chainReady = false;
let capturedAtG4 = 0;

async function setupChainFixture() {
  if (chainReady) return;

  // 1. provider through the governed entity API — same posture as S1.
  const providerWrite = await apiJson(adminToken, 'POST', '/svc/herald/api/v1/entities/provider', {
    entity: {
      provider: 'brevo',
      api_key: 'fake',
      api_endpoint: fake.url,
      from_email: 's2-e2e@primebrick.local',
      from_name: 'Herald S2 E2E',
    },
  });
  assert.ok(providerWrite.status === 200 || providerWrite.status === 201, `provider write must succeed — got ${providerWrite.status}: ${providerWrite.text.slice(0, 250)}`);

  // 2. fixture template in BOTH languages — the language-orthogonality proof:
  //    the rule picks it-IT, the render must be the Italian row. Handlebars
  //    variable {{customer_name}} resolves from the event payload mapping.
  for (const [lang, subject, bodyText] of [
    ['en-US', `EN ${probeToken} {{customer_name}}`, `EN ${probeToken} {{customer_name}}`],
    ['it-IT', `IT ${probeToken} {{customer_name}}`, `IT ${probeToken} {{customer_name}}`],
  ]) {
    psql(`INSERT INTO herald.email_templates (uuid, code, language_iso, subject, body_html, body_text, created_by, updated_by, version) VALUES ('${uuidV7()}', '${templateCode}', '${lang}', '${subject}', '<p>${bodyText}</p>', '${bodyText}', 's2-e2e-spec', 's2-e2e-spec', 1)`);
  }

  // 3. THE object under test — the rule write through the governed entity API.
  //    Recipients 1..N mixing a static const address and a dynamic path into
  //    the event payload (the fake customer's email — nested under entity.after
  //    per the crm semantic-event wire shape) — the ratified payload_map
  //    mechanism. Variables map the event payload onto the template namespace.
  const ruleWrite = await apiJson(adminToken, 'POST', '/svc/herald/api/v1/entities/notification_rule', {
    entity: {
      event_subject: 'events.crm.customer.on.high_value',
      channel: 'email',
      template_code: templateCode,
      language_mode: 'fixed',
      language: 'it-IT',
      recipients: [
        { kind: 'const', value: staticRecipient },
        { kind: 'path', path: '$.entity.after.email' },
      ],
      variables_map: {
        customer_name: { kind: 'path', path: '$.entity.after.display_name' },
      },
    },
  });
  assert.ok(ruleWrite.status === 200 || ruleWrite.status === 201, `rule write via governed API must succeed — got ${ruleWrite.status}: ${ruleWrite.text.slice(0, 400)}`);
  ruleUuid = ruleWrite.json?.uuid ?? ruleWrite.json?.entity?.uuid ?? ruleWrite.json?.row?.uuid;
  assert.ok(ruleUuid, 'the rule write must return the row uuid');
  chainReady = true;
}

async function fireHighValueEvent() {
  // the production choreography: a one-shot trigger invokes crm.emit_fake_event
  // (the platform's own governed PoC emitter) which republishes the event with
  // the caller's auth — never a hand-published NATS message.
  const fireAt = new Date(Date.now() + 10000).toISOString();
  const write = await apiJson(adminToken, 'POST', '/svc/job/api/v1/entities/job_trigger', {
    entity: {
      name: `s2-e2e-fire-${Date.now()}`,
      schedule_spec: `@at ${fireAt}`,
      target_subject: 'crm.emit_fake_event',
      run_as: 'author',
      payload_map: {
        event: { kind: 'const', value: 'events.crm.customer.on.high_value' },
      },
    },
  });
  assert.ok(write.status === 200 || write.status === 201, `fire trigger write must succeed — got ${write.status}: ${write.text.slice(0, 300)}`);
  const uuid = write.json?.uuid ?? write.json?.entity?.uuid ?? write.json?.row?.uuid;
  assert.ok(uuid, 'the fire trigger must return its uuid');
  return uuid;
}


async function ruleVersion(ruleUuid) {
  const list = await apiJson(adminToken, 'GET', `/svc/herald/api/v1/entities/notification_rule/list?deleted_records=INCLUDED&limit=100`);
  const rows = list.json?.items ?? list.json?.rows ?? [];
  const row = rows.find((r) => r.uuid === ruleUuid);
  return row?.version;
}

async function cleanupFireTrigger(uuid) {
  if (!uuid) return;
  try {
    const list = await apiJson(adminToken, 'GET', `/svc/job/api/v1/entities/job_trigger/list?deleted_records=INCLUDED&limit=100`);
    const rows = list.json?.items ?? list.json?.rows ?? [];
    const v = rows.find((r) => r.uuid === uuid)?.version;
    if (v !== undefined) await apiJson(adminToken, 'DELETE', `/svc/job/api/v1/entities/job_trigger/${uuid}?version=${v}`).catch(() => {});
  } catch {
    // cleanup is best-effort — a spent one-shot trigger is inert residue anyway.
  }
}

async function activeHeraldTriggers() {
  const list = await apiJson(adminToken, 'GET', '/svc/job/api/v1/entities/job_trigger/list?limit=100');
  if (list.status !== 200) return [];
  const rows = list.json?.rows ?? list.json?.items ?? list.json?.data ?? [];
  return rows.filter((r) => r.target_subject === 'herald.notify');
}

// ── G3 — arming is end-user visible ──────────────────────────────────────────
test('G3: creating a rule arms a job_trigger the admin can see — right event, target, lane', async () => {
  await setupChainFixture();

  const row = await waitFor('armed trigger visible in the job surface', async () => {
    const rows = await activeHeraldTriggers();
    const found = rows.find((r) => r.event_subject === 'events.crm.customer.on.high_value');
    return found ?? undefined;
  }, 30000, 1500);

  assert.equal(row.run_as, 'system', `the armed trigger must ride the system lane — got ${row.run_as}`);
  assert.ok(!row.schedule_spec, 'an event-sourced armed trigger carries no schedule');
  assert.ok(row.system_key, 'the armed trigger is keyed for the reconcile cascade');
  assert.match(String(row.system_key), /herald\.rule\./, `the key namespaces the arming to herald rules — got ${row.system_key}`);
});

// ── G4 — the chain fires end-to-end ──────────────────────────────────────────
test('G4: event fire → notification delivered to both recipients, event variables rendered, fixed language honored', async () => {
  await setupChainFixture();

  const fireUuid = await fireHighValueEvent();
  try {
    await waitFor('fake brevo capture of the notification chain', () => {
      const hits = fake.received.filter((c) => JSON.stringify(c.body).includes(probeToken));
      return hits.length > 0 ? hits : undefined;
    }, 180000, 3000);

    const allCaptures = JSON.stringify(fake.received.map((c) => c.body));
    assert.match(allCaptures, new RegExp(staticRecipient.replace(/[.@]/g, '\\$&')), 'the static const recipient must receive the mail');
    assert.match(allCaptures, /mario\.rossi@acme\.example/, 'the dynamic path recipient resolved from the event payload must receive the mail');

    // the render: Italian fixed language + the event-derived variable.
    assert.ok(allCaptures.includes(`IT ${probeToken}`), 'the render must honor the fixed it-IT language, never the en-US row');
    assert.match(allCaptures, /Mario Rossi/, 'the template variable customer_name must render from the event payload');

    await waitFor('sender_log terminal rows for the chain', () => {
      const out = psqlMaybe(`SELECT count(*) FROM herald.sender_log WHERE interpolated_sent_message LIKE '%${probeToken}%' AND status <> 'sending'`);
      return out.ok && out.out !== '0' && out.out !== '' ? out.out : undefined;
    }, 60000);
    capturedAtG4 = fake.received.length;
  } finally {
    await cleanupFireTrigger(fireUuid);
  }
});

// ── G5 — disable is the cascade ──────────────────────────────────────────────
test('G5: deleting the rule soft-deletes the trigger — the refired event lands in silence', async () => {
  await setupChainFixture();
  assert.ok(ruleUuid, 'the chain fixture must have produced a rule');

  const del = await apiJson(adminToken, 'DELETE', `/svc/herald/api/v1/entities/notification_rule/${ruleUuid}?version=${await ruleVersion(ruleUuid)}`);
  assert.ok(del.status === 200 || del.status === 204, `rule delete must succeed — got ${del.status}: ${del.text.slice(0, 200)}`);

  await waitFor('the armed trigger soft-deleted by the cascade', async () => {
    const rows = await activeHeraldTriggers();
    const stillActive = rows.find((r) => r.system_key?.includes(ruleUuid));
    return stillActive ? undefined : true;
  }, 30000, 1500);

  // refire — the event still fires in the platform, but nobody is armed:
  // the silence proof.
  const capturesBefore = fake.received.length;
  const refire = await fireHighValueEvent();
  try {
    await new Promise((r) => setTimeout(r, 90000));
    const capturesAfter = fake.received.length;
    assert.equal(capturesAfter, capturesBefore, `no notification may leave herald once the rule is disabled — before=${capturesBefore} after=${capturesAfter}`);
  } finally {
    await cleanupFireTrigger(refire);
  }
});

// ── G6 — re-enable is the reverse cascade ────────────────────────────────────
test('G6: restoring the rule re-arms the trigger — the chain delivers again', async () => {
  await setupChainFixture();
  assert.ok(ruleUuid, 'the chain fixture must have produced a rule');

  const restore = await apiJson(adminToken, 'POST', `/svc/herald/api/v1/entities/notification_rule/${ruleUuid}/restore?version=${await ruleVersion(ruleUuid)}`);
  assert.ok(restore.status === 200 || restore.status === 204, `rule restore must succeed — got ${restore.status}: ${restore.text.slice(0, 250)}`);

  await waitFor('the trigger re-armed by the restore cascade', async () => {
    const rows = await activeHeraldTriggers();
    const active = rows.find((r) => r.system_key?.includes(ruleUuid));
    return active ?? undefined;
  }, 30000, 1500);

  const refire = await fireHighValueEvent();
  try {
    await waitFor('the notification chain delivering again after re-arm', () => {
      return fake.received.length > capturedAtG4 ? fake.received : undefined;
    }, 180000, 3000);
  } finally {
    await cleanupFireTrigger(refire);
  }
});

// ── G7 — regressions ─────────────────────────────────────────────────────────
test('G7: regressions — herald.send.email human door censused, emailsender intact', () => {
  const human = psql(`SELECT count(*) FROM public.service_registry WHERE code='herald' AND deleted_at IS NULL AND endpoints::text LIKE '%herald.send.email%'`);
  assert.notEqual(human, '0', 'herald.send.email — the human door — must stay censused');
  const regression = psql(`SELECT count(*) FROM public.service_registry WHERE code='emailsender' AND deleted_at IS NULL AND is_enabled=true`);
  assert.notEqual(regression, '0', 'emailsender must stay censused and enabled — zero rewire');
});

// ── residue-free teardown ────────────────────────────────────────────────────
test.after(async () => {
  try {
    if (ruleUuid) {
      const v = await ruleVersion(ruleUuid).catch(() => undefined);
      if (v !== undefined) await apiJson(adminToken, 'DELETE', `/svc/herald/api/v1/entities/notification_rule/${ruleUuid}?version=${v}`).catch(() => {});
    }
    psqlMaybe(`DELETE FROM job.job_triggers WHERE system_key LIKE 'herald.rule.%'`);
    psqlMaybe(`DELETE FROM herald.notification_rules WHERE template_code='${templateCode}'`);
    psqlMaybe(`DELETE FROM herald.providers_pii WHERE entity_uuid IN (SELECT uuid FROM herald.providers WHERE from_email='s2-e2e@primebrick.local')`);
    psqlMaybe(`DELETE FROM herald.providers WHERE from_email='s2-e2e@primebrick.local'`);
    psqlMaybe(`DELETE FROM herald.email_templates WHERE code='${templateCode}'`);
    if (fake) await fake.close();
  } catch {
    // teardown is best-effort — the gates already reported the truth.
  }
});
