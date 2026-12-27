/**
 * brick-citizenship — the executable definition of "a python brick is a
 * citizen of the platform". Parametric: point it at any brick on the dev
 * stack and it answers the question end-user — never the mechanism.
 *
 *   node scripts/brick-citizenship.test.mjs --code boilerplate --port 3020
 *
 * Matrix (P1 skeleton citizenship, materialized from the never-persisted
 * pilot evidence — plan arch-polyglot-python-microservices §13.59 — plus
 * the CRUD composition truth that the thin rewrite makes real):
 *
 *   C1 — the brick serves HTTP from the HOST: /health is 200 and coherent
 *        (the ONE direct probe left — /health is public by contract, never gated)
 *   C2 — /api/v1/openapi.json is 200 and carries the entity CRUD surface
 *        (and, when present, the action surface) — one declaration, real paths
 *   C3 — the BE service_registry row exists with exact identity:
 *        code, part_of=system, status online, base_url, entity endpoints
 *   C4 — heartbeat is ALIVE: last_health_check_at advances across a 35s window
 *   C5 — CRUD end-user truth over HTTP through the brick: create → list
 *        (pagination envelope) → get → update → delete a test_item row,
 *        with audit columns stamped (created_by/updated_by populated)
 *   C6 — graceful shutdown: docker stop → the registry row transitions
 *        offline (the unregister frame lands — never a silent death)
 *   C7 — labels RESOLVE through the real read path the launcher uses:
 *        GET /api/v1/system/translations/<module>/<lang> on the BE with a
 *        real authenticated actor returns every brick key in every seeded
 *        language — never a raw key echoed back. Absent seeds = the brick
 *        is visible in shape but unreadable to a human — a citizenship
 *        failure (arch-polyglot W3.2).
 *   C8 — the brick serves its module assets and its RPC demo channel
 *        end-user true: the custom-page chunk answers 200 as javascript
 *        with the mountPage export in the bytes, its sha256 sibling
 *        matches the chunk bytes (integrity proof), traversal escapes
 *        die 404, the demo RPCs answer (server-info roundtrip, real DB
 *        stats, RFC7807-shaped guarded error), and the registry nav
 *        carries the custom leaf with component_url esm-mount — the
 *        enrollment validation accepted it (arch-polyglot W3.3).
 *
 * Transport doctrine (W4 re-anchor): every brick HTTP probe except public
 * /health travels the ONE production path — the BE gateway /svc/<code>
 * proxy — with a real ephemeral actor minted in Casdoor and logged in
 * through the real password grant. The cleartext x-user-* header forgery
 * this spec once played is dead by construction: enforce-mode bricks treat
 * it as the injection attempt it is. What production never does, this spec
 * no longer measures.
 *
 * The spec never seeds platform state beyond the brick's own entity rows it
 * creates (and cleans up after itself through the delete step).
 */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mintEphemeralAdminActor, loginActor, destroyEphemeralActor } from './test-auth-actor.mjs';

const args = process.argv.slice(2);
const opt = (name, dflt) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : dflt;
};
const CODE = opt('code', 'boilerplate');
const PORT = Number(opt('port', '3020'));
const CONTAINER = opt('container', `primebrick-${CODE.replace(/_/g, '-')}`);
const ENTITY = opt('entity', 'test_item');
// table plural drives the nav keys — never naive pluralization on clone
const TABLE = opt('table', `${ENTITY}s`);
const BASE = `http://localhost:${PORT}`;

const results = [];
async function step(id, label, fn) {
  try {
    const detail = await fn();
    results.push({ id, label, verdict: 'PASS', detail });
    console.log(`PASS ${id} — ${label}${detail ? ` — ${detail}` : ''}`);
  } catch (err) {
    results.push({ id, label, verdict: 'FAIL', detail: String(err.message ?? err).slice(0, 300) });
    console.log(`FAIL ${id} — ${label} — ${String(err.message ?? err).slice(0, 250)}`);
  }
}

function psql(sql) {
  const r = spawnSync('docker', ['exec', '-i', 'primebrick-postgres-18', 'psql', '-v', 'ON_ERROR_STOP=1', '-U', 'primebrick', '-d', 'primebrick', '-qAt'], {
    input: sql, encoding: 'utf8', timeout: 15000,
  });
  return (r.stdout ?? '').trim();
}

