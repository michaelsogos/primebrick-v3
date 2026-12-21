// primebrick-git-guard — PreToolUse(exec) hook.
// Blocks wholesale git staging and commit shortcuts that sweep foreign work:
//   git add . | -A | --all | * | <dir>/   AND   git commit -a/-am
// Path-scoped staging is the lane-discipline contract — never negotiable.
// Prints nothing and exits 0 when the command is clean.

let input = "";
process.stdin.on("data", (d) => (input += d));
process.stdin.on("end", () => {
  try {
    const data = JSON.parse(input || "{}");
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
});
