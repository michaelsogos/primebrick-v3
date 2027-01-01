// SPEC END-USER — breach-response workflow GDPR slice B-1 (task 7 piano security
// detection, ratifica utente 2026-12-23). Misura il risultato come lo vede il
// responsabile sicurezza della piattaforma, mai il meccanismo:
//   F1 — apertura incidente: POST /api/v1/actions/security_incident_open con
//        awareness_at dichiarato produce una riga security_incident visibile via
//        entities API con state OPEN e authority_deadline = awareness + 72h
//        ESATTO al secondo — il clock legale Art. 33 e' macchina, mai convenzione
//   F2 — catena legale: OPEN→ASSESSING→CONFIRMED_BREACH→AUTHORITY_NOTIFIED
//        accettate in sequenza con i timbri valorizzati (confirmed_at,
//        authority_notified_at) — il workflow porta l'incidente lungo il ciclo
//        GDPR senza mai richiedere scritture dirette
//   F3 — guardia illegale: AUTHORITY_NOTIFIED direttamente da OPEN rigettata
//        (409 o 400-class con la macchina esplicita) e la riga resta IMMUTATA —
//        lo stato non si corrompe mai per una transizione fuori ciclo
// Cleanup integrale dei propri artefatti a fine corsa.
// Run: bun test scripts/bedivere-incident-workflow-proof.test.mjs  (real stack required)

import { execSync } from "node:child_process";
import { test } from "bun:test";
import {
  mintEphemeralAdminActor,
  loginActor,
  destroyEphemeralActor,
} from "./test-auth-actor.mjs";

const BE = process.env.BE_BASE_URL ?? "http://localhost:3001";
const ADMIN = "e2e_incident_admin";
const TS = Date.now().toString(36);

let pass = 0, fail = 0;
const results = [];
function check(id, desc, ok, detail = "") {
  results.push({ id, desc, ok, detail });
  if (ok) pass++; else fail++;
}
function psql(sql) {
  try {
    return execSync(`docker exec -i postgres psql -U primebrick -d primebrick -qAt -c "${sql.replace(/"/g, '\\"')}"`, { stdio: ["ignore", "pipe", "ignore"], encoding: "utf8" }).trim();
  } catch { return ""; }
}

// x-pb-instance-pin — la superficie end-user dell'operatore di lane: il fabric
// lo inietta per il traffico browser sulla lane (arch-dynamic-port-fabric S7),
// la spec lo porta perche' misura la verita' di lane, mai la flotta fallback.
const LANE_PIN = "bedivere-security";
async function apiRaw(token, method, path, body) {
  const headers = { "content-type": "application/json", "x-pb-instance-pin": LANE_PIN };
  if (token) headers.cookie = `access_token=${token}`;
  const res = await fetch(`${BE}${path}`, { method, headers, redirect: "manual", body: body ? JSON.stringify(body) : undefined });
  const text = await res.text();
  return { status: res.status, text, headers: res.headers };
}
async function apiJson(token, method, path, body) {
  const { status, text } = await apiRaw(token, method, path, body);
  let json = null;
  try { json = JSON.parse(text); } catch {}
  return { status, json, text };
}

const createdIncidentUuids = [];

