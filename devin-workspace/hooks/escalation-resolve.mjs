#!/usr/bin/env node
/**
 * escalation-resolve — governed closure of an open escalation (2026-12-28,
 * explicit user order: "se è risolta deve sparire — o è risolto o non è
 * risolto, scegli"). Resolution is an append-only audit event in the SAME
 * log — never a deletion: the full story stays visible, the nagging stops
 * because the truth changed, not because the record did.
 *
 * Usage:
 *   node escalation-resolve.mjs <class> <session_id> <evidence...>
 *
 * Refuses (exit 1) when the pair class+session has no OPEN escalation in
 * the log — resolving nothing is a typo or a fiction, both poison. The
 * evidence string is mandatory and lands verbatim in the audit entry:
 * future readers must be able to verify WHY this was closed.
 *
 * Actor is recorded for accountability: env DEVIN_SESSION_ID when present,
 * else "unknown". The anti-loop gate engine is untouched by design — this
 * tool governs visibility state only.
 */
import { readFileSync, appendFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const fwd = (p) => String(p ?? "").replace(/\\/g, "/");

function fail(msg) {
  process.stderr.write(`escalation-resolve: ${msg}\n`);
  process.exit(1);
}

const [cls, session, ...evidenceParts] = process.argv.slice(2);
if (!cls || !session) fail("usage: node escalation-resolve.mjs <class> <session_id> <evidence...>");
const evidence = evidenceParts.join(" ").trim();
if (!evidence) fail("evidence is mandatory — a resolution without its proof is noise");

const root = fwd(process.env.DEVIN_PROJECT_DIR ?? "D:/git/primebrick");
const logPath = join(root, "temp", "hookstate", "escalations.jsonl");
if (!existsSync(logPath)) fail(`no escalation log at ${logPath} — nothing was ever escalated`);

const entries = readFileSync(logPath, "utf8")
  .split("\n").filter(Boolean)
  .map((l) => { try { return JSON.parse(l); } catch { return null; } })
  .filter(Boolean);

const open = entries
  .filter((e) => e.resolved !== true && e.class === cls && e.session_id === session)
  .filter((e) => !entries.some((r) =>
    r.resolved === true && r.class === e.class && r.session_id === e.session_id &&
    new Date(r.ts).getTime() > new Date(e.ts).getTime()));

if (open.length === 0) {
  fail(`no OPEN escalation for class=${cls} session=${session} — resolving nothing is a typo or a fiction`);
}

const entry = {
  class: cls,
  session_id: session,
  ts: new Date().toISOString(),
  resolved: true,
  evidence,
  actor: process.env.DEVIN_SESSION_ID ?? "unknown",
};
appendFileSync(logPath, JSON.stringify(entry) + "\n");
process.stdout.write(`resolved: ${cls} (${session}) — ${open.length} open escalation(s) covered\n`);
process.exit(0);
