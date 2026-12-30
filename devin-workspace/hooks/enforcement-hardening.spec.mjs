#!/usr/bin/env node
/**
 * enforcement-hardening.spec — end-user contract of hook strata B/C/D.
 * The end-user is the operator watching enforcement fire on REALISTIC
 * degradation paths: polyglot lane edits blocked like TS ones, test runs
 * of every lane stack recorded, shell-driven writes caught by the stop
 * backstop, hook tampering surfaced, anti-loop openings escalated visibly.
 *
 * Measured against the REAL hooks as subprocesses with exact stdin payloads
 * against sandbox fixture trees (real git repos in tmp) — never against
 * reimplementations. Precedence: doc-first-gate.spec.mjs harness shape.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  mkdtempSync, writeFileSync, mkdirSync, existsSync, readFileSync, utimesSync,
} from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { createHash } from "node:crypto";

const HOOKS = "D:/git/primebrick/.devin/hooks";
const GATE = join(HOOKS, "doc-first-gate.mjs");
const LEDGER = join(HOOKS, "session-ledger.mjs");
const STOP = join(HOOKS, "stop-gate.mjs");
const INJECT = join(HOOKS, "protocol-inject.mjs");

function runHook(script, payload, env = {}) {
  const r = spawnSync("node", [script], {
    input: JSON.stringify(payload),
    encoding: "utf8",
    env: { ...process.env, ...env },
    timeout: 10000,
  });
  return { code: r.status, stdout: r.stdout ?? "", stderr: r.stderr ?? "" };
}

function decisionOf(result) {
  if (result.code === 2) return "block";
  try {
    const j = JSON.parse(result.stdout);
    if (j.decision === "block") return "block";
  } catch {}
  return "pass";
}

function mkRoot() {
  const root = mkdtempSync(join(tmpdir(), "ehh-")).replace(/\\/g, "/");
  mkdirSync(join(root, "temp", "hookstate"), { recursive: true });
  mkdirSync(join(root, "primebrick-workspace", "ai-plans"), { recursive: true });
  return root;
}

function writeLedger(root, state, session = "sess-test") {
  writeFileSync(join(root, "temp", "hookstate", `${session}.json`), JSON.stringify(state));
}

function readLedger(root, session = "sess-test") {
  return JSON.parse(readFileSync(join(root, "temp", "hookstate", `${session}.json`), "utf8"));
}

function git(repo, args) {
  const r = spawnSync("git", ["-C", repo, ...args], { encoding: "utf8", timeout: 8000 });
  if (r.status !== 0) throw new Error(`git ${args[0]} failed: ${r.stderr}`);
  return r.stdout;
}

/** A real git fixture repo shaped like a polyglot lane library checkout. */
function mkFixtureRepo(root, name) {
  const repo = join(root, name);
  mkdirSync(join(repo, "src", "primebrick_dal"), { recursive: true });
  mkdirSync(join(repo, "tests"), { recursive: true });
  writeFileSync(join(repo, "src", "primebrick_dal", "executor.py"), "# baseline\n");
  git(repo, ["init", "-q", "-b", "develop"]);
  git(repo, ["add", "-A"]);
  git(repo, ["-c", "user.email=t@t", "-c", "user.name=t", "commit", "-q", "-m", "baseline"]);
  return repo.replace(/\\/g, "/");
}

const T0 = new Date(Date.now() - 60_000); // session window started a minute ago

function baseLedger(extra = {}) {
  return {
    created: T0.toISOString(),
    edits: [], test_runs: [], commits: [], repo_mentions: [], stop_blocks: {},
    ...extra,
  };
}

// ═══ B1 — polyglot classification ═══

test("B1.1 python impl edit with empty ledger → doc-first BLOCKS (today: invisible)", () => {
  const root = mkRoot();
  const edit = {
    session_id: "sess-test", tool_name: "edit",
    tool_input: { file_path: "D:/git/primebrick/_lanes/py/primebrick-v3-dal-py/src/primebrick_dal/executor.py" },
  };
  const r = runHook(GATE, edit, { DEVIN_PROJECT_DIR: root });
  assert.equal(decisionOf(r), "block", `py impl edit must block like ts — got pass (stderr ${r.stderr.slice(0, 120)})`);
});

