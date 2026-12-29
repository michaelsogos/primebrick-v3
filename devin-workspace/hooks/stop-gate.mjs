#!/usr/bin/env node
/**
 * stop-gate — Stop event hook. Blocks turn closure while mechanical
 * workflow obligations are undischarged. Reads the session ledger
 * written by session-ledger.mjs — exact state, no git forensics.
 *
 * Invariants (ratified DURO — no exceptions):
 *   impl edits and zero spec edits            → BLOCK "spec-first"
 *   spec edits never executed after           → BLOCK "spec non eseguita"
 *   impl edits after the last commit          → BLOCK "committa"
 *   impl edits and zero plan edits            → BLOCK "ledger del piano"
 *
 * Anti-loop: max 2 blocks per violation class per session, then the gate
 * opens but the violation stays visible. Never blocks when the runtime
 * says a stop hook is already active in this stop chain.
 */
import { readFileSync, writeFileSync, existsSync, statSync, appendFileSync, mkdirSync, realpathSync } from "node:fs";
import { join, dirname } from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileP = promisify(execFile);

const BACKSLASH = String.fromCharCode(92);
const fwd = (p) => p.split(BACKSLASH).join("/");
const root = fwd(process.env.DEVIN_PROJECT_DIR ?? "D:/git/primebrick");

