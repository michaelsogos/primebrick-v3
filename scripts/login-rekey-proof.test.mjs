// login-rekey-proof — prova del 9 della slice 2 (correzione uuidv7 righe login).
// End-user truth: la forma esatta della UI admin — GET dell'entità, PUT invariata.
// Prima del rekey anche la riscrittura dello STESSO valore era 400 (uuid v4);
// dopo il rekey deve essere 200. Valori mai toccati.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mintEphemeralAdminActor, loginActor, destroyEphemeralActor } from './test-auth-actor.mjs';

const BE = process.env.BE_BASE_URL ?? 'http://localhost:3001';
const KEY = 'security_rate_limit_auth_public_user_points';

function psql(sql) {
  const r = spawnSync('docker', ['exec', '-i', 'primebrick-postgres-18', 'psql', '-U', 'primebrick', '-d', 'primebrick', '-qAt'], { input: sql, encoding: 'utf8', timeout: 15000 });
  return (r.stdout ?? '').trim();
}

test('rekeyed login threshold row is editable through the governed surface (GET → unchanged PUT → 200)', async () => {
  const uuid = psql(`SELECT uuid FROM system.config_entries WHERE key = '${KEY}'`);
  const valueBefore = psql(`SELECT value FROM system.config_entries WHERE key = '${KEY}'`);
  assert.ok(uuid, 'row must exist');
  assert.equal(psql(`SELECT substring(uuid::text from 15 for 1) FROM system.config_entries WHERE key = '${KEY}'`), '7', 'uuid must be v7');

  const actor = await mintEphemeralAdminActor('e2e_rekey_proof');
  try {
    const jwt = await loginActor(actor);
    const auth = { authorization: `Bearer ${jwt}`, 'content-type': 'application/json' };
    const get = await fetch(`${BE}/api/v1/entities/config_entry/${encodeURIComponent(uuid)}`, { headers: auth });
    assert.equal(get.status, 200, `GET must succeed — got ${get.status}`);
    const current = await get.json();
    const entity = current.entity ?? current;
    const put = await fetch(`${BE}/api/v1/entities/config_entry/${encodeURIComponent(uuid)}`, {
      method: 'PUT', headers: auth, body: JSON.stringify({ entity }),
    });
    const body = await put.text();
    assert.equal(put.status, 200, `unchanged PUT on re-keyed row must succeed — got ${put.status}: ${body.slice(0, 300)}`);
    assert.equal(psql(`SELECT value FROM system.config_entries WHERE key = '${KEY}'`), valueBefore, 'value must be byte-identical');
  } finally {
    await destroyEphemeralActor('e2e_rekey_proof');
  }
});
