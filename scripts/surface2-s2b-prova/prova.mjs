// surface2-s2b-prova — PROVA DEL 9 end-user della slice S2-B (distribuzione+seed lancelot).
// Il risultato come lo vede l'admin/piattaforma, mai il meccanismo:
//   P0 — le 14 righe config Surface-2 esistono e sono visibili dalla superficie admin reale
//   P1 — budget test 5 scritto via write-path admin REALE (PUT {entity}) → alice flooda 7
//        richieste authed su lancelot: TUTTE 200 (shadow) ma gli eventi rate_limit_would_block
//        compaiono nei log del servizio reale
//   P1b — gamba fleet NON-VACUA: carol flooda un endpoint CRM attraverso il gateway → gli
//        eventi would-block compaiono nei log di CRM (brick che non legge MAI il DB config —
//        il suo holder e' alimentato solo dalla distribuzione config.get via NATS reale)
//   P2 — flip enforce=true via write-path reale → bob flooda 8 su lancelot: [200×5, 429×3]
//        a caldo, nessun restart, Retry-After presente
//   P4 — restore: enforce=false + budget 600 (postura seedata), attori distrutti
// Volume calibrato: budget per-user — nessun impatto su altri utenti dello stack.
// Run: bun scripts/surface2-s2b-prova/prova.mjs  (real stack)

import { execSync } from "node:child_process";
import {
  mintEphemeralAdminActor,
  loginActor,
  destroyEphemeralActor,
} from "../test-auth-actor.mjs";

const BE = process.env.BE_BASE_URL ?? "http://localhost:3001";
const CRM_VIA_GW = `${BE}/svc/crm`;
const RUN = Math.random().toString(36).slice(2, 8);

let failures = 0;
function check(name, cond, evidence) {
  const mark = cond ? "✓" : "✗";
  if (!cond) failures++;
  console.log(`  ${mark} ${name} — ${evidence}`);
}
function hist(statuses) {
  const h = {};
  for (const s of statuses) h[s] = (h[s] ?? 0) + 1;
  return Object.entries(h).sort().map(([k, v]) => `${k}×${v}`).join(" ");
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function api(token, base, method, path, body) {
  const headers = {};
  if (token) headers.cookie = `access_token=${token}`;
  if (body !== undefined) headers["content-type"] = "application/json";
  const res = await fetch(`${base}${path}`, {
    method, headers, body: body !== undefined ? JSON.stringify(body) : undefined,
    redirect: "manual", signal: AbortSignal.timeout(15000),
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* html/empty */ }
  return { status: res.status, json, retryAfter: res.headers.get("retry-after") };
}

async function flood(token, base, path, n) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const r = await api(token, base, "GET", path);
    out.push({ status: r.status, retryAfter: r.retryAfter });
  }
  return out;
}

function dockerLogs(container, sinceSec) {
  try {
    return execSync(`docker logs ${container} --since ${sinceSec}s 2>&1`, { encoding: "utf8", maxBuffer: 32 * 1024 * 1024 });
  } catch (e) { return String(e.stdout ?? ""); }
}

console.log(`prova del 9 S2-B — run ${RUN}: mint attori effimeri (alice/bob/carol)`);
const actors = [];
async function mint(name) {
  const a = await mintEphemeralAdminActor(`${name}${RUN}`.slice(0, 40));
  actors.push(a.username);
  return loginActor({ username: a.username, password: a.password });
}

let aliceToken, bobToken, carolToken;
try {
  aliceToken = await mint("e2e_s2b_alice_");
  bobToken = await mint("e2e_s2b_bob_");
  carolToken = await mint("e2e_s2b_carol_");
} catch (e) {
  console.log(`FATAL harness auth: ${String(e).slice(0, 200)}`);
  process.exit(2);
}
const admin = aliceToken;

