/**
 * object-storage-s-assets — S-ASSETS spec: the public-asset plane exists and
 * the transactional email assets live on it, end-user truths:
 *
 *   T1 — SENTINEL: the herald quarantine mail chain seeds intact — the rework
 *        must never break the notification lane that consumes the plane.
 *   T2 — PUBLISH FLOW: bytes uploaded through the real ticketed bytepath can
 *        be published as an immutable public asset — public_assets row frozen
 *        with object_version_uuid pinned, asset_key, sha256, status active.
 *   T3 — IMMUTABILITY: re-publishing the same asset_key is rejected — a
 *        published asset never mutates; a new asset is a new key.
 *   T4 — ANONYMOUS SERVING: GET of the serving URL with ZERO auth headers
 *        returns 200, byte-exact body, the object's content-type, long-cache
 *        Cache-Control — the mail client contract (anon, repeated fetch).
 *   T5 — NO LISTING/ENUMERATION: serving without key or with unknown key is
 *        4xx and never a listing.
 *   T6 — WITHDRAWAL: withdrawing the asset stops the serving — the admin
 *        kill-switch works, history is preserved (row survives).
 *   T7 — TEMPLATE TRUTH: herald-owned templates carry ZERO hardcoded
 *        primebrick.dev asset URLs and reference {{assets_base_url}} instead.
 *        (The config row existence is T8's truth — derivation is lazy by
 *        design: no row materializes until the first render needs it.)
 *   T8 — AUTO+OVERRIDE SEMANTICS: deleting the config row → next render
 *        lazily derives it from avalon's registered endpoint and rewrites the
 *        row (auto-definition, visible to the admin); a manually-set value
 *        wins over derivation (admin override) — verified through rendered
 *        output.
 *
 * RED at writing (2026-12-19 late): T2/T3/T4/T5/T6 fail — publish machinery
 * and anonymous serving never implemented (publishImmutableAsset zero hits,
 * ticket-model only). T7 fails — templates hardcode https://primebrick.dev
 * (stopgap since user_locked v4). T8 fails — no derivation/override mechanism
 * and no render preview surface. T1 must be GREEN at RED capture (sentinel).
 *
 * Harness notes: unique RUN_ID keys — soft-deleted rows occupy unique keys.
 * Probe assets are soft-deleted in after(); config mutations are restored.
 * psql fixtures use ON_ERROR_STOP=1.
 */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  mintEphemeralAdminActor,
  destroyEphemeralActor,
  loginActor,
} from './test-auth-actor.mjs';

const BE = process.env.BE_BASE_URL ?? 'http://localhost:3001';
const AVALON = process.env.AVALON_BASE_URL ?? 'http://localhost:3009';
const RUN_ID = Date.now().toString(36);
const ADMIN = `e2e_sassets_${RUN_ID}`;
const NS_CODE = `sassets${RUN_ID}`;
const ASSET_KEY = `email/spec-probe-${RUN_ID}.png`;
// 1x1 transparent PNG — the smallest valid png
const PNG_BYTES = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
  'base64',
);

let actor = null;
let authHeaders = null;
let namespaceUuid = null;
let objectUuid = null;
let objectVersionUuid = null;
let publishedAssetUuid = null;
let servingUrl = null;
let priorAssetsBaseUrl = undefined;

function psql(sql) {
  const r = spawnSync('docker', ['exec', '-i', 'primebrick-postgres-18', 'psql', '-v', 'ON_ERROR_STOP=1', '-U', 'primebrick', '-d', 'primebrick', '-qAt'], {
    input: sql, encoding: 'utf8', timeout: 15000,
  });
  if (r.status !== 0) throw new Error(`psql failed: ${r.stderr}`);
  return (r.stdout ?? '').trim();
}

async function api(method, path, body, headers = {}) {
  const res = await fetch(`${BE}${path}`, {
    method,
    headers: { 'content-type': 'application/json', ...authHeaders, ...headers },
    body: body === undefined ? undefined : typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body),
    signal: AbortSignal.timeout(15000),
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* binary/html */ }
  return { status: res.status, json, text };
}

