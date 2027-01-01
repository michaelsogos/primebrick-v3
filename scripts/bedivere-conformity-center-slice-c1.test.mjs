// SPEC END-USER — conformity center SLICE-C WAVE C1: la rottura della catena
// audit diventa un allarme visibile in SECONDI, mai più sei settimane di silenzio.
// Design ratificato: arch-conformity-center.md SLICE-C DESIGN DEFINITIVO (2027-01-01,
// perimetro "dobbiamo fare tutto", rilevazione alla sorgente in DAL/SDK, mai
// scansione cross-schema).
//
// Misura il risultato come lo vede il compliance officer della piattaforma,
// mai il meccanismo. Lo scenario end-user è il disastro di dicembre rigiocato:
//
//   un deploy/deriva rompe la scrittura audit di una tabella (qui provocata
//   chirurgicamente: rename della audit table nel database dev) — l'operazione
//   utente deve SOPRAVVIVERE (la scrittura entità non muore mai per colpa
//   dell'audit) MA la piattaforma deve accorgersene subito:
//
//   D1 — la scrittura dell'entità riesce comunque (2xx): il fallimento audit
//        non uccide mai l'operazione di business — dottrina fire-and-forget
//        preservata nel piano operazioni
//   D2 — entro pochi secondi esiste in bedivere.security_anomalies una riga
//        anomaly_type=AUDIT_WRITE_FAILURE: il registro del lavoro la vede,
//        la postura la vede, l'operatore la prende in carico
//   D3 — l'evidenza è diagnostica e non-PII: porta schema+tabella, il servizio
//        che ha rilevato, il codice errore PG (42P01 = relation does not exist)
//        — mai valori di riga, mai contenuto utente
//   D4 — la severità è HIGH: una catena audit rotta è un'emergenza compliance,
//        non un rumore MEDIUM
//   N1 — nessuna anomalia AUDIT_WRITE_FAILURE esiste PRIMA della provocazione
//        (precondizione pulita — altrimenti la misura è ambigua)
//   N2 — la ripetizione non allaga: una seconda scrittura entro la finestra di
//        throttle NON produce una seconda riga (il conteggio resta 1 — la
//        soppressione è il loop-breaker che impedisce l'auto-inondazione:
//        l'insert della riga anomalia stessa audit-fallisce, e senza throttle
//        la piattaforma si scriverebbe anomalie all'infinito)
//
// Ripristino garantito in finally: la audit table torna al nome canonico
// qualunque cosa accada — il dev-stack non resta mai rotto.
//
// PRECONDIZIONE OPERATIVA: il brick bedivere-security deve essere stato
// ricreato da meno della finestra throttle (15 minuti) senza emissioni
// precedenti — il throttle è in-memory per processo. Nel loop RED→GREEN
// questo è vero per costruzione: ogni rebuild sdk/dal esige il recreate.
//
// Run: bun test scripts/bedivere-conformity-center-slice-c1.test.mjs  (real stack required)

import { test } from "bun:test";
import { execSync } from "node:child_process";
import {
  mintEphemeralAdminActor,
  loginActor,
  destroyEphemeralActor,
} from "./test-auth-actor.mjs";

const BE = process.env.BE_BASE_URL ?? "http://localhost:3001";
const ADMIN = "e2e_auditchain_admin";
const TS = Date.now().toString(36);

let pass = 0, fail = 0;
const results = [];
function check(id, desc, ok, detail = "") {
  results.push({ id, desc, ok, detail });
  if (ok) pass++; else fail++;
  console.log(`${ok ? "✅" : "❌"} ${id} — ${desc}${detail ? ` — ${detail}` : ""}`);
}
function psql(sql) {
  try {
    return execSync(`docker exec -i postgres psql -U primebrick -d primebrick -qAt -c "${sql.replace(/"/g, '\\"')}"`, { stdio: ["ignore", "pipe", "ignore"], encoding: "utf8" }).trim();
  } catch { return ""; }
}

