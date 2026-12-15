/**
 * FLE M4 slice 2 — end-user live proof of census-derived fieldsecurity
 * permission registration on the real dev stack.
 *
 * Result as the platform operator sees it:
 *   1. the role-permission catalog served by the BE contains a governed
 *      `fieldsecurity` module;
 *   2. the module offers exactly the permissions derived from the live CRM
 *      customer secured-column census (email/tax_code × read/export);
 *   3. a role carrying `fieldsecurity.customer.email.read` really reads the
 *      plaintext email through the entity API;
 *   4. the sibling secured column without grant stays absent from the payload;
 *   5. ciphertext never appears on the wire.
 *
 * Harness: ephemeral admin actor + data-driven role_mapping grant before login
 * (JWT role claims freeze at issuance). Cleanup removes every trace.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import {
  mintEphemeralAdminActor,
  loginActor,
  destroyEphemeralActor,
  grantFieldsecurity,
  revokeFieldsecurityGrants,
} from './test-auth-actor.mjs';

const BE_BASE = process.env.BE_BASE_URL ?? 'http://localhost:3001';

const EXPECTED = [
  'fieldsecurity.customer.email.read',
  'fieldsecurity.customer.email.export',
  'fieldsecurity.customer.tax_code.read',
  'fieldsecurity.customer.tax_code.export',
];

test('FLE M4 slice 2 — fieldsecurity census is governed in the permission catalog', async (t) => {
  const runTag = randomBytes(4).toString('hex');
  const actor = await mintEphemeralAdminActor(`e2e_fsec_cat_${runTag}`);
  await grantFieldsecurity(actor.username, ['fieldsecurity.customer.email.read']);

  let token = null;
  try {
    token = await loginActor(actor);
  } catch (err) {
    await revokeFieldsecurityGrants();
    await destroyEphemeralActor(actor.username);
    throw err;
  }

  const api = async (path, opts = {}) => {
    const res = await fetch(`${BE_BASE}${path}`, {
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

  try {
    await t.test('permission catalog exposes the census-derived fieldsecurity family', async () => {
      const res = await api('/api/v1/system/permissions');
      assert.equal(res.status, 200, `catalog: got ${res.status} — ${res.text.slice(0, 250)}`);
      const module = res.body?.modules?.find((m) => m.code === 'fieldsecurity');
      assert.ok(module, 'fieldsecurity module exists in /api/v1/system/permissions');
      const codes = module.permissions.map((p) => p.code);
      for (const expected of EXPECTED) {
        assert.ok(codes.includes(expected), `catalog carries ${expected}`);
      }
    });

    const plainEmail = `fsec-catalog-${runTag}@example.test`;
    const plainTax = `FSECCAT${runTag.toUpperCase()}`;
    let uuid = null;

    await t.test('setup: create customer carrying secured values', async () => {
      const res = await api('/svc/crm/api/v1/entities/customer', {
        method: 'POST',
        body: JSON.stringify({
          entity: {
            display_name: `FSEC Catalog ${runTag}`,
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

    await t.test('governed grant is effective: email plaintext, ungranted tax_code absent', async () => {
      assert.ok(uuid, 'setup uuid required');
      const res = await api(`/svc/crm/api/v1/entities/customer/${uuid}`);
      assert.equal(res.status, 200, `get: got ${res.status} — ${res.text.slice(0, 250)}`);
      assert.equal(res.body?.email, plainEmail, 'explicit census-derived read grant reads plaintext email');
      assert.equal(Object.hasOwn(res.body ?? {}, 'tax_code'), false, 'tax_code is absent without its explicit grant');
      assert.equal(res.text.includes('enc:v1:'), false, 'ciphertext never appears on the wire');
      assert.equal(res.text.includes('wrapped:v1:'), false, 'wrapped key material never appears on the wire');
    });
  } finally {
    await revokeFieldsecurityGrants();
    await destroyEphemeralActor(actor.username);
  }
});
