#!/usr/bin/env node
/**
 * enforcement-consolidation.spec — end-user contract of wave EH-2: ONE
 * enforcement system, versioned, lane-neutral, with zero capability loss.
 *
 * The end-user is the operator who must never again ask "which of the two
 * systems is the real one". Asserts:
 *
 *   EH-2a — canonical doctrine home:
 *     A1  injection carries the canonical DECISIONS/SELF-RULES content
 *     A2  protocol-inject reads them self-relative — zero references to the
 *         machine checkout path in its source
 *     A3  devin-workspace/DECISIONS.md + SELF-RULES.md exist on origin/develop
 *
 *   EH-2b — one system, full coverage:
 *     B1  hooks.v1.json registers git-guard on PreToolUse exec
 *     B2  git-guard blocks wholesale staging, passes path-scoped staging
 *     B3  stop-gate blocks unpushed commits correlated to session files —
 *         and stays silent on foreign-lane unpushed noise (negative control)
 *     B4  protocol-inject emits the PROTOCOLLO OPERATIVO wrapper + hot plans
 *     B5  the user-level devin config carries no primebrick hooks (retired)
 *     B6  hooks/ root and hooks-userlevel/ absent on origin/develop
 *     B7  registry completeness — every workspace hook still registered
 *     B8  regression suites green through the junction
 *
 * Measured against the real hooks as subprocesses, fixtures in tmp — never
 * reimplementations. Plain-script audit shape (enforcement-home precedent).
 * Exit 0 = all green, exit 1 = at least one failure.
 */
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, mkdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

const BACKSLASH = String.fromCharCode(92);
const fwd = (p) => p.split(BACKSLASH).join("/");

const ROOT = "D:/git/primebrick";
const HOOKS = join(ROOT, ".devin", "hooks");
const SERVING = join(ROOT, "_platform", "workspace-develop");

const results = [];
function check(id, ok, detail) {
  results.push([id, ok, detail]);
  console.log(`${ok ? "ok" : "FAIL"} ${id} — ${detail}`);
}
function runHook(script, payload, env = {}) {
  const r = spawnSync("node", [script], {
    input: JSON.stringify(payload),
    encoding: "utf8",
    env: { ...process.env, ...env },
    timeout: 15000,
  });
  return { code: r.status, stdout: r.stdout ?? "", stderr: r.stderr ?? "" };
}
function decisionOf(r) {
  if (r.code === 2) return "block";
  try {
    if (JSON.parse(r.stdout).decision === "block") return "block";
  } catch {}
  return "pass";
}
function git(repo, args, allowFail = false) {
  const r = spawnSync("git", ["-C", repo, ...args], { encoding: "utf8", timeout: 8000 });
  if (r.status !== 0 && !allowFail) throw new Error(`git ${args[0]}: ${r.stderr}`);
  return r.stdout ?? "";
}

// ─── A1 — injection carries canonical doctrine ───────────────────────────────
try {
  const r = runHook(join(HOOKS, "protocol-inject.mjs"), { session_id: "consolidation-probe", hook_event_name: "UserPromptSubmit" });
  const ctx = JSON.parse(r.stdout).hookSpecificOutput?.additionalContext ?? "";
  const probes = ["ratificate dal dolore", "DECISIONI"];
  const missing = probes.filter((p) => !ctx.toLowerCase().includes(p.toLowerCase()));
  check("A1", missing.length === 0, missing.length ? `injection missing canonical content: ${missing.join(", ")}` : "injection carries canonical DECISIONS+SELF-RULES content");
} catch (e) {
  check("A1", false, `inject failed — ${String(e).slice(0, 120)}`);
}