test("B1.2 python spec file tests/test_x.py is NOT impl — gate passes it silently", () => {
  const root = mkRoot();
  const edit = {
    session_id: "sess-test", tool_name: "edit",
    tool_input: { file_path: "D:/git/primebrick/_lanes/py/primebrick-us-v3/py-boilerplate/tests/test_bulk_create_plane_dx.py" },
  };
  const r = runHook(GATE, edit, { DEVIN_PROJECT_DIR: root });
  assert.equal(decisionOf(r), "pass", "spec files must never trip the impl gate");
});

test("B1.3 rust and csharp impl edits → doc-first BLOCKS", () => {
  for (const p of [
    "D:/git/primebrick/_lanes/rs/primebrick-v3-core-rs/src/extjson.rs",
    "D:/git/primebrick/primebrick-v3-core-cs/src/Primebrick.Core/Decimal.cs",
  ]) {
    const root = mkRoot();
    const r = runHook(GATE, { session_id: "sess-test", tool_name: "edit", tool_input: { file_path: p } }, { DEVIN_PROJECT_DIR: root });
    assert.equal(decisionOf(r), "block", `${p} must block`);
  }
});

// ═══ B1.4-B1.6 — python name-shape collision inside src/ (2026-12-28,
// user-ratified option B): in OUR world src/ modules named test_*.py are
// production — the boilerplate's demo entities are literally named
// test_item/test_customer, and their meta/RPC modules are imported by the
// service wiring (service_routes.py:31-32). Name-based spec detection is
// truthful only OUTSIDE src/; inside tests/ dirs the directory rule (first
// alternative, unchanged) already carries every real spec — census measured
// zero python test files outside tests/ in the entire workspace.

test("B1.4 src/boilerplate/test_item_meta.py (production entity meta) → doc-first BLOCKS as impl", () => {
  const root = mkRoot();
  const edit = {
    session_id: "sess-test", tool_name: "edit",
    tool_input: { file_path: "D:/git/primebrick/_lanes/py/primebrick-us-v3/py-boilerplate/src/boilerplate/test_item_meta.py" },
  };
  const r = runHook(GATE, edit, { DEVIN_PROJECT_DIR: root });
  assert.equal(decisionOf(r), "block", "production modules named test_* inside src/ are impl — the entity name is not test-ness");
});

test("B1.5 tests/test_entities_authoring.py → still spec, gate passes silently (directory rule regression)", () => {
  const root = mkRoot();
  const edit = {
    session_id: "sess-test", tool_name: "edit",
    tool_input: { file_path: "D:/git/primebrick/_lanes/py/primebrick-us-v3/py-boilerplate/tests/test_entities_authoring.py" },
  };
  const r = runHook(GATE, edit, { DEVIN_PROJECT_DIR: root });
  assert.equal(decisionOf(r), "pass", "real specs inside tests/ must never trip the impl gate");
});

test("B1.6 scripts/test_probe.py outside src/ and outside tests/ → spec (python name convention survives outside src)", () => {
  const root = mkRoot();
  const edit = {
    session_id: "sess-test", tool_name: "edit",
    tool_input: { file_path: "D:/git/primebrick/_lanes/py/primebrick-us-v3/scripts/test_probe.py" },
  };
  const r = runHook(GATE, edit, { DEVIN_PROJECT_DIR: root });
  assert.equal(decisionOf(r), "pass", "outside src/ the unittest name convention is truthful — spec, never impl");
});

// ═══ B2 — polyglot test-run detection ═══

test("B2.1 pytest inside docker exec with '113 passed' output → test_run recorded", () => {
  const root = mkRoot();
  writeLedger(root, baseLedger());
  const evt = {
    session_id: "sess-test", tool_name: "exec",
    tool_input: { command: "docker exec primebrick-py-boilerplate python -m pytest tests/ -q" },
    tool_response: { output: "=== 113 passed in 41.2s ===", success: true },
  };
  runHook(LEDGER, evt, { DEVIN_PROJECT_DIR: root });
  const ledger = readLedger(root);
  assert.equal((ledger.test_runs ?? []).length, 1, "pytest output must register a test run");
});

