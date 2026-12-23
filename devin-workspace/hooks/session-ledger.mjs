#!/usr/bin/env node
/**
 * session-ledger — PostToolUse observer. Never blocks, never speaks.
 * Records every relevant agent action into a per-session mechanical
 * ledger: temp/hookstate/<session_id>.json — the stop-gate reads it.
 * No git forensics: the ledger is exact by construction because the
 * events pass through here before anywhere else.
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";

const BACKSLASH = String.fromCharCode(92);
const fwd = (p) => p.split(BACKSLASH).join("/");

const root = fwd(process.env.DEVIN_PROJECT_DIR ?? "D:/git/primebrick");
const stateDir = join(root, "temp", "hookstate");

function readStdin() {
  // Async with a hard cap — NEVER sync-read fd 0: on Windows it blocks until
  // EOF, and a harness that writes the payload but keeps the pipe open hangs
  // the hook to the 15s kill (measured: exit exactly at manual stdin close).
  // The gate evaluating nothing = enforcement silently absent.
  return new Promise((resolve) => {
    let data = "", done = false;
    const finish = () => {
      if (done) return;
      done = true;
      try { process.stdin.destroy(); } catch {}
      try { resolve(JSON.parse(data)); } catch { resolve(null); }
    };
    process.stdin.setEncoding("utf8");
    process.stdin.on("data", (c) => (data += c));
    process.stdin.on("end", finish);
    const timer = setTimeout(finish, 2000);
    timer.unref(); // never penalize the normal EOF path with the cap wait
    process.stdin.resume();
  });
}

function classifyPath(p) {
  const n = fwd(p);
  if (n.includes("/ai-plans/")) return "plan";
  if (/\.(spec|test)\.(ts|js|mts|mjs)$/.test(n) || n.includes("/e2e/") || n.includes("/__tests__/")) return "spec";
  if (/primebrick-[^/]+\/(?:.*\/)?src\//.test(n) && /\.(ts|svelte|js|mts|mjs)$/.test(n)) return "impl";
  return "other";
}

const evt = await readStdin();
if (!evt?.session_id) process.exit(0);

mkdirSync(stateDir, { recursive: true });
const file = join(stateDir, `${evt.session_id}.json`);
const ledger = existsSync(file)
  ? JSON.parse(readFileSync(file, "utf8"))
  : { edits: [], test_runs: [], commits: [], stop_blocks: {} };
ledger.stop_blocks ??= {};

const ts = new Date().toISOString();

if (evt.tool_name === "edit" || evt.tool_name === "write" || evt.tool_name === "notebook_edit") {
  const p = evt.tool_input?.file_path ?? evt.tool_input?.notebook_path ?? "";
  if (p) ledger.edits.push({ path: fwd(p), class: classifyPath(p), ts });
}

if (evt.tool_name === "exec") {
  // Evidence-based classification — command text is UNTRUSTED noise: heredoc
  // payloads, spec sources and plan texts mention "git commit"/"playwright test"
  // without executing anything (measured in the session ledger: 57%+ false
  // entries, gate obligations discharged spuriously — fail-open by
  // construction). The proof of execution lives in tool_response.output
  // signatures, which text-writes never produce. Command mention stays only
  // as a cheap prefilter against output-shaped coincidences.
  const cmd = evt.tool_input?.command ?? "";
  const out = evt.tool_response?.output ?? "";
  const ok = evt.tool_response?.success !== false;
  // Docker-era shapes (2026-12-21, arch-dynamic-port-fabric — user-approved):
  // vitest is physically dead inside containers (linux native bindings never
  // installed — measured startup crash); the canonical harness is bun test
  // per-file in buildbox plus the isolation runner. Same doctrine: command
  // prefilter stays cheap, the proof stays output-shaped (bun prints aligned
  // `NN pass` / `NN fail` lines; the runner prints its machine totals).
  const mentionsTest = /playwright\s+test|vitest(\s+run)?|bun\s+test\b|bun-test-runner\.mjs/.test(cmd);
  const testEvidence = /Test Files\s+\d|\d+\s+(passed|failed|flaky)\b|^\s*\d+\s+pass\s*$|^totals: files=\d+/m.test(out);
  if (mentionsTest && testEvidence) {
    ledger.test_runs.push({ command: cmd.slice(0, 200), success: ok, ts });
  }
  const mentionsCommit = /git\s+(-C\s+\S+\s+)?commit\b/.test(cmd);
  const commitEvidence = /\[[\w\/.-]+\s+[0-9a-f]{7,}\]|\d+ files? changed/.test(out);
  if (mentionsCommit && commitEvidence && ok) {
    ledger.commits.push({ command: cmd.slice(0, 120), ts });
  }
}

writeFileSync(file, JSON.stringify(ledger, null, 1));
process.exit(0);
