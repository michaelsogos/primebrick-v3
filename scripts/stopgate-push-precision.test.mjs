#!/usr/bin/env node
/**
 * stopgate-push-precision.test.mjs — the end-user contract of the stop-gate
 * push check, exercised against the CANONICAL copy in hooks-userlevel/.
 *
 * END-USER TRUTH under test: an agent session closing its turn is blocked
 * for unpushed commits ONLY when they are its own work — commits touching
 * files the session edited. Foreign-lane or user-manual commits on files
 * the session never touched are invisible to the gate: the shared workspace
 * repo must never noise-block an unrelated session (measured 3 episodes on
 * 2026-12-20/21 — the drive lane session blocked for user ledger commits
 * on branches it never worked in).
 *
 * Fixture design: real git repos in temp (bare remote + working clone),
 * real journal files, the hook executed as a subprocess with the env
 * contract it already honors (PRIMEBRICK_HOOKS_HOME / PRIMEBRICK_WS_ROOT).
 * Runs anywhere node+git exist — host or buildbox.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const WS_REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const HOOK = join(WS_REPO, 'hooks-userlevel', 'primebrick-stop-gate.mjs');

const git = (cwd, args) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });

/** build a fixture world: bare remote + working clone inside wsRoot/<repo>,
 *  seed commit pushed. Returns paths. */
function makeWorld() {
  const root = mkdtempSync(join(tmpdir(), 'stopgate-'));
  const wsRoot = join(root, 'ws').replace(/\\/g, '/').toLowerCase();
  // lowercase normalization matters: the gate lowercases every path —
  // tempdir on windows may carry mixed case; force the world lowercase.
  mkdirSync(wsRoot, { recursive: true });
  const hooksHome = join(root, 'hooks').replace(/\\/g, '/');
  mkdirSync(join(hooksHome, 'journal'), { recursive: true });

  const bare = join(root, 'remote.git');
  git(root, ['init', '--bare', bare]);
  const repoAbs = join(wsRoot, 'repoa');
  git(wsRoot, ['clone', bare, repoAbs]);
  git(repoAbs, ['config', 'user.email', 'spec@primebrick.dev']);
  git(repoAbs, ['config', 'user.name', 'spec']);
  git(repoAbs, ['checkout', '-b', 'main']);
  mkdirSync(join(repoAbs, 'src'), { recursive: true });
  mkdirSync(join(repoAbs, 'ai-plans'), { recursive: true });
  writeFileSync(join(repoAbs, 'src', 'foo.ts'), 'export const x = 1;\n');
  writeFileSync(join(repoAbs, 'ai-plans', 'lane-plan.md'), '# plan\n');
  writeFileSync(join(repoAbs, 'ai-plans', 'foreign-plan.md'), '# foreign\n');
  git(repoAbs, ['add', '-A']);
  git(repoAbs, ['commit', '-m', 'seed']);
  git(repoAbs, ['push', '-u', 'origin', 'main']);
  return { root, wsRoot, hooksHome, repoAbs: repoAbs.replace(/\\/g, '/') };
}

/** write a journal for session: entries of file edits. */
function writeJournal(hooksHome, session, files) {
  const lines = files.map((f) => JSON.stringify({
    ts: new Date().toISOString(), prompt_id: 'p1', tool: 'edit', file_path: f,
  }));
  writeFileSync(join(hooksHome, 'journal', `${session}.jsonl`), lines.join('\n') + '\n');
}

/** commit a change to relPath inside the fixture repo, WITHOUT pushing. */
function unpushedCommit(repoAbs, relPath, content) {
  writeFileSync(join(repoAbs, relPath), content);
  git(repoAbs, ['add', relPath]);
  git(repoAbs, ['commit', '-m', `touch ${relPath}`]);
}

/** run the gate subprocess — returns { blocked, reason }. */
function runGate(hooksHome, wsRoot, session) {
  const res = execFileSync('node', [HOOK], {
    input: JSON.stringify({ session_id: session, prompt_id: 'p1' }),
    encoding: 'utf8',
    env: {
      ...process.env,
      PRIMEBRICK_HOOKS_HOME: hooksHome,
      PRIMEBRICK_WS_ROOT: wsRoot.endsWith('/') ? wsRoot : wsRoot + '/',
    },
    stdio: ['pipe', 'pipe', 'pipe'],
  });
  if (!res.trim()) return { blocked: false, reason: '' };
  const parsed = JSON.parse(res);
  return { blocked: parsed.decision === 'block', reason: parsed.reason ?? '' };
}

