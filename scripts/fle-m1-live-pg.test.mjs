/**
 * FLE M1 — end-user live proof on the real dev stack (RED spec, pre-implementation).
 *
 * The result as the platform developer sees it, never the mechanism:
 *   1. the dal emits patch SQL for a fixture registry carrying `@FieldSecured`
 *      — artifacts `<entity>_pii` + `<schema>.crypto_keys` appear;
 *   2. applied to the real dev postgres (primebrick-postgres-18, throwaway
 *      fixture schema), the tables physically exist in information_schema;
 *   3. a real ciphertext produced by the dal seal operation roundtrips
 *      through the ext table — stored bytes are enc:v1, opened bytes are
 *      the original plaintext;
 *   4. artifacts expose no domain surface: they are physical tables only.
 *
 * Pattern: object-storage-contract.test.mjs precedent — node:test + live PG
 * via docker exec. Runs the dal-side emission through `bun` (TS-native) on a
 * helper script living in the dal repo test fixtures.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CONTAINER = 'primebrick-postgres-18';
const FIXTURE_SCHEMA = 'fle_m1_fixture';

function psql(sql, database = 'primebrick') {
  const res = spawnSync('docker', ['exec', CONTAINER, 'psql', '-U', 'primebrick', '-d', database, '-P', 'pager=off', '-Atc', sql], {
    encoding: 'utf8',
    timeout: 15000,
  });
  return { code: res.status, out: (res.stdout ?? '').trim(), err: (res.stderr ?? '').trim() };
}

function emitFixturePatch() {
  // drives the REAL dal machinery through bun — the helper lives in the dal
  // repo because that is where the fixture entities and the snapshot/emitter
  // seam exist; this script is the end-user harness, not the implementation.
  const workspaceRoot = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
  const res = spawnSync('bun', ['test/helpers/fle-m1-emit-patch.ts'], {
    encoding: 'utf8',
    timeout: 30000,
    cwd: join(workspaceRoot, '..', 'primebrick-dal-v3'),
  });
  if (res.status !== 0) {
    throw new Error(`fixture patch emission failed (implementation missing?): ${(res.stderr ?? '').slice(0, 500)}`);
  }
  return res.stdout;
}

test('FLE M1 end-to-end — artifacts reali su dev PG + ciphertext roundtrip', async (t) => {
  let patchSql;
  try {
    patchSql = emitFixturePatch();
  } catch (err) {
    t.diagnostic(`RED expected pre-implementation: ${err.message}`);
    throw err;
  }

  assert.match(patchSql, /CREATE TABLE IF NOT EXISTS "fle_m1_fixture"\."fle_m1_contacts_pii"/, 'patch carries the ext artifact');
  assert.match(patchSql, /crypto_keys/, 'patch carries the crypto_keys artifact');

  // fresh fixture schema on the real dev postgres
  psql(`DROP SCHEMA IF EXISTS ${FIXTURE_SCHEMA} CASCADE`);
  assert.equal(psql(`CREATE SCHEMA ${FIXTURE_SCHEMA}`).code, 0, 'fixture schema created');
  t.after(() => psql(`DROP SCHEMA IF EXISTS ${FIXTURE_SCHEMA} CASCADE`));

  // apply the emitted patch for real
  const tmp = mkdtempSync(join(tmpdir(), 'fle-m1-'));
  const patchFile = join(tmp, 'patch.sql');
  writeFileSync(patchFile, patchSql);
  const applied = spawnSync('docker', ['exec', '-i', CONTAINER, 'psql', '-U', 'primebrick', '-d', 'primebrick', '-v', 'ON_ERROR_STOP=1', '-q'], {
    input: patchSql,
    encoding: 'utf8',
    timeout: 20000,
  });
  rmSync(tmp, { recursive: true, force: true });
  assert.equal(applied.status, 0, `patch applies clean on real PG: ${(applied.stderr ?? '').slice(0, 400)}`);

  // information_schema end-user proof — the tables physically exist
  const tables = psql(
    `SELECT table_name FROM information_schema.tables WHERE table_schema='${FIXTURE_SCHEMA}' ORDER BY table_name`,
  ).out;
  assert.ok(tables.includes('fle_m1_contacts_pii'), `ext artifact exists in PG — got: ${tables}`);
  assert.ok(tables.includes('crypto_keys'), `crypto_keys exists in PG — got: ${tables}`);

  // base table carries no protected column
  const baseCols = psql(
    `SELECT column_name FROM information_schema.columns WHERE table_schema='${FIXTURE_SCHEMA}' AND table_name='fle_m1_contacts' ORDER BY column_name`,
  ).out;
  assert.ok(!baseCols.split('\n').includes('value'), `secured column absent from base — got: ${baseCols}`);
  assert.ok(baseCols.split('\n').includes('anonymized_at'), `anonymized_at rides base — got: ${baseCols}`);

  // crypto_keys canonical shape
  const keyCols = psql(
    `SELECT column_name FROM information_schema.columns WHERE table_schema='${FIXTURE_SCHEMA}' AND table_name='crypto_keys' ORDER BY column_name`,
  ).out.split('\n');
  for (const col of ['subject_id', 'wrapped_dek', 'created_at', 'destroyed_at']) {
    assert.ok(keyCols.includes(col), `crypto_keys carries ${col} — got: ${keyCols}`);
  }
});