async function waitFor(cond, timeoutMs, label) {
  const start = Date.now();
  for (;;) {
    const v = await cond();
    if (v) return v;
    if (Date.now() - start > timeoutMs) throw new Error(`timeout waiting: ${label}`);
    await new Promise((r) => setTimeout(r, 800));
  }
}

async function uploadBytes(key, bytes) {
  const mint = await api('POST', '/svc/avalon/api/v1/actions/create_presigned_upload_url', {
    namespace_uuid: namespaceUuid, key, mime: 'image/png', size_bytes: bytes.length,
  });
  assert.ok(mint.status === 200 || mint.status === 201, `ticket mint failed ${mint.status}: ${mint.text.slice(0, 200)}`);
  const ticket = mint.json?.ticket ?? mint.json?.data?.ticket;
  assert.ok(ticket, `ticket missing: ${mint.text.slice(0, 200)}`);
  const put = await fetch(`${BE}/svc/avalon/api/v1/actions/upload_object?ticket=${encodeURIComponent(ticket)}`, {
    method: 'PUT',
    headers: { 'content-type': 'application/octet-stream', ...authHeaders },
    body: bytes,
    signal: AbortSignal.timeout(15000),
  });
  assert.ok(put.status === 200 || put.status === 201, `upload failed ${put.status}`);
  return put;
}

before(async () => {
  actor = await mintEphemeralAdminActor(ADMIN);
  const token = await loginActor({ username: actor.username, password: actor.password });
  assert.ok(token, 'admin token must mint');
  authHeaders = { authorization: `Bearer ${token}` };
  const ns = await api('POST', '/svc/avalon/api/v1/entities/namespace', {
    entity: { code: NS_CODE, display_name: `spec probe ${RUN_ID}`, visibility: 'private', description: 's-assets spec probe' },
  });
  assert.ok(ns.status === 200 || ns.status === 201, `namespace create failed ${ns.status}: ${ns.text.slice(0, 200)}`);
  namespaceUuid = psql(`SELECT uuid FROM avalon.namespaces WHERE code='${NS_CODE}' AND deleted_at IS NULL ORDER BY created_at DESC LIMIT 1`);
  assert.ok(namespaceUuid, 'namespace uuid readback must resolve');

  await uploadBytes(`spec-probe-${RUN_ID}.png`, PNG_BYTES);
  const row = await waitFor(() => {
    const out = psql(`SELECT o.uuid || '|' || ov.uuid || '|' || ov.scan_state
      FROM avalon.objects o JOIN avalon.object_versions ov ON ov.object_uuid = o.uuid
      WHERE o.namespace_uuid = '${namespaceUuid}' AND o.deleted_at IS NULL
      ORDER BY ov.version DESC LIMIT 1`);
    return out && out.split('|')[2] === 'clean' ? out : null;
  }, 60000, 'scan clean on probe object');
  [objectUuid, objectVersionUuid] = row.split('|');

  const prior = psql(`SELECT value::text FROM herald.config_entries WHERE key = 'assets_base_url' AND deleted_at IS NULL`);
  priorAssetsBaseUrl = prior === '' ? undefined : prior;
});

after(async () => {
  try {
    if (publishedAssetUuid) {
      psql(`UPDATE avalon.public_assets SET deleted_at = clock_timestamp() WHERE uuid = '${publishedAssetUuid}'`);
    }
    if (namespaceUuid) {
      psql(`UPDATE avalon.objects SET deleted_at = clock_timestamp() WHERE namespace_uuid = '${namespaceUuid}'`);
      psql(`UPDATE avalon.namespaces SET deleted_at = clock_timestamp() WHERE uuid = '${namespaceUuid}'`);
    }
    if (priorAssetsBaseUrl !== undefined) {
      psql(`INSERT INTO herald.config_entries (key, value, type, reserved, created_at, updated_at)
        VALUES ('assets_base_url', '${priorAssetsBaseUrl}', 'string', false, clock_timestamp(), clock_timestamp())
        ON CONFLICT (key) WHERE deleted_at IS NULL DO UPDATE SET value = EXCLUDED.value, updated_at = clock_timestamp()`);
    } else {
      psql(`DELETE FROM herald.config_entries WHERE key = 'assets_base_url'`);
    }
  } finally {
    if (actor) await destroyEphemeralActor(actor);
  }
});

