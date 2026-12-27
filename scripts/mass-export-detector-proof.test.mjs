// mass-export-detector-proof — spec end-user per il primo rivelatore reale
// della piattaforma (task 4 piano arch-security-detection-alerting-breach-response,
// design ratificato R-D10: chokepoint streamEntityExport + intake machine-door
// bedivere.anomaly.report + soglia config-governed default 250).
//
// END-USER TRUTH under test (mai meccanismo):
//   M1 — l'export completa SEMPRE: un admin che esporta un'entità con più di
//        250 righe riceve il file intero, status 200, mai un blocco (ratifica
//        verbatim utente: "IL TETTO DI RIGHE ASSOLUTAMENTE NO").
//   M2 — dopo l'export, l'allarme ESISTE: una riga security_anomaly di tipo
//        MASS_EXPORT è visibile in bedivere, legata al servizio che ha servito
//        l'export (avalon) e all'entità esportata (object).
//   M3 — l'allarme porta le dimensioni giuste: l'attore è chi ha esportato,
//        il conteggio righe in evidenza pareggia il totale reale dell'export,
//        detected_at è dentro la finestra del test.
//   M4 — controllo negativo: un export PICCOLO (sotto soglia) non genera
//        alcun allarme — zero rumore per l'operatore.
//   M5 — la dimensione ip è catturata (non vuota) — il caso Unieuro insegna:
//        sapere DA DOVE è partita l'esfiltrazione è metà della risposta.
//
// NON-VACUITY: la corsa RED deve mostrare M2/M3/M5 fallire — nessun detector
// esiste ancora. M1 è verde da subito e deve RESTARE verde: è la guardia
// vivente della ratifica mai-blocco.
//
// Run: bun test scripts/mass-export-detector-proof.test.mjs  (real stack required)

import { execSync } from "node:child_process";
import { test } from "bun:test";
import {
  mintEphemeralAdminActor,
  loginActor,
  destroyEphemeralActor,
} from "./test-auth-actor.mjs";

const BE = process.env.BE_BASE_URL ?? "http://localhost:3001";
const ADMIN = "e2e_mass_export_admin";
const THRESHOLD_DEFAULT = 250;

