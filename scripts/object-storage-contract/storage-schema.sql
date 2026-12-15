-- Primebrick Storage metadata schema — T3 design artifact.
-- PostgreSQL stores metadata/ACL/ownership/retention/relations only; object bytes never enter this schema.

CREATE SCHEMA IF NOT EXISTS storage;

CREATE TABLE IF NOT EXISTS storage.namespaces (
  uuid uuid PRIMARY KEY DEFAULT uuidv7(),
  code varchar(80) NOT NULL,
  display_name varchar(255) NOT NULL,
  description text,
  org_uuid uuid,
  owning_module varchar(80),
  visibility varchar(32) NOT NULL DEFAULT 'private' CHECK (visibility IN ('private','organization','shared')),
  default_retention_days bigint CHECK (default_retention_days IS NULL OR default_retention_days > 0),
  lifecycle_policy jsonb NOT NULL DEFAULT '{}'::jsonb,
  status varchar(32) NOT NULL DEFAULT 'active' CHECK (status IN ('active','disabled')),
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  created_by text NOT NULL DEFAULT 'system',
  updated_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  updated_by text NOT NULL DEFAULT 'system',
  version integer NOT NULL DEFAULT 1,
  deleted_at timestamptz,
  deleted_by text,
  CHECK (code ~ '^[a-z][a-z0-9-]{1,79}$')
);
CREATE UNIQUE INDEX IF NOT EXISTS namespaces_code_uq ON storage.namespaces (code) WHERE deleted_at IS NULL;

CREATE TABLE IF NOT EXISTS storage.objects (
  uuid uuid PRIMARY KEY DEFAULT uuidv7(),
  namespace_uuid uuid NOT NULL REFERENCES storage.namespaces(uuid),
  key text NOT NULL,
  owner_user_uuid uuid,
  org_uuid uuid,
  owning_module varchar(80),
  visibility varchar(32) NOT NULL DEFAULT 'private' CHECK (visibility IN ('private','organization','shared')),
  current_version_uuid uuid,
  retention_until timestamptz,
  retention_mode varchar(32) CHECK (retention_mode IN ('governance','compliance')),
  legal_hold boolean NOT NULL DEFAULT false,
  entity_table varchar(120),
  entity_uuid uuid,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  created_by text NOT NULL DEFAULT 'system',
  updated_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  updated_by text NOT NULL DEFAULT 'system',
  version integer NOT NULL DEFAULT 1,
  deleted_at timestamptz,
  deleted_by text,
  CHECK (length(key) BETWEEN 1 AND 1024),
  CHECK (key NOT LIKE '/%' AND key NOT LIKE '%/' AND key NOT LIKE '%../%' AND key <> '..'),
  CHECK ((retention_until IS NULL) = (retention_mode IS NULL))
);
CREATE UNIQUE INDEX IF NOT EXISTS objects_namespace_live_key_uq ON storage.objects (namespace_uuid, key) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS objects_owner_idx ON storage.objects (org_uuid, owner_user_uuid);
CREATE INDEX IF NOT EXISTS objects_entity_ref_idx ON storage.objects (entity_table, entity_uuid) WHERE entity_table IS NOT NULL;

CREATE TABLE IF NOT EXISTS storage.object_versions (
  uuid uuid PRIMARY KEY DEFAULT uuidv7(),
  object_uuid uuid NOT NULL REFERENCES storage.objects(uuid),
  version_seq bigint NOT NULL CHECK (version_seq > 0),
  physical_bucket varchar(120) NOT NULL,
  physical_key text NOT NULL,
  size_bytes bigint NOT NULL CHECK (size_bytes >= 0),
  sha256 char(64) NOT NULL,
  mime varchar(255) NOT NULL,
  scan_state varchar(16) NOT NULL DEFAULT 'pending' CHECK (scan_state IN ('pending','clean','infected','error')),
  scan_detail jsonb NOT NULL DEFAULT '{}'::jsonb,
  scan_engine varchar(80),
  scan_signature_version varchar(120),
  scanned_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  created_by text NOT NULL DEFAULT 'system',
  updated_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  updated_by text NOT NULL DEFAULT 'system',
  version integer NOT NULL DEFAULT 1,
  deleted_at timestamptz,
  deleted_by text,
  CHECK (sha256 ~ '^[0-9a-f]{64}$'),
  CHECK (length(physical_key) BETWEEN 1 AND 2048)
);
CREATE UNIQUE INDEX IF NOT EXISTS object_versions_object_seq_uq ON storage.object_versions (object_uuid, version_seq);
CREATE UNIQUE INDEX IF NOT EXISTS object_versions_physical_uq ON storage.object_versions (physical_bucket, physical_key);
CREATE INDEX IF NOT EXISTS object_versions_scan_idx ON storage.object_versions (scan_state, created_at);