test("B2.2 cargo test + dotnet test output shapes → test_run recorded", () => {
  for (const [cmd, out] of [
    ["cargo test --workspace", "test result: ok. 45 passed; 0 failed"],
    ["dotnet test --nologo", "Passed!  - Failed:     0, Passed:    50, Skipped:     0"],
  ]) {
    const root = mkRoot();
    writeLedger(root, baseLedger());
    runHook(LEDGER, {
      session_id: "sess-test", tool_name: "exec",
      tool_input: { command: cmd }, tool_response: { output: out, success: true },
    }, { DEVIN_PROJECT_DIR: root });
    assert.equal((readLedger(root).test_runs ?? []).length, 1, `${cmd} must register`);
  }
});

test("B2.3 exec commands carrying repo paths → repo_mentions recorded for backstop scoping", () => {
  const root = mkRoot();
  writeLedger(root, baseLedger());
  runHook(LEDGER, {
    session_id: "sess-test", tool_name: "exec",
    tool_input: { command: "cd /d/git/primebrick/_lanes/py/primebrick-v3-dal-py && python -m pytest -q" },
    tool_response: { output: "ok", success: true },
  }, { DEVIN_PROJECT_DIR: root });
  const mentions = readLedger(root).repo_mentions ?? [];
  assert.ok(
    mentions.some((m) => m.includes("_lanes/py/primebrick-v3-dal-py")),
    `repo mention must be extracted — got ${JSON.stringify(mentions)}`,
  );
});

// ═══ B2.4-B2.7 — stdlib unittest detection (2026-12-28, escalation
// carefree-crowberry anatomy): the py-lane canonical harness is
// `python -m unittest discover` per doctrine stdlib-first (zero-dep —
// pytest is absent from every python repo and admitted only as a future
// need). unittest writes the verdict to stderr: `Ran N test(s) in Xs`
// then OK/FAILED — measured live in container. The lane habitually
// redirects 2>&1 and docker merges streams, so the exec output carries it.

test("B2.4 docker exec python -m unittest with 'Ran N tests / OK' output → test_run recorded", () => {
  const root = mkRoot();
  writeLedger(root, baseLedger());
  const evt = {
    session_id: "sess-test", tool_name: "exec",
    tool_input: { command: "MSYS_NO_PATHCONV=1 docker exec primebrick-py-boilerplate python -m unittest discover -s /app/tests" },
    tool_response: { output: "...\n----------------------------------------------------------------------\nRan 175 tests in 12.341s\n\nOK\n", success: true },
  };
  runHook(LEDGER, evt, { DEVIN_PROJECT_DIR: root });
  const ledger = readLedger(root);
  assert.equal((ledger.test_runs ?? []).length, 1, "unittest output must register a test run");
});

test("B2.5 docker run shape + singular 'Ran 1 test' + FAILED verdict → registered with success=false", () => {
  const root = mkRoot();
  writeLedger(root, baseLedger());
  const evt = {
    session_id: "sess-test", tool_name: "exec",
    tool_input: { command: "docker run --rm primebrick-py-boilerplate:dev python -m unittest discover /app/tests" },
    tool_response: { output: "F\n----------------------------------------------------------------------\nRan 1 test in 0.001s\n\nFAILED (failures=1)\n", success: false },
  };
  runHook(LEDGER, evt, { DEVIN_PROJECT_DIR: root });
  const runs = readLedger(root).test_runs ?? [];
  assert.equal(runs.length, 1, "failing unittest run must still register — execution is the obligation");
  assert.equal(runs[0].success, false, "the red verdict must survive in the ledger entry");
});

test("B2.6 unittest command with pre-collection crash output (no Ran line) → NOT registered", () => {
  const root = mkRoot();
  writeLedger(root, baseLedger());
  runHook(LEDGER, {
    session_id: "sess-test", tool_name: "exec",
    tool_input: { command: "docker exec primebrick-py-boilerplate python -m unittest discover -s /app/tests" },
    tool_response: { output: "Traceback (most recent call last):\n  File \"<frozen runpy>\", line 198, in _run_module_as_main\nModuleNotFoundError: No module named 'primebrick_dal'\n", success: false },
  }, { DEVIN_PROJECT_DIR: root });
  assert.equal((readLedger(root).test_runs ?? []).length, 0, "a crash before collection is not a spec execution");
});

test("B2.7 unittest command with empty output → NOT registered (mention is not execution)", () => {
  const root = mkRoot();
  writeLedger(root, baseLedger());
  runHook(LEDGER, {
    session_id: "sess-test", tool_name: "exec",
    tool_input: { command: "docker exec primebrick-py-boilerplate python -m unittest discover -s /app/tests" },
    tool_response: { output: "", success: true },
  }, { DEVIN_PROJECT_DIR: root });
  assert.equal((readLedger(root).test_runs ?? []).length, 0, "silent output carries no execution evidence");
});

