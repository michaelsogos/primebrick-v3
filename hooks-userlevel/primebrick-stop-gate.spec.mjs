#!/usr/bin/env node
/**
 * primebrick-stop-gate.spec — end-user contract of the user-level stop gate.
 * The end-user is the operator whose sessions must never be loop-blocked by
 * foreign lane state. Measured against the REAL hook as a subprocess with
 * fixture journals + fixture git repos in a sandbox — never reimplementations.
 *
 * Defects under test (measured in production on 2026-12-24, session horse-gravity):
 *   CASE-DISCHARGE — the gate lowercases paths for Windows comparison but then
 *     feeds the lowercased pathspec to `git log`, which is case-sensitive:
 *     discharge NEVER fires for files with uppercase letters → any foreign dirt
 *     on any file the session ever touched becomes a permanent false block.
 *   LOOP-BUDGET — the anti-loop counter is keyed session:prompt_id, so every
 *     new user prompt resets the budget: an indisposable violation (foreign
 *     lane state) blocks forever, three times per prompt, for the whole session.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, mkdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

const HOOK = "C:/Users/Micha/AppData/Roaming/devin/hooks/primebrick-stop-gate.mjs";

function mkSandbox() {
  // the sandbox IS the workspace root — fixture repos live inside it
  const ws = mkdtempSync(join(tmpdir(), "sgw-")).split(String.fromCharCode(92)).join("/").toLowerCase();
  const home = mkdtempSync(join(tmpdir(), "sgh-")).split(String.fromCharCode(92)).join("/");
  mkdirSync(join(home, "journal"), { recursive: true });
  return { ws, home };
}

function git(repo, args, env = {}) {
  const r = spawnSync("git", ["-C", repo, ...args], { encoding: "utf8", timeout: 8000, env: { ...process.env, ...env } });
  if (r.status !== 0) throw new Error(`git ${args[0]} failed: ${r.stderr}`);
  return r.stdout;
}

/** fixture repo shaped like the machine fe-v3 checkout, with the canonical
 *  mixed-case explorer file committed. Returns the repo abs path (lowercase). */
function mkFeRepo(ws) {
  const repo = join(ws, "primebrick-fe-v3");
  const fdir = join(repo, "src", "lib", "components", "explorer-page");
  mkdirSync(fdir, { recursive: true });
  writeFileSync(join(fdir, "ExplorerPage.svelte"), "<!-- baseline -->\n");
  git(repo, ["init", "-q", "-b", "develop"]);
  git(repo, ["add", "-A"]);
  // deterministic commit dates — discharge compares epoch SECONDS: fixture
  // commits without explicit dates land in the same second as the journal
  // entries and the outcomes become timing noise (measured)
  const past = { GIT_COMMITTER_DATE: "2026-12-20T10:00:00Z", GIT_AUTHOR_DATE: "2026-12-20T10:00:00Z" };
  git(repo, ["-c", "user.email=t@t", "-c", "user.name=t", "commit", "-q", "-m", "baseline"], past);
  return repo.split(String.fromCharCode(92)).join("/").toLowerCase();
}

function writeJournal(home, entries, session = "sess-test") {
  writeFileSync(
    join(home, "journal", `${session}.jsonl`),
    entries.map((e) => JSON.stringify(e)).join("\n") + "\n",
  );
}

function runGate(home, ws, payload) {
  const r = spawnSync("node", [HOOK], {
    input: JSON.stringify(payload),
    encoding: "utf8",
    env: { ...process.env, PRIMEBRICK_HOOKS_HOME: home, PRIMEBRICK_WS_ROOT: ws + "/" },
    timeout: 15000,
  });
  return { code: r.status, stdout: r.stdout ?? "", stderr: r.stderr ?? "" };
}

function blocked(result) {
  try { return JSON.parse(result.stdout).decision === "block"; } catch { return false; }
}

// ─── CASE-DISCHARGE: committed-then-foreign-dirt must NOT block ─────────────
// the exact production scenario: the session edited ExplorerPage.svelte on
// 12-21 (pre-lane era, legitimate), the release swept it into commits, foreign
// lane dirt sits on it now. The session's obligation is long discharged —
// the gate must pass. Today it blocks forever because the lowercased git
// pathspec never matches the real-case file.
test("CASE-DISCHARGE: edit swept by a later commit + fresh foreign dirt → pass, no false attribution", () => {
  const { ws, home } = mkSandbox();
  const repo = mkFeRepo(ws);
  const rel = "src/lib/components/explorer-page/ExplorerPage.svelte";
  // the sweep: a commit touching the file AFTER the session's edit time
  writeFileSync(join(repo, rel), "<!-- swept by release -->\n");
  git(repo, ["add", "-A"]);
  const sweepDate = { GIT_COMMITTER_DATE: "2026-12-23T10:00:00Z", GIT_AUTHOR_DATE: "2026-12-23T10:00:00Z" };
  git(repo, ["-c", "user.email=t@t", "-c", "user.name=t", "commit", "-q", "-m", "release sweep"], sweepDate);
  // foreign lane dirt NOW — uncommitted, not the session's
  writeFileSync(join(repo, rel), "<!-- foreign work in progress -->\n");
  writeJournal(home, [
    { ts: "2026-12-21T22:24:01.000Z", tool: "edit", file_path: `${ws}/primebrick-fe-v3/${rel}` },
    // a plan touch isolates the commit semantics — without it PLAN NOT UPDATED
    // fires in every impl-edit scenario and masks what the test measures
    { ts: "2026-12-21T23:00:00.000Z", tool: "edit", file_path: `${ws}/primebrick-workspace/ai-plans/plan.md` },
  ]);
  const r = runGate(home, ws, { session_id: "sess-test", prompt_id: "p1" });
  assert.equal(blocked(r), false, `discharged file must not block — got: ${r.stdout.slice(0, 300)}`);
});

