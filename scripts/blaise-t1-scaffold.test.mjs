/**
 * blaise-t1-scaffold — the executable definition of "the Blaise brick exists
 * as a citizen of the platform". End-user truth only, never the mechanism:
 * every brick probe travels the ONE production path (gateway /svc/blaise)
 * with a real ephemeral actor minted in Casdoor — never forged headers.
 *
 *   node scripts/blaise-t1-scaffold.test.mjs
 *
 * Matrix (T1 governed task — plan arch-compliance-center-document-generation):
 *
 *   A1 — the docker container primebrick-blaise-dev exists and runs
 *        (dev-stack managed, converged fleet shape)
 *   A2 — dev-stack.mjs carries the blaise entry in its SERVICES flow
 *        (static fast-fail — the provisioning path exists in code)
 *   B1 — /api/v1/openapi.json 200 through the gateway, carrying the three
 *        domain entities from one declaration
 *   B2 — service_registry row exact: code blaise, part_of system, online,
 *        base_url :3010, endpoints carry all three entities, nav visible
 *        under /system/blaise with a default list leaf (launcher-visible
 *        by construction, host-rendered archetype)
 *   C1 — CRUD roundtrip end-user on document_template THROUGH THE GATEWAY:
 *        create (template-shaped fields) → list search → get → update with
 *        optimistic version → audit columns stamped → delete
 *   C2 — @AuditTrail doctrine proof: the create+update writes of C1 left
 *        rows in document_templates_audit carrying the row uuid
 *   C3 — generation_request and generation_log answer /meta 200 through
 *        the gateway — the three entities are all citizens, not decoration
 *
 * The spec never seeds platform state beyond the entity rows it creates
 * (and cleans up after itself through the delete step).
 */
import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { mintEphemeralAdminActor, loginActor, destroyEphemeralActor } from './test-auth-actor.mjs';

const CODE = 'blaise';
const PORT = 3010;
const CONTAINER = 'primebrick-blaise-dev';
const ENTITIES = ['document_template', 'generation_request', 'generation_log'];
const BE_BASE = process.env.BE_BASE_URL ?? 'http://localhost:3001';

const results = [];
async function step(id, label, fn) {
  try {
    const detail = await fn();
    results.push({ id, verdict: 'PASS' });
    console.log(`PASS ${id} — ${label}${detail ? ` — ${detail}` : ''}`);
  } catch (err) {
    results.push({ id, verdict: 'FAIL' });
    console.log(`FAIL ${id} — ${label} — ${String(err.message ?? err).slice(0, 250)}`);
  }
}

function psql(sql) {
  return execSync(
    `docker exec -i primebrick-postgres-18 psql -U primebrick -d primebrick -qAt -c "${sql.replace(/"/g, '\\"')}"`,
    { encoding: 'utf8' },
  ).trim();
}

// A-block — substrate truth (no actor needed)
await step('A1', 'container primebrick-blaise-dev exists and runs', async () => {
  const status = execSync(`docker inspect -f "{{.State.Status}}" ${CONTAINER}`, { encoding: 'utf8' }).trim();
  assert.equal(status, 'running', `container status '${status}'`);
  return status;
});

await step('A2', 'dev-stack.mjs carries the blaise entry', async () => {
  const src = readFileSync(new URL('./dev-stack.mjs', import.meta.url), 'utf8');
  assert.ok(/name:\s*'blaise'/.test(src), 'no blaise entry in SERVICES');
  assert.ok(/primebrick-blaise-dev/.test(src), 'no blaise container name in dev-stack');
  return 'entry present';
});

// Actor for the HTTP truth — real minted identity, real password grant
const actor = await mintEphemeralAdminActor(`blaiset1${Date.now()}`);
const actorToken = await loginActor(actor);

async function http(path, options = {}) {
  const headers = { authorization: `Bearer ${actorToken}`, ...(options.headers || {}) };
  const res = await fetch(`${BE_BASE}/svc/${CODE}${path}`, { ...options, headers, signal: AbortSignal.timeout(8000) });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* html/binary */ }
  return { status: res.status, json, text };
}

await step('B1', 'openapi 200 through gateway with the three domain entities', async () => {
  const r = await http('/api/v1/openapi.json');
  assert.equal(r.status, 200, `openapi status ${r.status}: ${r.text.slice(0, 150)}`);
  const paths = Object.keys(r.json?.paths ?? {});
  for (const e of ENTITIES) {
    assert.ok(paths.some((p) => p.includes(`/entities/${e}`)), `entity ${e} paths missing — got: ${paths.join(',') || '(none)'}`);
  }
  return `${paths.length} paths`;
});