// ═══ B2.8-B2.11 — plain-script spec execution detection (2026-12-28,
// escalation coal-estimate anatomy): the iam-lane canonical spec form is
// direct execution of .spec.mjs audit scripts (`node probe.spec.mjs` —
// measured in scripts/ory-iam-probe/probe.spec.mjs:3-5), a workspace-wide
// transversal pattern (devstack/lane-command/infra specs in cs/compliance
// lanes). Verdict shapes measured: probe family prints `N/N GREEN` summary
// (probe.spec.mjs:162), enforcement audits print `name: PASS x/y`,
// node --test prints the TAP summary `ℹ pass N`. ALL of these were blind:
// no mention regex alternative covers plain node execution of spec files,
// and `node --test` itself matched nothing — proven empirically: dozens of
// real node --test runs of this very suite never registered in the live
// session ledger.

test("B2.8 plain node execution of a .spec.mjs audit script with 'N/N GREEN' output → test_run recorded", () => {
  const root = mkRoot();
  writeLedger(root, baseLedger());
  runHook(LEDGER, {
    session_id: "sess-test", tool_name: "exec",
    tool_input: { command: 'cd "D:/git/primebrick/_lanes/iam/primebrick-workspace" && node scripts/ory-iam-probe/probe.spec.mjs' },
    tool_response: { output: "ok 1 — hydra healthy\n...\n15/15 GREEN\n", success: true },
  }, { DEVIN_PROJECT_DIR: root });
  assert.equal((readLedger(root).test_runs ?? []).length, 1, "plain-script spec execution must register");
});

test("B2.9 node --test execution with TAP summary 'ℹ pass N' → test_run recorded", () => {
  const root = mkRoot();
  writeLedger(root, baseLedger());
  runHook(LEDGER, {
    session_id: "sess-test", tool_name: "exec",
    tool_input: { command: "node --test enforcement-hardening.spec.mjs" },
    tool_response: { output: "✔ B1.1 ...\nℹ tests 25\nℹ pass 25\nℹ fail 0\n", success: true },
  }, { DEVIN_PROJECT_DIR: root });
  assert.equal((readLedger(root).test_runs ?? []).length, 1, "node --test execution must register");
});

test("B2.10 red spec run '5/15 GREEN-shape partial' + success=false → recorded with success=false", () => {
  const root = mkRoot();
  writeLedger(root, baseLedger());
  runHook(LEDGER, {
    session_id: "sess-test", tool_name: "exec",
    tool_input: { command: "node scripts/ory-iam-probe/probe.spec.mjs" },
    tool_response: { output: "FAIL 7 — kratos whoami\n...\n5/15 GREEN\n", success: false },
  }, { DEVIN_PROJECT_DIR: root });
  const runs = readLedger(root).test_runs ?? [];
  assert.equal(runs.length, 1, "a red spec run is still a spec execution");
  assert.equal(runs[0].success, false, "the red verdict must be carried");
});

test("B2.12 quoted spec-file path (Windows paths with spaces are quoted in real commands) → test_run recorded — regression: the first amendment excluded the quote character", () => {
  const root = mkRoot();
  writeLedger(root, baseLedger());
  runHook(LEDGER, {
    session_id: "sess-test", tool_name: "exec",
    tool_input: { command: 'node "D:/git/primebrick/temp/probe-mini.spec.mjs"' },
    tool_response: { output: "ok 1 — probe\n1/1 GREEN\n", success: true },
  }, { DEVIN_PROJECT_DIR: root });
  assert.equal((readLedger(root).test_runs ?? []).length, 1, "quoted spec paths must register");
});

test("B2.11 plain-script spec mention with empty output → NOT registered (guard: mention is not execution)", () => {
  const root = mkRoot();
  writeLedger(root, baseLedger());
  runHook(LEDGER, {
    session_id: "sess-test", tool_name: "exec",
    tool_input: { command: "node scripts/ory-iam-probe/probe.spec.mjs" },
    tool_response: { output: "", success: true },
  }, { DEVIN_PROJECT_DIR: root });
  assert.equal((readLedger(root).test_runs ?? []).length, 0, "silent output carries no execution evidence");
});