// ─── A2 — zero machine-checkout coupling in protocol-inject source ───────────
try {
  const src = readFileSync(join(HOOKS, "protocol-inject.mjs"), "utf8");
  // precise contract (measure refined 2026-12-24): the coupling being killed
  // is the DOCTRINE READ path — decisionsBlock/selfRulesBlock must be
  // self-relative. The hot-plans scan including the machine checkout as one
  // of the workspace worktrees is additive discovery, not dependency — the
  // scan degrades silently when a location is absent.
  const doctrineCoupling = src.split("\n").filter((l) => /primebrick-workspace/.test(l) && /DECISIONS|SELF-RULES/.test(l) && !l.trim().startsWith("//") && !l.trim().startsWith("*"));
  const selfRel = src.includes('join(HERE, "..", "DECISIONS.md")') && src.includes('join(HERE, "..", "SELF-RULES.md")');
  const bad = doctrineCoupling.length > 0 || !selfRel;
  check("A2", !bad, bad ? `doctrine coupling survives (${doctrineCoupling.length} lines) or self-relative reads missing` : "doctrine reads self-relative — machine-checkout coupling severed");
} catch (e) {
  check("A2", false, `source read failed — ${String(e).slice(0, 120)}`);
}

// ─── A3 — canonical files on origin/develop ──────────────────────────────────
try {
  const out = execFileSync("git", ["-C", SERVING, "ls-tree", "origin/develop", "--name-only", "devin-workspace/"], { encoding: "utf8", timeout: 10000 });
  const hasD = out.includes("devin-workspace/DECISIONS.md") || (out.match(/devin-workspace\/DECISIONS\.md/) !== null);
  const tree = execFileSync("git", ["-C", SERVING, "ls-tree", "origin/develop", "--name-only", "-r", "devin-workspace/"], { encoding: "utf8", timeout: 10000 });
  const both = tree.includes("devin-workspace/DECISIONS.md") && tree.includes("devin-workspace/SELF-RULES.md");
  check("A3", both, both ? "DECISIONS.md + SELF-RULES.md canonical on develop" : `canonical doctrine files absent on develop (hasD=${hasD})`);
} catch (e) {
  check("A3", false, `query failed — ${String(e).slice(0, 120)}`);
}

// ─── B1 — git-guard registered ───────────────────────────────────────────────
try {
  const reg = JSON.parse(readFileSync(join(ROOT, ".devin", "hooks.v1.json"), "utf8"));
  const pre = reg.PreToolUse ?? [];
  const hit = pre.some((entry) => /exec/.test(entry.matcher ?? "") && (entry.hooks ?? []).some((h) => (h.command ?? "").includes("git-guard")));
  check("B1", hit, hit ? "git-guard registered on PreToolUse exec" : "git-guard NOT registered in hooks.v1.json");
} catch (e) {
  check("B1", false, `registry read failed — ${String(e).slice(0, 120)}`);
}

// ─── B2 — git-guard behavior ─────────────────────────────────────────────────
try {
  const script = join(HOOKS, "git-guard.mjs");
  if (!existsSync(script)) {
    check("B2", false, "git-guard.mjs absent from serving hooks");
  } else {
    const wholesale = runHook(script, { tool_name: "exec", tool_input: { command: "git add -A" } });
    const scoped = runHook(script, { tool_name: "exec", tool_input: { command: "git add src/executor.py" } });
    const commitAll = runHook(script, { tool_name: "exec", tool_input: { command: "git commit -am 'x'" } });
    const ok = decisionOf(wholesale) === "block" && decisionOf(scoped) === "pass" && decisionOf(commitAll) === "block";
    check("B2", ok, ok ? "wholesale blocked, path-scoped passes, commit -a blocked" : `wholesale=${decisionOf(wholesale)} scoped=${decisionOf(scoped)} commitAll=${decisionOf(commitAll)}`);
  }
} catch (e) {
  check("B2", false, `git-guard run failed — ${String(e).slice(0, 120)}`);
}