// same classification contract as session-ledger.mjs — duplicated by design
// (hooks are self-contained, shared imports would rot them apart)
function classifyPath(p) {
  const n = fwd(p);
  if (n.includes("/ai-plans/")) return "plan";
  if (/\.(spec|test)\.(ts|js|mts|mjs)$/.test(n) || n.includes("/e2e/") || n.includes("/__tests__/")) return "spec";
  if (/\/tests?\//.test(n) || /Tests\.cs$/.test(n)) return "spec";
  // python name shapes (2026-12-28, user-ratified option B): test_*.py /
  // *_test.py mean test-ness only OUTSIDE src/ — inside src/ the prefix is
  // domain naming (boilerplate demo entities test_item/test_customer are
  // production wiring). Same contract as session-ledger.mjs, byte-aligned.
  if (!n.includes("/src/") && (/(?:^|\/)test_[^/]*\.py$/.test(n) || /[^/]*_test\.py$/.test(n))) return "spec";
  if (/primebrick-[^/]+\/(?:.*\/)?src\//.test(n) && /\.(ts|svelte|js|mts|mjs|py|rs|cs)$/.test(n)) return "impl";
  return "other";
}

function repoRootOf(filePath) {
  const segments = fwd(filePath).split("/");
  for (let depth = segments.length - 1; depth >= 3; depth--) {
    const candidate = segments.slice(0, depth).join("/");
    try {
      if (existsSync(candidate) && existsSync(join(candidate, ".git"))) return candidate;
    } catch { /* keep walking */ }
  }
  return null;
}

/** B3 — the filesystem backstop (2026-12-24 hardening). The ledger sees only
 *  tool-mediated edits; shell-driven writes (heredoc/python/sed, and every
 *  write inside docker — the doctrine-mandated lane shape) never emit those
 *  events. At stop time the truth is measured WHERE IT LIVES: git porcelain
 *  of the repos this session touched (repo_mentions + edit-path roots),
 *  filtered to files modified inside the session window. Additive-only by
 *  contract: the backstop can ADD evidence, never remove it; scan failure
 *  degrades to zero augmentation, never to a spurious block or absolution. */
async function backstop(ledger, ledgerFile) {
  const out = { edits: [], commits: [], scannedRepos: 0 };
  try {
    const t0raw = ledger.created ?? ledger.edits?.[0]?.ts
      ?? (existsSync(ledgerFile) ? statSync(ledgerFile).birthtime.toISOString() : null);
    if (!t0raw) return out;
    const t0 = new Date(t0raw).getTime();

    const repos = new Set(ledger.repo_mentions ?? []);
    for (const e of ledger.edits ?? []) {
      const r = repoRootOf(e.path);
      if (r) repos.add(fwd(r));
    }
    const targets = [...repos].filter((r) => existsSync(join(r, ".git"))).slice(0, 10);
    if (targets.length === 0) return out;

    const results = await Promise.all(targets.map(async (repo) => {
      try {
        const { stdout } = await execFileP("git", ["-C", repo, "status", "--porcelain", "-z"], { timeout: 2000, encoding: "utf8" });
        return { repo, stdout };
      } catch { return { repo, stdout: "" }; }
    }));

    const known = new Set((ledger.edits ?? []).map((e) => fwd(e.path)));
    const implRepos = new Set();
    for (const { repo, stdout } of results) {
      if (!stdout) continue;
      out.scannedRepos++;
      for (const entry of stdout.split("\0").filter(Boolean)) {
        const rel = entry.slice(3);
        if (!rel || entry.includes(" -> ")) continue;
        const abs = fwd(join(repo, rel));
        if (classifyPath(abs) === "other") continue;
        if (known.has(abs)) continue;
        try {
          if (statSync(abs).mtimeMs < t0) continue; // pre-existing dirt — never session evidence
        } catch { continue; } // deleted-after-scan races degrade silently
        const cls = classifyPath(abs);
        out.edits.push({ path: abs, class: cls, ts: new Date().toISOString(), backstop: true });
        if (cls === "impl") implRepos.add(repo);
      }
    }

    // commit augmentation: a commit inside the window in a repo carrying
    // backstop-detected impl writes discharges the commit obligation —
    // commits inside docker or odd shapes never reach the ledger otherwise
    await Promise.all([...implRepos].map(async (repo) => {
      try {
        const { stdout } = await execFileP("git", ["-C", repo, "log", `--since=${new Date(t0).toISOString()}`, "--oneline", "-1"], { timeout: 2000, encoding: "utf8" });
        if (stdout.trim()) out.commits.push({ command: `git log evidence in ${repo}`, ts: new Date().toISOString(), backstop: true });
      } catch { /* additive-only */ }
    }));
  } catch { /* additive-only degradation — never a spurious outcome */ }
  return out;
}

/** C — hook integrity, git-as-truth (2026-12-24): the enforcement files are
 *  versioned in the workspace repo (devin-workspace/, the root .devin being a
 *  junction into it). Drift = ANY working-tree change in the hooks subtree —
 *  modification, deletion, untracked addition. Committed changes are publicly
 *  traced by git authorship; the gate's job is making silent drift impossible. */
async function hookIntegrity() {
  try {
    let repo = null;
    try {
      const real = fwd(realpathSync(join(root, ".devin")));
      if (real.endsWith("devin-workspace")) repo = dirname(real);
    } catch { /* no junction — fall through to the plain layout */ }
    if (!repo) {
      const candidate = join(root, "primebrick-workspace");
      if (existsSync(join(candidate, "devin-workspace", "hooks"))) repo = candidate;
    }
    if (!repo || !existsSync(join(repo, ".git"))) return { drift: null }; // no evidence either way — additive-only
    const { stdout } = await execFileP(
      "git", ["-C", repo, "status", "--porcelain", "--", "devin-workspace/hooks", "devin-workspace/hooks.v1.json"],
      { timeout: 2000, encoding: "utf8" },
    );
    const lines = stdout.split("\n").filter(Boolean);
    if (lines.length === 0) return { drift: null };
    return { drift: lines.slice(0, 4).map((l) => l.slice(3)).join(", "), repo };
  } catch { return { drift: null }; }
}

/** EH-2b — push-check, ported from the retired user-level primebrick-stop-gate
 *  (2026-12-24 consolidation). Unpushed commits are the session's debt ONLY
 *  when correlated per-file: at least one unpushed commit must touch a file
 *  this session edited — foreign lanes' in-flight state never triggers the
 *  gate (the measured 2026-12-20/21 noise-blocks lesson: repo-wide attribution
 *  is a structural false positive in shared checkouts).
 *  DELIVERY TRUTH (2026-12-28, escalation tasty-firefly/gleaming-witness
 *  anatomy): the debt is containment in ANY remote-tracking ref, never the
 *  upstream delta — lane branches created off origin/develop inherit
 *  upstream=origin/develop through git autoSetupMerge (fleet-censused:
 *  security us-v3, compliance fe/us-v3, cs core-cs/sdk-cs), and for them
 *  @{u}..HEAD never empties for the branch's whole life — measured live:
 *  16 "unpushed" commits while origin/feature/security-lane == HEAD exactly.
 *  As a side effect branches without upstream are no longer invisible:
 *  containment needs no upstream at all. Bounded parallel scan over the
 *  same session-scoped repo set the backstop uses; scan failure degrades
 *  to no evidence, never to a spurious block. */
async function pushCheck(ledger, allEdits) {
  try {
    const repos = new Set(ledger.repo_mentions ?? []);
    for (const e of allEdits) {
      const r = repoRootOf(e.path);
      if (r) repos.add(fwd(r));
    }
    const targets = [...repos].filter((r) => existsSync(join(r, ".git"))).slice(0, 10);
    if (targets.length === 0) return null;

    const editedByRepo = new Map();
    for (const e of allEdits) {
      const r = repoRootOf(e.path);
      if (!r) continue;
      const rf = fwd(r);
      if (!editedByRepo.has(rf)) editedByRepo.set(rf, new Set());
      editedByRepo.get(rf).add(fwd(e.path).slice(rf.length + 1).toLowerCase());
    }

    const results = await Promise.all(targets.map(async (repo) => {
      try {
        const { stdout } = await execFileP("git", ["-C", repo, "log", "--name-only", "--format=", "HEAD", "--not", "--remotes=origin"], { timeout: 2000, encoding: "utf8" });
        return { repo, stdout };
      } catch { return { repo, stdout: null }; }
    }));

    const hits = [];
    for (const { repo, stdout } of results) {
      if (!stdout || !stdout.trim()) continue;
      const edited = editedByRepo.get(fwd(repo));
      if (!edited || edited.size === 0) continue;
      const overlap = stdout.split("\n").filter(Boolean).map((f) => fwd(f).toLowerCase()).filter((f) => edited.has(f));
      if (overlap.length > 0) hits.push(`${repo.split("/").pop()}: ${overlap.slice(0, 3).join(", ")}`);
    }
    if (hits.length === 0) return null;
    return `PUSH MANCANTE — commit non pushati che riguardano file editati da questa sessione (${hits.join("; ")}). Il turno che tocca sorgenti finisce con commit+push: il lavoro non e' consegnato finche' non e' su origin. Pusha ora.`;
  } catch { return null; }
}

/** D — escalation recorder: when an anti-loop budget lets a violation pass,
 *  the opening must NOT die on stderr. Append-only jsonl, once per class per
 *  session — protocol-inject carries it in-context every following turn. */
function recordEscalations(ledger, file, violations) {
  ledger.escalated ??= {};
  const fresh = violations.filter(([cls]) => (ledger.stop_blocks[cls] ?? 0) >= 2 && !ledger.escalated[cls]);
  if (fresh.length === 0) return;
  try {
    mkdirSync(join(root, "temp", "hookstate"), { recursive: true });
    for (const [cls] of fresh) {
      appendFileSync(
        join(root, "temp", "hookstate", "escalations.jsonl"),
        JSON.stringify({ class: cls, ts: new Date().toISOString(), session_id: ledger.session_id ?? evt.session_id }) + "\n",
      );
      ledger.escalated[cls] = true;
    }
    writeFileSync(file, JSON.stringify(ledger, null, 1));
  } catch { /* visibility degradation — never hangs the gate */ }
}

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
function pass() { process.exit(0); }
function block(reason) {
  process.stdout.write(JSON.stringify({ decision: "block", reason }));
  process.exit(0);
}

const evt = await readStdin();
if (!evt?.session_id) pass();
if (evt.stop_hook_active) pass();

const file = join(root, "temp", "hookstate", `${evt.session_id}.json`);
if (!existsSync(file)) pass();
const ledger = JSON.parse(readFileSync(file, "utf8"));
ledger.stop_blocks ??= {};

// B3 augmentation: merge ledger events with filesystem evidence — the
// backstop entries carry backstop:true and feed the SAME violation logic;
// ledger purity is preserved (the augmentation is evaluation-time only)
const aug = await backstop(ledger, file);
const allEdits = [...ledger.edits, ...aug.edits];
const allCommits = [...(ledger.commits ?? []), ...aug.commits];

const implEdits = allEdits.filter((e) => e.class === "impl");
const integrity = await hookIntegrity();
const pushReason = await pushCheck(ledger, allEdits);

if (implEdits.length === 0 && !integrity.drift && !pushReason) pass();

const specEdits = allEdits.filter((e) => e.class === "spec");
const planEdits = allEdits.filter((e) => e.class === "plan");

const violations = [];
if (implEdits.length > 0) {
  const lastImplTs = implEdits.at(-1).ts;
  const commitsAfter = allCommits.filter((c) => c.ts >= lastImplTs);
  const specRunsAfter = specEdits.length === 0 ? [] : (ledger.test_runs ?? []).filter((r) => r.ts >= specEdits.at(-1).ts);
  const shellNote = implEdits.some((e) => e.backstop)
    ? " (scrittura via shell/docker rilevata dal backstop filesystem — il canale exec non elude più il gate)"
    : "";
  if (specEdits.length === 0) {
    violations.push(["spec-first", `SPEC-FIRST VIOLATO — implementazione modificata senza una spec definitiva scritta prima${shellNote}. La spec che codifica il risultato END-USER precede l'implementazione, sempre. Scrivila ora nel suo file canonico, oppure — se la modifica non è comportamentale — spiega all'utente perché e fermati davanti a lui.`]);
  }
  if (specEdits.length > 0 && specRunsAfter.length === 0) {
    violations.push(["spec-run", "SPEC MAI ESEGUITA — spec scritta/modificata in questa sessione e mai eseguita dopo l'ultima modifica. Eseguila ora con il harness canonico (bun test / bun-test-runner in docker, vitest solo dove ancora vivo) e guarda l'esito prima di fermarti."]);
  }
  if (commitsAfter.length === 0) {
    violations.push(["commit", "COMMIT MANCANTE — implementazione modificata dopo l'ultimo commit di sessione (o nessun commit registrato). Il turno che tocca sorgenti finisce con commit+push. Committa ora."]);
  }
  if (planEdits.length === 0) {
    violations.push(["plan-ledger", "LEDGER DEL PIANO MANCANTE — implementazione modificata e nessun piano ai-plans/ aggiornato in questa sessione. Scrivi verdict + ledger + prossimo step nel piano governante, oppure dichiara all'utente perché questo micro-edit ne è esente."]);
  }
}
if (integrity.drift) {
  violations.push(["hook-integrity", `HOOK INTEGRITY DRIFT — i file dell'enforcement in devin-workspace risultano modificati/non committati rispetto allo stato versionato (${integrity.drift}). L'enforcement è governance pubblica: o committi la modifica in modo tracciato, o la ripristini. Tampering silenzioso impossibile per costruzione — questa violazione va riportata all'utente.`]);
}
if (pushReason) {
  violations.push(["push", pushReason]);
}

if (violations.length === 0) pass();

// D — budget-exhausted violations open the gate but never die silent:
// the escalation lands in the append-only log before the opening happens
recordEscalations(ledger, file, violations);

const open = violations.filter(([cls]) => (ledger.stop_blocks[cls] ?? 0) < 2);
if (open.length === 0) pass();

for (const [cls] of open) ledger.stop_blocks[cls] = (ledger.stop_blocks[cls] ?? 0) + 1;
writeFileSync(file, JSON.stringify(ledger, null, 1));

const tally = open.map(([c]) => `${c}=${ledger.stop_blocks[c]}/2`).join(", ");
const reasons = open.map(([, r]) => r).join("\n\n");
block(`${reasons}\n\n[stop-gate: ${tally} — esauriti i 2 blocchi per classe il gate si apre, ma la violazione resta visibile all'utente]`);
