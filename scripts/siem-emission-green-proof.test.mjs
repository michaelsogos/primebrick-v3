// SPEC GREEN END-USER — emissione OCSF/OTLP dei security finding (TASK 6 piano
// security detection): un export REALE oltre soglia, eseguito attraverso il
// flusso asincrono governato P8 come lo compie l'utente, produce la catena
// completa misurata dal lato del security operator:
//   A1 — il POST export e' accettato (202) — il flusso documentale asincrono parte
//   M1 — la security_anomaly MASS_EXPORT ESISTE nell'evidence store interno
//        (detection reale della pull door machine-to-machine, mai simulata)
//   M2 — il finding OCSF Detection Finding (class_uid 2004) ESISTE in OpenObserve —
//        trasporto OTLP logs emissione→collector verificato sul dato reale
//   M3 — dedup immunity: UNA sola anomalia anche se il flusso impiega piu' sweep
// Cleanup: l'attore effimero e' distrutto a fine corsa; l'anomalia resta come
// evidenza (e' il prodotto del sistema, non un artefatto di test).
// La misura Wazuh (evento decodificato + finding autonomo del detector) e'
// eseguita dall'orchestratore via banco remoto — fuori da questo script per
// geometria di rete, ma parte integrante della spec.
// Run: bun test scripts/siem-emission-green-proof.test.mjs  (real stack required)

import { execSync } from "node:child_process";
import { test } from "bun:test";
import {
  mintEphemeralAdminActor,
  loginActor,
  destroyEphemeralActor,
} from "./test-auth-actor.mjs";

const BE = process.env.BE_BASE_URL ?? "http://localhost:3001";
const OO = process.env.OO_BASE_URL ?? "http://192.168.0.50:30580";
const OO_AUTH = "cm9vdEBwcmltZWJyaWNrLmxvY2FsOk9ic2VydmFiaWxpdHktYmFuY28tMjAyNg==";
const ADMIN = "e2e_siemgreen_admin";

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
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function ooSearch(sql, minutesBack = 10) {
  const now = Math.floor(Date.now() / 1000) * 1000000;
  const start = now - minutesBack * 60 * 1000000;
  const q = { query: { sql, start_time: start, end_time: now, from: 0, size: 5, sql_mode: "full" } };
  try {
    const res = await fetch(`${OO}/api/default/_search`, {
      method: "POST",
      headers: { "authorization": `Basic ${OO_AUTH}`, "content-type": "application/json" },
      body: JSON.stringify(q),
    });
    if (!res.ok) return [];
    const json = await res.json();
    return json.hits ?? [];
  } catch { return []; }
}

test("SPEC GREEN — export reale oltre soglia → anomalia interna + finding OCSF nel trasporto OTLP", async () => {
  const t0 = new Date().toISOString();
  console.log(`[spec] inizio ${t0}`);

  // attore admin effimero — il gesto dell'utente reale
  const admin = await mintEphemeralAdminActor(ADMIN);
  const token = await loginActor({ username: admin.username, password: admin.password });
  check("A0", "attore admin effimero attivo", !!token);
  if (!token) throw new Error("no token");

  // A1 — export reale via flusso asincrono governato: security_anomaly (56 righe,
  // soglia governed 50 nel window di test — il tuning e' dell'utente per costruzione)
  // — il gesto dell'operatore che esporta l'evidence di sicurezza
  const exp = await fetch(`${BE}/svc/bedivere/api/v1/entities/security_anomaly/export`, {
    method: "POST",
    headers: { "content-type": "application/json", cookie: `access_token=${token}` },
    body: JSON.stringify({ file_type: "csv" }),
  });
  const expText = await exp.text();
  check("A1", `POST export accettato (202) — got ${exp.status}`, exp.status === 202, expText.slice(0, 140));

  // M1 — l'anomalia MASS_EXPORT esiste nell'evidence store (poll 90s: il flusso
  // document generation → pull door → detection ha latenza di coda)
  let anomalyUuid = null;
  for (let i = 0; i < 18 && !anomalyUuid; i++) {
    await sleep(5000);
    anomalyUuid = psql(`select uuid from bedivere.security_anomalies where anomaly_type='MASS_EXPORT' and detected_at > '${t0}'::timestamptz - interval '2 minutes' order by detected_at desc limit 1`);
  }
  check("M1", "security_anomaly MASS_EXPORT esiste nell'evidence store", !!anomalyUuid, String(anomalyUuid));

  // evidence sanity — dimensioni reali
  if (anomalyUuid) {
    const ev = psql(`select evidence::text from bedivere.security_anomalies where uuid='${anomalyUuid}'`);
    console.log(`[spec] evidence: ${ev.slice(0, 200)}`);
  }

  // M2 — il finding OCSF nel trasporto: OpenObserve riceve il record con
  // class_uid 2004 e l'uuid dell'anomalia nel body (poll 60s — batch export)
  let ooHit = null;
  if (anomalyUuid) {
    for (let i = 0; i < 12 && !ooHit; i++) {
      await sleep(5000);
      const hits = await ooSearch(`SELECT body FROM "default" WHERE str_match(body, '${anomalyUuid}')`);
      if (hits.length) ooHit = hits[0];
    }
  }
  check("M2", "finding OCSF class_uid 2004 nel trasporto OTLP (OpenObserve)", !!ooHit, ooHit ? "uid nel body" : "assente");
  if (ooHit) {
    const body = String(ooHit.body ?? "");
    console.log(`[spec] body ocsf: ${body.slice(0, 260)}`);
    check("M2b", "body contiene class_uid 2004 e finding_info", body.includes('"class_uid":2004') && body.includes("finding_info"), body.slice(0, 100));
  }

  // M3 — dedup: una sola anomalia mass-export nella finestra
  const cnt = psql(`select count(*) from bedivere.security_anomalies where anomaly_type='MASS_EXPORT' and detected_at > '${t0}'::timestamptz - interval '2 minutes'`);
  check("M3", "una sola anomalia (dedup integrale)", cnt === "1", `count=${cnt}`);

  await destroyEphemeralActor(ADMIN);

  console.log("\n===== SPEC GREEN RESULT =====");
  for (const r of results) console.log(`${r.ok ? "PASS" : "FAIL"} ${r.id} — ${r.desc}${r.detail ? ` [${r.detail}]` : ""}`);
  console.log(`pass=${pass} fail=${fail}`);
  if (fail) throw new Error(`${fail} check(s) failed`);
}, 240_000);
