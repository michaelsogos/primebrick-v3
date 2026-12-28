#!/usr/bin/env node
/**
 * doc-first-gate — PreToolUse hook. BLOCKS implementation edits (edit/write/
 * notebook_edit on impl-classified paths) until the session ledger proves
 * the doctrine loop happened: a plan file under ai-plans/ was edited this
 * session AND carries doc receipts (file:line references — proof that
 * canonical docs were read before acting, never memory).
 *
 * Ratified 2026-12-23 ("proviamo") — the doc-first doctrine stops being
 * discipline and becomes physics. What this gate does NOT cover (ledgered
 * honestly): exec-driven file writes (python/heredoc) — same blind spot as
 * the session-ledger/stop-gate, not aggravated; prose proposals in chat —
 * no mechanism can parse thought, the DECISIONS injection covers ignorance.
 *
 * Anti-loop: max 2 blocks per session, then the gate opens but the opening
 * stays visible on stderr. Fail-open ONLY on broken infrastructure (stdin
 * garbage); fail-closed on missing ledger (= no plan edit happened yet —
 * a true violation).
 */
import { readFileSync, writeFileSync, existsSync, appendFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const BACKSLASH = String.fromCharCode(92);
const fwd = (p) => p.split(BACKSLASH).join("/");
const root = fwd(process.env.DEVIN_PROJECT_DIR ?? "D:/git/primebrick");

function readStdin() {
  // async with hard cap — never sync-read fd 0 on Windows (hangs to kill)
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

function pass() { process.exit(0); }
function block(reason) {
  process.stdout.write(JSON.stringify({ decision: "block", reason }));
  process.exit(0);
}

// same classification contract as session-ledger.mjs — duplicated by design
// (hooks are self-contained, shared imports would rot them apart)
function classifyPath(p) {
  const n = fwd(p);
  if (n.includes("/ai-plans/")) return "plan";
  // spec BEFORE impl — polyglot spec shapes (2026-12-24 hardening)
  if (/\.(spec|test)\.(ts|js|mts|mjs)$/.test(n) || n.includes("/e2e/") || n.includes("/__tests__/")) return "spec";
  if (/\/tests?\//.test(n) || /Tests\.cs$/.test(n)) return "spec";
  // python name shapes (2026-12-28, user-ratified option B): test_*.py /
  // *_test.py mean test-ness only OUTSIDE src/ — inside src/ the prefix is
  // domain naming (boilerplate demo entities test_item/test_customer are
  // production wiring). Same contract as session-ledger.mjs, byte-aligned.
  if (!n.includes("/src/") && (/(?:^|\/)test_[^/]*\.py$/.test(n) || /[^/]*_test\.py$/.test(n))) return "spec";
  // polyglot impl — py/rs/cs lanes are inside the perimeter like everyone
  if (/primebrick-[^/]+\/(?:.*\/)?src\//.test(n) && /\.(ts|svelte|js|mts|mjs|py|rs|cs)$/.test(n)) return "impl";
  return "other";
}

// doc receipt = file:line reference to a doc/code artifact — the mechanical
// proof of reading (e.g. docker-images.mdx:42, dev-stack.mjs:291-299)
const RECEIPT = /[\w.\-/]+\.(mdx?|ts|mts|mjs|js|svelte|py|rs|sql|ya?ml|json|toml):\d+/;

const evt = await readStdin();
if (!evt?.session_id || !evt?.tool_input) pass(); // broken infrastructure — fail open, never paralyze

const p = evt.tool_input.file_path ?? evt.tool_input.notebook_path ?? "";
if (!p || classifyPath(p) !== "impl") pass();

const file = join(root, "temp", "hookstate", `${evt.session_id}.json`);
const ledger = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : { edits: [] };
ledger.doc_first_blocks ??= 0;

const planEdits = (ledger.edits ?? []).filter((e) => e.class === "plan");
let compliant = false;
for (const e of planEdits) {
  try {
    // plan files live in the workspace repo — resolve relative to project
    // root when the recorded path is not absolute on this machine
    const planPath = existsSync(e.path) ? e.path : join(root, "primebrick-workspace", "ai-plans", e.path.split("/").pop());
    if (existsSync(planPath) && RECEIPT.test(readFileSync(planPath, "utf8"))) { compliant = true; break; }
  } catch { /* unreadable file — try the next */ }
}

if (compliant) pass();

const REASON = `DOC-FIRST VIOLATO — stai per modificare implementazione senza aver letto.
La dottrina e' FISICA ora: prima le doc receipts nel piano (riferimenti file:linea
in un file ai-plans/*.md), poi il codice. Mai dalla memoria — la memoria mentisce,
le doc no. Vai: leggi la doc canonica del dominio che stai toccando, scrivi le
receipts nel piano governante, poi rifai questo edit identico.`;

if (ledger.doc_first_blocks >= 2) {
  process.stderr.write(`[doc-first-gate] anti-loop aperto dopo 2 blocchi — la violazione resta visibile all'utente\n`);
  // D — the opening never dies on stderr: append-only escalation log, the
  // protocol injection carries it in-context every following turn.
  // Once per session per gate — the nagging is persistent by design anyway.
  try {
    if (!ledger.doc_first_escalated) {
      mkdirSync(join(root, "temp", "hookstate"), { recursive: true });
      appendFileSync(
        join(root, "temp", "hookstate", "escalations.jsonl"),
        JSON.stringify({ class: "doc-first", ts: new Date().toISOString(), session_id: evt.session_id }) + "\n",
      );
      ledger.doc_first_escalated = true;
      try { writeFileSync(file, JSON.stringify(ledger, null, 1)); } catch { /* as below */ }
    }
  } catch { /* visibility degradation — never hangs the gate */ }
  pass();
}

ledger.doc_first_blocks += 1;
try { writeFileSync(file, JSON.stringify(ledger, null, 1)); } catch { /* ledger unwritable — enforcement degrades visibly, never hangs */ }
block(REASON);
