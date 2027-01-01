// SPEC END-USER — conformity center SLICE-C WAVE C3: l'allarme email automatico
// quando un'anomalia di sicurezza HIGH/CRITICAL entra nel registro.
// Design ratificato: arch-conformity-center.md wave C3 (2027-01-01) +
// census-closure C3 con ricevute file:line.
//
// Misura il risultato come lo vive il security admin, mai il meccanismo:
// un'anomalia critica nasce (dal piano eventi, la entity API reale — lo stesso
// canale che il rivelatore consuma) e la mail arriva. La catena misurata:
// insert security_anomaly → evento entità automatico → trigger wildcard →
// herald.notify → render template → trasporto provider → sender_log terminale.
// Il trasporto è il fake brevo governed (snapshot ciphertext/restore, mai
// clobberare il singleton di flotta — fake-brevo-provider-guard.mjs).
//
//   G1 — le due regole product-default esistono armate: system_key
//        herald.default.security_anomaly_{high,critical}, subject wildcard
//        events.bedivere.security_anomaly.>, recipients materializzati const
//   G2 — i trigger compilati vivono in chancellor.job_triggers: subject
//        wildcard, filter action=create + severity, target herald.notify
//   F1 — fixture CRITICAL via entity API → entro la finestra sender_log porta
//        la mail: template security_anomaly_raised, recipient about@primebrick.dev,
//        corpo interpolato col marker univoco dell'anomalia
//   F2 — il corpo porta i fatti di triage: tipo anomalia, severity, servizio,
//        errore PG — il security admin capisce SENZA aprire la console
//   F3 — il trasporto ha sparato davvero: il fake brevo ha ricevuto il POST
//        HTTP (la catena provider è reale, non un cortocircuito)
//   F4 — fixture HIGH → seconda mail indipendente (entrambe le classi coperte)
//   N1 — fixture LOW → NESSUNA mail entro la finestra — il filtro discrimina:
//        il rumore operativo non sveglia il security admin
//
// IGIENE FIXTURE: le anomalie fixture entrano col tipo AUDIT_WRITE_FAILURE —
// nato in dev per provocazione test (C1) — tabula rasa a inizio run come da
// contratto C2; le righe fixture e i sender_log prodotti vengono rimossi a
// fine run. Il provider brevo è ripristinato dal guard anche su failure.
//
// Run: bun test scripts/bedivere-conformity-center-slice-c3.test.mjs  (real stack required)
import { test } from "bun:test";
import assert from "node:assert/strict";
import { execSync } from "node:child_process";
import { createServer } from "node:http";
import { randomBytes } from "node:crypto";
import {
  mintEphemeralAdminActor,
  loginActor,
  destroyEphemeralActor,
} from "./test-auth-actor.mjs";
import { snapshotBrevoProvider, restoreBrevoProvider } from "./fake-brevo-provider-guard.mjs";

const BE = process.env.BE_BASE_URL ?? "http://localhost:3001";
const ADMIN = "e2e_c3_alarm_admin";
const TS = Date.now().toString(36);
const MARKER = `e2e-c3-${TS}`;
const LANE_PIN = "bedivere-security";
const WINDOW_MS = 25_000;

