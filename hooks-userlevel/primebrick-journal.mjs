// primebrick-journal — PostToolUse hook. Appends a compact JSON line per
// mutating tool call to a session-scoped journal. The stop-gate reads this
// journal to know what THIS session touched — the only way to distinguish
// the agent's own uncommitted work from other lanes' in-flight state.
// Never blocks, never fails loud: journaling must never break the shell.

import fs from "node:fs";
import path from "node:path";
import os from "node:os";

const HOOKS_HOME = (process.env.PRIMEBRICK_HOOKS_HOME ?? path.join(os.homedir(), "AppData", "Roaming", "devin", "hooks")).replace(/\\/g, "/");
const JOURNAL_DIR = path.join(HOOKS_HOME, "journal");

let input = "";
process.stdin.on("data", (d) => (input += d));
process.stdin.on("end", () => {
  try {
    const data = JSON.parse(input || "{}");
    const session = (data.session_id || "unknown").replace(/[^a-zA-Z0-9_-]/g, "");
    const tool = data.tool_name ?? "";
    const ti = data.tool_input ?? {};
    const entry = {
      ts: new Date().toISOString(),
      prompt_id: data.prompt_id ?? null,
      tool,
    };
    if (ti.file_path) entry.file_path = String(ti.file_path).replace(/\\/g, "/");
    if (ti.notebook_path) entry.file_path = String(ti.notebook_path).replace(/\\/g, "/");
    if (typeof ti.command === "string") entry.command = ti.command.slice(0, 400);
    fs.mkdirSync(JOURNAL_DIR, { recursive: true });
    fs.appendFileSync(path.join(JOURNAL_DIR, `${session}.jsonl`), JSON.stringify(entry) + "\n");
  } catch {
    // silent — journaling is observability, never a gate of its own
  }
  process.exit(0);
});
