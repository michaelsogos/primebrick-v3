/**
 * FLE M5.0 — end-user live proof of the satellite FLE declarations +
 * decorator sanitation on the real dev stack (RED spec, pre-implementation).
 *
 * The result as the platform user/attacker sees it, never the mechanism:
 *
 *   META FACTS (what the client is served):
 *   1. customer_contact meta — `value`+`label` carry { secured, hot,
 *      personal_data }; `secured_tier` is gone everywhere (hard-cut);
 *   2. local_address meta — street/street2/postal_code/city/province/country/
 *      lat/lng secured+hot+personal_data; poi_name NOT secured;
 *   3. customer meta — email/tax_code now carry personal_data too;
 *   4. ownership edges — both satellites' customer_uuid column carries
 *      ownership_edge: "customer" (the M7 chain declaration, wire-visible);
 *
 *   WIRE ROUND-TRIP (what the granted operator gets):
 *   5. create customer -> create contact with value+label -> read back
 *      plaintext values for the granted actor;
 *   6. create address with every field incl. lat/lng floats -> read back
 *      EXACT numeric values (float8 serialization fidelity);
 *
 *   ATTACKER-VIEW (physical truth on PG):
 *   7. customer_contacts base physically carries NO value/label columns;
 *      customer_contacts_pii ext exists with enc:v1 ciphertext bound to the
 *      row subject; plaintext appears NOWHERE;
 *   8. local_addresses base physically carries NONE of the 8 columns;
 *      local_addresses_pii ext exists; same ciphertext physics;
 *
 *   RBAC (piece 8.4 doctrine — self-grant, never implicit):
 *   9. actor WITHOUT the self-granted fieldsecurity permissions reads the
 *      contact -> value/label properties ABSENT from the wire payload;
 *
 *  10. audit history of the contact carries ciphertext representation,
 *      never plaintext;
 *
 *  11. regression — customer create/read with email+tax_code behaves
 *      exactly as before the reshape (covered by the fixture create).
 *
 * Harness shape: m3/m4 precedent — ephemeral admin actors through the BE
 * proxy; attacker-view assertions query PG directly via docker exec psql.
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

const colOf = (meta, key) => {
  const cols = meta.columns ?? meta.entity?.columns ?? [];
  return cols.find?.((c) => c.key === key) ?? null;
};

test('FLE M5.0 — satellite secured declarations end-to-end', async (t) => {
  // ── preconditions: sealed custody + live dev crm ──
  const anchorCount = pg('SELECT count(*) FROM kms.root_anchor');
  assert.ok(Number(anchorCount) >= 1, 'precondition: kms anchor sealed');
  let crmUp = false;
  try {
    const res = await fetch(`http://127.0.0.1:${CRM_PORT}/health`, { signal: AbortSignal.timeout(4000) });
    crmUp = res.ok;
  } catch { /* down */ }
  assert.ok(crmUp, 'precondition: dev crm service healthy on :3007');

  // granted actor — self-grants every satellite fieldsecurity permission
  // BEFORE login (piece 8.4 ordering: the JWT roles claim freezes at issuance)
  const actor = await mintEphemeralAdminActor();
  await grantFieldsecurity(actor.username, [
    'fieldsecurity.customer.email.read',
    'fieldsecurity.customer.tax_code.read',
    'fieldsecurity.customer_contact.value.read',
    'fieldsecurity.customer_contact.label.read',
    'fieldsecurity.local_address.street.read',
    'fieldsecurity.local_address.street2.read',
    'fieldsecurity.local_address.postal_code.read',
    'fieldsecurity.local_address.city.read',
    'fieldsecurity.local_address.province.read',
    'fieldsecurity.local_address.country.read',
    'fieldsecurity.local_address.lat.read',
    'fieldsecurity.local_address.lng.read',
  ]);
  let token = null;
  try {
    token = await loginActor(actor);
  } catch (err) {
    await destroyEphemeralActor(actor.username);
    throw err;
  }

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

  let proxyReady = false;
  for (let i = 0; i < 30; i++) {
    const probe = await api('/api/v1/entities/customer/meta');
    if (![404, 502, 503].includes(probe.status)) { proxyReady = true; break; }
    await new Promise((r) => setTimeout(r, 500));
  }
  assert.ok(proxyReady, 'crm never became reachable through the BE proxy');

  const runTag = randomBytes(4).toString('hex');
  const displayName = 'M5 Satellite Parent ' + runTag;
  const contactValue = `+39 333 ${runTag}`;
  const contactLabel = 'cellulare mamma ' + runTag;
  const street = 'Via Roma ' + runTag;
  const street2 = 'interno 4 ' + runTag;
  const postalCode = '00100';
  const city = 'Roma ' + runTag;
  const province = 'RM';
  const country = 'IT';
  const lat = 41.9028;
  const lng = 12.4964;
  const poiName = 'POI ' + runTag;

  const metaOf = async (entity) => {
    const res = await api(`/api/v1/entities/${entity}/meta`);
    assert.equal(res.status, 200, `${entity} meta serves — got ${res.status}`);
    return res.body;
  };

  // fixture ids shared across sections
  let customerUuid;
  let contactUuid;
  let addressUuid;

  try {
    // ═══ META FACTS ═══
    await t.test('meta: customer_contact value+label carry secured+hot+personal_data, no secured_tier', async () => {
      const meta = await metaOf('customer_contact');
      for (const key of ['value', 'label']) {
        const col = colOf(meta, key);
        assert.ok(col, `customer_contact meta carries column ${key}`);
        assert.equal(col.secured, true, `${key} carries secured:true`);
        assert.equal(col.hot, true, `${key} carries hot:true`);
        assert.equal(col.personal_data, true, `${key} carries personal_data:true`);
        assert.equal(col.secured_tier, undefined, `${key} no longer carries the hard-cut secured_tier fact`);
      }
    });

    await t.test('meta: local_address 8 columns secured+hot+personal_data; poi_name NOT secured', async () => {
      const meta = await metaOf('local_address');
      for (const key of ['street', 'street2', 'postal_code', 'city', 'province', 'country', 'lat', 'lng']) {
        const col = colOf(meta, key);
        assert.ok(col, `local_address meta carries column ${key}`);
        assert.equal(col.secured, true, `${key} carries secured:true`);
        assert.equal(col.hot, true, `${key} carries hot:true`);
        assert.equal(col.personal_data, true, `${key} carries personal_data:true`);
      }
      const poi = colOf(meta, 'poi_name');
      assert.ok(poi, 'poi_name column exists in meta');
      assert.notEqual(poi.secured, true, 'poi_name is NOT secured — the place, never the person');
    });

    await t.test('meta: customer email/tax_code carry personal_data after reshape regression', async () => {
      const meta = await metaOf('customer');
      for (const key of ['email', 'tax_code']) {
        const col = colOf(meta, key);
        assert.equal(col.secured, true, `${key} still secured`);
        assert.equal(col.hot, true, `${key} carries hot:true`);
        assert.equal(col.personal_data, true, `${key} now carries personal_data:true`);
        assert.equal(col.secured_tier, undefined, `${key} no longer carries secured_tier`);
      }
    });

    await t.test('meta: ownership edges — satellite customer_uuid columns carry ownership_edge customer', async () => {
      for (const entity of ['customer_contact', 'local_address']) {
        const meta = await metaOf(entity);
        const fk = colOf(meta, 'customer_uuid');
        assert.ok(fk, `${entity} meta carries customer_uuid`);
        assert.equal(fk.ownership_edge, 'customer', `${entity}.customer_uuid declares the ownership edge to customer`);
      }
    });

    // ═══ FIXTURE + WIRE ROUND-TRIP ═══
    await t.test('fixture: parent customer creates (regression — reshape changes nothing)', async () => {
      const res = await api('/api/v1/entities/customer', {
        method: 'POST',
        body: JSON.stringify({
          entity: {
            display_name: displayName,
            status: 'ACTIVE',
            email: `m50.${runTag}@example.test`,
            tax_code: `M50${runTag.toUpperCase()}X00`,
          },
        }),
      });
      assert.ok([200, 201].includes(res.status), `customer create — got ${res.status}: ${res.text.slice(0, 300)}`);
      customerUuid = pg(`SELECT uuid FROM crm.customers WHERE display_name = '${displayName}'`);
      assert.equal(customerUuid.length, 36, 'parent customer uuid found');
    });

    await t.test('wire: contact create + read round-trips plaintext for the granted actor', async () => {
      const typeUuid = pg('SELECT uuid FROM crm.contact_types LIMIT 1');
      assert.equal(typeUuid.length, 36, 'reference contact_type exists');
      const res = await api('/api/v1/entities/customer_contact', {
        method: 'POST',
        body: JSON.stringify({
          entity: {
            customer_uuid: customerUuid,
            type_uuid: typeUuid,
            value: contactValue,
            label: contactLabel,
          },
        }),
      });
      assert.ok([200, 201].includes(res.status), `contact create — got ${res.status}: ${res.text.slice(0, 300)}`);
      contactUuid = pg(`SELECT uuid FROM crm.customer_contacts WHERE customer_uuid = '${customerUuid}' LIMIT 1`);
      assert.equal(contactUuid.length, 36, 'contact row exists');
      const read = await api(`/api/v1/entities/customer_contact/${contactUuid}`);
      assert.equal(read.status, 200, `contact read — got ${read.status}`);
      const row = read.body?.entity ?? read.body;
      assert.equal(row.value, contactValue, 'granted wire carries plaintext value');
      assert.equal(row.label, contactLabel, 'granted wire carries plaintext label');
    });

    await t.test('wire: address create + read round-trips every field, lat/lng EXACT numerics', async () => {
      const typeUuid = pg('SELECT uuid FROM crm.local_address_types LIMIT 1');
      assert.equal(typeUuid.length, 36, 'reference local_address_type exists');
      const res = await api('/api/v1/entities/local_address', {
        method: 'POST',
        body: JSON.stringify({
          entity: {
            customer_uuid: customerUuid,
            type_uuid: typeUuid,
            street, street2, postal_code: postalCode, city, province, country, lat, lng,
            poi_name: poiName,
          },
        }),
      });
      assert.ok([200, 201].includes(res.status), `address create — got ${res.status}: ${res.text.slice(0, 300)}`);
      addressUuid = pg(`SELECT uuid FROM crm.local_addresses WHERE customer_uuid = '${customerUuid}' LIMIT 1`);
      assert.equal(addressUuid.length, 36, 'address row exists');
      const read = await api(`/api/v1/entities/local_address/${addressUuid}`);
      assert.equal(read.status, 200, `address read — got ${read.status}`);
      const row = read.body?.entity ?? read.body;
      assert.equal(row.street, street, 'street round-trips');
      assert.equal(row.street2, street2, 'street2 round-trips');
      assert.equal(row.postal_code, postalCode, 'postal_code round-trips');
      assert.equal(row.city, city, 'city round-trips');
      assert.equal(row.province, province, 'province round-trips');
      assert.equal(row.country, country, 'country round-trips');
      assert.equal(row.lat, lat, 'lat round-trips EXACTLY — float8 serialization fidelity');
      assert.equal(row.lng, lng, 'lng round-trips EXACTLY — float8 serialization fidelity');
      assert.equal(row.poi_name, poiName, 'poi_name plaintext round-trips (never secured)');
    });

    // ═══ ATTACKER-VIEW ═══
    await t.test('attacker-view: customer_contacts base physically carries NO value/label columns', async () => {
      const cols = pg(`SELECT string_agg(column_name, ',' ORDER BY column_name) FROM information_schema.columns WHERE table_schema='crm' AND table_name='customer_contacts'`);
      assert.ok(!cols.split(',').includes('value'), 'base table has no value column — vertical split is physical');
      assert.ok(!cols.split(',').includes('label'), 'base table has no label column');
    });

    await t.test('attacker-view: customer_contacts_pii ext carries enc:v1 ciphertext bound to the row subject', async () => {
      const extCols = pg(`SELECT string_agg(column_name, ',' ORDER BY column_name) FROM information_schema.columns WHERE table_schema='crm' AND table_name='customer_contacts_pii'`);
      assert.ok(extCols.includes('value'), 'customer_contacts_pii exists with value ciphertext column');
      assert.ok(extCols.includes('label'), 'customer_contacts_pii exists with label ciphertext column');
      const row = pg(`SELECT value || '|' || coalesce(label,'') FROM crm.customer_contacts_pii WHERE entity_uuid = '${contactUuid}'`);
      const [encValue, encLabel] = row.split('|');
      assert.match(encValue ?? '', new RegExp(`^enc:v1:${contactUuid}:`), 'value ciphertext enc:v1 bound to the row uuid subject');
      assert.match(encLabel ?? '', new RegExp(`^enc:v1:${contactUuid}:`), 'label ciphertext enc:v1 bound to the row uuid subject');
      assert.ok(!(encValue ?? '').includes(contactValue), 'ciphertext never embeds plaintext');
      const baseDump = pg(`SELECT * FROM crm.customer_contacts WHERE uuid = '${contactUuid}'`);
      assert.ok(!baseDump.includes(contactValue) && !baseDump.includes(contactLabel), 'base row carries no plaintext anywhere');
    });

    await t.test('attacker-view: local_addresses base physically carries NONE of the 8 secured columns', async () => {
      const cols = pg(`SELECT string_agg(column_name, ',' ORDER BY column_name) FROM information_schema.columns WHERE table_schema='crm' AND table_name='local_addresses'`).split(',');
      for (const key of ['street', 'street2', 'postal_code', 'city', 'province', 'country', 'lat', 'lng']) {
        assert.ok(!cols.includes(key), `base table has no ${key} column`);
      }
      assert.ok(cols.includes('poi_name'), 'poi_name stays in base — plaintext by design');
    });

    await t.test('attacker-view: local_addresses_pii ext carries enc:v1 ciphertext; plaintext NOWHERE', async () => {
      const extCols = pg(`SELECT string_agg(column_name, ',' ORDER BY column_name) FROM information_schema.columns WHERE table_schema='crm' AND table_name='local_addresses_pii'`);
      for (const key of ['street', 'street2', 'postal_code', 'city', 'province', 'country', 'lat', 'lng']) {
        assert.ok(extCols.includes(key), `local_addresses_pii carries ${key} ciphertext column`);
      }
      const encStreet = pg(`SELECT street FROM crm.local_addresses_pii WHERE entity_uuid = '${addressUuid}'`);
      assert.match(encStreet, new RegExp(`^enc:v1:${addressUuid}:`), 'street ciphertext enc:v1 bound to the row uuid subject');
      const baseDump = pg(`SELECT * FROM crm.local_addresses WHERE uuid = '${addressUuid}'`);
      assert.ok(!baseDump.includes(street) && !baseDump.includes(city), 'base row carries no plaintext of the secured columns');
      const extDump = pg(`SELECT * FROM crm.local_addresses_pii WHERE entity_uuid = '${addressUuid}'`);
      assert.ok(!extDump.includes(street) && !extDump.includes(city) && !extDump.includes('41.9028'), 'ext ciphertext never embeds plaintext — numerics included');
    });

    // ═══ RBAC — piece 8.4: no grant, no plaintext ═══
    await t.test('rbac: actor WITHOUT satellite self-grants never sees plaintext on the wire', async () => {
      const noPermActor = await mintEphemeralAdminActor('e2e_m50_noperm');
      try {
        const noPermToken = await loginActor(noPermActor);
        const read = await api(`/api/v1/entities/customer_contact/${contactUuid}`, {}, noPermToken);
        assert.equal(read.status, 200, `ungranted read still serves the row — got ${read.status}`);
        const row = read.body?.entity ?? read.body;
        assert.equal(row.value, undefined, 'value property ABSENT for the ungranted — never ciphertext, never plaintext');
        assert.equal(row.label, undefined, 'label property ABSENT for the ungranted');
      } finally {
        await destroyEphemeralActor(noPermActor.username);
      }
    });

    // ═══ AUDIT ═══
    await t.test('audit: contact audit rows carry ciphertext representation, never plaintext', async () => {
      const auditCols = pg(`SELECT count(*) FROM information_schema.tables WHERE table_schema='crm' AND table_name='customer_contacts_audit'`);
      assert.ok(Number(auditCols) >= 1, 'customer_contacts_audit table exists');
      const auditDump = pg(`SELECT * FROM crm.customer_contacts_audit WHERE entity_uuid = '${contactUuid}' ORDER BY 1 LIMIT 1`);
      assert.ok(auditDump.length > 0, 'audit rows exist for the contact create');
      assert.ok(!auditDump.includes(contactValue) && !auditDump.includes(contactLabel), 'audit NEVER carries secured plaintext');
      assert.match(auditDump, /enc:v1:/, 'audit carries the ciphertext representation');
    });
    // ═══ CONSENTS — matrix v3: secured opaque/cold, legal-proof rows ═══
    await t.test('meta: customer_consent ip+user_agent carry secured, never hot, never personal_data', async () => {
      const meta = await metaOf('customer_consent');
      for (const key of ['ip', 'user_agent']) {
        const col = colOf(meta, key);
        assert.ok(col, `customer_consent meta carries column ${key}`);
        assert.equal(col.secured, true, `${key} carries secured:true`);
        assert.notEqual(col.hot, true, `${key} is cold — never hot (matrix v3: opaque proof context)`);
        assert.equal(col.personal_data, undefined, `${key} carries NO personal_data — consent rows are the legal proof itself`);
      }
    });

    await t.test('attacker-view: customer_consents base physically carries NO ip/user_agent columns', async () => {
      const cols = pg(`SELECT column_name FROM information_schema.columns WHERE table_schema='crm' AND table_name='customer_consents' AND column_name IN ('ip','user_agent')`);
      assert.equal(cols, '', `plaintext columns must not exist in base — found: ${cols}`);
    });

    // ═══ CLONE LINEAGE — piece-5 display composition for secured display fields ═══
    await t.test('clone lineage: cloned_from_name composes the source display plaintext app-side', async () => {
      assert.ok(contactUuid, 'contact fixture exists');
      const dup = await api('/api/v1/entities/customer_contact/duplicate', {
        method: 'POST',
        body: JSON.stringify({ uuids: [contactUuid] }),
      });
      assert.ok([200, 201].includes(dup.status), `duplicate op — got ${dup.status}: ${dup.text?.slice(0, 160)}`);
      const cloneUuid = pg(`SELECT uuid FROM crm.customer_contacts WHERE cloned_from = '${contactUuid}' LIMIT 1`);
      assert.ok(cloneUuid, 'clone row exists with cloned_from bound');
      const read = await api(`/api/v1/entities/customer_contact/${cloneUuid}`);
      assert.equal(read.status, 200, `clone read — got ${read.status}`);
      const row = read.body?.entity ?? read.body;
      assert.equal(
        row.cloned_from_name, contactValue,
        `cloned_from_name composes the source phone plaintext (piece-5 app-side display), never the uuid — got ${JSON.stringify(row.cloned_from_name)}`,
      );
    });

    // ═══ AUDIT LEGACY CENSUS — plaintext at rest nowhere in satellite audit ═══
    await t.test('attacker-view: satellite audit tables carry ZERO plaintext legacy values', async () => {
      const contactPlain = pg(`SELECT count(*) FROM crm.customer_contacts_audit WHERE delta::text ~ '[+]39'`);
      assert.equal(contactPlain, '0', `customer_contacts_audit plaintext census — found ${contactPlain} rows still carrying phone plaintext`);
      const addrSample = pg(`SELECT count(*) FROM crm.local_addresses_audit WHERE delta::text ~* 'via |corso |piazza ' AND delta->'street'->>'new' NOT LIKE 'enc:v1:%'`);
      assert.equal(addrSample, '0', `local_addresses_audit plaintext census — found ${addrSample} rows still carrying street plaintext`);
      // shape invariant: every secured-key change either carries ciphertext or collapsed-empty
      const badShape = pg(`SELECT count(*) FROM crm.customer_contacts_audit WHERE delta ? 'value' AND delta->'value' <> '{}'::jsonb AND (delta->'value'->>'new' IS NOT NULL AND delta->'value'->>'new' NOT LIKE 'enc:v1:%')`);
      assert.equal(badShape, '0', `every non-collapsed value change must be ciphertext-shaped — found ${badShape} violators`);
    });

  } finally {
    await revokeFieldsecurityGrants();
    await destroyEphemeralActor(actor.username);
  }
});
