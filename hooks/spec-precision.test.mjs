#!/usr/bin/env node
/**
 * spec-precision — definitive executable spec for the primebrick hooks
 * precision+cost repair (plan: bugfix-hooks-precision-injection-cost.md).
 *
 * END-USER results encoded:
 *   S1  file edited this session but COMMITTED after the edit, now dirty
 *       (foreign lane)            → stop-gate PASSES (discharged — not mine)
 *   S2  file edited this session, never committed after, still dirty
 *                                 → stop-gate BLOCKS, names that file,
 *                                   and does NOT name the discharged one
 *   S3  first prompt of a session  → full PROTOCOLLO injected once
 *   S4  second prompt, nothing changed → NO injection at all
 *   S5  hot-plans list changed     → injection carries ONLY the plans delta
 *                                    (no repeated protocol text)
 *   S6  PostCompaction event       → full PROTOCOLLO re-injected
 *
 * Fixtures are hermetic: temp git repo, temp journal, temp plans dir,
 * temp hooks home — the hooks under test are the REPO copies (canonical).
 * Exit 1 with the failed scenarios if any; exit 0 when all green.
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const STOP_GATE = path.join(HERE, "primebrick-stop-gate.mjs");
const PROMPT_CTX = path.join(HERE, "primebrick-prompt-context.mjs");

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "hookspec-"));
const wsroot = path.join(tmp, "ws");
const repo = path.join(wsroot, "repo-x");
const plans = path.join(tmp, "plans");
const home = path.join(tmp, "hooks-home");
fs.mkdirSync(repo, { recursive: true });
fs.mkdirSync(plans, { recursive: true });
fs.mkdirSync(path.join(home, "journal"), { recursive: true });

const env = () => ({
  ...process.env,
  PRIMEBRICK_HOOKS_HOME: home.replace(/\\/g, "/"),
  PRIMEBRICK_WS_ROOT: wsroot.replace(/\\/g, "/") + "/",
  PRIMEBRICK_PLANS_DIR: plans.replace(/\\/g, "/"),
});

function git(args, extraEnv = {}) {
  const r = spawnSync("git", ["-C", repo, ...args], { encoding: "utf8", env: { ...process.env, ...extraEnv } });
  if (r.status !== 0) throw new Error(`git ${args[0]}: ${r.stderr}`);
  return r.stdout.trim();
}
function runHook(script, payload) {
  const r = spawnSync("node", [script], { input: JSON.stringify(payload), encoding: "utf8", env: env(), timeout: 15000 });
  return { stdout: r.stdout ?? "", stderr: r.stderr ?? "", status: r.status };
}

// ── fixture repo: two files committed yesterday, both dirty now ────────────
git(["init", "-q"]);
git(["config", "user.email", "spec@example.com"]);
git(["config", "user.name", "spec"]);
fs.writeFileSync(path.join(repo, "file-a.ts"), "export const a = 1;\n");
fs.writeFileSync(path.join(repo, "file-b.ts"), "export const b = 1;\n");
fs.mkdirSync(path.join(repo, "ai-plans"), { recursive: true });
fs.writeFileSync(path.join(repo, "ai-plans", "plan-x.md"), "# x\n");
git(["add", "."]);
const YESTERDAY = "2026-12-19T00:00:00Z";
git(["commit", "-q", "-m", "fixture commit"], { GIT_COMMITTER_DATE: YESTERDAY, GIT_AUTHOR_DATE: YESTERDAY });
fs.writeFileSync(path.join(repo, "file-a.ts"), "export const a = 2; // foreign dirt\n");
fs.writeFileSync(path.join(repo, "file-b.ts"), "export const b = 2; // own dirt\n");

const wsPrefix = wsroot.replace(/\\/g, "/").toLowerCase() + "/repo-x/";
function journalEntry(ts, file) {
  return JSON.stringify({ ts, prompt_id: "p1", tool: "edit", file_path: wsPrefix + file });
}

// session-1: only the DISCHARGED file (edit before the commit) → expect PASS.
// both journals also touch the committed plan file BEFORE the commit — the
// plan-ledger obligation stays discharged, keeping the commit scenarios pure
fs.writeFileSync(path.join(home, "journal", "session-1.jsonl"), journalEntry("2026-12-18T00:00:00.000Z", "file-a.ts") + "\n" + journalEntry("2026-12-18T00:00:00.000Z", "ai-plans/plan-x.md") + "\n");
// session-2: discharged file-a + still-uncommitted file-b → expect BLOCK on b only
fs.writeFileSync(path.join(home, "journal", "session-2.jsonl"),
  journalEntry("2026-12-18T00:00:00.000Z", "file-a.ts") + "\n" + journalEntry("2026-12-18T00:00:00.000Z", "ai-plans/plan-x.md") + "\n" + journalEntry("2026-12-20T10:00:00.000Z", "file-b.ts") + "\n");

// plans fixture: one hot plan
fs.writeFileSync(path.join(plans, "plan-one.md"), "# one\n");

let failures = [];
function check(name, cond, evidence) {
  if (cond) console.log(`PASS  ${name}`);
  else { console.log(`FAIL  ${name} — ${evidence}`); failures.push(name); }
}

console.log("── stop-gate precision ──");
const g1 = runHook(STOP_GATE, { session_id: "session-1", prompt_id: "px", hook_event_name: "Stop" });
const g1out = g1.stdout;
let g1dec = null; try { g1dec = JSON.parse(g1out); } catch {}
check("S1 discharged foreign dirt → gate passes", g1dec === null || g1dec.decision !== "block", `gate output: ${g1out.slice(0, 200)}`);

const g2 = runHook(STOP_GATE, { session_id: "session-2", prompt_id: "py", hook_event_name: "Stop" });
let g2dec = null; try { g2dec = JSON.parse(g2.stdout); } catch {}
check("S2 own uncommitted dirt → gate blocks", g2dec?.decision === "block", `gate output: ${g2.stdout.slice(0, 200)}`);
check("S2 block names file-b", (g2dec?.reason ?? "").includes("file-b.ts"), `reason: ${(g2dec?.reason ?? "").slice(0, 200)}`);
check("S2 block does NOT name discharged file-a", !(g2dec?.reason ?? "").includes("file-a.ts"), `reason: ${(g2dec?.reason ?? "").slice(0, 200)}`);

console.log("── prompt-context injection cost ──");
const p1 = runHook(PROMPT_CTX, { session_id: "session-p", prompt_id: "p1", hook_event_name: "UserPromptSubmit", prompt: "ciao" });
const p1has = p1.stdout.includes("PROTOCOLLO OPERATIVO");
check("S3 first prompt → protocol injected", p1has, `stdout len ${p1.stdout.length}: ${p1.stdout.slice(0, 120)}`);

const p2 = runHook(PROMPT_CTX, { session_id: "session-p", prompt_id: "p2", hook_event_name: "UserPromptSubmit", prompt: "secondo messaggio" });
check("S4 second prompt, nothing changed → no injection", p2.stdout.trim() === "", `stdout: ${p2.stdout.slice(0, 160)}`);

// a new hot plan appears → delta injection, plans only, no protocol repeat
fs.writeFileSync(path.join(plans, "plan-two.md"), "# two\n");
const p3 = runHook(PROMPT_CTX, { session_id: "session-p", prompt_id: "p3", hook_event_name: "UserPromptSubmit", prompt: "terzo" });
check("S5 plans changed → delta injected", p3.stdout.includes("plan-two.md") || p3.stdout.includes("Piani modificati"), `stdout: ${p3.stdout.slice(0, 160)}`);
check("S5 delta does NOT repeat protocol", !p3.stdout.includes("PROTOCOLLO OPERATIVO"), `stdout: ${p3.stdout.slice(0, 160)}`);

const p4 = runHook(PROMPT_CTX, { session_id: "session-p", prompt_id: "p4", hook_event_name: "PostCompaction", summary: "test summary" });
check("S6 PostCompaction → protocol re-injected", p4.stdout.includes("PROTOCOLLO OPERATIVO"), `stdout: ${p4.stdout.slice(0, 160)}`);

console.log("──");
fs.rmSync(tmp, { recursive: true, force: true });
if (failures.length) { console.log(`SPEC RED — ${failures.length} failed: ${failures.join(", ")}`); process.exit(1); }
console.log("SPEC GREEN — all scenarios pass");
