/**
 * TEMPLATE-LOOP — the dev edits a template as a local file and the live
 * render carries the edit, in seconds, never through a signed patch.
 * (arch-notification-system — ratified option (a) 2026-12-18: the fetch-edit-
 * push loop through the governed entity API; signed patches stay canon-only.)
 *
 * THE end-user result under test: the dev is the user here. The workflow —
 *   1. `node scripts/template-edit.mjs fetch <code> <lang>` → the live template
 *      lands in a local file, byte-faithful, ready for any editor
 *   2. the dev edits the file with normal tools
 *   3. `node scripts/template-edit.mjs push <file>` → the edit is live through
 *      the governed entity API — audited write, strict-mjml validated, and
 *      herald reads it fresh at the next dispatch (zero restart, zero patch)
 *
 * Proof posture: a SCRATCH template row (never a production canon row) carries
 * the round-trip. The spec drives the CLI as a subprocess — the true surface
 * the dev touches — never the internals. The DB read after push is the exact
 * input herald's render pipeline reads fresh per dispatch.
 */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { execSync, spawnSync } from 'node:child_process';
import { readFileSync, existsSync, unlinkSync } from 'node:fs';
import {
  mintEphemeralAdminActor,
  destroyEphemeralActor,
  loginActor,
} from './test-auth-actor.mjs';