// negative control: same shape but the edit is NOT covered by any commit → block
test("control: dirty file the session edited and nobody committed → legitimately blocks", () => {
  const { ws, home } = mkSandbox();
  const repo = mkFeRepo(ws);
  const rel = "src/lib/components/explorer-page/ExplorerPage.svelte";
  writeFileSync(join(repo, rel), "<!-- session work never committed -->\n");
  writeJournal(home, [
    // edit ts NOW — after the baseline commit dated 2026-12-20, so nothing can
    // discharge it: the commit obligation is genuinely the session's own
    { ts: new Date().toISOString(), tool: "edit", file_path: `${ws}/primebrick-fe-v3/${rel}` },
    { ts: new Date().toISOString(), tool: "edit", file_path: `${ws}/primebrick-workspace/ai-plans/plan.md` },
  ]);
  const r = runGate(home, ws, { session_id: "sess-test", prompt_id: "p1" });
  assert.equal(blocked(r), true, "genuine uncommitted session work must block");
  assert.match(r.stdout, /explorerpage\.svelte/i);
});

// ─── LOOP-BUDGET: the budget must survive prompt boundaries ────────────────
// an indisposable violation (here: genuine dirt the session cannot commit,
// kept dirty across the whole test) may block at most MAX blocks PER SESSION
// per violation fingerprint — never three fresh blocks on every new prompt.
test("LOOP-BUDGET: same violation across many prompts exhausts the session budget and opens", () => {
  const { ws, home } = mkSandbox();
  const repo = mkFeRepo(ws);
  const rel = "src/lib/components/explorer-page/ExplorerPage.svelte";
  writeFileSync(join(repo, rel), "<!-- indisposable dirt -->\n");
  writeJournal(home, [
    { ts: new Date().toISOString(), tool: "edit", file_path: `${ws}/primebrick-fe-v3/${rel}` },
  ]);
  const outcomes = [];
  for (let i = 1; i <= 6; i++) {
    // every stop carries a DIFFERENT prompt_id — exactly what happens when the
    // user keeps answering while the violation stays indisposable
    const r = runGate(home, ws, { session_id: "sess-test", prompt_id: `prompt-${i}` });
    outcomes.push(blocked(r));
  }
  const blocks = outcomes.filter(Boolean).length;
  assert.ok(blocks <= 3, `same violation must exhaust its budget across the session — got ${blocks} blocks in 6 stops (infinite loop)`);
  assert.equal(outcomes[5], false, "the 6th stop of the same violation must pass");
});

// a reading-only turn stays silent — regression guard of the quiet path
test("control: session with zero edits passes silently", () => {
  const { ws, home } = mkSandbox();
  mkFeRepo(ws);
  writeJournal(home, [
    { ts: new Date().toISOString(), tool: "exec", command: "git status" },
  ]);
  const r = runGate(home, ws, { session_id: "sess-test", prompt_id: "p1" });
  assert.equal(blocked(r), false);
});

// ─── LANE-VISIBILITY: the lane layout is the ONLY world the doctrine works in ─
// measured in production 2026-12-24: repoOf() resolved lane paths to
// `_lanes/<lane>` — never a git repo — so EVERY edit inside lane worktrees
// was invisible to enforcement. The gate enforced the abandoned machine-tree
// world and was blind in the world where all work actually happens.
test("LANE-VISIBILITY: uncommitted impl edit inside a lane worktree → blocks like machine-tree work", () => {
  const { ws, home } = mkSandbox();
  // lane layout by doctrine: _lanes/<lane>/<repo-worktree>/...
  const repo = join(ws, "_lanes", "drivex", "primebrick-fe-v3");
  const fdir = join(repo, "src", "lib", "components", "explorer-page");
  mkdirSync(fdir, { recursive: true });
  const rel = "src/lib/components/explorer-page/ExplorerPage.svelte";
  writeFileSync(join(fdir, "ExplorerPage.svelte"), "<!-- baseline -->\n");
  git(repo, ["init", "-q", "-b", "develop"]);
  git(repo, ["add", "-A"]);
  const past = { GIT_COMMITTER_DATE: "2026-12-20T10:00:00Z", GIT_AUTHOR_DATE: "2026-12-20T10:00:00Z" };
  git(repo, ["-c", "user.email=t@t", "-c", "user.name=t", "commit", "-q", "-m", "baseline"], past);
  // session work in the lane, never committed
  writeFileSync(join(repo, rel), "<!-- lane work -->\n");
  writeJournal(home, [
    { ts: new Date().toISOString(), tool: "edit", file_path: `${ws}/_lanes/drivex/primebrick-fe-v3/${rel}` },
    { ts: new Date().toISOString(), tool: "edit", file_path: `${ws}/_lanes/drivex/primebrick-workspace/ai-plans/plan.md` },
  ]);
  const r = runGate(home, ws, { session_id: "sess-test", prompt_id: "p1" });
  assert.equal(blocked(r), true, "lane work must be enforced exactly like machine-tree work");
  assert.match(r.stdout, /explorerpage\.svelte/i);
});
