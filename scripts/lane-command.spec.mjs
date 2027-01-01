#!/usr/bin/env node
/**
 * lane-command.spec.mjs — W-LANE.1 end-user contract: `dev-stack lane` is the
 * ONE governed way to boot a development brick instance, for every language.
 *
 * What the user sees, measurably:
 *
 *   1. REACHABILITY — the command answers at all. Before this wave the legacy
 *      argument validation ran before the lane intercept and killed every
 *      invocation with "unknown service(s): <slug>" — the documented example
 *      `dev-stack lane herald drivex` was dead on arrival and the fleet spec
 *      never exercised it (a closed door testing green).
 *   2. DOMAIN DIAGNOSTICS — unknown brick, missing slug, missing lane: each
 *      fails with its own honest error, never the argument-validation lie.
 *   3. PYTHON POSITIVE PATH — `dev-stack lane py_boilerplate py` produces the
 *      development instance: container boilerplate-py running, group
 *      prime-bricks-dev, ONE bind mount (the lane root at its byte-identical
 *      virtiofs path), zero published host ports, registered online with the
 *      bare service code — the same converged shape W-CONV.1 ratified, now
 *      through the v1.1 governed command instead of the dead legacy entry.
 *   4. REGRESSION — bare `start` still teaches, `start boilerplate` still
 *      refuses machine-dev (the remedy message points to the lane command).
 *
 * The verification container is a measurement load: destroyed in the SAME
 * spec run that creates it (the probe-dead lesson). The spec consumes the
 * dev-stack.mjs SIBLING to itself — the branch under test, never a stale copy.
 */

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const DEV_STACK = resolve(HERE, "dev-stack.mjs");
const CONTAINER = "py_boilerplate-py";