const wsPath = (wsRoot, repo, rel) => `${wsRoot}/${repo}/${rel}`;

test('P1 — enforcement intact: unpushed commit touching a session-edited file BLOCKS with PUSH MISSING', () => {
  const w = makeWorld();
  try {
    writeJournal(w.hooksHome, 's1', [
      wsPath(w.wsRoot, 'repoa', 'src/foo.ts'),
      wsPath(w.wsRoot, 'repoa', 'ai-plans/lane-plan.md'),
    ]);
    unpushedCommit(w.repoAbs, 'src/foo.ts', 'export const x = 2;\n');
    const r = runGate(w.hooksHome, w.wsRoot, 's1');
    assert.equal(r.blocked, true, `expected block, got pass`);
    assert.match(r.reason, /PUSH MISSING/, `reason should carry PUSH MISSING, got: ${r.reason}`);
  } finally { rmSync(w.root, { recursive: true, force: true }); }
});

test('P2 — the noise dies: unpushed commit touching ONLY never-edited files PASSES', () => {
  const w = makeWorld();
  try {
    writeJournal(w.hooksHome, 's2', [
      wsPath(w.wsRoot, 'repoa', 'src/foo.ts'),
      wsPath(w.wsRoot, 'repoa', 'ai-plans/lane-plan.md'),
    ]);
    // foreign/user commit: only foreign-plan.md — the session never edited it
    unpushedCommit(w.repoAbs, 'ai-plans/foreign-plan.md', '# foreign v2\n');
    const r = runGate(w.hooksHome, w.wsRoot, 's2');
    assert.equal(r.blocked, false, `foreign-only unpushed commit must not block — got: ${r.reason}`);
  } finally { rmSync(w.root, { recursive: true, force: true }); }
});

test('P3 — everything pushed PASSES', () => {
  const w = makeWorld();
  try {
    writeJournal(w.hooksHome, 's3', [
      wsPath(w.wsRoot, 'repoa', 'src/foo.ts'),
      wsPath(w.wsRoot, 'repoa', 'ai-plans/lane-plan.md'),
    ]);
    unpushedCommit(w.repoAbs, 'src/foo.ts', 'export const x = 3;\n');
    git(w.repoAbs, ['push']);
    const r = runGate(w.hooksHome, w.wsRoot, 's3');
    assert.equal(r.blocked, false, `pushed state must pass — got: ${r.reason}`);
  } finally { rmSync(w.root, { recursive: true, force: true }); }
});

test('P4 — mixed commit (own + foreign files in one sweep) still BLOCKS — conservative direction', () => {
  const w = makeWorld();
  try {
    writeJournal(w.hooksHome, 's4', [
      wsPath(w.wsRoot, 'repoa', 'src/foo.ts'),
      wsPath(w.wsRoot, 'repoa', 'ai-plans/lane-plan.md'),
    ]);
    writeFileSync(join(w.repoAbs, 'src', 'foo.ts'), 'export const x = 4;\n');
    writeFileSync(join(w.repoAbs, 'ai-plans', 'foreign-plan.md'), '# foreign v3\n');
    git(w.repoAbs, ['add', '-A']);
    git(w.repoAbs, ['commit', '-m', 'mixed sweep']);
    const r = runGate(w.hooksHome, w.wsRoot, 's4');
    assert.equal(r.blocked, true, `mixed commit must block`);
    assert.match(r.reason, /PUSH MISSING/);
  } finally { rmSync(w.root, { recursive: true, force: true }); }
});

test('P5 — reading-only turn PASSES even with unpushed commits present (no edits in journal)', () => {
  const w = makeWorld();
  try {
    writeFileSync(join(w.hooksHome, 'journal', 's5.jsonl'), JSON.stringify({
      ts: new Date().toISOString(), prompt_id: 'p1', tool: 'exec', command: 'git log --oneline',
    }) + '\n');
    unpushedCommit(w.repoAbs, 'src/foo.ts', 'export const x = 5;\n');
    const r = runGate(w.hooksHome, w.wsRoot, 's5');
    assert.equal(r.blocked, false, `reading turn must pass — got: ${r.reason}`);
  } finally { rmSync(w.root, { recursive: true, force: true }); }
});
