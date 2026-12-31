#!/usr/bin/env node
/**
 * machinery-map.spec — the end-user contract of the enforcement wave
 * (ai-plans/enforcement-machinery-map.md, user directive B+C 2026-12-31):
 *
 *   B. MACHINERY.md exists, is injected every turn by protocol-inject, and
 *      DECISIONS.md is compressed on the machinery overlaps — net context
 *      reduction measured in bytes, the machinery-reading obligation present.
 *   C. docker-guard.mjs is registered PreToolUse(exec) and blocks the
 *      measured violation class — persistent hand-rolled containers — while
 *      passing every legitimate governed shape.
 *
 * The END-USER here is every agent of every lane: the injection surface is
 * their only guaranteed input channel. Harness shape: spawn the real hooks
 * with synthetic stdin payloads, measure stdout/exit — same pattern as
 * enforcement-hardening.spec.mjs. RED at writing: nothing exists yet.
 */
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, mkdirSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const HOME = join(HERE, ".."); // devin-workspace/
let pass = 0, fail = 0;
const failures = [];
function check(name, cond, evidence) {
  if (cond) { pass++; console.log(`  PASS ${name}`); }
  else { fail++; failures.push(name); console.log(`  FAIL ${name} — ${evidence}`); }
}
// The override-ledgering test must NEVER write the real escalations ledger:
// DEVIN_PROJECT_DIR is the hook's designed root parameter — sandboxing it to
// a temp dir keeps the audit surface clean (measured pollution 2026-12-31:
// three spec-session entries nagged every session until governed resolution).
const SANDBOX = join(tmpdir(), "machinery-map-spec-sandbox");
mkdirSync(SANDBOX, { recursive: true });

function runHook(script, payload, envExtra = {}) {
  const r = spawnSync("node", [join(HERE, script)], {
    input: JSON.stringify(payload),
    encoding: "utf8",
    timeout: 10000,
    env: { ...process.env, ...envExtra },
  });
  return { code: r.status, out: (r.stdout ?? "").trim(), err: (r.stderr ?? "").trim() };
}
function dockerGuard(command, envExtra = {}) {
  return runHook("docker-guard.mjs", {
    session_id: "spec-session",
    tool_name: "exec",
    tool_input: { command },
  }, envExtra);
}

console.log("=== machinery-map spec — enforcement wave B+C ===\n");

// ── B1: MACHINERY.md exists and carries the operational map ─────────────────
console.log("— B1: MACHINERY.md");
const machPath = join(HOME, "MACHINERY.md");
const mach = existsSync(machPath) ? readFileSync(machPath, "utf8") : "";
check("B1.1 MACHINERY.md exists at devin-workspace/MACHINERY.md", mach.length > 500, `len=${mach.length}`);
for (const marker of ["dev-stack lane", "spec-env", "test-stack", "install", "docker"]) {
  check(`B1.2 machinery carries '${marker}'`, mach.includes(marker), "missing");
}
check("B1.3 machinery stays compact (<= 9000 byte — it is injected every turn)",
  mach.length > 0 && mach.length <= 9000, `${mach.length} byte`);

// ── B2: injection through the real protocol-inject ───────────────────────────
console.log("— B2: injection");
const inj = runHook("protocol-inject.mjs", { session_id: "spec", prompt: "x", hook_event_name: "UserPromptSubmit" });
check("B2.1 protocol-inject output carries the machinery block",
  inj.out.includes("MACHINERY") && /dev-stack lane/.test(inj.out),
  `out tail: ${inj.out.slice(-200)}`);

// ── B3: DECISIONS compressed + obligation strengthened ───────────────────────
console.log("— B3: DECISIONS compression");
const dec = readFileSync(join(HOME, "DECISIONS.md"), "utf8");
check("B3.1 DECISIONS.md compressed under 70.000 byte (was 101.677 — the cross-lane narrative bodies live in the pointed-to plans)",
  dec.length < 70000, `${dec.length} byte`);
check("B3.2 machinery-obligation entry present",
  /MACHINERY\.md/.test(dec) && /mai improvvisare|STOP/.test(dec),
  "no ratified machinery entry");
