/**
 * FLE M7.0 — oblio (anonymize) backend end-to-end — end-user live spec (wrapper step 2, RED first).
 *
 * THE END-USER RESULT this spec encodes (piece 9 ratified, pre-flight
 * consolidated section is the authoritative source): an operator with the
 * right permission clicks "Anonimizza" on a customer (step-up MFA). From
 * that instant the person's data stops existing PHYSICALLY — not hidden,
 * not masked: mathematically unreadable for anyone, forever, including
 * backup and audit history. The row remains as a business shell (code,
 * status, dates) but the personal content evaporates — root AND owned
 * satellites including soft-deleted rows, in one atomic transaction.
 *
 * Sections:
 *   1. fixture: customer + contact + address, readable with grants (baseline alive)
 *   2. enforcement: anonymize without step-up authorization → refused typed, nothing destroyed
 *   3. the anonymize: POST → success
 *   4. shell remains: customer readable, code/display_name/status present, anonymized_at stamped
 *   5. erased at the row: email/tax_code props ABSENT for the granted admin (physics, not permission)
 *   6. chain complete: contact + address props absent, anonymized_at stamped on each
 *   7. physical death: crypto_keys wrapped_dek NULL + destroyed_at for root AND chain subjects
 *   8. soft-deleted chain member included in the destruction
 *   9. search/filter silence: filtering by the old email finds nothing (RAM evicted)
 *  10. uniqueness freed: a new customer can reuse the erased tax_code (alive-only, nothing exists)
 *  11. audit: ANONYMIZE action present with actor identity; historical values unreadable, facts intact
 *  12. wire hygiene: no ciphertext in ANY response observed
 *  13. purge-in-tx: purging a secured row destroys its key in the same transaction
 *  14. idempotence: a second anonymize is safe — never a 500, never corruption
 *
 * Harness: ephemeral Casdoor admin actor through the BE proxy :3001 (same
 * pattern as fle-m5x), explicit fieldsecurity self-grants, PG physical
 * assertions via docker exec.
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

test('FLE M7.0 — oblio backend end-to-end', async (t) => {
  const actor = await mintEphemeralAdminActor();
  await grantFieldsecurity(actor.username, [
    'fieldsecurity.customer.email.read',
    'fieldsecurity.customer.tax_code.read',
    'fieldsecurity.customer_contact.value.read',
    'fieldsecurity.customer_contact.label.read',
    'fieldsecurity.local_address.street.read',
    'fieldsecurity.local_address.postal_code.read',
    'fieldsecurity.local_address.city.read',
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
  const email = `m7.${runTag}@oblivion.test`;
  const taxCode = `M7${runTag.toUpperCase()}TAX`.toUpperCase();
  const contactValue = `+39 02 M7${runTag}`;
  const street = `Via Oblio ${runTag}`;
  const city = 'Milano';
  const postalCode = '20121';
  let customerUuid, contactUuid, addressUuid, softDeletedContactUuid;
  const wireBodies = [];

  const record = (res) => { if (res.text) wireBodies.push(res.text); return res; };

  t.after(async () => {
    await revokeFieldsecurityGrants(actor.username);
    await destroyEphemeralActor(actor);
  });

  // ═══ 1. FIXTURE — the person exists and is readable ═══
  await t.test('fixture: customer + contact + address created and readable with grants', async () => {
    const created = record(await api('/api/v1/entities/customer', {
      method: 'POST',
      body: JSON.stringify({ entity: { display_name: `M7 Oblio ${runTag}`, status: 'ACTIVE', email, tax_code: taxCode } }),
    }));
    assert.equal(created.status, 201, `customer create: ${created.text?.slice(0, 200)}`);
    customerUuid = created.body?.entity?.uuid ?? created.body?.uuid;
    assert.ok(customerUuid, 'customer uuid');

    const typeRows = pg(`SELECT uuid FROM crm.contact_types LIMIT 1`);
    const typeUuid = typeRows.split('\n')[0];
    const c = record(await api('/api/v1/entities/customer_contact', {
      method: 'POST',
      body: JSON.stringify({ entity: { customer_uuid: customerUuid, type_uuid: typeUuid, value: contactValue, label: 'lavoro' } }),
    }));
    assert.equal(c.status, 201, `contact create: ${c.text?.slice(0, 200)}`);
    contactUuid = c.body?.entity?.uuid ?? c.body?.uuid;

    const atRows = pg(`SELECT uuid FROM crm.local_address_types LIMIT 1`);
    const aTypeUuid = atRows.split('\n')[0];
    const a = record(await api('/api/v1/entities/local_address', {
      method: 'POST',
      body: JSON.stringify({ entity: { customer_uuid: customerUuid, type_uuid: aTypeUuid, street, postal_code: postalCode, city, country: 'IT' } }),
    }));
    assert.equal(a.status, 201, `address create: ${a.text?.slice(0, 200)}`);
    addressUuid = a.body?.entity?.uuid ?? a.body?.uuid;

    // baseline: readable with grants — the alive state before the oblivion
    const detail = record(await api(`/api/v1/entities/customer/${customerUuid}`));
    assert.equal(detail.status, 200);
    const entity = detail.body?.entity ?? detail.body;
    assert.equal(entity.email, email, 'baseline: email readable before oblio');
    assert.equal(entity.tax_code, taxCode, 'baseline: tax_code readable before oblio');

    // a second contact, soft-deleted BEFORE the anonymize — the cestino is not oblivion
    const c2 = record(await api('/api/v1/entities/customer_contact', {
      method: 'POST',
      body: JSON.stringify({ entity: { customer_uuid: customerUuid, type_uuid: typeUuid, value: `+39 06 SD${runTag}`, label: 'cestinato' } }),
    }));
    assert.equal(c2.status, 201);
    softDeletedContactUuid = c2.body?.entity?.uuid ?? c2.body?.uuid;
    const version = pg(`SELECT version FROM crm.customer_contacts WHERE uuid = '${softDeletedContactUuid}'`).split('\n')[0];
    const del = record(await api(`/api/v1/entities/customer_contact/${softDeletedContactUuid}?version=${version}`, { method: 'DELETE' }));
    assert.ok(del.status === 200 || del.status === 204, `soft-delete fixture contact: ${del.status} ${del.text?.slice(0, 150)}`);
  });

  // ═══ 2. ENFORCEMENT — no step-up, no oblivion ═══
  await t.test('enforcement: anonymize without step-up authorization is refused, nothing destroyed', async () => {
    const res = record(await api('/api/v1/actions/anonymize-customer', {
      method: 'POST',
      body: JSON.stringify({ uuid: customerUuid }),
    }));
    assert.ok(
      res.status === 401 || res.status === 403,
      `step-up-less anonymize must be refused — got ${res.status}`,
    );
    // nothing happened: the customer is still fully readable
    const detail = await api(`/api/v1/entities/customer/${customerUuid}`);
    const entity = detail.body?.entity ?? detail.body;
    assert.equal(entity.email, email, 'refused op must destroy nothing — email still readable');
  });

  // ═══ 3. THE ANONYMIZE — operator with step-up confirms ═══
  await t.test('anonymize: POST succeeds for the authorized operator', async () => {
    // step-up token acquisition happens through the platform's real ceremony
    // surface; the harness helper mints it through the same channel the FE uses.
    const { mintStepUpToken } = await import('./test-auth-actor.mjs');
    const stepUp = await mintStepUpToken(token, { action: 'anonymize', target_resource: 'customer' });
    const res = record(await api('/api/v1/actions/anonymize-customer', {
      method: 'POST',
      body: JSON.stringify({ uuid: customerUuid }),
      headers: { 'x-mfa-action-authorization': stepUp },
    }));
    assert.ok(res.status >= 200 && res.status < 300, `anonymize must succeed — got ${res.status}: ${res.text?.slice(0, 300)}`);
  });

  // ═══ 4. SHELL REMAINS — the business object survives ═══
  await t.test('shell: customer still readable — code/display_name/status present, anonymized_at stamped', async () => {
    const detail = record(await api(`/api/v1/entities/customer/${customerUuid}`));
    assert.equal(detail.status, 200, 'the shell row must remain readable — invoices need it');
    const entity = detail.body?.entity ?? detail.body;
    assert.equal(entity.display_name, `M7 Oblio ${runTag}`, 'display_name is a label — plaintext by design, survives');
    assert.ok(entity.code, 'code survives — pseudonymous identifier by construction');
    assert.ok(entity.anonymized_at, `anonymized_at must be stamped — got ${JSON.stringify(entity.anonymized_at)}`);
  });

  // ═══ 5. ERASED AT THE ROW — absent for everyone, even the granted admin ═══
  await t.test('erased: email/tax_code props ABSENT for the granted admin — physics, not permission', async () => {
    const detail = record(await api(`/api/v1/entities/customer/${customerUuid}`));
    const entity = detail.body?.entity ?? detail.body;
    assert.ok(!('email' in entity), `email prop must be ABSENT (erased), not null/masked — got ${JSON.stringify(entity.email)}`);
    assert.ok(!('tax_code' in entity), `tax_code prop must be ABSENT (erased) — got ${JSON.stringify(entity.tax_code)}`);
  });

  // ═══ 6. CHAIN COMPLETE — satellites erased and stamped ═══
  await t.test('chain: contact + address secured props absent, anonymized_at stamped on each', async () => {
    const c = record(await api(`/api/v1/entities/customer_contact/${contactUuid}`));
    assert.equal(c.status, 200);
    const ce = c.body?.entity ?? c.body;
    assert.ok(!('value' in ce), `contact value must be ABSENT — got ${JSON.stringify(ce.value)}`);
    assert.ok(!('label' in ce), `contact label must be ABSENT — got ${JSON.stringify(ce.label)}`);
    assert.ok(ce.anonymized_at, 'contact anonymized_at stamped — shield-x rule reads the row being rendered');

    const a = record(await api(`/api/v1/entities/local_address/${addressUuid}`));
    assert.equal(a.status, 200);
    const ae = a.body?.entity ?? a.body;
    assert.ok(!('street' in ae), `address street must be ABSENT — got ${JSON.stringify(ae.street)}`);
    assert.ok(!('city' in ae), `address city must be ABSENT — got ${JSON.stringify(ae.city)}`);
    assert.ok(ae.anonymized_at, 'address anonymized_at stamped');
  });

  // ═══ 7. PHYSICAL DEATH — keys destroyed, ciphertext is noise forever ═══
  await t.test('physical: crypto_keys destroyed for root AND chain subjects', async () => {
    for (const [label, uuid] of [['customer', customerUuid], ['contact', contactUuid], ['address', addressUuid]]) {
      const row = pg(`SELECT wrapped_dek IS NULL, destroyed_at IS NOT NULL FROM crm.crypto_keys WHERE subject_id = '${uuid}'`).split('\n')[0];
      assert.ok(row, `crypto_keys row for ${label} must exist`);
      const [dekNull, stamped] = row.split('|');
      assert.equal(dekNull, 't', `${label}: wrapped_dek must be NULL — the key material is gone`);
      assert.equal(stamped, 't', `${label}: destroyed_at must be stamped — the fact is auditable`);
    }
  });

  // ═══ 8. SOFT-DELETED CHAIN MEMBER — the cestino is not oblivion ═══
  await t.test('chain: soft-deleted contact key destroyed too', async () => {
    const row = pg(`SELECT wrapped_dek IS NULL, destroyed_at IS NOT NULL FROM crm.crypto_keys WHERE subject_id = '${softDeletedContactUuid}'`).split('\n')[0];
    assert.ok(row, 'soft-deleted contact crypto_keys row must exist');
    const [dekNull, stamped] = row.split('|');
    assert.equal(dekNull, 't', 'soft-deleted row key must be destroyed — trash holds personal data until oblivion');
    assert.equal(stamped, 't', 'soft-deleted row destroyed_at stamped');
  });

  // ═══ 9. SEARCH/FILTER SILENCE — the RAM remembers nothing ═══
  await t.test('search: filtering by the erased email finds nothing', async () => {
    const res = record(await api(`/api/v1/entities/customer/list?limit=20&filters[0][field]=email&filters[0][op]==&filters[0][value]=${encodeURIComponent(email)}`));
    assert.equal(res.status, 200);
    const rows = res.body?.rows ?? res.body?.items ?? [];
    assert.equal(rows.length, 0, `erased email must match nothing — RAM index evicted (got ${rows.length} rows)`);
  });

  // ═══ 10. UNIQUENESS FREED — the value no longer exists ═══
  await t.test('uniqueness: a new customer can reuse the erased tax_code', async () => {
    const res = record(await api('/api/v1/entities/customer', {
      method: 'POST',
      body: JSON.stringify({ entity: { display_name: `M7 Reuse ${runTag}`, status: 'ACTIVE', email: `m7re.${runTag}@oblivion.test`, tax_code: taxCode } }),
    }));
    assert.equal(res.status, 201, `erased tax_code must be reusable — alive-only, nothing exists (got ${res.status}: ${res.text?.slice(0, 200)})`);
  });

  // ═══ 11. AUDIT — the fact survives, the values are gone ═══
  await t.test('audit: ANONYMIZE action present with actor; historical values unreadable', async () => {
    const audit = record(await api(`/api/v1/entities/customer/${customerUuid}/audit`));
    assert.equal(audit.status, 200, `audit feed readable: ${audit.text?.slice(0, 150)}`);
    const entries = audit.body?.data ?? audit.body?.rows ?? audit.body?.entries ?? audit.body ?? [];
    const arr = Array.isArray(entries) ? entries : [];
    const anon = arr.find((e) => String(e.action).toUpperCase() === 'ANONYMIZE');
    assert.ok(anon, `an ANONYMIZE audit action must exist — got actions: ${arr.map((e) => e.action).join(',')}`);
    assert.ok(anon.changed_by ?? anon.actor ?? anon.user, 'audit names WHO performed the oblio');
    // historical values: no plaintext email anywhere in the audit feed
    assert.ok(!audit.text.includes(email), 'historical plaintext values must be unreadable for anyone — the key is dead');
  });

  // ═══ 12. WIRE HYGIENE — ciphertext never travels ═══
  await t.test('wire: no ciphertext in any response observed', async () => {
    const leaked = wireBodies.filter((body) => body.includes('enc:v1:'));
    assert.equal(leaked.length, 0, `ciphertext must never reach the wire — found in ${leaked.length} responses`);
  });

  // ═══ 13. PURGE-IN-TX — hard delete destroys the key atomically ═══
  await t.test('purge: purging a secured row destroys its key in the same transaction', async () => {
    // fresh fixture — a second customer, soft-deleted then purged
    const c = record(await api('/api/v1/entities/customer', {
      method: 'POST',
      body: JSON.stringify({ entity: { display_name: `M7 Purge ${runTag}`, status: 'ACTIVE', email: `m7purge.${runTag}@oblivion.test` } }),
    }));
    assert.equal(c.status, 201);
    const purgeUuid = c.body?.entity?.uuid ?? c.body?.uuid;
    const keyBefore = pg(`SELECT count(*) FROM crm.crypto_keys WHERE subject_id = '${purgeUuid}' AND wrapped_dek IS NOT NULL`).split('\n')[0];
    assert.equal(keyBefore, '1', 'fixture sanity: live key exists before purge');

    const v = pg(`SELECT version FROM crm.customers WHERE uuid = '${purgeUuid}'`).split('\n')[0];
    const reasonKey = pg(`SELECT label_key FROM crm.customers_deleted_at_reasons WHERE deleted_at IS NULL ORDER BY sort LIMIT 1`).split('\n')[0];
    const del = record(await api(`/api/v1/entities/customer/${purgeUuid}?version=${v}&reasons[deleted_at]=${encodeURIComponent(reasonKey)}`, { method: 'DELETE' }));
    assert.ok(del.status === 200 || del.status === 204, `soft-delete: ${del.status}`);

    const pv = pg(`SELECT version FROM crm.customers WHERE uuid = '${purgeUuid}'`).split('\n')[0];
    const purge = record(await api(`/api/v1/entities/customer/${purgeUuid}/purge?version=${pv}`, { method: 'DELETE' }));
    assert.ok(purge.status === 200 || purge.status === 204, `purge must succeed — got ${purge.status}: ${purge.text?.slice(0, 200)}`);

    const keyAfter = pg(`SELECT count(*) FROM crm.crypto_keys WHERE subject_id = '${purgeUuid}' AND wrapped_dek IS NOT NULL`).split('\n')[0];
    assert.equal(keyAfter, '0', 'purged row key material must be gone — crypto-shredded in the same transaction');
    const stamped = pg(`SELECT count(*) FROM crm.crypto_keys WHERE subject_id = '${purgeUuid}' AND destroyed_at IS NOT NULL`).split('\n')[0];
    assert.equal(stamped, '1', 'destroyed_at stamped — the shredding fact is auditable');
  });

  // ═══ 14. IDEMPOTENCE — a second anonymize is safe ═══
  await t.test('idempotence: second anonymize never 500s, never corrupts', async () => {
    const { mintStepUpToken } = await import('./test-auth-actor.mjs');
    const stepUp = await mintStepUpToken(token, { action: 'anonymize', target_resource: 'customer' });
    const res = record(await api('/api/v1/actions/anonymize-customer', {
      method: 'POST',
      body: JSON.stringify({ uuid: customerUuid }),
      headers: { 'x-mfa-action-authorization': stepUp },
    }));
    assert.ok(res.status < 500, `second anonymize must never 500 — got ${res.status}`);
    const detail = await api(`/api/v1/entities/customer/${customerUuid}`);
    const entity = detail.body?.entity ?? detail.body;
    assert.equal(entity.display_name, `M7 Oblio ${runTag}`, 'shell intact after repeated oblio');
  });
});
