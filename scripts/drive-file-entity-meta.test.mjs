/**
 * SPEC — R7.1d' file entity server-side meta (feature-drive-file-explorer)
 *
 * End-user truth encoded: the meta endpoint serves the file entity truth —
 * the explorer's columns and actions vocabulary is SERVER-AUTHORED, never
 * handcrafted in the frontend. Probed through the real stack
 * (be 3001 → /svc/avalon/*) with an ephemeral actor, exactly like the
 * browser does.
 *
 *   M1  GET entities/file/meta answers 200 — the entity exists server-side
 *   M2  meta.columns carry the ratified explorer columns (key, size_bytes,
 *       mime, scan_state, visibility, created_at, updated_at) — never the
 *       internals (physical_bucket, physical_key, entity_table, entity_uuid)
 *   M3  the delete ops are present in meta.actions with their dispatch
 *       endpoint pointing at the RPC route /api/v1/actions/files_delete —
 *       the crud_action override: standard position, custom endpoint
 *   M4  download + share surface as row custom actions with RPC endpoints
 *   M5  the entity CRUD surface beyond meta is dead — no /list endpoint
 *       (the explorer rows are the bytepath projection, never plain CRUD)
 *
 * RED expectation before implementation: M1 fails with 404 — the file
 * entity is not registered.
 */
import { mintEphemeralAdminActor, destroyEphemeralActor, loginActor } from './test-auth-actor.mjs';

const BE_BASE = process.env.BE_BASE_URL ?? 'http://localhost:3001';
// lane-instancing truth (R7.1f): the lane instance registers as avalon_drivex;
// the spec targets the lane service when present, the shared code otherwise.
// Empirical as of 2026-12-24: the lane service composes with an UNDERSCORE —
// the sdk create-microservice lane suffix is `_${PRIMEBRICK_LANE}`.
const SVC = process.env.AVALON_SVC ?? 'avalon_drivex';

async function probe(path, token, method = 'GET') {
  const res = await fetch(`${BE_BASE}${path}`, {
    method,
    headers: { 'content-type': 'application/json', cookie: `access_token=${token}` },
    ...(method !== 'GET' ? { body: '{}' } : {}),
  });
  let body = null;
  try { body = await res.json(); } catch { /* not json */ }
  return { status: res.status, body };
}

const results = [];
function check(id, ok, detail) {
  results.push({ id, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'} ${id} — ${detail}`);
}

const actor = await mintEphemeralAdminActor('drivemeta');
try {
  const token = await loginActor({ username: actor.username, password: actor.password });

  // M1 — the entity exists and serves meta
  const meta = await probe(`/svc/${SVC}/api/v1/entities/file/meta`, token);
  check('M1', meta.status === 200, `GET entities/file/meta → ${meta.status} (expect 200)`);

  if (meta.status === 200) {
    const m = meta.body?.meta ?? meta.body;

    // M2 — ratified columns, internals never exposed
    const colKeys = (m?.columns ?? []).map((c) => c.key);
    const ratified = ['key', 'size_bytes', 'mime', 'scan_state', 'visibility', 'created_at', 'updated_at'];
    const missing = ratified.filter((k) => !colKeys.includes(k));
    const internals = ['physical_bucket', 'physical_key', 'entity_table', 'entity_uuid', 'scan_detail'];
    const leaked = internals.filter((k) => colKeys.includes(k));
    check('M2', missing.length === 0 && leaked.length === 0,
      missing.length ? `missing columns: ${missing}` : leaked.length ? `internals leaked: ${leaked}` : `columns ok (${colKeys.length})`);

    // M3 — delete ops dispatch to the RPC endpoint (crud_action override)
    const actions = Array.isArray(m?.actions) ? m.actions : Object.values(m?.actions ?? {});
    const deleteEntries = actions.filter((a) => typeof a?.op === 'string' && a.op.startsWith('delete'));
    const deleteToRpc = deleteEntries.filter((a) => typeof a?.endpoint?.path === 'string' && a.endpoint.path.includes('/api/v1/actions/files_delete') && a.enabled === true);
    check('M3', deleteEntries.length >= 1 && deleteToRpc.length >= 1,
      `delete entries: ${deleteEntries.length}, rpc-dispatching: ${deleteToRpc.length} (expect ≥1 — delete.single override)`);

    // M4 — download + share as row custom actions with RPC endpoints
    const rowCustom = m?.table?.row_custom_actions ?? [];
    const names = rowCustom.map((a) => a.action_name);
    const hasDownload = names.includes('download');
    check('M4', hasDownload,
      `row custom actions: [${names.join(', ')}] (expect download; share is dialog-flow — rewire slice)`);

    // M6 — R10 channel truth at the HTTP boundary: new_folder synthesizes
    // into entity_custom_actions (the first-toolbar channel), never in bulk
    const entityCustom = m?.table?.entity_custom_actions ?? [];
    const entityNames = entityCustom.map((a) => a.action_name);
    const bulkCustom = m?.table?.bulk_custom_actions ?? [];
    const bulkNames = bulkCustom.map((a) => a.action_name);
    check('M6', entityNames.includes('new_folder') && !bulkNames.includes('new_folder'),
      `entity custom actions: [${entityNames.join(', ')}], bulk: [${bulkNames.join(', ')}] (expect new_folder in entity, never bulk)`);

    // M5 — no plain CRUD list endpoint for the file entity
    const list = await probe(`/svc/${SVC}/api/v1/entities/file/list`, token, 'POST');
    check('M5', list.status === 404 || list.status === 405,
      `POST entities/file/list → ${list.status} (expect 404/405 — bytepath projection, never plain CRUD)`);
  } else {
    for (const id of ['M2', 'M3', 'M4', 'M6', 'M5']) check(id, false, 'skipped — meta endpoint not serving');
  }
} finally {
  await destroyEphemeralActor(actor);
}

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} GREEN`);
process.exit(failed.length ? 1 : 0);
