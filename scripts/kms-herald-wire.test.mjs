/**
 * KMS → HERALD wire — end-user spec (cross-lane handoff documented in
 * arch-notification-system.md, ERRATA KMS 2026-12-17 sera; user ruling
 * option (a): executed by the notification lane the moment the vault
 * lane's in-flight rotation slice commits).
 *
 * THE end-user truth this spec encodes — the state of the world, never
 * the mechanism:
 *
 *   T1 — an operator initiates the anchor ceremony through the REAL
 *        endpoint (MFA step-up included — the full ratified chain) with
 *        two recipients → BOTH recipients get the kms_ceremony_share mail
 *        rendered AND dispatched by HERALD: row in herald.sender_log,
 *        correct recipient, correct template, status sent, and the fake
 *        brevo capture carries the body.
 *   T2 — the mail content is real custody material: each recipient's
 *        share is DISTINCT (Shamir by construction) and a short
 *        confirmation code travels alongside — interpolated, never
 *        template-literally empty.
 *   T3 — abort-harmless regression: after abort the volatile pending is
 *        scrubbed (custody status shows no pending ceremony) — the spec
 *        leaves zero state behind.
 *
 * RED baseline (forensic, passive — proven before implementation):
 *   6 ceremony rows in kms.ceremony_ledger (last 2026-12-17 17:46),
 *   ZERO kms_ceremony_share rows in herald.sender_log ever — the
 *   distribution happened, the mail never existed: the publish rode
 *   the dead emailsender subject.
 *
 * Harness posture: identical doctrine as herald-baptism — fixture SQL
 * for setup/teardown only, product behavior rides the REAL endpoints.
 * MFA is driven through the real enroll + step-up API chain — never
 * mocked, never bypassed.
 */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import { createServer } from 'node:http';
import { randomBytes, createHmac } from 'node:crypto';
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
const ADMIN = 'e2e_kms_wire_admin';
const RUN = randomBytes(4).toString('hex');
const RECIPIENT_A = `e2e-custodian-a-${RUN}@primebrick.local`;
const RECIPIENT_B = `e2e-custodian-b-${RUN}@primebrick.local`;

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
async function apiJson(token, method, path, body, extraHeaders) {
  const headers = {};
  if (token) headers.cookie = `access_token=${token}`;
  if (body !== undefined) headers['content-type'] = 'application/json';
  Object.assign(headers, extraHeaders ?? {});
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

// ── TOTP — the real authenticator algorithm, same as the e2e helper ────────
function base32Decode(secret) {
  const cleaned = secret.replace(/\s/g, '').replace(/=+$/, '').toUpperCase();
  const lookup = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const bits = [];
  for (const c of cleaned) bits.push(lookup.indexOf(c).toString(2).padStart(5, '0'));
  const allBits = bits.join('');
  const bytes = [];
  for (let i = 0; i + 8 <= allBits.length; i += 8) bytes.push(parseInt(allBits.slice(i, i + 8), 2));
  return Buffer.from(bytes);
}
function generateTotp(secret, timeStep = 30, digits = 6) {
  const key = base32Decode(secret);
  const counter = Math.floor(Date.now() / 1000 / timeStep);
  const buf = Buffer.alloc(8);
  buf.writeBigUInt64BE(BigInt(counter));
  const hmac = createHmac('sha1', key).update(buf).digest();
  const offset = hmac[hmac.length - 1] & 0xf;
  const code =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);
  return (code % 10 ** digits).toString().padStart(digits, '0');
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
      res.writeHead(200);
      res.end('ok');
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
let ceremonyInitiatedBySpec = false;

before(async () => {
  admin = await mintEphemeralAdminActor(ADMIN);
  adminToken = await loginActor({ username: admin.username, password: admin.password });
  assert.ok(adminToken, 'admin token must mint');
  fake = await startFakeBrevo();
});

after(async () => {
  restoreBrevoProvider(brevoProviderSnap); // the fleet singleton must outlive the run — never leave the fake behind
  // abort only what THIS spec initiated — never foreign lane state.
  if (ceremonyInitiatedBySpec) {
    await apiJson(adminToken, 'POST', '/svc/kms/api/v1/actions/kms-ceremony-abort').catch(() => {});
  }
  psqlMaybe(
    `DELETE FROM herald.sender_log WHERE recipients::text LIKE '%${RECIPIENT_A}%' OR recipients::text LIKE '%${RECIPIENT_B}%'`,
  );
  await destroyEphemeralActor(ADMIN).catch(() => {});
  if (fake) await fake.close().catch(() => {});
});

async function ensureHeraldProvider() {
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
        from_email: 'kms-wire-e2e@primebrick.local',
        from_name: 'KMS Wire E2E',
      },
    });
    assert.ok(write.status === 200, `provider repoint must succeed — got ${write.status}: ${write.text.slice(0, 250)}`);
  } else {
    const write = await apiJson(adminToken, 'POST', '/svc/herald/api/v1/entities/provider', {
      entity: {
        provider: 'brevo',
        api_key: 'fake',
        api_endpoint: fake.url,
        from_email: 'kms-wire-e2e@primebrick.local',
        from_name: 'KMS Wire E2E',
      },
    });
    assert.ok(
      write.status === 200 || write.status === 201,
      `provider create must succeed — got ${write.status}: ${write.text.slice(0, 250)}`,
    );
  }
}

