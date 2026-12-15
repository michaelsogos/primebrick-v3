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
  assert.match(credBlock, /permissions\s+jsonb/, 'missing permissions jsonb column — the M2M family precedent api_keys carries permissions[] jsonb on the credential row itself (plan :656, ratified P5 round 3: same machine-identity family); credential permissions must be attached to the row, never implicit');
  // FLE physical doctrine (dal field-write-path.ts:5-14, ratified): secured
  // columns NEVER live in the base table — the ext table <table>_pii carries
  // the sealed ciphertext. CRM live precedent: crm.customers_pii.
  assert.ok(!/secret_key_ciphertext/.test(credBlock), 's3_credentials base table must NOT carry secret_key_ciphertext — FLE secured columns live only in the ext table (enforcement-by-construction, never in the base row)');
  assert.ok(schemaSql.includes('CREATE TABLE IF NOT EXISTS storage.s3_credentials_pii'), 'missing storage.s3_credentials_pii ext table — the sealed ciphertext physical home per FLE doctrine');
  const piiBlock = schemaSql.slice(schemaSql.indexOf('CREATE TABLE IF NOT EXISTS storage.s3_credentials_pii'));
  assert.match(piiBlock.slice(0, piiBlock.indexOf(';')), /entity_uuid\s+uuid/, 'ext table key must be entity_uuid — the row-key binding');
  assert.match(piiBlock.slice(0, piiBlock.indexOf(';')), /secret_key_ciphertext\s+text/, 'ext table must carry secret_key_ciphertext text — the sealed payload column');
  assert.match(credBlock, /anonymized_at\s+timestamptz/, 'missing anonymized_at — FLE doctrine auto-derives the system write-once column for every @FieldSecured entity; migrations must materialize it');
  const mpTableSql = schemaSql.slice(schemaSql.indexOf('CREATE TABLE IF NOT EXISTS storage.multipart_uploads'));
  const mpBlock = mpTableSql.slice(0, mpTableSql.indexOf(';'));
  assert.ok(!mpBlock.includes('owner_user_uuid'), 'multipart_uploads owner_user_uuid dropped — created_by polymorphic actor covers user and credential uploads (P5 round 3)');

  // ── P6 notification rules contract (ratified 2026-12-14, binding — artifacts alignment 2026-12-15) ──
  // A notification rule is the configuration row "when X happens → notify Y on channel Z":
  // event type × channel × polymorphic per-channel target — NEVER a hardcoded-email recipient list.
  const notif = contract.notification_rules;
  assert.ok(notif, 'missing notification_rules contract section (P6 alignment)');
  assert.equal(notif.target_model, 'polymorphic_per_channel_never_hardcoded_email');
  assert.deepEqual(notif.channels_v1.slice().sort(), ['email', 'push'].sort(), 'v1 channels: email + push on registered users + free email addresses (orticello-first P6 round 3)');
  assert.equal(notif.channel_extension, 'additive_patch_when_integration_planes_land_no_data_migration', 'slack/teams/whatsapp/sms plug in later without redesign and without data migration');
  for (const ev of ['quarantine_created', 'scan_error', 'quarantine_purge_imminent', 'quarantine_purged', 'asset_auto_withdrawn', 'credential_expiring', 'credential_never_used', 'multipart_stalled', 'namespace_disabled', 'object_uploaded', 'object_downloaded', 'object_deleted', 'object_purged']) {
    assert.ok(notif.event_vocabulary.includes(ev), `event vocabulary missing ${ev} (P6 catalog + operation dimension)`);
  }
  assert.equal(notif.tenant_scope, 'platform_global_plus_per_org_override', 'Q4=C ratified: platform-global defaults + per-org additions/overrides');
  assert.equal(notif.digest_batching, 'system_level_burst_aggregation', 'burst aggregated, zero spam — system behavior, not per-rule config (P6 round 1)');
  assert.equal(notif.public_perimeter_definition, 'published_asset_perimeter_only_internet_anonymous_surface', 'public storage = the published-asset perimeter — the only internet-anonymous surface in the architecture (plan :213/:217/:681)');
  const seedUpload = notif.seeded_defaults.find((d) => d.event_type === 'object_uploaded');
  const seedDownload = notif.seeded_defaults.find((d) => d.event_type === 'object_downloaded');
  assert.ok(seedUpload?.perimeter === 'public' && seedUpload?.enabled === true, 'seeded default: upload on public perimeter ACTIVE, opt-out (P6 binding)');
  assert.ok(seedDownload?.perimeter === 'public' && seedDownload?.enabled === true, 'seeded default: download on public perimeter ACTIVE, opt-out (P6 binding)');
  assert.ok(!notif.seeded_defaults.some((d) => d.perimeter === 'private'), 'no seeded defaults on the private perimeter — privacy by default (P6 compliance asymmetry)');

  // notification_rules table shape — schema transcription of the same contract
  const notifTableSql = schemaSql.slice(schemaSql.indexOf('CREATE TABLE IF NOT EXISTS storage.notification_rules'));
  const notifBlock = notifTableSql.slice(0, notifTableSql.indexOf(';'));
  assert.match(notifBlock, /event_type/, 'notification_rules.event_type required');
  assert.match(notifBlock, /channel/, 'notification_rules.channel required');
  assert.match(notifBlock, /target_email/, 'polymorphic target: email address column (email channel — self-contained target)');
  assert.match(notifBlock, /target_user_uuid/, 'polymorphic target: registered user column (push channel) — never hardcoded email-only (P6)');
  assert.match(notifBlock, /org_uuid uuid/, 'tenant scope column required (NULL = platform-global rule)');
  assert.match(notifBlock, /namespace_uuid uuid/, 'namespace narrowing column required (optional per-disk scoping)');
  assert.match(notifBlock, /perimeter/, 'perimeter column required — public = published-asset perimeter classification at event time');
  assert.match(notifBlock, /enabled boolean/, 'enabled flag required — opt-out mechanism (chi vuole se lo spegne)');
  assert.match(notifBlock, /'push'/, 'channel vocabulary must include push');
  assert.match(notifBlock, /'object_uploaded'/, 'operation trigger events in vocabulary');
  assert.match(notifBlock, /'quarantine_created'/, 'infected/quarantine base trigger in vocabulary (D2 reminder)');
  assert.doesNotMatch(schemaSql, /alert_recipients/i, 'alert_recipients table superseded by notification_rules (P6) — no residue in schema');

  assert.equal(contract.acl_model.tenant_key, 'org_uuid', 'tenant key must be org_uuid (uuid reference to organizations.uuid), never the idp string');
  assert.equal(contract.acl_model.org_is_tenant, true, 'org is the future tenant boundary — user ratification 2026-12-13');

  const entityNames = contract.entities.map((e) => e.name);
  for (const required of ['namespace', 'object', 'object_version', 'object_grant', 'access_ticket', 'scan_event', 'quarantine_case', 'public_asset', 'notification_rule', 's3_credential', 'multipart_upload']) {
    assert.ok(entityNames.includes(required), `missing entity ${required}`);
  }
  assert.ok(!entityNames.includes('alert_recipient'), 'alert_recipient superseded by notification_rule (P6 ratification 2026-12-14) — no residue');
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
  assert.ok(rbac.access_leaves.includes('access.system.storage.notification_rules'), 'notification_rules nav leaf required (P6 alignment)');
  assert.ok(!rbac.access_leaves.some((l) => l.includes('alert_recipient')), 'alert_recipients leaf superseded by notification_rules (P6)');
  assert.ok(rbac.entities.some((e) => e.entity === 'notification_rule'), 'notification_rule canonical 14-permission set required');
  assert.ok(!rbac.entities.some((e) => e.entity === 'alert_recipient'), 'alert_recipient permission set superseded — never reintroduced');

  assert.equal(alerts.fe_surface.kind, 'module_admin_pages');
  assert.equal(alerts.fe_surface.uses_host_entity_archetypes, true);
  assert.ok(alerts.fe_surface.pages.some((p) => p.entity === 'notification_rule'), 'notification_rules admin page required in FE surface');
  assert.ok(!alerts.fe_surface.pages.some((p) => p.entity === 'alert_recipient'), 'alert_recipients page superseded (P6)');
  assert.equal(alerts.notification_resolution?.source_entity, 'notification_rule', 'recipient resolution = notification rules evaluation, never a hardcoded recipient list');
  assert.equal(alerts.notification_resolution?.channel_senders?.email, 'emailsender.send', 'email channel rides the existing emailsender service');
  assert.ok(alerts.notification_resolution?.channel_senders?.push, 'push channel sender declared — treated as existing per P6 ratification');
  assert.equal(alerts.notification_resolution?.templates_owner, 'emailsender', 'templates NEVER here — rendering/templates/transport are emailsender domain (P6 binding)');
  assert.equal(alerts.notification_resolution?.quarantine_alert?.event_type, 'quarantine_created');
  assert.equal(alerts.notification_resolution?.quarantine_alert?.email_template_code, 'storage_quarantine_alert');
  assert.equal(alerts.notification_resolution?.quarantine_alert?.idempotent_per_case, true);
  assert.equal(alerts.workflow.states.includes('false_positive'), true);
  assert.equal(alerts.workflow.infected_download_allowed, false);
  assert.ok(alerts.workflow.retention_config_key, 'missing quarantine retention config key');

  assert.match(schemaSql, /CREATE SCHEMA IF NOT EXISTS storage/i);
  assert.doesNotMatch(schemaSql, /\bbytea\b/i, 'PostgreSQL must never store object bytes');
  assert.match(schemaSql, /org_uuid uuid/i, 'schema must carry org_uuid uuid columns (tenant doctrine)');
  assert.doesNotMatch(schemaSql, /org_idp/i, 'schema must never use the idp string as tenant key');
  for (const table of ['namespaces', 'objects', 'object_versions', 'object_grants', 'access_tickets', 'scan_events', 'quarantine_cases', 'public_assets', 'notification_rules', 's3_credentials', 'multipart_uploads']) {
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

-- notification rules: polymorphic per-channel target — happy paths (P6)
INSERT INTO storage.notification_rules (event_type, channel, target_email, perimeter)
VALUES ('object_uploaded', 'email', 'ops@example.com', 'public');
INSERT INTO storage.notification_rules (event_type, channel, target_user_uuid, org_uuid, namespace_uuid, perimeter)
SELECT 'quarantine_created', 'push', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-0000000000aa', n.uuid, 'any'
FROM storage.namespaces n WHERE n.code = ${probe};

-- wrong target shape for the channel is structurally rejected (never hardcoded email-only)
DO $$
BEGIN
  BEGIN
    INSERT INTO storage.notification_rules (event_type, channel, target_user_uuid)
    VALUES ('object_downloaded', 'email', '00000000-0000-0000-0000-000000000001');
    RAISE EXCEPTION 'email channel accepted a user-uuid target';
  EXCEPTION WHEN check_violation THEN
    NULL;
  END;
END $$;

-- push channel without a user target is structurally rejected
DO $$
BEGIN
  BEGIN
    INSERT INTO storage.notification_rules (event_type, channel, target_email)
    VALUES ('scan_error', 'push', 'ops@example.com');
    RAISE EXCEPTION 'push channel accepted an email target';
  EXCEPTION WHEN check_violation THEN
    NULL;
  END;
END $$;

-- closed event vocabulary enforced
DO $$
BEGIN
  BEGIN
    INSERT INTO storage.notification_rules (event_type, channel, target_email)
    VALUES ('something_made_up', 'email', 'ops@example.com');
    RAISE EXCEPTION 'unknown event_type accepted';
  EXCEPTION WHEN check_violation THEN
    NULL;
  END;
END $$;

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
