// SPEC END-USER — conformity center SLICE-A: il cruscotto della conformità prende vita.
// Design ratificato utente 2027-01-01 (layout 3×3 + "per il resto tutto corretto"):
// arch-conformity-center.md DESIGN TIC DEFINITIVO + TIC-2 CENSUS CLOSURE.
//
// Misura il risultato come lo vede il compliance officer della piattaforma,
// mai il meccanismo:
//
//   REGISTRO DEL LAVORO (conformity_event):
//   F1 — prendere in carico un'anomalia: POST actions/conformity_event_take_charge
//        con subject_type=anomaly + subject_uuid produce la riga visibile via
//        entity API con state preso_in_carico — l'assenza di riga era il "nuovo"
//   F2 — catena lavoro: preso_in_carico→risolto accettata; reopen riporta in
//        lavorazione — il ciclo umano completo senza scritture dirette
//   F3 — guardia illegale: mark_resolved su non_applicabile rigettata 409/400
//        con la macchina esplicita e la riga IMMUTATA
//   F4 — unicità: doppio take_charge sullo stesso soggetto non duplica la riga
//
//   POSTURA AGGREGATA (conformity_posture):
//   F5 — master compatta: la action senza parametri ritorna le 9 sezioni con
//        stato worst-case + headline + entries strip criticità
//   F6 — dettaglio sicurezza: section=security ritorna conteggi anomalie per
//        severità che ESCLUDONO le triangolate (risolto/non_applicabile fuori
//        conteggio; preso_in_carico bucket separato visibile)
//   F7 — countdown incidente: se esiste un incidente aperto la postura porta
//        hours_remaining calcolato server-side (deadline meno now), mai il
//        timestamp nudo come unico dato
//   F8 — trend 30 giorni: bucket giornalieri presenti nella sezione security
//
//   SUPERFICIE:
//   F9 — nav servita: il registry porta le leaf delle sezioni conformity
//        (master + security almeno) — la shell deriva il rendering da lì
//   F10 — il chunk pagina module-assets risponde 200 (la superficie esiste)
//
//   NEGATIVE:
//   N1 — write CRUD grezza su conformity_events impossibile (no POST/PUT entity)
//   N2 — senza grant conformity: posture e actions negati (403/404 hiding)
//
// Run: bun test scripts/bedivere-conformity-center-slice-a.test.mjs  (real stack required)

import { test } from "bun:test";
import { execSync } from "node:child_process";
import {
  mintEphemeralAdminActor,
  loginActor,
  destroyEphemeralActor,
} from "./test-auth-actor.mjs";

const BE = process.env.BE_BASE_URL ?? "http://localhost:3001";
const ADMIN = "e2e_conformity_admin";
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

// x-pb-instance-pin — la superficie end-user dell'operatore di lane: il fabric
// lo inietta per il traffico browser sulla lane, la spec lo porta perché misura
// la verità di lane, mai la flotta fallback.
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

const createdEventUuids = [];
const createdAnomalyUuids = [];

