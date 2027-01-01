// spec-s1-file-entity-readpath — SLICE S end-user truths, measured on the REAL
// stack: edge UAT (localhost:3001) → instance-pin to avalon-drivex (the lane
// brick serving the lane code) → dev postgres. Ephemeral actors, real uploads
// through the multipart RPC path (init → PUT part → complete), never DB writes.
//
// The 10 truths are transcribed verbatim from the plan §27 SPEC RED.
// RED at authoring: the canonical endpoint does not exist (meta-only entity).
// the custody probe target: lane container (legacy primebrick-avalon-dev is dead
// in the migrated fleet — same repair as spec-q6/proof harnesses)
process.env.VAULT_PROBE_CONTAINER ??= 'avalon-drivex';
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mintEphemeralAdminActor, destroyEphemeralActor, grantFieldsecurity, revokeFieldsecurityGrants, loginActor } from './test-auth-actor.mjs';

const BE = process.env.BE_URL ?? 'http://localhost:3001';
const RUN = Date.now().toString(36).slice(-5);

function psql(sql) {
  const r = spawnSync('docker', ['exec', '-i', 'postgres', 'psql', '-v', 'ON_ERROR_STOP=1', '-U', 'primebrick', '-d', 'primebrick', '-qAt'], {
    input: sql, encoding: 'utf8', timeout: 15000,
  });
  if (r.status !== 0) throw new Error(`psql: ${r.stderr?.slice(0, 200)}`);
  return (r.stdout ?? '').trim();
}

// the lane instance pin — resolved live, never hardcoded (registry moves)
const PIN = psql("SELECT instance_id FROM public.service_registry WHERE code='avalon' AND base_url LIKE '%drivex%' AND status='online' AND deleted_at IS NULL ORDER BY updated_at DESC LIMIT 1");
if (!PIN) throw new Error('lane avalon instance not in registry — is avalon-drivex up?');

let actorA, actorB, tokenA, tokenB;

function authH(token) {
  return { authorization: `Bearer ${token}`, 'x-pb-instance-pin': PIN, 'content-type': 'application/json' };
}