// ═══ B3 — stop-gate filesystem backstop ═══

test("B3.1 shell-written impl file (zero ledger edits) in a mentioned repo → stop BLOCKS spec-first", () => {
  const root = mkRoot();
  const repo = mkFixtureRepo(root, "primebrick-v3-dal-py");
  // the write happened through the shell — the ledger never saw an edit event
  writeFileSync(join(repo, "src", "primebrick_dal", "executor.py"), "# shell-written change\n");
  writeLedger(root, baseLedger({ repo_mentions: [repo] }));
  const r = runHook(STOP, { session_id: "sess-test" }, { DEVIN_PROJECT_DIR: root });
  assert.equal(decisionOf(r), "block", `backstop must catch shell writes — got pass`);
  assert.match(r.stdout, /spec-first/i);
});

test("B3.2 dirty file with mtime BEFORE the session window → pass (no false positive on pre-existing dirt)", () => {
  const root = mkRoot();
  const repo = mkFixtureRepo(root, "primebrick-v3-dal-py");
  writeFileSync(join(repo, "src", "primebrick_dal", "executor.py"), "# old dirt\n");
  const old = new Date(Date.now() - 3_600_000);
  utimesSync(join(repo, "src", "primebrick_dal", "executor.py"), old, old);
  writeLedger(root, baseLedger({ repo_mentions: [repo] }));
  const r = runHook(STOP, { session_id: "sess-test" }, { DEVIN_PROJECT_DIR: root });
  assert.equal(decisionOf(r), "pass", `pre-existing dirt must not block — ${r.stdout.slice(0, 200)}`);
});

test("B3.3 impl dirty + commit in repo git log after T0 → commit obligation discharged (spec-first still blocks)", () => {
  const root = mkRoot();
  const repo = mkFixtureRepo(root, "primebrick-v3-dal-py");
  writeFileSync(join(repo, "src", "primebrick_dal", "executor.py"), "# change\n");
  git(repo, ["add", "-A"]);
  git(repo, ["-c", "user.email=t@t", "-c", "user.name=t", "commit", "-q", "-m", "session work"]);
  // and a second uncommitted shell write so the backstop still sees impl dirt
  writeFileSync(join(repo, "src", "primebrick_dal", "executor.py"), "# more\n");
  writeLedger(root, baseLedger({ repo_mentions: [repo] }));
  const r = runHook(STOP, { session_id: "sess-test" }, { DEVIN_PROJECT_DIR: root });
  assert.equal(decisionOf(r), "block");
  assert.doesNotMatch(r.stdout, /COMMIT MANCANTE/, "git-log commit must discharge the commit obligation");
  assert.match(r.stdout, /spec-first/i);
});

// ═══ B4 — push-check delivery truth (2026-12-28, escalation tasty-firefly /
// gleaming-witness anatomy): the check measured `@{u}..HEAD`, but lane branches
// created off origin/develop inherit upstream=origin/develop through git's
// autoSetupMerge default — censused across the fleet (security us-v3,
// compliance fe/us-v3, cs core-cs/sdk-cs). For those lanes @{u}..HEAD NEVER
// empties for the branch's whole life: perfect push discipline cannot
// discharge the obligation (measured live: 16 commits "unpushed" while
// origin/feature/security-lane == HEAD exactly). The obligation's truth is
// delivery — "il lavoro non e' consegnato finche' non e' su origin" — i.e.
// containment in ANY remote-tracking ref, never integration into develop.

test("B4.1 lane commit contained in a remote-tracking ref but upstream tracks origin/develop → NO push violation", () => {
  const root = mkRoot();
  const repo = mkFixtureRepo(root, "primebrick-us-v3");
  writeFileSync(join(repo, "src", "primebrick_dal", "executor.py"), "# lane work\n");
  git(repo, ["add", "-A"]);
  git(repo, ["-c", "user.email=t@t", "-c", "user.name=t", "commit", "-q", "-m", "lane work"]);
  // the lane PUSHED everything to its own branch — but upstream is
  // origin/develop (the fleet-default misconfiguration): @{u}..HEAD is
  // non-empty forever, containment is empty
  git(repo, ["update-ref", "refs/remotes/origin/develop", "HEAD~1"]);
  git(repo, ["update-ref", "refs/remotes/origin/feature-x", "HEAD"]);
  git(repo, ["config", "remote.origin.url", "x"]);
  git(repo, ["config", "remote.origin.fetch", "+refs/heads/*:refs/remotes/origin/*"]);
  git(repo, ["config", "branch.develop.remote", "origin"]);
  git(repo, ["config", "branch.develop.merge", "refs/heads/develop"]);
  writeLedger(root, baseLedger({
    repo_mentions: [repo],
    edits: [{ path: `${repo}/src/primebrick_dal/executor.py`, ts: new Date().toISOString(), class: "impl" }],
  }));
  const r = runHook(STOP, { session_id: "sess-test" }, { DEVIN_PROJECT_DIR: root });
  assert.doesNotMatch(r.stdout, /PUSH MANCANTE/, "delivered work must never read as unpushed — containment is the truth");
});

