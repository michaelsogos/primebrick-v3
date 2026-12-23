#!/usr/bin/env node
/**
 * protocol-inject — UserPromptSubmit + PostCompaction. Injects the compact
 * operative protocol into the agent context on EVERY user prompt, and
 * re-injects it after compaction (long sessions decay — this is the cure).
 * Never blocks.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

function readStdin() {
  // Async with a hard cap — NEVER sync-read fd 0: on Windows it blocks until
  // EOF, and a harness that writes the payload but keeps the pipe open hangs
  // the hook to the 15s kill (measured: exit exactly at manual stdin close).
  // The gate evaluating nothing = enforcement silently absent.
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
    timer.unref(); // never penalize the normal EOF path with the cap wait
    process.stdin.resume();
  });
}

const PROTOCOLLO = `PROTOCOLLO OPERATIVO — ogni task governed segue il wrapper, niente eccezioni:
1. doc receipts nel piano (doc:line) prima di agire
2. spec definitiva RED che codifica il risultato END-USER — prima dell'implementazione
3. implementazione (il task vero)
4. spec GREEN eseguita in questa sessione
5. prova del 9 end-user sullo stack reale — il risultato come lo vede l'utente
   (browser/HTTP/DB), mai il meccanismo, mai le tue assunzioni
6. ledger del piano + commit + push
Lo stop-gate verifica 2/4/6 meccanicamente: edit implementativi senza spec,
spec non eseguite, commit mancanti, piano non aggiornato BLOCCANO la chiusura
del turno. Domande aperte → l'utente decide, mai indovinare. Anomalia → STOP → report.

DOC-FIRST E' FISICA — il gate PreToolUse blocca gli edit implementativi finche'
il piano di sessione non porta doc receipts (file:linea). Mai dalla memoria.
RICEVUTE SULLE DOMANDE — ogni domanda/decisione proposta all'utente DEVE portare
inline le ricevute doc controllate (file:linea). L'utente cestina a vista ogni
domanda senza ricevute, non la legge nemmeno.`;

// DECISIONS index — ratified decisions injected every turn (ratified
// 2026-12-23, "proviamo"): the "we already decided that" failure dies of
// visibility, never of memory. Missing/unreadable file degrades silently —
// the protocol injection must never break because an index is absent.
const BACKSLASH = String.fromCharCode(92);
const fwd = (p) => p.split(BACKSLASH).join("/");
function decisionsBlock() {
  try {
    const root = fwd(process.env.DEVIN_PROJECT_DIR ?? "D:/git/primebrick");
    const text = readFileSync(join(root, "primebrick-workspace", "ai-plans", "DECISIONS.md"), "utf8").trim();
    if (!text) return "";
    return `\n\nDECISIONI RATIFICATE — indice sempre presente, mai riscoprire, mai riaprire:\n${text}`;
  } catch {
    return "";
  }
}

// SELF-RULES — the Dobb remediation plan (ratified 2026-12-23 after the
// file-doctrine explosion): the failure-citing discipline rules, injected
// every turn exactly like the decisions index — memory decays, this file
// does not. Same silent degradation contract.
function selfRulesBlock() {
  try {
    const root = fwd(process.env.DEVIN_PROJECT_DIR ?? "D:/git/primebrick");
    const text = readFileSync(join(root, "primebrick-workspace", "ai-plans", "SELF-RULES.md"), "utf8").trim();
    if (!text) return "";
    return `\n\nSELF-RULES — disciplina dell'agente, ogni regola cita il suo fallimento. Violazione = cestino a vista:\n${text}`;
  } catch {
    return "";
  }
}

const evt = await readStdin();
if (!evt) process.exit(0);

const name = evt.hook_event_name;
if (name !== "UserPromptSubmit" && name !== "PostCompaction") process.exit(0);

const suffix = name === "PostCompaction" ? "\n[re-iniettato dopo compaction — la memoria decade, il protocollo no]" : "";
process.stdout.write(JSON.stringify({
  hookSpecificOutput: { hookEventName: name, additionalContext: PROTOCOLLO + decisionsBlock() + selfRulesBlock() + suffix },
}));
process.exit(0);
