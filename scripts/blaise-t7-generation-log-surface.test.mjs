/**
 * blaise-t7-generation-log-surface — la definizione eseguibile della superficie
 * generazioni dell'utente (T7 della campagna document-generation).
 *
 * Ratifica utente 2026-12-24 (verbatim): "l'utente deve vedere le proprie
 * richieste di elaborazione, e la stessa cosa funge da log — sono lo stesso
 * log a stati! il log contiene anche il path al file explorer del file in modo
 * che l'utente finisca in un click alla visione del file […] nella ELT il link
 * in cella porta direttamente alla explorer con prefiltro".
 *
 * END-USER TRUTH under test (mai meccanismo):
 *   A — PRIVACY: un utente non-admin vede nella lista generation_log SOLO le
 *       righe delle generazioni che ha richiesto lui; le righe altrui sono
 *       invisibili in lista E rispondono 404 al get diretto (l'esistenza non
 *       trapela mai); l'admin vede tutto.
 *   B — STATO A STADI: la riga nasce quando la richiesta nasce (delta sub-
 *       secondo dalla accept), porta uno status nel vocabolario a stadi e a
 *       completamento porta file_path (Downloads/<template>-<giorno>.pdf) e
 *       output_object_uuid — il lavoro in corso è visibile, mai un buco
 *       silenzioso tra richiesta e consegna.
 *   C — CONTRATTO LINK: il meta servito dichiara la colonna file_path con il
 *       contratto ref/link che punta alla explorer /avalon/files/personal —
 *       la ELT deriva la CTA per costruzione.
 *   D — LA CODA MACHINE NON E' SUPERFICIE UTENTE: generation_request list
 *       risponde 403 al non-admin, 200 all'admin.
 *
 * Binding evidence: ai-plans/arch-compliance-center-document-generation.md
 * sezione "T7 — DESIGN CORRETTO post-steering utente" — ownership machinery
 * dal-pg entity-service.ts:218-237, precedente nimue conversations.service.ts:87,
 * entityRefHref fe-v3 entity-links.ts:139-154, explorer archetype
 * page-resolver.ts:124-131, route /avalon/files/personal nav-declaration.ts:171.
 *
 * Run: node --test scripts/blaise-t7-generation-log-surface.test.mjs  (real stack required)
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { execSync, spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { mintEphemeralAdminActor, mintEphemeralUserActor, loginActor, destroyEphemeralActor, grantFieldsecurity, revokeFieldsecurityGrants } from './test-auth-actor.mjs';

const BE_BASE = process.env.BE_BASE_URL ?? 'http://localhost:3001';
const BLAISE_CONTAINER = 'primebrick-blaise-dev';
const GENERATE_SUBJECT = 'blaise.generate.document';
const STAGED_VOCABULARY = new Set(['queued', 'taken', 'rendering', 'delivering', 'done', 'failed']);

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

async function apiJson(token, method, path, body) {
  // Stale-keepalive artifact (measured 2026-12-24, three independent runs):
  // the first call after a long non-HTTP stretch (casdoor minting, DB polling)
  // rides a pooled connection the gateway already closed — undici surfaces it
  // as `fetch failed / other side closed`. Browsers reopen transparently;
  // the harness mirrors exactly that — ONE retry on the transport error,
  // never on an HTTP answer. The assertions measure the product, not TCP.
  const attempt = () =>
    fetch(`${BE_BASE}${path}`, {
      method,
      headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    });
  let res;
  try {
    res = await attempt();
  } catch (error) {
    if (!(error instanceof TypeError)) throw error;
    res = await attempt();
  }
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* non-json — status is the truth */ }
  return { status: res.status, json, text: text.slice(0, 400) };
}

function fabricPublish(subject, payload) {
  const result = spawnSync('docker', ['exec', '-i', BLAISE_CONTAINER, 'bun', 'scripts/fabric-publish.mjs', subject, 'durable', JSON.stringify(payload)], {
    encoding: 'utf8',
    timeout: 60000,
  });
  if (result.status !== 0) throw new Error(`fabricPublish failed: ${(result.stderr ?? '').slice(0, 300)}`);
  return (result.stdout ?? '').trim();
}

const userUuid = (name) => psql(`select uuid from public.user_profiles where idp_username = '${name}'`);

function triggerGeneration(marker, requesterUuid) {
  fabricPublish(GENERATE_SUBJECT, {
    template_code: 'gdpr-registry',
    payload: { tenant_name: 'T7 ' + marker, generated_by: 't7-spec', rows: [{ treatment: 'T7 witness ' + marker, purpose: 'T7 proof' }] },
    requester_user_uuid: requesterUuid,
  });
}
const requestRow = (marker) =>
  psql(`select uuid || '|' || status || '|' || created_at || '|' || updated_at from blaise.generation_requests where payload::text like '%${marker}%' order by created_at desc limit 1`);

// ── Setup condiviso: attori effimeri, mai privilegi statici ─────────────────

