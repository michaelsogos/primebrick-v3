/**
 * chancellor-external-surfaces — task-8 spec of the job→chancellor rename.
 *
 * End-user truth encoded: after the rename, every surface the platform
 * exposes or consumes speaks the chancellor identity consistently — the
 * E2E harness that guards the jobs domain, the discovery fixtures, the
 * SDK narrative, and the brick's own generated documentation. A leftover
 * `/svc/job` in the harness is not cosmetics: it is a test that either
 * tests a dead service or fails for the wrong reason — the second net
 * rotting under the platform's feet.
 *
 * RED before implementation: the corpus today still speaks `job`.
 *
 * Run: node --test scripts/chancellor-external-surfaces.test.mjs
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = 'D:/git/primebrick';

/** Recursive .ts/.svelte harvest — deterministic order, no node_modules. */
function harvest(dir, exts = ['.ts', '.svelte']) {
  const out = [];
  const walk = (d) => {
    for (const name of readdirSync(d).sort()) {
      if (name === 'node_modules' || name.startsWith('.')) continue;
      const p = join(d, name);
      const st = statSync(p);
      if (st.isDirectory()) walk(p);
      else if (exts.some((e) => name.endsWith(e))) out.push(p);
    }
  };
  walk(dir);
  return out;
}

function grepFiles(files, re) {
  const hits = [];
  for (const f of files) {
    const text = readFileSync(f, 'utf8');
    const lines = text.split('\n');
    lines.forEach((line, i) => {
      if (re.test(line)) hits.push(`${f}:${i + 1}: ${line.trim().slice(0, 110)}`);
    });
  }
  return hits;
}

const feE2e = harvest(join(ROOT, 'primebrick-fe-v3/src/e2e'));
const feLib = harvest(join(ROOT, 'primebrick-fe-v3/src/lib'));
const sdkSrc = harvest(join(ROOT, 'primebrick-v3-sdk/src'), ['.ts']);