ALTER TABLE storage.objects
  ADD CONSTRAINT objects_current_version_fk
  FOREIGN KEY (current_version_uuid) REFERENCES storage.object_versions(uuid)
  DEFERRABLE INITIALLY DEFERRED;

CREATE TABLE IF NOT EXISTS storage.object_grants (
  uuid uuid PRIMARY KEY DEFAULT uuidv7(),
  object_uuid uuid NOT NULL REFERENCES storage.objects(uuid),
  grantee_type varchar(16) NOT NULL CHECK (grantee_type IN ('user','org','role','module')),
  grantee_id text NOT NULL,
  grantee_org_uuid uuid,
  rights text[] NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  created_by text NOT NULL DEFAULT 'system',
  updated_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  updated_by text NOT NULL DEFAULT 'system',
  version integer NOT NULL DEFAULT 1,
  deleted_at timestamptz,
  deleted_by text,
  CHECK (array_length(rights, 1) > 0),
  CHECK (rights <@ ARRAY['read','write','delete','share']::text[])
);
CREATE UNIQUE INDEX IF NOT EXISTS object_grants_live_uq ON storage.object_grants (object_uuid, grantee_type, grantee_id) WHERE deleted_at IS NULL;

CREATE TABLE IF NOT EXISTS storage.access_tickets (
  uuid uuid PRIMARY KEY DEFAULT uuidv7(),
  token_hash char(64) NOT NULL,
  operation varchar(16) NOT NULL CHECK (operation IN ('upload','download','scan_read')),
  namespace_uuid uuid REFERENCES storage.namespaces(uuid),
  object_uuid uuid REFERENCES storage.objects(uuid),
  object_version_uuid uuid REFERENCES storage.object_versions(uuid),
  upload_key text,
  max_uses integer NOT NULL CHECK (max_uses > 0),
  use_count integer NOT NULL DEFAULT 0 CHECK (use_count >= 0),
  expires_at timestamptz NOT NULL,
  consumed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  created_by text NOT NULL DEFAULT 'system',
  updated_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  updated_by text NOT NULL DEFAULT 'system',
  version integer NOT NULL DEFAULT 1,
  deleted_at timestamptz,
  deleted_by text,
  CHECK (token_hash ~ '^[0-9a-f]{64}$'),
  CHECK (use_count <= max_uses),
  CHECK ((operation = 'upload' AND namespace_uuid IS NOT NULL AND upload_key IS NOT NULL) OR (operation <> 'upload' AND object_version_uuid IS NOT NULL))
);
CREATE UNIQUE INDEX IF NOT EXISTS access_tickets_token_uq ON storage.access_tickets (token_hash);
CREATE INDEX IF NOT EXISTS access_tickets_expiry_idx ON storage.access_tickets (expires_at) WHERE consumed_at IS NULL;

CREATE TABLE IF NOT EXISTS storage.scan_events (
  uuid uuid PRIMARY KEY DEFAULT uuidv7(),
  object_version_uuid uuid NOT NULL REFERENCES storage.object_versions(uuid),
  layer varchar(32) NOT NULL CHECK (layer IN ('l1_hash_reputation','l2_structural_validation','l3_clamav')),
  result varchar(16) NOT NULL CHECK (result IN ('clean','infected','error','rejected')),
  engine varchar(80) NOT NULL,
  signature_version varchar(120),
  detail jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  created_by text NOT NULL DEFAULT 'system',
  updated_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  updated_by text NOT NULL DEFAULT 'system',
  version integer NOT NULL DEFAULT 1,
  deleted_at timestamptz,
  deleted_by text
);
CREATE INDEX IF NOT EXISTS scan_events_version_idx ON storage.scan_events (object_version_uuid, created_at DESC);