const LANE_PIN = "bedivere-security";
async function apiJson(token, method, path, body) {
  const headers = { "content-type": "application/json", "x-pb-instance-pin": LANE_PIN };
  if (token) headers.cookie = `access_token=${token}`;
  const res = await fetch(`${BE}${path}`, { method, headers, redirect: "manual", body: body ? JSON.stringify(body) : undefined });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch {}
  return { status: res.status, json, text };
}

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

function countFailureAnomalies() {
  const out = psql(`SELECT count(*) FROM bedivere.security_anomalies WHERE anomaly_type = 'AUDIT_WRITE_FAILURE'`);
  return parseInt(out || "0", 10);
}

test("SLICE-C WAVE C1 — audit write failure diventa anomalia visibile in secondi", async () => {
  const createdUuids = [];
  let broken = false;
  try {
    const admin = await mintEphemeralAdminActor(ADMIN);
    const token = await loginActor({ username: admin.username, password: admin.password });
    check("D0", "admin effimero autenticato attraverso il gateway reale", !!token);

    // ── auto-heal: una run precedente morta a metà può aver lasciato la tabella rotta ──
    const leftover = psql(`SELECT count(*) FROM information_schema.tables WHERE table_schema='bedivere' AND table_name='security_anomalies_audit_broken'`);
    if (leftover === "1") {
      psql(`ALTER TABLE bedivere.security_anomalies_audit_broken RENAME TO security_anomalies_audit`);
      console.log("🔧 auto-heal: audit table ripristinata da residuo di run precedente");
    }

    // ── N1: precondizione pulita — zero anomalie AUDIT_WRITE_FAILURE pre-esistenti ──
    const before = countFailureAnomalies();
    check("N1", "nessuna anomalia AUDIT_WRITE_FAILURE pre-esistente (precondizione pulita)",
      before === 0, `count=${before}`);

    // ── la provocazione: la audit table sparisce (deriva deploy-era dicembre) ──
    const renameOut = psql(`ALTER TABLE bedivere.security_anomalies_audit RENAME TO security_anomalies_audit_broken`);
    const verifyGone = psql(`SELECT count(*) FROM information_schema.tables WHERE table_schema='bedivere' AND table_name='security_anomalies_audit'`);
    broken = verifyGone === "0";
    check("D0b", "provocazione piantata: security_anomalies_audit rinominata nel dev DB",
      broken, `verifyGone=${verifyGone}`);

    // ── D1: la scrittura entità attraversa l'API e deve riuscire comunque ──
    const postBody = {
      anomaly_type: "MASS_EXPORT",
      severity: "LOW",
      detected_at: new Date().toISOString(),
      actor: "machine:e2e-c1-probe",
      evidence: { probe: TS },
      service_code: "e2e-probe",
    };
    const wr = await apiJson(token, "POST", "/svc/bedivere/api/v1/entities/security_anomaly", { entity: postBody });
    const writtenUuid = wr.json?.uuid ?? wr.json?.entity?.uuid;
    if (writtenUuid) createdUuids.push(writtenUuid);
    check("D1", "la scrittura entità riesce (2xx) — il fallimento audit non uccide l'operazione",
      wr.status >= 200 && wr.status < 300 && !!writtenUuid,
      `status=${wr.status} body=${wr.text.slice(0, 180)}`);

    // ── D2: entro pochi secondi la riga AUDIT_WRITE_FAILURE esiste nel registro ──
    let found = null;
    const deadline = Date.now() + 20_000;
    while (Date.now() < deadline && !found) {
      const row = psql(`SELECT uuid || '|' || severity || '|' || coalesce(service_code,'') FROM bedivere.security_anomalies WHERE anomaly_type = 'AUDIT_WRITE_FAILURE' ORDER BY detected_at DESC LIMIT 1`);
      if (row) found = row;
      else await sleep(1000);
    }
    check("D2", "anomalia AUDIT_WRITE_FAILURE presente nel registro entro 20 secondi",
      !!found, `found=${found ?? "nessuna"}`);

    // ── D3: l'evidenza è diagnostica e non-PII ──
    if (found) {
      const evRaw = psql(`SELECT evidence::text FROM bedivere.security_anomalies WHERE anomaly_type = 'AUDIT_WRITE_FAILURE' ORDER BY detected_at DESC LIMIT 1`);
      let ev = {};
      try { ev = JSON.parse(evRaw); } catch {}
      check("D3a", "evidence porta schema+tabella della catena rotta",
        (ev.schema === "bedivere" || ev.table_schema === "bedivere") && (ev.table === "security_anomalies" || ev.table_name === "security_anomalies"),
        `evidence=${evRaw.slice(0, 200)}`);
      check("D3b", "evidence porta il codice errore PG diagnostico (42P01 relation-missing)",
        typeof ev.error_code === "string" && ev.error_code.length > 0,
        `error_code=${ev.error_code ?? "assente"}`);
      check("D3c", "evidence NON porta valori di riga né contenuto utente (solo dimensioni)",
        !evRaw.includes(TS) && !evRaw.includes("MASS_EXPORT") ,
        `leak-check su evidence`);
    } else {
      check("D3a", "evidence porta schema+tabella (skipped: anomalia assente)", false, "no row");
      check("D3b", "evidence porta error_code (skipped)", false, "no row");
      check("D3c", "evidence non-PII (skipped)", false, "no row");
    }

    // ── D4: severità HIGH — catena audit rotta è emergenza compliance ──
    if (found) {
      const sev = found.split("|")[1];
      check("D4", "la severità è HIGH (o superiore)", sev === "HIGH" || sev === "CRITICAL", `severity=${sev}`);
    } else {
      check("D4", "severità HIGH (skipped: anomalia assente)", false, "no row");
    }

    // ── N2: la ripetizione entro la finestra throttle NON allaga il registro ──
    if (found) {
      const wr2 = await apiJson(token, "POST", "/svc/bedivere/api/v1/entities/security_anomaly", { entity: { ...postBody, evidence: { probe: TS + "-second" } } });
      const secondUuid = wr2.json?.uuid ?? wr2.json?.entity?.uuid;
      if (secondUuid) createdUuids.push(secondUuid);
      await sleep(4000);
      const after = countFailureAnomalies();
      check("N2", "seconda scrittura rotta entro la finestra: il conteggio resta 1 (throttle loop-breaker)",
        after === 1, `count=${after}`);
    } else {
      check("N2", "throttle loop-breaker (skipped: prima anomalia assente)", false, "no row");
    }
  } finally {
    // ── ripristino garantito: la audit table torna al nome canonico ──
    if (broken) {
      psql(`ALTER TABLE bedivere.security_anomalies_audit_broken RENAME TO security_anomalies_audit`);
      const restored = psql(`SELECT count(*) FROM information_schema.tables WHERE table_schema='bedivere' AND table_name='security_anomalies_audit'`);
      console.log(`🔧 ripristino audit table: ${restored === "1" ? "OK" : "FALLITO — INTERVENTO MANUALE: ALTER TABLE bedivere.security_anomalies_audit_broken RENAME TO security_anomalies_audit"}`);
    }
    for (const u of createdUuids) psql(`DELETE FROM bedivere.security_anomalies WHERE uuid = '${u}'`);
    // le righe AUDIT_WRITE_FAILURE restano nel registro per evidenza della prova del 9 —
    // sono la dimostrazione end-user del detector, si cancellano solo le fixture della sonda.
    try { await destroyEphemeralActor(ADMIN); } catch {}
  }

  console.log(`\n══ SLICE-C C1: ${pass} pass, ${fail} fail`);
  if (fail > 0) throw new Error(`${fail} assertions failed`);
}, 60_000);