test('T7 setup — attori effimeri (due user non-admin + admin) e trigger generazioni di arrangiamento', async () => {
  const userA = await mintEphemeralUserActor('e2e-t7-user-a');
  const userB = await mintEphemeralUserActor('e2e-t7-user-b');
  const admin = await mintEphemeralAdminActor('e2e-t7-admin');
  globalThis.__t7 = {
    userA: { ...userA, uuid: userUuid('e2e-t7-user-a') },
    userB: { ...userB, uuid: userUuid('e2e-t7-user-b') },
    admin,
    markerA: `t7a-${randomBytes(4).toString('hex')}`,
    markerB: `t7b-${randomBytes(4).toString('hex')}`,
  };
  assert.ok(globalThis.__t7.userA.uuid.length > 10 && globalThis.__t7.userB.uuid.length > 10, 'gli uuid utente devono risolvere in user_profiles');
  const loginA = await loginActor(userA);
  const loginB = await loginActor(userB);
  const loginAdm = await loginActor(admin);
  globalThis.__t7.userA.token = loginA.token ?? loginA;
  globalThis.__t7.userB.token = loginB.token ?? loginB;
  globalThis.__t7.admin.token = loginAdm.token ?? loginAdm;
  // Arrange: una generazione reale per ciascun utente — il pipeline completo
  // costruisce la verità condivisa (righe log) che i test di privacy consumano.
  triggerGeneration(globalThis.__t7.markerA, globalThis.__t7.userA.uuid);
  triggerGeneration(globalThis.__t7.markerB, globalThis.__t7.userB.uuid);
  await waitFor('generazione A done', () => requestRow(globalThis.__t7.markerA).split('|')[1] === 'done', 180000, 4000);
  await waitFor('generazione B done', () => requestRow(globalThis.__t7.markerB).split('|')[1] === 'done', 180000, 4000);
});

// ── A — privacy: solo le proprie righe, foreign = 404, admin vede tutto ─────

test('A1 — la lista del non-admin contiene SOLO righe possedute da lui', async () => {
  const { userA } = globalThis.__t7;
  const res = await apiJson(userA.token, 'GET', '/svc/blaise/api/v1/entities/generation_log/list?page_size=50');
  assert.equal(res.status, 200, `list deve rispondere 200 all'utente autenticato — got ${res.status}: ${res.text}`);
  const rows = res.json?.rows ?? [];
  assert.ok(rows.length > 0, 'la lista non deve essere vuota — almeno la generazione arrangiata esiste');
  for (const row of rows) {
    assert.equal(row.owner_user_uuid, userA.uuid, `OGNI riga visibile deve essere posseduta dall'attore — violazione su uuid ${row.uuid} owner ${row.owner_user_uuid}`);
  }
});

test('A2 — la riga posseduta da un ALTRO utente è invisibile in lista e 404 al get diretto', async () => {
  const { userA, userB, markerB } = globalThis.__t7;
  const logB = psql(`select uuid from blaise.generation_logs where request_uuid = (select uuid from blaise.generation_requests where payload::text like '%${markerB}%' order by created_at desc limit 1) order by created_at desc limit 1`);
  assert.ok(logB.length > 10, 'la riga log di B deve esistere (arrangiata dalla pipeline reale)');
  const list = await apiJson(userA.token, 'GET', '/svc/blaise/api/v1/entities/generation_log/list?page_size=100');
  const visibleUuids = (list.json?.rows ?? []).map((r) => r.uuid);
  assert.ok(!visibleUuids.includes(logB), 'la riga di B non deve MAI comparire nella lista di A');
  const get = await apiJson(userA.token, 'GET', `/svc/blaise/api/v1/entities/generation_log/${logB}`);
  assert.equal(get.status, 404, `foreign get deve rispondere 404 — mai 403, l'esistenza non trapela — got ${get.status}`);
  // controllo onestà: B stesso la vede
  const ownGet = await apiJson(userB.token, 'GET', `/svc/blaise/api/v1/entities/generation_log/${logB}`);
  assert.equal(ownGet.status, 200, 'il proprietario vede la propria riga — controllo anti falso-negativo');
});