CREATE TABLE IF NOT EXISTS storage.quarantine_cases (
  uuid uuid PRIMARY KEY DEFAULT uuidv7(),
  object_uuid uuid NOT NULL REFERENCES storage.objects(uuid),
  object_version_uuid uuid NOT NULL REFERENCES storage.object_versions(uuid),
  status varchar(32) NOT NULL DEFAULT 'open' CHECK (status IN ('open','acknowledged','false_positive','confirmed_infected','purged','expired')),
  reason text NOT NULL,
  engine varchar(80),
  signature_version varchar(120),
  retention_until timestamptz NOT NULL,
  acknowledged_by uuid,
  acknowledged_at timestamptz,
  resolution_notes text,
  notification_requested_at timestamptz,
  notification_sent_at timestamptz,
  notification_error text,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  created_by text NOT NULL DEFAULT 'system',
  updated_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  updated_by text NOT NULL DEFAULT 'system',
  version integer NOT NULL DEFAULT 1,
  deleted_at timestamptz,
  deleted_by text
);
CREATE UNIQUE INDEX IF NOT EXISTS quarantine_cases_version_live_uq ON storage.quarantine_cases (object_version_uuid) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS quarantine_cases_status_idx ON storage.quarantine_cases (status, created_at DESC);

CREATE TABLE IF NOT EXISTS storage.public_assets (
  uuid uuid PRIMARY KEY DEFAULT uuidv7(),
  object_uuid uuid NOT NULL REFERENCES storage.objects(uuid),
  object_version_uuid uuid NOT NULL REFERENCES storage.object_versions(uuid),
  asset_key text NOT NULL,
  public_path text NOT NULL,
  sha256 char(64) NOT NULL,
  status varchar(32) NOT NULL DEFAULT 'active' CHECK (status IN ('active','withdrawn')),
  published_by uuid NOT NULL,
  published_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  withdrawn_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  created_by text NOT NULL DEFAULT 'system',
  updated_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  updated_by text NOT NULL DEFAULT 'system',
  version integer NOT NULL DEFAULT 1,
  deleted_at timestamptz,
  deleted_by text,
  CHECK (sha256 ~ '^[0-9a-f]{64}$'),
  CHECK (asset_key NOT LIKE '/%' AND asset_key NOT LIKE '%../%')
);
CREATE UNIQUE INDEX IF NOT EXISTS public_assets_path_live_uq ON storage.public_assets (public_path) WHERE deleted_at IS NULL;

-- Notification rules (P6 ratified 2026-12-14, binding): the configuration row
-- "when X happens -> notify Y on channel Z" — event type x channel x polymorphic
-- per-channel target. Never a hardcoded-email recipient list: the target shape is
-- per-channel (email -> the address itself, self-contained; push -> the registered
-- user, device set resolved by the push plane). slack/teams/whatsapp/sms plug in
-- when the integration planes exist — additive CHECK extension, no data migration.
CREATE TABLE IF NOT EXISTS storage.notification_rules (
  uuid uuid PRIMARY KEY DEFAULT uuidv7(),
  event_type varchar(40) NOT NULL,
  channel varchar(16) NOT NULL,
  target_email varchar(320),
  target_user_uuid uuid,
  org_uuid uuid,
  namespace_uuid uuid REFERENCES storage.namespaces(uuid),
  perimeter varchar(16) NOT NULL DEFAULT 'any',
  enabled boolean NOT NULL DEFAULT true,
  label varchar(255),
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  created_by text NOT NULL DEFAULT 'system',
  updated_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  updated_by text NOT NULL DEFAULT 'system',
  version integer NOT NULL DEFAULT 1,
  deleted_at timestamptz,
  deleted_by text,
  CHECK (event_type IN ('quarantine_created','scan_error','quarantine_purge_imminent','quarantine_purged','asset_auto_withdrawn','credential_expiring','credential_never_used','multipart_stalled','namespace_disabled','object_uploaded','object_downloaded','object_deleted','object_purged')),
  CHECK (channel IN ('email','push')),
  CHECK ((channel = 'email' AND target_email IS NOT NULL AND target_user_uuid IS NULL) OR (channel = 'push' AND target_user_uuid IS NOT NULL AND target_email IS NULL)),
  CHECK (target_email IS NULL OR target_email ~ '^[^\s@]+@[^\s@]+\.[^\s@]+$'),
  CHECK (perimeter IN ('any','public','private'))
);
CREATE INDEX IF NOT EXISTS notification_rules_match_idx ON storage.notification_rules (event_type, enabled) WHERE deleted_at IS NULL;