const BE = process.env.BE_BASE_URL ?? 'http://localhost:3001';
const ADMIN = 'e2e_tplloop_admin';
const CLI = new URL('./template-edit.mjs', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const SCRATCH_CODE = 'e2e_loop_scratch';
const SCRATCH_LANG = 'it-IT';
const EDIT_MARKER = '<!-- LOOP-PROOF-MARKER-7f3a9 -->';

function psql(sql) {
  return execSync(
    `docker exec primebrick-postgres-18 psql -U primebrick -d primebrick -t -A -c "${sql.replace(/"/g, '\\"')}"`,
    { encoding: 'utf-8' },
  ).trim();
}
function psqlMaybe(sql) {
  try { return { ok: true, out: psql(sql) }; } catch { return { ok: false, out: '' }; }
}

function cli(...args) {
  const r = spawnSync('node', [CLI, ...args], { encoding: 'utf-8', timeout: 60000 });
  return { code: r.status, stdout: (r.stdout ?? '').trim(), stderr: (r.stderr ?? '').trim() };
}

let adminToken = '';

async function apiJson(method, path, payload) {
  const res = await fetch(`${BE}${path}`, {
    method,
    headers: { authorization: `Bearer ${adminToken}`, 'content-type': 'application/json' },
    body: payload ? JSON.stringify(payload) : undefined,
    signal: AbortSignal.timeout(15000),
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* non-json */ }
  return { status: res.status, json, text };
}

before(async () => {
  const admin = await mintEphemeralAdminActor(ADMIN);
  adminToken = await loginActor({ username: admin.username, password: admin.password });
  // scratch row litter from crashed runs goes first
  psqlMaybe(`DELETE FROM herald.email_templates WHERE code='${SCRATCH_CODE}'`);
  // seed the scratch template through the governed API — a minimal valid mjml body
  const seed = await apiJson('POST', '/svc/herald/api/v1/entities/email_template', {
    entity: {
      code: SCRATCH_CODE,
      language_iso: SCRATCH_LANG,
      subject: 'scratch loop subject',
      content_mjml: '<mj-section padding="10px 25px"><mj-column><mj-text font-size="15px">scratch body {{display_name}}</mj-text></mj-column></mj-section>',
      header_section_code: 'std_header',
      footer_section_code: 'std_footer',
    },
  });
  assert.ok(seed.status === 200 || seed.status === 201, `scratch seed must succeed — got ${seed.status}: ${seed.text.slice(0, 300)}`);
});

after(async () => {
  psqlMaybe(`DELETE FROM herald.email_templates WHERE code='${SCRATCH_CODE}'`);
  await destroyEphemeralActor(ADMIN).catch(() => {});
});

// ── T1 — fetch: the live template becomes a local editable file ─────────────
test('T1: fetch lands the live template in a local file, byte-faithful', async () => {
  const r = cli('fetch', SCRATCH_CODE, SCRATCH_LANG);
  assert.strictEqual(r.code, 0, `fetch must exit 0 — stderr: ${r.stderr.slice(0, 300)}`);
  // the CLI prints the file path it wrote
  const fileMatch = r.stdout.match(/([A-Za-z]:[^\s]*\.mjml)/);
  assert.ok(fileMatch, `fetch must print the written file path — stdout: ${r.stdout.slice(0, 300)}`);
  const file = fileMatch[1];
  assert.ok(existsSync(file), 'the fetched file must exist on disk');
  const content = readFileSync(file, 'utf-8');
  const dbContent = psql(`SELECT content_mjml FROM herald.email_templates WHERE code='${SCRATCH_CODE}' AND language_iso='${SCRATCH_LANG}' AND deleted_at IS NULL`);
  assert.strictEqual(content.trim(), dbContent.trim(), 'the file must carry the live content byte-faithful — the dev edits the truth, not a copy of a copy');
  unlinkSync(file);
});

// ── T2 — push: the local edit becomes the live render input ─────────────────
test('T2: push writes the local edit through the governed API — the DB render input carries it', async () => {
  const f = cli('fetch', SCRATCH_CODE, SCRATCH_LANG);
  assert.strictEqual(f.code, 0, 'fetch precondition');
  const file = f.stdout.match(/([A-Za-z]:[^\s]*\.mjml)/)[1];

  // the dev act: edit the file with normal tools
  const original = readFileSync(file, 'utf-8');
  const edited = original.replace('scratch body', `scratch body ${EDIT_MARKER} edited`);
  assert.notStrictEqual(edited, original, 'the edit must actually change the file');
  const { writeFileSync } = await import('node:fs');
  writeFileSync(file, edited);

  const p = cli('push', file);
  assert.strictEqual(p.code, 0, `push must exit 0 — stderr: ${p.stderr.slice(0, 400)}`);

  // the end-user truth: herald's render input (fresh read at dispatch) is the edited content
  const dbContent = psql(`SELECT content_mjml FROM herald.email_templates WHERE code='${SCRATCH_CODE}' AND language_iso='${SCRATCH_LANG}' AND deleted_at IS NULL`);
  assert.ok(
    dbContent.includes(EDIT_MARKER),
    'the live template row must carry the edit — the next dispatch renders it. This IS the render input: herald reads content_mjml fresh per dispatch',
  );
  // audit: the write went through the governed path, actor-stamped
  const updatedBy = psql(`SELECT coalesce(updated_by,'') FROM herald.email_templates WHERE code='${SCRATCH_CODE}' AND language_iso='${SCRATCH_LANG}' AND deleted_at IS NULL`);
  assert.ok(updatedBy.length > 0, 'the write must be audit-stamped — template integrity is the security property');
  unlinkSync(file);
});

// ── T3 — the write-path guard: malformed mjml is rejected, never half-live ──
test('T3: push of malformed mjml is rejected by the strict write-path validation', async () => {
  const f = cli('fetch', SCRATCH_CODE, SCRATCH_LANG);
  assert.strictEqual(f.code, 0, 'fetch precondition');
  const file = f.stdout.match(/([A-Za-z]:[^\s]*\.mjml)/)[1];
  const { writeFileSync } = await import('node:fs');
  // strict-verified malformed input: unknown elements are rejected by mjml
  // strict validation (probed empirically — unclosed tags instead are
  // auto-closed by htmlparser2 and legitimately pass, never a half-write risk
  // since render applies the identical parse).
  writeFileSync(file, '<mj-section><mj-column><mj-fake-element>broken</mj-fake-element></mj-column></mj-section>');

  const p = cli('push', file);
  assert.notStrictEqual(p.code, 0, 'push of malformed mjml must fail non-zero — the strict validation is the guard');
  // the live row must be UNTOUCHED — never a half-written template
  const dbContent = psql(`SELECT content_mjml FROM herald.email_templates WHERE code='${SCRATCH_CODE}' AND language_iso='${SCRATCH_LANG}' AND deleted_at IS NULL`);
  assert.ok(!dbContent.includes('mj-fake-element'), 'a rejected push must leave the live template untouched');
  unlinkSync(file);
});
