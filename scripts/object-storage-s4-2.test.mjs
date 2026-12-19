// S4.2 — entities + RBAC + nav: persistent design-gate + end-user proof spec.
// Born RED before any implementation (workflow: spec first, never weakened).
// End-user results encoded here:
//   STATIC — transcription fidelity:
//   1. test_item scaffold fully stripped (entity file, registry, routes, modules/test)
//   2. 11 real DAL entities exist transcribing the T3 artifacts (P6-aligned)
//   3. canonical 14-permission sets storage.* + 8 action permissions in the SDK registry
//   4. nav declaration /system/storage wired into the service boot
//   5. db-meta forward-only patches: drop test_items/alert_recipients, create notification_rules
//   6. translation seeds cover entity labels + nav labels
//   LIVE — real stack, real end-user results:
//   7. PG carries notification_rules, no alert_recipients, no test_items
//   8. service registered WITH nav endpoints (service_registry)
//   9. openapi via BE exposes the entity CRUD surface
//  10. RBAC is real: a non-admin ephemeral actor is DENIED (403), an ephemeral admin passes
//  11. CRUD namespace round-trip through the BE proxy as ephemeral admin (the acceptance)
//  12. notification_rule round-trip proves the P6 polymorphic target contract end-to-end
//  13. /api/v1/modules exposes storage nav leaves — the sidebar data source
//  14. translation keys for the namespace entity resolve in storage.translations
// Run: node --test scripts/object-storage-s4-2.test.mjs

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { mintEphemeralAdminActor, mintEphemeralUserActor, loginActor, destroyEphemeralActor } from './test-auth-actor.mjs';

function psql(sql) {
  const result = spawnSync('docker', ['exec', '-i', 'primebrick-postgres-18', 'psql', '-U', 'primebrick', '-d', 'primebrick', '-v', 'ON_ERROR_STOP=1', '-qAt'], {
    input: sql,
    encoding: 'utf8',
    timeout: 15000,
  });
  return { code: result.status, stdout: (result.stdout ?? '').trim(), stderr: (result.stderr ?? '').trim() };
}

const US = 'D:/git/primebrick/primebrick-us-v3';
const SDK = 'D:/git/primebrick/primebrick-v3-sdk';
const BE_BASE = 'http://localhost:3001';
const SVC = `${BE_BASE}/svc/storage`;

const ENTITIES = [
  'namespace', 'object', 'object_version', 'object_grant', 'access_ticket', 'scan_event',
  'quarantine_case', 'public_asset', 'notification_rule', 's3_credential', 'multipart_upload',
];

const CANONICAL_SUFFIXES = [
  'read.all', 'read.single', 'create.single', 'create.bulk', 'update.single', 'update.bulk',
  'delete.single', 'delete.bulk', 'restore.single', 'restore.bulk', 'duplicate.single', 'duplicate.bulk',
  'read.audit', 'export',
];

const ACTION_PERMISSIONS = [
  'storage.upload', 'storage.download', 'storage.publish_asset', 'storage.withdraw_asset',
  'storage.share', 'storage.retry_scan', 'storage.bypass_governance', 'storage.purge_quarantine',
];

const NAV_LEAVES = ['objects', 'namespaces', 'quarantine_cases', 'public_assets', 'notification_rules', 's3_credentials'];