// Snapshot module-level: deve precedere SEMPRE il primo repoint (contratto guard).
const brevoProviderSnap = snapshotBrevoProvider();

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
async function apiJson(token, method, path, body) {
  const pin = path.includes("/svc/herald/") ? "herald-security" : LANE_PIN;
  const headers = { "content-type": "application/json", "x-pb-instance-pin": pin };
  if (token) headers.cookie = `access_token=${token}`;
  const res = await fetch(`${BE}${path}`, { method, headers, redirect: "manual", body: body ? JSON.stringify(body) : undefined });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch {}
  return { status: res.status, json, text };
}
async function startFakeBrevo() {
  const received = [];
  const server = createServer((req, res) => {
    if (req.method === "POST") {
      let body = "";
      req.on("data", (c) => (body += c));
      req.on("end", () => {
        let parsed;
        try { parsed = JSON.parse(body); } catch { parsed = body; }
        received.push({ url: req.url, body: parsed, at: Date.now() });
        res.writeHead(201, { "content-type": "application/json" });
        res.end(JSON.stringify({ messageId: `fake-${randomBytes(6).toString("hex")}` }));
      });
    } else {
      res.writeHead(200).end("{}");
    }
  });
  // 0.0.0.0 + host.docker.internal: herald vive in un container docker —
  // 127.0.0.1 dentro il container è il container stesso, mai l'host (misurato
  // probe2: trasporto mai raggiunto, righe failed). host.docker.internal
  // risolve 192.168.65.254 dal container — verificato live.
  await new Promise((r) => server.listen(0, "0.0.0.0", r));
  const port = server.address().port;
  return { port, url: `http://host.docker.internal:${port}`, received, close: () => new Promise((r) => server.close(r)) };
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
/** Poll finché la query non produce righe o scade la finestra. */
async function pollSql(sql, timeoutMs, stepMs = 1500) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const out = psql(sql);
    if (out) return out;
    await sleep(stepMs);
  }
  return "";
}

