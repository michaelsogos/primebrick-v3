import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const src = readFileSync(new URL('./dev-stack.mjs', import.meta.url), 'utf8');

test('dev-stack surfaces fatal startup log output instead of only booting?', () => {
  assert.match(src, /scanFatalLogOutput|fatalLogFinding/, 'missing fatal log scanner hook');
  assert.match(src, /fatal startup output|FATAL LOG|fatal log output/i, 'startup result does not surface fatal log evidence');
});

test('dev-stack exposes a canonical logs command', () => {
  assert.match(src, /cmd === 'logs'/, 'missing logs command dispatch');
  assert.match(src, /Usage:[\s\S]*logs/, 'usage does not document logs command');
});

test('fatal signatures include the observed predev/typecheck failure', () => {
  assert.match(src, /ELIFECYCLE/, 'missing ELIFECYCLE signature');
  assert.match(src, /svelte-check found \d+ errors|svelte-check found .*errors/, 'missing svelte-check error signature');
});

test('node --check syntax remains valid', () => {
  execFileSync(process.execPath, ['--check', 'scripts/dev-stack.mjs'], { stdio: 'pipe' });
});

test('bootLogOffset captured before spawn', () => {
  const logPos = src.indexOf('const bootLogOffset = 0;');
  const spawnPos = src.indexOf("spawn('cmd.exe'", logPos);
  assert.ok(logPos > -1 && spawnPos > logPos, 'offset must be captured before service spawn');
});

test('truncated logs rescan from zero', () => {
  assert.ok(src.includes('if (buf.length < offset) offset = 0;'), 'tee truncation must reset scan offset');
});

test('startup rotates prior log and scans fresh boot from zero', () => {
  assert.ok(src.includes('renameSync(log, previousLog)'), 'missing prior-log rotation');
  assert.ok(src.includes('const bootLogOffset = 0;'), 'fresh boot must scan from zero');
});

test('asset filenames are not warnings', () => {
  assert.ok(src.includes('const WARNING_LOG_PATTERN = /(^|' + String.fromCharCode(92) + 's)'), 'warning matcher must require severity-shaped boundaries');
});