test('T1 sentinel — herald quarantine template seed intact', async () => {
  const probe = psql(`SELECT count(*) FROM herald.email_templates WHERE code = 'storage_file_quarantined' AND deleted_at IS NULL`);
  assert.ok(Number(probe) >= 7, `template seed missing: ${probe}`);
});

test('T2 publish — bytes become a frozen immutable public asset', async () => {
  const pub = await api('POST', '/svc/avalon/api/v1/actions/publish_immutable_asset', {
    object_uuid: objectUuid, asset_key: ASSET_KEY,
  });
  assert.ok(pub.status === 200 || pub.status === 201,
    `publish action missing or failed: ${pub.status} ${pub.text.slice(0, 200)}`);
  const row = psql(`SELECT uuid || '|' || object_version_uuid || '|' || status || '|' || length(sha256)::text
    FROM avalon.public_assets WHERE asset_key = '${ASSET_KEY}' AND deleted_at IS NULL`);
  assert.ok(row, 'public_assets row missing after publish');
  const [uuid, frozenVersion, status, hashLen] = row.split('|');
  assert.equal(frozenVersion, objectVersionUuid, 'published asset must pin the exact object version');
  assert.equal(status, 'active');
  assert.equal(hashLen, '64', 'sha256 must be a full hex digest');
  publishedAssetUuid = uuid;
  servingUrl = pub.json?.serving_url ?? pub.json?.data?.serving_url;
  assert.ok(servingUrl, 'publish must return the serving URL — the consumer never composes it by hand');
});

test('T3 immutability — re-publishing the same asset_key is rejected', async () => {
  const again = await api('POST', '/svc/avalon/api/v1/actions/publish_immutable_asset', {
    object_uuid: objectUuid, asset_key: ASSET_KEY,
  });
  assert.ok(again.status >= 400 && again.status < 500,
    `re-publish must be rejected, got ${again.status}`);
});

test('T4 anonymous serving — zero auth, byte-exact, long cache', async () => {
  assert.ok(servingUrl, 'serving URL from T2 required');
  const res = await fetch(servingUrl, { signal: AbortSignal.timeout(10000) });
  assert.equal(res.status, 200, `anonymous fetch must be 200, got ${res.status}`);
  const body = Buffer.from(await res.arrayBuffer());
  assert.ok(body.equals(PNG_BYTES), 'served bytes must be byte-exact');
  const ct = res.headers.get('content-type') ?? '';
  assert.ok(ct.includes('image/png'), `content-type must be image/png, got ${ct}`);
  const cc = res.headers.get('cache-control') ?? '';
  const m = cc.match(/max-age=(\d+)/);
  assert.ok(m && Number(m[1]) >= 86400, `cache must be long-lived (>= 1 day), got: ${cc}`);
});

test('T5 no listing — unknown or absent key never enumerates', async () => {
  assert.ok(servingUrl, 'serving URL from T2 required');
  const base = servingUrl.split('?')[0];
  const noKey = await fetch(base, { signal: AbortSignal.timeout(10000) });
  assert.ok(noKey.status >= 400 && noKey.status < 500, `missing key must be 4xx, got ${noKey.status}`);
  const unknown = await fetch(`${base}?key=email/never-published-${RUN_ID}.png`, { signal: AbortSignal.timeout(10000) });
  assert.equal(unknown.status, 404, `unknown key must be 404, got ${unknown.status}`);
  const txt = await unknown.text();
  assert.ok(!txt.includes('"items"') && !txt.includes('"data":['), 'response must never look like a listing');
});

