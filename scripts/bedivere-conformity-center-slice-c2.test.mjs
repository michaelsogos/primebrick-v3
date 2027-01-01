// SPEC END-USER — conformity center SLICE-C WAVE C2: la sezione INTEGRITÀ E AUDIT
// viva nel centro conformità — il consumo del piano eventi, mai scansioni.
// Design ratificato: arch-conformity-center.md SLICE-C DESIGN DEFINITIVO
// (2027-01-01) wave C2 + census-closure C2 + refinement routing fallback.
//
// Misura il risultato come lo vede il compliance officer, mai il meccanismo.
// La catena rilevazione→evento è già provata verde da C1: qui la verità è
// "la postura e la pagina rendono lo stato integrità correttamente dal piano
// eventi". Le fixture entrano dal piano stesso — la entity API reale delle
// anomalie, lo stesso canale che il rivelatore consuma.
//
//   N1 — a registro pulito il controllo audit_write_failures è VERDE compresso
//        (zero anomalie untriaged = tutto in ordine, zero dettaglio)
//   N2 — la coverage a zero emissioni è onestamente NEUTRA — dichiara il
//        perimetro non dimostrato, mai un verde finto
//   F1 — la sezione integrity risponde 200 con i due controlli nel shape
//   F2 — una fixture AUDIT_WRITE_FAILURE untriaged la accende ROSSA: conteggio
//        untriaged +1 e la riga evidenza top-5 porta tabella/servizio/errore PG
//   F3 — la master accende la card integrità worst-case red con headline
//   F4 — routing dichiarativo: la fixture NON gonfia i bucket della sezione
//        sicurezza — il tipo vive in integrità, mai doppio conteggio
//   F5 — il gesto take_charge la sposta: untriaged torna al baseline, il bucket
//        in_carico la mostra in lavorazione
//   F6 — mark_resolved la fa uscire dai conteggi aperti — la storia resta nel
//        registro ma il rosso si spegne
//   F7 — coverage proof-positive: il service_code dell'emettitore appare nella
//        lista servizi che hanno dimostrato di riportare (ever-seen, sopravvive
//        alla risoluzione — la prova di cablaggio è storica)
//   F8 — la nav viva del brick porta la leaf conformity_integrity e la route
//        kind:page della sezione
//   F9 — il chunk remoto servito contiene la route integrity nel dispatch
//
// IGIENE FIXTURE: in questo database dev il tipo AUDIT_WRITE_FAILURE è nato
// ieri per provocazione di test (C1) — ogni riga preesistente è per costruzione
// un artefatto di test. La spec la rimuove all'avvio per misura deterministica
// e rimuove le proprie fixture alla fine. Se una regressione reale della
// piattaforma producesse una riga genuina a metà run, i conteggi fallirebbero
// rumorosamente — visibile, mai silenzioso.
//
// Run: bun test scripts/bedivere-conformity-center-slice-c2.test.mjs  (real stack required)

import { test } from "bun:test";
import { execSync } from "node:child_process";
import {
  mintEphemeralAdminActor,
  loginActor,
  destroyEphemeralActor,
} from "./test-auth-actor.mjs";

const BE = process.env.BE_BASE_URL ?? "http://localhost:3001";
const ADMIN = "e2e_integrity_admin";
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

async function integritySection(token) {
  return apiJson(token, "POST", "/svc/bedivere/api/v1/actions/conformity_posture", { section: "integrity" });
}
async function securitySection(token) {
  return apiJson(token, "POST", "/svc/bedivere/api/v1/actions/conformity_posture", { section: "security" });
}

