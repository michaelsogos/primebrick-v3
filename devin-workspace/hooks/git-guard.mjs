#!/usr/bin/env node
// git-guard — PreToolUse(exec) hook.
// Blocks wholesale git staging and commit shortcuts that sweep foreign work:
//   git add . | -A | --all | * | <dir>/   AND   git commit -a/-am
// Path-scoped staging is the lane-discipline contract — never negotiable.
// Prints nothing and exits 0 when the command is clean.
//
// Calibration wave 2026-12-29 (plan: ai-plans/fix-git-guard-heredoc-calibration.md,
// spec: git-guard.spec.mjs — 19 vectors). The guard no longer scans raw TEXT:
// it tokenizes the command the way the shell would — quotes group inside words
// and are unquoted, heredoc bodies are data lines, substitutions nest as their
// own command sequences — then inspects the word structure of git commands.
// What the shell never executes (citations inside strings/heredocs) is never
// flagged; what it executes laundered through quoting (`git add "-A"`) or
// substitution (`$(git add -A)`) is flagged exactly like the naked form.
//
// Fail-safe: malformed input (unterminated quote/heredoc/substitution) falls
// back to scanning the raw text with the legacy regexes — never a new hole,
// at worst the old false positive.
//
// Accepted residual, ledgered in the plan: indirection (bash -c, eval, script
// files, python/docker) was never visible to ANY text scan — the filesystem
// backstop at the stop-gate owns the results; this hook is the accident net.

import { lexShell } from "./shell-lexer.mjs";

function readStdin() {
  // Async with a hard cap — NEVER sync-read fd 0: on Windows it blocks until
  // EOF, and a harness that writes the payload but keeps the pipe open hangs
  // the hook to the 15s kill. Cap-bounded silence beats a wedged CLI.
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
    timer.unref();
    process.stdin.resume();
  });
}

// the shell tokenizer is shared: shell-lexer.mjs (extracted verbatim
// in the enforcement-machinery-map wave — regression: git-guard.spec 19 vectors)

// ─── git command analysis ───────────────────────────────────────────────────

const ADD_WHOLESALE = new Set([".", "-A", "--all", "*", "./", "-u", "--update"]);
// git-commit options that consume the NEXT word as a value — the value is
// data, never a flag position
const COMMIT_VALUE_OPTS = new Set([
  "-m", "-F", "-C", "-c", "-t",
  "--message", "--file", "--author", "--date", "--cleanup", "--reuse-message",
]);

function analyzeCommands(commands) {
  const violations = [];
  for (const words of commands) {
    if (words.length === 0 || words[0] !== "git") continue;
    // skip git global options: -C <path>, -c <cfg>, --git-dir/--work-tree forms
    let p = 1;
    while (p < words.length) {
      const w = words[p];
      if (w === "-C" || w === "-c" || w === "--git-dir" || w === "--work-tree") { p += 2; continue; }
      if (w.startsWith("--git-dir=") || w.startsWith("--work-tree=") || (w.startsWith("-C") && w.length > 2)) { p += 1; continue; }
      if (w.startsWith("-")) { p += 1; continue; }
      break;
    }
    const sub = words[p];
    const args = words.slice(p + 1);
    if (sub === "add") {
      for (const a of args) {
        if (!a) continue;
        if (ADD_WHOLESALE.has(a)) {
          violations.push(`git add ${a}`);
        } else if (a.endsWith("/")) {
          violations.push(`git add ${a} (directory — stage files explicitly)`);
        }
      }
    } else if (sub === "commit") {
      let skipNext = false;
      for (const a of args) {
        if (skipNext) { skipNext = false; continue; }
        if (COMMIT_VALUE_OPTS.has(a)) { skipNext = true; continue; }
        if (/^-[a-zA-Z]*a[a-zA-Z]*$/.test(a) || a === "--all") {
          violations.push("git commit -a (bypasses path-scoped staging)");
          break;
        }
      }
    }
  }
  return violations;
}

// ─── legacy raw scan — the fail-safe fallback for malformed input ───────────

function legacyScan(cmd) {
  const violations = [];
  const addRe = /git\s+add\s+([^;&|]*)/g;
  let m;
  while ((m = addRe.exec(cmd)) !== null) {
    const args = m[1].trim().split(/\s+/).filter((a) => !a.startsWith("-") || a === "-A" || a === "-u");
    for (const a of args) {
      if (ADD_WHOLESALE.has(a)) {
        violations.push(`git add ${a}`);
      } else if (a.endsWith("/")) {
        violations.push(`git add ${a} (directory — stage files explicitly)`);
      }
    }
  }
  const commitRe = /git\s+commit\s+([^;&|]*)/g;
  while ((m = commitRe.exec(cmd)) !== null) {
    const flags = m[1];
    if (/(^|\s)-[a-zA-Z]*a[a-zA-Z]*(\s|$)/.test(flags) || /(^|\s)--all(\s|$)/.test(flags)) {
      violations.push("git commit -a (bypasses path-scoped staging)");
    }
  }
  return violations;
}

const data = await readStdin();
try {
  const cmd = data?.tool_input?.command ?? "";
  if (typeof cmd !== "string" || cmd.length === 0) process.exit(0);

  const lexed = lexShell(cmd);
  const violations = lexed === null ? legacyScan(cmd) : analyzeCommands(lexed.commands);

  if (violations.length > 0) {
    process.stdout.write(
      JSON.stringify({
        decision: "block",
        reason:
          `WHOLESALE STAGING BLOCKED — lane discipline is path-scoped, always: ${violations.join(", ")}. ` +
          `Stage every file explicitly by path. If foreign files are dirty in the repo, that is exactly why this rule exists.`,
      }),
    );
  }
} catch {
  // never block on hook failure — the gate must not break the shell
}
process.exit(0);