async function rpc(token, action, body) {
  const res = await fetch(`${BE}/svc/avalon/api/v1/actions/${action}`, {
    method: 'POST', headers: authH(token), body: JSON.stringify(body), signal: AbortSignal.timeout(20000),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${action} → ${res.status}: ${text.slice(0, 200)}`);
  return JSON.parse(text);
}

async function uploadReal(token, prefix, name, bytes, mime = 'text/plain') {
  const init = await rpc(token, 'files_upload_init', { prefix, name, mime, size_bytes: bytes.length });
  const put = await fetch(new URL(`${BE}${init.part_upload_url}&part=1`), {
    method: 'PUT',
    headers: { authorization: `Bearer ${token}`, 'x-pb-instance-pin': PIN, 'content-type': mime },
    body: bytes, signal: AbortSignal.timeout(30000),
  });
  if (!put.ok) throw new Error(`PUT part ${name} → ${put.status}: ${(await put.text()).slice(0, 150)}`);
  const { etag } = JSON.parse(await put.text());
  await rpc(token, 'files_upload_complete', { upload_id: init.upload_id, parts: [{ part_number: 1, etag }] });
}

async function listFiles(token, params = {}) {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) qs.set(k, String(v));
  const res = await fetch(`${BE}/svc/avalon/api/v1/entities/file/list?${qs}`, {
    headers: authH(token), signal: AbortSignal.timeout(15000),
  });
  const text = await res.text();
  let json = null; try { json = JSON.parse(text); } catch {}
  return { status: res.status, json, text };
}

function filterParams(idx, field, op, value) {
  return {
    [`filters[${idx}][field]`]: field,
    [`filters[${idx}][op]`]: op,
    [`filters[${idx}][value]`]: value,
  };
}

const FILES = {
  alpha: `s1-alpha-${RUN}.txt`,
  beta: `s1-beta-${RUN}.txt`,
  gamma: `s1-gamma-${RUN}.bin`,
  delta: `s1-delta-${RUN}.txt`,
  epsilon: `s1-epsilon-${RUN}.txt`,
  zeta: `s1-zeta-${RUN}.txt`,
};
const FOLDER = `s1folder-${RUN}`;
const sized = (n) => Buffer.alloc(n, 'x');

before(async () => {
  actorA = await mintEphemeralAdminActor(`s1a${RUN}`);
  actorB = await mintEphemeralAdminActor(`s1b${RUN}`);
  await grantFieldsecurity(actorA.username, ['access.avalon.*']);
  await grantFieldsecurity(actorB.username, ['access.avalon.*']);
  tokenA = await loginActor(actorA);
  tokenB = await loginActor(actorB);
  await uploadReal(tokenA, '', FILES.alpha, sized(1200));
  await uploadReal(tokenA, '', FILES.alpha, sized(1500)); // second version
  await uploadReal(tokenA, '', FILES.beta, sized(800));
  await uploadReal(tokenA, '', FILES.gamma, sized(3000), 'application/octet-stream');
  await rpc(tokenA, 'files_create_folder', { prefix: '', name: FOLDER });
  await uploadReal(tokenA, `${FOLDER}/`, FILES.delta, sized(500));
  await uploadReal(tokenA, `${FOLDER}/`, FILES.epsilon, sized(600));
  await rpc(tokenA, 'files_create_folder', { prefix: `${FOLDER}/`, name: 'deep' });
  await uploadReal(tokenA, `${FOLDER}/deep/`, FILES.zeta, sized(700));
  await uploadReal(tokenB, '', `s1-bonly-${RUN}.txt`, sized(400));
});

after(async () => {
  await destroyEphemeralActor(`s1a${RUN}`).catch(() => {});
  await destroyEphemeralActor(`s1b${RUN}`).catch(() => {});
  await revokeFieldsecurityGrants().catch(() => {});
});

// ── T1: the endpoint exists and answers the canonical contract ──
test('T1: GET entities/file/list → 200 con rows/total/page/page_size canonici', async () => {
  const r = await listFiles(tokenA, { page: 1, page_size: 10 });
  assert.equal(r.status, 200, `status ${r.status}: ${r.text.slice(0, 200)}`);
  assert.ok(Array.isArray(r.json.rows), 'rows array');
  assert.ok(Number(r.json.total) >= 6, `attore A ha 6 file, total=${r.json.total}`);
});

// ── T2: calculated columns carry real bytepath facts ──
test('T2: righe con name/folder_path/size_bytes/mime/versions_count reali', async () => {
  const r = await listFiles(tokenA, { page: 1, page_size: 100 });
  assert.equal(r.status, 200);
  const alpha = r.json.rows.find((row) => row.name === FILES.alpha);
  assert.ok(alpha, `alpha non trovato tra ${r.json.rows.map((x) => x.name).slice(0, 8)}`);
  assert.equal(alpha.folder_path, '', 'alpha alla radice');
  assert.equal(Number(alpha.size_bytes), 1500, 'size = ultima versione (1500)');
  assert.equal(Number(alpha.versions_count), 2, 'alpha ha 2 versioni');
  assert.equal(alpha.mime, 'text/plain');
  assert.ok(alpha.scan_state, 'scan_state presente');
  const delta = r.json.rows.find((row) => row.name === FILES.delta);
  assert.ok(delta, 'delta non trovato');
  assert.equal(delta.folder_path, `${FOLDER}/`, 'delta vive in specfolder');
});

// ── T3: server-side sorting on calculated columns, garbage rejected ──
test('T3: sort_key=name asc/desc riordina davvero; sort arbitrario → 400', async () => {
  const asc = await listFiles(tokenA, { page: 1, page_size: 100, sort_key: 'name', sort_dir: 'asc' });
  assert.equal(asc.status, 200, `asc ${asc.status}: ${asc.text.slice(0, 150)}`);
  const namesAsc = asc.json.rows.map((x) => x.name);
  const sorted = [...namesAsc].sort((a, b) => String(a).localeCompare(String(b)));
  assert.deepEqual(namesAsc, sorted, 'asc non ordinato');
  const desc = await listFiles(tokenA, { page: 1, page_size: 100, sort_key: 'name', sort_dir: 'desc' });
  const namesDesc = desc.json.rows.map((x) => x.name);
  assert.deepEqual(namesDesc, [...sorted].reverse(), 'desc non e il reverse di asc');
  const bySize = await listFiles(tokenA, { page: 1, page_size: 100, sort_key: 'size_bytes', sort_dir: 'asc' });
  assert.equal(bySize.status, 200, `size sort ${bySize.status}`);
  const sizes = bySize.json.rows.map((x) => Number(x.size_bytes) || 0);
  assert.deepEqual(sizes, [...sizes].sort((a, b) => a - b), 'size non ordinato');
  const evil = await listFiles(tokenA, { page: 1, page_size: 10, sort_key: 'evil' });
  assert.equal(evil.status, 400, `sort arbitrario deve essere 400, got ${evil.status}`);
});

// ── T4: real pagination — page 2 disjoint from page 1, honest total ──
test('T4: paginazione vera — pagine disgiunte, total reale', async () => {
  const p1 = await listFiles(tokenA, { page: 1, page_size: 2, sort_key: 'name', sort_dir: 'asc' });
  const p2 = await listFiles(tokenA, { page: 2, page_size: 2, sort_key: 'name', sort_dir: 'asc' });
  assert.equal(p1.status, 200); assert.equal(p2.status, 200);
  assert.equal(p1.json.rows.length, 2); assert.equal(p2.json.rows.length, 2);
  const u1 = p1.json.rows.map((x) => x.uuid); const u2 = p2.json.rows.map((x) => x.uuid);
  assert.ok(!u1.some((u) => u2.includes(u)), 'pagine si sovrappongono — paginazione finta');
  assert.ok(Number(p1.json.total) >= 6, `total=${p1.json.total}`);
});

// ── T5: folder_path filter = exactly one level, never deeper ──
test('T5: filtro folder_path esatto — solo i diretti, mai i profondi', async () => {
  const r = await listFiles(tokenA, { page: 1, page_size: 100, ...filterParams(0, 'folder_path', '=', `${FOLDER}/`) });
  assert.equal(r.status, 200, `status ${r.status}: ${r.text.slice(0, 200)}`);
  const names = r.json.rows.map((x) => x.name).sort();
  assert.deepEqual(names, [FILES.delta, FILES.epsilon].sort(), `attesi solo i diretti: ${names}`);
  assert.ok(!names.includes(FILES.zeta), 'zeta (deep) non deve apparire');
});

// ── T6: delete/restore canonical lifecycle + deleted_records ──
test('T6: delete nasconde, deleted_records=ONLY mostra, restore riporta', async () => {
  const l = await listFiles(tokenA, { page: 1, page_size: 100 });
  const beta = l.json.rows.find((row) => row.name === FILES.beta);
  assert.ok(beta, 'beta presente pre-delete');
  const del = await fetch(`${BE}/svc/avalon/api/v1/entities/file/${beta.uuid}?version=${beta.version}`, {
    method: 'DELETE', headers: authH(tokenA), signal: AbortSignal.timeout(15000),
  });
  assert.ok(del.status === 200 || del.status === 204, `delete → ${del.status}: ${(await del.text()).slice(0, 150)}`);
  const after = await listFiles(tokenA, { page: 1, page_size: 100 });
  assert.ok(!after.json.rows.some((x) => x.uuid === beta.uuid), 'beta ancora visibile dopo delete');
  const only = await listFiles(tokenA, { page: 1, page_size: 100, deleted_records: 'ONLY' });
  const deletedBeta = only.json.rows.find((x) => x.uuid === beta.uuid);
  assert.ok(deletedBeta, 'beta non in deleted ONLY');
  // restore carries the POST-DELETE version as query param — the canonical
  // machine contract (requireVersion, optimistic lock): the delete bumps
  // the row version, the client reads it back from the deleted list.
  const res = await fetch(`${BE}/svc/avalon/api/v1/entities/file/${beta.uuid}/restore?version=${deletedBeta.version}`, {
    method: 'POST', headers: authH(tokenA), body: JSON.stringify({}), signal: AbortSignal.timeout(15000),
  });
  assert.ok(res.status === 200 || res.status === 204, `restore → ${res.status}`);
  const back = await listFiles(tokenA, { page: 1, page_size: 100 });
  assert.ok(back.json.rows.some((x) => x.uuid === beta.uuid), 'beta non tornato dopo restore');
});

// ── T7: cross-user invisibility — rows of others are nonexistent ──
test('T7: attore B non vede MAI i file di A — list pulita, get/delete 404', async () => {
  const l = await listFiles(tokenB, { page: 1, page_size: 100 });
  assert.equal(l.status, 200);
  const names = l.json.rows.map((x) => x.name);
  assert.equal(l.json.rows.length, 1, `B ha 1 solo file, trovati ${l.json.rows.length}: ${names}`);
  assert.ok(names[0]?.startsWith('s1-bonly-'), `file di B: ${names[0]}`);
  const alphaUuid = psql(`SELECT uuid FROM avalon.objects WHERE key='${FILES.alpha}' AND deleted_at IS NULL LIMIT 1`);
  assert.ok(alphaUuid, 'alpha uuid nel DB');
  const g = await fetch(`${BE}/svc/avalon/api/v1/entities/file/${alphaUuid}`, { headers: authH(tokenB), signal: AbortSignal.timeout(15000) });
  assert.equal(g.status, 404, `get cross-user → ${g.status}, deve essere 404 mai 403`);
  const d = await fetch(`${BE}/svc/avalon/api/v1/entities/file/${alphaUuid}?version=1`, { method: 'DELETE', headers: authH(tokenB), signal: AbortSignal.timeout(15000) });
  assert.equal(d.status, 404, `delete cross-user → ${d.status}, deve essere 404 mai 403`);
});

// ── T8: crafted OR connector never widens the scope ──
test('T8: connector OR crafted NON allarga mai lo scope', async () => {
  const params = {
    page: 1, page_size: 100, connector: 'OR',
    ...filterParams(0, 'key', 'ILIKE', '%'),
    ...filterParams(1, 'visibility', '=', 'private'),
  };
  const r = await listFiles(tokenB, params);
  assert.equal(r.status, 200, `status ${r.status}`);
  assert.ok(r.json.rows.length <= 1, `B con OR crafted vede ${r.json.rows.length} righe — widening!`);
  for (const row of r.json.rows) {
    assert.ok(String(row.key).startsWith('s1-bonly-'), `riga straniera nello scope di B: ${row.key}`);
  }
});

// ── T9: bulkDelete with one foreign uuid rejects the whole batch ──
test('T9: bulkDelete con un uuid straniero → batch rifiutato, nulla cancellato', async () => {
  const l = await listFiles(tokenB, { page: 1, page_size: 10 });
  const own = l.json.rows[0];
  const foreignUuid = psql(`SELECT uuid FROM avalon.objects WHERE key='${FILES.gamma}' AND deleted_at IS NULL LIMIT 1`);
  const res = await fetch(`${BE}/svc/avalon/api/v1/entities/file/bulk-delete`, {
    method: 'POST', headers: authH(tokenB),
    body: JSON.stringify([{ uuid: own.uuid, version: Number(own.version) }, { uuid: foreignUuid, version: 1 }]),
    signal: AbortSignal.timeout(15000),
  });
  assert.ok(res.status >= 400, `bulk misto deve fallire: ${res.status}`);
  const after = await listFiles(tokenB, { page: 1, page_size: 10 });
  assert.ok(after.json.rows.some((x) => x.uuid === own.uuid), 'il file di B e stato cancellato — batch non atomico o scope rotto');
});

// ── T10: folder markers never surface ──
test('T10: i marker .folder non appaiono in nessuna lista', async () => {
  const markers = psql(`SELECT count(*) FROM avalon.objects WHERE COALESCE(metadata->>'folder_marker','false')='true' AND deleted_at IS NULL`);
  assert.ok(Number(markers) > 0, 'nessun marker nel DB — test vacuo');
  const r = await listFiles(tokenA, { page: 1, page_size: 250 });
  assert.equal(r.status, 200);
  for (const row of r.json.rows) {
    assert.ok(!String(row.key).endsWith('/.folder'), `marker in lista: ${row.key}`);
    assert.notEqual(row.name, '.folder', 'marker in lista per nome');
  }
  const incDel = await listFiles(tokenA, { page: 1, page_size: 250, deleted_records: 'INCLUDED' });
  for (const row of incDel.json.rows) {
    assert.ok(!String(row.key).endsWith('/.folder'), `marker in lista INCLUDED: ${row.key}`);
  }
});
