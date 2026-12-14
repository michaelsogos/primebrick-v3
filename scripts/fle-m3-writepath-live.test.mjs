/**
 * FLE M3 — end-user live proof of the write-path physics on the real dev
 * stack (RED spec, pre-implementation).
 *
 * The result as the platform operator/attacker sees it, never the mechanism:
 *   1. precondition: KMS custody is sealed in dev (mesh + anchor exist —
 *      proof M2 left the stack sealed); the dev crm service is live;
 *   2. a real POST creates a customer carrying secured fields (email,
 *      tax_code) through the BE proxy with an ephemeral admin actor;
 *   3. attacker-view on PG directly: the base row carries NO secured
 *      columns at all (vertical split is physical, not logical); the ext
 *      table carries `enc:v1:<uuid>:` ciphertext; crypto_keys carries the
 *      wrapped DEK `wrapped:v1:`; the plaintext appears NOWHERE;
 *   4. update re-seals with the SAME key (no new crypto_keys row) but
 *      fresh ciphertext (random iv — never deterministic);
 *   5. duplicate (clone) produces its own key + own ciphertext — re-seal,
 *      never ciphertext copy;
 *   6. audit history carries ciphertext representation, never plaintext.
 *
 * Harness shape: object-storage-s4-1/fle-m2 precedent — ephemeral admin
 * actor through the BE proxy; attacker-view assertions query PG directly
 * via docker exec psql (the honest physical layer). The dev crm service
 * is the dev-hot instance already running on 3007 — the proof observes
 * the real dev service, never a fixture clone.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { mintEphemeralAdminActor, loginActor, destroyEphemeralActor } from './test-auth-actor.mjs';

const BE_BASE = process.env.BE_BASE_URL ?? 'http://localhost:3001';
const CRM_PORT = 3007;

/** Direct PG attacker-view — physical assertions, never API-mediated. */
const pg = (sql) => {
  const res = spawnSync('docker', [
    'exec', 'primebrick-postgres-18',
    'psql', '-U', 'primebrick', '-d', 'primebrick', '-t', '-A', '-c', sql,
  ], { encoding: 'utf8', timeout: 15000 });
  if (res.status !== 0) throw new Error(`psql failed: ${res.stderr?.slice(0, 300)}`);
  return (res.stdout ?? '').trim();
};

