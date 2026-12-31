#!/usr/bin/env node
/**
 * spec-lane-install.spec.mjs — end-user verification of `dev-stack lane-install`
 * (enforcement-machinery-map.md registered gap, MACHINERY.md §6: "per i brick
 * lane non esiste comando machinery di refresh dipendenze — la chiusura del
 * gap e' proposta al proprietario del machinery").
 *
 * The end user here is the OPERATOR (human or lane agent) who — after an
 * integrate-develop that carries a new dependency — runs:
 *
 *   node primebrick-workspace/scripts/dev-stack.mjs lane-install <slug>
 *
 * and gets: lane workspace dependencies refreshed INSIDE the linux-shaped
 * container geometry (the same mount path the bricks see), zero persistent
 * residue, fingerprint evidence of what changed. Never a hand-rolled
 * one-shot container — the class the docker-guard exists to block.
 *
 * Proving ground: the compliance lane, whose lancelot-compliance brick
 * crash-loops on missing @opentelemetry/api (dal-v3 commit 2c9a470 arrived
 * via integrate, lane node_modules never refreshed — measured 2027-01-01).
 *
 * Non-destructive by construction: pnpm install is additive/idempotent.
 */
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const DEVSTACK = join(HERE, "dev-stack.mjs");
const SLUG = "compliance";
let pass = 0, fail = 0;
const failures = [];
function check(name, cond, evidence) {
  if (cond) { pass++; console.log(`  PASS ${name}`); }
  else { fail++; failures.push(name); console.log(`  FAIL ${name} — ${String(evidence).slice(0, 220)}`); }
}

function run(args, timeout = 300000) {
  const r = spawnSync("node", [DEVSTACK, ...args], { encoding: "utf8", timeout });
  return { code: r.status, out: (r.stdout ?? "") + (r.stderr ?? "") };
}
function docker(args) {
  const r = spawnSync("docker", args, { encoding: "utf8", timeout: 60000 });
  return { code: r.status, out: (r.stdout ?? "") + (r.stderr ?? "") };
}

console.log("=== spec-lane-install — the lane dependency refresh contract ===\n");

// ── A: the command exists and is wired ──────────────────────────────────────
console.log("— A: command existence");
{
  const r = run(["lane-install"], 30000);
  check("A1 bare invocation refuses loud with the command's own usage string (never a silent no-op, never a generic fallthrough)",
    r.code !== 0 && /uso: dev-stack lane-install/.test(r.out),
    `exit=${r.code} out: ${r.out.slice(0, 150)}`);
  const bad = run(["lane-install", "lane-che-non-esiste-mai"], 30000);
  check("A2 unknown slug refuses fail-closed naming the missing lane",
    bad.code !== 0 && /lane-che-non-esiste-mai/.test(bad.out) && /non contiene|non esiste|mancante|RIFIUTO/i.test(bad.out),
    `exit=${bad.code} out: ${bad.out.slice(0, 150)}`);
}

// ── B: the refresh actually heals the measured gap ─────────────────────────
console.log("— B: refresh heals the dependency gap");
{
  const containersBefore = docker(["ps", "-a", "--format", "{{.Names}}"]).out.split("\n").filter(Boolean);
  // the reinstall-from-scratch through virtiofs is measured in tens of
  // minutes cold (millions of small files cross the bridge, pnpm falls back
  // to copies because hardlinks cannot span filesystems) — the caller
  // patience budget must match the physics, never a default.
  const r = run(["lane-install", SLUG], 2400000);
  check("B1 lane-install compliance exits 0",
    r.code === 0, `exit=${r.code} tail: ${r.out.split("\n").slice(-4).join(" | ").slice(0, 200)}`);
  check("B2 output carries lockfile fingerprint evidence (idempotence observable)",
    /fingerprint|sha256|lockfile/i.test(r.out),
    `out tail: ${r.out.split("\n").slice(-6).join(" | ").slice(0, 200)}`);

  // the healed truth: the missing module now resolves inside the brick's
  // own mount geometry — probed through the same image the bricks run on,
  // one-shot ephemeral (never a persistent probe container).
  const probe = docker([
    "run", "--rm",
    "-v", "D:/git/primebrick/_lanes/compliance:/mnt/host/d/git/primebrick/_lanes/compliance",
    "-w", "/mnt/host/d/git/primebrick/_lanes/compliance/primebrick-dal-v3",
    "primebrick-fe:dev", "sh", "-c",
    "bun -e 'await import(\"@opentelemetry/api\").then(()=>console.log(\"OTEL-RESOLVES\")).catch((e)=>{console.error(\"MISSING:\",e.message);process.exit(1)})'",
  ]);
  check("B3 @opentelemetry/api resolves in the brick dependency geometry",
    probe.code === 0 && probe.out.includes("OTEL-RESOLVES"),
    `exit=${probe.code} out: ${probe.out.slice(0, 180)}`);

  const containersAfter = docker(["ps", "-a", "--format", "{{.Names}}"]).out.split("\n").filter(Boolean);
  const residue = containersAfter.filter((c) => !containersBefore.includes(c));
  check("B4 zero persistent residue — the install is ephemeral by construction",
    residue.length === 0, `residue: ${residue.join(",")}`);
}

// ── C: idempotence — a second run is a fast no-op, never a failure ─────────
console.log("— C: idempotence");
{
  const t0 = Date.now();
  const r = run(["lane-install", SLUG], 2400000);
  const dt = Date.now() - t0;
  check("C1 second run exits 0 (warm store, nothing to do)",
    r.code === 0, `exit=${r.code}`);
  check("C2 second run is fast (< 180s — the store volume makes it offline-after-first)",
    dt < 180000, `${Math.round(dt / 1000)}s`);
}

console.log(`\n${pass}/${pass + fail} PASS — ${fail} FAIL`);
if (fail) { console.log(`failing: ${failures.join(" ")}`); process.exit(1); }