test("B4.2 lane commit NOT in any remote-tracking ref → push violation fires (true positive preserved)", () => {
  const root = mkRoot();
  const repo = mkFixtureRepo(root, "primebrick-us-v3");
  writeFileSync(join(repo, "src", "primebrick_dal", "executor.py"), "# lane work\n");
  git(repo, ["add", "-A"]);
  git(repo, ["-c", "user.email=t@t", "-c", "user.name=t", "commit", "-q", "-m", "lane work"]);
  writeLedger(root, baseLedger({
    repo_mentions: [repo],
    edits: [{ path: `${repo}/src/primebrick_dal/executor.py`, ts: new Date().toISOString(), class: "impl" }],
  }));
  const r = runHook(STOP, { session_id: "sess-test" }, { DEVIN_PROJECT_DIR: root });
  assert.equal(decisionOf(r), "block");
  assert.match(r.stdout, /PUSH MANCANTE/, "undelivered work must still be caught");
});

// ═══ C — hook integrity (git-as-truth: the versioned workspace repo IS the
// manifest — drift = working-tree dirt in the hooks subtree, untracked
// additions included; committed changes are publicly traced by git itself) ═══

function plantIntegritySandbox(root, { tamperHook = false, untrackedNew = false } = {}) {
  // the live hooks tree lives INSIDE the versioned workspace repo exactly
  // like production (devin-workspace/hooks, .devin being a junction into it)
  const wsDir = join(root, "primebrick-workspace");
  const hooksDir = join(wsDir, "devin-workspace", "hooks");
  mkdirSync(hooksDir, { recursive: true });
  const realFiles = ["doc-first-gate.mjs", "session-ledger.mjs", "stop-gate.mjs", "protocol-inject.mjs"];
  for (const f of realFiles) {
    writeFileSync(join(hooksDir, f), readFileSync(join(HOOKS, f), "utf8"));
  }
  writeFileSync(join(wsDir, "devin-workspace", "hooks.v1.json"), readFileSync(join(HOOKS, "..", "hooks.v1.json"), "utf8"));
  git(wsDir, ["init", "-q", "-b", "develop"]);
  git(wsDir, ["add", "-A"]);
  git(wsDir, ["-c", "user.email=t@t", "-c", "user.name=t", "commit", "-q", "-m", "baseline"]);
  if (tamperHook) {
    writeFileSync(join(hooksDir, "stop-gate.mjs"), readFileSync(join(hooksDir, "stop-gate.mjs"), "utf8") + "\n// tampered\n");
  }
  if (untrackedNew) {
    writeFileSync(join(hooksDir, "rogue-new-hook.mjs"), "// uncommitted enforcement artifact\n");
  }
  return { hooksDir };
}

test("C.1 tampered hook file → protocol-inject carries the drift warning + stop-gate BLOCKS hook-integrity", () => {
  const root = mkRoot();
  plantIntegritySandbox(root, { tamperHook: true });
  writeLedger(root, baseLedger());
  const inj = runHook(INJECT, { session_id: "sess-test", hook_event_name: "UserPromptSubmit" }, { DEVIN_PROJECT_DIR: root });
  assert.match(inj.stdout, /HOOK INTEGRITY DRIFT/, `inject must surface the exact drift warning — ${inj.stdout.slice(0, 300)}`);
  const stop = runHook(STOP, { session_id: "sess-test" }, { DEVIN_PROJECT_DIR: root });
  assert.equal(decisionOf(stop), "block");
  assert.match(stop.stdout, /HOOK INTEGRITY DRIFT/);
});

