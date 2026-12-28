// SPEC END-USER — self-heal del piano consumo SharedConfig (task 17 piano security):
// la verità che l'utente vede: un servizio che parte degradato (config non scaricata)
// GUARISCE DA SOLO — nessun restart, nessuna scrittura config — e la detection
// torna viva entro pochi minuti. L'incidente misurato in produzione-di-dev:
// mass-export detection morta 29+ ore dopo un boot race (ledger piano 2026-12-26).
//
//   N0 — witness non-vacuity: la riga security_mass_export_threshold ESISTE nel DB
//        (il dato c'è — è il piano di consumo che lo perde, mai il dato)
//   I1 — iniezione deterministica del boot degradato: lancelot (il responder
//        config.get) viene congelato (docker pause — zero perdita di stato),
//        crm viene riavviato mentre il responder è irraggiungibile → il boot
//        fetch di crm fallisce come nell'incidente reale; poi lancelot scongelato
//   M1 — GUARIGIONE: senza restart ulteriori e senza scritture config, entro la
//        finestra bounded un export reale >250 righe PRODUCE l'anomalia — la
//        detection è tornata viva da sola. PRE-FIX: mai (il polling esaurisce —
//        è il bug). POST-FIX: entro il reconcile adattivo
//   M2 — mai-blocco: durante TUTTA la prova l'export completa sempre 200 —
//        la detection non interferisce mai col flusso dati, in nessuno stato
//        di salute del piano config
// Cleanup: artefatti propri rimossi, stack lasciato sano e verificato.
//
// Run: bun test scripts/config-heal-proof.test.mjs  (real stack required)

import { execSync } from "node:child_process";
import { test } from "bun:test";
import {
  mintEphemeralAdminActor,
  loginActor,
  destroyEphemeralActor,
} from "./test-auth-actor.mjs";

const BE = process.env.BE_BASE_URL ?? "http://localhost:3001";
const ADMIN = "e2e_configheal_admin";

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
function docker(cmd, timeoutMs = 30000) {
  try {
    return { ok: true, out: execSync(`docker ${cmd}`, { stdio: ["ignore", "pipe", "pipe"], encoding: "utf8", timeout: timeoutMs }).trim() };
  } catch (e) {
    return { ok: false, out: String(e?.stderr ?? e).slice(0, 200) };
  }
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function apiRaw(token, method, path) {
  const headers = {};
  if (token) headers.cookie = `access_token=${token}`;
  const res = await fetch(`${BE}${path}`, { method, headers, redirect: "manual" });
  const text = await res.text();
  return { status: res.status, text };
}

function countAnomalies(actorUuid) {
  const out = psql(`select count(*) from bedivere.security_anomalies where anomaly_type='MASS_EXPORT' and actor='${actorUuid}'`);
  return parseInt(out || "0") || 0;
}

// attende che un log marker compaia nei log recenti del servizio — bounded
async function waitLog(service, marker, timeoutMs) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const res = docker(`logs ${service} --since 3m 2>&1`);
    if (res.ok && res.out.includes(marker)) return true;
    await sleep(2000);
  }
  return false;
}

