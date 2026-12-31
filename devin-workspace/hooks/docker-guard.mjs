#!/usr/bin/env node
// docker-guard — PreToolUse(exec) hook.
// Blocks the measured violation class (enforcement-machinery-map wave,
// user directive 2026-12-31 opzione C): PERSISTENT hand-rolled containers.
// The orphan install-container of the compliance lane was born exactly this
// way — `docker run -d --name <x> ...` bypassing every governed registry.
//
// The rule, in one line: a container that outlives its command must be born
// through governed machinery — never through a typed `docker run`.
//
//   BLOCKED:
//     docker run    without --rm, or with -d/--detach (detached --rm never
//                   exits, so it is persistent in practice)
//     docker create always — creation is persistent by construction
//   ALLOWED:
//     docker run --rm in foreground — the truly ephemeral one-shot (volume
//                   bootstrap clones, version probes, tar extraction)
//     docker compose anything — compose is the governance shape itself:
//                   born with project labels, registered, visible to
//                   dev-stack status/doctor by construction
//     every other docker subcommand (exec/ps/logs/rm/stop/inspect…) — none
//                   of them creates a container
//   OVERRIDE: PRIMEBRICK_DOCKER_GUARD_ALLOW=1 as a leading env assignment —
//     passes LOUD: stderr warning + append-only entry in escalations.jsonl,
//     carried in-context every following turn (the W-ALARM.3 ratified shape:
//     explicit flag, ledgered, never silent).
//
// Scanning shares the shell tokenizer with git-guard (shell-lexer.mjs):
// citations inside quotes/heredocs are data and never flag; substitution
// laundering ($(docker run …)) flags exactly like the naked form.
// Fail-safe: malformed input falls back to a conservative raw scan.
// Accepted residual (same class as git-guard): indirection via script files,
// bash -c strings, python — no text scan sees them; dev-stack doctor and the
// fleet census own the results. This hook is the accident net, not a border.

import { appendFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { lexShell } from "./shell-lexer.mjs";

function readStdin() {
  // Async with a hard cap — NEVER sync-read fd 0: on Windows it blocks until
  // EOF. Cap-bounded silence beats a wedged CLI.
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

const OVERRIDE_RE = /^PRIMEBRICK_DOCKER_GUARD_ALLOW=(1|true|yes)$/i;
const ASSIGNMENT_RE = /^[A-Za-z_][A-Za-z0-9_]*=/;

function block(reason) {
  process.stdout.write(JSON.stringify({ decision: "block", reason }) + "\n");
}

function teach(what) {
  return (
    `PERSISTENT HAND-ROLLED CONTAINER BLOCKED — ${what}. ` +
    `Le vie governed esistono e coprono i casi reali: ` +
    `dev-stack lane <brick> <slug> per i brick di lane, ` +
    `dev-stack start spec-env per le fixture di misura, ` +
    `test-stack.ps1 per il preview host delle run massive, ` +
    `il template versionato infra/docker-compose.fe-lane.yml per il frontend di lane. ` +
    `I container effimeri one-shot passano gia': docker run --rm in foreground. ` +
    `Se il caso non e' coperto e' un GAP del machinery: STOP e escalation all'utente, ` +
    `mai improvvisare — oppure override esplicito PRIMEBRICK_DOCKER_GUARD_ALLOW=1 ` +
    `(ledgered in escalations, mai silenzioso).`
  );
}

// analyze one tokenized command (array of words). Returns null when clean,
// or the violation description string.
function analyzeWords(words) {
  if (words.length === 0) return null;
  // leading env assignments are shell prefix — skip them when resolving the
  // executable, remember them for the override check
  let idx = 0;
  const leadingAssignments = [];
  while (idx < words.length && ASSIGNMENT_RE.test(words[idx])) {
    leadingAssignments.push(words[idx]);
    idx++;
  }
  const exe = words[idx] ?? "";
  const base = exe.replace(/^.*[\\/]/, "").replace(/\.exe$/i, "");
  if (base !== "docker") return null;
  const sub = words[idx + 1] ?? "";

  const override = leadingAssignments.some((w) => OVERRIDE_RE.test(w));

  if (sub === "create") {
    return override ? { override, what: "docker create" } : { what: "docker create e' persistente per costruzione" };
  }
  if (sub === "run") {
    const args = words.slice(idx + 2);
    const hasRm = args.includes("--rm");
    const hasDetach = args.includes("-d") || args.includes("--detach");
    if (hasRm && !hasDetach) return null; // truly ephemeral one-shot
    const what = !hasRm
      ? "docker run senza --rm crea un container che sopravvive al comando"
      : "docker run --rm -d non esce mai: --rm non scattera' mai, il container e' persistente in pratica";
    return override ? { override, what } : { what };
  }
  return null;
}

function recordOverride(sessionId, what, cmd) {
  try {
    const root = (process.env.DEVIN_PROJECT_DIR ?? "D:/git/primebrick").replace(/\\/g, "/");
    const dir = join(root, "temp", "hookstate");
    mkdirSync(dir, { recursive: true });
    appendFileSync(
      join(dir, "escalations.jsonl"),
      JSON.stringify({
        class: "docker-guard-override",
        session_id: sessionId ?? "unknown",
        ts: new Date().toISOString(),
        detail: `${what} — override esplicito PRIMEBRICK_DOCKER_GUARD_ALLOW=1`,
        command: cmd.slice(0, 300),
      }) + "\n",
    );
  } catch {
    // ledger failure never blocks the shell — the stderr warning still fired
  }
}

// conservative raw fallback — only used when the shell parse is malformed
function legacyScan(cmd) {
  if (/\bdocker\s+create\b/.test(cmd)) return { what: "docker create (scansione raw di fallback)" };
  if (/\bdocker\s+run\b/.test(cmd) && !/--rm\b/.test(cmd)) {
    return { what: "docker run senza --rm (scansione raw di fallback)" };
  }
  return null;
}

try {
  const data = await readStdin();
  const cmd = data?.tool_input?.command ?? "";
  const sessionId = data?.session_id ?? "unknown";
  if (cmd) {
    const lexed = lexShell(cmd);
    if (lexed === null) {
      const v = legacyScan(cmd);
      if (v) {
        if (OVERRIDE_RE.test(cmd.split(/\s+/)[0] ?? "")) {
          recordOverride(sessionId, v.what, cmd);
        } else {
          block(teach(v.what));
        }
      }
    } else {
      for (const words of lexed.commands) {
        const v = analyzeWords(words);
        if (!v) continue;
        if (v.override) {
          recordOverride(sessionId, v.what, cmd);
          process.stderr.write(
            `docker-guard: OVERRIDE ledgered — ${v.what}. Il container nasce fuori governance: ` +
            `l'escalation resta visibile ad ogni turno finche' non viene risolta.\n`,
          );
        } else {
          block(teach(v.what));
        }
        break; // one verdict per command line is enough
      }
    }
  }
} catch {
  // never block on hook failure — the gate must not break the shell
}
process.exit(0);