test("SLICE-C WAVE C2 — la sezione integrità consuma il piano eventi", { timeout: 60_000 }, async () => {
  const fixtureAnomalyUuids = [];
  const createdEventUuids = [];
  try {
    const admin = await mintEphemeralAdminActor(ADMIN);
    const token = await loginActor({ username: admin.username, password: admin.password });
    check("F0", "admin effimero autenticato attraverso il gateway reale", !!token);

    // ── igiene fixture: il tipo è nato per provocazione test in dev — tabula rasa ──
    psql(`DELETE FROM bedivere.security_anomalies WHERE anomaly_type = 'AUDIT_WRITE_FAILURE'`);

    // ── N1/N2 baseline: registro pulito → verde compresso + coverage neutra ──
    const base = await integritySection(token);
    const baseCtrl = base.json?.controls?.audit_write_failures;
    const baseCov = base.json?.controls?.audit_coverage;
    check("F1", "la sezione integrity risponde 200 con entrambi i controlli nello shape",
      base.status === 200 && !!baseCtrl && !!baseCov,
      `status=${base.status} body=${base.text.slice(0, 200)}`);
    check("N1", "a registro pulito il controllo è VERDE compresso (zero untriaged)",
      baseCtrl?.state === "green" && Number(baseCtrl?.untriaged) === 0,
      `state=${baseCtrl?.state} untriaged=${baseCtrl?.untriaged}`);
    check("N2", "la coverage a zero emissioni è NEUTRA — perimetro non dimostrato, mai verde finto",
      !!baseCov && baseCov.state !== "green" && baseCov.state !== "red" && baseCov.demonstrated === false,
      `state=${baseCov?.state} demonstrated=${baseCov?.demonstrated}`);

    // ── baseline sicurezza per la prova di routing F4 ──
    const secBefore = await securitySection(token);
    const secUntriagedBefore = Number(secBefore.json?.anomalies?.untriaged?.total ?? -1);

    // ── la fixture entra dal piano eventi: entity API reale delle anomalie ──
    const fixtureBody = {
      anomaly_type: "AUDIT_WRITE_FAILURE",
      severity: "HIGH",
      detected_at: new Date().toISOString(),
      actor: "machine:e2e-c2-probe",
      subject: "bedivere.security_anomalies",
      service_code: "e2e-c2-probe",
      evidence: {
        schema: "bedivere",
        table: "security_anomalies",
        entity_class: "SecurityAnomalyEntity",
        action: "INSERT",
        error_code: "42P01",
        error_message: `relation bedivere.security_anomalies_audit does not exist [e2e-c2 ${TS}]`,
        suppressed_count: 0,
      },
    };
    const wr = await apiJson(token, "POST", "/svc/bedivere/api/v1/entities/security_anomaly", { entity: fixtureBody });
    const fixtureUuid = wr.json?.uuid ?? wr.json?.entity?.uuid;
    if (fixtureUuid) fixtureAnomalyUuids.push(fixtureUuid);
    check("F2a", "fixture AUDIT_WRITE_FAILURE scritta attraverso la entity API reale",
      wr.status >= 200 && wr.status < 300 && !!fixtureUuid, `status=${wr.status}`);

    // ── F2: la sezione accende il controllo ROSSO con evidenza riga-level ──
    const hot = await integritySection(token);
    const hotCtrl = hot.json?.controls?.audit_write_failures;
    check("F2b", "il controllo è ROSSO con untriaged=1",
      hotCtrl?.state === "red" && Number(hotCtrl?.untriaged) === 1,
      `state=${hotCtrl?.state} untriaged=${hotCtrl?.untriaged}`);
    const evRow = (hotCtrl?.evidence ?? []).find((e) => e.uuid === fixtureUuid);
    check("F2c", "l'evidenza top-5 porta la riga con tabella/servizio/errore PG",
      !!evRow && typeof evRow.error_code === "string" && evRow.error_code.length > 0
        && String(evRow.table ?? "").includes("security_anomalies")
        && evRow.service_code === "e2e-c2-probe",
      `row=${JSON.stringify(evRow ?? null).slice(0, 200)}`);

    // ── F3: la master accende la card integrità ──
    const master = await apiJson(token, "POST", "/svc/bedivere/api/v1/actions/conformity_posture", {});
    const integCard = master.json?.sections?.integrity;
    check("F3", "la master accende la card integrità worst-case red con headline e href",
      integCard?.state === "red" && typeof integCard?.headline === "string" && integCard.headline.length > 0
        && integCard.href === "/system/bedivere/conformity/integrity",
      `card=${JSON.stringify(integCard ?? null).slice(0, 180)}`);

    // ── F4: routing — la sicurezza NON conta la fixture ──
    const secAfter = await securitySection(token);
    const secUntriagedAfter = Number(secAfter.json?.anomalies?.untriaged?.total ?? -1);
    check("F4", "routing dichiarativo: i bucket sicurezza non si gonfiano — mai doppio conteggio",
      secUntriagedBefore >= 0 && secUntriagedAfter === secUntriagedBefore,
      `before=${secUntriagedBefore} after=${secUntriagedAfter}`);

    // ── F5: il gesto umano la prende in carico ──
    const tc = await apiJson(token, "POST", "/svc/bedivere/api/v1/actions/conformity_event_take_charge", {
      subject_type: "anomaly",
      subject_uuid: fixtureUuid,
      note: `e2e c2 probe ${TS}`,
    });
    const eventUuid = tc.json?.uuid ?? tc.json?.entity?.uuid;
    if (eventUuid) createdEventUuids.push(eventUuid);
    const inch = await integritySection(token);
    const inchCtrl = inch.json?.controls?.audit_write_failures;
    check("F5", "take_charge la sposta: untriaged a zero, in_carico la mostra in lavorazione",
      Number(inchCtrl?.untriaged) === 0 && Number(inchCtrl?.in_charge) === 1 && inchCtrl?.state !== "red",
      `untriaged=${inchCtrl?.untriaged} in_charge=${inchCtrl?.in_charge} state=${inchCtrl?.state}`);

    // ── F6: risolta — esce dai conteggi aperti ──
    if (eventUuid) {
      await apiJson(token, "POST", "/svc/bedivere/api/v1/actions/conformity_event_mark_resolved", { uuid: eventUuid, note: "risolta in probe c2" });
      const done = await integritySection(token);
      const doneCtrl = done.json?.controls?.audit_write_failures;
      check("F6", "risolta — fuori dai conteggi, il controllo torna VERDE",
        Number(doneCtrl?.untriaged) === 0 && Number(doneCtrl?.in_charge) === 0 && doneCtrl?.state === "green",
        `untriaged=${doneCtrl?.untriaged} in_charge=${doneCtrl?.in_charge} state=${doneCtrl?.state}`);
    } else {
      check("F6", "risolta — fuori dai conteggi", false, "eventUuid mancante — catena F5 rotta");
    }

    // ── F7: coverage proof-positive — ever-seen sopravvive alla risoluzione ──
    const covNow = (await integritySection(token)).json?.controls?.audit_coverage;
    const svcRow = (covNow?.services ?? []).find((s) => s.service_code === "e2e-c2-probe");
    check("F7", "la coverage elenca l'emettitore come dimostrato — la prova di cablaggio è storica",
      covNow?.demonstrated === true && !!svcRow,
      `demonstrated=${covNow?.demonstrated} services=${JSON.stringify(covNow?.services ?? []).slice(0, 160)}`);

    // ── F8: nav viva — leaf + route nella registrazione consumata dalla shell ──
    // il registry porta una riga per ISTANZA (fleet/lane/altre lane): la nav
    // della lane va misurata sulla riga della propria istanza pinnata.
    const regRow = psql(`SELECT endpoints::text FROM public.service_registry WHERE code = 'bedivere' AND instance_id = 'bedivere-security' ORDER BY updated_at DESC LIMIT 1`);
    const hasLeaf = regRow.includes("conformity_integrity") && regRow.includes("/system/bedivere/conformity/integrity");
    check("F8", "la nav viva del brick porta la leaf conformity_integrity e la route kind:page",
      hasLeaf, `navdoc len=${regRow.length} leaf=${regRow.includes("conformity_integrity")}`);

    // ── F9: il chunk remoto porta il dispatch integrity ──
    const chunk = await apiJson(token, "GET", "/svc/bedivere/api/v1/module-assets/compliance-pages.js");
    check("F9", "il chunk remoto servito contiene la route integrity nel dispatch PAGES",
      chunk.status === 200 && chunk.text.includes("/system/bedivere/conformity/integrity"),
      `status=${chunk.status} len=${chunk.text.length}`);

  } finally {
    for (const u of fixtureAnomalyUuids) psql(`DELETE FROM bedivere.security_anomalies WHERE uuid = '${u}'`);
    for (const u of createdEventUuids) psql(`DELETE FROM bedivere.conformity_events WHERE uuid = '${u}'`);
    try { await destroyEphemeralActor(ADMIN); } catch {}
    console.log(`\n══ SLICE-C C2: ${pass} pass, ${fail} fail`);
    if (fail > 0) process.exitCode = 1;
  }
});
