/**
 * S5 — HERALD BAPTISM / emailsender dismissione — end-user spec
 * (arch-notification-system.md, direttiva utente 2026-12-17 sera:
 * "chiudere herald e buttare via ES per sempre — OBIETTIVO ORA È
 * BATTEZZARE HERALD").
 *
 * THE end-user truth this spec encodes — the state of the world AFTER
 * the baptism, never the mechanism:
 *
 *   B1 — a real admin creates a real user with send_invitation through the
 *        real be endpoint → the invitation mail is rendered and dispatched
 *        by HERALD (row in herald.sender_log, correct recipient, correct
 *        template, variables interpolated) — and NOTHING lands in
 *        emailsender.sender_log.
 *   B2 — the kms_ceremony_share template exists in herald in en+it — the
 *        KMS lane's mail has a home in the new brick.
 *   B3 — service registry truth: herald censused+enabled, emailsender
 *        absent or disabled.
 *   B4 — the emailsender brick directory is gone from the tree.
 *   B5 — nothing serves the emailsender HTTP surface anymore (the executor
 *        process is dead) while herald serves its own.
 *
 * Harness posture: identical doctrine as herald-s3 — fixture SQL allowed
 * for setup/teardown, product behavior rides the REAL endpoints only.
 */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import { createServer } from 'node:http';
import { randomBytes } from 'node:crypto';
import { existsSync } from 'node:fs';
import {
  mintEphemeralAdminActor,
  destroyEphemeralActor,
  loginActor,
} from './test-auth-actor.mjs';
import { snapshotBrevoProvider, restoreBrevoProvider } from './fake-brevo-provider-guard.mjs';

// anti-clobbering contract (2026-12-20 — the shared-fleet brevo key was
// destroyed twice by harness repoints that never restored): the snapshot is
// module-level so it ALWAYS precedes the first repoint, whatever the hooks.
const brevoProviderSnap = snapshotBrevoProvider();

const BE = process.env.BE_BASE_URL ?? 'http://localhost:3001';
const ADMIN = 'e2e_herald_baptism_admin';
const RUN = randomBytes(4).toString('hex');
const INVITED_EMAIL = `e2e-baptism-${RUN}@primebrick.local`;
const INVITED_USERNAME = `e2e_baptism_${RUN}`;
const US_DIR = process.env.US_DIR ?? 'D:/git/primebrick/primebrick-us-v3';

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

// ── fake brevo — the capture surface ────────────────────────────────────────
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
    close: () => new Promise((r) => server.close(r)),
  };
}

let admin;
let adminToken;
let fake;
let providerReady = false;

before(async () => {
  admin = await mintEphemeralAdminActor(ADMIN);
  adminToken = await loginActor({ username: admin.username, password: admin.password });
  assert.ok(adminToken, 'admin token must mint');
  fake = await startFakeBrevo();
});

after(async () => {
  restoreBrevoProvider(brevoProviderSnap); // the fleet singleton must outlive the run — never leave the fake behind
  // the provider row is never deleted: it is a singleton shared across
  // fixture lanes — every run repoints it at its own fake server, exactly
  // like the pre-baptism emailsender fixture doctrine.

  psqlMaybe(`DELETE FROM herald.sender_log WHERE recipients::text LIKE '%${INVITED_EMAIL}%'`);
  psqlMaybe(`DELETE FROM public.user_invitations WHERE email='${INVITED_EMAIL}'`);
  psqlMaybe(`DELETE FROM public.user_profiles WHERE email='${INVITED_EMAIL}'`);
  await destroyEphemeralActor(ADMIN).catch(() => {});
  await destroyEphemeralActor(INVITED_USERNAME).catch(() => {});
  if (fake) await fake.close().catch(() => {});
});

async function ensureHeraldProvider() {
  if (providerReady) return;
  // upsert posture — the provider table enforces one row per provider key:
  // a pre-existing fixture row (dead-port endpoint from a past run) must be
  // repointed at THIS run's fake server, never duplicated.
  const list = await apiJson(adminToken, 'GET', '/svc/herald/api/v1/entities/provider/list?limit=10');
  const existing = (list.json?.rows ?? []).find((r) => r.provider === 'brevo');
  if (existing) {
    const write = await apiJson(adminToken, 'PUT', `/svc/herald/api/v1/entities/provider/${existing.uuid}`, {
      entity: {
        uuid: existing.uuid,
        version: existing.version,
        provider: 'brevo',
        api_key: 'fake',
        api_endpoint: fake.url,
        from_email: 'baptism-e2e@primebrick.local',
        from_name: 'Herald Baptism E2E',
      },
    });
    assert.ok(write.status === 200,
      `herald provider update must succeed — got ${write.status}: ${write.text.slice(0, 250)}`);
  } else {
    const write = await apiJson(adminToken, 'POST', '/svc/herald/api/v1/entities/provider', {
      entity: {
        provider: 'brevo',
        api_key: 'fake',
        api_endpoint: fake.url,
        from_email: 'baptism-e2e@primebrick.local',
        from_name: 'Herald Baptism E2E',
      },
    });
    assert.ok(write.status === 200 || write.status === 201,
      `herald provider write must succeed — got ${write.status}: ${write.text.slice(0, 250)}`);
  }
  providerReady = true;
}