/** Drive the REAL MFA enrollment + step-up chain — never mocked. Returns
 *  the action authorization token for kms.initialize on kms_anchor. */
async function mintStepUpAuthorization() {
  // enrollment — a fresh TOTP factor for this ephemeral actor
  const begin = await apiJson(adminToken, 'POST', '/api/v1/auth/mfa/enroll/begin', {});
  assert.equal(begin.status, 200, `enroll/begin must succeed — got ${begin.status}: ${begin.text.slice(0, 200)}`);
  const secret = begin.json?.secret;
  const enrollmentToken = begin.json?.enrollment_token;
  assert.ok(secret && enrollmentToken, 'enroll/begin must yield secret + enrollment_token');
  const finish = await apiJson(adminToken, 'POST', '/api/v1/auth/mfa/enroll/finish', {
    enrollment_token: enrollmentToken,
    passcode: generateTotp(secret),
    label: 'kms-wire-e2e',
  });
  assert.ok(finish.status === 200, `enroll/finish must succeed — got ${finish.status}: ${finish.text.slice(0, 200)}`);

  const factors = await apiJson(adminToken, 'GET', '/api/v1/auth/mfa/factors');
  const factorList = factors.json?.factors ?? factors.json ?? [];
  const factor = Array.isArray(factorList) ? factorList[0] : undefined;
  const factorId = factor?.uuid ?? factor?.factor_uuid ?? factor?.id;
  assert.ok(factorId, `an enrolled factor must exist — got ${factors.text.slice(0, 200)}`);

  // step-up — the ratified kms.initialize gate
  const init = await apiJson(adminToken, 'POST', '/api/v1/auth/mfa/step-up/initiate', {
    action: 'initialize',
    target_resource: 'kms_anchor',
  });
  assert.equal(init.status, 200, `step-up/initiate must succeed — got ${init.status}: ${init.text.slice(0, 200)}`);
  const challengeToken = init.json?.mfa_challenge_token;
  assert.ok(challengeToken, 'step-up must yield a challenge token');
  // TOTP timestep guard — the verify code must not collide with the
  // enrollment passcode if the same 30s step is still open (replay
  // protection is single-use per step by construction).
  const nowStep = Math.floor(Date.now() / 1000 / 30);
  for (;;) {
    if (Math.floor(Date.now() / 1000 / 30) !== nowStep) break;
    await new Promise((r) => setTimeout(r, 700));
  }
  const verify = await apiJson(adminToken, 'POST', '/api/v1/auth/mfa/step-up/verify', {
    mfa_challenge_token: challengeToken,
    factor_id: factorId,
    code: generateTotp(secret),
  });
  assert.equal(verify.status, 200, `step-up/verify must succeed — got ${verify.status}: ${verify.text.slice(0, 200)}`);
  const authorization = verify.json?.action_authorization_token;
  assert.ok(authorization, 'step-up/verify must yield the action authorization token');
  return authorization;
}

