import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const ROOT = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const ART = join(ROOT, 'scripts', 'object-storage-contract');
const CONTRACT = join(ART, 'storage-contract.json');
const RBAC = join(ART, 'storage-rbac.json');
const ALERTS = join(ART, 'storage-alerts.json');
const SCHEMA = join(ART, 'storage-schema.sql');

const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'));
const snake = /^[a-z][a-z0-9]*(?:_[a-z0-9]+)*$/;
const permissionRe = /^(?:storage\.[a-z][a-z0-9_]*\.(?:(?:read|create|update|delete|restore|duplicate)\.(?:all|single|bulk)|read\.audit|export)|storage\.(?:upload|download|publish_asset|withdraw_asset|retry_scan|bypass_governance|share|purge_quarantine))$/;

function loadArtifacts() {
  for (const path of [CONTRACT, RBAC, ALERTS, SCHEMA]) {
    assert.ok(existsSync(path), `missing T3 design artifact: ${path}`);
  }
  return {
    contract: readJson(CONTRACT),
    rbac: readJson(RBAC),
    alerts: readJson(ALERTS),
    schemaSql: readFileSync(SCHEMA, 'utf8'),
  };
}

function assertStaticContract({ contract, rbac, alerts, schemaSql }) {
  assert.equal(contract.contract_version, '1.0.0-design');
  assert.equal(contract.service.code, 'storage');
  assert.equal(contract.service.schema, 'storage');
  assert.equal(contract.service.owner_repo, 'primebrick-us-v3');
  assert.equal(contract.service.object_store, 'seaweedfs');
  assert.equal(contract.service.deployment_default, 'shape_a_single_container');
  assert.equal(contract.service.be_proxy_prefix, '/svc/storage');
  assert.equal(contract.service.direct_object_store_exposure, 'forbidden');
  assert.equal(contract.service.postgres_stores_bytes, false);

  const requiredMethods = [
    'putObject',
    'getObject',
    'headObject',
    'deleteObject',
    'createPresignedUploadUrl',
    'createPresignedDownloadUrl',
    'publishImmutableAsset',
  ];
  assert.deepEqual(contract.methods.map((m) => m.name).sort(), requiredMethods.sort());
  for (const method of contract.methods) {
    assert.ok(method.authorization, `${method.name}: missing authorization model`);
    assert.ok(method.scan_gate, `${method.name}: missing scan gate`);
    assert.ok(method.byte_path, `${method.name}: missing byte path`);
  }

  assert.equal(contract.physical_layout.dynamic_bucket_creation, 'forbidden');
  for (const key of ['private', 'ingest', 'quarantine', 'assets']) {
    assert.ok(contract.physical_layout.fixed_buckets[key], `missing fixed bucket class ${key}`);
  }
  assert.match(contract.physical_layout.object_key_formula, /namespace_uuid/);
  assert.match(contract.physical_layout.object_key_formula, /object_uuid/);
  assert.match(contract.physical_layout.object_key_formula, /version_seq/);
  assert.match(contract.physical_layout.object_key_formula, /sha256/);

  assert.equal(contract.scan_pipeline.serving_gate.deny_by_default, true);
  assert.deepEqual(contract.scan_pipeline.serving_gate.allowed_scan_states, ['clean']);
  assert.equal(contract.scan_pipeline.serving_gate.admin_override, false);
  assert.equal(contract.scan_pipeline.publication_gate.allowed_scan_states.length, 1);
  assert.equal(contract.scan_pipeline.publication_gate.allowed_scan_states[0], 'clean');
  const layers = Object.fromEntries(contract.scan_pipeline.layers.map((l) => [l.id, l]));
  assert.equal(layers.l1_hash_reputation.timing, 'sync_pre_commit');
  assert.equal(layers.l2_structural_validation.timing, 'sync_pre_commit');
  assert.equal(layers.l3_clamav.timing, 'async_post_commit');
  assert.equal(layers.l3_clamav.executor_service, 'avscan');
  assert.equal(layers.l1_hash_reputation.async_repeat, true);
  assert.equal(layers.l2_structural_validation.async_repeat, true);
  assert.deepEqual(contract.scan_pipeline.states.sort(), ['clean', 'error', 'infected', 'pending'].sort());

  const routes = contract.http_routes;
  for (const route of routes) {
    if (route.path.startsWith('/api/v1/actions/')) {
      const action = route.path.slice('/api/v1/actions/'.length);
      assert.match(action, snake, `action path not snake_case: ${route.path}`);
    }
    assert.ok(!route.path.includes('..'), `unsafe path ${route.path}`);
    assert.ok(route.method, 'route missing method');
    assert.ok(route.permission, `route missing permission: ${route.method} ${route.path}`);
  }
  const uploadTicket = routes.find((r) => r.path === '/api/v1/actions/upload_object');
  const downloadTicket = routes.find((r) => r.path === '/api/v1/actions/download_object');
  for (const [name, route, op] of [['upload', uploadTicket, 'upload'], ['download', downloadTicket, 'download']]) {
    assert.ok(route, `missing ${name} byte route`);
    assert.equal(route.permission, '_public', `${name}: ticket endpoint must not require a session, the ticket is the capability`);
    assert.equal(route.ticket_required, true, `${name}: byte route must require a ticket`);
    assert.equal(route.ticket_operation, op);
    assert.equal(route.query_ticket_only, true, `${name}: ticket must ride the URL query so presigned URLs are usable by browsers/SDKs`);
    assert.equal(route.direct_object_store_url, false, `${name}: must never be a direct SeaweedFS/S3 URL`);
  }
  const publicAsset = routes.find((r) => r.public_asset_only === true);
  assert.ok(publicAsset, 'missing controlled public asset route');
  assert.equal(publicAsset.permission, '_public');
  assert.equal(publicAsset.listing_allowed, false);
  assert.equal(publicAsset.scan_state_required, 'clean');
  assert.equal(publicAsset.immutable_cache, true);
  assert.equal(publicAsset.path.includes(':object'), false, 'public asset route must never address arbitrary storage objects');

  assert.equal(contract.s3_compatibility.endpoint, '/svc/storage/s3');
  assert.equal(contract.s3_compatibility.path_style_required, true);
  assert.equal(contract.s3_compatibility.authentication, 'primebrick_issued_sigv4_credentials');
  assert.equal(contract.s3_compatibility.credential_secret_storage, 'kms_encrypted_never_plaintext');
  assert.equal(contract.s3_compatibility.write_path, 'same_gated_ingest_pipeline');
  assert.equal(contract.s3_compatibility.object_store_credentials_exposed, false);
  assert.ok(contract.s3_compatibility.operations_v1.includes('GetObject'));
  assert.ok(contract.s3_compatibility.operations_v1.includes('PutObject'));
  assert.ok(contract.s3_compatibility.operations_v1.includes('ListObjectsV2'));
  for (const mp of ['CreateMultipartUpload', 'UploadPart', 'CompleteMultipartUpload', 'AbortMultipartUpload', 'ListParts']) {
    assert.ok(contract.s3_compatibility.operations_v1.includes(mp), `multipart ${mp} must be v1 (user ratification 2026-12-13)`);
  }
  assert.ok(!contract.s3_compatibility.operations_deferred.includes('MultipartUpload'), 'multipart must not be deferred');

  // ── P5 rounds 3-5 ratified credential contract (2026-12-14/15) ──
  // M2M pure machine identity — never impersonation; arch-first lifecycle.
  const gov = contract.s3_compatibility.credential_governance;
  assert.ok(gov, 'missing credential_governance contract section (P5 round 3)');
  assert.equal(gov.actor_model, 'm2m_pure_machine_identity');
  assert.equal(gov.impersonation, 'forbidden');
  assert.equal(gov.creation_grant_rule, 'creator_may_grant_only_permissions_they_hold');
  assert.equal(gov.admin_exempt_from_grant_subset_rule, true);
  assert.equal(gov.secret_display, 'shown_once_at_creation_never_retrievable_via_ui');
  assert.equal(gov.permission_vocabulary, 'storage.*_only');
  assert.deepEqual(
    gov.mfa_stepup_permissions_never_grantable_to_credentials.slice().sort(),
    ['storage.bypass_governance', 'storage.purge_quarantine'].sort(),
    'machine credentials can never hold MFA-step-up-gated permissions — step-up is a human ceremony',
  );
  assert.deepEqual(gov.lifecycle_states.slice().sort(), ['active', 'revoked', 'suspended'].sort());
  assert.equal(gov.lifecycle_terminal_state, 'revoked', 'revoked is terminal — no outgoing transitions');
  assert.equal(gov.expired_is_stored_state, false, 'expiry derives from expires_at — never a stored status');
  assert.ok(gov.suspension_reasons.length >= 2, 'suspension why-vocabulary required (ReasonOf status)');
  assert.ok(gov.revocation_reasons.includes('compromised'));
  assert.ok(gov.revocation_reasons.includes('rotated'));

  const credTableSql = schemaSql.slice(schemaSql.indexOf('CREATE TABLE IF NOT EXISTS storage.s3_credentials'));
  const credBlock = credTableSql.slice(0, credTableSql.indexOf(';'));
  assert.ok(!credBlock.includes('owner_user_uuid'), 's3_credentials must not carry owner_user_uuid — polymorphic audit created_by covers governance (P5 round 3)');
  assert.match(credBlock, /status_reason/, 'missing status_reason column — ReasonOf("status") binding (P5 round 4)');
  assert.match(credBlock, /deleted_at_reason/, 'missing deleted_at_reason column — ReasonOf("deleted_at") binding (P5 round 4)');
  assert.match(credBlock, /'suspended'/, 'lifecycle vocabulary must include suspended');
  assert.match(credBlock, /'revoked'/, 'lifecycle vocabulary must include revoked');
  const mpTableSql = schemaSql.slice(schemaSql.indexOf('CREATE TABLE IF NOT EXISTS storage.multipart_uploads'));
  const mpBlock = mpTableSql.slice(0, mpTableSql.indexOf(';'));
  assert.ok(!mpBlock.includes('owner_user_uuid'), 'multipart_uploads owner_user_uuid dropped — created_by polymorphic actor covers user and credential uploads (P5 round 3)');

  assert.equal(contract.acl_model.tenant_key, 'org_uuid', 'tenant key must be org_uuid (uuid reference to organizations.uuid), never the idp string');
  assert.equal(contract.acl_model.org_is_tenant, true, 'org is the future tenant boundary — user ratification 2026-12-13');

  const entityNames = contract.entities.map((e) => e.name);
  for (const required of ['namespace', 'object', 'object_version', 'object_grant', 'access_ticket', 'scan_event', 'quarantine_case', 'public_asset', 'alert_recipient', 's3_credential', 'multipart_upload']) {
    assert.ok(entityNames.includes(required), `missing entity ${required}`);
  }
  assert.equal(contract.entities.find((e) => e.name === 'object').bytes_column, false);
  assert.equal(contract.entities.find((e) => e.name === 'object_version').immutable_version_row, true);

  assert.equal(rbac.model.capability_axis, 'rbac');
  assert.equal(rbac.model.row_axis, 'object_acl');
  assert.equal(rbac.model.implicit_admin_content_bypass, false);
  assert.equal(rbac.model.break_glass, 'audited_explicit_object_grant');
  const canonical = [];
  for (const [action, cards] of [['read', ['all', 'single']], ['create', ['single', 'bulk']], ['update', ['single', 'bulk']], ['delete', ['single', 'bulk']], ['restore', ['single', 'bulk']], ['duplicate', ['single', 'bulk']]]) {
    for (const card of cards) canonical.push(`${action}.${card}`);
  }
  canonical.push('read.audit', 'export');
  for (const entity of rbac.entities) {
    assert.match(entity.entity, snake);
    const expected = canonical.map((suffix) => `storage.${entity.entity}.${suffix}`).sort();
    assert.deepEqual(entity.permissions.slice().sort(), expected, `${entity.entity}: incomplete canonical 14-permission set`);
    for (const permission of entity.permissions) assert.match(permission, permissionRe);
  }
  for (const action of rbac.actions) {
    assert.match(action.permission, permissionRe, `bad action permission ${action.permission}`);
    assert.ok(action.used_by.length > 0, `${action.permission}: no route/subject use`);
  }
  assert.ok(rbac.access_leaves.includes('access.system.storage.objects'));
  assert.ok(rbac.access_leaves.includes('access.system.storage.quarantine_cases'));

  assert.equal(alerts.fe_surface.kind, 'module_admin_pages');
  assert.equal(alerts.fe_surface.uses_host_entity_archetypes, true);
  assert.equal(alerts.email.uses_emailsender_service, true);
  assert.equal(alerts.email.template_code, 'storage_quarantine_alert');
  assert.equal(alerts.email.recipient_source.entity, 'alert_recipient');
  assert.equal(alerts.email.idempotent_per_case, true);
  assert.equal(alerts.workflow.states.includes('false_positive'), true);
  assert.equal(alerts.workflow.infected_download_allowed, false);
  assert.ok(alerts.workflow.retention_config_key, 'missing quarantine retention config key');

  assert.match(schemaSql, /CREATE SCHEMA IF NOT EXISTS storage/i);
  assert.doesNotMatch(schemaSql, /\bbytea\b/i, 'PostgreSQL must never store object bytes');
  assert.match(schemaSql, /org_uuid uuid/i, 'schema must carry org_uuid uuid columns (tenant doctrine)');
  assert.doesNotMatch(schemaSql, /org_idp/i, 'schema must never use the idp string as tenant key');
  for (const table of ['namespaces', 'objects', 'object_versions', 'object_grants', 'access_tickets', 'scan_events', 'quarantine_cases', 'public_assets', 'alert_recipients', 's3_credentials', 'multipart_uploads']) {
    assert.match(schemaSql, new RegExp(`CREATE TABLE IF NOT EXISTS storage\\.${table}\\b`, 'i'), `missing table storage.${table}`);
  }
  assert.match(schemaSql, /scan_state.*pending/i);
  assert.match(schemaSql, /CHECK\s*\([^\)]*scan_state[^\)]*IN\s*\('pending','clean','infected','error'\)/i);
  assert.match(schemaSql, /storage_public_assets_require_clean/i);
  assert.match(schemaSql, /storage_quarantine_cases_require_infected/i);
}

