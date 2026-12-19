#!/usr/bin/env node
/**
 * template-edit — the dev loop for herald email templates:
 * fetch-edit-push through the governed entity API, never a signed patch.
 *
 *   node scripts/template-edit.mjs fetch <code> <language_iso>
 *   → writes the live template's content_mjml to temp/tpl-edit/<code>__<lang>.mjml
 *     and prints the path. Edit it with any tool.
 *
 *   node scripts/template-edit.mjs push temp/tpl-edit/<code>__<lang>.mjml
 *   → writes the edited content back through the entity API (audited,
 *     strict-mjml validated server-side). herald reads templates fresh per
 *     dispatch — the edit is live for the next send, zero restart.
 *
 * Auth posture: an ephemeral admin actor is minted and destroyed INSIDE each
 * invocation (test-auth-actor harness) — no stored tokens, no standing
 * privileged users, the backdoor-free pattern of the specs.
 *
 * What this is NOT: the canon path. Signed patches stay the seed truth for
 * fresh environments — snapshot the iteration into a patch ONCE at the end,
 * never per edit. (arch-notification-system, ratified option (a) 2026-12-18.)
 */
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { resolve, basename } from 'node:path';
import {
  mintEphemeralAdminActor,
  destroyEphemeralActor,
  loginActor,
} from './test-auth-actor.mjs';

const BE = process.env.BE_BASE_URL ?? 'http://localhost:3001';
const OUT_DIR = resolve(new URL('../temp/tpl-edit', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const ACTOR = `tpl_edit_${Math.random().toString(16).slice(2, 8)}`;

function fail(msg, code = 1) {
  console.error(`template-edit: ${msg}`);
  process.exit(code);
}

async function withToken(fn) {
  const admin = await mintEphemeralAdminActor(ACTOR);
  try {
    const token = await loginActor({ username: admin.username, password: admin.password });
    return await fn(token);
  } finally {
    await destroyEphemeralActor(ACTOR).catch(() => {});
  }
}

async function api(token, method, path, payload) {
  const res = await fetch(`${BE}${path}`, {
    method,
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: payload ? JSON.stringify(payload) : undefined,
    signal: AbortSignal.timeout(15000),
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* non-json */ }
  return { status: res.status, json, text };
}

async function findRow(token, code, lang) {
  const list = await api(token, 'GET', '/svc/herald/api/v1/entities/email_template/list?limit=100');
  if (list.status !== 200) fail(`list failed (${list.status}): ${list.text.slice(0, 200)}`);
  const row = (list.json?.rows ?? []).find((r) => r.code === code && r.language_iso === lang && !r.deleted_at);
  if (!row) fail(`template ${code}/${lang} not found (or soft-deleted)`);
  return row;
}

async function fetchCmd(code, lang) {
  if (!code || !lang) fail('usage: template-edit.mjs fetch <code> <language_iso>');
  return withToken(async (token) => {
    const row = await findRow(token, code, lang);
    if (!row.content_mjml) fail(`template ${code}/${lang} has empty content_mjml — nothing to edit`);
    mkdirSync(OUT_DIR, { recursive: true });
    const file = resolve(OUT_DIR, `${code}__${lang}.mjml`);
    writeFileSync(file, row.content_mjml, 'utf-8');
    console.log(file);
    console.error(`template-edit: fetched ${code}/${lang} (${row.content_mjml.length} bytes, version ${row.version}) — edit the file, then push it`);
  });
}

async function pushCmd(file) {
  if (!file) fail('usage: template-edit.mjs push <file>');
  if (!existsSync(file)) fail(`file not found: ${file}`);
  const m = basename(file).match(/^(.+)__([a-z]{2}-[A-Z]{2})\.mjml$/);
  if (!m) fail(`filename must be <code>__<lang>.mjml (e.g. user_locked__it-IT.mjml) — got: ${basename(file)}`);
  const [, code, lang] = m;
  const content = readFileSync(file, 'utf-8');
  if (!content.trim()) fail('the file is empty — refusing to blank a live template');

  return withToken(async (token) => {
    const row = await findRow(token, code, lang);
    const entity = {
      uuid: row.uuid,
      version: row.version,
      code: row.code,
      language_iso: row.language_iso,
      subject: row.subject,
      body_html: row.body_html,
      body_text: row.body_text,
      content_mjml: content,
      header_section_code: row.header_section_code,
      footer_section_code: row.footer_section_code,
      text_override: row.text_override,
      variables: row.variables,
    };
    const write = await api(token, 'PUT', `/svc/herald/api/v1/entities/email_template/${row.uuid}`, { entity });
    if (write.status !== 200) {
      fail(`push rejected (${write.status}): ${write.text.slice(0, 400)}`);
    }
    console.error(`template-edit: pushed ${code}/${lang} — live at the next dispatch (audited write, strict-validated)`);
  });
}

const [cmd, ...args] = process.argv.slice(2);
try {
  if (cmd === 'fetch') await fetchCmd(...args);
  else if (cmd === 'push') await pushCmd(...args);
  else fail('usage: template-edit.mjs <fetch|push> …', 2);
} catch (err) {
  fail(err.message);
}
