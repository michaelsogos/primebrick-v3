#!/usr/bin/env bun
import "../src/force-color";
// PrimeBrick installer engine (src-next) — survey + save. Run is separate.
import pc from "picocolors";
import { existsSync, readFileSync, unlinkSync } from "node:fs";
import { Engine } from "./engine";
import { SAVE_FILE, SETUP_FILE } from "./setup";

const cmd = process.argv[2];
if (cmd === "reset") {
  for (const f of [SETUP_FILE, SAVE_FILE]) { try { unlinkSync(f); console.log(`Deleted ${f}`); } catch {} }
  console.log("Setup reset. Next run starts from zero.");
} else if (cmd === "run") {
  if (!existsSync(SAVE_FILE)) {
    console.log(pc.red("No saved survey found. Run the installer survey first."));
    process.exit(1);
  }
  const survey = JSON.parse(readFileSync(SAVE_FILE, "utf8"));
  console.log(pc.green(`Saved survey found (engine: ${survey.engine}, saved ${survey.savedAt}).`));
  console.log("Run phase: not executed yet — we do it together, step by step.");
} else {
  new Engine().run();
}