CREATE TABLE IF NOT EXISTS storage.s3_credentials (
  uuid uuid PRIMARY KEY DEFAULT uuidv7(),
  label varchar(255) NOT NULL,
  org_uuid uuid,
  namespace_uuid uuid REFERENCES storage.namespaces(uuid),
  access_key_id varchar(80) NOT NULL,
  permissions jsonb NOT NULL DEFAULT '[]'::jsonb,
  status varchar(32) NOT NULL DEFAULT 'active' CHECK (status IN ('active','suspended','revoked')),
  expires_at timestamptz,
  last_used_at timestamptz,
  status_reason varchar(200),
  anonymized_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  created_by text NOT NULL DEFAULT 'system',
  updated_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  updated_by text NOT NULL DEFAULT 'system',
  version integer NOT NULL DEFAULT 1,
  deleted_at timestamptz,
  deleted_by text,
  deleted_at_reason varchar(200),
  CHECK (access_key_id ~ '^[A-Z0-9]{16,80}$')
);

-- FLE ext table (dal field-write-path doctrine): the sealed ciphertext lives
-- here, never in the base row. Row-key binding entity_uuid; null = clear-value.
CREATE TABLE IF NOT EXISTS storage.s3_credentials_pii (
  entity_uuid uuid PRIMARY KEY REFERENCES storage.s3_credentials(uuid) ON DELETE CASCADE,
  secret_key_ciphertext text
);

CREATE UNIQUE INDEX IF NOT EXISTS s3_credentials_access_key_live_uq ON storage.s3_credentials (access_key_id) WHERE deleted_at IS NULL;

CREATE TABLE IF NOT EXISTS storage.multipart_uploads (
  uuid uuid PRIMARY KEY DEFAULT uuidv7(),
  namespace_uuid uuid NOT NULL REFERENCES storage.namespaces(uuid),
  key text NOT NULL,
  org_uuid uuid,
  upload_id varchar(120) NOT NULL,
  state varchar(16) NOT NULL DEFAULT 'initiated' CHECK (state IN ('initiated','completed','aborted','expired')),
  parts jsonb NOT NULL DEFAULT '[]'::jsonb,
  expires_at timestamptz NOT NULL,
  completed_object_uuid uuid REFERENCES storage.objects(uuid),
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  created_by text NOT NULL DEFAULT 'system',
  updated_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  updated_by text NOT NULL DEFAULT 'system',
  version integer NOT NULL DEFAULT 1,
  deleted_at timestamptz,
  deleted_by text,
  CHECK (length(key) BETWEEN 1 AND 1024),
  CHECK (key NOT LIKE '/%' AND key NOT LIKE '%/' AND key NOT LIKE '%../%' AND key <> '..')
);
CREATE UNIQUE INDEX IF NOT EXISTS multipart_uploads_upload_id_uq ON storage.multipart_uploads (upload_id);
CREATE INDEX IF NOT EXISTS multipart_uploads_state_idx ON storage.multipart_uploads (state, expires_at) WHERE state = 'initiated';

-- D1 structural publication gate: only an exact clean version may be published.
CREATE OR REPLACE FUNCTION storage.storage_public_assets_require_clean() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE
  version_state text;
BEGIN
  SELECT scan_state INTO version_state FROM storage.object_versions WHERE uuid = NEW.object_version_uuid;
  IF version_state IS NULL THEN
    RAISE EXCEPTION 'public asset references a missing object version';
  END IF;
  IF version_state <> 'clean' THEN
    RAISE EXCEPTION 'public immutable asset publication requires scan_state clean';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER storage_public_assets_require_clean