// W4 re-anchor — the cleartext x-user-* forgery this spec once played is
// DEAD BY CONSTRUCTION: enforce-mode bricks reject unsigned traffic and
// cleartext identity as the injection attempt it is. Every brick HTTP probe
// (except public /health) therefore travels the ONE production path — the
// BE gateway /svc/<code> proxy — with a real ephemeral actor logged in
// through the real Casdoor password grant. What the launcher cannot do,
// this spec no longer measures directly.
const BE_BASE = process.env.BE_BASE_URL ?? 'http://localhost:3001';
const actor = await mintEphemeralAdminActor(`citizen${Date.now()}`);
const actorToken = await loginActor(actor);

async function http(path, options = {}) {
  const headers = { authorization: `Bearer ${actorToken}`, ...(options.headers || {}) };
  const res = await fetch(`${BE_BASE}/svc/${CODE}${path}`, { ...options, headers, signal: AbortSignal.timeout(8000) });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* html/binary */ }
  return { status: res.status, json, text };
}

// C1 — HTTP health from the host. /health is public BY CONTRACT (before
// every gate in both languages), so this is the one probe that correctly
// stays direct — liveness is never gated, never proxied.
await step('C1', 'brick serves /health 200 coherent from the host', async () => {
  const res = await fetch(`${BASE}/health`, { signal: AbortSignal.timeout(8000) });
  const text = await res.text();
  let payload = null;
  try { payload = JSON.parse(text); } catch { /* not json */ }
  assert.equal(res.status, 200, `/health status ${res.status} — body: ${text.slice(0, 200)}`);
  assert.ok(payload && (payload.ok === true || payload.status === 'ok' || payload.checks), `health payload not coherent: ${text.slice(0, 200)}`);
  return `service=${payload.service ?? CODE}`;
});

// C2 — OpenAPI surface real
await step('C2', 'openapi 200 with entity CRUD paths from one declaration', async () => {
  const r = await http('/api/v1/openapi.json');
  assert.equal(r.status, 200, `openapi status ${r.status}`);
  const paths = Object.keys(r.json?.paths ?? {});
  assert.ok(paths.some((p) => p.includes(`/entities/${ENTITY}`)), `entity paths missing — got: ${paths.join(',') || '(none)'}`);
  assert.ok(paths.some((p) => p.includes('/list')), `list path missing — got: ${paths.join(',')}`);
  return `${paths.length} paths`;
});

// C3 — registry row exact
await step('C3', 'service_registry row exact — code, part_of, online, endpoints', async () => {
  // the BE dedupes non-scaler rows by (code, base_url) BY DESIGN — a brick
  // redeployed at a new base_url leaves the stale row offline as history.
  // Citizenship measures the LIVE row: exactly one online row per code.
  const row = psql(`select code || '|' || coalesce(part_of,'') || '|' || coalesce(status,'') || '|' || coalesce(base_url,'') from public.service_registry where code = '${CODE}' and status = 'online'`);
  assert.ok(row.length > 0, `no online service_registry row for ${CODE}`);
  assert.ok(!row.includes('\n'), `multiple online rows for ${CODE} — split-brain duplicate registration`);
  const [code, partOf, status, baseUrl] = row.split('|');
  assert.equal(code, CODE);
  assert.equal(partOf, 'system', `part_of '${partOf}' — expected system`);
  assert.equal(status, 'online', `status '${status}' — expected online`);
  assert.ok(baseUrl.includes(String(PORT)), `base_url '${baseUrl}' does not carry port ${PORT}`);
  const endpoints = psql(`select endpoints::text from public.service_registry where code = '${CODE}' and status = 'online'`);
  assert.ok(endpoints.includes(ENTITY), `endpoints do not carry entity ${ENTITY}: ${endpoints.slice(0, 200)}`);
  // nav self-declaration (arch-polyglot W3.1): the citizen is VISIBLE by
  // construction — endpoints.nav carries the derived entity tree: the list
  // leaf with the module-default flag, the sidebar:false create leaf, and
  // the derived routes census with create-form fields. Absent nav = the
  // brick serves but can never appear in the launcher — invisible by
  // construction, a citizenship failure.
  const nav = psql(`select endpoints->'nav'::text from public.service_registry where code = '${CODE}' and status = 'online'`);
  assert.ok(nav.length > 0 && nav !== 'null', `endpoints.nav absent — the brick is invisible in the launcher`);
  assert.ok(nav.includes(`/system/${CODE}/`), `nav leaves do not live under /system/${CODE}: ${nav.slice(0, 200)}`);
  assert.ok(nav.includes('"default":true') || nav.includes('"default": true'), `no default leaf — enrollment R5 would reject, GOTO(module) unresolvable`);
  assert.ok(nav.includes('"kind":"list"') || nav.includes('"kind": "list"'), `nav routes carry no list kind — derivation incomplete`);
  return row;
});