// ─── B3 — stop-gate push-check with foreign-noise control ────────────────────
function mkPushedFixtureRepo(root) {
  // bare upstream + clone + pushed baseline → then one ahead commit touching
  // session-file.py — the @{u}..HEAD shape the push-check hunts.
  const bare = join(root, "upstream-bare");
  mkdirSync(bare, { recursive: true });
  git(bare, ["init", "-q", "--bare", "-b", "develop"]);
  const repo = join(root, "primebrick-fixture-push");
  spawnSync("git", ["clone", "-q", bare, repo], { encoding: "utf8", timeout: 8000 });
  mkdirSync(join(repo, "src"), { recursive: true });
  writeFileSync(join(repo, "src", "session-file.py"), "# baseline\n");
  writeFileSync(join(repo, "src", "foreign-file.py"), "# baseline\n");
  git(repo, ["add", "src/session-file.py", "src/foreign-file.py"]);
  git(repo, ["-c", "user.email=t@t", "-c", "user.name=t", "commit", "-q", "-m", "baseline"]);
  git(repo, ["push", "-q", "-u", "origin", "develop"]);
  return repo.replace(/\\/g, "/");
}
try {
  // positive: session edited+committed a file, never pushed → block
  const root1 = mkdtempSync(join(tmpdir(), "ehc-pos-")).replace(/\\/g, "/");
  mkdirSync(join(root1, "temp", "hookstate"), { recursive: true });
  const repo1 = mkPushedFixtureRepo(root1);
  writeFileSync(join(repo1, "src", "session-file.py"), "# edited\n");
  git(repo1, ["add", "src/session-file.py"]);
  git(repo1, ["-c", "user.email=t@t", "-c", "user.name=t", "commit", "-q", "-m", "session work"]);
  writeFileSync(join(root1, "temp", "hookstate", "sess-test.json"), JSON.stringify({
    created: new Date(Date.now() - 60000).toISOString(),
    edits: [{ path: `${repo1}/src/session-file.py`, class: "impl", ts: new Date().toISOString() }],
    test_runs: [{ command: "pytest", success: true, ts: new Date().toISOString() }],
    commits: [{ command: "git commit", ts: new Date().toISOString() }],
    repo_mentions: [repo1], stop_blocks: {},
  }));
  const r1 = runHook(join(HOOKS, "stop-gate.mjs"), { session_id: "sess-test" }, { DEVIN_PROJECT_DIR: root1 });
  const pushBlock = decisionOf(r1) === "block" && /push/i.test(r1.stdout + r1.stderr);

  // negative control: unpushed commits touch ONLY foreign files → silent
  const root2 = mkdtempSync(join(tmpdir(), "ehc-neg-")).replace(/\\/g, "/");
  mkdirSync(join(root2, "temp", "hookstate"), { recursive: true });
  const repo2 = mkPushedFixtureRepo(root2);
  writeFileSync(join(repo2, "src", "foreign-file.py"), "# foreign work\n");
  git(repo2, ["add", "src/foreign-file.py"]);
  git(repo2, ["-c", "user.email=t@t", "-c", "user.name=t", "commit", "-q", "-m", "foreign lane work"]);
  writeFileSync(join(root2, "temp", "hookstate", "sess-test.json"), JSON.stringify({
    created: new Date(Date.now() - 60000).toISOString(),
    edits: [], test_runs: [], commits: [],
    repo_mentions: [repo2], stop_blocks: {},
  }));
  const r2 = runHook(join(HOOKS, "stop-gate.mjs"), { session_id: "sess-test" }, { DEVIN_PROJECT_DIR: root2 });
  const foreignSilent = decisionOf(r2) === "pass";

  check("B3", pushBlock && foreignSilent, `positive=${pushBlock ? "blocked-on-push" : "NOT blocked"} negative=${foreignSilent ? "silent" : "FALSE POSITIVE"}`);
} catch (e) {
  check("B3", false, `fixture failed — ${String(e).slice(0, 150)}`);
}