BEFORE INSERT OR UPDATE OF object_version_uuid ON storage.public_assets
FOR EACH ROW EXECUTE FUNCTION storage.storage_public_assets_require_clean();

-- D2 structural quarantine gate: a case exists only for an infected version.
CREATE OR REPLACE FUNCTION storage.storage_quarantine_cases_require_infected() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE
  version_state text;
BEGIN
  SELECT scan_state INTO version_state FROM storage.object_versions WHERE uuid = NEW.object_version_uuid;
  IF version_state IS NULL THEN
    RAISE EXCEPTION 'quarantine case references a missing object version';
  END IF;
  IF version_state <> 'infected' THEN
    RAISE EXCEPTION 'quarantine case requires scan_state infected';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER storage_quarantine_cases_require_infected
BEFORE INSERT OR UPDATE OF object_version_uuid ON storage.quarantine_cases
FOR EACH ROW EXECUTE FUNCTION storage.storage_quarantine_cases_require_infected();

-- Tenant placement is structural: an object inherits exactly the organization boundary
-- of its namespace. A platform namespace (NULL owner) accepts only platform/module rows.
CREATE OR REPLACE FUNCTION storage.objects_match_namespace_tenant() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE
  namespace_org uuid;
BEGIN
  SELECT org_uuid INTO namespace_org FROM storage.namespaces WHERE uuid = NEW.namespace_uuid;
  IF namespace_org IS DISTINCT FROM NEW.org_uuid THEN
    RAISE EXCEPTION 'object org_uuid must exactly match namespace org_uuid';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER objects_match_namespace_tenant
BEFORE INSERT OR UPDATE OF namespace_uuid, org_uuid ON storage.objects
FOR EACH ROW EXECUTE FUNCTION storage.objects_match_namespace_tenant();

-- Reclassification is fail-closed: if a previously clean version becomes infected or
-- otherwise non-clean, every live publication is withdrawn immediately at the same
-- transaction boundary. The public controller still re-checks scan_state at runtime.
CREATE OR REPLACE FUNCTION storage.object_versions_withdraw_assets_on_non_clean() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.scan_state IS DISTINCT FROM OLD.scan_state AND NEW.scan_state <> 'clean' THEN
    UPDATE storage.public_assets
    SET status = 'withdrawn', withdrawn_at = clock_timestamp()
    WHERE object_version_uuid = NEW.uuid AND status = 'active';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER object_versions_withdraw_assets_on_non_clean
AFTER UPDATE OF scan_state ON storage.object_versions
FOR EACH ROW EXECUTE FUNCTION storage.object_versions_withdraw_assets_on_non_clean();

-- Version byte identity is immutable; scan metadata and quarantine relocation may change,
-- never object/sha256/size/mime/physical-key identity.
CREATE OR REPLACE FUNCTION storage.object_versions_immutable_identity() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.object_uuid IS DISTINCT FROM OLD.object_uuid
     OR NEW.version_seq IS DISTINCT FROM OLD.version_seq
     OR NEW.physical_key IS DISTINCT FROM OLD.physical_key
     OR NEW.size_bytes IS DISTINCT FROM OLD.size_bytes
     OR NEW.sha256 IS DISTINCT FROM OLD.sha256
     OR NEW.mime IS DISTINCT FROM OLD.mime THEN
    RAISE EXCEPTION 'object version byte identity is immutable';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER object_versions_immutable_identity
BEFORE UPDATE ON storage.object_versions
FOR EACH ROW EXECUTE FUNCTION storage.object_versions_immutable_identity();

-- L1 hash-reputation store — feed-synced (S4.5) threat intelligence hashes.
-- Internal scan infrastructure: no admin CRUD, no nav surface, lookup-only.
CREATE TABLE IF NOT EXISTS storage.threat_intel_hashes (
  sha256 char(64) PRIMARY KEY,
  source text NOT NULL,
  imported_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  CHECK (sha256 ~ '^[0-9a-f]{64}$')
);
