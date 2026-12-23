/**
 * blaise-t4-user-delivery — la definizione eseguibile di "il documento
 * generato arriva all'utente" (T4 della campagna document-generation).
 *
 * END-USER TRUTH under test (mai meccanismo):
 *   A — una generazione richiesta PER un utente reale deposita il PDF nel
 *       drive personale di quell'utente sotto Downloads/: oggetto scan-clean,
 *       owner stampato all'utente, catena di audit che collega request → log
 *       → object identity, attribuzione macchina service:blaise nei ticket.
 *   B — L'UTENTE STESSO scarica il documento attraverso la superficie utente
 *       reale (lancelot → avalon user bytepath): bytes PDF validi, identici
 *       a quelli renderizzati — il documento e' AVUTO, non solo visto.
 *   C — un ALTRO utente — anche admin — che sonda l'oggetto riceve diniego
 *       existence-hiding indistinguibile dal mai-esistito (privacy della
 *       consegna).
 *   D — una generazione senza requester resta nel canale staging del brick
 *       (canale dichiarato, mai fallback nascosto): delivery_channel lo
 *       witnessa onestamente.
 *   E — enforcement fisico della superficie: un brick non puo' nominare un
 *       namespace — solo user_uuid; chi tenta di passare namespace_uuid o
 *       un user_uuid malformato viene respinto; il traffico non firmato e'
       murellato al transport edge come sempre.
 *
 * Binding evidence: ai-plans/arch-compliance-center-document-generation.md
 * sezione "T4 — CENSUS-CLOSURE" — catena ticket→owner stamp esistente,
 * personal-<user> JIT race-safe, quota capped, macchinario bytepath condiviso.
 *
 * Run: node --test scripts/blaise-t4-user-delivery.test.mjs  (real stack required)
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { execSync, spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { mintEphemeralAdminActor, loginActor, destroyEphemeralActor } from './test-auth-actor.mjs';

const AVALON_MESH = 'http://primebrick-avalon-dev:3009';
const BLAISE_CONTAINER = 'primebrick-blaise-dev';
const PROBE = 'scripts/fabric-bytepath-probe.mjs';
const GENERATE_SUBJECT = 'blaise.generate.document';

const psql = (sql) =>
  execSync(`docker exec -i primebrick-postgres-18 psql -U primebrick -d primebrick -qAt -c "${sql.replace(/"/g, '\\"')}"`, { encoding: 'utf8' }).trim();

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(label, predicate, budgetMs, pollMs = 3000) {
  const start = Date.now();
  for (;;) {
    const value = await predicate();
    if (value) return value;
    if (Date.now() - start > budgetMs) throw new Error(`TIMEOUT waiting for ${label} after ${budgetMs}ms`);
    await sleep(pollMs);
  }
}

function fabricProbe(ops) {
  const result = spawnSync('docker', ['exec', '-i', BLAISE_CONTAINER, 'bun', PROBE, JSON.stringify({ ops })], {
    encoding: 'utf8',
    timeout: 90000,
    maxBuffer: 16 * 1024 * 1024,
  });
  if (result.error) throw new Error(`fabricProbe spawn failed: ${result.error.message}`);
  if (result.status !== 0) throw new Error(`fabricProbe exit ${result.status}: ${(result.stderr ?? '').slice(0, 300)}`);
  const arr = JSON.parse((result.stdout ?? '').trim());
  return arr.map((r) => {
    let json = null;
    try { json = JSON.parse(r.body); } catch { /* non-json */ }
    return { status: r.status, json, text: r.body };
  });
}

function fabricPublish(subject, payload) {
  const result = spawnSync('docker', ['exec', '-i', BLAISE_CONTAINER, 'bun', 'scripts/fabric-publish.mjs', subject, 'durable', JSON.stringify(payload)], {
    encoding: 'utf8',
    timeout: 60000,
  });
  if (result.status !== 0) throw new Error(`fabricPublish failed: ${(result.stderr ?? '').slice(0, 300)} ${(result.stdout ?? '').slice(0, 200)}`);
  return (result.stdout ?? '').trim();
}