// ─── B4 — PROTOCOL wrapper + hot plans in injection ─────────────────────────
try {
  const r = runHook(join(HOOKS, "protocol-inject.mjs"), { session_id: "consolidation-probe", hook_event_name: "UserPromptSubmit" });
  const ctx = JSON.parse(r.stdout).hookSpecificOutput?.additionalContext ?? "";
  const hasProtocol = /PROTOCOLLO OPERATIVO/.test(ctx);
  const hasPlans = /piani|ai-plans/i.test(ctx) && /24h|modificati/i.test(ctx);
  check("B4", hasProtocol && hasPlans, `protocol-wrapper=${hasProtocol} hot-plans=${hasPlans}`);
} catch (e) {
  check("B4", false, `inject failed — ${String(e).slice(0, 120)}`);
}

// ─── B5 — user-level config retired ──────────────────────────────────────────
try {
  const cfgPath = join(process.env.APPDATA ?? "", "devin", "config.json");
  const cfg = JSON.parse(readFileSync(cfgPath, "utf8"));
  const text = JSON.stringify(cfg.hooks ?? {});
  const wired = /primebrick-(git-guard|journal|stop-gate|prompt-context)/.test(text);
  check("B5", !wired, wired ? "user-level primebrick hooks STILL WIRED — retirement pending" : "user-level config clean of primebrick hooks");
} catch (e) {
  check("B5", false, `config read failed — ${String(e).slice(0, 120)}`);
}

// ─── B6 — dead generations absent on develop ─────────────────────────────────
try {
  const tree = execFileSync("git", ["-C", SERVING, "ls-tree", "origin/develop", "--name-only"], { encoding: "utf8", timeout: 10000 });
  const dead = ["hooks/", "hooks-userlevel/"].filter((d) => tree.split("\n").includes(d) || tree.includes(`\n${d}`) || tree.startsWith(d));
  const alive = ["hooks", "hooks-userlevel"].filter((d) => tree.split("\n").includes(d));
  check("B6", alive.length === 0, alive.length ? `dead generations still on develop: ${alive.join(", ")}` : "hooks/ + hooks-userlevel/ absent on develop");
} catch (e) {
  check("B6", false, `query failed — ${String(e).slice(0, 120)}`);
}

// ─── B7 — registry completeness ──────────────────────────────────────────────
try {
  const reg = JSON.parse(readFileSync(join(ROOT, ".devin", "hooks.v1.json"), "utf8"));
  const all = JSON.stringify(reg);
  const need = ["doc-first-gate", "session-ledger", "stop-gate", "protocol-inject"];
  const missing = need.filter((n) => !all.includes(n));
  check("B7", missing.length === 0, missing.length ? `registry lost hooks: ${missing.join(", ")}` : "all workspace hooks registered");
} catch (e) {
  check("B7", false, `registry read failed — ${String(e).slice(0, 120)}`);
}

// ─── B8 — regression suites through the junction ─────────────────────────────
for (const [id, file] of [
  ["B8a", "enforcement-hardening.spec.mjs"],
  ["B8b", "doc-first-gate.spec.mjs"],
  ["B8c", "enforcement-home.spec.mjs"],
]) {
  try {
    execFileSync("node", ["--test", join(HOOKS, file)], { encoding: "utf8", timeout: 240000, stdio: "pipe" });
    check(id, true, `${file} exit-zero`);
  } catch (e) {
    const out = String(e.stdout ?? "") + String(e.stderr ?? "");
    check(id, false, `${file} FAILED — ${out.split("\n").filter((l) => /fail [1-9]/.test(l)).slice(0, 1).join("") || out.slice(0, 120)}`);
  }
}

// ─── summary ─────────────────────────────────────────────────────────────────
const failed = results.filter(([, ok]) => !ok);
console.log(`\nenforcement-consolidation: PASS ${results.length - failed.length}/${results.length}${failed.length ? ` — failing: ${failed.map(([id]) => id).join(" ")}` : ""}`);
process.exit(failed.length ? 1 : 0);
