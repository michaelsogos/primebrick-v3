/**
 * FLE M4 — end-user live proof of the read-path physics on the real dev
 * stack (RED spec, pre-implementation).
 *
 * The result as the platform operator/attacker sees it, never the mechanism:
 *   1. precondition: M3 green — writes seal correctly; dev crm live;
 *   2. a real POST creates a customer carrying secured fields;
 *   3. READ single (GET /:uuid): the response carries the PLAINTEXT values
 *      — the operator reads what was written, decryption is invisible;
 *   4. READ list (GET /list): rows carry plaintext secured values too;
 *   5. ciphertext NEVER on the wire in any circumstance — no response body
 *      may contain `enc:v1:` or `wrapped:v1:` material;
 *   6. cache attacker-view: Redis entity cache entries (the @Cached rows)
 *      carry ciphertext-shape or nothing — plaintext NEVER in Redis
 *      (piece 5.3 ratified: AOF persistence means cached plaintext would
 *      land on disk);
 *   7. [RBAC slice — piece 8] an actor WITHOUT the fieldsecurity grant
 *      sees the secured props ABSENT (never null, never sentinel — the
 *      property does not exist in the payload);
 *   8. [RBAC slice] filter/sort on a secured column without grant is
 *      REJECTED with an explicit typed error — never silently ignored
 *      (a silently-broadened result is a lying result).
 *
 * Harness shape: fle-m3 precedent — ephemeral admin actor through the BE
 * proxy; attacker-view assertions query PG/Redis directly via docker exec.
 * The dev crm service is the dev-hot instance already running on 3007.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { mintEphemeralAdminActor, loginActor, destroyEphemeralActor, grantFieldsecurity, revokeFieldsecurityGrants } from './test-auth-actor.mjs';

const BE_BASE = process.env.BE_BASE_URL ?? 'http://localhost:3001';
const CRM_PORT = 3007;

const pg = (sql) => {
  const res = spawnSync('docker', [
    'exec', 'primebrick-postgres-18',
    'psql', '-U', 'primebrick', '-d', 'primebrick', '-t', '-A', '-c', sql,
  ], { encoding: 'utf8', timeout: 15000 });
  if (res.status !== 0) throw new Error(`psql failed: ${res.stderr?.slice(0, 300)}`);
  return (res.stdout ?? '').trim();
};

const redis = (args) => {
  const res = spawnSync('docker', ['exec', 'primebrick-redis', 'redis-cli', ...args], {
    encoding: 'utf8', timeout: 10000,
  });
  return (res.stdout ?? '').trim();
};

test('FLE M4 end-to-end — read-path decryption physics on real reads', async (t) => {
  // ── preconditions: stack sealed + crm live (same as M3) ──
  const anchorCount = pg('SELECT count(*) FROM kms.root_anchor');
  assert.ok(Number(anchorCount) >= 1, 'precondition: kms anchor sealed');
  assert.equal(redis(['exists', 'kms:mesh:root']), '1', 'precondition: mesh populated');
  let crmUp = false;
  try {
    const res = await fetch(`http://127.0.0.1:${CRM_PORT}/health`, { signal: AbortSignal.timeout(4000) });
    crmUp = res.ok;
  } catch { /* down */ }
  assert.ok(crmUp, 'precondition: dev crm service healthy on :3007');

  const actor = await mintEphemeralAdminActor();
  // piece 8.4 bootstrap: the admin actor grants itself fieldsecurity reads
  // explicitly — the aware, audited act; never an implicit admin bypass.
  // ORDERING IS LOAD-BEARING: the grant (Casdoor role link) must exist BEFORE
  // login — the JWT roles claim freezes at issuance time.
  await grantFieldsecurity(actor.username, [
    'fieldsecurity.customer.email.read',
    'fieldsecurity.customer.tax_code.read',
  ]);
  let token = null;
  try {
    token = await loginActor(actor);
  } catch (err) {
    await destroyEphemeralActor(actor.username);
    throw err;
  }

  const api = async (path, opts = {}) => {
    const res = await fetch(`${BE_BASE}/svc/crm${path}`, {
      ...opts,
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${token}`,
        ...(opts.headers ?? {}),
      },
    });
    const text = await res.text();
    let body = null;
    try { body = JSON.parse(text); } catch { /* non-json */ }
    return { status: res.status, body, text };
  };

  let proxyReady = false;
  for (let i = 0; i < 30; i++) {
    const probe = await api('/api/v1/entities/customer/meta');
    if (probe.status === 200) { proxyReady = true; break; }
    await new Promise((r) => setTimeout(r, 1000));
  }
  assert.ok(proxyReady, 'precondition: BE proxy serves crm customer meta');

  const runTag = randomBytes(4).toString('hex');
  const plainEmail = `m4-${runTag}@example.test`;
  const plainTax = `M4TAX${runTag.toUpperCase()}`;

  // ── setup: create one customer carrying secured values (M3 path) ──
  let uuid = null;
  await t.test('setup: create with secured fields succeeds', async () => {
    const res = await api('/api/v1/entities/customer', {
      method: 'POST',
      body: JSON.stringify({
        entity: {
          display_name: `M4 Read ${runTag}`,
          status: 'ACTIVE',
          email: plainEmail,
          tax_code: plainTax,
        },
      }),
    });
    assert.equal(res.status, 201, `create: got ${res.status} — ${res.text.slice(0, 250)}`);
    uuid = res.body?.uuid ?? null;
    assert.ok(uuid, 'create response carries uuid');
  });

  // ── 1. READ single: plaintext visible to the operator ──
  await t.test('read single: GET /:uuid returns PLAINTEXT secured values', async () => {
    assert.ok(uuid, 'setup uuid required');
    const res = await api(`/api/v1/entities/customer/${uuid}`);
    assert.equal(res.status, 200, `get: got ${res.status} — ${res.text.slice(0, 250)}`);
    assert.equal(res.body?.email, plainEmail, 'email decrypts transparently to the written plaintext');
    assert.equal(res.body?.tax_code, plainTax, 'tax_code decrypts transparently to the written plaintext');
  });

  // ── 2. READ list: plaintext in list rows too ──
  await t.test('read list: rows carry PLAINTEXT secured values', async () => {
    assert.ok(uuid, 'setup uuid required');
    const res = await api(`/api/v1/entities/customer/list?page=1&page_size=50`);
    assert.equal(res.status, 200, `list: got ${res.status} — ${res.text.slice(0, 250)}`);
    const rows = res.body?.rows ?? [];
    const mine = rows.find((r) => r.uuid === uuid);
    assert.ok(mine, 'created row present in list page');
    assert.equal(mine.email, plainEmail, 'list row email is plaintext');
    assert.equal(mine.tax_code, plainTax, 'list row tax_code is plaintext');
  });

  // ── 3. ciphertext NEVER on the wire — no response may carry enc:v1 ──
  await t.test('wire hygiene: ciphertext NEVER appears in any response', async () => {
    assert.ok(uuid, 'setup uuid required');
    const single = await api(`/api/v1/entities/customer/${uuid}`);
    assert.ok(!single.text.includes('enc:v1:'), 'single read carries no enc:v1 ciphertext');
    assert.ok(!single.text.includes('wrapped:v1:'), 'single read carries no wrapped key material');
    const list = await api(`/api/v1/entities/customer/list?page=1&page_size=50`);
    assert.ok(!list.text.includes('enc:v1:'), 'list read carries no enc:v1 ciphertext');
    assert.ok(!list.text.includes('wrapped:v1:'), 'list read carries no wrapped key material');
  });

  // ── 4. cache attacker-view: plaintext NEVER in Redis ──
  await t.test('cache shape: Redis entity cache carries NO plaintext secured values', async () => {
    assert.ok(uuid, 'setup uuid required');
    // force a read through the cache path, then scan every cache key for
    // the plaintext canaries. Cache ciphertext-shape is the ratified
    // contract — plaintext in Redis+AOF would persist on disk.
    await api(`/api/v1/entities/customer/${uuid}`);
    const keys = redis(['keys', '*customer*']);
    let scanned = 0;
    let contaminated = 0;
    for (const key of keys.split('\n').filter(Boolean).slice(0, 200)) {
      const val = redis(['get', key]);
      scanned += 1;
      if (val.includes(plainEmail) || val.includes(plainTax)) contaminated += 1;
    }
    assert.equal(contaminated, 0, `plaintext canary found in ${contaminated} Redis cache keys (scanned ${scanned})`);
  });

  // ── 5. [RBAC slice] non-permissioned actor: props ABSENT, never null ──
  await t.test('RBAC: actor without fieldsecurity grant sees props ABSENT', async () => {
    assert.ok(uuid, 'setup uuid required');
    // a fresh ephemeral actor with NO fieldsecurity grants — even admin
    // is never passpartout on the fieldsecurity namespace (piece 8.3/8.4)
    const noPermActor = await mintEphemeralAdminActor('e2e_spec_noperm');
    let noPermToken = null;
    try {
      noPermToken = await loginActor(noPermActor);
      const res = await fetch(`${BE_BASE}/svc/crm/api/v1/entities/customer/${uuid}`, {
        headers: { authorization: `Bearer ${noPermToken}` },
      });
      const body = await res.json();
      assert.equal(res.status, 200, `get: got ${res.status}`);
      assert.ok(!('email' in body), 'email prop ABSENT for non-permissioned actor (never null, never sentinel)');
      assert.ok(!('tax_code' in body), 'tax_code prop ABSENT for non-permissioned actor');
    } finally {
      await destroyEphemeralActor(noPermActor.username);
    }
  });

  // ── 6. [RBAC slice] query-oracle closed: filter on secured without grant → explicit error ──
  await t.test('RBAC: filter on secured column without grant is REJECTED explicitly', async () => {
    const noPermActor = await mintEphemeralAdminActor('e2e_spec_noperm2');
    try {
      const noPermToken = await loginActor(noPermActor);
      const res = await fetch(
        `${BE_BASE}/svc/crm/api/v1/entities/customer/list?filters=${encodeURIComponent(JSON.stringify([{ field: 'email', op: '=', value: 'x' }]))}`,
        { headers: { authorization: `Bearer ${noPermToken}` } },
      );
      assert.ok(res.status === 400 || res.status === 403, `filter on secured without grant: expected 400/403 explicit rejection, got ${res.status}`);
      const text = await res.text();
      assert.ok(!text.includes(plainEmail), 'rejection leaks no plaintext');
    } finally {
      await destroyEphemeralActor(noPermActor.username);
    }
  });

  await revokeFieldsecurityGrants();
  await destroyEphemeralActor(actor.username);
});
