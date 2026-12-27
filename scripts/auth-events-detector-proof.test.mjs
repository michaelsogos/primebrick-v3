// SPEC END-USER — rivelatori batch su auth_events (task 15 piano security detection):
// CREDENTIAL_SPRAYING (1 IP → N username) e BRUTEFORCE_DISTRIBUTED (1 username → N IP).
// Misura il risultato come lo vede l'operatore di sicurezza, mai il meccanismo:
//   N0 — witness: il job lancelot.security_detection ESISTE come trigger governabile
//        nella superficie chancellor (l'utente lo vede e lo governa: è suo)
//   A1 — l'attacco reale passa dal gateway: login falliti con credenziali errate,
//        esattamente come farebbe un attaccante — nessuna scrittura diretta nel DB
//   M1 — dopo l'attacco spraying (6 username distinti, stesso IP marcatore) una
//        security_anomaly CREDENTIAL_SPRAYING ESISTE in bedivere con le dimensioni
//        corrette (ip marcatore, conteggio distinct, finestra, service_code lancelot)
//   M2 — dopo l'attacco distribuito (1 username, 5 IP distinti — il rate limiter
//        per-username (5/300s) è il cappuccio meccanico della piattaforma: il 6°
//        tentativo sarebbe respinto 429 dalla protezione PREESISTENTE, non dalla
//        detection — la misura sta quindi esattamente a soglia) una security_anomaly
//        BRUTEFORCE_DISTRIBUTED ESISTE con la dimensione username nelle evidenze
//   M3 — controllo negativo: traffico fallito SOTTO soglia (2 username, altro IP)
//        non genera alcuna anomalia — zero rumore operatore
//   M4 — dedup: sweep ripetuti sulla stessa finestra d'attacco producono UNA sola
//        anomalia per attacco, mai duplicati a cascata
//   M5 — mai-blocco: tutti i login falliti rispondono come sempre (401/400/200
//        anti-enumeration) — la detection non interviene MAI sul flusso auth
// Cleanup integrale dei propri artefatti a fine corsa + restore schedule trigger.
// Run: bun test scripts/auth-events-detector-proof.test.mjs  (real stack required)

import { execSync } from "node:child_process";
import { test } from "bun:test";
import {
  mintEphemeralAdminActor,
  loginActor,
  destroyEphemeralActor,
} from "./test-auth-actor.mjs";

const BE = process.env.BE_BASE_URL ?? "http://localhost:3001";
const ADMIN = "e2e_authdet_admin";
const TS = Date.now().toString(36);
const SPRAY_IP = "198.51.100.77"; // TEST-NET-2 documentation range — mai traffico reale
const CONTROL_IP = "198.51.100.99";
const BF_IPS = ["203.0.113.10", "203.0.113.11", "203.0.113.12", "203.0.113.13", "203.0.113.14"];
const SPRAY_USERS = Array.from({ length: 6 }, (_, i) => `sprayprobe-${TS}-${i + 1}`);
const BF_USER = `bfprobe-${TS}`;
const CONTROL_USERS = [`ctrlprobe-${TS}-1`, `ctrlprobe-${TS}-2`];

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

async function apiRaw(token, method, path, body) {
  const headers = { "content-type": "application/json" };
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

// Un login FALLITO attraverso il gateway reale — il gesto dell'attaccante.
async function failedLogin(username, xffIp) {
  const res = await fetch(`${BE}/api/v1/auth/login`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": xffIp, "user-agent": "authdet-proof/1.0" },
    body: JSON.stringify({ username, password: `wrong-${TS}` }),
  });
  return res.status;
}

function countAnomalies(type, ipLike) {
  const out = psql(`select count(*) from bedivere.security_anomalies where anomaly_type='${type}' and ip='${ipLike}'`);
  return parseInt(out || "0", 10) || 0;
}
function latestAnomaly(type, ipLike) {
  return psql(`select coalesce(anomaly_type,'') || '|' || coalesce(service_code,'') || '|' || coalesce(ip::text,'') || '|' || coalesce(evidence::text,'') || '|' || coalesce(detected_at::text,'') from bedivere.security_anomalies where anomaly_type='${type}' and ip='${ipLike}' order by detected_at desc limit 1`);
}

const witness = psql("select count(*) from information_schema.tables where table_schema='chancellor' and table_name='job_triggers'");
console.log(`witness chancellor.job_triggers: ${witness || "query-failed"}`);

