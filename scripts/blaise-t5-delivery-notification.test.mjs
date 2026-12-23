/**
 * blaise-t5-delivery-notification — la definizione eseguibile di "l'utente
 * viene avvisato che il suo documento è pronto" (T5 della campagna
 * document-generation, ratifica R.1: default mail con LINK alla pagina
 * autenticata — mai bearer anonimo, mai allegato come default).
 *
 * END-USER TRUTH under test (mai meccanismo):
 *   A — una generazione consegnata nel drive dell'utente produce la mail di
 *       notifica: herald sender_log witnessa il destinatario REALE (l'email
 *       risolta da user_profiles, mai inventata), il messaggio interpolato
 *       contiene il link alla pagina autenticata /avalon/files/personal e
 *       il nome del file — e MAI un bearer token anonimo (nessun ticket=,
 *       nessun share_download): il link è la pagina, non il file.
 *   B — il link è davvero autenticato: aprirlo senza sessione atterra sul
 *       login, mai sul contenuto (la prova end-user che non è un bearer).
 *   C — generazione senza destinatario (canale staging): NESSUNA mail —
 *       non c'è nessuno da avvisare, il silenzio è la verità onesta.
 *   D — il config document_delivery_mode esiste seedato email-link: il
 *       default ratificato è la forma dichiarata, non un comportamento
 *       hardcoded invisibile.
 *
 * Binding evidence: ai-plans/arch-compliance-center-document-generation.md
 * sezione "T5 — CENSUS-CLOSURE" — herald.send.email SYSTEM_PROCESS door,
 * user_profiles email projection legale (schema-domain.ts:64), frontend_url
 * system.config_entries, sender_log live truth (251 righe).
 *
 * Run: node --test scripts/blaise-t5-delivery-notification.test.mjs  (real stack required)
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { execSync, spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { mintEphemeralAdminActor, destroyEphemeralActor } from './test-auth-actor.mjs';

const BLAISE_CONTAINER = 'primebrick-blaise-dev';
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

function fabricPublish(subject, payload) {
  const result = spawnSync('docker', ['exec', '-i', BLAISE_CONTAINER, 'bun', 'scripts/fabric-publish.mjs', subject, 'durable', JSON.stringify(payload)], {
    encoding: 'utf8',
    timeout: 60000,
  });
  if (result.status !== 0) throw new Error(`fabricPublish failed: ${(result.stderr ?? '').slice(0, 300)} ${(result.stdout ?? '').slice(0, 200)}`);
  return (result.stdout ?? '').trim();
}

// ── Fase A: la mail di notifica con il link autenticato ─────────────────────

test('A1 — consegna user-drive: herald witnessa mail al destinatario reale con link autenticato, mai bearer', async () => {
  const actor = await mintEphemeralAdminActor('e2e-t5-recipient');
  globalThis.__t5Actor = actor;
  try {
    const userUuid = psql(`select uuid from public.user_profiles where idp_username = 'e2e-t5-recipient'`).trim();
    const userEmail = psql(`select email from public.user_profiles where idp_username = 'e2e-t5-recipient'`).trim();
    assert.ok(userUuid.length > 0 && userEmail.includes('@'), 'il destinatario effimero deve avere email risolvibile in user_profiles');
    // Arrange: l'outbound guard di herald blocca i domini fuori whitelist — e2e.local
    // è il dominio di test per definizione e il dev esiste per testarlo. La spec
    // arrangia la sua precondizione (whitelist temporanea) e la ripristina nel
    // finally: nessun residuo, nessuna mutazione permanente della piattaforma.
    globalThis.__t5WhitelistBefore = psql(`select value from herald.config_entries where key = 'outbound_domain_whitelist'`).trim();
    psql(`update herald.config_entries set value = '${globalThis.__t5WhitelistBefore},e2e.local' where key = 'outbound_domain_whitelist'`);
    const marker = `t5-${randomBytes(4).toString('hex')}`;
    globalThis.__t5Marker = marker;
    // Watermark anti-stale: solo sender_log nati DOPO questa publish contano —
    // run precedenti lasciano righe per lo stesso indirizzo effimero.
    const watermark = psql(`select to_char(now(), 'YYYY-MM-DD HH24:MI:SS')`).trim();
    globalThis.__t5Watermark = watermark;
    fabricPublish(GENERATE_SUBJECT, {
      template_code: 'gdpr-registry',
      payload: { tenant_name: 'Notify Tenant ' + marker, generated_by: 't5-spec', rows: [{ treatment: 'Notify witness', purpose: 'T5 proof' }] },
      requester_user_uuid: userUuid,
    });
    // La consegna completa prima (T4 la garantisce) — poi la notifica la segue.
    await waitFor('generation done', () => {
      const r = psql(`select status from blaise.generation_requests where payload::text like '%${marker}%' order by created_at desc limit 1`);
      return r === 'done' ? r : null;
    }, 180000, 4000);

    // Il witness onesto: sender_log di herald — la mail come realmente dispacciata.
    const logRow = await waitFor('sender_log row per il destinatario', () => {
      const r = psql(`select request_id from herald.sender_log where recipients::text like '%${userEmail}%' and sent_at > '${watermark}' order by sent_at desc limit 1`);
      return r.length > 0 ? r : null;
    }, 180000, 4000);
    assert.ok(logRow.length > 0, 'herald deve aver processato una mail per il destinatario reale');
    globalThis.__t5RequestId = logRow;

    const readTruth = () => {
      const t = psql(`select coalesce(status,'<null>') || '||||' || coalesce(interpolated_sent_message,'<null>') from herald.sender_log where request_id = '${logRow}'`);
      const idx = t.indexOf('||||');
      return { status: t.slice(0, idx), message: t.slice(idx + 4) };
    };
    let { status, message } = readTruth();
    // blocked = il guard ha ancora fermato la mail (arrange fallito o regressione);
    // failed è onesto (e2e.local non esiste come dominio di recapito — la resa a
    // provider di un indirizzo irrecapitabile non è mai prova di contenuto);
    // sent se brevo accetta. queued: la pipeline non ha ancora terminato — la
    // spec attende il terminale sotto.
    if (status === 'queued') {
      await waitFor('terminale sender_log', () => {
        const s = psql(`select status from herald.sender_log where request_id = '${logRow}'`);
        return s !== 'queued' ? s : null;
      }, 120000, 4000);
    }
    const finalStatus = psql(`select status from herald.sender_log where request_id = '${logRow}'`);
    assert.ok(['sent', 'failed'].includes(finalStatus), `la mail deve raggiungere il terminale dispatched (sent/failed), mai blocked — trovato: ${finalStatus}`);
    message = readTruth().message;

    // Il cuore della ratifica R.1: il link è la pagina autenticata — il file NO.
    assert.ok(message.includes('/avalon/files/personal'), 'la mail deve contenere il link alla pagina autenticata dei file personali');
    assert.ok(!message.includes('download_object?ticket='), 'MAI un bearer ticket di download nella mail — violazione R.1');
    assert.ok(!message.includes('share_download?token='), 'MAI un bearer share-link nella mail — violazione R.1');
    // Il nome del file rende la mail riconoscibile — l'utente sa cosa lo aspetta.
    assert.ok(message.includes('gdpr-registry'), 'la mail deve nominare il documento generato');
    psql(`update herald.config_entries set value = '${globalThis.__t5WhitelistBefore}' where key = 'outbound_domain_whitelist'`);
  } catch (error) {
    psql(`update herald.config_entries set value = '${globalThis.__t5WhitelistBefore ?? 'primebrick.dev'}' where key = 'outbound_domain_whitelist'`);
    await destroyEphemeralActor(actor).catch(() => {});
    globalThis.__t5Actor = null;
    throw error;
  }
});

test('A2 — il link nella mail non porta nessuna capability: i dati dietro la pagina sono sigillati', async () => {
  // La prova end-user onesta per una SPA client-guarded: lo shell HTML della
  // pagina è pubblico per costruzione (la guardia gira nel browser) — la
  // non-anonimità del link si dimostra dove i dati vivono: l'API files_list
  // senza sessione rifiuta. Il link della mail non porta ticket né token —
  // chi lo apre senza account non vede altro che la richiesta di login.
  const res = await fetch('http://localhost:3001/svc/avalon/api/v1/actions/files_list', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: '{}',
  });
  assert.equal(res.status, 401, `files_list senza sessione deve rifiutare 401 — il link non è un bearer, ottenuto ${res.status}`);
  const body = await res.json().catch(() => ({}));
  assert.equal(body.internal_code ?? body.error?.internal_code, 'AUTH_TOKEN_MISSING');
});

// ── Fase B: il silenzio onesto del canale staging ───────────────────────────

test('B1 — generazione senza destinatario: nessuna mail, il silenzio è la verità', async () => {
  const marker = `t5-silent-${randomBytes(4).toString('hex')}`;
  const watermark = psql(`select to_char(now(), 'YYYY-MM-DD HH24:MI:SS')`).trim();
  fabricPublish(GENERATE_SUBJECT, {
    template_code: 'gdpr-registry',
    payload: { tenant_name: 'Silent ' + marker, generated_by: 't5-spec', rows: [{ treatment: 'No recipient', purpose: 'Silence witness' }] },
  });
  await waitFor('generazione staging done', () => {
    const r = psql(`select status from blaise.generation_requests where payload::text like '%${marker}%' order by created_at desc limit 1`);
    return r === 'done' ? r : null;
  }, 180000, 4000);
  // Finestra di grazia per una notifica che NON deve arrivare: se il worker
  // notificasse per errore, la riga apparirebbe entro pochi secondi dal done.
  await sleep(15000);
  // Silenzio onesto: nessuna riga sender_log nata dopo la publish staging.
  // Lo stack dev non spedisce mail spontanee — l'unica sorgente possibile
  // sarebbe la notifica erronea di questa generazione.
  const orphans = psql(`select count(*) from herald.sender_log where sent_at > '${watermark}'`);
  assert.equal(orphans, '0', `nessuna mail deve partire per generazioni senza destinatario — trovate ${orphans}`);
});

// ── Fase C: il config dichiara il default ratificato ────────────────────────

test('C1 — document_delivery_mode esiste seedato email-link: il default è forma dichiarata', async () => {
  const mode = psql(`select value from blaise.config_entries where key = 'document_delivery_mode'`);
  assert.equal(mode, 'email-link', `il default ratificato R.1 deve essere email-link, trovato: ${mode || '<assente>'}`);
});

// cleanup finale
test('Z9 — cleanup attori effimeri', async () => {
  if (globalThis.__t5Actor) {
    await destroyEphemeralActor(globalThis.__t5Actor).catch(() => {});
    globalThis.__t5Actor = null;
  }
  assert.ok(true);
});
