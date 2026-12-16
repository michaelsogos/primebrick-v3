/**
 * FLE M5.2 — hard uniqueness on secured columns — end-user live spec (wrapper step 2, RED first).
 *
 * THE END-USER RESULT this spec encodes (never the mechanism — milestone
 * verbatim): "write duplicato su colonna unique+secured → conflict error
 * end-user; distinct passa; nessun plaintext fuori RAM". An operator who
 * types an already-existing tax code gets a typed conflict error they can
 * understand — never a silent duplicate, never a 500. A distinct value
 * passes. The database never sees plaintext in any case.
 *
 * Sections:
 *   1. meta: customer tax_code carries the unique fact in served meta
 *   2. create: first customer with a tax code → 201
 *   3. create: second customer with the SAME tax code → typed conflict (never a duplicate)
 *   4. create: third customer with a DISTINCT tax code → 201
 *   5. update: pointing a customer's tax_code at another row's value → conflict
 *   6. update: re-writing the SAME value on the same row → success (self-exclusion)
 *   7. update: fresh distinct value → success
 *   8. null semantics: multiple rows with null tax_code coexist (SQL tri-state)
 *   9. alive-only uniqueness: soft-deleted reusable, live duplicate still conflicts
 *  10. regression: non-unique secured columns stay duplicable (email — the world allows it)
 *  11. attacker-view: after every write above, ext carries ciphertext only — plaintext NOWHERE
 *
 * Harness: ephemeral Casdoor admin actor through the BE proxy :3001 (same
 * pattern as fle-m51), explicit fieldsecurity self-grants, PG attacker-view
 * via docker exec for physical assertions.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import {
  mintEphemeralAdminActor,
  loginActor,
  destroyEphemeralActor,
  grantFieldsecurity,
  revokeFieldsecurityGrants,
} from './test-auth-actor.mjs';

const BE_BASE = process.env.BE_BASE_URL ?? 'http://localhost:3001';

const pg = (sql) => {
  const res = spawnSync('docker', [
    'exec', 'primebrick-postgres-18', 'psql', '-U', 'primebrick', '-d', 'primebrick', '-t', '-A', '-c', sql,
  ], { encoding: 'utf8', timeout: 15000 });
  return (res.stdout ?? '').trim();
};

test('FLE M5.2 — hard uniqueness on secured columns end-to-end', async (t) => {
  const actor = await mintEphemeralAdminActor();
  await grantFieldsecurity(actor.username, [
    'fieldsecurity.customer.email.read',
    'fieldsecurity.customer.tax_code.read',
  ]);
  const token = await loginActor(actor);

  const api = async (path, opts = {}, bearer = token) => {
    const res = await fetch(`${BE_BASE}/svc/crm${path}`, {
      ...opts,
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${bearer}`,
        ...(opts.headers ?? {}),
      },
    });
    const text = await res.text();
    let body = null;
    try { body = JSON.parse(text); } catch { /* non-json */ }
    return { status: res.status, body, text };
  };

  const runTag = randomBytes(3).toString('hex');
  const taxOf = (n) => `TAXM52${runTag}${n}`.toUpperCase();
  const uuids = {};
  const createdEmails = [];

  const createCustomer = async (display, email, tax_code) => {
    const res = await api('/api/v1/entities/customer', {
      method: 'POST',
      body: JSON.stringify({ entity: { display_name: display, email, tax_code, status: 'ACTIVE' } }),
    });
    return res;
  };

  const readVersion = (uuid) => pg(`SELECT version FROM crm.customers WHERE uuid = '${uuid}'`);

  t.after(async () => {
    await revokeFieldsecurityGrants(actor.username);
    await destroyEphemeralActor(actor);
  });

  // ═══ 1. META — tax_code carries the unique fact ═══
  await t.test('meta: customer tax_code carries unique fact in served meta', async () => {
    const res = await api('/api/v1/entities/customer/meta');
    assert.equal(res.status, 200);
    const cols = res.body?.columns ?? res.body?.entity?.columns ?? [];
    const arr = Array.isArray(cols) ? cols : Object.values(cols);
    const tax = arr.find((c) => c.key === 'tax_code');
    assert.ok(tax, 'tax_code column present in meta');
    const uniques = tax.uniques ?? [];
    assert.ok(
      uniques.includes('solo:tax_code'),
      `tax_code must carry the solo uniqueness group — got ${JSON.stringify({ uniques })}`,
    );
  });

  // ═══ 2. CREATE — first customer with a tax code ═══
  await t.test('create: first customer with a tax code is created', async () => {
    const email = `m52a${runTag}@test.local`;
    createdEmails.push(email);
    const res = await createCustomer('M52 Alpha ' + runTag, email, taxOf('001'));
    assert.equal(res.status, 201, `first create — got ${res.status}: ${res.text?.slice(0, 140)}`);
    uuids.alpha = res.body?.uuid ?? res.body?.entity?.uuid;
    assert.ok(uuids.alpha, 'alpha uuid');
  });

  // ═══ 3. CREATE — duplicate tax code → typed conflict ═══
  await t.test('create: duplicate tax code is rejected with a typed conflict, never a silent duplicate', async () => {
    const email = `m52b${runTag}@test.local`;
    createdEmails.push(email);
    const res = await createCustomer('M52 Bravo ' + runTag, email, taxOf('001'));
    assert.ok(
      [400, 409].includes(res.status),
      `duplicate must surface a typed conflict (400/409) — got ${res.status}: ${res.text?.slice(0, 200)}`,
    );
    assert.ok(
      !res.text?.toLowerCase().includes('flesecuredquery') && res.status !== 500,
      'never a 500 — the operator error is typed',
    );
    // and the duplicate never landed physically
    const count = pg(`SELECT count(*) FROM crm.customers_pii WHERE entity_uuid IN (SELECT uuid FROM crm.customers WHERE display_name LIKE 'M52 Bravo ${runTag}%')`);
    assert.equal(count, '0', 'no duplicate ext row physically written');
  });

  // ═══ 4. CREATE — distinct tax code passes ═══
  await t.test('create: distinct tax code passes', async () => {
    const email = `m52c${runTag}@test.local`;
    createdEmails.push(email);
    const res = await createCustomer('M52 Charlie ' + runTag, email, taxOf('002'));
    assert.equal(res.status, 201, `distinct create — got ${res.status}: ${res.text?.slice(0, 140)}`);
    uuids.charlie = res.body?.uuid ?? res.body?.entity?.uuid;
    assert.ok(uuids.charlie, 'charlie uuid');
  });

  // ═══ 5. UPDATE — pointing at another row's value → conflict ═══
  await t.test('update: pointing tax_code at another rows value is rejected', async () => {
    const version = readVersion(uuids.charlie);
    const res = await api(`/api/v1/entities/customer/${uuids.charlie}`, {
      method: 'PUT',
      body: JSON.stringify({ entity: { tax_code: taxOf('001'), version: Number(version) } }),
    });
    assert.ok(
      [400, 409].includes(res.status),
      `cross-row duplicate update must conflict — got ${res.status}: ${res.text?.slice(0, 160)}`,
    );
  });

  // ═══ 6. UPDATE — same value on same row → success (self-exclusion) ═══
  await t.test('update: re-writing the same tax_code on the same row succeeds', async () => {
    const version = readVersion(uuids.alpha);
    const res = await api(`/api/v1/entities/customer/${uuids.alpha}`, {
      method: 'PUT',
      body: JSON.stringify({ entity: { tax_code: taxOf('001'), version: Number(version) } }),
    });
    assert.ok([200, 204].includes(res.status), `self-update — got ${res.status}: ${res.text?.slice(0, 160)}`);
  });

  // ═══ 7. UPDATE — fresh distinct value → success ═══
  await t.test('update: fresh distinct tax_code succeeds', async () => {
    const version = readVersion(uuids.alpha);
    const res = await api(`/api/v1/entities/customer/${uuids.alpha}`, {
      method: 'PUT',
      body: JSON.stringify({ entity: { tax_code: taxOf('003'), version: Number(version) } }),
    });
    assert.ok([200, 204].includes(res.status), `distinct update — got ${res.status}: ${res.text?.slice(0, 160)}`);
  });

  // ═══ 8. NULL semantics — multiple nulls coexist ═══
  await t.test('null semantics: multiple customers with null tax_code coexist', async () => {
    const e1 = `m52null1${runTag}@test.local`;
    const e2 = `m52null2${runTag}@test.local`;
    createdEmails.push(e1, e2);
    const r1 = await createCustomer('M52 NullOne ' + runTag, e1, null);
    assert.equal(r1.status, 201, `first null — got ${r1.status}`);
    const r2 = await createCustomer('M52 NullTwo ' + runTag, e2, null);
    assert.equal(r2.status, 201, `second null must also pass (SQL tri-state) — got ${r2.status}: ${r2.text?.slice(0, 140)}`);
  });

  // ═══ 9. ALIVE-ONLY uniqueness — same semantics as the plaintext platform contract ═══
  // Evidence: the plaintext unique index on customers.code is partial —
  // `WHERE (deleted_at IS NULL)` (pg_indexes verified). Secured uniqueness
  // must behave exactly like any other column: a soft-deleted row's value
  // does NOT collide — consistency with the physical platform doctrine.
  await t.test('alive-only uniqueness: a soft-deleted rows tax code can be reused (plaintext-consistent)', async () => {
    // charlie holds taxOf('002') — soft-delete charlie, then reuse it
    const version = readVersion(uuids.charlie);
    const reasonKey = pg(`SELECT label_key FROM crm.customers_deleted_at_reasons WHERE deleted_at IS NULL ORDER BY sort LIMIT 1`);
    const del = await api(`/api/v1/entities/customer/${uuids.charlie}?version=${version}&reasons[deleted_at]=${encodeURIComponent(reasonKey)}`, { method: 'DELETE' });
    assert.ok([200, 204].includes(del.status), `delete charlie — got ${del.status}`);
    const email = `m52d${runTag}@test.local`;
    createdEmails.push(email);
    const res = await createCustomer('M52 Delta ' + runTag, email, taxOf('002'));
    assert.equal(res.status, 201, `reuse after soft-delete must pass (alive-only, plaintext-consistent) — got ${res.status}: ${res.text?.slice(0, 160)}`);
    // and a LIVE duplicate of the same value still conflicts — the alive set is enforced
    const email2 = `m52e${runTag}@test.local`;
    createdEmails.push(email2);
    const res2 = await createCustomer('M52 Echo ' + runTag, email2, taxOf('002'));
    assert.ok(
      [400, 409].includes(res2.status),
      `live duplicate must still conflict — got ${res2.status}: ${res2.text?.slice(0, 160)}`,
    );
  });

  // ═══ 10. REGRESSION — non-unique secured columns stay duplicable ═══
  await t.test('regression: non-unique secured email still allows duplicates (the world does)', async () => {
    const shared = `m52shared${runTag}@test.local`;
    const r1 = await createCustomer('M52 Echo1 ' + runTag, shared, null);
    assert.equal(r1.status, 201, `first shared-email — got ${r1.status}`);
    const r2 = await createCustomer('M52 Echo2 ' + runTag, shared, null);
    assert.equal(r2.status, 201, `second shared-email must pass — email is NOT unique — got ${r2.status}: ${r2.text?.slice(0, 140)}`);
  });

  // ═══ 11. ATTACKER-VIEW — ciphertext only, plaintext NOWHERE ═══
  await t.test('attacker-view: ext carries ciphertext only — no plaintext leaked by the mechanism', async () => {
    const leaks = pg(`SELECT count(*) FROM crm.customers_pii WHERE tax_code LIKE 'TAXM52${runTag.toUpperCase()}%'`);
    assert.equal(leaks, '0', 'zero plaintext tax codes physically at rest');
    const ciphers = pg(`SELECT count(*) FROM crm.customers_pii WHERE tax_code LIKE 'enc:v1:%' AND entity_uuid IN (SELECT uuid FROM crm.customers WHERE display_name LIKE 'M52 %${runTag}')`);
    assert.ok(Number(ciphers) >= 2, `the written rows carry ciphertext — got ${ciphers}`);
  });
});