function docker(args, allowFail = false) {
  const r = spawnSync("docker", args, { encoding: "utf8", timeout: 30000, windowsHide: true });
  if (r.status !== 0 && !allowFail) throw new Error(`docker ${args[0]} rc=${r.status}: ${(r.stderr ?? "").slice(0, 200)}`);
  return (r.stdout ?? "").trim();
}
function psql(sql) {
  const r = spawnSync("docker", ["exec", "postgres", "psql", "-U", "primebrick", "-d", "primebrick", "-tA", "-c", sql], { encoding: "utf8", timeout: 20000 });
  return (r.stdout ?? "").trim();
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function laneCmd(args) {
  const r = spawnSync("node", [DEV_STACK, ...args], { encoding: "utf8", timeout: 120000, windowsHide: true });
  return { status: r.status, out: `${r.stdout ?? ""}${r.stderr ?? ""}` };
}

let passed = 0, failed = 0;
const failures = [];
async function check(name, fn) {
  try { await fn(); passed++; console.log(`  ok ${passed + failed}. ${name}`); }
  catch (e) { failed++; failures.push(`${name}: ${e.message}`); console.log(`  FAIL ${name} — ${e.message.split("\n")[0]}`); }
}

// probe-dead lesson: the measurement container dies in this same process,
// however the spec ends.
let containerAlive = false;
function cleanup() {
  if (containerAlive) {
    spawnSync("docker", ["rm", "-f", CONTAINER], { stdio: "pipe", windowsHide: true });
    containerAlive = false;
  }
}
process.on("exit", cleanup);
// idempotency: a pre-existing instance of the same name is dev-lane business —
// the lane command itself force-removes before creating, so no pre-clean here.

console.log("=== dev-stack lane command spec (W-LANE.1) ===");
console.log(`dev-stack under test: ${DEV_STACK}`);

// ── fase 1: raggiungibilità — la porta si apre ─────────────────────────────
await check("lane senza argomenti → errore d'uso onesto (mai 'unknown service(s)')", async () => {
  const r = laneCmd(["lane"]);
  assert.notEqual(r.status, 0, "atteso rifiuto");
  assert.ok(!r.out.includes("unknown service(s)"), `ancora la validazione legacy: ${r.out.slice(0, 120)}`);
  assert.ok(/uso:|usage/i.test(r.out), `messaggio d'uso mancante: ${r.out.slice(0, 160)}`);
});

await check("lane con brick ma senza slug → errore d'uso, mai validazione legacy", async () => {
  const r = laneCmd(["lane", "py_boilerplate"]);
  assert.notEqual(r.status, 0, "atteso rifiuto");
  assert.ok(!r.out.includes("unknown service(s)"), `ancora la validazione legacy: ${r.out.slice(0, 120)}`);
});

await check("lane con brick sconosciuto → errore di dominio con la lista dei noti", async () => {
  const r = laneCmd(["lane", "brickinventato", "xx"]);
  assert.notEqual(r.status, 0, "atteso rifiuto");
  assert.ok(/sconosciuto/.test(r.out), `diagnostica di dominio mancante: ${r.out.slice(0, 160)}`);
  assert.ok(!r.out.includes("unknown service(s)"), "validazione legacy ancora davanti");
});

await check("lane TS verso lane inesistente → rifiuto di dominio (prova che l'ordinamento è riparato: si arriva al controllo lane, non alla validazione argomenti)", async () => {
  const r = laneCmd(["lane", "herald", "zz-lane-inesistente"]);
  assert.notEqual(r.status, 0, "atteso rifiuto — la lane non esiste");
  assert.ok(!r.out.includes("unknown service(s)"), `dead-on-arrival ancora vivo: ${r.out.slice(0, 140)}`);
  assert.ok(/non contiene|RIFIUTO/.test(r.out), `diagnostica lane mancante: ${r.out.slice(0, 200)}`);
});

// ── fase 2: il cammino positivo python, end-to-end ─────────────────────────
await check("dev-stack lane py_boilerplate py → exit 0 e container in esecuzione", async () => {
  const r = laneCmd(["lane", "py_boilerplate", "py"]);
  if (r.status !== 0) throw new Error(`lane rc=${r.status}: ${r.out.slice(0, 300)}`);
  containerAlive = true;
  for (let i = 0; i < 40; i++) {
    const running = docker(["inspect", "-f", "{{.State.Running}}", CONTAINER], true);
    if (running === "true") return;
    await sleep(1000);
  }
  const logs = docker(["logs", "--tail", "15", CONTAINER], true) ?? "";
  throw new Error(`${CONTAINER} non in esecuzione entro 40s — log: ${logs.slice(-300)}`);
});

await check("FORMA: un solo bind mount lane→virtiofs, gruppo dev, zero porte host", async () => {
  const cfg = JSON.parse(docker(["inspect", CONTAINER]))[0];
  const binds = (cfg.Mounts ?? []).filter((m) => m.Type === "bind");
  assert.equal(binds.length, 1, `atteso 1 bind, trovati ${binds.length}: ${binds.map((b) => `${b.Source}->${b.Destination}`).join(" ; ")}`);
  assert.ok(binds[0].Source.replace(/\\/g, "/").includes("_lanes/py"), `il mount non e' la radice lane: ${binds[0].Source}`);
  assert.ok(/^\/mnt\/host\//.test(binds[0].Destination) || binds[0].Destination === "/ws", `destinazione non virtiofs/specchio: ${binds[0].Destination}`);
  assert.equal(cfg.Config?.Labels?.["com.docker.compose.project"], "prime-bricks-dev", "gruppo errato");
  const ports = cfg.HostConfig?.PortBindings ?? {};
  const published = Object.keys(ports).filter((k) => Array.isArray(ports[k]) && ports[k].length);
  assert.equal(published.length, 0, `porte host pubblicate: ${published.join(",")} — il traffico passa solo dal gateway`);
  // wave-6: the per-module brickstate volume is part of the converged lane
  // shape (arch-module-certification §2.6) — exactly one volume, keyed on the
  // module name, at the sdk-contract fixed path.
  const vols = (cfg.Mounts ?? []).filter((m) => m.Type === "volume");
  assert.equal(vols.length, 1, `atteso 1 volume brickstate, trovati ${vols.length}: ${vols.map((v) => v.Name).join(" ; ")}`);
  assert.equal(vols[0].Name, "primebrick-brickstate-py_boilerplate", `volume errato: ${vols[0].Name}`);
  assert.equal(vols[0].Destination, "/var/lib/primebrick/brick-state", `destinazione errata: ${vols[0].Destination}`);
});

await check("health intra-fabric 200 — il brick python boota nella forma lane", async () => {
  for (let i = 0; i < 30; i++) {
    const health = docker(["exec", CONTAINER, "python", "-c",
      "import urllib.request; print(urllib.request.urlopen('http://localhost:3020/health', timeout=5).status)"], true);
    if (health === "200") return;
    await sleep(1500);
  }
  throw new Error("health 200 mai raggiunto — il boot nella forma lane non regge");
});

await check("registrazione: riga online codice puro, instance=identita' parlante (hostname=nome container, dottrina instance-pin), advertise container-DNS", async () => {
  // contratto instance-identity: instance_id = os.hostname() = nome container
  // instance_id is the NATS-token-sanitized hostname BY CONTRACT
  // (instance-identity sanitize grammar, byte-exact TS mirror): non
  // [a-z0-9-] collapses to dash — py_boilerplate-py → py-boilerplate-py.
  const short = CONTAINER.toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/-{2,}/g, "-").replace(/^-+|-+$/g, "");
  let found = false;
  for (let i = 0; i < 20; i++) {
    const rows = psql("select instance_id from service_registry where code='py_boilerplate' and status='online'").split("\n").filter(Boolean);
    if (rows.includes(short)) { found = true; break; }
    await sleep(1500);
  }
  assert.ok(found, `istanza ${short} mai registrata online`);
  const url = psql(`select base_url from service_registry where code='py_boilerplate' and instance_id='${short}'`);
  assert.equal(url, `http://${CONTAINER}:3020`, `base_url ${url} — advertise errato`);
});

// ── fase 3: regressioni degli altri comandi ────────────────────────────────
await check("regressione: bare `start` stampa ancora la guida (mai effetti)", async () => {
  const r = laneCmd(["start"]);
  assert.ok(/--uat/.test(r.out), `guida --uat assente: ${r.out.slice(0, 160)}`);
  assert.ok(/lane <brick>/.test(r.out), `guida lane assente: ${r.out.slice(0, 160)}`);
});

await check("regressione: `start py_boilerplate` resta rifiutato — il rimedio punta al comando lane", async () => {
  const r = laneCmd(["start", "py_boilerplate"]);
  assert.notEqual(r.status, 0, "il rifiuto machine-dev deve restare");
  assert.ok(/lane <brick>/.test(r.out), `il rimedio deve insegnare il cammino lane: ${r.out.slice(0, 240)}`);
});

await check("regressione: `status` non muore per lo spostamento della validazione", async () => {
  const r = laneCmd(["status"]);
  assert.equal(r.status, 0, `status rc=${r.status}: ${r.out.slice(0, 200)}`);
});

// ── fase 4: la superficie di consumo — il rimedio insegnato deve funzionare ──
// cmdLane stampa "log: dev-stack logs <container> --follow" — ma il container di
// lane non e' nella tabella SERVICES: la validazione legacy uccideva la consultazione
// con "unknown service(s)" (seconda porta morta della stessa classe, misurata live
// 2026-12-28). logs/stop devono essere docker-aware per i container di lane/UAT.
await check("dev-stack logs <container lane> → exit 0, log docker reali del brick", async () => {
  const r = laneCmd(["logs", CONTAINER]);
  assert.equal(r.status, 0, `logs rc=${r.status}: ${r.out.slice(0, 200)}`);
  assert.ok(!r.out.includes("unknown service(s)"), "validazione legacy ancora davanti ai container");
  assert.ok(r.out.length > 20, "log vuoto — docker logs non consultato");
});

await check("dev-stack logs <nome inesistente> → rifiuto onesto, mai crash ne' successo vacuo", async () => {
  const r = laneCmd(["logs", "container-che-non-esiste-xyz"]);
  assert.notEqual(r.status, 0, "un nome che non e' ne' servizio ne' container deve fallire");
});

await check("dev-stack stop <container lane> → container fermo (poi la spec lo ricrea via lane per le prove successive)", async () => {
  const r = laneCmd(["stop", CONTAINER]);
  assert.equal(r.status, 0, `stop rc=${r.status}: ${r.out.slice(0, 200)}`);
  for (let i = 0; i < 15; i++) {
    const running = docker(["inspect", "-f", "{{.State.Running}}", CONTAINER], true);
    if (running === "false") return;
    await sleep(1000);
  }
  throw new Error("container ancora in esecuzione dopo stop");
});

await check("il cammino lane e' ricreabile dopo stop — lane command riparte pulito", async () => {
  const r = laneCmd(["lane", "py_boilerplate", "py"]);
  assert.equal(r.status, 0, `rilancio lane rc=${r.status}: ${r.out.slice(0, 200)}`);
  for (let i = 0; i < 40; i++) {
    const running = docker(["inspect", "-f", "{{.State.Running}}", CONTAINER], true);
    if (running === "true") return;
    await sleep(1000);
  }
  throw new Error("container non tornato in esecuzione dopo rilancio lane");
});

// ── fase 6: W-1.5 — la pulizia dei fossili machine-dev polyglot ─────────────
// Le entry SERVICES docker dei brick polyglot (boilerplate python, rs-boilerplate,
// py-dev-demo) erano irraggiungibili da v1.1 (il rifiuto machine-dev spara su
// qualunque entry .docker) e geometricamente stantie (/ws superato da virtiofs).
// Il contratto end-user della rimozione: il rifiuto dottrinale non degenera mai
// in "unknown service" (resta name-based sulla tavola brick), lo status non
// mostra piu' righe fossili, e le istanze lane restano VISIBILI — la macchina
// onesta non nasconde il brick di sviluppo che hai avviato.

await check("W-1.5: `start rs-boilerplate` resta rifiutato col rimedio lane — il rifiuto e' name-based, mai entry-based", async () => {
  const r = laneCmd(["start", "rs-boilerplate"]);
  assert.notEqual(r.status, 0, "il rifiuto machine-dev deve restare anche per il brick rust");
  assert.ok(/lane <brick>/.test(r.out), `il rimedio deve insegnare il cammino lane: ${r.out.slice(0, 240)}`);
  assert.ok(!/unknown service/.test(r.out), "mai degenerare in unknown-service — il brick esiste, e' la forma ad essere morta");
});

await check("W-1.5: lo status non mostra piu' righe fossili (py-dev-demo, rs-boilerplate, boilerplate legacy)", async () => {
  const r = laneCmd(["status"]);
  assert.equal(r.status, 0, `status rc=${r.status}`);
  // il perimetro del fossile e' la riga LEGACY della tabella (nome troncato a pad(12) + porta)
  // — la sezione lane puo' legittimamente mostrare `rs-boilerplate-rs`, l'istanza
  // viva della rs-lane: confonderla col fossile sarebbe un falso positivo onesto.
  assert.ok(!/py-dev-demo\s+:3019/.test(r.out), 'riga fossile py-dev-demo ancora presente');
  assert.ok(!/^\s*rs-boilerpla\s+:3021/m.test(r.out), 'riga fossile rs-boilerplate (tabella legacy) ancora presente');
  // la riga legacy boilerplate (quella della tabella SERVICES, formato `:3020 TRACKED`)
  // non deve piu' esistere — la visibilita' dell'istanza lane arriva dalla sezione
  // dedicata, mai dal wiring fossile
  const legacyRow = r.out.split("\n").find((l) => /^\s*boilerplate\s+:3020/.test(l));
  assert.ok(!legacyRow, `riga legacy boilerplate ancora presente: ${legacyRow}`);
});

await check("W-1.5: lo status mostra le istanze lane reali (gruppo prime-bricks-dev) — il brick di sviluppo avviato resta visibile", async () => {
  // l'istanza boilerplate-py e' viva per costruzione della spec stessa (check 15
  // l'ha ricreata) — lo status onesto la mostra col suo nome container reale.
  const r = laneCmd(["status"]);
  assert.equal(r.status, 0, `status rc=${r.status}`);
  assert.ok(/boilerplate-py/.test(r.out), `l'istanza lane viva non appare nello status — la rimozione dei fossili non deve nascondere i brick reali. Output:
${r.out.slice(0, 600)}`);
});

// ── esito ────────────────────────────────────────────────────────────────────
console.log(`\n=== esito: ${passed} ok, ${failed} falliti ===`);
if (failures.length) { for (const f of failures) console.log(`  FAIL — ${f}`); process.exit(1); }
console.log("comando lane raggiungibile e polyglot: PROVATO");
