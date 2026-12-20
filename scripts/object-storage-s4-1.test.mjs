// S4.1 walking skeleton — persistent design-gate + end-user proof spec.
// Born RED before any implementation (workflow: spec first, never weakened).
// End-user results encoded here:
//   1. primebrick-us-v3/storage exists as a real service package (port 3009)
//   2. db-meta patches transcribe the T3 schema (11 tables + triggers) faithfully
//   3. config seeds include seaweedfs endpoints, scan config, abuse.ch feed default ON
//   4. seaweedfs shape-A container defined in the dev infra compose with binding growth env
//   5. LIVE: migrations applied — schema `storage` with all tables/triggers in real PG
//   6. LIVE: seaweedfs container healthy with the 4 fixed physical buckets provisioned
//   7. LIVE: service booted, registered — /svc/avalon/api/v1/openapi.json reaches 200 via BE proxy
//        for an AUTHENTICATED ephemeral admin actor (minted per run, never the dev admin),
//        while the same call WITHOUT auth must be rejected 401 (proxy boundary enforcement).
// Run: node --test scripts/object-storage-s4-1.test.mjs

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { mintEphemeralAdminActor, loginActor, destroyEphemeralActor } from './test-auth-actor.mjs';

function psql(sql) {
  const result = spawnSync('docker', ['exec', '-i', 'primebrick-postgres-18', 'psql', '-U', 'primebrick', '-d', 'primebrick', '-v', 'ON_ERROR_STOP=1', '-qAt'], {
    input: sql,
    encoding: 'utf8',
    timeout: 15000,
  });
  return { code: result.status, stdout: (result.stdout ?? '').trim(), stderr: (result.stderr ?? '').trim() };
}

const US = 'D:/git/primebrick/primebrick-us-v3';
const BE = 'D:/git/primebrick/primebrick-be-v3';

const EXPECTED_TABLES = [
  'namespaces', 'objects', 'object_versions', 'object_grants', 'access_tickets',
  'scan_events', 'quarantine_cases', 'public_assets', 'alert_recipients',
  's3_credentials', 'multipart_uploads',
];

