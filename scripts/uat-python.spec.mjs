#!/usr/bin/env node
/**
 * uat-python.spec.mjs — W-UAT.1 end-user contract: the governed UAT pipeline
 * builds AND reconciles a python brick in production shape, through the same
 * four phases as every TypeScript brick.
 *
 * What the user sees, measurably:
 *
 *   dev-stack start --uat py_boilerplate
 *
 * must produce the container `py_boilerplate` — production shape as ratified:
 * ZERO bind mounts (the artifact is vendored INSIDE the image), zero published
 * host ports, group prime-bricks, restart unless-stopped — registered online
 * with the pure service code, answering health inside the fabric.
 *
 * The py_boilerplate python is laneOnly in the BRICKS table: never part of the
 * bare fleet build (the clone-source is not a UAT citizen, mirroring the TS
 * py_boilerplate absence) but explicitly targetable — which makes it the perfect
 * measurement subject: this spec exercises the FULL pipeline against it
 * without violating fleet doctrine.
 *
 * Measurement hygiene (probe-dead lesson): the verification container is
 * destroyed in the SAME spec run that creates it. The built image stays —
 * it is legitimate pipeline cache keyed by constellation, exactly like the
 * TS brick images: re-runs are cheap when nothing changed.
 *
 * The spec consumes the dev-stack.mjs SIBLING to itself — the branch under
 * test, never a stale copy.
 */

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const DEV_STACK = resolve(HERE, "dev-stack.mjs");
const CONTAINER = "py_boilerplate";