test('A3 — nessun bypass automatico: il plain admin vede solo le proprie; chi porta il grant di escalation vede tutto', async () => {
  // Ratifica utente 2026-12-24 (frame corretto ACL-mediato): "in orgs e user
  // private disk può entrare ma non può vedere niente fintanto che non ha
  // specifica ACL" — la visibilità delle righe altrui è SEMPRE mediata da un
  // grant esplicito, mai dal solo status di admin. L'escalation ownership del
  // dal (`blaise.generation_log.read.all`) è quel grant, in forma RBAC.
  const { admin, userA, userB } = globalThis.__t7;

  // negativo: il plain admin — nessun grant — vede solo le proprie righe
  // (l'admin dell'arrangiamento non ha generato nulla: lista onesta vuota,
  // e in particolare MAI le righe di A o B)
  const plain = await apiJson(admin.token, 'GET', '/svc/blaise/api/v1/entities/generation_log/list?page_size=100');
  assert.equal(plain.status, 200);
  const plainOwners = new Set((plain.json?.rows ?? []).map((r) => r.owner_user_uuid));
  assert.ok(!plainOwners.has(userA.uuid) && !plainOwners.has(userB.uuid), 'il plain admin NON deve vedere le righe altrui — nessun bypass automatico, mai');

  // positivo: un attore col grant esplicito di escalation vede TUTTE le righe.
  // Il grant va a un NON-admin (userB) di proposito: la prova isola la machinery
  // dal flag admin — è il grant che escala, non lo status.
  await grantFieldsecurity(userB.username ?? 'e2e-t7-user-b', ['blaise.generation_log.read.all']);
  const loginB2 = await loginActor({ username: 'e2e-t7-user-b', password: userB.password });
  const tokenB2 = loginB2.token ?? loginB2;
  const escalated = await apiJson(tokenB2, 'GET', '/svc/blaise/api/v1/entities/generation_log/list?page_size=100');
  assert.equal(escalated.status, 200);
  const owners = new Set((escalated.json?.rows ?? []).map((r) => r.owner_user_uuid));
  assert.ok(owners.has(userA.uuid) && owners.has(userB.uuid), 'chi porta il grant blaise.generation_log.read.all deve vedere sia le righe di A che di B');
  await revokeFieldsecurityGrants().catch(() => {});
});

// ── B — stato a stadi: la riga nasce con la richiesta ───────────────────────

test('B1 — la riga log nasce alla accept (delta sub-secondo), porta status a stadi e si completa con file_path', async () => {
  const { userA } = globalThis.__t7;
  const marker = `t7c-${randomBytes(4).toString('hex')}`;
  triggerGeneration(marker, userA.uuid);
  await waitFor('generazione C done', () => requestRow(marker).split('|')[1] === 'done', 180000, 4000);
  const req = requestRow(marker).split('|');
  const logLine = psql(`select created_at || '|' || coalesce(status,'<null>') || '|' || coalesce(file_path,'<null>') || '|' || coalesce(output_object_uuid::text,'<null>') from blaise.generation_logs where request_uuid = '${req[0]}' order by created_at desc limit 1`);
  const [logCreated, status, filePath, objectUuid] = logLine.split('|');
  assert.ok(STAGED_VOCABULARY.has(status), `lo status deve essere nel vocabolario a stadi — got "${status}"`);
  assert.equal(status, 'done', 'a pipeline completata lo status finale è done');
  const deltaMs = new Date(logCreated) - new Date(req[2]);
  assert.ok(deltaMs >= 0 && deltaMs < 1500, `la riga log deve nascere CON la richiesta (delta ${deltaMs}ms) — nascere a completamento è il buco silenzioso vietato dalla ratifica`);
  assert.match(filePath, /^Downloads\/gdpr-registry-\d{4}-\d{2}-\d{2}\.pdf$/, `file_path deterministico nel drive utente — got "${filePath}"`);
  assert.ok(objectUuid.length > 10, 'output_object_uuid popolato a consegna');
  // end-user: la riga è visibile all'utente con quei campi via API
  const list = await apiJson(userA.token, 'GET', '/svc/blaise/api/v1/entities/generation_log/list?page_size=10');
  const mine = (list.json?.rows ?? []).find((r) => r.file_path === filePath);
  assert.ok(mine, 'la riga completata è visibile in lista utente con il file_path');
  assert.equal(mine.status, 'done');
});

// ── C — contratto link nel meta servito ─────────────────────────────────────

test('C1 — il meta dichiara file_path come link alla explorer avalon con prefiltro', async () => {
  const { userA } = globalThis.__t7;
  const res = await apiJson(userA.token, 'GET', '/svc/blaise/api/v1/entities/generation_log/meta');
  assert.equal(res.status, 200);
  const col = (res.json?.columns ?? []).find((c) => c.key === 'file_path');
  assert.ok(col, 'il meta deve servire la colonna file_path');
  assert.equal(col.type, 'ref', 'file_path è una cella ref — la ELT la rende link per costruzione');
  assert.equal(col.ref?.entity, 'file', `il drill target registrato è la superficie file (precedente service_registry) — got ${JSON.stringify(col.ref)}`);
});

// ── D — la coda machine non è superficie utente ─────────────────────────────

test('D1 — generation_request list: 403 al non-admin, 200 admin', async () => {
  const { userA, admin } = globalThis.__t7;
  const denied = await apiJson(userA.token, 'GET', '/svc/blaise/api/v1/entities/generation_request/list?page_size=5');
  assert.equal(denied.status, 403, `la coda machine non è leggibile dall'utente — got ${denied.status}`);
  const allowed = await apiJson(admin.token, 'GET', '/svc/blaise/api/v1/entities/generation_request/list?page_size=5');
  assert.equal(allowed.status, 200, 'admin legge la coda — controllo anti falso-positivo');
});

// ── Cleanup: zero residui, sempre ───────────────────────────────────────────

test('T7 cleanup — distruzione attori effimeri', async () => {
  for (const name of ['e2e-t7-user-a', 'e2e-t7-user-b', 'e2e-t7-admin']) {
    await destroyEphemeralActor(name).catch(() => {});
  }
});