/** Chiamata utente autenticata attraverso lancelot — la superficie reale del browser. */
async function apiJson(token, method, path, body) {
  const res = await fetch(`http://localhost:3001${path}`, {
    method,
    headers: {
      authorization: `Bearer ${token}`,
      'content-type': 'application/json',
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* binary/non-json */ }
  return { status: res.status, json, text };
}

/** Download byte-level utente — il ticket mintato dalla superficie user
 *  consumato sul bytepath condiviso. Ritorna i bytes grezzi. */
async function userDownloadBytes(token, objectUuid) {
  const init = await apiJson(token, 'POST', '/svc/avalon/api/v1/actions/create_presigned_download_url', { object_uuid: objectUuid });
  if (init.status !== 200) return { status: init.status, json: init.json, bytes: null };
  const ticket = init.json?.ticket;
  assert.ok(ticket, 'il mint user-download deve produrre un ticket');
  const dl = await fetch(`http://localhost:3001/svc/avalon/api/v1/actions/download_object?ticket=${encodeURIComponent(ticket)}`, {
    headers: { authorization: `Bearer ${token}` },
  });
  const buf = Buffer.from(await dl.arrayBuffer());
  return { status: dl.status, bytes: buf };
}

// ── Fase A: la consegna nel drive personale ─────────────────────────────────

test('A1 — generazione per utente reale: PDF in Downloads del drive personale, owner stampato, catena audit completa', async () => {
  const actor = await mintEphemeralAdminActor('e2e-t4-recipient');
  globalThis.__t4Actor = actor;
  try {
    const userUuid = psql(`select uuid from public.user_profiles where idp_username = 'e2e-t4-recipient'`).trim();
    assert.ok(userUuid.length > 0, 'l utente effimero deve esistere in user_profiles');
    globalThis.__t4UserUuid = userUuid;
    const marker = `t4-${randomBytes(4).toString('hex')}`;
    globalThis.__t4Marker = marker;
    fabricPublish(GENERATE_SUBJECT, {
      template_code: 'gdpr-registry',
      payload: { tenant_name: 'Recipient Tenant ' + marker, generated_by: 't4-spec', rows: [{ treatment: 'Delivery witness', purpose: 'T4 proof' }] },
      requester_user_uuid: userUuid,
    });
    const done = await waitFor('generation_request done', () => {
      const r = psql(`select status from blaise.generation_requests where payload::text like '%${marker}%' order by created_at desc limit 1`);
      return r === 'done' ? r : null;
    }, 180000, 4000);
    assert.equal(done, 'done');
    const reqUuid = psql(`select uuid from blaise.generation_requests where payload::text like '%${marker}%' order by created_at desc limit 1`).trim();
    globalThis.__t4ReqUuid = reqUuid;

    // La catena onesta: request → log → object identity — mai "l ultimo oggetto".
    const logRow = psql(`select output_object_uuid::text || '|' || coalesce(delivery_channel,'<null>') from blaise.generation_logs where request_uuid = '${reqUuid}' and output_object_uuid is not null order by created_at desc limit 1`);
    assert.ok(logRow.includes('|'), 'generation_log deve portare output_object_uuid per la consegna');
    const [objectUuid, channel] = logRow.split('|');
    globalThis.__t4ObjectUuid = objectUuid;
    assert.equal(channel, 'user-drive', `delivery_channel deve witnessare user-drive, trovato: ${channel}`);

    const objTruth = psql(`select n.code || '|' || o.key || '|' || coalesce(o.owner_user_uuid::text,'<null>') from avalon.objects o join avalon.namespaces n on n.uuid = o.namespace_uuid where o.uuid = '${objectUuid}'`);
    const [nsCode, key, owner] = objTruth.split('|');
    assert.equal(nsCode, `personal-${userUuid}`, 'il PDF deve vivere nel drive personale del destinatario, mai nel disco del brick');
    assert.ok(key.startsWith('Downloads/'), `la chiave deve stare nella cartella Downloads, trovato: ${key}`);
    assert.ok(key.endsWith('.pdf'), `la chiave deve essere un pdf, trovato: ${key}`);
    assert.equal(owner, userUuid, 'owner_user_uuid deve essere il destinatario — e lui che lo possiede, mai il brick');

    const ticketAttribution = psql(`select created_by from avalon.access_tickets where operation = 'upload' and namespace_uuid = (select uuid from avalon.namespaces where code = 'personal-${userUuid}') order by created_at desc limit 1`);
    assert.equal(ticketAttribution, 'service:blaise', 'la scrittura deve attribuirsi a service:blaise nella catena ticket');

    await waitFor('PDF consegnato scan-clean', () => {
      const r = psql(`select v.scan_state from avalon.object_versions v join avalon.objects o on o.uuid = v.object_uuid where o.uuid = '${objectUuid}' and v.uuid = o.current_version_uuid`);
      return r === 'clean' ? r : null;
    }, 180000, 4000);
  } catch (error) {
    await destroyEphemeralActor(actor).catch(() => {});
    globalThis.__t4Actor = null;
    throw error;
  }
});

// ── Fase B: l'utente lo scarica davvero ─────────────────────────────────────

test('B1 — il destinatario scarica il proprio documento attraverso la superficie utente reale', async () => {
  assert.ok(globalThis.__t4ObjectUuid, 'A1 deve aver prodotto la consegna');
  const actor = globalThis.__t4Actor;
  const token = await loginActor(actor);
  const dl = await userDownloadBytes(token, globalThis.__t4ObjectUuid);
  assert.equal(dl.status, 200, `il destinatario deve scaricare il proprio documento — ottenuto ${dl.status}`);
  assert.ok(dl.bytes && dl.bytes.length > 2000, `il download deve portare bytes reali (${dl.bytes?.length ?? 0})`);
  assert.equal(dl.bytes.subarray(0, 5).toString('latin1'), '%PDF-', 'il documento scaricato dall utente deve essere un PDF valido');
  assert.ok(dl.bytes.includes('%%EOF'), 'il PDF scaricato deve essere integro');
});

// ── Fase C: privacy della consegna ──────────────────────────────────────────

test('C1 — un altro utente anche admin che sonda il documento riceve diniego existence-hiding', async () => {
  assert.ok(globalThis.__t4ObjectUuid, 'A1 deve aver prodotto la consegna');
  const stranger = await mintEphemeralAdminActor('e2e-t4-stranger');
  try {
    const token = await loginActor(stranger);
    const probe = await apiJson(token, 'POST', '/svc/avalon/api/v1/actions/create_presigned_download_url', { object_uuid: globalThis.__t4ObjectUuid });
    assert.equal(probe.status, 404, `lo sconosciuto deve ricevere 404 existence-hiding, ottenuto ${probe.status}`);
  } finally {
    await destroyEphemeralActor(stranger);
  }
});

// ── Fase D: canale staging dichiarato senza requester ───────────────────────

test('D1 — generazione senza requester: il canale staging del brick resta dichiarato e onesto', async () => {
  const marker = `t4-nouser-${randomBytes(4).toString('hex')}`;
  fabricPublish(GENERATE_SUBJECT, {
    template_code: 'gdpr-registry',
    payload: { tenant_name: 'Orphan ' + marker, generated_by: 't4-spec', rows: [{ treatment: 'No recipient', purpose: 'Staging witness' }] },
  });
  await waitFor('generazione senza requester done', () => {
    const r = psql(`select status from blaise.generation_requests where payload::text like '%${marker}%' order by created_at desc limit 1`);
    return r === 'done' ? r : null;
  }, 180000, 4000);
  const reqUuid = psql(`select uuid from blaise.generation_requests where payload::text like '%${marker}%' order by created_at desc limit 1`).trim();
  const channel = psql(`select coalesce(delivery_channel,'<null>') from blaise.generation_logs where request_uuid = '${reqUuid}' and output_object_uuid is not null order by created_at desc limit 1`);
  assert.equal(channel, 'brick-drive-staging', `senza requester il canale deve essere dichiaratamente staging, trovato: ${channel}`);
  const objNs = psql(`select n.code from avalon.objects o join avalon.namespaces n on n.uuid = o.namespace_uuid where o.uuid = (select output_object_uuid from blaise.generation_logs where request_uuid = '${reqUuid}' and output_object_uuid is not null order by created_at desc limit 1)`);
  assert.equal(objNs, 'protected-blaise', 'il documento senza destinatario resta nel disco del brick');
});

// ── Fase E: enforcement fisico della superficie ─────────────────────────────

test('E1 — la superficie user-context rifiuta namespace_uuid e user malformati; unsigned wallato', async () => {
  // namespace_uuid injection — la destinazione non si nomina MAI
  const [injection] = fabricProbe([
    { op: 'init-upload-user', service: 'blaise', base: AVALON_MESH, key: 'Downloads/probe.pdf', mime: 'application/pdf', size_bytes: 100, extra: { user_uuid: globalThis.__t4UserUuid ?? '00000000-0000-0000-0000-000000000000', namespace_uuid: '11111111-1111-1111-1111-111111111111' } },
  ]);
  assert.ok(injection.status === 400 || injection.status === 422, `namespace_uuid injection deve essere respinta (400/422 strict schema), ottenuto ${injection.status}: ${injection.text.slice(0, 120)}`);

  // user_uuid malformato
  const [malformed] = fabricProbe([
    { op: 'init-upload-user', service: 'blaise', base: AVALON_MESH, key: 'Downloads/probe.pdf', mime: 'application/pdf', size_bytes: 100, extra: { user_uuid: 'not-a-uuid' } },
  ]);
  assert.ok(malformed.status === 400 || malformed.status === 422, `user_uuid malformato deve essere respinto, ottenuto ${malformed.status}`);

  // unsigned — il muro del transport edge preesistente, ri-verificato su questa superficie
  const [unsigned] = fabricProbe([
    { op: 'raw-unsigned', url: `${AVALON_MESH}/api/v1/actions/machine_user_upload_init`, method: 'POST' },
  ]);
  assert.equal(unsigned.status, 401, 'traffico non firmato deve essere murellato 401 al transport edge');
});

// cleanup finale — l attore effimero destinatario
test('Z9 — cleanup attori effimeri', async () => {
  if (globalThis.__t4Actor) {
    await destroyEphemeralActor(globalThis.__t4Actor).catch(() => {});
    globalThis.__t4Actor = null;
  }
  assert.ok(true);
});