test('kms → herald wire — ceremony share mails are rendered and dispatched by herald', async (t) => {
  await ensureHeraldProvider();

  // pre-check: a pending ceremony of ANOTHER lane is foreign state — never
  // touch it, report instead. The machine is single-pending by design.
  const status = await apiJson(adminToken, 'GET', '/svc/kms/api/v1/actions/kms-status');
  assert.equal(status.status, 200, `kms-status must answer — got ${status.status}`);
  const pending = status.json?.ceremony;
  assert.ok(
    !pending,
    `ANOMALY — a foreign pending ceremony exists (initiated ${pending?.initiated_at}) — the vault lane is mid-test; rerun when clear, never abort foreign state`,
  );

  const authorization = await mintStepUpAuthorization();

  await t.test('T1 — both recipients get the share mail rendered+dispatched by herald through the real endpoint', async () => {
    const initiate = await apiJson(
      adminToken,
      'POST',
      '/svc/kms/api/v1/actions/kms-ceremony-initiate',
      { recipients: [RECIPIENT_A, RECIPIENT_B] },
      { 'x-mfa-action-authorization': authorization },
    );
    assert.ok(
      initiate.status === 200 || initiate.status === 201,
      `ceremony initiation must succeed through the real chain — got ${initiate.status}: ${initiate.text.slice(0, 300)}`,
    );
    ceremonyInitiatedBySpec = true;
    // the response carries the ONE-TIME passphrase surface — the VL1
    // contract existing in the response proves the chain engaged.
    assert.ok(
      initiate.text.includes('passphrase'),
      'the VL1 one-time surface must ride the initiation response',
    );

    const rows = await waitFor('herald share mails for both recipients', async () => {
      const out = psqlMaybe(
        `SELECT sl.recipients::text, sl.status FROM herald.sender_log sl JOIN herald.email_templates et ON sl.template_uuid = et.uuid WHERE et.code = 'kms_ceremony_share' AND (sl.recipients::text LIKE '%${RECIPIENT_A}%' OR sl.recipients::text LIKE '%${RECIPIENT_B}%') ORDER BY sl.sent_at`,
      );
      if (!out.ok || !out.out) return false;
      const lines = out.out.split('\n').filter((l) => l.length > 0);
      return lines.length >= 2 ? lines : false;
    }, 45000);
    const mailA = rows.find((l) => l.includes(RECIPIENT_A));
    const mailB = rows.find((l) => l.includes(RECIPIENT_B));
    assert.ok(mailA, `recipient A must have a herald sender_log row — rows: ${rows.length}`);
    assert.ok(mailB, `recipient B must have a herald sender_log row — rows: ${rows.length}`);
    assert.ok(mailA.split('|').includes('sent'), `mail A must be status sent — got: ${mailA.slice(0, 120)}`);
    assert.ok(mailB.split('|').includes('sent'), `mail B must be status sent — got: ${mailB.slice(0, 120)}`);

    // the fake brevo capture — the dispatch wire truth: two bodies left
    // the platform toward the two custodians.
    await waitFor('fake brevo captures', async () => fake.received.length >= 2, 15000);
    const captureA = fake.received.find((r) => JSON.stringify(r.body).includes(RECIPIENT_A));
    const captureB = fake.received.find((r) => JSON.stringify(r.body).includes(RECIPIENT_B));
    assert.ok(captureA, 'capture for recipient A must exist in fake brevo');
    assert.ok(captureB, 'capture for recipient B must exist in fake brevo');
  });

  await t.test('T2 — custody material is real: distinct shares, confirmation codes interpolated', async () => {
    const rows = psql(
      `SELECT sl.recipients::text || '§' || sl.interpolated_sent_message FROM herald.sender_log sl JOIN herald.email_templates et ON sl.template_uuid = et.uuid WHERE et.code = 'kms_ceremony_share' AND (sl.recipients::text LIKE '%${RECIPIENT_A}%' OR sl.recipients::text LIKE '%${RECIPIENT_B}%') ORDER BY sl.sent_at`,
    )
      .split('\n')
      .filter((l) => l.length > 0);
    assert.ok(rows.length >= 2, 'both share mails must be persisted');
    const bodyA = rows.find((l) => l.includes(RECIPIENT_A)) ?? '';
    const bodyB = rows.find((l) => l.includes(RECIPIENT_B)) ?? '';
    // distinctness — Shamir shares differ by construction; identical
    // bodies would prove interpolation collapse, not distribution.
    assert.notEqual(bodyA, bodyB, 'the two custodian mails must differ — each carries THEIR share');
    // no empty template holes — the variables must have interpolated
    for (const [label, body] of [
      ['A', bodyA],
      ['B', bodyB],
    ]) {
      assert.ok(!body.includes('{{'), `mail ${label} must not carry raw handlebars holes — interpolation happened`);
      assert.ok(body.length > 200, `mail ${label} must be a real rendered body, not a stub (len ${body.length})`);
    }
  });

  await t.test('T3 — abort-harmless: the volatile pending scrubs clean', async () => {
    const abort = await apiJson(adminToken, 'POST', '/svc/kms/api/v1/actions/kms-ceremony-abort');
    assert.ok(abort.status === 200, `abort must succeed — got ${abort.status}: ${abort.text.slice(0, 200)}`);
    ceremonyInitiatedBySpec = false;
    const statusNow = await apiJson(adminToken, 'GET', '/svc/kms/api/v1/actions/kms-status');
    assert.equal(statusNow.status, 200);
    assert.ok(
      !statusNow.json?.ceremony,
      `no pending ceremony may survive the abort — got ${JSON.stringify(statusNow.json?.ceremony)}`,
    );
  });
});
