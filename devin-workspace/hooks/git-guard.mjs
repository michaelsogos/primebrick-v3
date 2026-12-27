#!/usr/bin/env node
// git-guard — PreToolUse(exec) hook.
// Blocks wholesale git staging and commit shortcuts that sweep foreign work:
//   git add . | -A | --all | * | <dir>/   AND   git commit -a/-am
// Path-scoped staging is the lane-discipline contract — never negotiable.
// Prints nothing and exits 0 when the command is clean.
//
// EH-2b consolidation (2026-12-24): ported from the retired user-level
// primebrick-git-guard into the canonical workspace system; stdin reading
// hardened to the workspace async-cap form (never hang the harness).
// Known limitation carried over, ledgered: the regex scans the command TEXT —
// heredoc bodies merely QUOTING git commands false-positive (measured live
// 2026-12-24 on a ledger write that cited the guard's own patterns).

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

const data = await readStdin();
try {
  const cmd = data?.tool_input?.command ?? "";
  if (typeof cmd !== "string" || cmd.length === 0) process.exit(0);

  // Scan every shell segment — pipes/&&/; don't hide the violation.
  const violations = [];
  const addRe = /git\s+add\s+([^;&|]*)/g;
  let m;
  while ((m = addRe.exec(cmd)) !== null) {
    const args = m[1].trim().split(/\s+/).filter((a) => !a.startsWith("-") || a === "-A" || a === "-u");
    for (const a of args) {
      if (a === "." || a === "-A" || a === "--all" || a === "*" || a === "./" || a === "-u" || a === "--update") {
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