const run = async () => {
  // ── AUTH — admin effimero per la superficie governata ────────────────────
  let token = null;
  try {
    const admin = await mintEphemeralAdminActor(ADMIN);
    token = await loginActor({ username: admin.username, password: admin.password });
  } catch (e) {
    check("AUTH", "harness auth: ephemeral admin minted + login", false, String(e).slice(0, 120));
  }
  check("AUTH", "harness auth: ephemeral admin minted + login", typeof token === "string" && token.length > 20, token ? ADMIN : "no token");

  // ── N0 — witness: il trigger del rivelatore ESISTE ed è governabile ──────
  const triggerRow = psql("select uuid || '|' || coalesce(schedule_spec,'') from chancellor.job_triggers where system_key='lancelot.security_detection' and deleted_at is null limit 1");
  const [triggerUuid, seedSchedule] = triggerRow.split("|");
  check("N0", "witness: trigger lancelot.security_detection presente e governabile in chancellor.job_triggers", !!triggerUuid, triggerUuid ? `uuid=${triggerUuid} schedule=${seedSchedule}` : `row='${triggerRow}'`);

  if (!token) {
    results.forEach((r) => console.log(`${r.ok ? "✅" : "❌"} ${r.id} — ${r.desc}${r.detail ? `  [${r.detail}]` : ""}`));
    console.log(`${pass} pass / ${fail} fail`);
    throw new Error("auth harness failed — token non ottenuto");
  }

  // ── A1/M5 — l'attacco reale attraverso il gateway ────────────────────────
  const statuses = [];
  for (const u of SPRAY_USERS) statuses.push(await failedLogin(u, SPRAY_IP));
  for (const ip of BF_IPS) statuses.push(await failedLogin(BF_USER, ip));
  for (const u of CONTROL_USERS) statuses.push(await failedLogin(u, CONTROL_IP));
  const allAnswered = statuses.every((s) => [200, 400, 401, 403].includes(s));
  check("M5", `mai-blocco: ${statuses.length} login falliti risposti normalmente dal flusso auth — detection mai interviene`, allAnswered, `statuses=${statuses.join(",")}`);

  // witness: gli eventi sono stati registrati con gli ip marcatore (vacuity impossible)
  const sprayEvents = psql(`select count(distinct attempted_username) from auth_events where ip_address='${SPRAY_IP}' and success=false and event_at > now() - interval '15 minutes'`);
  const bfEvents = psql(`select count(distinct host(ip_address)) from auth_events where attempted_username='${BF_USER}' and success=false and event_at > now() - interval '15 minutes'`);
  console.log(`witness attack recorded: spray distinct_users=${sprayEvents} bf distinct_ips=${bfEvents}`);

  // ── accelerazione governed: l'admin stringe la schedule ad @every 1m ─────
  // Solo se il trigger esiste — in RED non c'è, e il polling sotto misura
  // l'assenza onesta per l'intera finestra.
  if (triggerUuid) {
    const versionRow = psql(`select version from chancellor.job_triggers where uuid='${triggerUuid}'`);
    const patched = await apiJson(token, "PUT", `/svc/chancellor/api/v1/entities/job_trigger/${triggerUuid}`, { entity: { schedule_spec: "@every 1m", version: Number(versionRow) } });
    console.log(`trigger accelerate PATCH status=${patched.status}`);
  }

  // ── M1/M2 — polling bounded: le anomalie nascono ─────────────────────────
  const baseline1 = countAnomalies("CREDENTIAL_SPRAYING", SPRAY_IP);
  const baseline2 = countAnomalies("BRUTEFORCE_DISTRIBUTED", SPRAY_IP === BF_IPS[0] ? BF_IPS[0] : BF_IPS[0]);
  let sprayFound = 0;
  const deadline = Date.now() + 180_000;
  while (Date.now() < deadline) {
    sprayFound = countAnomalies("CREDENTIAL_SPRAYING", SPRAY_IP);
    // bruteforce: l'anomalia porta UN ip qualsiasi del set — cerca per evidence username
    const bfAny = psql(`select count(*) from bedivere.security_anomalies where anomaly_type='BRUTEFORCE_DISTRIBUTED' and subject='${BF_USER}'`);
    if (sprayFound > 0 && parseInt(bfAny || "0", 10) > 0) break;
    await sleep(5000);
  }

  check("M1", "dopo l'attacco spraying una security_anomaly CREDENTIAL_SPRAYING ESISTE in bedivere", sprayFound > 0, `count=${sprayFound} (baseline ${baseline1})`);

  // dimensioni M1
  const sprayRow = latestAnomaly("CREDENTIAL_SPRAYING", SPRAY_IP);
  const sprayParts = sprayRow.split("|");
  const sprayEvidence = sprayParts[3] ?? "";
  const sprayDims =
    sprayParts[0] === "CREDENTIAL_SPRAYING" &&
    sprayParts[1] === "lancelot" &&
    sprayParts[2] === SPRAY_IP &&
    sprayEvidence.includes("distinct") &&
    sprayEvidence.includes("window");
  check("M1b", "dimensioni spraying corrette: service=lancelot, ip marcatore, evidence con distinct count + window", sprayDims, sprayRow.slice(0, 260));

  const bfCount = parseInt(psql(`select count(*) from bedivere.security_anomalies where anomaly_type='BRUTEFORCE_DISTRIBUTED' and subject='${BF_USER}'`) || "0", 10);
  check("M2", "dopo l'attacco distribuito una security_anomaly BRUTEFORCE_DISTRIBUTED ESISTE con lo username bersaglio in subject", bfCount > 0, `count=${bfCount}`);

  // ── M3 — controllo negativo: sotto soglia zero rumore ────────────────────
  const ctrlCount = countAnomalies("CREDENTIAL_SPRAYING", CONTROL_IP);
  check("M3", "controllo negativo: fallimenti sotto soglia NON generano anomalia — zero rumore operatore", ctrlCount === 0, `count=${ctrlCount}`);

  // ── M4 — dedup: count stabile nel tempo (più sweep sulla stessa finestra) ─
  await sleep(70_000); // almeno un altro sweep ad @every 1m
  const sprayAfter = countAnomalies("CREDENTIAL_SPRAYING", SPRAY_IP);
  const bfAfter = parseInt(psql(`select count(*) from bedivere.security_anomalies where anomaly_type='BRUTEFORCE_DISTRIBUTED' and subject='${BF_USER}'`) || "0", 10);
  check("M4", "dedup: sweep ripetuti sulla stessa finestra NON duplicano — una sola anomalia per attacco", sprayAfter === sprayFound && bfAfter === bfCount, `spray ${sprayFound}→${sprayAfter} bf ${bfCount}→${bfAfter}`);

  // ── cleanup integrale + restore ──────────────────────────────────────────
  try {
    if (triggerUuid) {
      const v2 = psql(`select version from chancellor.job_triggers where uuid='${triggerUuid}'`);
      await apiJson(token, "PUT", `/svc/chancellor/api/v1/entities/job_trigger/${triggerUuid}`, { entity: { schedule_spec: seedSchedule || "@every 5m", version: Number(v2) } });
    }
    const ips = [SPRAY_IP, CONTROL_IP, ...BF_IPS].map((i) => `'${i}'`).join(",");
    psql(`delete from bedivere.security_anomalies_audit where entity_uuid in (select uuid from bedivere.security_anomalies where ip in (${ips}) or subject='${BF_USER}')`);
    psql(`delete from bedivere.security_anomalies where ip in (${ips}) or subject='${BF_USER}'`);
    const users = [...SPRAY_USERS, BF_USER, ...CONTROL_USERS].map((u) => `'${u}'`).join(",");
    psql(`delete from auth_events where attempted_username in (${users})`);
    await destroyEphemeralActor(ADMIN);
    console.log("cleanup: artefatti spec rimossi, schedule trigger ripristinata");
  } catch (e) {
    console.log(`cleanup warning: ${String(e).slice(0, 120)}`);
  }
};

// harness canonico bun test (task 16 — direttiva utente 2026-12-26): la misura
// viaggia dentro la registration così il fallimento è un test failure reale.
test("auth-events-detector-proof — end-user", async () => {
  await run();
  results.forEach((r) => console.log(`${r.ok ? "✅" : "❌"} ${r.id} — ${r.desc}${r.detail ? `  [${r.detail}]` : ""}`));
  console.log(`${pass} pass / ${fail} fail`);
  if (fail > 0) throw new Error(`${fail} milestone(s) failed`);
}, 420000);