// ── X1 — the harness never calls the dead service ───────────────────────────
test('X1: zero /svc/job references in the FE E2E corpus and runtime lib', () => {
  // `/svc/job` followed by a terminator — never `/svc/jobs-whatever`.
  const re = /\/svc\/job(?:\/|"|'|`|\s|$)/;
  const hits = grepFiles([...feE2e, ...feLib], re);
  assert.deepEqual(hits, [], `the dead service path survives in:\n${hits.join('\n')}`);
});

// ── X2 — permission fixtures use the chancellor access namespace ─────────────
test('X2: zero access.system.job permission keys in FE corpus', () => {
  // Boundary-aware: `access.system.job` exactly — `access.system.job_triggers`
  // (a different namespace, if it ever existed) must NOT match.
  const re = /access\.system\.job(?![\w])/;
  const hits = grepFiles([...feE2e, ...feLib], re);
  assert.deepEqual(hits, [], `stale permission namespace in:\n${hits.join('\n')}`);
});

// ── X3 — module routes are /system/chancellor ───────────────────────────────
test('X3: zero /system/job/ route references in the FE E2E corpus', () => {
  const re = /\/system\/job\//;
  const hits = grepFiles(feE2e, re);
  assert.deepEqual(hits, [], `dead module routes in:\n${hits.join('\n')}`);
});

// ── X4 — SQL in the harness reads the chancellor schema ─────────────────────
test('X4: zero job.<table> schema references in FE E2E SQL', () => {
  const re = /\bjob\.(job_triggers|job_schedules|job_runs|translations|config_entries)\b/;
  const hits = grepFiles(feE2e, re);
  assert.deepEqual(hits, [], `dead schema references in:\n${hits.join('\n')}`);
});

// ── X5 — schedule-subject prefixes use the chancellor owner segment ──────────
test('X5: zero jobs.schedule.job. / jobs.payload.job. / jobs.cancel.job. prefixes in FE E2E', () => {
  const re = /jobs\.(schedule|payload|cancel)\.job\./;
  const hits = grepFiles(feE2e, re);
  assert.deepEqual(hits, [], `dead owner-segment prefixes in:\n${hits.join('\n')}`);
});

// ── X6 — the shared helper resolves against chancellor ───────────────────────
test('X6: job-chain.ts helper — chancellor API base, schema, prefixes', () => {
  const text = readFileSync(join(ROOT, 'primebrick-fe-v3/src/e2e/helpers/job-chain.ts'), 'utf8');
  assert.ok(text.includes('"/svc/chancellor/api/v1"'), 'JOB_API must be /svc/chancellor/api/v1');
  assert.ok(text.includes('"jobs.schedule.chancellor."'), 'TRIGGER_SCHEDULE_PREFIX must carry the chancellor owner segment');
  assert.ok(!text.includes('"/svc/job/api/v1"'), 'the dead JOB_API must be gone');
});

// ── X7 — the remote-sheet spec opens the chancellor sheet ───────────────────
test('X7: remote-sheet.spec.ts opens chancellor.runDetail', () => {
  const text = readFileSync(join(ROOT, 'primebrick-fe-v3/src/e2e/remote-sheet.spec.ts'), 'utf8');
  assert.ok(text.includes('chancellor.runDetail'), 'the sheet key must be chancellor.runDetail');
  assert.ok(!text.includes('job.runDetail'), 'the dead sheet key must be gone');
});

// ── X8 — entity-service-map census fixture uses chancellor ──────────────────
test('X8: entity-service-map.test.ts census maps job entities to chancellor', () => {
  const text = readFileSync(join(ROOT, 'primebrick-fe-v3/src/lib/__tests__/entity-service-map.test.ts'), 'utf8');
  assert.ok(text.includes("'chancellor'"), 'the census fixture must map to the chancellor service');
  assert.ok(!/['"]job['"]/.test(text.replace(/job_schedule|job_run|job_trigger/g, '')), 'no bare job service-code string survives outside entity nouns');
});

// ── X9 — BE discovery fixtures speak chancellor ─────────────────────────────
test('X9: be-v3 module-discovery fixtures carry zero /system/job and job.runDetail', () => {
  const files = harvest(join(ROOT, 'primebrick-be-v3/src/modules/system'), ['.ts']);
  const hits = grepFiles(files, /\/system\/job[\/"']|job\.runDetail/);
  assert.deepEqual(hits, [], `dead fixture references in:\n${hits.join('\n')}`);
});

// ── X10 — the SDK narrative no longer crowns the dead owner ─────────────────
test('X10: zero primebrick-job owner mentions in SDK src (comments/docs strings)', () => {
  const hits = grepFiles(sdkSrc, /primebrick-job\b/);
  assert.deepEqual(hits, [], `dead owner mentions in:\n${hits.join('\n')}`);
});

// ── X11 — the brick's generated docs exist and carry the chancellor identity ─
test('X11: chancellor generated user-guide docs exist with entity pages', () => {
  const dir = join(ROOT, 'primebrick-us-v3/chancellor/docs/user-guide/generated');
  assert.ok(existsSync(dir), 'generated docs directory must exist — generate:docs must have run green');
  const files = existsSync(dir) ? readdirSync(dir) : [];
  const entityDocs = files.filter((f) => f.startsWith('job_triggers') || f.startsWith('job_schedules') || f.startsWith('job_runs'));
  assert.ok(entityDocs.length >= 3, `entity docs for the three domain entities must be generated — got: ${files.join(',') || '(none)'}`);
});

// ── X12 — bare-form residuals: the shapes the prova del 9 caught live ────────
// Lesson ledgered 2026-12-18: the first live E2E run after the codemod caught
// residual classes the slash-terminated patterns cannot see —
//   a) page.goto("/system/job") — the bare module root, no trailing slash;
//   b) bare module-id fixtures: m.id === "job", byId.get("job"), data-module-id="job";
//   c) module-namespace i18n keys "job.<…>" — validateNavDeclaration enforces
//      namespace coherence at enrollment, and the live system serves
//      chancellor.jobs.* — stale expectations fail against the TRUTH;
//   d) target_subject "job.sequence_revive" — the callable catalog is real and
//      validated, a dead subject never arms.
// Entity nouns (job_schedule/job_run/job_trigger) are domain vocabulary by
// ratified decision and must never match these patterns.
test('X12: zero bare-form residuals in the FE E2E corpus (prova del 9 lessons)', () => {
  const reBare = /"\/system\/job"/;
  const reModuleId = /=== "job"|byId\.get\("job"\)|data-module-id="job"|toBe\("job"\)/;
  const reI18n = /"job\.[a-z][a-zA-Z0-9_.]*"/;
  const reSubject = /"job\.sequence_revive"/;
  const hits = [
    ...grepFiles(feE2e, reBare),
    ...grepFiles(feE2e, reModuleId),
    ...grepFiles(feE2e, reI18n),
    ...grepFiles(feE2e, reSubject),
  ];
  assert.deepEqual(hits, [], `bare-form residuals in:\n${hits.join('\n')}`);
});