test('S4.1 walking skeleton: static gates + live boot proof on real stack', async () => {
  // ── static: service package ──────────────────────────────────────────────
  const pkgPath = `${US}/storage/package.json`;
  assert.ok(existsSync(pkgPath), 'missing service package: primebrick-us-v3/storage (clone boilerplate first)');
  const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
  assert.equal(pkg.name, 'primebrick-avalon', 'package name must be primebrick-avalon');

  const seedFiles = readdirSync(`${US}/storage/db-meta/patches`).filter((f) => f.includes('seed'));
  const seeds = seedFiles.map((f) => readFileSync(`${US}/storage/db-meta/patches/${f}`, 'utf8')).join('\n');
  assert.match(seeds, /'http_port', '3009'/, 'seed must pin http_port 3009 (3003-3008 already allocated)');

  // no boilerplate leftovers anywhere in src
  const indexSrc = readFileSync(`${US}/storage/src/index.ts`, 'utf8');
  assert.doesNotMatch(indexSrc, /boilerplate/i, 'src/index.ts still carries boilerplate naming');

  // ── static: schema transcription fidelity ────────────────────────────────
  const patchFiles = readdirSync(`${US}/storage/db-meta/patches`).filter((f) => f.endsWith('.sql'));
  const allSql = patchFiles.map((f) => readFileSync(`${US}/storage/db-meta/patches/${f}`, 'utf8')).join('\n');
  for (const table of EXPECTED_TABLES) {
    assert.match(allSql, new RegExp(`CREATE TABLE IF NOT EXISTS (storage\\.)?"?storage"?\\."?${table}"?`, 'i'),
      `migration patches must transcribe storage.${table} from the T3 artifacts`);
  }
  assert.match(allSql, /org_uuid uuid/i, 'tenant key must be org_uuid uuid (T3 bis)');
  assert.doesNotMatch(allSql, /org_idp/i, 'no org_idp residue allowed');
  assert.match(allSql, /publish_gate|public_assets_clean_guard|clean/i, 'publish-clean trigger logic must be transcribed');
  assert.match(allSql, /CREATE SCHEMA IF NOT EXISTS "?storage"?/i, 'schema storage creation required (historical patches — the move-patch renames to avalon)');
  assert.match(allSql, /storage\.translations/i, 'translations table required (BE dict endpoint contract)');

  // seeds: seaweedfs config + scan config + abuse.ch feed default ON disattivabile
  assert.match(seeds, /seaweedfs/i, 'seeds must carry seaweedfs endpoint config');
  assert.match(seeds, /abuse\.ch|hash_feed|threat_intel/i, 'seeds must carry the threat-intel feed config');
  const feedSeed = seeds.match(/(hash_feed|threat_intel|abuse)[^;]*'true'/is);
  assert.ok(feedSeed, 'threat-intel feed must be seeded default ON (user ratification T3 bis)');

  // MANIFEST covers patches
  const manifest = JSON.parse(readFileSync(`${US}/storage/db-meta/MANIFEST.json`, 'utf8'));
  const manifestKeys = Object.keys(manifest.patches ?? manifest);
  for (const f of patchFiles) {
    const patchName = f.replace(/\.sql$/, '');
    assert.ok(manifestKeys.some((k) => k.includes(patchName)), `MANIFEST.json must register patch ${f}`);
  }

  // ── static: compose seaweedfs shape A ────────────────────────────────────
  const composePath = `${BE}/infra/docker-compose.postgres.yml`;
  const compose = readFileSync(composePath, 'utf8');
  assert.match(compose, /seaweedfs/i, 'dev infra compose must define the seaweedfs service (shape A)');
  assert.match(compose, /WEED_MASTER_VOLUME_GROWTH_COPY_1/, 'binding growth env COPY_1 missing (probe T1.b fact)');
  assert.match(compose, /WEED_MASTER_VOLUME_GROWTH_COPY_OTHER/, 'binding growth env COPY_OTHER missing');

  // ── live: migrations applied on real PG ──────────────────────────────────
  const tablesRes = psql(`SELECT string_agg(table_name, ',') FROM information_schema.tables WHERE table_schema = 'avalon'`);
  assert.equal(tablesRes.code, 0, `psql tables query failed: ${tablesRes.stderr}`);
  const present = (tablesRes.stdout || '').split(',').filter(Boolean);
  for (const table of EXPECTED_TABLES) {
    assert.ok(present.includes(table), `live PG missing storage.${table} — boot migrations must apply (present: ${present.join(',') || 'none'})`);
  }
  const trigRes = psql(`SELECT count(*) FROM pg_trigger t JOIN pg_class c ON c.oid = t.tgrelid JOIN pg_namespace n ON n.oid = c.relnamespace WHERE n.nspname = 'storage' AND NOT t.tgisinternal`);
  assert.equal(trigRes.code, 0, `psql trigger query failed: ${trigRes.stderr}`);
  assert.ok(Number(trigRes.stdout) >= 3, `live PG must carry the enforcement triggers (publish gate, quarantine gate, tenant match) — found ${trigRes.stdout}`);

  // ── live: seaweedfs healthy + fixed physical buckets ─────────────────────
  const filerRes = await fetch('http://localhost:8888/buckets/', { signal: AbortSignal.timeout(5000) });
  assert.ok(filerRes.ok, `seaweedfs filer not reachable on :8888 (status ${filerRes.status}) — compose up first`);
  const bucketsHtml = await filerRes.text();
  for (const bucket of ['primebrick-ingest', 'primebrick-private', 'primebrick-quarantine', 'primebrick-assets']) {
    assert.ok(bucketsHtml.includes(bucket), `physical bucket ${bucket} not provisioned in seaweedfs`);
  }

  // ── live: end-user proof through BE proxy ────────────────────────────────
  // Boundary enforcement first: WITHOUT auth the proxy must reject (401).
  const anonRes = await fetch('http://localhost:3001/svc/avalon/api/v1/openapi.json', { signal: AbortSignal.timeout(8000) });
  assert.equal(anonRes.status, 401, `unauthenticated GET /svc/avalon/api/v1/openapi.json must be 401 (proxy auth boundary), got ${anonRes.status}`);

  // End-user result: an authenticated ephemeral admin actor reaches 200.
  // The actor is minted per run (never the dev admin) and destroyed even on failure.
  const actor = await mintEphemeralAdminActor();
  try {
    const token = await loginActor(actor);
    const proxyRes = await fetch('http://localhost:3001/svc/avalon/api/v1/openapi.json', {
      headers: { authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(8000),
    });
    assert.equal(proxyRes.status, 200, `GET /svc/avalon/api/v1/openapi.json via BE as authenticated admin must be 200, got ${proxyRes.status} — service not registered or not booted`);
    const spec = await proxyRes.json();
    assert.ok(spec.openapi, 'openapi.json must be a real spec document');
    assert.ok(Object.keys(spec.paths ?? {}).length > 0, 'openapi must expose at least one path');
  } finally {
    await destroyEphemeralActor(actor.username);
  }
});