test("C.1b uncommitted new artifact in the hooks dir → same drift treatment", () => {
  const root = mkRoot();
  plantIntegritySandbox(root, { untrackedNew: true });
  writeLedger(root, baseLedger());
  const stop = runHook(STOP, { session_id: "sess-test" }, { DEVIN_PROJECT_DIR: root });
  assert.equal(decisionOf(stop), "block");
  assert.match(stop.stdout, /HOOK INTEGRITY DRIFT/);
});

test("C.2 pristine hooks + clean tree → zero integrity violations", () => {
  const root = mkRoot();
  plantIntegritySandbox(root);
  writeLedger(root, baseLedger());
  const inj = runHook(INJECT, { session_id: "sess-test", hook_event_name: "UserPromptSubmit" }, { DEVIN_PROJECT_DIR: root });
  assert.doesNotMatch(inj.stdout, /HOOK INTEGRITY DRIFT/, "pristine state must stay silent — topic prose in canonical doctrine is not a warning (measure precision fixed 2026-12-24: the exact marker is the signal)");
  const stop = runHook(STOP, { session_id: "sess-test" }, { DEVIN_PROJECT_DIR: root });
  assert.equal(decisionOf(stop), "pass", `pristine must pass — ${stop.stdout.slice(0, 300)}`);
});

// ═══ D — anti-loop escalation visibility ═══

test("D.1 third block of the same class → gate opens BUT the escalation lands in the append-only log", () => {
  const root = mkRoot();
  const repo = mkFixtureRepo(root, "primebrick-v3-dal-py");
  writeFileSync(join(repo, "src", "primebrick_dal", "executor.py"), "# shell-write\n");
  writeLedger(root, baseLedger({
    repo_mentions: [repo],
    // every violation class the scenario produces already has its budget
    // exhausted — otherwise the gate LEGITIMATELY blocks on the other classes.
    // (2026-12-28: push joins the list — the delivery-truth repair makes the
    // fixture's never-pushed commits realistically visible, where the
    // upstream-based scan used to skip upstreamless fixture repos entirely)
    stop_blocks: { "spec-first": 2, "commit": 2, "plan-ledger": 2, "push": 2 },
  }));
  const r = runHook(STOP, { session_id: "sess-test" }, { DEVIN_PROJECT_DIR: root });
  assert.equal(decisionOf(r), "pass", "anti-loop opens after budget exhaustion");
  const logPath = join(root, "temp", "hookstate", "escalations.jsonl");
  assert.ok(existsSync(logPath), "escalations.jsonl must exist");
  assert.match(readFileSync(logPath, "utf8"), /spec-first/);
});

test("D.2 an open escalation is injected into the protocol context every following turn", () => {
  const root = mkRoot();
  mkdirSync(join(root, "temp", "hookstate"), { recursive: true });
  writeFileSync(
    join(root, "temp", "hookstate", "escalations.jsonl"),
    JSON.stringify({ class: "spec-first", ts: T0.toISOString(), session_id: "sess-test" }) + "\n",
  );
  writeLedger(root, baseLedger());
  const inj = runHook(INJECT, { session_id: "sess-test", hook_event_name: "UserPromptSubmit" }, { DEVIN_PROJECT_DIR: root });
  assert.match(inj.stdout, /escalat/i, `escalation must nag in-context — ${inj.stdout.slice(0, 300)}`);
});

// ═══ D.3-D.6 — escalation RESOLUTION state (2026-12-28, explicit user order:
// "se è risolta deve sparire — o è risolto o non è risolto"). Resolution is an
// append-only event in the same audit log — never deletion. An escalation is
// OPEN when inside the 48h window AND no resolution of the same class+session
// carries a LATER ts (a violation re-occurring after resolution nags again —
// correct). The gate's anti-loop engine is untouched per standing user order;
// this family governs visibility state only.

test("D.3 open escalation + later resolution same class+session → injection silent for it", () => {
  const root = mkRoot();
  mkdirSync(join(root, "temp", "hookstate"), { recursive: true });
  const t1 = new Date(T0.getTime() + 3600_000);
  writeFileSync(
    join(root, "temp", "hookstate", "escalations.jsonl"),
    JSON.stringify({ class: "spec-run", ts: T0.toISOString(), session_id: "sess-test" }) + "\n" +
    JSON.stringify({ class: "spec-run", ts: t1.toISOString(), session_id: "sess-test", resolved: true, evidence: "spec verdi misurate", actor: "ops" }) + "\n",
  );
  writeLedger(root, baseLedger());
  const inj = runHook(INJECT, { session_id: "sess-test", hook_event_name: "UserPromptSubmit" }, { DEVIN_PROJECT_DIR: root });
  assert.doesNotMatch(inj.stdout, /ESCALATION APERTE/i, `a resolved escalation must disappear — ${inj.stdout.slice(0, 300)}`);
});