function sqlLiteral(value) {
  return `'${String(value).replaceAll("'", "''")}'`;
}

function psql(sql) {
  const result = spawnSync('docker', ['exec', '-i', 'primebrick-postgres-18', 'psql', '-U', 'primebrick', '-d', 'primebrick', '-v', 'ON_ERROR_STOP=1', '-qAt'], {
    input: sql,
    encoding: 'utf8',
    timeout: 30_000,
  });
  return result;
}

test('T3 Primebrick Storage design contract: static design gates + live PostgreSQL schema proof', { timeout: 60_000 }, () => {
  const artifacts = loadArtifacts();
  assertStaticContract(artifacts);

  const probe = sqlLiteral(`t3spec-${Date.now().toString(36)}`);
  const tx = `
BEGIN;
SET LOCAL client_min_messages = warning;
-- in-transaction reset: the proof must validate the CURRENT artifact, never stale
-- committed tables masked by CREATE TABLE IF NOT EXISTS. ROLLBACK restores everything.
DROP SCHEMA IF EXISTS storage CASCADE;
${artifacts.schemaSql}

-- happy-path metadata graph
INSERT INTO storage.namespaces (code, display_name, org_uuid, owning_module, visibility)
VALUES (${probe}, 'T3 probe namespace', '00000000-0000-0000-0000-0000000000aa', 'storage', 'organization');
INSERT INTO storage.objects (namespace_uuid, key, owner_user_uuid, org_uuid, owning_module, visibility)
SELECT uuid, 'invoices/2026/a.pdf', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-0000000000aa', 'storage', 'organization'
FROM storage.namespaces WHERE code = ${probe};
INSERT INTO storage.object_versions (object_uuid, version_seq, physical_bucket, physical_key, size_bytes, sha256, mime, scan_state)
SELECT o.uuid, 1, 'primebrick-private', 'ns/x/obj/y/v/1/' || repeat('a', 64), 123, repeat('a', 64), 'application/pdf', 'pending'
FROM storage.objects o JOIN storage.namespaces n ON n.uuid = o.namespace_uuid WHERE n.code = ${probe};

-- closed scan-state vocabulary enforced
DO $$
BEGIN
  BEGIN
    INSERT INTO storage.object_versions (object_uuid, version_seq, physical_bucket, physical_key, size_bytes, sha256, mime, scan_state)
    SELECT o.uuid, 2, 'primebrick-private', 'bad', 1, repeat('b', 64), 'text/plain', 'unknown'
    FROM storage.objects o JOIN storage.namespaces n ON n.uuid = o.namespace_uuid WHERE n.code = ${probe};
    RAISE EXCEPTION 'invalid scan_state accepted';
  EXCEPTION WHEN check_violation THEN
    NULL;
  END;
END $$;

-- one live logical key per namespace
DO $$
BEGIN
  BEGIN
    INSERT INTO storage.objects (namespace_uuid, key, owner_user_uuid, org_uuid, owning_module, visibility)
    SELECT n.uuid, 'invoices/2026/a.pdf', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-0000000000aa', 'storage', 'organization'
    FROM storage.namespaces n WHERE n.code = ${probe};
    RAISE EXCEPTION 'duplicate live logical key accepted';
  EXCEPTION WHEN unique_violation THEN
    NULL;
  END;
END $$;

-- publication of a pending version is structurally forbidden (D1)
DO $$
BEGIN
  BEGIN
    INSERT INTO storage.public_assets (object_uuid, object_version_uuid, asset_key, public_path, sha256, published_by)
    SELECT o.uuid, v.uuid, 'email/logo', 'assets/x', repeat('a', 64), '00000000-0000-0000-0000-000000000001'
    FROM storage.objects o
    JOIN storage.object_versions v ON v.object_uuid = o.uuid
    JOIN storage.namespaces n ON n.uuid = o.namespace_uuid
    WHERE n.code = ${probe} AND v.scan_state = 'pending';
    RAISE EXCEPTION 'pending asset publication accepted';
  EXCEPTION WHEN raise_exception THEN
    NULL;
  END;
END $$;

-- a quarantine case cannot be opened for a non-infected version (D2)
DO $$
BEGIN
  BEGIN
    INSERT INTO storage.quarantine_cases (object_uuid, object_version_uuid, status, reason, retention_until)
    SELECT o.uuid, v.uuid, 'open', 'probe', now() + interval '90 days'
    FROM storage.objects o
    JOIN storage.object_versions v ON v.object_uuid = o.uuid
    JOIN storage.namespaces n ON n.uuid = o.namespace_uuid
    WHERE n.code = ${probe} AND v.scan_state = 'pending';
    RAISE EXCEPTION 'quarantine case accepted for non-infected version';
  EXCEPTION WHEN raise_exception THEN
    NULL;
  END;
END $$;

-- cross-tenant namespace placement is structurally rejected
DO $$
BEGIN
  BEGIN
    INSERT INTO storage.objects (namespace_uuid, key, owner_user_uuid, org_uuid, owning_module, visibility)
    SELECT n.uuid, 'tenant-escape.pdf', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-0000000000bb', 'storage', 'organization'
    FROM storage.namespaces n WHERE n.code = ${probe};
    RAISE EXCEPTION 'cross-tenant object placement accepted';
  EXCEPTION WHEN raise_exception THEN
    NULL;
  END;
END $$;

-- clean publication succeeds, later reclassification withdraws it atomically,
-- and only then can a quarantine case be opened (D1 + D2 positive path)
INSERT INTO storage.object_versions (object_uuid, version_seq, physical_bucket, physical_key, size_bytes, sha256, mime, scan_state)
SELECT o.uuid, 3, 'primebrick-private', 'ns/x/obj/y/v/3/' || repeat('c', 64), 123, repeat('c', 64), 'application/pdf', 'clean'
FROM storage.objects o JOIN storage.namespaces n ON n.uuid = o.namespace_uuid WHERE n.code = ${probe};
INSERT INTO storage.public_assets (object_uuid, object_version_uuid, asset_key, public_path, sha256, published_by)
SELECT o.uuid, v.uuid, 'email/reclassified', 'assets/reclassified', repeat('c', 64), '00000000-0000-0000-0000-000000000001'
FROM storage.objects o
JOIN storage.object_versions v ON v.object_uuid = o.uuid
JOIN storage.namespaces n ON n.uuid = o.namespace_uuid
WHERE n.code = ${probe} AND v.scan_state = 'clean';
UPDATE storage.object_versions v
SET scan_state = 'infected', scanned_at = now()
FROM storage.objects o, storage.namespaces n
WHERE v.object_uuid = o.uuid AND o.namespace_uuid = n.uuid AND n.code = ${probe} AND v.scan_state = 'clean';
DO $$
DECLARE asset_status text;
BEGIN
  SELECT status INTO asset_status FROM storage.public_assets WHERE public_path = 'assets/reclassified';
  IF asset_status <> 'withdrawn' THEN
    RAISE EXCEPTION 'reclassified asset was not withdrawn, status=%', asset_status;
  END IF;
END $$;
INSERT INTO storage.quarantine_cases (object_uuid, object_version_uuid, status, reason, retention_until)
SELECT o.uuid, v.uuid, 'open', 'probe', now() + interval '90 days'
FROM storage.objects o
JOIN storage.object_versions v ON v.object_uuid = o.uuid
JOIN storage.namespaces n ON n.uuid = o.namespace_uuid
WHERE n.code = ${probe} AND v.scan_state = 'infected';

-- no bytea columns in the design: object bytes are never PostgreSQL data
DO $$
DECLARE offending text;
BEGIN
  SELECT table_name || '.' || column_name INTO offending
  FROM information_schema.columns
  WHERE table_schema = 'storage' AND data_type = 'bytea'
  LIMIT 1;
  IF offending IS NOT NULL THEN
    RAISE EXCEPTION 'bytea column present: %', offending;
  END IF;
END $$;

ROLLBACK;
`;
  const result = psql(tx);
  assert.equal(result.status, 0, `live PostgreSQL schema proof failed:\nSTDOUT:\n${result.stdout}\nSTDERR:\n${result.stderr}`);
});