test('FLE M3 end-to-end — write-path custody physics on real writes', async (t) => {
  // ── precondition: custody sealed in dev (M2 left the stack sealed) ──
  const anchorCount = pg('SELECT count(*) FROM kms.root_anchor');
  assert.ok(Number(anchorCount) >= 1, 'precondition: kms anchor sealed (run fle-m2 proof first)');
  const mesh = spawnSync('docker', ['exec', 'primebrick-redis', 'redis-cli', 'exists', 'kms:mesh:root'], {
    encoding: 'utf8', timeout: 10000,
  });
  assert.equal((mesh.stdout ?? '').trim(), '1', 'precondition: mesh rendezvous populated');

  // precondition: dev crm live (dev-hot instance)
  let crmUp = false;
  try {
    const res = await fetch(`http://127.0.0.1:${CRM_PORT}/health`, { signal: AbortSignal.timeout(4000) });
    crmUp = res.ok;
  } catch { /* down */ }
  assert.ok(crmUp, 'precondition: dev crm service healthy on :3007 (dev-hot instance must be running)');

  const actor = await mintEphemeralAdminActor();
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

  // proxy convergence for crm is steady-state in dev — one probe suffices
  // after health, but tolerate registration hiccups with a short poll.
  let proxyReady = false;
  for (let i = 0; i < 30; i++) {
    const probe = await api('/api/v1/entities/customer/meta');
    if (![404, 502, 503].includes(probe.status)) { proxyReady = true; break; }
    await new Promise((r) => setTimeout(r, 500));
  }
  assert.ok(proxyReady, 'crm never became reachable through the BE proxy');

  // unique markers per run — assertions never collide across runs
  const runTag = randomBytes(4).toString('hex');
  const email = `mario.${runTag}@example.test`;
  const taxCode = `RSSMRA${runTag.toUpperCase()}X00`;
  const displayName = 'Mario Rossi ' + runTag;
  const email2 = `luigi.${runTag}@example.test`;

  const findUuid = () => pg(`SELECT uuid FROM crm.customers WHERE display_name = '${displayName}'`);

  try {
    await t.test('proxy boundary: anonymous writes are rejected before any custody surface', async () => {
      const anon = await fetch(`${BE_BASE}/svc/crm/api/v1/entities/customer`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ entity: { status: 'ACTIVE' } }),
        signal: AbortSignal.timeout(8000),
      });
      assert.equal(anon.status, 401, `anonymous write must be 401, got ${anon.status}`);
    });

    let uuid;
    await t.test('create with secured fields succeeds end-user', async () => {
      const res = await api('/api/v1/entities/customer', {
        method: 'POST',
        body: JSON.stringify({
          entity: {
            display_name: displayName,
            status: 'ACTIVE',
            email,
            tax_code: taxCode,
          },
        }),
      });
      assert.equal(res.status, 201 === res.status ? 201 : 200, `create responds — got ${res.status}: ${res.text.slice(0, 300)}`);
      uuid = findUuid();
      assert.ok(uuid.length === 36, `customer uuid found in PG — got "${uuid}"`);
    });

    await t.test('attacker-view: base table physically carries NO secured columns', async () => {
      const cols = pg(`SELECT string_agg(column_name, ',' ORDER BY column_name) FROM information_schema.columns WHERE table_schema='crm' AND table_name='customers'`);
      assert.ok(!cols.split(',').includes('email'), 'base table has no email column — vertical split is physical');
      assert.ok(!cols.split(',').includes('tax_code'), 'base table has no tax_code column');
    });

    await t.test('attacker-view: ext table carries enc:v1 ciphertext bound to the row subject', async () => {
      const extCols = pg(`SELECT string_agg(column_name, ',' ORDER BY column_name) FROM information_schema.columns WHERE table_schema='crm' AND table_name='customers_pii'`);
      assert.ok(extCols.includes('email'), 'customers_pii exists with email ciphertext column');
      assert.ok(extCols.includes('tax_code'), 'customers_pii exists with tax_code ciphertext column');
      const row = pg(`SELECT email || '|' || tax_code FROM crm.customers_pii WHERE entity_uuid = '${uuid}'`);
      const [encEmail, encTax] = row.split('|');
      assert.match(encEmail ?? '', new RegExp(`^enc:v1:${uuid}:`), 'email ciphertext is enc:v1 bound to the row uuid subject');
      assert.match(encTax ?? '', new RegExp(`^enc:v1:${uuid}:`), 'tax_code ciphertext is enc:v1 bound to the row uuid subject');
      assert.ok(!(encEmail ?? '').includes(email), 'ciphertext never embeds plaintext');
    });

    await t.test('attacker-view: crypto_keys carries the wrapped DEK for the row subject', async () => {
      const row = pg(`SELECT wrapped_dek FROM crm.crypto_keys WHERE subject_id = '${uuid}'`);
      assert.match(row, /^wrapped:v1:\d+:/, 'wrapped DEK in mesh format — root-wrapped, never plaintext key');
    });

    await t.test('attacker-view: plaintext appears NOWHERE in the persistence layer', async () => {
      const baseDump = pg(`SELECT * FROM crm.customers WHERE uuid = '${uuid}'`);
      assert.ok(!baseDump.includes(email), 'base row carries no plaintext email');
      const extDump = pg(`SELECT * FROM crm.customers_pii WHERE entity_uuid = '${uuid}'`);
      assert.ok(!extDump.includes(email) && !extDump.includes(taxCode), 'ext row carries no plaintext');
      const keysDump = pg(`SELECT * FROM crm.crypto_keys WHERE subject_id = '${uuid}'`);
      assert.ok(!keysDump.includes(email), 'crypto_keys carries no plaintext');
    });

    let firstCiphertext;
    await t.test('update re-seals with the SAME key but fresh ciphertext (random iv)', async () => {
      firstCiphertext = pg(`SELECT email FROM crm.customers_pii WHERE entity_uuid = '${uuid}'`);
      const keysBefore = pg(`SELECT count(*) FROM crm.crypto_keys WHERE subject_id = '${uuid}'`);
      // read-back for optimistic-lock version: the platform requires uuid+version on update
      const version = pg(`SELECT version FROM crm.customers WHERE uuid = '${uuid}'`);
      const res = await api(`/api/v1/entities/customer/${uuid}`, {
        method: 'PATCH',
        body: JSON.stringify({ entity: { uuid, version: Number(version), email: email2 } }),
      });
      assert.ok([200, 204].includes(res.status), `update responds — got ${res.status}: ${res.text.slice(0, 300)}`);
      const secondCiphertext = pg(`SELECT email FROM crm.customers_pii WHERE entity_uuid = '${uuid}'`);
      assert.ok(secondCiphertext.length > 0 && secondCiphertext !== firstCiphertext, 're-seal produces fresh ciphertext — random iv, never deterministic');
      const keysAfter = pg(`SELECT count(*) FROM crm.crypto_keys WHERE subject_id = '${uuid}'`);
      assert.equal(keysAfter, keysBefore, 'SAME key per row lifetime — never a new DEK on update');
    });

    await t.test('duplicate re-seals under a NEW key — never ciphertext copy', async () => {
      const dup = await api('/api/v1/entities/customer/duplicate', {
        method: 'POST',
        body: JSON.stringify({ uuids: [uuid] }),
      });
      assert.ok([200, 201].includes(dup.status), `duplicate responds — got ${dup.status}: ${dup.text.slice(0, 300)}`);
      const cloneCount = Number(pg(`SELECT count(*) FROM crm.customers WHERE display_name LIKE '${displayName}%'`));
      assert.ok(cloneCount >= 2, 'clone row exists');
      const cloneUuid = pg(`SELECT uuid FROM crm.customers WHERE display_name LIKE '${displayName}%' AND uuid != '${uuid}' LIMIT 1`);
      assert.ok(cloneUuid.length === 36, 'clone uuid distinct');
      const cloneCipher = pg(`SELECT email FROM crm.customers_pii WHERE entity_uuid = '${cloneUuid}'`);
      const sourceCipher = pg(`SELECT email FROM crm.customers_pii WHERE entity_uuid = '${uuid}'`);
      assert.match(cloneCipher, new RegExp(`^enc:v1:${cloneUuid}:`), 'clone ciphertext bound to the CLONE subject');
      assert.notEqual(cloneCipher, sourceCipher, 're-seal — never a verbatim ciphertext copy');
      const cloneKey = pg(`SELECT wrapped_dek FROM crm.crypto_keys WHERE subject_id = '${cloneUuid}'`);
      assert.match(cloneKey, /^wrapped:v1:\d+:/, 'clone gets its own wrapped DEK');
    });

    await t.test('audit history carries ciphertext representation, never plaintext', async () => {
      const auditCols = pg(`SELECT string_agg(column_name, ',' ORDER BY column_name) FROM information_schema.columns WHERE table_schema='crm' AND table_name='customers_audit'`);
      assert.ok(auditCols.length > 0, 'customers_audit table exists');
      const auditDump = pg(`SELECT * FROM crm.customers_audit WHERE entity_uuid = '${uuid}' ORDER BY 1 LIMIT 1`);
      assert.ok(auditDump.length > 0, 'audit rows exist for the create');
      assert.ok(!auditDump.includes(email) && !auditDump.includes(email2) && !auditDump.includes(taxCode),
        'audit NEVER carries secured plaintext');
      assert.match(auditDump, /enc:v1:/, 'audit carries the ciphertext representation of the secured change');
    });
  } finally {
    await destroyEphemeralActor(actor.username);
  }
});