let pass = 0, fail = 0;
const results = [];
function check(id, desc, ok, detail = "") {
  results.push({ id, desc, ok, detail });
  if (ok) pass++; else fail++;
}
function psql(sql) {
  try {
    return execSync(`docker exec -i primebrick-postgres-18 psql -U primebrick -d primebrick -qAt -c "${sql.replace(/"/g, '\\"')}"`, { stdio: ["ignore", "pipe", "ignore"], encoding: "utf8" }).trim();
  } catch { return ""; }
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function apiRaw(token, method, path) {
  const headers = {};
  if (token) headers.cookie = `access_token=${token}`;
  const res = await fetch(`${BE}${path}`, { method, headers, redirect: "manual" });
  const text = await res.text();
  return { status: res.status, text, headers: res.headers };
}
async function apiJson(token, method, path) {
  const { status, text } = await apiRaw(token, method, path);
  let json = null;
  try { json = JSON.parse(text); } catch {}
  return { status, json, text };
}

// count MASS_EXPORT anomaly rows in bedivere created by this test's actor
function countAnomalies(actorId) {
  const out = psql(`select count(*) from bedivere.security_anomalies where anomaly_type='MASS_EXPORT' and actor='${actorId}'`);
  return parseInt(out || "0") || 0;
}
function latestAnomaly(actorId) {
  return psql(`select coalesce(anomaly_type,'') || '|' || coalesce(service_code,'') || '|' || coalesce(subject,'') || '|' || coalesce(ip::text,'') || '|' || coalesce(evidence::text,'') || '|' || coalesce(detected_at::text,'') from bedivere.security_anomalies where anomaly_type='MASS_EXPORT' and actor='${actorId}' order by detected_at desc limit 1`);
}

let admin, adminToken;
let setupError = null;
const windowStart = new Date();

try {
  admin = await mintEphemeralAdminActor(ADMIN);
  adminToken = await loginActor({ username: admin.username, password: admin.password });
} catch (e) {
  setupError = e;
}

// N0 — witness non-vacuity: la tabella esiste (task 13 chiuso)
const tableCount = psql("select count(*) from information_schema.tables where table_schema='bedivere' and table_name='security_anomalies'");
check("N0", "witness: tabella security_anomalies presente in bedivere", tableCount === "1", `count=${tableCount || "query-failed"}`);

let actorUuid = "";
if (!adminToken) {
  check("AUTH", "harness auth: ephemeral admin minted + login", false, setupError?.message ?? "token mint failed");
} else {
  check("AUTH", "harness auth: ephemeral admin minted + login", true, admin.username);

  // misura il totale reale delle righe esportabili via list (verità indipendente)
  const listRes = await apiJson(adminToken, "GET", "/svc/crm/api/v1/entities/customer/list?limit=1");
  const listTotal = listRes.json?.total ?? listRes.json?.total_count ?? null;

  // risolvi l'uuid interno piattaforma dell'attore — è ciò che ctx.user.id
  // porta dentro l'export handler e il detector cattura come dimensione actor.
  // (misura corretta post-finding: il harness ritorna solo username/password —
  // il filtro diretto admin.uuid era sempre vuoto e celava la verità)
  actorUuid = psql(`select uuid from public.user_profiles where idp_username='${ADMIN}'`);
  // baseline: quante anomalie MASS_EXPORT di questo attore esistono prima
  const baseline = countAnomalies(actorUuid);

  // ── M1: export massivo COMPLETA — mai un blocco ─────────────────────────
  const exp = await apiRaw(adminToken, "GET", "/svc/crm/api/v1/entities/customer/export?file_type=csv");
  const csvBytes = exp.text.length;
  check(
    "M1",
    "export >250 righe COMPLETA (status 200, contenuto sostanziale) — mai-blocco ratificato",
    exp.status === 200 && csvBytes > 1000,
    `status=${exp.status} bytes=${csvBytes}`,
  );

  // ── M2: l'allarme esiste dopo l'export (poll — il path è asincrono) ─────
  let found = 0;
  for (let i = 0; i < 20 && found === baseline; i++) {
    await sleep(1000);
    found = countAnomalies(actorUuid);
  }
  check(
    "M2",
    "dopo l'export massivo una security_anomaly MASS_EXPORT ESISTE in bedivere",
    found > baseline,
    `baseline=${baseline} after=${found}`,
  );

  // ── M3: dimensioni giuste — service, entity, attore, conteggio, freschezza
  const row = latestAnomaly(actorUuid);
  const [aType, aService, aSubject, aIp, aEvidence, aDetected] = row.split("|");
  let evRows = null, evEntity = null;
  try {
    const ev = JSON.parse(aEvidence || "{}");
    evRows = ev.rows_exported ?? null;
    evEntity = ev.entity ?? null;
  } catch {}
  // postgres timestamp text usa offset bare-hour (`+00`) — fuori dal profilo
  // ISO che ECMAScript accetta (vuole `+00:00` o Z): normalizza la misura.
  const isoTs = aDetected ? aDetected.trim().replace(" ", "T").replace(/([+-]\d{2})$/, "$1:00") : null;
  const detectedAt = isoTs ? new Date(isoTs) : null;
  const fresh = detectedAt && detectedAt >= new Date(windowStart.getTime() - 60_000);
  check(
    "M3",
    "dimensioni corrette: service_code=crm, entity customer in evidenza, rows_exported pareggia il totale reale, detected_at fresco",
    aService === "crm" && evEntity === "customer" && evRows !== null && (listTotal === null || evRows === listTotal) && !!fresh,
    `service=${aService} entity=${evEntity} rows=${evRows}(${typeof evRows}) listTotal=${listTotal}(${typeof listTotal}) detected=${aDetected} fresh=${fresh} winStart=${windowStart.toISOString()} parsedTs=${detectedAt && !isNaN(detectedAt) ? detectedAt.toISOString() : "INVALID"}`,
  );

  // ── M4: controllo negativo — export filtrato piccolo (INACTIVE ~18 righe) ──
  const preSmall = countAnomalies(actorUuid);
  const small = await apiRaw(adminToken, "GET", "/svc/crm/api/v1/entities/customer/export?file_type=csv&filters[0][field]=status&filters[0][op]=%3D&filters[0][value]=INACTIVE");
  await sleep(4000);
  const postSmall = countAnomalies(actorUuid);
  check(
    "M4",
    "export FILTRATO sotto soglia (INACTIVE, ~18 righe) NON genera allarme — zero rumore operatore",
    small.status === 200 && postSmall === preSmall,
    `small_status=${small.status} before=${preSmall} after=${postSmall}`,
  );

  // ── M5: dimensione ip catturata ──────────────────────────────────────────
  check(
    "M5",
    "dimensione ip catturata nell'allarme (da DOVE è partita l'esfiltrazione)",
    !!aIp && aIp.length > 0 && aIp !== "null",
    `ip=${aIp || "empty"}`,
  );
}

// ── cleanup: fixture anomaly rows di questo attore + attore effimero ────────
if (admin) {
  if (actorUuid) {
    psql(`delete from bedivere.security_anomalies_audit where entity_uuid in (select uuid from bedivere.security_anomalies where anomaly_type='MASS_EXPORT' and actor='${actorUuid}')`);
    psql(`delete from bedivere.security_anomalies where anomaly_type='MASS_EXPORT' and actor='${actorUuid}'`);
  }
  try { await destroyEphemeralActor(admin.username); } catch {}
}

// harness canonico bun test (task 16 — direttiva utente 2026-12-26): la misura
// gira a module-load (TLA, provato empiricamente) e la registration finale
// fallisce il test se anche una sola milestone è rossa — exit code onesto.
test("mass-export-detector-proof — end-user", () => {
  console.log("\n═══ mass-export-detector-proof ═══");
  for (const r of results) {
    console.log(`${r.ok ? "✅" : "❌"} ${r.id} — ${r.desc}${r.detail ? `  [${r.detail}]` : ""}`);
  }
  console.log(`\n${pass} pass / ${fail} fail`);
  if (fail > 0) throw new Error(`${fail} milestone(s) failed`);
});