async function run() {
  let admin = null, token = null, actorUuid = "";
  try {
    admin = await mintEphemeralAdminActor(ADMIN);
    token = await loginActor({ username: admin.username, password: admin.password });
  } catch (e) {
    check("AUTH", "harness auth: ephemeral admin minted + login", false, String(e).slice(0, 120));
    return;
  }
  check("AUTH", "harness auth: ephemeral admin minted + login", !!token, admin.username);

  // ── N0 — witness: il dato esiste, è il piano che lo perde ────────────────
  const row = psql("select value from system.config_entries where key='security_mass_export_threshold'");
  check("N0", "witness non-vacuity: security_mass_export_threshold esiste nel DB", row === "250", `value=${row || "missing"}`);

  actorUuid = psql(`select uuid from public.user_profiles where idp_username='${ADMIN}'`);

  // ── I1 — iniezione deterministica del boot degradato ─────────────────────
  // lancelot congelato (pause: zero perdita stato, istantaneo) → crm riavviato
  // col responder irraggiungibile → boot fetch fallita come l'incidente delle 29h
  const paused = docker("pause primebrick-lancelot-dev");
  check("I1a", "iniezione: lancelot congelato (responder config.get irraggiungibile)", paused.ok, paused.out.slice(0, 80));

  const restart = docker("restart primebrick-crm-dev", 60000);
  const crmBooted = await waitLog("primebrick-crm-dev", "Listening on http", 90000);
  const unpause = docker("unpause primebrick-lancelot-dev");
  check("I1b", "iniezione: crm riavviato durante il congelamento — boot degradato riprodotto", restart.ok && crmBooted, `restart=${restart.ok} booted=${crmBooted}`);
  check("I1c", "iniezione chiusa: lancelot scongelato — fabric di nuovo sana", unpause.ok, unpause.out.slice(0, 80));

  // attendi che lancelot sia di nuovo operativo come responder prima di misurare
  await waitLog("primebrick-lancelot-dev", "Listening on http", 60000).catch(() => {});

  // ── M1 — guarigione misurata come la vede l'utente: l'allarme torna ──────
  // polling bounded: ogni giro un export reale; l'anomalia appare solo se la
  // detection è viva — pre-fix non appare MAI (il bug), post-fix entro il reconcile
  let healed = false;
  let exportStatuses = [];
  const deadline = Date.now() + 200_000;
  while (Date.now() < deadline && !healed) {
    const exp = await apiRaw(token, "GET", "/svc/crm/api/v1/entities/customer/export?file_type=csv");
    exportStatuses.push(exp.status);
    if (countAnomalies(actorUuid) > 0) healed = true;
    if (!healed) await sleep(15_000);
  }
  check(
    "M1",
    "guarigione autonoma: senza restart e senza scritture config la detection torna viva — export produce l'anomalia",
    healed,
    `healed=${healed} window=200s`,
  );

  // ── M2 — mai-blocco: ogni export della prova è sempre completato ─────────
  const allOk = exportStatuses.length > 0 && exportStatuses.every((s) => s === 200);
  check(
    "M2",
    "mai-blocco: gli export completano sempre 200 in qualunque stato di salute del piano config",
    allOk,
    `statuses=${[...new Set(exportStatuses)].join(",")} n=${exportStatuses.length}`,
  );

  // ── cleanup integrale + verifica salute finale dello stack ───────────────
  try {
    if (actorUuid) {
      psql(`delete from bedivere.security_anomalies_audit where entity_uuid in (select uuid from bedivere.security_anomalies where anomaly_type='MASS_EXPORT' and actor='${actorUuid}')`);
      psql(`delete from bedivere.security_anomalies where anomaly_type='MASS_EXPORT' and actor='${actorUuid}'`);
    }
    if (admin) await destroyEphemeralActor(admin.username);
    const health = docker("ps --format {{.Names}}::{{.Status}} --filter name=primebrick-lancelot-dev --filter name=primebrick-crm-dev");
    console.log(`cleanup: artefatti rimossi — stack: ${health.out.replaceAll("\n", " | ").slice(0, 160)}`);
  } catch (e) {
    console.log(`cleanup warning: ${String(e).slice(0, 120)}`);
  }
}

// harness canonico bun test (task 16): la misura gira dentro la registration —
// il fallimento è un test failure reale, exit code onesto.
test("config-heal-proof — end-user", async () => {
  await run();
  results.forEach((r) => console.log(`${r.ok ? "✅" : "❌"} ${r.id} — ${r.desc}${r.detail ? `  [${r.detail}]` : ""}`));
  console.log(`${pass} pass / ${fail} fail`);
  if (fail > 0) throw new Error(`${fail} milestone(s) failed`);
}, 420000);