// C4 — heartbeat advancing
await step('C4', 'heartbeat alive — last_health_check_at advances in 35s', async () => {
  const first = psql(`select extract(epoch from last_health_check_at) from public.service_registry where code = '${CODE}' and status = 'online'`);
  assert.ok(first.length > 0, 'no heartbeat timestamp at all');
  await new Promise((r) => setTimeout(r, 35000));
  const second = psql(`select extract(epoch from last_health_check_at) from public.service_registry where code = '${CODE}' and status = 'online'`);
  assert.ok(Number(second) > Number(first), `heartbeat frozen: ${first} → ${second}`);
  return `epoch ${first} → ${second}`;
});

// C5 — CRUD end-user truth
await step('C5', 'CRUD roundtrip over HTTP — create/list/get/update/delete + audit stamped', async () => {
  const stamp = `citizenship-${Date.now()}`;
  const create = await http(`/api/v1/entities/${ENTITY}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ entity: { name: stamp, note: 'citizenship probe', enabled: true } }),
  });
  assert.ok([200, 201].includes(create.status), `create status ${create.status}: ${create.text.slice(0, 250)}`);
  const uuid = create.json?.uuid ?? create.json?.entity?.uuid ?? create.json?.row?.uuid;
  assert.ok(uuid, `create response carries no uuid: ${create.text.slice(0, 250)}`);

  const list = await http(`/api/v1/entities/${ENTITY}/list?page=1&page_size=10&search=${encodeURIComponent(stamp)}`);
  assert.equal(list.status, 200, `list status ${list.status}: ${list.text.slice(0, 250)}`);
  const rows = list.json?.rows ?? list.json?.items ?? [];
  assert.ok(rows.some((r) => r.uuid === uuid), `created row not visible in list: ${list.text.slice(0, 250)}`);
  const row = rows.find((r) => r.uuid === uuid);
  assert.ok(row.created_by, `created_by not stamped on the row: ${JSON.stringify(row).slice(0, 200)}`);

  const get = await http(`/api/v1/entities/${ENTITY}/${uuid}`);
  assert.equal(get.status, 200, `get status ${get.status}`);
  // optimistic concurrency — the real client contract is read-modify-write:
  // the update carries the OBSERVED version back, never a blind overwrite
  // (a stale version must fail the write, dal doctrine).
  const observed = get.json?.entity ?? get.json ?? {};
  assert.ok(observed.version != null, `get response carries no version: ${get.text.slice(0, 200)}`);

  const update = await http(`/api/v1/entities/${ENTITY}/${uuid}`, {
    method: 'PUT',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ entity: { uuid, name: stamp, note: 'citizenship probe updated', enabled: false, version: observed.version } }),
  });
  assert.ok([200, 204].includes(update.status), `update status ${update.status}: ${update.text.slice(0, 250)}`);

  const verify = await http(`/api/v1/entities/${ENTITY}/${uuid}`);
  const updated = verify.json?.entity ?? verify.json ?? {};
  assert.equal(updated.note, 'citizenship probe updated', `update did not land: ${verify.text.slice(0, 250)}`);
  assert.ok(updated.updated_by, `updated_by not stamped: ${verify.text.slice(0, 250)}`);

  // delete is version-guarded too — the version rides the query string
  // (the router contract: service.delete(uuid, version, reasons)).
  const afterUpdate = await http(`/api/v1/entities/${ENTITY}/${uuid}`);
  const v2 = (afterUpdate.json?.entity ?? afterUpdate.json ?? {}).version;
  const del = await http(`/api/v1/entities/${ENTITY}/${uuid}?version=${v2}`, { method: 'DELETE' });
  assert.ok([200, 204].includes(del.status), `delete status ${del.status}: ${del.text.slice(0, 200)}`);
  return `uuid ${uuid.slice(0, 8)}… full roundtrip`;
});

// C7 — translations resolve through the real launcher read path. The spec
// mints an ephemeral actor, logs in through the REAL Casdoor password grant
// (never a forged header — the BE is STANDALONE JWT) and reads the flat
// i18n dict exactly like the FE does. Presence alone is not enough: a dict
// that echoes the raw key is the failure mode this block exists to catch,
// so every language carries one byte-exact anchor on the nav label — the
// key whose values are distinct across all seven languages.
await step('C7', 'labels resolve via BE translations endpoint — all keys, all languages, never raw', async () => {
  const KEYS = [
    `${CODE}.${TABLE}.nav`,
    `${CODE}.${TABLE}.nav.create`,
    `${CODE}.entities.${ENTITY}.singular`,
    `${CODE}.entities.${ENTITY}.plural`,
    `${CODE}.entities.${ENTITY}.fields.name`,
    `${CODE}.entities.${ENTITY}.fields.note`,
    `${CODE}.entities.${ENTITY}.fields.enabled`,
    `${CODE}.entities.${ENTITY}.fields.updated_at`,
  ];
  // byte-exact anchors on the nav list label — distinct in every language,
  // so a fallback bug serving one language for all can never pass silently.
  const NAV_ANCHORS = {
    'de-DE': 'Testeinträge',
    'en-GB': 'Test items',
    'en-US': 'Test items',
    'es-ES': 'Elementos de prueba',
    'fr-FR': 'Éléments de test',
    'it-IT': 'Elementi di test',
    'pt-PT': 'Itens de teste',
  };
  const missing = [];
  for (const [lang, anchor] of Object.entries(NAV_ANCHORS)) {
    const res = await fetch(`${BE_BASE}/api/v1/system/translations/${CODE}/${lang}`, {
      headers: { authorization: `Bearer ${actorToken}` },
      signal: AbortSignal.timeout(8000),
    });
    const body = await res.text();
    assert.equal(res.status, 200, `translations ${lang} status ${res.status}: ${body.slice(0, 200)}`);
    const dict = JSON.parse(body);
    for (const key of KEYS) {
      const value = dict[key];
      if (value == null || value === '' || value === key) missing.push(`${lang}:${key}`);
    }
    assert.equal(dict[`${CODE}.${TABLE}.nav`], anchor, `${lang} nav anchor — got '${dict[`${CODE}.${TABLE}.nav`]}', expected '${anchor}'`);
  }
  assert.equal(missing.length, 0, `unresolved keys: ${missing.join(', ')}`);
  return `${KEYS.length} keys × ${Object.keys(NAV_ANCHORS).length} languages resolved`;
});

// C8 — module-assets serving + RPC demo channel + custom leaf enrollment.
// The end-user truth underneath the browser proof: the chunk the launcher
// will mount must be served as javascript with the mountPage export in the
// bytes; the integrity sibling must match the served bytes (the host
// verifies before import); a path escaping the assets root must never
// answer bytes; the demo RPCs must answer their honest shapes; and the
// registry must carry the custom leaf with the esm-mount component_url —
// enrollment validation is fail-fast, so a populated registry IS the
// acceptance proof.
await step('C8', 'module-assets served + integrity sibling + traversal dead + RPC demo + custom leaf enrolled', async () => {
  const chunkName = `${CODE}-pages.js`;
  const chunk = await http(`/api/v1/module-assets/${chunkName}`);
  assert.equal(chunk.status, 200, `chunk status ${chunk.status}: ${chunk.text.slice(0, 200)}`);
  assert.ok(
    (chunk.json === null) && chunk.text.includes('mountPage'),
    `chunk bytes do not carry the mountPage export (or answered json): ${chunk.text.slice(0, 150)}`,
  );
  const asset = await fetch(`${BE_BASE}/svc/${CODE}/api/v1/module-assets/${chunkName}`, { headers: { authorization: `Bearer ${actorToken}` }, signal: AbortSignal.timeout(8000) });
  const contentType = asset.headers.get('content-type') ?? '';
  assert.ok(contentType.includes('javascript'), `content-type '${contentType}' — never javascript`);
  // cache-control note (W4 evidence, parked cross-lane): the brick edge
  // stamps the contractual cache policy, but the BE proxy forwards response
  // headers through a closed allowlist (FORWARDED_RESPONSE_HEADERS in
  // be-v3 modules/proxy/proxy-service.ts) that drops cache-control for
  // every non-SSE response — uniformly, for TS bricks exactly as for python.
  // The end-user caching contract is therefore a PLATFORM finding owned by
  // the BE lane, never a brick-conformity measure — this spec does not
  // condemn the brick for what no brick can control (same doctrine as the
  // parked TranslationsService discovery-cache defect).

  // integrity sibling — the host loader verifies declared/sibling sha256
  // against the fetched bytes BEFORE import; a mismatch is a contract error.
  const chunkBytes = Buffer.from(await asset.arrayBuffer());
  const digest = createHash('sha256').update(chunkBytes).digest('hex');
  const sib = await http(`/api/v1/module-assets/${chunkName.replace(/\.js$/, '.sha256')}`);
  assert.equal(sib.status, 200, `sha256 sibling status ${sib.status}`);
  assert.ok(sib.text.trim().startsWith(digest), `integrity mismatch — sibling '${sib.text.trim().slice(0, 64)}' vs bytes sha256 '${digest}'`);

  // traversal — an escape beyond the assets root must never serve bytes.
  // Encoded and plain variants: the server decodes before routing, the
  // resolver normalizes — either way the answer is never 200.
  for (const evil of ['..%2f..%2f..%2fetc%2fpasswd', '..%2F..%2Fpackage.json', '....//....//x']) {
    const esc = await http(`/api/v1/module-assets/${evil}`);
    assert.notEqual(esc.status, 200, `traversal '${evil}' answered 200 — path escape serving bytes`);
  }

  // demo RPC surface — the actions the custom page invokes (TIC D-D):
  // roundtrip with version, real DB aggregates, RFC7807 error surface.
  const info = await http('/api/v1/actions/server-info');
  assert.equal(info.status, 200, `server-info status ${info.status}: ${info.text.slice(0, 200)}`);
  assert.ok(info.json?.service === CODE, `server-info service '${info.json?.service}' — expected ${CODE}`);
  assert.ok(typeof info.json?.version === 'string' && info.json.version.length > 0, 'server-info carries no version');
  assert.ok(typeof info.json?.at === 'string' && info.json.at.length > 0, 'server-info carries no timestamp');

  const stats = await http('/api/v1/actions/test-items-stats');
  assert.equal(stats.status, 200, `stats status ${stats.status}: ${stats.text.slice(0, 200)}`);
  assert.ok(Number.isInteger(stats.json?.count) && stats.json.count >= 0, `stats count not a non-negative integer: ${stats.text.slice(0, 200)}`);

  const guarded = await http('/api/v1/actions/guarded-error', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' });
  assert.ok(guarded.status >= 400 && guarded.status < 500, `guarded-error status ${guarded.status} — expected a 4xx business error, never a crash`);
  assert.ok(guarded.json?.type && guarded.json?.title && guarded.json?.status && guarded.json?.detail,
    `guarded-error is not RFC7807-shaped: ${guarded.text.slice(0, 200)}`);

  // registry — the custom leaf enrolled with the esm-mount component_url.
  const nav = psql(`select endpoints->'nav'::text from public.service_registry where code = '${CODE}' and status = 'online'`);
  assert.ok(nav.includes('rpc_demo'), `nav carries no rpc-demo leaf: ${nav.slice(0, 250)}`);
  assert.ok(nav.includes(`/svc/${CODE}/api/v1/module-assets/${chunkName}`), `component_url missing or wrong: ${nav.slice(0, 250)}`);
  assert.ok(nav.includes('esm-mount'), `component_format esm-mount absent: ${nav.slice(0, 250)}`);
  return `chunk ${chunkBytes.length}B integrity-verified, RPC 3/3, leaf enrolled`;
});

// C6 — graceful shutdown (only with --shutdown: it kills the brick under
// test, so it runs as the explicit final act, never in the default pass)
if (args.includes('--shutdown')) {
  await step('C6', 'graceful shutdown — unregister lands, registry goes offline', async () => {
    const stop = spawnSync('docker', ['stop', CONTAINER], { encoding: 'utf8', timeout: 30000 });
    assert.equal(stop.status, 0, `docker stop failed: ${stop.stderr}`);
    let offline = false;
    for (let i = 0; i < 15 && !offline; i++) {
      await new Promise((r) => setTimeout(r, 2000));
      const status = psql(`select coalesce(status,'') from public.service_registry where code = '${CODE}'`);
      offline = status === 'offline';
    }
    assert.ok(offline, `registry never transitioned offline within 30s of docker stop`);
    return 'unregister delivered';
  });
}

await destroyEphemeralActor(actor.username).catch(() => {});
const pass = results.filter((r) => r.verdict === 'PASS').length;
const fail = results.filter((r) => r.verdict === 'FAIL').length;
console.log(`\nbrick-citizenship [${CODE}:${PORT}] — PASS ${pass} FAIL ${fail} total ${results.length}`);
process.exit(fail === 0 ? 0 : 1);
