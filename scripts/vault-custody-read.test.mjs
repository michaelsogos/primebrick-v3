/**
 * SPEC — vault-custody-read canonical resolver (security-lane, 2026-12-28).
 *
 * End-user truths encoded — the harness author is the user:
 *
 *  A1 ZERO-CONFIG DISCOVERY: with NO env vars set, readVaultSecretsThroughCustody
 *     returns the requested secret when any suitable dev container exists in
 *     the fleet. The dead default 'primebrick-avalon-dev' is gone forever —
 *     the next lane never rediscovers this fossil.
 *  A2 ENV OVERRIDE WINS: VAULT_PROBE_CONTAINER/WORKDIR (the shape compliance
 *     and drivex already use in their private repairs) take precedence over
 *     discovery — backward compatible with both.
 *  A3 HONEST FAILURE: an override pointing at a nonexistent container yields
 *     absence + a stderr diagnostic — never a throw, never a silent hang.
 *  A4 RESOLVER CONTRACT: the exported resolver never selects containers
 *     whose workspace lacks a node_modules-resolvable @primebrick/sdk — the
 *     probe cannot die of module resolution inside.
 *  A5 DEAD DEFAULT EXTINCT: the literal 'primebrick-avalon-dev' does not
 *     appear anywhere in the module source.
 *
 * Run: node scripts/vault-custody-read.test.mjs  (host; docker fleet live)
 */
import assert from 'node:assert/strict';

let pass = 0, fail = 0;
async function check(name, fn) {
  try { await fn(); pass++; console.log(`PASS ${name}`); }
  catch (e) { fail++; console.log(`FAIL ${name} — ${String(e.message ?? e).slice(0, 300)}`); }
}

const KEY = 'idp_client_secret';

await check('A1-zero-config-discovery', async () => {
  delete process.env.VAULT_PROBE_CONTAINER;
  delete process.env.VAULT_PROBE_WORKDIR;
  const { readVaultSecretsThroughCustody } = await import('./vault-custody-read.mjs?run=discovery');
  const out = await readVaultSecretsThroughCustody([KEY]);
  assert.ok(out.get(KEY), `discovery senza env deve restituire il segreto — mappa vuota (chiavi: ${[...out.keys()].join(',') || 'nessuna'})`);
});

await check('A2-env-override-wins', async () => {
  process.env.VAULT_PROBE_CONTAINER = 'bedivere-security';
  process.env.VAULT_PROBE_WORKDIR = '/mnt/host/d/git/primebrick/_lanes/security/primebrick-us-v3/bedivere';
  const { readVaultSecretsThroughCustody } = await import('./vault-custody-read.mjs?run=override');
  const out = await readVaultSecretsThroughCustody([KEY]);
  delete process.env.VAULT_PROBE_CONTAINER;
  delete process.env.VAULT_PROBE_WORKDIR;
  assert.ok(out.get(KEY), 'override esplicito su bedivere-security deve restituire il segreto');
});

await check('A3-honest-failure', async () => {
  process.env.VAULT_PROBE_CONTAINER = 'container-che-non-esiste-security-spec';
  delete process.env.VAULT_PROBE_WORKDIR;
  const { readVaultSecretsThroughCustody } = await import('./vault-custody-read.mjs?run=failure');
  const out = await readVaultSecretsThroughCustody([KEY], { timeoutMs: 30000 });
  delete process.env.VAULT_PROBE_CONTAINER;
  assert.ok(!out.get(KEY), 'container inesistente deve dare assenza, mai un segreto inventato');
});

await check('A4-resolver-contract', async () => {
  const mod = await import('./vault-custody-read.mjs?run=resolver');
  assert.equal(typeof mod.resolveVaultProbeTarget, 'function', 'il resolver deve essere esportato per la spec');
  const target = await mod.resolveVaultProbeTarget();
  assert.ok(target, 'con la flotta dev viva il resolver deve trovare un target');
  assert.ok(target.container && target.workdir, 'il target deve portare container+workdir');
  assert.ok(!/^primebrick-/.test(target.container), `il target non deve mai essere un nome legacy primebrick-*: ${target.container}`);
});

await check('A5-dead-default-extinct', async () => {
  const fs = await import('node:fs');
  const src = fs.readFileSync(new URL('./vault-custody-read.mjs', import.meta.url), 'utf8');
  assert.ok(!src.includes('primebrick-avalon-dev'), "il literal fossile 'primebrick-avalon-dev' non deve apparire nel modulo");
});

console.log(`\n${fail === 0 ? 'SPEC GREEN' : 'SPEC RED'} (${pass} pass, ${fail} fail)`);
process.exit(fail === 0 ? 0 : 1);