test("SLICE-C WAVE C3 — l'allarme email automatico sulle anomalie critiche", { timeout: 120_000 }, async () => {
  const fixtureUuids = [];
  let fake;
  let adminUsername;
  try {
    fake = await startFakeBrevo();
    const admin = await mintEphemeralAdminActor(ADMIN);
    adminUsername = admin.username;
    const adminToken = await loginActor({ username: admin.username, password: admin.password });
  check("F0", "admin effimero autenticato attraverso il gateway reale", !!adminToken);

  // ── repoint del singleton di flotta al fake trasporto — PUT governata con
  //    uuid+version (upsert posture del precedente herald-baptism: la riga
  //    brevo è unica per costruzione, mai duplicarla); il guard ripristina
  //    endpoint+ciphertext della stessa uuid a fine run ──
  const providerList = await apiJson(adminToken, "GET", "/svc/herald/api/v1/entities/provider/list?limit=10");
  const singleton = (providerList.json?.rows ?? []).find((r) => r.provider === "brevo");
  check("F0a", "singleton brevo di flotta censito", !!singleton, `rows=${(providerList.json?.rows ?? []).length}`);
  const providerWrite = await apiJson(adminToken, "PUT", `/svc/herald/api/v1/entities/provider/${singleton.uuid}`, {
    entity: {
      uuid: singleton.uuid,
      version: singleton.version,
      provider: "brevo",
      api_key: "fake",
      api_endpoint: fake.url,
      from_email: "c3-e2e@primebrick.local",
      from_name: "Primebrick C3 E2E",
    },
  });
  check("F0b", "provider ripuntato al fake trasporto attraverso la entity API governata",
    providerWrite.status === 200,
    `status=${providerWrite.status} body=${providerWrite.text.slice(0, 200)}`);

  // ── G1: le regole product-default esistono armate ──
  const rulesRows = psql(`SELECT system_key || '|' || event_subject || '|' || channel || '|' || template_code || '|' || recipients::text FROM herald.notification_rules WHERE system_key IN ('herald.default.security_anomaly_high','herald.default.security_anomaly_critical') AND deleted_at is null ORDER BY system_key`);
  const ruleLines = rulesRows.split("\n").filter(Boolean);
  check("G1a", "due regole product-default presenti (high + critical)",
    ruleLines.length === 2, `rows=${ruleLines.length}`);
  const highRule = ruleLines.find((l) => l.includes("security_anomaly_high"));
  check("G1b", "la regola high porta subject wildcard + channel email + template dedicato",
    !!highRule && highRule.includes("events.bedivere.security_anomaly.>") && highRule.includes("|email|security_anomaly_raised|"),
    highRule ? highRule.slice(0, 160) : "missing");
  check("G1c", "recipients materializzati const verso la mailbox dev (config sec_it_email risolta)",
    !!highRule && highRule.includes("about@primebrick.dev") && /"kind":\s*"const"/.test(highRule),
    highRule ? highRule.slice(-120) : "missing");

  // ── G2: i trigger compilati vivono nel piano job governato ──
  const trigRows = psql(`SELECT event_subject || '|' || target_subject || '|' || filter::text FROM chancellor.job_triggers WHERE event_subject='events.bedivere.security_anomaly.>' AND deleted_at is null ORDER BY filter::text`);
  const trigLines = trigRows.split("\n").filter(Boolean);
  check("G2a", "due trigger armati sul subject wildcard",
    trigLines.length === 2, `rows=${trigLines.length}`);
  const trigHigh = trigLines.find((l) => l.includes("HIGH"));
  check("G2b", "il trigger discrimina action=create + severity nel filter chiuso",
    !!trigHigh && trigHigh.includes("herald.notify") && trigHigh.includes("event.action") && trigHigh.includes("entity_diff.after.severity"),
    trigHigh ? trigHigh.slice(0, 220) : "missing");

  // ── igiene fixture: tabula rasa del tipo nato per test ──
  psql(`DELETE FROM bedivere.security_anomalies WHERE anomaly_type = 'AUDIT_WRITE_FAILURE'`);

  // ── F1: la fixture CRITICAL entra dal piano eventi reale ──
  const critBody = {
    anomaly_type: "AUDIT_WRITE_FAILURE",
    severity: "CRITICAL",
    detected_at: new Date().toISOString(),
    actor: "machine:e2e-c3-probe",
    subject: "crm.customers",
    service_code: "crm",
    evidence: {
      schema: "crm",
      table: "customers",
      entity_class: "CustomerEntity",
      action: "INSERT",
      error_code: "42P01",
      error_message: `relation crm.customers_audit does not exist [${MARKER}]`,
      suppressed_count: 0,
    },
  };
  const wrCrit = await apiJson(adminToken, "POST", "/svc/bedivere/api/v1/entities/security_anomaly", { entity: critBody });
  const critUuid = wrCrit.json?.uuid ?? wrCrit.json?.entity?.uuid;
  if (critUuid) fixtureUuids.push(critUuid);
  check("F1a", "fixture CRITICAL scritta attraverso la entity API reale",
    wrCrit.status >= 200 && wrCrit.status < 300 && !!critUuid, `status=${wrCrit.status}`);

  // ── la mail deve atterrare nel piano terminale entro la finestra ──
  // corpo letto a lunghezza piena: l'head boilerplate MJML consuma ~7KB —
  // un substring(1 for 4000) tronca PRIMA dei fatti interpolati (misurato
  // probe3: AUDIT_WRITE_FAILURE a posizione 7826) — falso negativo harness
  const logHit = await pollSql(
    `SELECT recipients::text || '§' || interpolated_sent_message FROM herald.sender_log WHERE interpolated_sent_message LIKE '%${MARKER}%' ORDER BY sent_at DESC LIMIT 1`,
    WINDOW_MS,
  );
  if (!logHit) {
    // diagnostica anti-cleanup: scarica ogni riga della finestra prima che il
    // finally la rimuova — l'evidenza sopravvive nell'output della run
    const dump = psql(`SELECT status || '|' || substring(coalesce(error_message,'-') from 1 for 90) FROM herald.sender_log WHERE sent_at > now() - interval '3 minutes' ORDER BY sent_at DESC LIMIT 6`);
    console.log(`  [diag] sender_log window rows: ${dump || "(none)"}`);
    const jr = psql(`SELECT substring(t.filter::text from 'CRITICAL|HIGH') || ':' || r.status FROM chancellor.job_runs r JOIN chancellor.job_triggers t ON t.uuid=r.trigger_uuid WHERE t.event_subject='events.bedivere.security_anomaly.>' AND r.created_at > now() - interval '3 minutes' LIMIT 6`);
    console.log(`  [diag] job_runs window: ${jr || "(none)"}`);
  }
  check("F1b", "sender_log porta la mail terminale col marker dell'anomalia entro la finestra",
    logHit.length > 0, logHit ? "atterrata" : `nessuna riga in ${WINDOW_MS / 1000}s`);
  check("F1c", "il recipient è la mailbox del security team dev",
    logHit.includes("about@primebrick.dev"), logHit.slice(0, 140));

  // ── F2: il corpo porta i fatti di triage leggibili senza console ──
  check("F2a", "il corpo interpola il tipo anomalia e la severity",
    logHit.includes("AUDIT_WRITE_FAILURE") && logHit.includes("CRITICAL"), "");
  check("F2b", "il corpo interpola il servizio e l'errore PG in evidenza",
    logHit.includes("crm") && logHit.includes("42P01"), "");
  check("F2c", "il corpo porta l'invito operativo al centro conformità (mai solo dati grezzi)",
    /conformit/i.test(logHit) || /integrity|integrit/i.test(logHit), "");

  // ── F3: il trasporto ha sparato davvero — il fake ha ricevuto il POST ──
  const hitTransport = fake.received.some((r) => JSON.stringify(r.body ?? {}).includes(MARKER));
  check("F3", "il trasporto provider ha ricevuto il POST reale col contenuto della mail",
    hitTransport, `received=${fake.received.length}`);

  // ── F4: fixture HIGH — la seconda classe coperta ──
  const MARKER_HIGH = `${MARKER}-high`;
  const highBody = { ...critBody, severity: "HIGH", evidence: { ...critBody.evidence, error_message: `relation crm.customers_audit does not exist [${MARKER_HIGH}]` } };
  const wrHigh = await apiJson(adminToken, "POST", "/svc/bedivere/api/v1/entities/security_anomaly", { entity: highBody });
  const highUuid = wrHigh.json?.uuid ?? wrHigh.json?.entity?.uuid;
  if (highUuid) fixtureUuids.push(highUuid);
  const logHigh = await pollSql(
    `SELECT uuid::text FROM herald.sender_log WHERE interpolated_sent_message LIKE '%${MARKER_HIGH}%' LIMIT 1`,
    WINDOW_MS,
  );
  check("F4", "anche la fixture HIGH produce la sua mail entro la finestra",
    logHigh.length > 0, logHigh ? "atterrata" : "assente");

  // ── N1: fixture LOW — il filtro discrimina, nessuna mail ──
  const MARKER_LOW = `${MARKER}-low`;
  const lowBody = { ...critBody, severity: "LOW", evidence: { ...critBody.evidence, error_message: `relation crm.customers_audit does not exist [${MARKER_LOW}]` } };
  const wrLow = await apiJson(adminToken, "POST", "/svc/bedivere/api/v1/entities/security_anomaly", { entity: lowBody });
  const lowUuid = wrLow.json?.uuid ?? wrLow.json?.entity?.uuid;
  if (lowUuid) fixtureUuids.push(lowUuid);
  check("N1a", "fixture LOW scritta (il registro la accoglie — solo l'allarme tace)",
    wrLow.status >= 200 && wrLow.status < 300 && !!lowUuid, `status=${wrLow.status}`);
  await sleep(12_000); // finestra onesta: la catena critical è atterrata in meno
  const logLow = psql(`SELECT count(*) FROM herald.sender_log WHERE interpolated_sent_message LIKE '%${MARKER_LOW}%'`);
  check("N1b", "NESSUNA mail per la fixture LOW — il rumore operativo non sveglia il security admin",
    logLow === "0", `rows=${logLow}`);
  } finally {
    restoreBrevoProvider(brevoProviderSnap); // il singleton di flotta sopravvive alla run — sempre
    for (const u of fixtureUuids) {
      psql(`DELETE FROM bedivere.security_anomalies WHERE uuid='${u}'`);
    }
    psql(`DELETE FROM herald.sender_log WHERE interpolated_sent_message LIKE '%${MARKER}%'`);
    if (adminUsername) await destroyEphemeralActor(adminUsername).catch(() => {});
    if (fake) await fake.close().catch(() => {});
  }
});
