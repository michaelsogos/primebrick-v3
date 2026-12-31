/**
 * tracing-e2e-proof — spec permanente della wave TRACING-E2E (direttiva utente 2026-12-31).
 *
 * Risultato END-USER codificato: una richiesta reale autenticata attraversa il
 * gateway dev e produce in OpenObserve UNA traccia completa: HTTP gateway → HTTP brick
 * → DB → NATS, con nomi canonici (lancelot, non primebrick-api) e service.instance.id
 * su ogni span. La sonda inietta il proprio traceparent W3C — la traccia nasce dal
 * client (semantica FE-origin) e la correlazione è per costruzione, mai euristica.
 *
 * Coreografia (era-Ory, flotta mista — misurata 2026-12-31):
 *   - auth: kratos+user_profiles fixture da host, login DENTRO la fabric contro
 *     lancelot-security (il gateway uat su 3001 è codice vecchio — romperebbe la
 *     propagazione al primo internalFetch; il dev gateway non pubblica porte host)
 *   - brick target: bedivere, pinned all'istanza dev bedivere-security — crm ha un
 *     debito di registrazione separato (REDUNDANT_NAV_SEED) e la flotta è mista
 *     uat/dev: il pinning è il meccanismo di piattaforma per questo, non un hack
 *
 * Misure:
 *   M1  create security_anomaly reale via dev gateway → 201 (il traffico esiste davvero)
 *   M2  la traccia col NOSTRO trace_id appare in OpenObserve entro 60s
 *   M3  span HTTP SERVER del servizio `lancelot` (mai primebrick-api) nella traccia
 *   M4  span HTTP SERVER del brick bedivere NELLA STESSA traccia (propagazione proxy)
 *   M5  almeno uno span db.system=postgresql nella stessa traccia (profondità DB)
 *   M6  span messaging (producer/consumer NATS) nella stessa traccia
 *   M7  ogni span della traccia porta service.instance.id non vuoto
 *   M8  nessuno span della traccia usa service_name primebrick-api
 *
 * RED misurato 2026-12-31 pre-implementazione: M1 PASS, M2-M7 FAIL, 2/8.
 */
import { randomBytes } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { mintOryEphemeralAdmin, destroyOryEphemeral } from './tracing-ory-auth.mjs';

const OO = 'http://100.119.124.7:30580';
const OO_AUTH = 'root@primebrick.local:Observability-banco-2026';
const RUN = Date.now().toString(36);
const results = [];
const rec = (id, ok, detail) => { results.push({ id, ok, detail }); console.log(`${ok ? 'PASS' : 'FAIL'} ${id} — ${detail}`); };

// traceparent W3C della sonda — la traccia nasce QUI, nel client
const traceId = randomBytes(16).toString('hex');
const spanId = randomBytes(8).toString('hex');
const traceparent = `00-${traceId}-${spanId}-01`;
console.log(`[probe] trace_id della sonda: ${traceId}`);