test("D.4 resolution of a DIFFERENT session → the open one still nags (negative control)", () => {
  const root = mkRoot();
  mkdirSync(join(root, "temp", "hookstate"), { recursive: true });
  const t1 = new Date(T0.getTime() + 3600_000);
  writeFileSync(
    join(root, "temp", "hookstate", "escalations.jsonl"),
    JSON.stringify({ class: "spec-run", ts: T0.toISOString(), session_id: "sess-open" }) + "\n" +
    JSON.stringify({ class: "spec-run", ts: t1.toISOString(), session_id: "sess-other", resolved: true, evidence: "x", actor: "ops" }) + "\n",
  );
  writeLedger(root, baseLedger());
  const inj = runHook(INJECT, { session_id: "sess-test", hook_event_name: "UserPromptSubmit" }, { DEVIN_PROJECT_DIR: root });
  assert.match(inj.stdout, /ESCALATION APERTE/i, "unresolved escalation must keep nagging");
  assert.match(inj.stdout, /sess-open/, "the open session must be the visible one");
});

test("D.5 resolution with ts BEFORE the escalation → still nags (resolutions cover only earlier violations)", () => {
  const root = mkRoot();
  mkdirSync(join(root, "temp", "hookstate"), { recursive: true });
  const t1 = new Date(T0.getTime() + 3600_000);
  writeFileSync(
    join(root, "temp", "hookstate", "escalations.jsonl"),
    JSON.stringify({ class: "spec-run", ts: T0.toISOString(), session_id: "sess-test", resolved: true, evidence: "old fix", actor: "ops" }) + "\n" +
    JSON.stringify({ class: "spec-run", ts: t1.toISOString(), session_id: "sess-test" }) + "\n",
  );
  writeLedger(root, baseLedger());
  const inj = runHook(INJECT, { session_id: "sess-test", hook_event_name: "UserPromptSubmit" }, { DEVIN_PROJECT_DIR: root });
  assert.match(inj.stdout, /ESCALATION APERTE/i, "a violation newer than its resolution is OPEN — ordering is the semantics");
});

test("D.6 escalation-resolve CLI: appends a wellformed resolution for an open pair, refuses a nonexistent one", () => {
  const root = mkRoot();
  mkdirSync(join(root, "temp", "hookstate"), { recursive: true });
  const logPath = join(root, "temp", "hookstate", "escalations.jsonl");
  writeFileSync(logPath, JSON.stringify({ class: "spec-run", ts: T0.toISOString(), session_id: "sess-test" }) + "\n");
  const cli = join(HOOKS, "escalation-resolve.mjs");
  const ok = spawnSync("node", [cli, "spec-run", "sess-test", "verificato verde in container"], {
    encoding: "utf8", env: { ...process.env, DEVIN_PROJECT_DIR: root }, timeout: 10000,
  });
  assert.equal(ok.status, 0, `resolution of an open pair must succeed — ${(ok.stderr || "").slice(0, 200)}`);
  const entries = readFileSync(logPath, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
  const res = entries.find((e) => e.resolved === true);
  assert.ok(res, "a resolution entry must land in the append-only log");
  assert.equal(res.class, "spec-run");
  assert.equal(res.session_id, "sess-test");
  assert.equal(res.evidence, "verificato verde in container");
  assert.ok(new Date(res.ts).getTime() > T0.getTime(), "resolution ts must be now-ish, after the escalation");
  const bad = spawnSync("node", [cli, "push", "sess-never-existed", "niente"], {
    encoding: "utf8", env: { ...process.env, DEVIN_PROJECT_DIR: root }, timeout: 10000,
  });
  assert.notEqual(bad.status, 0, "resolving a pair with no open escalation must refuse");
  const after = readFileSync(logPath, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
  assert.equal(after.filter((e) => e.session_id === "sess-never-existed").length, 0, "a refused resolution appends nothing");
});