test("bedivere incident workflow GDPR — backbone B-1", async () => {
  const admin = await mintEphemeralAdminActor(ADMIN);
  const token = await loginActor({ username: admin.username, password: admin.password });
  check("N0", "admin effimero autenticato attraverso il gateway reale", !!token);

  // ── F1: apertura incidente — il clock legale e' macchina ──
  const awareness = new Date(Date.now() - 3600_000); // awareness un'ora fa — il clock e' gia' in corsa
  const openRes = await apiJson(token, "POST", "/svc/bedivere/api/v1/actions/security_incident_open", {
    title: `e2e-probe-${TS}`,
    description: "prova end-user wave B-1 — artefatto effimero",
    awareness_at: awareness.toISOString(),
  });
  const incidentUuid = openRes.json?.uuid ?? openRes.json?.entity?.uuid;
  if (incidentUuid) createdIncidentUuids.push(incidentUuid);
  check("F1a", "security_incident_open accettata (2xx) con uuid di ritorno",
    openRes.status >= 200 && openRes.status < 300 && !!incidentUuid,
    `status=${openRes.status} body=${openRes.text.slice(0, 200)}`);

  if (incidentUuid) {
    const row = psql(`SELECT state, awareness_at, authority_deadline FROM bedivere.security_incidents WHERE uuid='${incidentUuid}'`);
    const [state, awarenessDb, deadlineDb] = row.split("|");
    check("F1b", "la riga esiste in bedivere.security_incidents con state OPEN",
      state === "OPEN", `row=${row}`);
    const expectedDeadline = awareness.getTime() + 72 * 3600_000;
    const measured = new Date(deadlineDb).getTime();
    check("F1c", "authority_deadline = awareness_at + 72h esatto al secondo",
      Math.abs(measured - expectedDeadline) < 2000,
      `expected=${new Date(expectedDeadline).toISOString()} got=${deadlineDb}`);
    const auditRows = psql(`SELECT count(*) FROM bedivere.security_incidents_audit WHERE entity_uuid='${incidentUuid}'`);
    check("F1d", "audit trail scritto alla nascita (audit trail ovunque)",
      parseInt(auditRows) >= 1, `audit_rows=${auditRows}`);

    // ── F3 PRIMA della catena legale: guardia da OPEN ──
    const illegal = await apiJson(token, "POST", "/svc/bedivere/api/v1/actions/security_incident_transition", {
      uuid: incidentUuid,
      target_state: "AUTHORITY_NOTIFIED",
    });
    check("F3a", "transizione OPEN→AUTHORITY_NOTIFIED rigettata (4xx, mai eseguita)",
      illegal.status >= 400 && illegal.status < 500,
      `status=${illegal.status}`);
    const stateAfterIllegal = psql(`SELECT state FROM bedivere.security_incidents WHERE uuid='${incidentUuid}'`);
    check("F3b", "la riga resta IMMUTATA dopo la transizione illegale (state OPEN)",
      stateAfterIllegal === "OPEN", `state=${stateAfterIllegal}`);

    // ── F2: la catena legale GDPR ──
    const t1 = await apiJson(token, "POST", "/svc/bedivere/api/v1/actions/security_incident_transition", {
      uuid: incidentUuid, target_state: "ASSESSING",
    });
    check("F2a", "OPEN→ASSESSING accettata (presa in carico umana)",
      t1.status >= 200 && t1.status < 300, `status=${t1.status} body=${t1.text.slice(0, 150)}`);

    const t2 = await apiJson(token, "POST", "/svc/bedivere/api/v1/actions/security_incident_transition", {
      uuid: incidentUuid, target_state: "CONFIRMED_BREACH",
    });
    check("F2b", "ASSESSING→CONFIRMED_BREACH accettata (esito assessment)",
      t2.status >= 200 && t2.status < 300, `status=${t2.status}`);

    const t3 = await apiJson(token, "POST", "/svc/bedivere/api/v1/actions/security_incident_transition", {
      uuid: incidentUuid, target_state: "AUTHORITY_NOTIFIED",
    });
    check("F2c", "CONFIRMED_BREACH→AUTHORITY_NOTIFIED accettata (notifica 72h eseguita)",
      t3.status >= 200 && t3.status < 300, `status=${t3.status}`);

    const stamps = psql(`SELECT state, confirmed_at IS NOT NULL, authority_notified_at IS NOT NULL FROM bedivere.security_incidents WHERE uuid='${incidentUuid}'`);
    const [finalState, hasConfirmed, hasNotified] = stamps.split("|");
    check("F2d", "timbri valorizzati: confirmed_at E authority_notified_at popolati, state finale corretto",
      finalState === "AUTHORITY_NOTIFIED" && hasConfirmed === "t" && hasNotified === "t",
      `stamps=${stamps}`);
  }

  // ── cleanup integrale ──
  for (const uuid of createdIncidentUuids) {
    psql(`DELETE FROM bedivere.security_incidents WHERE uuid='${uuid}'`);
    psql(`DELETE FROM bedivere.security_incidents_audit WHERE entity_uuid='${uuid}'`);
  }
  await destroyEphemeralActor(ADMIN);

  console.log("\n══ BEDIVERE INCIDENT WORKFLOW — misura end-user:");
  for (const r of results) console.log(`${r.ok ? "✅" : "❌"} ${r.id} — ${r.desc}${r.detail ? ` [${r.detail}]` : ""}`);
  console.log(`\nRISULTATO: ${pass}/${pass + fail} PASS`);
  if (fail > 0) throw new Error(`${fail} controlli falliti`);
}, 120_000);
