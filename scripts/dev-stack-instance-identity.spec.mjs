#!/usr/bin/env node
/**
 * SPEC — dev-stack instance identity parlante (lane compliance, mandato utente 2026-12-28:
 * "ci applichi tu la modifica [...] pubblichi in develop questa modifichina del dev stack").
 *
 * END-USER RESULT UNDER TEST:
 *   Un container brick creato dal devstack porta hostname = il proprio nome docker
 *   parlante — mai il container-id random hex. Conseguenza misurabile nel mesh:
 *   l'sdk legge os.hostname() (instance-identity.ts:55-68, dottrina "never from
 *   configuration") e si registra in service_registry.instance_id COL NOME PARLANTE.
 *   L'identita' diventa stabile a ricreazione, significativa per un umano, allineata
 *   al nome DNS che docker gia' risolve — la fondazione del pin architetturale
 *   (DECISIONS.md 2026-12-28: capacita' permanente, mai porta da test).
 *
 *   1. construction-generic: dockerRunCommand (dev-stack.mjs) passa --hostname allineato
 *      al nome container per OGNI servizio docker-backed.
 *   2. construction-uat: reconcileBrick (dev-stack-uat.mjs) passa --hostname allineato.
 *   3. construction-lane: cmdLane passa --hostname allineato al nome lane-container.
 *   4. convergence-guard: shapeConforming dichiara non-conforme un container il cui
 *      hostname diverge dal nome — la flotta esistente migra alla prima riconciliazione
 *      naturale, mai a mano.
 *   5. LIVE end-user: il container prova (argv[2], ricreato in sessione via lane command)
 *      porta Config.Hostname == nome E `hostname` in-container == nome E la riga
 *      service_registry piu' recente del suo brick porta instance_id == nome.
 *      La deriva della flotta preesistente e' riportata come INFORMAZIONE onesta,
 *      mai come fallimento: migra per convergenza (check 4), non per chirurgia.
 *
 * Run: node scripts/dev-stack-instance-identity.spec.mjs <proof-container-name>
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

const shq = (bin, args) => execFileSync(bin, args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
const PROOF = process.argv[2] ?? "";
const SRC_UAT = readFileSync(new URL("./dev-stack-uat.mjs", import.meta.url), "utf8");
const SRC_MAIN = readFileSync(new URL("./dev-stack.mjs", import.meta.url), "utf8");

let failures = 0;
async function check(name, fn) {
  try {
    await fn();
    console.log(`  PASS ${name}`);
  } catch (err) {
    failures++;
    console.log(`  FAIL ${name} — ${String(err.message).split("\n")[0]}`);
  }
}

// ── 1. construction-generic ─────────────────────────────────────────────
await check("1. construction-generic: dockerRunCommand allinea --hostname al nome container", async () => {
  const m = SRC_MAIN.match(/function dockerRunCommand[\s\S]*?\n}/);
  assert.ok(m, "dockerRunCommand non trovata in dev-stack.mjs");
  assert.ok(
    /--hostname['"`]?\s*,\s*[`'"]?\s*d\.container|d\.container\s*\)/.test(m[0]) && m[0].includes("--hostname"),
    "il docker run generico non porta --hostname allineato a d.container — identita' random per costruzione",
  );
});

// ── 2. construction-uat ─────────────────────────────────────────────────
await check("2. construction-uat: reconcileBrick allinea --hostname al nome brick", async () => {
  const m = SRC_UAT.match(/function reconcileBrick[\s\S]*?docker\(\s*\[/);
  assert.ok(m, "reconcileBrick non trovata");
  const argsBlock = SRC_UAT.match(/const args = \[[\s\S]*?\];/);
  assert.ok(argsBlock, "args array di creazione non trovato");
  assert.ok(
    argsBlock[0].includes("'--hostname'") || argsBlock[0].includes('"--hostname"'),
    "la creazione UAT non porta --hostname — i brick di flotta nascono con identita' random",
  );
});

// ── 3. construction-lane ────────────────────────────────────────────────
await check("3. construction-lane: cmdLane allinea --hostname al nome lane-container", async () => {
  const lane = SRC_UAT.match(/docker\(\[\s*\n?\s*'run', '-d', '--name', container,[\s\S]*?\]\)/);
  assert.ok(lane, "docker run di cmdLane non trovato");
  assert.ok(
    lane[0].includes("'--hostname'") || lane[0].includes('"--hostname"'),
    "la creazione lane non porta --hostname — i brick di corsia nascono con identita' random",
  );
});

// ── 4. convergence-guard ────────────────────────────────────────────────
await check("4. convergence-guard: shapeConforming rileva la divergenza hostname (migrazione convergente)", async () => {
  const m = SRC_UAT.match(/function shapeConforming[\s\S]*?\n}/);
  assert.ok(m, "shapeConforming non trovata");
  assert.ok(
    m[0].includes("Hostname"),
    "shapeConforming ignora l'hostname — i container legacy resterebbero 'conformi' per sempre, mai migrazione",
  );
});

// ── 5. LIVE end-user ────────────────────────────────────────────────────
await check(`5. live: il container prova '${PROOF || "<assente>"}' porta identita' parlante — inspect, in-container, registry`, async () => {
  assert.ok(PROOF, "passare il nome del container prova come argv[2] — la misura live e' il contratto");
  const ins = JSON.parse(shq("docker", ["inspect", PROOF]))[0];
  assert.equal(
    ins.Config?.Hostname, PROOF,
    `Config.Hostname='${ins.Config?.Hostname}' — random hex invece del nome parlante`,
  );
  const inside = shq("docker", ["exec", PROOF, "hostname"]);
  assert.equal(inside, PROOF, `hostname in-container '${inside}' ≠ '${PROOF}' — os.hostname() legge il random`);
  // la conseguenza nel mesh: l'ultima registrazione del brick porta il nome parlante
  const row = shq("docker", [
    "exec", "primebrick-postgres-18", "psql", "-U", "primebrick", "-d", "primebrick", "-tA", "-c",
    `select instance_id from public.service_registry where instance_id is not null order by updated_at desc limit 20`,
  ]);
  const ids = row.split("\n").filter(Boolean);
  assert.ok(
    ids.includes(PROOF),
    `nessuna riga registry recente porta instance_id='${PROOF}' — visti: ${ids.slice(0, 6).join(", ")} — la registrazione non riflette l'identita' parlante`,
  );
});

// ── deriva flotta — informazione onesta, mai fallimento ─────────────────
try {
  const names = shq("docker", ["ps", "-a", "--filter", "label=com.docker.compose.project=prime-bricks", "--format", "{{.Names}}"])
    .split("\n").filter(Boolean);
  const drift = [];
  for (const n of names) {
    try {
      const h = JSON.parse(shq("docker", ["inspect", n]))[0]?.Config?.Hostname;
      if (h && h !== n) drift.push(n);
    } catch { /* container irraggiungibile — fuori misura */ }
  }
  console.log(`\n  INFO deriva flotta preesistente: ${drift.length} container prime-bricks con hostname legacy random ` +
    `(migrano alla prima riconciliazione per convergence-guard)${drift.length ? ": " + drift.slice(0, 8).join(", ") : "— nessuno"}`);
} catch { /* la deriva e' informativa — mai bloccante */ }

console.log(failures ? `\n${failures} check(s) RED` : "\ntutti i check GREEN");
process.exit(failures ? 1 : 0);