// ── B1 — the invitation mail flows through HERALD end-to-end ────────────────
test('B1: a real admin-invitation mail is rendered and dispatched by herald — never by emailsender', async () => {
  await ensureHeraldProvider();

  // THE end-user trigger: the real admin endpoint, real be publish path.
  const create = await apiJson(adminToken, 'POST', '/api/v1/auth/users', {
    username: INVITED_USERNAME,
    display_name: 'Baptism Spec User',
    email: INVITED_EMAIL,
    send_invitation: true,
  });
  assert.ok(create.status === 200 || create.status === 201,
    `user creation must succeed — got ${create.status}: ${create.text.slice(0, 250)}`);

  // the mail MUST land in herald.sender_log — rendered, right recipient,
  // right template, variables interpolated.
  const heraldRow = await waitFor('herald invitation sender_log row', () => {
    const r = psqlMaybe(
      `SELECT status FROM herald.sender_log WHERE recipients::text LIKE '%${INVITED_EMAIL}%' AND template_uuid IN (SELECT uuid FROM herald.email_templates WHERE code='invitation_welcome') LIMIT 1`,
    );
    return r.ok && r.out ? r.out : null;
  }, 60000);
  assert.ok(heraldRow, 'the invitation mail must exist in herald.sender_log');

  // variables interpolation truth: the rendered body carries the welcome
  // link and the display name — the end-user artifact, never the transport.
  const rendered = psqlMaybe(
    `SELECT interpolated_sent_message FROM herald.sender_log WHERE recipients::text LIKE '%${INVITED_EMAIL}%' LIMIT 1`,
  );
  assert.ok(rendered.ok && rendered.out.includes('Baptism Spec User'),
    `the rendered mail must carry the recipient display name — got head: ${rendered.out.slice(0, 200)}`);
  // note: handlebars HTML-escapes the variable — `=` renders as `&#x3D;`
  // in the href, which mail clients decode back. The invariant substring
  // is `/welcome#token` — asserting the `=` literally would be harness noise.
  assert.ok(rendered.out.includes('/welcome#token'),
    'the rendered mail must carry the welcome link');

  // divergence proof: NOTHING in emailsender for this recipient. After the
  // schema drop the query itself fails — the strongest possible divergence
  // witness; while the schema still stands it must hold zero rows.
  const legacy = psqlMaybe(
    `SELECT count(*) FROM emailsender.sender_log WHERE recipients::text LIKE '%${INVITED_EMAIL}%'`,
  );
  assert.ok(
    !legacy.ok || legacy.out === '0',
    `emailsender must NOT process the mail — got ${legacy.out} rows in emailsender.sender_log`,
  );

  // and the dispatch actually happened: the fake brevo captured the wire call.
  await waitFor('fake brevo capture', () =>
    fake.received.find((m) => JSON.stringify(m.body).includes(INVITED_EMAIL)) ?? null,
  30000);
});

// ── B2 — the kms ceremony template has a home in herald ─────────────────────
test('B2: kms_ceremony_share template exists in herald in en-US and it-IT', () => {
  const rows = psqlMaybe(
    `SELECT string_agg(language_iso, ',' ORDER BY language_iso) FROM herald.email_templates WHERE code='kms_ceremony_share' AND deleted_at IS NULL`,
  );
  assert.ok(rows.ok, `query must succeed: ${rows.error ?? ''}`);
  assert.equal(rows.out, 'en-US,it-IT',
    `kms_ceremony_share must exist in herald in en+it — got: ${rows.out || '(none)'}`);
});

// ── B3 — service registry truth ─────────────────────────────────────────────
test('B3: herald is censused+enabled — emailsender is absent or disabled', () => {
  const heraldRow = psqlMaybe(
    `SELECT count(*) FROM public.service_registry WHERE code='herald' AND is_enabled AND deleted_at IS NULL`,
  );
  assert.equal(heraldRow.out, '1', 'herald must be censused and enabled');
  const legacy = psqlMaybe(
    `SELECT count(*) FROM public.service_registry WHERE code='emailsender' AND is_enabled AND deleted_at IS NULL`,
  );
  assert.equal(legacy.out, '0',
    `emailsender must be gone or disabled in service_registry — got ${legacy.out} live rows`);
});

// ── B4 — the brick directory is gone ────────────────────────────────────────
test('B4: the emailsender brick directory no longer exists in the tree', () => {
  assert.ok(!existsSync(`${US_DIR}/emailsender/src`),
    `primebrick-us-v3/emailsender must be deleted — directory still present`);
});

// ── B5 — the executor is dead, herald serves ────────────────────────────────
test('B5: nothing serves the emailsender HTTP surface — herald serves its own', async () => {
  let legacyAlive = false;
  try {
    const res = await fetch('http://localhost:3003/health', { signal: AbortSignal.timeout(2500) });
    legacyAlive = res.ok;
  } catch { legacyAlive = false; }
  assert.ok(!legacyAlive, 'emailsender health endpoint must be dead (connection refused or non-200)');
  const heraldAlive = await apiJson(adminToken, 'GET', '/svc/herald/api/v1/entities/email_template/list?limit=1');
  assert.equal(heraldAlive.status, 200, `herald must serve — got ${heraldAlive.status}`);
});
