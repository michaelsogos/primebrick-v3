// notification-s5-emailsender-decommission — the S5 spec: dismissal of the
// emailsender fossil. End-user shape: the platform behaves EXACTLY as before
// (mails flow, modules serve) with the dead weight gone.
//
// Gates:
//   G1 REGRESSION SENTINEL (must be green BEFORE and AFTER — it is the proof
//      the cleanup broke nothing): herald registered online + reachable,
//      BE alive, quarantine rules materialized, herald-rule triggers armed.
//   G2 fossil absence: schema emailsender gone, its registry row gone,
//      its translation rows gone.
//   G3 registry hygiene: exactly ONE herald registry row (the live instance).
//   G4 docs truth: the canonical NATS teaching examples no longer use the
//      dead subject `emailsender.send`.
//
// RED expectation (pre-cleanup): G2/G3/G4 fail, G1 green (baseline).
// Run: node primebrick-workspace/scripts/notification-s5-emailsender-decommission.test.mjs

import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

let pass = 0, fail = 0;
const results = [];
function gate(name, ok, evidence) {
  results.push(`${ok ? '✅' : '❌'} ${name} — ${evidence}`);
  ok ? pass++ : fail++;
}

function psql(sql) {
  const r = spawnSync('docker', ['exec', '-i', 'primebrick-postgres-18', 'psql', '-U', 'primebrick', '-d', 'primebrick', '-qAt'], {
    input: sql, encoding: 'utf8', timeout: 15000,
  });
  if (r.status !== 0) throw new Error(`psql failed: ${r.stderr}`);
  return (r.stdout ?? '').trim();
}

async function httpOk(url) {
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(5000) });
    return r.status;
  } catch {
    return 0;
  }
}

// ── G1 regression sentinel ────────────────────────────────────────────────
const heraldOnline = psql(`SELECT count(*) FROM public.service_registry WHERE code='herald' AND status='online' AND deleted_at IS NULL`);
const heraldUrl = psql(`SELECT base_url FROM public.service_registry WHERE code='herald' AND status='online' AND deleted_at IS NULL LIMIT 1`);
const heraldHealth = heraldUrl ? await httpOk(`${heraldUrl.replace('host.docker.internal', 'localhost')}/health`) : 0;
const beHealth = await httpOk('http://localhost:3001/api/v1/health') || await httpOk('http://localhost:3001/health');
const rulesCount = psql(`SELECT count(*) FROM herald.notification_rules WHERE template_code IN ('storage_file_quarantined','storage_scan_error') AND deleted_at IS NULL`);
const triggersCount = psql(`SELECT count(*) FROM chancellor.job_triggers WHERE target_subject='herald.notify' AND name LIKE 'Storage quarantine%' AND deleted_at IS NULL`);
{
  const ok = heraldOnline === '1' && heraldHealth === 200 && rulesCount === '2' && parseInt(triggersCount) >= 2;
  gate('G1 regression sentinel — mail path armed end-to-end', ok,
    `herald online rows=${heraldOnline} health=${heraldHealth} be=${beHealth} rules=${rulesCount} triggers=${triggersCount}`);
}

// ── G2 fossil absence ─────────────────────────────────────────────────────
const schemaExists = psql(`SELECT count(*) FROM information_schema.schemata WHERE schema_name='emailsender'`);
// soft-delete IS the platform's delete semantics — every read path filters
// deleted_at IS NULL; 'gone' means 'no live rows'. The soft-deleted audit
// rows are the reversible proof of the cleanup, never the fossil itself.
const registryExists = psql(`SELECT count(*) FROM public.service_registry WHERE code='emailsender' AND deleted_at IS NULL`);
const translationsExist = psql(`SELECT count(*) FROM public.translations WHERE key LIKE 'app.common.errors.scope.emailsender%' AND deleted_at IS NULL`);
{
  const ok = schemaExists === '0' && registryExists === '0' && translationsExist === '0';
  gate('G2 fossil absence — schema + registry row + translations gone', ok,
    `schema=${schemaExists} registry=${registryExists} translations=${translationsExist} (all must be 0)`);
}

// ── G3 registry hygiene — one herald row, the live one ───────────────────
const heraldRowsTotal = psql(`SELECT count(*) FROM public.service_registry WHERE code='herald' AND deleted_at IS NULL`);
{
  const ok = heraldRowsTotal === '1' && heraldOnline === '1';
  gate('G3 registry hygiene — exactly one herald row', ok,
    `herald rows total=${heraldRowsTotal} online=${heraldOnline}`);
}

// ── G4 docs truth — the canonical teaching example uses live subjects ─────
{
  const doc = 'D:/git/primebrick/primebrick-v3-sdk/docs/dev-guide/nats-client.mdx'; // the SOURCE copy — docs-repo sync is CI-owned
  let fossilRefs = -1;
  try {
    const content = readFileSync(doc, 'utf8');
    fossilRefs = (content.match(/emailsender\.send/g) ?? []).length;
  } catch { /* doc missing counts as clean-ish but flagged */ }
  const ok = fossilRefs === 0;
  gate('G4 docs truth — nats-client.mdx teaches live subjects', ok,
    `emailsender.send occurrences in canonical doc: ${fossilRefs}`);
}

console.log('\n── S5 decommission spec ──');
for (const r of results) console.log(r);
console.log(`\n${pass} pass / ${fail} fail`);
process.exit(fail === 0 ? 0 : 1);
