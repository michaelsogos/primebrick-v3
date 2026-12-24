// primebrick-stop-gate — Stop hook. The mechanical enforcement of the
// operative protocol, scoped to what THIS session actually touched
// (journal-based — foreign lanes' in-flight state never triggers the gate):
//
//   BLOCK the turn close when:
//   1. files this session edited/wrote are still dirty in git (commit missing)
//   2. implementation files were touched but no ai-plans/*.md was updated
//      (plan ledger missing — the coordination artifact)
//   3. repos this session worked in carry unpushed commits (push missing)
//
//   Anti-loop: after 3 blocks for the same violation fingerprint (content-keyed,
//   never prompt-keyed — a per-prompt budget resets on every user message and
//   loops forever) the gate fails open — a genuine deadlock (e.g. foreign files
//   entangled) must surface to the user in chat, never spin forever.
//   Reading-only turns pass silently.

import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";

const HOOKS_HOME = (process.env.PRIMEBRICK_HOOKS_HOME ?? path.join(os.homedir(), "AppData", "Roaming", "devin", "hooks")).replace(/\\/g, "/");
const JOURNAL_DIR = path.join(HOOKS_HOME, "journal");
const STATE = path.join(HOOKS_HOME, "stop-gate-state.json");
const WS_ROOT = (process.env.PRIMEBRICK_WS_ROOT ?? "d:/git/primebrick/").replace(/\\/g, "/").toLowerCase();
const MAX_BLOCKS_PER_PROMPT = 3;

let input = "";
process.stdin.on("data", (d) => (input += d));
process.stdin.on("end", () => {
  try {
    main();
  } catch {
    // a broken gate must never wedge the CLI — fail open, never silent-block
  }
  process.exit(0);
});

