// wire-hooks — one-shot installer: merges the primebrick hooks into the
// user-level devin config.json, preserving every existing key. Idempotent.
const fs = require("fs");
const path = require("path");

const cfgPath = path.join(process.env.APPDATA, "devin", "config.json");
const hooksDir = path.join(process.env.APPDATA, "devin", "hooks").replace(/\\/g, "/");

const cfg = JSON.parse(fs.readFileSync(cfgPath, "utf8"));
if (!cfg.hooks || !cfg.hooks.__primebrick_installed) {
  fs.writeFileSync(cfgPath + ".bak-pre-hooks", JSON.stringify(cfg, null, 2));
}

cfg.hooks = {
  PreToolUse: [
    { matcher: "exec", hooks: [{ type: "command", command: `node ${hooksDir}/primebrick-git-guard.mjs`, timeout: 5 }] },
  ],
  PostToolUse: [
    { matcher: "edit|write|notebook_edit|exec", hooks: [{ type: "command", command: `node ${hooksDir}/primebrick-journal.mjs`, timeout: 5 }] },
  ],
  Stop: [
    { matcher: "", hooks: [{ type: "command", command: `node ${hooksDir}/primebrick-stop-gate.mjs`, timeout: 30 }] },
  ],
  UserPromptSubmit: [
    { matcher: "", hooks: [{ type: "command", command: `node ${hooksDir}/primebrick-prompt-context.mjs`, timeout: 8 }] },
  ],
  PostCompaction: [
    { matcher: "", hooks: [{ type: "command", command: `node ${hooksDir}/primebrick-prompt-context.mjs`, timeout: 8 }] },
  ],
};

fs.writeFileSync(cfgPath, JSON.stringify(cfg, null, 2));
console.log("hooks wired — backup at config.json.bak-pre-hooks");
console.log("events:", Object.keys(cfg.hooks).join(", "));
