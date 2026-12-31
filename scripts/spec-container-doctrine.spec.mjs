#!/usr/bin/env node
/**
 * spec-container-doctrine.spec.mjs — end-user verification of the container
 * doctrine for measurement machinery (RS-W71, user directive 2026-12-31:
 * "mai container orfani — il gruppo specs del dev-stack").
 *
 * The end user here is the OPERATOR (human or lane agent) who runs:
 *   dev-stack start spec-env   → the decimal PG18 oracle exists, named
 *                                spec-decimal-pg, in group prime-bricks-specs,
 *                                on a group-labeled dedicated network
 *   dev-stack stop spec-env    → zero residue: container AND network gone
 * and who never sees anonymous ephemeral containers from the rs measurement
 * machinery: every spawn point carries --name spec-* + the group label.
 *
 * Non-destructive by construction: fixtures running before the spec are
 * restored after (start is idempotent).
 */
import { spawnSync, execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const DEVSTACK = join(HERE, "dev-stack.mjs");
const GROUP = "prime-bricks-specs";
let pass = 0, fail = 0;
const failures = [];
function check(name, fn) {
  try { fn(); pass++; console.log(`  PASS ${name}`); }
  catch (e) { fail++; failures.push(name); console.log(`  FAIL ${name}: ${String(e.message ?? e).slice(0, 200)}`); }
}
function assert(c, m) { if (!c) throw new Error(m); }
function docker(args) {
  const r = spawnSync("docker", args, { encoding: "utf8", timeout: 30000 });
  return `${r.stdout ?? ""}${r.stderr ?? ""}`;
}
function devstack(args) {
  const r = spawnSync("node", [DEVSTACK, ...args], { encoding: "utf8", timeout: 60000 });
  return `${r.stdout ?? ""}${r.stderr ?? ""}`;
}

console.log("spec-container-doctrine: misura del contratto gruppo/naming/morte-per-comando\n");

// ── static checks: the spawn points of the rs measurement machinery ──
check("1. SPEC_ENV_FIXTURES declares the decimal oracle as spec-decimal-pg with network", () => {
  const src = readFileSync(join(HERE, "dev-stack-uat.mjs"), "utf8");
  assert(src.includes("spec-decimal-pg"), "dev-stack-uat.mjs: no spec-decimal-pg fixture in the list");
  assert(/name:\s*'spec-decimal-pg'/.test(src), "fixture name not spec-decimal-pg");
  assert(/image:\s*'postgres:18'/.test(src), "fixture image not postgres:18");
});

const SIB = join(HERE, "..", "..");
const rsRepos = ["primebrick-decimal-rs", "primebrick-v3-core-rs", "primebrick-v3-dal-rs", "primebrick-v3-sdk-rs"];
for (const repo of rsRepos) {
  check(`2. chain spawn ${repo} carries spec- name + group label`, () => {
    const src = readFileSync(join(SIB, repo, "scripts", "chain-container.sh"), "utf8");
    assert(/--name "spec-rs-chain-/.test(src), "chain-container.sh: no --name spec-rs-chain-");
    assert(new RegExp(`label.*com\.docker\.compose\.project=${GROUP}`).test(src.replace(/\n/g, " ")), "chain-container.sh: no group label");
  });
}

check("3. harness testee docker spawns carry spec- name + group label", () => {
  const src = readFileSync(join(SIB, "primebrick-v3-fabric-spec-rs", "harness", "run.ts"), "utf8");
  assert(/function specTesteeDockerArgs/.test(src), "run.ts: specTesteeDockerArgs missing");
  assert(/args\.push\(\.\.\.specTesteeDockerArgs\("rs"\)\)/.test(src), "run.ts: rs target does not push specTesteeDockerArgs");
  assert(/com\.docker\.compose\.project/.test(src), "run.ts: no group label in docker spawns");
});

check("4. train-release probe carries spec- name + group label", () => {
  const src = readFileSync(join(SIB, "primebrick-us-v3", "scripts", "rs-train-release.spec.mjs"), "utf8");
  assert(/spec-rs-trainprobe/.test(src), "train spec: no --name spec-rs-trainprobe");
  assert(/com\.docker\.compose\.project/.test(src), "train spec: no group label");
});

// ── behavioral checks: the end-user lifecycle ──
const natsWasRunning = docker(["inspect", "-f", "{{.State.Running}}", "spec-nats-lifecycle"]).trim() === "true";

console.log("  behavioral: dev-stack start spec-env …");
devstack(["start", "spec-env"]);

check("5. spec-decimal-pg runs in the prime-bricks-specs group", () => {
  const ins = docker(["inspect", "spec-decimal-pg"]);
  assert(ins.includes(GROUP), "container lacks the group label");
  assert(docker(["inspect", "-f", "{{.State.Running}}", "spec-decimal-pg"]).trim() === "true", "container not running");
});

check("6. the oracle answers SQL on its dedicated group-labeled network", () => {
  const net = docker(["inspect", "spec-decimal-net"]);
  assert(net.includes(GROUP), "network spec-decimal-net missing or lacks the group label");
  let ready = false;
  for (let i = 0; i < 10 && !ready; i++) {
    const r = spawnSync("docker", ["run", "--rm", "--network", "spec-decimal-net",
      "postgres:18", "pg_isready", "-h", "spec-decimal-pg", "-U", "postgres"], { encoding: "utf8", timeout: 30000 });
    ready = r.status === 0;
    if (!ready) spawnSync("node", ["-e", "setTimeout(()=>{},2000)"], { timeout: 5000 });
  }
  assert(ready, "pg_isready never succeeded within 10 attempts — the oracle is not serving");
});

check("7. dev-stack status shows the fixture in the spec fixtures group", () => {
  const out = devstack(["status"]);
  assert(out.includes("spec-decimal-pg"), "status does not list spec-decimal-pg");
  assert(out.includes(GROUP), `status does not show the ${GROUP} group`);
});

console.log("  behavioral: dev-stack stop spec-env …");
devstack(["stop", "spec-env"]);

check("8. zero residue after stop — container AND network gone", () => {
  assert(!docker(["inspect", "spec-decimal-pg"]).includes("Id"), "spec-decimal-pg still exists");
  assert(!docker(["inspect", "spec-decimal-net"]).includes("Id"), "spec-decimal-net still exists");
});

// restore what was running before — the spec never destroys net state
if (natsWasRunning) devstack(["start", "spec-env"]);

console.log(`\nSPEC container-doctrine: PASS ${pass} FAIL ${fail}`);
if (failures.length) console.log(`failed: ${failures.join(" | ")}`);
process.exit(fail ? 1 : 0);
