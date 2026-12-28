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
  // spec BEFORE impl — polyglot spec shapes: language suffixes, tests dirs,
  // python test_*.py / *_test.py, csharp *Tests.cs. A spec file must never
  // count as implementation or the gates fire on the spec itself.
  if (/\.(spec|test)\.(ts|js|mts|mjs)$/.test(n) || n.includes("/e2e/") || n.includes("/__tests__/")) return "spec";
  if (/\/tests?\//.test(n) || /Tests\.cs$/.test(n)) return "spec";
  // python name shapes (2026-12-28, user-ratified option B): test_*.py /
  // *_test.py mean test-ness only OUTSIDE src/. Inside src/ the prefix is
  // domain naming in our world — the boilerplate demo entities are literally
  // named test_item/test_customer and their meta/RPC modules are production
  // wiring (service_routes.py imports them). Census measured zero python
  // test files outside tests/ dirs in the entire workspace.
  if (!n.includes("/src/") && (/(?:^|\/)test_[^/]*\.py$/.test(n) || /[^/]*_test\.py$/.test(n))) return "spec";
  // polyglot impl (2026-12-24 hardening): .py/.rs/.cs join the TS family —
  // lanes writing python/rust/csharp are inside the perimeter like everyone.
  if (/primebrick-[^/]+\/(?:.*\/)?src\//.test(n) && /\.(ts|svelte|js|mts|mjs|py|rs|cs)$/.test(n)) return "impl";
  return "other";
}

/** Extract git repo roots mentioned in a command/path string. Repo roots are
 *  primebrick-* dirs (or _lanes/<lane>/<repo> nested) that carry a .git —
 *  verified by filesystem walk, never by shape alone. Bounded work: only runs
 *  when the primebrick root marker appears at all. */
function extractRepoMentions(text) {
  const n = fwd(text ?? "");
  if (!/git[\/]primebrick[\/]/i.test(n)) return [];
  const mentions = new Set();
  const re = /(?:[A-Za-z]:)?[\/]d[\/]git[\/]primebrick[\/]([\w.\-/]+)/gi;
  let m;
  while ((m = re.exec(n)) !== null) {
    const full = `D:/git/primebrick/${m[1]}`.replace(/\/+$/, "");
    // walk upward from the mentioned path: first existing dir carrying .git
    // is the repo root (worktrees carry a .git FILE — existsSync covers both)
    const segments = full.split("/");
    for (let depth = segments.length; depth >= 4; depth--) {
      const candidate = segments.slice(0, depth).join("/");
      try {
        if (existsSync(candidate) && existsSync(join(candidate, ".git"))) {
          mentions.add(candidate);
          break;
        }
      } catch { /* unreadable — keep walking */ }
    }
  }
  return [...mentions];
}

const evt = await readStdin();
if (!evt?.session_id) process.exit(0);

mkdirSync(stateDir, { recursive: true });
const file = join(stateDir, `${evt.session_id}.json`);
const ledger = existsSync(file)
  ? JSON.parse(readFileSync(file, "utf8"))
  : { created: ts0(), edits: [], test_runs: [], commits: [], repo_mentions: [], stop_blocks: {} };
ledger.stop_blocks ??= {};
ledger.repo_mentions ??= [];
ledger.created ??= ts0();

function ts0() { return new Date().toISOString(); }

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
  // polyglot detection (2026-12-24 hardening): pytest/cargo/dotnet join the
  // bun/vitest family — a lane whose tests never register is a lane whose
  // spec-run obligation can never be discharged, i.e. invisible forever.
  // unittest detection (2026-12-28, escalation carefree-crowberry anatomy):
  // the py-lane canonical harness is stdlib `python -m unittest discover`
  // (zero-dep doctrine — pytest absent from every python repo, admitted only
  // as future need). vitest stays because fe-v3 tests canonically with it
  // (alive on host, measured 2026-12-28); in TS libs/services vitest is
  // legacy debt in extinction — harness legitimacy is the standards
  // toolchain's plane, the ledger measures executions, never judges them.
  // plain-script spec execution detection (2026-12-28, escalation
  // coal-estimate anatomy): the iam-lane canonical spec form is direct
  // execution of .spec.mjs audit scripts (`node probe.spec.mjs`) — a
  // workspace-wide transversal pattern (devstack/lane-command/infra specs
  // in cs/compliance lanes) — and `node --test` runs the enforcement suite
  // itself. Both shapes matched nothing before: zero registrations despite
  // constant real executions, measured in two independent session ledgers.
  const mentionsTest = /playwright\s+test|vitest(\s+run)?|bun\s+test\b|bun-test-runner\.mjs|pytest\b|python3?\s+-m\s+unittest\b|cargo\s+test\b|dotnet\s+test\b|node\s+--test\b|(?:node|bun)\s+["']?[^\s"';|&]*\.spec\.(?:mjs|mts|ts|js)\b/.test(cmd);
  // unittest verdict anatomy (measured live in container): everything on
  // stderr, completion line `Ran N test(s) in Xs` — singular AND plural —
  // printed only when the run completes; OK/FAILED follows on the next
  // lines. The Ran line alone is execution proof; the green/red truth
  // stays in the entry's success flag (nonzero exit on failure).
  // plain-script verdict shapes (measured in the wild): probe family prints
  // the summary `N/N GREEN` (probe.spec.mjs:162), enforcement audits print
  // `name: PASS x/y`, node --test prints the TAP summary line `ℹ pass N`.
  const testEvidence = /Test Files\s+\d|\d+\s+(passed|failed|flaky)\b|^\s*\d+\s+pass\s*$|^totals: files=\d+|\d+\s+passed\b|Passed:\s*\d+|test result:\s*ok|^Ran\s+\d+\s+tests?\s+in\s|\d+\/\d+\s+GREEN|^ℹ\s+pass\s+\d+|PASS\s+\d+\/\d+/m.test(out);
  if (mentionsTest && testEvidence) {
    ledger.test_runs.push({ command: cmd.slice(0, 200), success: ok, ts });
  }
  const mentionsCommit = /git\s+(-C\s+\S+\s+)?commit\b/.test(cmd);
  const commitEvidence = /\[[\w\/.-]+\s+[0-9a-f]{7,}\]|\d+ files? changed/.test(out);
  if (mentionsCommit && commitEvidence && ok) {
    ledger.commits.push({ command: cmd.slice(0, 120), ts });
  }
  // backstop scoping (2026-12-24): the stop-gate filesystem scan must know
  // WHICH repos this session operates in — exec commands carry the truth
  // (workdir paths, cd targets, absolute file arguments). Mention extraction
  // is filesystem-verified inside extractRepoMentions, never shape-only.
  for (const repo of extractRepoMentions(`${cmd} ${evt.tool_input?.workdir ?? ""}`)) {
    if (!ledger.repo_mentions.includes(repo)) ledger.repo_mentions.push(repo);
  }
}

writeFileSync(file, JSON.stringify(ledger, null, 1));
process.exit(0);