function main() {
  const data = JSON.parse(input || "{}");
  const session = (data.session_id || "unknown").replace(/[^a-zA-Z0-9_-]/g, "");
// prompt_id intentionally unused — the anti-loop budget keys on the violation fingerprint, never on the prompt
  const journalPath = path.join(JOURNAL_DIR, `${session}.jsonl`);
  if (!fs.existsSync(journalPath)) return;

  const lines = fs.readFileSync(journalPath, "utf8").trim().split("\n").filter(Boolean);
  const entries = [];
  for (const l of lines) {
    try { entries.push(JSON.parse(l)); } catch { /* skip */ }
  }
  if (entries.length === 0) return;

  // ── collect what this session touched ────────────────────────────────────
  // path → max edit epoch-seconds: the discharge check below needs WHEN the
  // session last touched each file, not just WHETHER it did.
  const filesTouched = new Map();
  let planTouched = false;
  const touch = (p, ts) => {
    if (ts > (filesTouched.get(p) ?? 0)) filesTouched.set(p, ts);
  };
  for (const e of entries) {
    const ets = Number.isFinite(Date.parse(e.ts)) ? Math.floor(Date.parse(e.ts) / 1000) : 0;
    if (e.file_path) {
      const p = e.file_path.toLowerCase();
      touch(p, ets);
      if (p.includes("/ai-plans/") && p.endsWith(".md")) planTouched = true;
    }
    if (typeof e.command === "string") {
      // ledger appends via heredoc/exec count as plan updates too
      if (/ai-plans[\\/][^\s;"']+\.md/.test(e.command)) planTouched = true;
      // exec mutations: scan for repo file paths in redirections/cat/sed targets
      const m = e.command.match(/(?:>|>>|sed\s+-i[^\s]*\s|cp\s+\S+\s|mv\s+\S+\s)\s*"?([A-Za-z]:[\\/][^\s;"']+|\/d\/git\/primebrick\/[^\s;"']+)/);
      if (m) touch(m[1].replace(/\\/g, "/").replace(/^\/d\//, "d:/").toLowerCase(), ets);
    }
  }

  // ── classify: implementation files inside the workspace ─────────────────
  const repoOf = (p) => {
    const norm = p.replace(/\\/g, "/");
    const idx = norm.indexOf(WS_ROOT);
    if (idx !== 0) return null;
    const rest = norm.slice(WS_ROOT.length);
    const segs = rest.split("/");
    // lane layout by doctrine: _lanes/<lane>/<repo-worktree>/... — the repo is
    // the THIRD segment, never the lane dir (which carries no .git: resolving
    // to it made every lane edit invisible to enforcement — measured 2026-12-24)
    if (segs[0] === "_lanes" && segs.length > 3) return segs.slice(0, 3).join("/");
    if (segs[0] === "_lanes") return null; // loose files at lane root are no repo
    return segs[0];
  };

  const implFiles = []; // {path, repo}
  const reposWorked = new Set();
  for (const p of filesTouched.keys()) {
    const repo = repoOf(p);
    if (!repo) continue;
    const isPlan = p.includes("/ai-plans/");
    const isImpl = /\.(ts|svelte|js|mjs|cjs|sql|cs|py|mts|cts)$/.test(p) && !isPlan;
    if (isImpl) implFiles.push({ path: p, repo });
    if (!isPlan) reposWorked.add(repo);
    else reposWorked.add(repo); // plan edits count as work in the workspace repo too
  }

  const didEditAnything = implFiles.length > 0 || planTouched;
  if (!didEditAnything) return; // reading/discussion turn — the gate is silent

  // ── discharge semantics — the precision fix ─────────────────────────────
  // An edit is the session's obligation only while UNCOMMITTED. If any commit
  // touched the file at/after the session's last edit, the session's work is
  // in HEAD (whoever committed it — in shared checkouts a foreign commit
  // sweeps the working tree too). Dirt present NOW on such a file is by
  // construction someone else's — path-only intersection used to flag it as
  // ours, the structural false positive on shared hotspot files.
  // Conservative on any uncertainty: unknown edit time or unreadable history
  // keeps the file attributed to the session.
  const discharged = (absRepo, rel, editTs) => {
    if (!(editTs > 0)) return false;
    try {
      const ct = execFileSync("git", ["-C", absRepo, "log", "-1", "--format=%ct", "--", `:(icase)${rel}`], { encoding: "utf8", timeout: 10000, stdio: ["ignore", "pipe", "ignore"] }).trim();
      return ct !== "" && Number(ct) >= editTs;
    } catch { return false; }
  };

  // ── check 1: dirty files this session touched ────────────────────────────
  const dirtyMine = [];
  const dirtyCache = new Map();
  for (const repo of reposWorked) {
    const absRepo = WS_ROOT + repo;
    let out = "";
    try {
      out = execFileSync("git", ["-C", absRepo, "status", "--porcelain"], { encoding: "utf8", timeout: 15000, stdio: ["ignore", "pipe", "ignore"] });
    } catch { continue; }
    const dirty = new Set(
      out.split("\n").filter(Boolean).map((l) => l.slice(3).trim().replace(/^"|"$/g, "").replace(/\\/g, "/").toLowerCase()),
    );
    dirtyCache.set(repo, dirty);
    for (const f of implFiles) {
      if (f.repo !== repo) continue;
      const rel = f.path.slice((WS_ROOT + repo + "/").length);
      if (dirty.has(rel) && !discharged(absRepo, rel, filesTouched.get(f.path) ?? 0)) dirtyMine.push(`${repo}/${rel}`);
    }
    // plan files edited but uncommitted count too — the ledger IS deliverable
    for (const p of filesTouched.keys()) {
      if (!p.includes("/ai-plans/")) continue;
      const r = repoOf(p);
      if (r !== repo) continue;
      const rel = p.slice((WS_ROOT + repo + "/").length);
      if (dirty.has(rel) && !discharged(absRepo, rel, filesTouched.get(p) ?? 0)) dirtyMine.push(`${repo}/${rel}`);
    }
  }

  // ── check 2: implementation without plan update ─────────────────────────
  const planMissing = implFiles.length > 0 && !planTouched;

  // ── check 3: unpushed commits — per-file correlated, never repo-wide ────
  // The contract in the header ("foreign lanes' in-flight state never
  // triggers the gate") was violated here by construction: ANY unpushed
  // commit in a repo the session merely touched counted as the session's
  // debt. In the workspace repo — shared by every lane plus the user's
  // manual ledger commits — that is a structural false positive (measured:
  // 3 noise-blocks of the drive lane session on 2026-12-20/21 for user
  // commits on files the session never edited, branches it never worked
  // in). Precision fix: unpushed state is the session's business ONLY IF
  // at least one unpushed commit touches a file the session edited — the
  // same per-file philosophy as the discharge logic of check 1. Mixed
  // commits (own+foreign swept together) stay conservative = block,
  // matching the doctrine that forbids non-path-scoped commits anyway.
  // Also fixed: the scan path was hardcoded "D:/git/primebrick/" while
  // every other check honors WS_ROOT — clones/lanes rooted elsewhere were
  // invisible to enforcement by accident, and the gate untestable by design.
  const unpushed = [];
  for (const repo of reposWorked) {
    const absRepo = WS_ROOT + repo;
    let out = "";
    try {
      out = execFileSync("git", ["-C", absRepo, "log", "--name-only", "--format=", "@{u}..HEAD"], { encoding: "utf8", timeout: 10000, stdio: ["ignore", "pipe", "ignore"] });
    } catch { continue; /* no upstream or not a repo — skip */ }
    const prefix = WS_ROOT + repo + "/";
    const touchedInRepo = new Set();
    for (const p of filesTouched.keys()) {
      if (p.startsWith(prefix)) touchedInRepo.add(p.slice(prefix.length));
    }
    const mine = out.split("\n").filter(Boolean).map((l) => l.trim().toLowerCase()).filter((f) => touchedInRepo.has(f));
    if (mine.length > 0) unpushed.push(`${repo} (unpushed commits touch your files: ${[...new Set(mine)].slice(0, 5).join(", ")})`);
  }

  // ── verdict ──────────────────────────────────────────────────────────────
  const violations = [];
  if (dirtyMine.length > 0) {
    violations.push(`COMMIT MISSING — files you edited this session are still dirty:\n  ${[...new Set(dirtyMine)].slice(0, 8).join("\n  ")}`);
  }
  if (planMissing) {
    violations.push("PLAN NOT UPDATED — implementation files were edited but no ai-plans/*.md was touched. The plan ledger is the coordination artifact: update it before closing the turn.");
  }
  if (unpushed.length > 0) {
    violations.push(`PUSH MISSING — unpushed commits in: ${unpushed.join(", ")}`);
  }

  if (violations.length === 0) return;

  // anti-loop: cap blocks per violation fingerprint, then fail open — keyed
  // by the violation content, never by prompt: a budget that resets on every
  // user message loops forever on indisposable violations (measured 2026-12-24)
  let state = {};
  try { state = JSON.parse(fs.readFileSync(STATE, "utf8")); } catch { /* fresh */ }
  const fp = createHash("sha1").update(violations.join("\n")).digest("hex").slice(0, 12);
  const key = `${session}:${fp}`;
  const count = (state[key] ?? 0) + 1;
  state[key] = count;
  // gc stale keys cheaply
  const keys = Object.keys(state);
  if (keys.length > 200) {
    for (const k of keys.slice(0, keys.length - 200)) delete state[k];
  }
  try { fs.writeFileSync(STATE, JSON.stringify(state)); } catch { /* nonfatal */ }
  if (count > MAX_BLOCKS_PER_PROMPT) return;

  process.stdout.write(
    JSON.stringify({
      decision: "block",
      reason:
        `STOP-GATE (primebrick doctrine — block ${count}/${MAX_BLOCKS_PER_PROMPT}):\n\n${violations.join("\n\n")}\n\n` +
        `Close the turn properly: commit path-scoped (only files you own), update the lane plan ledger, push. ` +
        `If foreign lane state genuinely prevents the commit, report it to the user instead of stopping silently.`,
    }),
  );
}