let actor;
try {
  actor = await mintOryEphemeralAdmin(RUN);
  const marker = `TRACEPROBE-${RUN}`;

  // M1 — traffico reale: login + create security_anomaly attraverso il gateway
  // DEV, traceparent iniettato — il fire avviene DENTRO la fabric (docker exec).
  const fire = spawnSync('docker', [
    'exec', 'bedivere-security', 'bun',
    '/mnt/host/d/git/primebrick/_lanes/security/primebrick-workspace/scripts/tracing-e2e-fire.mjs',
    actor.username, actor.password, traceparent, marker,
  ], { encoding: 'utf-8', timeout: 60000 });
  const fireOut = `${fire.stdout ?? ''}${fire.stderr ?? ''}`;
  const fireStatus = Number(fireOut.match(/fire-status=(\d+)/)?.[1] ?? 0);
  rec('M1', fireStatus === 201, `create security_anomaly via dev-gw → ${fireStatus} ${fireStatus !== 201 ? fireOut.slice(0, 160).replace(/\n/g, ' ') : '(created)'}`);

  // M2..M8 — la traccia in OpenObserve (attesa flush batch: polling 60s)
  let spans = [];
  const deadline = Date.now() + 60_000;
  while (Date.now() < deadline) {
    const nowUs = Date.now() * 1000;
    const startUs = nowUs - 10 * 60 * 1_000_000;
    const q = await fetch(`${OO}/api/default/_search?type=traces`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', Authorization: `Basic ${Buffer.from(OO_AUTH).toString('base64')}` },
      body: JSON.stringify({ query: { sql: `SELECT * FROM "default" WHERE trace_id='${traceId}'`, start_time: startUs, end_time: nowUs } }),
      signal: AbortSignal.timeout(12000),
    }).then((r) => r.json()).catch(() => null);
    spans = q?.hits ?? [];
    // Uscita a cascata completa: gli span del brick chiudono dopo quelli del
    // gateway e flussano in batch separati — fermarsi al primo batch misura
    // metà traccia (artefatto misurato 2026-12-31: 8 span lancelot-only, M4
    // falso-negativo). Il criterio è la presenza del brick, mai il conteggio.
    if (spans.some((s) => String(s.service_name ?? '').startsWith('bedivere'))) break;
    await new Promise((r) => setTimeout(r, 4000));
  }
  rec('M2', spans.length > 0, `spans nella traccia ${traceId.slice(0, 12)}…: ${spans.length}`);

  const svcOf = (s) => s.service_name ?? '';
  const names = new Set(spans.map(svcOf));
  const httpServer = spans.filter((s) => String(s.operation_name ?? '').includes('/entities/security_anomaly') || String(s.operation_name ?? '').includes('/svc/bedivere'));
  rec('M3', httpServer.some((s) => svcOf(s) === 'lancelot'), `span HTTP lancelot nella traccia: ${httpServer.some((s) => svcOf(s) === 'lancelot')} (servizi visti: ${[...names].join(',') || 'nessuno'})`);
  rec('M4', httpServer.some((s) => svcOf(s).startsWith('bedivere')), `span HTTP bedivere nella STESSA traccia: ${httpServer.some((s) => svcOf(s).startsWith('bedivere'))}`);
  rec('M5', spans.some((s) => (s.db_system ?? '') === 'postgresql' || String(s.operation_name ?? '').startsWith('db.')), `span db presenti: ${spans.filter((s) => (s.db_system ?? '') === 'postgresql').length}`);
  rec('M6', spans.some((s) => String(s.messaging_system ?? '') === 'nats' || String(s.operation_name ?? '').startsWith('nats.')), `span nats presenti: ${spans.filter((s) => String(s.operation_name ?? '').startsWith('nats.')).length}`);
  // OO flattens resource attributes col prefisso service_ — service.instance.id
  // atterra come service_service_instance_id (misurato 2026-12-31: popolato con
  // l'identità container, es. bedivere-security). Accetto entrambe le chiavi,
  // esigo il valore.
  const instOf = (s) => s.service_service_instance_id ?? s.service_instance_id ?? '';
  rec('M7', spans.length > 0 && spans.every((s) => instOf(s) !== ''), `service.instance.id su tutti gli span (mancanti: ${spans.filter((s) => !instOf(s)).length}/${spans.length})`);
  rec('M8', !names.has('primebrick-api'), `primebrick-api assente dai nomi servizio: ${!names.has('primebrick-api')}`);
} catch (err) {
  rec('ERR', false, `sonda rotta: ${err instanceof Error ? err.message : String(err)}`);
} finally {
  if (actor) await destroyOryEphemeral(actor).catch(() => {});
}
const fails = results.filter((r) => !r.ok);
console.log(`\n=== ${results.length - fails.length}/${results.length} PASS ===`);
process.exit(fails.length > 0 ? 1 : 0);