function docker(args, allowFail = false) {
  const r = spawnSync("docker", args, { encoding: "utf8", timeout: 60000, windowsHide: true });
  if (r.status !== 0 && !allowFail) throw new Error(`docker ${args[0]} rc=${r.status}: ${(r.stderr ?? "").slice(0, 200)}`);
  return (r.stdout ?? "").trim();
}
function psql(sql) {
  const r = spawnSync("docker", ["exec", "postgres", "psql", "-U", "primebrick", "-d", "primebrick", "-tA", "-c", sql], { encoding: "utf8", timeout: 20000 });
  return (r.stdout ?? "").trim();
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let passed = 0, failed = 0;
const failures = [];
async function check(name, fn) {
  try { await fn(); passed++; console.log(`  ok ${passed + failed}. ${name}`); }
  catch (e) { failed++; failures.push(`${name}: ${e.message}`); console.log(`  FAIL ${name} — ${e.message.split("\n")[0]}`); }
}

// probe-dead lesson: the measurement container dies in this same process.
let containerAlive = false;
function cleanup() {
  if (containerAlive) {
    spawnSync("docker", ["rm", "-f", CONTAINER], { stdio: "pipe", windowsHide: true });
    containerAlive = false;
  }
}
process.on("exit", cleanup);
// a same-named leftover from a previous interrupted measure is measurement
// garbage by construction — the py_boilerplate is never a fleet citizen.
docker(["rm", "-f", CONTAINER], true);

console.log("=== dev-stack UAT pipeline — python brick spec (W-UAT.1) ===");
console.log(`dev-stack under test: ${DEV_STACK}`);

// Anti-vacuita' cold-build (lezione misurata W-1.4: una chiave costellazione
// invariata rende il build path invisibile — la spec passava verde sul cache
// hit mentre il dispatch era rotto per costruzione). L'immagine va giu' PRIMA
// della corsa: il cammino di build e' sempre esercitato, mai ereditato.
// Il check 8 misura comunque l'idempotenza — la SECONDA corsa deve colpire cache.
for (const img of docker(["images", "--format", "{{.Repository}}:{{.Tag}}"], true).split("\n").filter((i) => i.startsWith("primebrick-boilerplate:uat-"))) {
  docker(["rmi", "-f", img], true);
  console.log(`immagine ${img} rimossa — cold build forzato: il build path e' sempre misurato`);
}
// W-PILOT.1: anche la base image va giu' — la pipeline DEVE ricostruirla come
// dipendenza del brick build (il brick e' FROM python-brick-runtime). Se la
// machinery non la ricostruisce, la pipeline fallisce e la spec e' rossa:
// il cammino base-image e' sempre esercitato, mai ereditato.
for (const img of docker(["images", "--format", "{{.Repository}}:{{.Tag}}"], true).split("\n").filter((i) => i.startsWith("primebrick/python-brick-runtime:"))) {
  docker(["rmi", "-f", img], true);
  console.log(`base image ${img} rimossa — la pipeline la ricostruisce o muore`);
}

await check("dev-stack start --uat py_boilerplate → pipeline exit 0 con fasi visibili", async () => {
  const r = spawnSync("node", [DEV_STACK, "start", "--uat", "py_boilerplate"], { encoding: "utf8", timeout: 900000, windowsHide: true });
  const out = `${r.stdout ?? ""}${r.stderr ?? ""}`;
  if (r.status !== 0) throw new Error(`pipeline rc=${r.status}: ${out.slice(-500)}`);
  assert.ok(/py_boilerplate/.test(out), "il brick non appare nella corsa");
  assert.ok(/riconciliazione|creato|conforme/.test(out), "fase reconcile mai raggiunta");
  containerAlive = true;
}, 900000);

await check("immagine production-shape presente: primebrick-boilerplate:uat-<chiave>", async () => {
  const imgs = docker(["images", "--format", "{{.Repository}}:{{.Tag}}"], true).split("\n")
    .filter((i) => i.startsWith("primebrick-boilerplate:uat-"));
  assert.ok(imgs.length > 0, "nessuna immagine uat per py_boilerplate — la build non e' avvenuta");
});

await check("FORMA PRODUZIONE: zero bind mount, zero porte host, gruppo prime-bricks, restart unless-stopped", async () => {
  const cfg = JSON.parse(docker(["inspect", CONTAINER]))[0];
  const binds = (cfg.Mounts ?? []).filter((m) => m.Type === "bind");
  assert.equal(binds.length, 0, `bind mount in forma produzione: ${binds.map((b) => `${b.Source}->${b.Destination}`).join(" ; ")} — l'artefatto deve essere vendored DENTRO l'immagine`);
  assert.equal(cfg.Config?.Labels?.["com.docker.compose.project"], "prime-bricks", "gruppo errato — atteso prime-bricks (UAT), non dev");
  const ports = cfg.HostConfig?.PortBindings ?? {};
  const published = Object.keys(ports).filter((k) => Array.isArray(ports[k]) && ports[k].length);
  assert.equal(published.length, 0, `porte host pubblicate: ${published.join(",")}`);
  assert.equal(cfg.HostConfig?.RestartPolicy?.Name, "unless-stopped", "restart policy errata");
});

await check("container in esecuzione e health intra-fabric 200", async () => {
  for (let i = 0; i < 40; i++) {
    const running = docker(["inspect", "-f", "{{.State.Running}}", CONTAINER], true);
    if (running === "true") {
      const health = docker(["exec", CONTAINER, "python", "-c",
        "import urllib.request; print(urllib.request.urlopen('http://localhost:3020/health', timeout=5).status)"], true);
      if (health === "200") return;
    }
    await sleep(1500);
  }
  const logs = docker(["logs", "--tail", "15", CONTAINER], true) ?? "";
  throw new Error(`health 200 mai raggiunto — log: ${logs.slice(-400)}`);
});

await check("registrazione: riga online codice PURO, instance=identita' parlante stabile (hostname=nome brick, dottrina instance-pin 2026-12-28), advertise container-DNS produzione", async () => {
  // contratto instance-identity: l'sdk registra os.hostname() — il dev-stack
  // pone --hostname=nome-container, quindi l'istanza e' il NOME parlante stabile
  // a ricreazione (dev-stack-uat.mjs:462-466), mai piu' il container id effimero.
  const short = CONTAINER;
  let found = false;
  for (let i = 0; i < 20; i++) {
    const rows = psql("select instance_id from service_registry where code='py_boilerplate' and status='online'").split("\n").filter(Boolean);
    if (rows.includes(short)) { found = true; break; }
    await sleep(1500);
  }
  assert.ok(found, `istanza ${short} mai registrata online`);
  const url = psql(`select base_url from service_registry where code='py_boilerplate' and instance_id='${short}'`);
  assert.equal(url, `http://${CONTAINER}:3020`, `base_url ${url} — atteso http://py_boilerplate:3020`);
});

await check("artefatto cucitura-pip: ZERO source tree primebrick in /app/libs — l'autore esterno non ha i sorgenti, installa da pip", async () => {
  const probe = docker(["exec", CONTAINER, "python", "-c",
    "import os; print(os.path.isdir('/app/libs'), os.path.exists('/app/libs/sdk/src/primebrick_sdk/create_microservice.py') if os.path.isdir('/app/libs') else False)"], true);
  assert.equal(probe, "False False", `source tree lib ancora presenti: ${probe} — la cucitura pip esige lib da PyPI, mai vendored`);
});

await check("le lib risolvono da site-packages pip nel container — il brick importa il package pubblico, non una copia", async () => {
  const probe = docker(["exec", CONTAINER, "python", "-c",
    "import primebrick_sdk; print(primebrick_sdk.__file__)"], true);
  assert.ok(probe.includes("site-packages"), `primebrick_sdk risolve fuori site-packages: ${probe}`);
});

await check("SUFFICIENZA pip (la promessa open-source): redis importabile nel container — la classe di bug 3.0.0 non si ripete", async () => {
  const probe = docker(["exec", CONTAINER, "python", "-c", "import redis; print(redis.__version__)"], true);
  assert.ok(probe.length > 0 && probe[0] >= "0" && probe[0] <= "9", `redis non importabile: ${probe} — pip install primebrick-sdk NON basta a un autore esterno`);
});

await check("versione pip nel container == pin della base image (triangolo di verita')", async () => {
  const inContainer = docker(["exec", CONTAINER, "python", "-c",
    "from importlib.metadata import version; print(version('primebrick-sdk'))"], true);
  const { readFileSync } = await import("node:fs");
  const dockerfile = readFileSync(resolve(HERE, "python-brick-runtime.Dockerfile"), "utf8");
  const pin = dockerfile.match(/primebrick-sdk==([\d.]+)/)?.[1];
  assert.ok(pin, "pin primebrick-sdk assente nella base image Dockerfile");
  assert.equal(inContainer, pin, `container serve ${inContainer}, la base image pinna ${pin}`);
});

await check("migrazioni — verita' database: le patch del brick risultano APPLIED nel ledger, nessuna failed (il risultato end-user, mai il meccanismo)", async () => {
  // Non-vacuita': il ledger primebrick_database_patches e' scritto SOLO dal
  // motore migrazioni — patch assenti o failed = contratto rotto. Le patch
  // python sono la famiglia 2026121* (nate col brick, prima dell'arrivo di
  // ts/rs nello stesso schema condiviso — misurato 2026-12-28: lo schema
  // 'py_boilerplate' e' storicamente condiviso tra le tre lane nel db dev).
  const rows = psql("select patch_name || '|' || status from py_boilerplate.primebrick_database_patches where patch_name like '2026121%' order by patch_name").split("\n").filter(Boolean);
  assert.ok(rows.length >= 3, `patch python assenti nel ledger (${rows.length}) — il contratto schema del brick non e' soddisfatto`);
  const failed = rows.filter((r) => r.endsWith("|failed"));
  assert.equal(failed.length, 0, `patch python fallite: ${failed.join(", ")}`);
});

await check("idempotenza: seconda corsa --uat py_boilerplate → cache colpisce, brick conforme, zero rebuild inutili", async () => {
  const r = spawnSync("node", [DEV_STACK, "start", "--uat", "py_boilerplate"], { encoding: "utf8", timeout: 600000, windowsHide: true });
  const out = `${r.stdout ?? ""}${r.stderr ?? ""}`;
  assert.equal(r.status, 0, `seconda corsa rc=${r.status}: ${out.slice(-300)}`);
  assert.ok(/gia' presente|conforme/.test(out), `la cache non colpisce — ricostruzione a ogni corsa: ${out.slice(-300)}`);
});

console.log(`\n=== esito: ${passed} ok, ${failed} falliti ===`);
if (failures.length) { for (const f of failures) console.log(`  FAIL — ${f}`); process.exit(1); }
console.log("pipeline UAT python: PROVATA");
