#!/usr/bin/env node
/**
 * git-guard.spec — permanent audit of the wholesale-staging guard calibration.
 *
 * Contract under test (plan: ai-plans/fix-git-guard-heredoc-calibration.md):
 * the guard scans what the current shell invocation would EXECUTE and ignores
 * what the shell treats as DATA — heredoc bodies, quoted strings, comments.
 * Command substitution $(…)/backticks execute in-shell: still scanned.
 * Malformed input falls back to scanning the raw text (fail-safe, never a hole).
 *
 * Harness: every vector is fed to the real hook process as a PreToolUse stdin
 * payload; the assert is on the stdout decision JSON — never vacuous: BLOCK
 * vectors require the positive decision object, PASS vectors require empty
 * stdout. Exit 0 = all green, exit 1 = at least one failure.
 */
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const HOOK = join(dirname(fileURLToPath(import.meta.url)), "git-guard.mjs");

function runHook(command) {
  const res = spawnSync("node", [HOOK], {
    input: JSON.stringify({ tool_input: { command } }),
    encoding: "utf8",
    timeout: 10000,
  });
  if (res.error) return { error: String(res.error) };
  return { stdout: (res.stdout || "").trim(), stderr: res.stderr || "" };
}

function blocked(command) {
  const r = runHook(command);
  return r.stdout.includes('"decision":"block"') || r.stdout.includes('"decision": "block"');
}

const results = [];
function check(id, ok, detail) {
  results.push([id, ok]);
  console.log(`${ok ? "ok" : "FAIL"} ${id} — ${detail}`);
}
function expectBlock(id, command, detail) {
  check(id, blocked(command), detail);
}
function expectPass(id, command, detail) {
  const r = runHook(command);
  check(id, !r.stdout.includes('"decision"'), detail + (r.stdout.includes('"decision"') ? ` — got block: ${r.stdout.slice(0, 120)}` : ""));
}

// ─── violation vectors — must STAY blocked, behavior immutable ──────────────
expectBlock("V1", "git add -A", "wholesale add -A blocked");
expectBlock("V2", "git add .", "wholesale add dot blocked");
expectBlock("V3", 'git commit -am "x"', "commit -a shortcut blocked");
expectBlock("V4", "cd r && git add -A", "multi-segment violation blocked");

// ─── citation vectors — the calibration: data is never executed ─────────────
expectPass(
  "V5",
  'git commit -m "$(cat <<\'EOF\'\nfix: document why git add -A and git commit -am are blocked\nEOF\n)"',
  "heredoc commit message citing the patterns passes — the live incident shape",
);
expectPass("V6", 'git commit -m "fix: stop git add -A usage"', "double-quoted citation passes");
expectPass("V7", "echo 'git add .'", "single-quoted citation passes");
expectPass("V10", "cat <<-EOF\n\tgit add -A cited in body\n\tEOF", "tab-stripped heredoc body passes");
expectPass("V11", "cat <<'EOF'\ngit add -A\nEOF", "quoted-delimiter heredoc body passes");
expectPass(
  "V15",
  "cat <<EOF1 && cat <<EOF2\nfirst body\nEOF1\ngit add -A cited in second body\nEOF2",
  "queued heredoc delimiters: citation in the second body passes",
);

// ─── boundary vectors — live resumes exactly where the shell says ───────────
expectBlock("V8", "cat <<EOF | grep x; git add .\nbody\nEOF", "operator line is LIVE: violation after pipe blocked");
expectBlock("V9", "cat <<EOF\nbody\nEOF\ngit add -A", "violation after heredoc close blocked");
expectBlock("V12", "echo $(git add -A)", "command substitution executes in-shell: blocked");
expectBlock("V13", "cat <<EOF\ngit add -A", "unterminated heredoc — fail-safe raw scan blocks");

// ─── innocence vectors — non-vacuity cross-proof ────────────────────────────
expectPass("V14", "cat <<EOF\nhello world\nEOF", "pattern-free heredoc passes (and V1-V4 prove the guard is alive)");

// ─── quoting does not launder flags — shell-unquoted words are the violation ─
expectBlock("V16", 'git add "-A"', "quoted flag is still the flag after shell unquoting: blocked");
expectBlock("V17", 'git commit "-am" "msg"', "quoted cluster still bypasses staging discipline: blocked");
expectBlock("V18", "git -C some/repo add -A", "git -C global option does not hide the subcommand: blocked");
expectPass("V19", "git commit -m \"-am is dangerous\"", "the -m VALUE is not a flag position: passes");

// ─── verdict ────────────────────────────────────────────────────────────────
const failed = results.filter(([, ok]) => !ok);
console.log(`\n${results.length - failed.length}/${results.length} green`);
if (failed.length > 0) process.exit(1);
console.log("git-guard spec GREEN");
