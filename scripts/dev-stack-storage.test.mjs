/**
 * dev-stack storage registration — persistent end-user spec.
 *
 * End-user outcome (the dev running the stack): `storage` is a first-class
 * dev-stack citizen — declared in the service registry on port 3009 with the
 * standard boot contract, visible in `status`, never a hand-managed orphan.
 *
 * Binding evidence (plan TIC receipts): dev-stack.mjs SERVICES array is the
 * single source of truth; TS services boot via default `pnpm run dev`.
 *
 * Run: node --test scripts/dev-stack-storage.test.mjs
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';

const devstackSrc = readFileSync('D:/git/primebrick/primebrick-workspace/scripts/dev-stack.mjs', 'utf8');

test('dev-stack manages storage as a first-class service', async () => {
  // G1 — declared in the SERVICES registry with the real dir and port 3009
  const decl = devstackSrc.match(/\{\s*name:\s*'storage'[^}]+\}/s);
  assert.ok(decl, "storage must be declared in the SERVICES array of dev-stack.mjs");
  assert.ok(decl[0].includes("primebrick-us-v3/storage"), 'storage dir must point at primebrick-us-v3/storage');
  assert.ok(decl[0].includes('3009'), 'storage port must be 3009');
  assert.ok(!decl[0].includes('optional'), 'storage is a real registered service since S4.1 — never optional');

  // G2 — it boots through the standard contract (no custom cmd — the default `pnpm run dev` is the governed boot)
  assert.ok(!decl[0].includes('cmd:'), 'storage must boot via the default pnpm run dev contract like every TS service');

  // G3 — end-user proof: `dev-stack status` output lists storage with its port
  const out = execSync('node scripts/dev-stack.mjs status', { encoding: 'utf8', cwd: 'D:/git/primebrick/primebrick-workspace', timeout: 120000 });
  const line = out.split('\n').find((l) => l.trimStart().startsWith('storage'));
  assert.ok(line, `dev-stack status must list a storage row; got:\n${out.slice(0, 600)}`);
  assert.ok(line.includes('3009'), `storage row must carry port 3009; got: ${line}`);
});
