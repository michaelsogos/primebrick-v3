#!/usr/bin/env node
/**
 * probe.spec.mjs — end-user result spec for the Ory IAM probe (task 3.5).
 *
 * What this codifies — the result AS A USER/OPERATOR SEES IT, never the
 * mechanism: the four Ory components are running in Docker with the exact
 * pinned versions, healthy on their documented health endpoints, with
 * their databases migrated on the supplied PostgreSQL server.
 *
 * Exit code 0 = all checks GREEN, 1 = at least one RED. Positive evidence
 * only — a check that cannot produce positive proof FAILS (cs-lane lesson).
 *
 * Run: node scripts/ory-iam-probe/probe.spec.mjs
 */

import { execFileSync } from 'node:child_process';

// Hydra serves REAL TLS in non-dev mode (probe finding: --dev forbidden,
// serve.tls.enabled:true undocumented but required). The certificate is a
// dev-only self-signed throwaway — accept it here, never in production code.
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

const CHECKS = [];
let failures = 0;

function check(name, fn) {
  CHECKS.push([name, fn]);
}

function sh(cmd, args) {
  return execFileSync(cmd, args, { encoding: 'utf8', timeout: 20000, stdio: ['pipe', 'pipe', 'pipe'] }).trim();
}

async function httpGet(url) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 8000);
  try {
    const res = await fetch(url, { signal: ctrl.signal, redirect: 'manual' });
    const body = await res.text();
    return { status: res.status, body };
  } finally {
    clearTimeout(t);
  }
}

// ---------------------------------------------------------------- containers

const CONTAINERS = [
  { name: 'primebrick-ory-kratos', imagePrefix: 'oryd/kratos:v26.2.0' },
  { name: 'primebrick-ory-hydra', imagePrefix: 'oryd/hydra:v26.2.0' },
  { name: 'primebrick-ory-oathkeeper', imagePrefix: 'oryd/oathkeeper:v26.2.0' },
  { name: 'primebrick-ory-polis', imagePrefix: 'boxyhq/jackson:26.2.0' },
];

for (const c of CONTAINERS) {
  check(`container ${c.name} running with pinned image ${c.imagePrefix}`, () => {
    const image = sh('docker', ['inspect', '--format', '{{.Config.Image}}', c.name]);
    const state = sh('docker', ['inspect', '--format', '{{.State.Status}}', c.name]);
    if (!image.startsWith(c.imagePrefix)) {
      return `FAIL — image is '${image}', expected prefix '${c.imagePrefix}'`;
    }
    if (state !== 'running') return `FAIL — state '${state}'`;
    return 'ok';
  });
}

// ------------------------------------------------------- binary version truth
// The artifact is the proof, never the pin alone (docker-images doctrine).

check('kratos binary reports v26.2.0', () => {
  const out = sh('docker', ['exec', 'primebrick-ory-kratos', 'kratos', 'version']);
  return out.includes('26.2.0') ? 'ok' : `FAIL — version output: ${out.slice(0, 120)}`;
});

check('hydra binary reports v26.2.0', () => {
  const out = sh('docker', ['exec', 'primebrick-ory-hydra', 'hydra', 'version']);
  return out.includes('26.2.0') ? 'ok' : `FAIL — version output: ${out.slice(0, 120)}`;
});

check('oathkeeper binary reports v26.2.0', () => {
  const out = sh('docker', ['exec', 'primebrick-ory-oathkeeper', 'oathkeeper', 'version']);
  return out.includes('26.2.0') ? 'ok' : `FAIL — version output: ${out.slice(0, 120)}`;
});

// ------------------------------------------------------------- health endpoints

check('kratos /health/ready on admin port answers 200', async () => {
  const r = await httpGet('http://localhost:4434/health/ready');
  return r.status === 200 ? 'ok' : `FAIL — status ${r.status}: ${r.body.slice(0, 120)}`;
});

check('hydra /health/ready on admin port answers 200', async () => {
  const r = await httpGet('https://localhost:4445/health/ready');
  return r.status === 200 ? 'ok' : `FAIL — status ${r.status}: ${r.body.slice(0, 120)}`;
});

check('oathkeeper /health/ready on api port answers 200', async () => {
  const r = await httpGet('http://localhost:4456/health/ready');
  return r.status === 200 ? 'ok' : `FAIL — status ${r.status}: ${r.body.slice(0, 120)}`;
});

check('polis /api/health answers 200 with version payload', async () => {
  const r = await httpGet('http://localhost:5225/api/health');
  if (r.status !== 200) return `FAIL — status ${r.status}: ${r.body.slice(0, 120)}`;
  return r.body.includes('version') ? 'ok' : `FAIL — no version in body: ${r.body.slice(0, 120)}`;
});

// ------------------------------------------------------ OIDC discovery end-user
// The shape a real consumer sees: hydra answers OIDC discovery on public port.

check('hydra OIDC discovery document served on public port', async () => {
  const r = await httpGet('https://localhost:4444/.well-known/openid-configuration');
  if (r.status !== 200) return `FAIL — status ${r.status}`;
  return r.body.includes('"issuer"') && r.body.includes('"jwks_uri"')
    ? 'ok'
    : `FAIL — discovery doc incomplete: ${r.body.slice(0, 160)}`;
});

// --------------------------------------------------- databases migrated on PG

const DB_TABLE_PROBES = [
  { db: 'kratos', table: 'identity_schema', note: 'kratos migration artifact (table identities/identity_schema)' },
  { db: 'hydra', table: 'hydra_client', note: 'hydra migration artifact' },
];

for (const p of DB_TABLE_PROBES) {
  check(`database '${p.db}' migrated on supplied PG (${p.note})`, () => {
    const out = sh('docker', [
      'exec', 'primebrick-postgres-18', 'psql', '-U', 'primebrick', '-d', p.db,
      '-tAc', `SELECT count(*) FROM information_schema.tables WHERE table_name LIKE '%${p.table.split('_')[0]}%';`,
    ]);
    const n = parseInt(out, 10);
    return Number.isFinite(n) && n > 0 ? 'ok' : `FAIL — table probe count=${out}`;
  });
}

check(`database 'polis' populated on supplied PG (jackson store tables)`, () => {
  const out = sh('docker', [
    'exec', 'primebrick-postgres-18', 'psql', '-U', 'primebrick', '-d', 'polis',
    '-tAc', `SELECT count(*) FROM information_schema.tables WHERE table_schema NOT IN ('pg_catalog','information_schema');`,
  ]);
  const n = parseInt(out, 10);
  return Number.isFinite(n) && n > 0 ? 'ok' : `FAIL — polis db table count=${out}`;
});

// ------------------------------------------------------------------- runner

const results = [];
for (const [name, fn] of CHECKS) {
  let verdict;
  try {
    verdict = await fn();
  } catch (err) {
    verdict = `FAIL — exception: ${String(err.message ?? err).slice(0, 140)}`;
  }
  const ok = verdict === 'ok';
  if (!ok) failures += 1;
  results.push(`${ok ? 'GREEN' : 'RED  '}  ${name}${ok ? '' : ' — ' + verdict}`);
}

console.log(results.join('\n'));
console.log(`\n${CHECKS.length - failures}/${CHECKS.length} GREEN`);
process.exit(failures === 0 ? 0 : 1);