check("B3.3 no entry title lost — every '- [2026-' bullet survives (compression drops bodies, never decisions)",
  (dec.match(/^- \[2026-/gm) ?? []).length >= 60,
  `${(dec.match(/^- \[2026-/gm) ?? []).length} bullets`);

// ── C1: registration ─────────────────────────────────────────────────────────
console.log("— C1: registration");
const reg = JSON.parse(readFileSync(join(HOME, "hooks.v1.json"), "utf8"));
const preExec = (reg.PreToolUse ?? []).filter((m) => m.matcher === "^exec$")
  .flatMap((m) => m.hooks.map((h) => h.command)).join(" ");
check("C1.1 docker-guard registered PreToolUse ^exec$", preExec.includes("docker-guard.mjs"), preExec || "none");

// ── C2: the violation class is blocked ───────────────────────────────────────
console.log("— C2: blocks");
const BLOCKED = [
  ["docker run -d --name compliance-lane-install primebrick-fe:dev sleep infinity", "the exact orphan that triggered the wave"],
  ["docker run --name pw-run-p14 mcr.microsoft.com/playwright:v1.58.0-noble tail -f /dev/null", "detached-less but persistent: no --rm"],
  ["docker create --name x postgres:16", "create is persistent by construction"],
  ["MSYS_NO_PATHCONV=1 docker run -d --name fwd alpine sh -c 'sleep infinity'", "env-prefixed persistent"],
  ["x=$(docker run -d nginx) ; echo $x", "substitution laundering is execution"],
];
for (const [cmd, why] of BLOCKED) {
  const r = dockerGuard(cmd);
  check(`C2 block: ${cmd.slice(0, 60)}… (${why})`,
    r.out.includes('"decision":"block"') || r.out.includes('"decision": "block"'),
    `out: ${r.out.slice(0, 120) || "(empty)"} err: ${r.err.slice(0, 80)}`);
}

// ── C3: legitimate shapes pass ───────────────────────────────────────────────
console.log("— C3: passes");
const ALLOWED = [
  "docker ps -a",
  "docker exec lancelot-compliance sh -c 'ls /lane'",
  "docker logs fe-compliance --tail 5",
  "docker rm -f compliance-lane-install",
  "docker inspect fe-compliance",
  "docker stop postgres",
  "docker run --rm -v primebrick-lane-src-compliance:/lane alpine ls /lane",
  "docker volume ls",
  "MSYS_NO_PATHCONV=1 docker run --rm --entrypoint tar primebrick-fe:dev -czf - -C /workspace node_modules",
  "docker compose -p fe-compliance -f infra/docker-compose.fe-lane.yml up -d",
  "docker compose -f infra/docker-compose.fe-lane.yml down",
  "docker compose ps",
  "node scripts/dev-stack.mjs lane lancelot compliance",
  "bun tools/gitflow.ts integrate",
  "git status",
];
for (const cmd of ALLOWED) {
  const r = dockerGuard(cmd);
  check(`C3 pass: ${cmd.slice(0, 70)}`,
    !r.out.includes('"decision"') && r.code === 0,
    `blocked: ${r.out.slice(0, 120)}`);
}

// ── C4: citations never flag (heredoc/quote data is not execution) ───────────
console.log("— C4: citation shapes");
const heredoc = "git commit -m \"$(cat <<'ENDOFMSG\n" +
  "fix: repara la container orfana docker run -d --name x\n" +
  "ENDOFMSG\n)\"";
const r4 = dockerGuard(heredoc);
check("C4.1 docker run inside heredoc never flags", !r4.out.includes('"decision"'), `out: ${r4.out.slice(0, 100)}`);
const quoted = dockerGuard(`echo "il comando era docker run -d --name x"`);
check("C4.2 docker run inside quotes never flags", !quoted.out.includes('"decision"'), `out: ${quoted.out.slice(0, 100)}`);

// ── C5: explicit override passes LOUD and ledgered ───────────────────────────
console.log("— C5: override");
const escFile = join(SANDBOX, "temp", "hookstate", "escalations.jsonl");
try { rmSync(join(SANDBOX, "temp"), { recursive: true, force: true }); } catch {}
let before = 0;
try { before = readFileSync(escFile, "utf8").split("\n").filter(Boolean).length; } catch {}
const ovr = dockerGuard(
  "PRIMEBRICK_DOCKER_GUARD_ALLOW=1 docker run -d --name justified-measurement alpine sleep 300",
  { DEVIN_PROJECT_DIR: SANDBOX },
);
check("C5.1 override passes (never silent block, never silent pass)",
  !ovr.out.includes('"decision":"block"'), `out: ${ovr.out.slice(0, 100)}`);
let after = 0, lastLine = "";
try {
  const lines = readFileSync(escFile, "utf8").split("\n").filter(Boolean);
  after = lines.length;
  lastLine = lines[lines.length - 1] ?? "";
} catch {}
check("C5.2 override lands in escalations.jsonl (ledgered, never silent)",
  after > before && lastLine.includes("docker-guard-override"),
  `before=${before} after=${after} last: ${lastLine.slice(0, 100)}`);

// ── C6: fail-safe ────────────────────────────────────────────────────────────
console.log("— C6: fail-safe");
const malformed = dockerGuard('docker run -d --name x "unterminated');
check("C6.1 malformed input never crashes the hook (exit 0, block or pass but never a wedge)",
  malformed.code === 0, `exit=${malformed.code}`);
const empty = runHook("docker-guard.mjs", {});
check("C6.2 empty payload exits 0 silent", empty.code === 0 && !empty.out.includes('"decision"'), `exit=${empty.code}`);

// ── C7: git-guard regression — shared lexer extraction must not regress ─────
console.log("— C7: git-guard regression");
const gg = runHook("git-guard.mjs", { session_id: "spec", tool_input: { command: "git add -A" } });
check("C7.1 git-guard still blocks wholesale staging after lexer extraction",
  gg.out.includes('"decision"'), `out: ${gg.out.slice(0, 100)}`);
const gg2 = runHook("git-guard.mjs", { session_id: "spec", tool_input: { command: "git add src/specific-file.ts" } });
check("C7.2 git-guard still passes path-scoped staging", !gg2.out.includes('"decision"'), `out: ${gg2.out.slice(0, 100)}`);

console.log(`\n${pass}/${pass + fail} PASS — ${fail} FAIL`);
if (failures.length) console.log(`failures: ${failures.join(" | ")}`);
process.exit(fail > 0 ? 1 : 0);