await step('B2', 'service_registry row exact — online, part_of system, nav visible', async () => {
  const row = psql(`select code || '|' || coalesce(part_of,'') || '|' || coalesce(status,'') || '|' || coalesce(base_url,'') from public.service_registry where code = '${CODE}' and status = 'online'`);
  assert.ok(row.length > 0, `no online service_registry row for ${CODE}`);
  assert.ok(!row.includes('\n'), `multiple online rows for ${CODE} — split-brain duplicate`);
  const [code, partOf, , baseUrl] = row.split('|');
  assert.equal(code, CODE);
  assert.equal(partOf, 'system', `part_of '${partOf}' — expected system`);
  assert.ok(baseUrl.includes(String(PORT)), `base_url '${baseUrl}' does not carry port ${PORT}`);
  const endpoints = psql(`select endpoints::text from public.service_registry where code = '${CODE}' and status = 'online'`);
  for (const e of ENTITIES) {
    assert.ok(endpoints.includes(e), `endpoints do not carry entity ${e}`);
  }
  const nav = psql(`select endpoints->'nav'::text from public.service_registry where code = '${CODE}' and status = 'online'`);
  assert.ok(nav.length > 0 && nav !== 'null', 'endpoints.nav absent — the brick is invisible in the launcher');
  assert.ok(nav.includes(`/system/${CODE}/`), `nav leaves not under /system/${CODE}: ${nav.slice(0, 150)}`);
  return row;
});

let createdUuid = null;
await step('C1', 'CRUD roundtrip document_template through gateway — audit stamped', async () => {
  const stamp = `t1-probe-${Date.now()}`;
  const create = await http('/api/v1/entities/document_template', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      entity: {
        code: stamp,
        language_iso: 'it-IT',
        name: 'T1 citizenship probe',
        description: 'probe row — deleted by the spec itself',
        variables: { customer_name: 'string', total: 'number' },
        enabled: true,
      },
    }),
  });
  assert.ok([200, 201].includes(create.status), `create status ${create.status}: ${create.text.slice(0, 250)}`);
  const uuid = create.json?.uuid ?? create.json?.entity?.uuid ?? create.json?.row?.uuid;
  assert.ok(uuid, `create response carries no uuid: ${create.text.slice(0, 250)}`);
  createdUuid = uuid;

  const list = await http(`/api/v1/entities/document_template/list?page=1&page_size=10&search=${encodeURIComponent(stamp)}`);
  assert.equal(list.status, 200, `list status ${list.status}: ${list.text.slice(0, 200)}`);
  const rows = list.json?.rows ?? list.json?.items ?? [];
  assert.ok(rows.some((r) => r.uuid === uuid), 'created row not visible in list');
  const row = rows.find((r) => r.uuid === uuid);
  assert.ok(row.created_by, `created_by not stamped: ${JSON.stringify(row).slice(0, 200)}`);

  const get = await http(`/api/v1/entities/document_template/${uuid}`);
  assert.equal(get.status, 200, `get status ${get.status}`);
  const observed = get.json?.entity ?? get.json ?? {};
  assert.ok(observed.version != null, 'get response carries no version');

  const update = await http(`/api/v1/entities/document_template/${uuid}`, {
    method: 'PUT',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      entity: { uuid, code: stamp, language_iso: 'it-IT', name: 'T1 probe updated', description: 'updated', variables: { customer_name: 'string' }, enabled: false, version: observed.version },
    }),
  });
  assert.ok([200, 204].includes(update.status), `update status ${update.status}: ${update.text.slice(0, 250)}`);

  const verify = await http(`/api/v1/entities/document_template/${uuid}`);
  const updated = verify.json?.entity ?? verify.json ?? {};
  assert.equal(updated.name, 'T1 probe updated', `update did not land: ${verify.text.slice(0, 200)}`);
  assert.ok(updated.updated_by, 'updated_by not stamped');

  const v2 = updated.version;
  const del = await http(`/api/v1/entities/document_template/${uuid}?version=${v2}`, { method: 'DELETE' });
  assert.ok([200, 204].includes(del.status), `delete status ${del.status}: ${del.text.slice(0, 200)}`);
  return `uuid ${uuid.slice(0, 8)}… full roundtrip`;
});

await step('C2', '@AuditTrail doctrine — document_templates_audit carries the writes', async () => {
  assert.ok(createdUuid, 'no uuid from C1 — cannot verify audit');
  const count = psql(`select count(*) from blaise.document_templates_audit where entity_uuid = '${createdUuid}'`);
  assert.ok(Number(count) >= 2, `audit rows ${count} — expected >= 2 (create+update)`);
  return `${count} audit rows`;
});

await step('C3', 'generation_request + generation_log meta answer 200 through gateway', async () => {
  for (const e of ['generation_request', 'generation_log']) {
    const r = await http(`/api/v1/entities/${e}/meta`);
    assert.equal(r.status, 200, `meta ${e} status ${r.status}: ${r.text.slice(0, 150)}`);
    assert.ok(r.json?.columns?.length > 0 || r.json?.meta?.columns?.length > 0, `meta ${e} carries no columns`);
  }
  return 'both metas coherent';
});

await destroyEphemeralActor(actor).catch(() => {});
const failed = results.filter((r) => r.verdict === 'FAIL');
console.log(`\n${results.length - failed.length}/${results.length} PASS`);
process.exit(failed.length ? 1 : 0);
