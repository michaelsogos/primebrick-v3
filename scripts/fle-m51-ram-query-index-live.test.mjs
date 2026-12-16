/**
 * FLE M5.1 — RAM query index — end-user live spec (wrapper step 2, RED first).
 *
 * THE END-USER RESULT this spec encodes (never the mechanism): an operator
 * can filter, sort and search customers/contacts by their secured fields —
 * email, tax_code, phone — exactly like any other column. Today every such
 * query dies with HTTP 500 FleSecuredQueryError (probe-verified 2026-12-16).
 * After M5.1 the refusal becomes the answer.
 *
 * Sections:
 *   1. filter: customer email ILIKE fragment → exactly the matching row
 *   2. filter: exact-match equality on email → the row, nothing else
 *   3. sort: customers ordered by email ASC → correct alphabetical order
 *   4. search: global search by tax_code fragment → finds the customer
 *   5. search: scoped search_in=email → finds by email fragment
 *   6. satellite: filter customer_contact value ILIKE fragment → the contact
 *   7. write-through: freshly created customer is immediately filterable
 *   8. update coherence: after email update the new fragment matches, the old doesn't
 *   9. delete coherence: soft-deleted customer no longer matches
 *  10. composition: secured filter AND normal filter intersect correctly
 *  11. regression: filter on plaintext display_name unchanged + pagination shape
 *  12. total correctness: secured-filtered list counts only the matches
 *  13. cold guard: query on cold secured column (consent ip) never returns data
 *
 * Harness: ephemeral Casdoor admin actor through the BE proxy :3001 (same
 * pattern as fle-m50), explicit fieldsecurity self-grants, PG attacker-view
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

test('FLE M5.1 — RAM query index end-to-end', async (t) => {
  const actor = await mintEphemeralAdminActor();
  await grantFieldsecurity(actor.username, [
    'fieldsecurity.customer.email.read',
    'fieldsecurity.customer.tax_code.read',
    'fieldsecurity.customer_contact.value.read',
    'fieldsecurity.customer_contact.label.read',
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

  const list = async (entity, params) => {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(params ?? {})) qs.set(k, String(v));
    return api(`/api/v1/entities/${entity}/list?${qs.toString()}`);
  };

  /** Wire filter serialization — `filters[i][field|op|value]` (entity-links.ts:82). */
  const listFiltered = async (entity, filters, extra = {}) => {
    const params = { ...extra };
    filters.forEach((f, i) => {
      params[`filters[${i}][field]`] = f.field;
      params[`filters[${i}][op]`] = f.op;
      params[`filters[${i}][value]`] = f.value;
    });
    return list(entity, params);
  };

  const rowsOf = (res) => res.body?.rows ?? res.body?.entities ?? [];

  let proxyReady = false;
  for (let i = 0; i < 30; i++) {
    const probe = await api('/api/v1/entities/customer/meta');
    if (![404, 502, 503].includes(probe.status)) { proxyReady = true; break; }
    await new Promise((r) => setTimeout(r, 500));
  }
  assert.ok(proxyReady, 'crm never became reachable through the BE proxy');

  const runTag = randomBytes(4).toString('hex');
  // alphabetical order deliberately != creation order — the sort test means something
  const emails = {
    charlie: `m51charlie${runTag}@test.local`,
    alpha: `m51alpha${runTag}@test.local`,
    bravo: `m51bravo${runTag}@test.local`,
  };
  const taxCodes = {
    charlie: `TCCH${runTag}01`,
    alpha: `TCAL${runTag}02`,
    bravo: `TCBR${runTag}03`,
  };
  const uuids = {};

  const createCustomer = async (displayName, email, taxCode) => {
    const res = await api('/api/v1/entities/customer', {
      method: 'POST',
      body: JSON.stringify({ entity: { display_name: displayName, email, tax_code: taxCode, status: 'ACTIVE' } }),
    });
    assert.equal(res.status, 201, `create ${displayName} — got ${res.status}: ${res.text?.slice(0, 160)}`);
    return pg(`SELECT uuid FROM crm.customers WHERE display_name = '${displayName}'`);
  };

  try {
    // fixture: three customers, creation order charlie/alpha/bravo
    uuids.charlie = await createCustomer('M51 Charlie ' + runTag, emails.charlie, taxCodes.charlie);
    uuids.alpha = await createCustomer('M51 Alpha ' + runTag, emails.alpha, taxCodes.alpha);
    uuids.bravo = await createCustomer('M51 Bravo ' + runTag, emails.bravo, taxCodes.bravo);
    assert.ok(uuids.charlie && uuids.alpha && uuids.bravo, 'fixtures created');

    // ═══ 1. FILTER — ILIKE fragment on secured email ═══
    await t.test('filter: customer email ILIKE fragment returns exactly the matching row', async () => {
      const res = await listFiltered('customer', [{ field: 'email', op: 'ILIKE', value: `%${runTag}%` }]);
      assert.equal(res.status, 200, `filter on secured email must answer, not 500 — got ${res.status}: ${res.text?.slice(0, 200)}`);
      const rows = rowsOf(res);
      const hits = rows.filter((r) => [uuids.charlie, uuids.alpha, uuids.bravo].includes(r.uuid));
      assert.equal(hits.length, 3, `the three fixture rows match fragment ${runTag} — got ${hits.length}`);
    });

    // ═══ 2. FILTER — exact equality ═══
    await t.test('filter: exact email equality returns the one row, nothing else', async () => {
      const res = await listFiltered('customer', [{ field: 'email', op: '=', value: emails.alpha }]);
      assert.equal(res.status, 200, `equality filter — got ${res.status}`);
      const rows = rowsOf(res);
      assert.equal(rows.length, 1, `exactly one row for exact email — got ${rows.length}`);
      assert.equal(rows[0]?.uuid, uuids.alpha, 'the row is the alpha fixture');
    });

    // ═══ 3. SORT — alphabetical by secured email ═══
    await t.test('sort: customers ordered by email ASC come back in true alphabetical order', async () => {
      const res = await listFiltered('customer', [{ field: 'email', op: 'ILIKE', value: `%${runTag}%` }], {
        sort_key: 'email', sort_dir: 'asc', page_size: 10,
      });
      assert.equal(res.status, 200, `sort by secured email — got ${res.status}`);
      const rows = rowsOf(res);
      const fixtureRows = rows.filter((r) => [uuids.charlie, uuids.alpha, uuids.bravo].includes(r.uuid));
      assert.equal(fixtureRows.length, 3, 'all fixtures in the sorted page');
      const order = fixtureRows.map((r) => r.uuid);
      assert.deepEqual(
        order,
        [uuids.alpha, uuids.bravo, uuids.charlie],
        `alphabetical order alpha<bravo<charlie — got ${order.map((u) => Object.keys(uuids).find((k) => uuids[k] === u)).join(',')}`,
      );
    });

    // ═══ 4. SEARCH — global by tax_code fragment ═══
    await t.test('search: global search by tax_code fragment finds the customer', async () => {
      const res = await list('customer', { search: taxCodes.bravo.slice(0, 8) });
      assert.equal(res.status, 200, `global search touching secured columns — got ${res.status}: ${res.text?.slice(0, 200)}`);
      const rows = rowsOf(res);
      assert.ok(
        rows.some((r) => r.uuid === uuids.bravo),
        `bravo found by tax_code fragment — rows: ${rows.length}`,
      );
    });

    // ═══ 5. SEARCH — scoped search_in=email ═══
    await t.test('search: scoped search_in=email finds by email fragment', async () => {
      const res = await list('customer', { search: `alpha${runTag}`, search_in: 'email' });
      assert.equal(res.status, 200, `scoped email search — got ${res.status}`);
      const rows = rowsOf(res);
      assert.ok(rows.some((r) => r.uuid === uuids.alpha), 'alpha found by scoped email search');
    });

    // ═══ 6. SATELLITE — filter contact by phone fragment ═══
    await t.test('satellite: filter customer_contact value ILIKE fragment returns the contact', async () => {
      const phone = `+39 555 ${runTag}`;
      const typeUuid = pg('SELECT uuid FROM crm.contact_types LIMIT 1');
      const create = await api('/api/v1/entities/customer_contact', {
        method: 'POST',
        body: JSON.stringify({ entity: { customer_uuid: uuids.alpha, type_uuid: typeUuid, value: phone } }),
      });
      assert.equal(create.status, 201, `contact fixture — got ${create.status}`);
      const res = await listFiltered('customer_contact', [{ field: 'value', op: 'ILIKE', value: `%${runTag}%` }]);
      assert.equal(res.status, 200, `filter on satellite secured value — got ${res.status}: ${res.text?.slice(0, 200)}`);
      const rows = rowsOf(res);
      assert.ok(rows.some((r) => r.value === phone), 'the contact is found by phone fragment');
    });

    // ═══ 7. WRITE-THROUGH — create → immediately filterable ═══
    await t.test('write-through: freshly created customer is immediately filterable by email', async () => {
      const freshEmail = `m51fresh${runTag}@test.local`;
      const create = await api('/api/v1/entities/customer', {
        method: 'POST',
        body: JSON.stringify({ entity: { display_name: 'M51 Fresh ' + runTag, email: freshEmail, status: 'ACTIVE' } }),
      });
      assert.equal(create.status, 201, 'fresh customer created');
      const res = await listFiltered('customer', [{ field: 'email', op: '=', value: freshEmail }]);
      assert.equal(res.status, 200, 'filter immediately after create');
      const rows = rowsOf(res);
      assert.equal(rows.length, 1, `the fresh row is searchable with zero warm wait — got ${rows.length}`);
      assert.equal(rows[0]?.email, freshEmail);
    });

    // ═══ 8. UPDATE COHERENCE — new fragment matches, old doesn't ═══
    await t.test('update coherence: after email update the new value matches and the old does not', async () => {
      const movedEmail = `m51moved${runTag}@test.local`;
      const row = pg(`SELECT uuid, version FROM crm.customers WHERE uuid = '${uuids.charlie}'`);
      const version = row.split('|')[1];
      const upd = await api(`/api/v1/entities/customer/${uuids.charlie}`, {
        method: 'PUT',
        body: JSON.stringify({ entity: { email: movedEmail, version: Number(version) } }),
      });
      assert.ok([200, 204].includes(upd.status), `update — got ${upd.status}: ${upd.text?.slice(0, 160)}`);
      const hitNew = await listFiltered('customer', [{ field: 'email', op: '=', value: movedEmail }]);
      assert.equal(hitNew.status, 200);
      assert.ok(rowsOf(hitNew).some((r) => r.uuid === uuids.charlie), 'new email fragment matches the row');
      const hitOld = await listFiltered('customer', [{ field: 'email', op: '=', value: emails.charlie }]);
      assert.equal(hitOld.status, 200);
      assert.equal(rowsOf(hitOld).filter((r) => r.uuid === uuids.charlie).length, 0, 'old email no longer matches');
    });

    // ═══ 9. DELETE COHERENCE — soft-deleted stops matching ═══
    await t.test('delete coherence: soft-deleted customer no longer matches the email filter', async () => {
      const brow = pg(`SELECT version FROM crm.customers WHERE uuid = '${uuids.bravo}'`);
      const reasonKey = pg(`SELECT label_key FROM crm.customers_deleted_at_reasons WHERE deleted_at IS NULL ORDER BY sort LIMIT 1`);
      const del = await api(`/api/v1/entities/customer/${uuids.bravo}?version=${brow}&reasons[deleted_at]=${encodeURIComponent(reasonKey)}`, { method: 'DELETE' });
      assert.ok([200, 204].includes(del.status), `delete — got ${del.status}: ${del.text?.slice(0, 140)}`);
      const res = await listFiltered('customer', [{ field: 'email', op: '=', value: emails.bravo }]);
      assert.equal(res.status, 200);
      assert.equal(rowsOf(res).filter((r) => r.uuid === uuids.bravo).length, 0, 'deleted row absent from matches');
    });

    // ═══ 10. COMPOSITION — secured filter AND plaintext filter ═══
    await t.test('composition: secured email filter AND display_name filter intersect correctly', async () => {
      const res = await listFiltered('customer', [
        { field: 'email', op: 'ILIKE', value: `%${runTag}%` },
        { field: 'display_name', op: 'ILIKE', value: '%M51 Alpha%' },
      ]);
      assert.equal(res.status, 200, `mixed-plane filter — got ${res.status}`);
      const rows = rowsOf(res);
      assert.equal(rows.length, 1, `exactly the intersection row — got ${rows.length}`);
      assert.equal(rows[0]?.uuid, uuids.alpha);
    });

    // ═══ 11. REGRESSION — plaintext filter + pagination shape ═══
    await t.test('regression: display_name filter and pagination shape stay intact', async () => {
      const res = await listFiltered('customer', [{ field: 'display_name', op: 'ILIKE', value: `%M51%${runTag.slice(0, 4)}%` }], {
        page: 1, page_size: 5,
      });
      assert.equal(res.status, 200, `plaintext regression — got ${res.status}`);
      assert.ok(res.body.page !== undefined && res.body.page_size !== undefined && res.body.total !== undefined,
        'pagination envelope intact');
    });

    // ═══ 12. TOTAL CORRECTNESS — count matches the secured filter ═══
    await t.test('total correctness: secured-filtered list total counts exactly the matches', async () => {
      const res = await listFiltered('customer', [{ field: 'email', op: '=', value: emails.alpha }], { page_size: 5 });
      assert.equal(res.status, 200);
      const total = Number(res.body.total);
      assert.equal(total, 1, `total reflects the secured filter — got ${total}`);
    });

    // ═══ 13. COLD GUARD — cold secured columns never silently answer ═══
    await t.test('cold guard: filter on cold secured consent ip never returns data silently', async () => {
      const res = await listFiltered('customer_consent', [{ field: 'ip', op: '=', value: '1.2.3.4' }]);
      assert.notEqual(res.status, 200, `cold columns are display-only — a handcrafted query must fail typed, never answer — got ${res.status}`);
      assert.ok(!Array.isArray(rowsOf(res)) || rowsOf(res).length === 0, 'zero rows leaked');
    });
  } finally {
    await revokeFieldsecurityGrants();
    await destroyEphemeralActor(actor.username);
  }
});