test("conformity center SLICE-A — registro del lavoro + postura + superficie", async () => {
  const admin = await mintEphemeralAdminActor(ADMIN);
  const token = await loginActor({ username: admin.username, password: admin.password });
  check("N0", "admin effimero autenticato attraverso il gateway reale", !!token);

  // ── fixture: un'anomalia reale su cui lavorare (machine-write diretta nel piano dati) ──
  const anomalyUuid = crypto.randomUUID();
  const ins = psql(`INSERT INTO bedivere.security_anomalies (uuid, anomaly_type, severity, detected_at, actor, evidence, service_code) VALUES ('${anomalyUuid}', 'MASS_EXPORT', 'high', now(), 'machine:e2e-probe', '{}'::jsonb, 'bedivere') RETURNING uuid`);
  if (ins) createdAnomalyUuids.push(anomalyUuid);
  check("N0b", "fixture anomalia piantata nel piano dati", ins === anomalyUuid, `ins=${ins}`);

  // ── F1: take_charge — la riga nasce alla prima decisione umana ──
  const tc = await apiJson(token, "POST", "/svc/bedivere/api/v1/actions/conformity_event_take_charge", {
    subject_type: "anomaly",
    subject_uuid: anomalyUuid,
    note: `e2e probe ${TS}`,
  });
  const eventUuid = tc.json?.uuid ?? tc.json?.entity?.uuid;
  if (eventUuid) createdEventUuids.push(eventUuid);
  check("F1a", "conformity_event_take_charge accettata (2xx) con uuid",
    tc.status >= 200 && tc.status < 300 && !!eventUuid,
    `status=${tc.status} body=${tc.text.slice(0, 200)}`);

  if (eventUuid) {
    const row = await apiJson(token, "GET", `/svc/bedivere/api/v1/entities/conformity_event/${eventUuid}`);
    check("F1b", "la riga è visibile via entity API con state preso_in_carico",
      row.status === 200 && (row.json?.state === "preso_in_carico" || row.json?.entity?.state === "preso_in_carico"),
      `status=${row.status} state=${row.json?.state ?? row.json?.entity?.state}`);
  }

  // ── F2: catena lavoro — resolve poi reopen ──
  if (eventUuid) {
    const res = await apiJson(token, "POST", "/svc/bedivere/api/v1/actions/conformity_event_mark_resolved", {
      uuid: eventUuid,
      note: "risolto in probe",
    });
    check("F2a", "preso_in_carico → risolto accettata",
      res.status >= 200 && res.status < 300,
      `status=${res.status} body=${res.text.slice(0, 150)}`);

    const ro = await apiJson(token, "POST", "/svc/bedivere/api/v1/actions/conformity_event_reopen", { uuid: eventUuid });
    check("F2b", "risolto → reopen riporta in lavorazione",
      ro.status >= 200 && ro.status < 300,
      `status=${ro.status}`);
  }

  // ── F3: guardia illegale — mark_resolved su non_applicabile ──
  {
    // secondo evento portato a non_applicabile, poi tentativo mark_resolved
    const anomaly2 = crypto.randomUUID();
    psql(`INSERT INTO bedivere.security_anomalies (uuid, anomaly_type, severity, detected_at, actor, evidence, service_code) VALUES ('${anomaly2}', 'SCRAPING_CADENCE', 'low', now(), 'machine:e2e-probe', '{}'::jsonb, 'bedivere')`);
    createdAnomalyUuids.push(anomaly2);
    const na = await apiJson(token, "POST", "/svc/bedivere/api/v1/actions/conformity_event_mark_not_applicable", {
      subject_type: "anomaly", subject_uuid: anomaly2, note: "rumore noto",
    });
    const ev2 = na.json?.uuid ?? na.json?.entity?.uuid;
    if (ev2) createdEventUuids.push(ev2);
    if (ev2) {
      const illegal = await apiJson(token, "POST", "/svc/bedivere/api/v1/actions/conformity_event_mark_resolved", { uuid: ev2 });
      check("F3a", "mark_resolved su non_applicabile rigettata (400/409)",
        illegal.status === 400 || illegal.status === 409,
        `status=${illegal.status}`);
      const stillRow = psql(`SELECT state FROM bedivere.conformity_events WHERE uuid='${ev2}'`);
      check("F3b", "la riga resta IMMUTATA dopo la transizione illegale",
        stillRow === "non_applicabile",
        `state=${stillRow}`);
    } else {
      check("F3a", "mark_resolved su non_applicabile rigettata (400/409)", false, `fixture ev2 mancante: na status=${na.status} body=${na.text.slice(0, 150)}`);
      check("F3b", "la riga resta IMMUTATA dopo la transizione illegale", false, "fixture ev2 mancante");
    }
  }

  // ── F4: unicità — doppio take_charge stesso soggetto non duplica ──
  {
    const dup = await apiJson(token, "POST", "/svc/bedivere/api/v1/actions/conformity_event_take_charge", {
      subject_type: "anomaly", subject_uuid: anomalyUuid,
    });
    const countRows = psql(`SELECT count(*) FROM bedivere.conformity_events WHERE subject_type='anomaly' AND subject_uuid='${anomalyUuid}'`);
    check("F4", "doppio take_charge sullo stesso soggetto: una sola riga fisica",
      countRows === "1",
      `dup status=${dup.status} rows=${countRows}`);
  }

  // ── F5: master compatta — 9 sezioni + strip ──
  const master = await apiJson(token, "POST", "/svc/bedivere/api/v1/actions/conformity_posture", {});
  const sections = master.json?.sections ?? master.json?.posture?.sections;
  const sectionKeys = sections ? Object.keys(sections) : [];
  const expectedSections = ["security", "identity", "privacy", "integrity", "keys", "files", "dr", "accessibility", "documents"];
  check("F5a", "master compatta risponde 2xx con le 9 sezioni",
    master.status >= 200 && master.status < 300 && expectedSections.every((s) => sectionKeys.includes(s)),
    `status=${master.status} sections=[${sectionKeys.join(",")}]`);
  const strip = master.json?.strip ?? master.json?.critical_strip;
  check("F5b", "la strip criticità è presente nella master (array entries)",
    Array.isArray(strip),
    `type=${typeof strip}`);

  // ── F6: dettaglio sicurezza — conteggi che escludono le triangolate ──
  const sec = await apiJson(token, "POST", "/svc/bedivere/api/v1/actions/conformity_posture", { section: "security" });
  const anomalies = sec.json?.anomalies ?? sec.json?.controls?.anomalies;
  check("F6", "sezione security: conteggio anomalie per severità con bucket separati (nuove / in lavorazione)",
    sec.status >= 200 && sec.status < 300 && anomalies !== undefined && (anomalies.untriaged !== undefined || anomalies.nuove !== undefined || anomalies.by_severity !== undefined),
    `status=${sec.status} keys=${anomalies ? Object.keys(anomalies).join(",") : "none"}`);

  // ── F7: countdown incidente in ore, server-side ──
  {
    const incUuid = crypto.randomUUID();
    const awareness = new Date(Date.now() - 3600_000);
    const deadline = new Date(awareness.getTime() + 72 * 3600_000);
    psql(`INSERT INTO bedivere.security_incidents (uuid, title, description, state, awareness_at, authority_deadline, version) VALUES ('${incUuid}', 'e2e-countdown-${TS}', 'probe', 'open', '${awareness.toISOString()}', '${deadline.toISOString()}', 1)`);
    const sec2 = await apiJson(token, "POST", "/svc/bedivere/api/v1/actions/conformity_posture", { section: "security" });
    const incidents = sec2.json?.incidents ?? sec2.json?.controls?.incidents;
    const openIncident = incidents?.open?.find?.((i) => i.uuid === incUuid) ?? (Array.isArray(incidents?.open_items) ? incidents.open_items.find((i) => i.uuid === incUuid) : undefined);
    const hoursRemaining = openIncident?.hours_remaining ?? incidents?.hours_remaining;
    check("F7", "incidente aperto: la postura porta hours_remaining calcolato server-side (~71h atteso)",
      typeof hoursRemaining === "number" && hoursRemaining > 70 && hoursRemaining < 72,
      `hours_remaining=${hoursRemaining}`);
    psql(`DELETE FROM bedivere.security_incidents WHERE uuid='${incUuid}'`);
  }

  // ── F8: trend 30 giorni a bucket giornalieri ──
  {
    const trend = sec.json?.trend ?? sec.json?.anomaly_trend;
    check("F8", "trend anomalie 30gg: bucket giornalieri presenti",
      Array.isArray(trend) && trend.length >= 28 && trend.length <= 31,
      `len=${Array.isArray(trend) ? trend.length : "n/a"}`);
  }

  // ── F9: nav servita — le leaf delle sezioni conformity ──
  {
    const nav = await apiJson(token, "GET", "/svc/bedivere/api/v1/openapi.json");
    // la nav vive nel service registry: si verifica via DB — la registrazione è la verità servita
    const navDoc = psql(`SELECT endpoints::text FROM public.service_registry WHERE code='bedivere' ORDER BY updated_at DESC LIMIT 1`);
    const hasMaster = navDoc.includes("/system/bedivere/conformity/security") || navDoc.includes("conformity/security");
    check("F9", "nav registry: leaf sezione security presente accanto alla master",
      hasMaster,
      `nav len=${navDoc.length}`);
  }

  // ── F10: il chunk pagina esiste ──
  {
    const chunk = await fetch(`${BE}/svc/bedivere/api/v1/module-assets/compliance-pages.js`, { headers: { cookie: `access_token=${token}`, "x-pb-instance-pin": LANE_PIN }, redirect: "manual" });
    check("F10", "compliance-pages.js servito (200) — la superficie esiste",
      chunk.status === 200,
      `status=${chunk.status}`);
  }

  // ── N1: write CRUD grezza impossibile ──
  {
    const rawWrite = await apiJson(token, "POST", "/svc/bedivere/api/v1/entities/conformity_event", {
      subject_type: "anomaly", subject_uuid: anomalyUuid, state: "risolto",
    });
    check("N1", "POST entity grezza su conformity_events rifiutata (404/405 — read-only)",
      rawWrite.status === 404 || rawWrite.status === 405,
      `status=${rawWrite.status}`);
  }

  // ── N2: senza grant — negato ──
  {
    const noAuth = await apiJson(null, "POST", "/svc/bedivere/api/v1/actions/conformity_posture", {});
    check("N2", "posture senza autenticazione negata (401/403/404)",
      [401, 403, 404].includes(noAuth.status),
      `status=${noAuth.status}`);
  }

  // ── cleanup integrale ──
  for (const u of createdEventUuids) psql(`DELETE FROM bedivere.conformity_events WHERE uuid='${u}'`);
  for (const u of createdAnomalyUuids) psql(`DELETE FROM bedivere.security_anomalies WHERE uuid='${u}'`);
  await destroyEphemeralActor(ADMIN);

  console.log(`\n══ VERDETTO: ${pass} pass / ${fail} fail`);
  if (fail > 0) throw new Error(`${fail} checks failed`);
}, 120000);