test('T6 withdrawal — withdrawn asset stops serving, history preserved', async () => {
  assert.ok(publishedAssetUuid, 'published asset from T2 required');
  const wd = await api('POST', '/svc/avalon/api/v1/actions/withdraw_public_asset', {
    asset_uuid: publishedAssetUuid,
  });
  assert.ok(wd.status === 200 || wd.status === 204, `withdraw failed: ${wd.status} ${wd.text.slice(0, 150)}`);
  const res = await fetch(servingUrl, { signal: AbortSignal.timeout(10000) });
  assert.ok(res.status === 404 || res.status === 410, `withdrawn asset must not serve, got ${res.status}`);
  const row = psql(`SELECT status FROM avalon.public_assets WHERE uuid = '${publishedAssetUuid}'`);
  assert.equal(row, 'withdrawn', 'the row must survive with status withdrawn — history, never erasure');
});

test('T7 templates — zero hardcoded primebrick.dev, variable present', () => {
  const hardcoded = psql(`SELECT count(*) FROM herald.email_templates
    WHERE deleted_at IS NULL AND content_mjml ILIKE '%primebrick.dev%'`);
  assert.equal(hardcoded, '0', `${hardcoded} template rows still hardcode the marketing-site stopgap URL`);
  // shared composition fragments are the same perimeter — the prova del 9
  // caught logo-mail.png hiding in std_header after the template rows were
  // already clean: the gate covers BOTH tables or it covers nothing.
  const hardcodedSections = psql(`SELECT count(*) FROM herald.email_template_sections
    WHERE deleted_at IS NULL AND mjml_source ILIKE '%primebrick.dev%'`);
  assert.equal(hardcodedSections, '0', `${hardcodedSections} shared section rows still hardcode the stopgap URL`);
  const variabled = psql(`SELECT count(*) FROM herald.email_templates
    WHERE deleted_at IS NULL AND content_mjml ILIKE '%assets_base_url%'`);
  assert.ok(Number(variabled) >= 14, `quarantine templates must reference the assets_base_url variable — found ${variabled}`);
});

test('T8 derivation and override — auto-definition visible, admin correction wins', async () => {
  const override = `http://override-probe-${RUN_ID}.invalid/assets`;
  psql(`INSERT INTO herald.config_entries (key, value, type, reserved, created_at, updated_at)
    VALUES ('assets_base_url', '${override}', 'string', false, clock_timestamp(), clock_timestamp())
    ON CONFLICT (key) WHERE deleted_at IS NULL DO UPDATE SET value = EXCLUDED.value, updated_at = clock_timestamp()`);
  const probe = await api('POST', '/svc/herald/api/v1/actions/render_template_preview', {
    template_code: 'storage_file_quarantined', language_iso: 'en-US',
    variables: { object_key: 'probe.pdf', namespace_code: 'probe', sha256: '0'.repeat(64), scanner_name: 'probe' },
  });
  assert.ok(probe.status === 200, `render probe surface missing: ${probe.status} ${probe.text.slice(0, 150)}`);
  const html = probe.json?.html ?? probe.json?.data?.html ?? '';
  assert.ok(html.includes(override), `override must appear in rendered output — admin correction wins. head: ${html.slice(0, 120)}`);

  psql(`DELETE FROM herald.config_entries WHERE key = 'assets_base_url'`);
  const probe2 = await api('POST', '/svc/herald/api/v1/actions/render_template_preview', {
    template_code: 'storage_file_quarantined', language_iso: 'en-US',
    variables: { object_key: 'probe.pdf', namespace_code: 'probe', sha256: '0'.repeat(64), scanner_name: 'probe' },
  });
  assert.ok(probe2.status === 200);
  const rewritten = psql(`SELECT value::text FROM herald.config_entries WHERE key = 'assets_base_url' AND deleted_at IS NULL`);
  assert.ok(rewritten, 'auto-definition must rewrite the row — the admin must SEE what the system decided');
  assert.ok(!rewritten.includes('override-probe'), 'derived value must not resurrect the deleted override');
  assert.ok(rewritten.includes('3009') || rewritten.includes('avalon'), `derived value must come from avalon endpoint, got ${rewritten}`);
});
