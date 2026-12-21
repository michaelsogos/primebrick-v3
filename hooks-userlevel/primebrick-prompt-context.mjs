// primebrick-prompt-context — UserPromptSubmit + PostCompaction hook.
// Novelty-only injection: static text costs tokens every time it repeats,
// and repetition carries zero information. The protocol ships once per
// session (first prompt) and again after every compaction — the two moments
// the agent's memory genuinely lacks it. The hot-plans list is dynamic
// cross-lane coordination: it ships only when it CHANGES, never as a repeat.
// State is per-session in prompt-context-state.json. Never blocks, never
// fails loud: context injection must never break the shell.

import fs from "node:fs";
import path from "node:path";
import os from "node:os";

const PLANS_DIR = process.env.PRIMEBRICK_PLANS_DIR ?? "D:/git/primebrick/primebrick-workspace/ai-plans";
const HOOKS_HOME = (process.env.PRIMEBRICK_HOOKS_HOME ?? path.join(os.homedir(), "AppData", "Roaming", "devin", "hooks")).replace(/\\/g, "/");
const STATE = path.join(HOOKS_HOME, "prompt-context-state.json");

const PROTOCOL = [
  "PROTOCOLLO OPERATIVO (binding, ogni task governed):",
  "1. doc receipts nel piano (doc:line) prima di agire — LEGGI il piano della lane e i doc, mai operare su memoria",
  "2. spec definitiva RED che codifica il risultato END-USER — prima dell'implementazione",
  "3. implementazione",
  "4. spec GREEN eseguita in questa sessione",
  "5. prova del 9 end-user sullo stack reale — mai il meccanismo, mai assunzioni",
  "6. ledger del piano + commit path-scoped + push — lo stop-gate lo verifica meccanicamente",
  "Domande aperte → l'utente decide (ma MAI domande la cui risposta sta già nei piani/doc). Anomalia → STOP → report.",
].join("\n");

function readStdin() {
  // Async with a hard cap — NEVER sync-read fd 0: on Windows it blocks until
  // EOF, and a harness that writes the payload but keeps the pipe open hangs
  // the hook (measured in bugfix-stop-gate-stdin-hang). Cap-bounded silence
  // beats a wedged CLI: this hook failing open costs one injection at most.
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

function hotPlans() {
  try {
    const dayMs = 24 * 3600 * 1000;
    const now = Date.now();
    return fs
      .readdirSync(PLANS_DIR)
      .filter((f) => f.endsWith(".md"))
      .map((f) => ({ f, m: fs.statSync(path.join(PLANS_DIR, f)).mtimeMs }))
      .filter((x) => now - x.m < dayMs)
      .sort((a, b) => b.m - a.m)
      .slice(0, 8)
      .map((x) => x.f);
  } catch {
    return [];
  }
}

const hotBlock = (hot) =>
  hot.length > 0
    ? `Piani modificati nelle ultime 24h (leggi quelli della tua lane prima di agire):\n- ${hot.join("\n- ")}`
    : "";

function emit(eventName, context) {
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: eventName, additionalContext: context } }));
}

const evt = await readStdin();
if (!evt) process.exit(0);
const eventName = evt.hook_event_name;
if (eventName !== "UserPromptSubmit" && eventName !== "PostCompaction") process.exit(0);
const session = (evt.session_id || "unknown").replace(/[^a-zA-Z0-9_-]/g, "");

let state = {};
try { state = JSON.parse(fs.readFileSync(STATE, "utf8")); } catch { /* fresh */ }
const prev = state[session] ?? null;
const hot = hotPlans();

const sameHot = prev && JSON.stringify(prev.hot ?? []) === JSON.stringify(hot);

if (eventName === "PostCompaction") {
  // memory genuinely decayed — the full protocol is the cure, every time
  const ctx = PROTOCOL + "\n[re-iniettato dopo compaction — la memoria decade, il protocollo no]" + (hotBlock(hot) ? "\n\n" + hotBlock(hot) : "");
  emit(eventName, ctx);
  state[session] = { protocol: true, hot };
} else if (!prev?.protocol) {
  // first prompt of the session — the one moment the protocol is new information
  emit(eventName, PROTOCOL + (hotBlock(hot) ? "\n\n" + hotBlock(hot) : ""));
  state[session] = { protocol: true, hot };
} else if (!sameHot && hot.length > 0) {
  // cross-lane movement the session has not seen — delta only, no protocol repeat
  emit(eventName, hotBlock(hot));
  state[session] = { protocol: true, hot };
} else {
  // nothing new — injection would be pure token cost
  process.exit(0);
}

// gc stale sessions cheaply, then persist
const keys = Object.keys(state);
if (keys.length > 100) {
  for (const k of keys.slice(0, keys.length - 100)) delete state[k];
}
try { fs.writeFileSync(STATE, JSON.stringify(state)); } catch { /* nonfatal */ }
process.exit(0);