async function apiFetch(path, { token, method = 'GET', body } = {}) {
  const res = await fetch(`${SVC}${path}`, {
    method,
    headers: {
      ...(token ? { authorization: `Bearer ${token}` } : {}),
      ...(body !== undefined ? { 'content-type': 'application/json' } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(10000),
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* non-json */ }
  return { status: res.status, json, text };
}

test('S4.2 entities+RBAC+nav: static transcription gates + live end-user proof on real stack', { timeout: 120_000 }, async () => {
  // ── static gate 1: test_item scaffold stripped ───────────────────────────
  assert.ok(!existsSync(`${US}/storage/src/domain/entities/test_item_entity.ts`), 'test_item_entity.ts must be deleted (scaffold strip, S4.1 debt)');
  const registrySrc = readFileSync(`${US}/storage/src/domain/entities/registry.ts`, 'utf8');
  assert.doesNotMatch(registrySrc, /test_item/i, 'entity registry must not reference test_item');
  const entitiesRouteSrc = readFileSync(`${US}/storage/src/controllers/http/entities-route.ts`, 'utf8');
  assert.doesNotMatch(entitiesRouteSrc, /test_item/i, 'entities-route must not reference test_item');
  const serviceRoutesSrc = readFileSync(`${US}/storage/src/service-routes.ts`, 'utf8');
  assert.doesNotMatch(serviceRoutesSrc, /test_item/i, 'service-routes must not reference test_item');
  assert.ok(!existsSync(`${US}/storage/src/modules/test/test-items.service.ts`), 'modules/test scaffold must be deleted');

  // ── static gate 2: 11 real DAL entities transcribing the artifacts ───────
  for (const entity of ENTITIES) {
    assert.ok(existsSync(`${US}/storage/src/domain/entities/${entity}_entity.ts`), `missing entity file ${entity}_entity.ts`);
    assert.match(registrySrc, new RegExp(`${entity.replace(/_/g, '_')}`, 'i'), `registry must register ${entity}`);
  }
  // transcription fidelity spot-checks (artifact-verbatim, never invented)
  const s3credSrc = readFileSync(`${US}/storage/src/domain/entities/s3_credential_entity.ts`, 'utf8');
  assert.match(s3credSrc, /ReasonOf\("status"\)/, 's3_credential must bind ReasonOf("status") (P5 round 4)');
  assert.match(s3credSrc, /status_reason/, 's3_credential must carry status_reason column');
  assert.match(s3credSrc, /deleted_at_reason/, 's3_credential must carry deleted_at_reason column');
  assert.doesNotMatch(s3credSrc, /owner_user_uuid/, 's3_credential must never carry owner_user_uuid (P5 round 3)');
  const notifSrc = readFileSync(`${US}/storage/src/domain/entities/notification_rule_entity.ts`, 'utf8');
  for (const col of ['event_type', 'channel', 'target_email', 'target_user_uuid', 'org_uuid', 'namespace_uuid', 'perimeter', 'enabled']) {
    assert.match(notifSrc, new RegExp(col), `notification_rule entity must transcribe ${col} (P6)`);
  }
  for (const entity of ENTITIES) {
    const src = readFileSync(`${US}/storage/src/domain/entities/${entity}_entity.ts`, 'utf8');
    assert.doesNotMatch(src, /bytea|bytea/i, `${entity}: bytes never live in PostgreSQL`);
  }
  // every entity pins the storage schema — schema identity as code
  for (const entity of ENTITIES) {
    const src = readFileSync(`${US}/storage/src/domain/entities/${entity}_entity.ts`, 'utf8');
    assert.match(src, /@Entity\("[a-z0-9_]+",\s*"storage"\)|@Entity\('[a-z_]+',\s*'storage'\)/, `${entity} must pin schema "storage"`);
  }

  // ── static gate 3: canonical permission sets in the SDK registry ─────────
  const permSrc = readFileSync(`${SDK}/src/auth/permissions.ts`, 'utf8');
  for (const entity of ENTITIES) {
    for (const suffix of CANONICAL_SUFFIXES) {
      assert.match(permSrc, new RegExp(`"storage\\.${entity}\\.${suffix.replace('.', '\\.')}"`), `SDK registry missing storage.${entity}.${suffix}`);
    }
  }
  for (const action of ACTION_PERMISSIONS) {
    assert.match(permSrc, new RegExp(`"${action.replace('.', '\\.')}"`), `SDK registry missing action permission ${action}`);
  }
  assert.doesNotMatch(permSrc, /storage\.alert_recipient\./, 'alert_recipient permissions superseded (P6) — never in the registry');

  // ── static gate 4: nav declaration wired ─────────────────────────────────
  assert.ok(existsSync(`${US}/storage/src/nav-declaration.ts`), 'missing nav-declaration.ts');
  const navSrc = readFileSync(`${US}/storage/src/nav-declaration.ts`, 'utf8');
  assert.match(navSrc, /\/system\/storage/, 'nav must declare the /system/storage prefix');
  const indexSrc = readFileSync(`${US}/storage/src/index.ts`, 'utf8');
  assert.match(indexSrc, /nav:\s*\w+/, 'index.ts must wire the nav declaration into createMicroservice endpoints');
  for (const leaf of NAV_LEAVES) {
    assert.match(navSrc, new RegExp(leaf), `nav declaration must carry the ${leaf} leaf`);
  }
  assert.doesNotMatch(navSrc, /alert_recipient/i, 'nav must never carry the superseded alert_recipients leaf');
  // host-rendered forms contract (doc entity-metadata.mdx: forms auto-generate
  // from entity metas; page-resolver mounts entity_form iff the route declares
  // page_props.form) — create/detail routes without it are unmountable drift
  const createDetailCount = (navSrc.match(/kind:\s*"create"|kind:\s*"detail"/g) ?? []).length;
  const pagePropsCount = (navSrc.match(/page_props:\s*\{\s*form:/g) ?? []).length;
  assert.ok(createDetailCount > 0, 'nav must declare create/detail routes');
  assert.equal(pagePropsCount, createDetailCount, `every create/detail route must carry page_props.form — the host auto-generates EntityFormPage from meta+placement (found ${pagePropsCount} page_props over ${createDetailCount} create/detail routes)`);

  // ── static gate 5: forward-only migration patches ────────────────────────
  const patchFiles = readdirSync(`${US}/storage/db-meta/patches`).filter((f) => f.endsWith('.sql'));
  const allSql = patchFiles.map((f) => readFileSync(`${US}/storage/db-meta/patches/${f}`, 'utf8')).join('\n');
  // shipped patches are immutable — the corrections ride NEW patches only
  assert.match(allSql, /DROP TABLE IF EXISTS "?(?:storage)"?\."?test_items"?/i, 'a forward patch must drop test_items (scaffold strip)');
  assert.match(allSql, /DROP TABLE IF EXISTS "?(?:storage)"?\."?alert_recipients"?/i, 'a forward patch must drop alert_recipients (P6 superseded)');
  assert.match(allSql, /CREATE TABLE IF NOT EXISTS "?(?:storage)"?\."?notification_rules"?/i, 'a forward patch must create notification_rules (P6)');
  assert.match(allSql, /target_user_uuid/, 'notification_rules DDL must carry the polymorphic push target');
  const manifest = JSON.parse(readFileSync(`${US}/storage/db-meta/MANIFEST.json`, 'utf8'));
  const manifestKeys = Object.keys(manifest.patches ?? manifest);
  for (const f of patchFiles) {
    const patchName = f.replace(/\.sql$/, '');
    assert.ok(manifestKeys.some((k) => k.includes(patchName)), `MANIFEST.json must register patch ${f}`);
  }

  // ── static gate 6: translation seeds ─────────────────────────────────────
  const seedFiles = readdirSync(`${US}/storage/db-meta/patches`).filter((f) => f.includes('seed'));
  const seeds = seedFiles.map((f) => readFileSync(`${US}/storage/db-meta/patches/${f}`, 'utf8')).join('\n');
  for (const entity of ENTITIES) {
    assert.match(seeds, new RegExp(`storage\\.entities\\.${entity}\\.singular`), `missing translation seed storage.entities.${entity}.singular`);
    assert.match(seeds, new RegExp(`storage\\.entities\\.${entity}\\.plural`), `missing translation seed storage.entities.${entity}.plural`);
  }
  assert.match(seeds, /DELETE FROM storage\.translations WHERE key LIKE 'storage\.entities\.test_item\./i, 'test_item translations must be dropped by a forward corrective patch (shipped patches are immutable history)');

  // ══ LIVE gates — the real stack, never the mechanism ═════════════════════
  // ── live gate 7: PG state after migrations ───────────────────────────────
  const tablesRes = psql(`SELECT string_agg(table_name, ',') FROM information_schema.tables WHERE table_schema = 'storage'`);
  assert.equal(tablesRes.code, 0, `psql tables query failed: ${tablesRes.stderr}`);
  const present = (tablesRes.stdout || '').split(',').filter(Boolean);
  assert.ok(present.includes('notification_rules'), `live PG missing storage.notification_rules — migrations must apply (present: ${present.join(',')})`);
  assert.ok(!present.includes('alert_recipients'), 'live PG still carries alert_recipients — the drop patch must apply');
  assert.ok(!present.includes('test_items'), 'live PG still carries test_items — the scaffold drop patch must apply');

  // ── live gate 8: service registered WITH nav ─────────────────────────────
  const navRegRes = psql(`SELECT endpoints ? 'nav' FROM public.service_registry WHERE code = 'storage'`);
  assert.ok(navRegRes.stdout === 't' || navRegRes.stdout === 'true', 'service_registry.endpoints must carry nav for storage — re-registration after boot required');

  // actors: ephemeral per run, never the dev admin — destroyed even on failure
  const admin = await mintEphemeralAdminActor();
  const user = await mintEphemeralUserActor();
  try {
    const adminToken = await loginActor(admin);
    const userToken = await loginActor(user);
    const auth = { token: adminToken };

    // ── live gate 9: openapi exposes the entity surface ────────────────────
    const openapi = await apiFetch('/api/v1/openapi.json', auth);
    assert.equal(openapi.status, 200, `openapi via BE must be 200 for admin, got ${openapi.status}`);
    const paths = Object.keys(openapi.json?.paths ?? {});
    for (const required of ['/api/v1/entities/namespace/meta', '/api/v1/entities/namespace/list']) {
      assert.ok(paths.some((p) => p.includes(required)), `openapi must expose ${required} (paths: ${paths.length})`);
    }
    assert.ok(!paths.some((p) => p.includes('test_item')), 'openapi must never expose test_item anymore');

    // ── live gate 10: RBAC is real, not a sentinel ─────────────────────────
    const deniedList = await apiFetch('/api/v1/entities/namespace/list', { token: userToken });
    assert.equal(deniedList.status, 403, `non-admin without storage grants must be DENIED on namespace list, got ${deniedList.status}`);
    const deniedCreate = await apiFetch('/api/v1/entities/namespace', { token: userToken, method: 'POST', body: { entity: { code: 'x', display_name: 'x' } } });
    assert.equal(deniedCreate.status, 403, `non-admin without storage grants must be DENIED on namespace create, got ${deniedCreate.status}`);
    const adminList = await apiFetch('/api/v1/entities/namespace/list', auth);
    assert.equal(adminList.status, 200, `admin must reach namespace list, got ${adminList.status}`);

    // ── live gate 11: CRUD namespace round-trip through the BE proxy — THE acceptance ──
    const probe = `spec-s42-${Date.now().toString(36)}`;
    const created = await apiFetch('/api/v1/entities/namespace', {
      ...auth, method: 'POST',
      body: { entity: { code: probe, display_name: 'S4.2 spec namespace', description: 'created by the persistent spec', visibility: 'private' } },
    });
    assert.equal(created.status, 201, `namespace create must be 201, got ${created.status}: ${created.text.slice(0, 300)}`);
    const createdUuid = created.json?.uuid ?? created.json?.entity?.uuid ?? created.json?.row?.uuid;
    assert.ok(createdUuid, `create must return the row uuid (body: ${created.text.slice(0, 300)})`);

    const listed = await apiFetch('/api/v1/entities/namespace/list?q=' + encodeURIComponent(probe), auth);
    assert.equal(listed.status, 200, `namespace list must be 200, got ${listed.status}`);
    assert.ok(listed.text.includes(probe), 'the created namespace must appear in list results');

    const got = await apiFetch(`/api/v1/entities/namespace/${createdUuid}`, auth);
    assert.equal(got.status, 200, `namespace get must be 200, got ${got.status}`);
    assert.ok(got.text.includes(probe), 'get must return the created row');
    const currentVersion = got.json?.version ?? got.json?.entity?.version ?? got.json?.row?.version;

    const updated = await apiFetch(`/api/v1/entities/namespace/${createdUuid}`, {
      ...auth, method: 'PUT',
      body: { entity: { display_name: 'S4.2 spec namespace renamed', version: currentVersion } },
    });
    assert.ok(updated.status === 200 || updated.status === 204, `namespace update must be 200/204, got ${updated.status}: ${updated.text.slice(0, 300)}`);

    // the update bumped the optimistic-lock version — a real client re-reads before delete
    const reGot = await apiFetch(`/api/v1/entities/namespace/${createdUuid}`, auth);
    const freshVersion = reGot.json?.version ?? reGot.json?.entity?.version ?? reGot.json?.row?.version ?? currentVersion;
    const deleted = await apiFetch(`/api/v1/entities/namespace/${createdUuid}?version=${freshVersion}`, { ...auth, method: 'DELETE' });
    assert.ok(deleted.status === 200 || deleted.status === 204, `namespace delete must be 200/204, got ${deleted.status}: ${deleted.text.slice(0, 300)}`);
    const afterDelete = await apiFetch('/api/v1/entities/namespace/list?q=' + encodeURIComponent(probe), auth);
    assert.ok(!afterDelete.text.includes(`"code":"${probe}"`), 'the deleted namespace must no longer appear in default list results');

    // ── live gate 12: notification_rule round-trip — P6 contract end-to-end ──
    const ruleCreated = await apiFetch('/api/v1/entities/notification_rule', {
      ...auth, method: 'POST',
      body: { entity: { event_type: 'object_uploaded', channel: 'email', target_email: 'spec-ops@example.com', perimeter: 'public', enabled: true } },
    });
    assert.equal(ruleCreated.status, 201, `notification_rule create (valid email target) must be 201, got ${ruleCreated.status}: ${ruleCreated.text.slice(0, 300)}`);
    const ruleUuid = ruleCreated.json?.uuid ?? ruleCreated.json?.entity?.uuid ?? ruleCreated.json?.row?.uuid;
    // polymorphic target enforcement end-to-end: mismatched target shape must be rejected
    const badRule = await apiFetch('/api/v1/entities/notification_rule', {
      ...auth, method: 'POST',
      body: { entity: { event_type: 'scan_error', channel: 'push', target_email: 'wrong-shape@example.com' } },
    });
    assert.ok(badRule.status >= 400 && badRule.status < 500, `push rule with email target must be rejected 4xx, got ${badRule.status}`);
    if (ruleUuid) {
      const ruleRow = await apiFetch(`/api/v1/entities/notification_rule/${ruleUuid}`, auth);
      const ruleVersion = ruleRow.json?.version ?? ruleRow.json?.entity?.version ?? ruleRow.json?.row?.version;
      await apiFetch(`/api/v1/entities/notification_rule/${ruleUuid}?version=${ruleVersion}`, { ...auth, method: 'DELETE' });
    }

    // ── live gate 13: /api/v1/modules exposes the storage nav — sidebar data source ──
    const modulesRes = await fetch(`${BE_BASE}/api/v1/modules`, {
      headers: { authorization: `Bearer ${adminToken}` },
      signal: AbortSignal.timeout(10000),
    });
    assert.equal(modulesRes.status, 200, `/api/v1/modules must be 200 for admin, got ${modulesRes.status}`);
    const modulesText = await modulesRes.text();
    const modules = JSON.parse(modulesText);
    const storageModule = (modules.modules ?? modules).find?.((m) => (m.id ?? m.code) === 'storage') ?? null;
    assert.ok(storageModule, 'modules census must include storage');
    const navJson = JSON.stringify(storageModule.endpoints?.nav ?? storageModule.nav ?? null);
    assert.ok(navJson && navJson !== 'null', 'storage module must carry nav endpoints in the census — the sidebar reads exactly this');
    for (const leaf of NAV_LEAVES) {
      assert.ok(navJson.includes(leaf), `storage nav in census must carry the ${leaf} leaf`);
    }

    // ── live gate 14: translations resolve ─────────────────────────────────
    const trRes = psql(`SELECT count(*) FROM storage.translations WHERE key IN ('storage.entities.namespace.singular','storage.entities.namespace.plural') AND language = 'en-GB'`);
    assert.equal(trRes.stdout, '2', `storage.translations must carry namespace singular+plural en-GB seeds, found ${trRes.stdout}`);
  } finally {
    await destroyEphemeralActor(admin.username).catch(() => {});
    await destroyEphemeralActor(user.username).catch(() => {});
    // best-effort probe cleanup — never leave spec rows behind
    psql(`DELETE FROM storage.namespaces WHERE code LIKE 'spec-s42-%'`);
    psql(`DELETE FROM storage.notification_rules WHERE target_email = 'spec-ops@example.com'`);
  }
});