let points, enforce;
try {
  // ---------- P0 ----------
  console.log("\nP0 — le 14 righe Surface-2 sono visibili dalla superficie admin (entity list config_entry):");
  const list = await api(admin, BE, "GET", "/api/v1/entities/config_entry/list?limit=500");
  const items = list.json?.items ?? list.json?.rows ?? list.json?.data ?? [];
  const s2 = items.filter((r) => /^security_rate_limit_(authed|internal|webhook)/.test(r.key));
  check("14 righe Surface-2 presenti", s2.length === 14, `trovate ${s2.length}/14`);
  points = s2.find((r) => r.key === "security_rate_limit_authed_user_points");
  enforce = s2.find((r) => r.key === "security_rate_limit_authed_enforce");
  check("budget authed seedato 600 provisional", String(points?.value) === "600", `value=${points?.value}`);
  check("postura seedata shadow (enforce=false)", String(enforce?.value) === "false", `value=${enforce?.value}`);
  if (!points || !enforce) throw new Error("righe chiave non trovate — abort");

  // ---------- P1 — write-path reale: budget 5, alice flooda in shadow ----------
  console.log("\nP1 — scrittura admin reale budget=5 → alice flooda 7 in shadow (tutte 200, eventi would-block nei log):");
  const v1 = await api(admin, BE, "PUT", `/api/v1/entities/config_entry/${points.uuid}`, { entity: { ...points, value: "5" } });
  check("PUT budget=5 accettata", v1.status === 200, `status=${v1.status}`);
  await sleep(2000);

  const t0 = Date.now();
  const aliceFlood = await flood(aliceToken, BE, "/api/v1/entities/config_entry/list?limit=1", 7);
  const aliceStatuses = aliceFlood.map((x) => x.status);
  check("alice: zero blocchi in shadow", aliceStatuses.every((s) => s !== 429), hist(aliceStatuses));
  await sleep(1000);
  const logs1 = dockerLogs("primebrick-lancelot-dev", Math.ceil((Date.now() - t0) / 1000) + 8);
  const wb = (logs1.match(/rate_limit_would_block/g) ?? []).length;
  check("eventi rate_limit_would_block nei log lancelot", wb >= 2, `${wb} eventi (attesi ≥2: richieste 6-7)`);

  // ---------- P1b — gamba fleet non-vacua: carol via gateway → eventi nei log CRM ----------
  console.log("\nP1b — distribuzione fleet: carol flooda CRM via gateway in shadow → eventi would-block nei log di CRM:");
  await sleep(1500); // config.changed broadcast → crm refetch
  const t1 = Date.now();
  const carolFlood = await flood(carolToken, CRM_VIA_GW, "/api/v1/entities/contact_type/list?limit=1", 7);
  const carolStatuses = carolFlood.map((x) => x.status);
  check("carol: zero blocchi in shadow attraverso il gateway", carolStatuses.every((s) => s !== 429), hist(carolStatuses));
  await sleep(1000);
  const crmLogs = dockerLogs("primebrick-crm-dev", Math.ceil((Date.now() - t1) / 1000) + 8);
  const crmWb = (crmLogs.match(/rate_limit_would_block/g) ?? []).length;
  check("eventi rate_limit_would_block nei log CRM (prova distribuzione non-vacua)", crmWb >= 1, `${crmWb} eventi in crm`);

  // ---------- P2 — flip enforce=true a caldo ----------
  console.log("\nP2 — flip enforce=true via write-path reale → bob flooda 8: il blocco si accende a caldo:");
  const cur1 = await api(admin, BE, "GET", `/api/v1/entities/config_entry/${enforce.uuid}`);
  const enforceRow = cur1.json?.entity ?? cur1.json;
  const v2 = await api(admin, BE, "PUT", `/api/v1/entities/config_entry/${enforce.uuid}`, { entity: { ...enforceRow, value: "true" } });
  check("PUT enforce=true accettata", v2.status === 200, `status=${v2.status}`);
  await sleep(2000);

  const bobFlood = await flood(bobToken, BE, "/api/v1/entities/config_entry/list?limit=1", 8);
  const bobStatuses = bobFlood.map((x) => x.status);
  const first429 = bobStatuses.indexOf(429);
  check("bob: 200×5 poi 429×3 (budget fresco per-user)", first429 === 5 && bobStatuses.filter((s) => s === 429).length === 3,
    `${hist(bobStatuses)} primo429@${first429}`);
  const ra = bobFlood.find((x) => x.status === 429)?.retryAfter;
  check("429 porta Retry-After", ra !== null && ra !== undefined, `Retry-After=${ra}`);

  // ---------- P4 — restore ----------
  console.log("\nP4 — restore postura seedata (enforce=false, budget 600) con attore fresco:");
  const davidA = await mintEphemeralAdminActor(`e2e_s2b_david_${RUN}`.slice(0, 40));
  actors.push(davidA.username);
  const david = await loginActor({ username: davidA.username, password: davidA.password });
  const eCur = await api(david, BE, "GET", `/api/v1/entities/config_entry/${enforce.uuid}`);
  const eRow = eCur.json?.entity ?? eCur.json;
  const r1 = await api(david, BE, "PUT", `/api/v1/entities/config_entry/${enforce.uuid}`, { entity: { ...eRow, value: "false" } });
  check("restore enforce=false accettato", r1.status === 200, `status=${r1.status}`);
  const pCur = await api(david, BE, "GET", `/api/v1/entities/config_entry/${points.uuid}`);
  const pRow = pCur.json?.entity ?? pCur.json;
  const r2 = await api(david, BE, "PUT", `/api/v1/entities/config_entry/${points.uuid}`, { entity: { ...pRow, value: "600" } });
  check("restore budget=600 accettato", r2.status === 200, `status=${r2.status}`);
  await sleep(1500);
  const verify = await api(david, BE, "GET", "/api/v1/entities/config_entry/list?limit=500");
  const vitems = verify.json?.items ?? verify.json?.rows ?? verify.json?.data ?? [];
  const vp = vitems.find((r) => r.key === "security_rate_limit_authed_user_points");
  const ve = vitems.find((r) => r.key === "security_rate_limit_authed_enforce");
  check("budget ripristinato 600", String(vp?.value) === "600", `value=${vp?.value}`);
  check("enforce ripristinato false", String(ve?.value) === "false", `value=${ve?.value}`);
} finally {
  console.log("\ncleanup attori effimeri:");
  for (const u of actors) {
    try { await destroyEphemeralActor(u); console.log(`  ✓ ${u} distrutto`); }
    catch (e) { console.log(`  ✗ ${u}: ${String(e).slice(0, 80)}`); }
  }
}

console.log(failures === 0 ? "\nVERDETTO: PASS" : `\nVERDETTO: FAIL (${failures} check)`);
process.exit(failures === 0 ? 0 : 1);
