#!/usr/bin/env node
/**
 * tls-posture.spec.mjs — end-user result spec for the mesh-TLS posture slice.
 *
 * What this codifies — the result AS AN OPERATOR SEES IT, never the mechanism:
 * PostgreSQL terminates TLS natively (like Redis and NATS already do in the
 * doctrine — the pg-proxy becomes a pure relay for the public interface),
 * while STILL accepting plain connections during migration (dual-accept:
 * zero consumer breakage by construction), and the Ory suite components
 * connect to PostgreSQL over TLS — proven by pg_stat_ssl, the database's
 * OWN testimony of which sessions are encrypted.
 *
 * Doctrine: encrypted channel, self-signed cert, NO CA verification
 * (sslmode=require semantics), no mTLS — user ratification 2026-12-26.
 *
 * Run: node scripts/ory-iam-probe/tls-posture.spec.mjs
 */

import { execFileSync } from 'node:child_process';

const CHECKS = [];
let failures = 0;

function check(name, fn) { CHECKS.push([name, fn]); }

function sh(cmd, args) {
  return execFileSync(cmd, args, { encoding: 'utf8', timeout: 20000, stdio: ['pipe', 'pipe', 'pipe'] }).trim();
}

function psql(conn, sql) {
  return sh('docker', ['exec', 'primebrick-postgres-18', 'psql', conn, '-tA', '-c', sql]);
}

const BASE = 'user=primebrick password=primebrick_dev host=postgres dbname=primebrick';

// ── 1. postgres terminates TLS natively: an sslmode=require connection succeeds ──
check('postgres accepts TLS connections (sslmode=require succeeds from inside the network)', () => {
  const out = psql(`${BASE} sslmode=require`, 'select 1');
  if (out.trim() !== '1') throw new Error(`sslmode=require connection failed: ${out.slice(0, 120)}`);
});

// ── 2. dual-accept migration posture: plain connections still work (nothing breaks) ──
check('postgres STILL accepts plain connections (dual-accept — zero consumer breakage)', () => {
  const out = psql(`${BASE} sslmode=disable`, 'select 1');
  if (out.trim() !== '1') throw new Error(`plain connection failed: ${out.slice(0, 120)}`);
});

// ── 3. the Ory suite databases are reachable over TLS ──
for (const db of ['hydra', 'kratos', 'polis']) {
  check(`database ${db}: reachable over TLS (sslmode=require)`, () => {
    const out = psql(`user=primebrick password=primebrick_dev host=postgres dbname=${db} sslmode=require`, 'select 1');
    if (out.trim() !== '1') throw new Error(`TLS connection to ${db} failed: ${out.slice(0, 120)}`);
  });
}

// ── 4. the suite components are configured for TLS (config truth) ──
import { readFileSync } from 'node:fs';
check('hydra config uses sslmode=require', () => {
  const c = readFileSync(new URL('./hydra/hydra.yml', import.meta.url), 'utf8');
  if (!/sslmode=require/.test(c)) throw new Error('hydra.yml dsn does not carry sslmode=require');
});
check('kratos config uses sslmode=require', () => {
  const c = readFileSync(new URL('./kratos/kratos.yml', import.meta.url), 'utf8');
  if (!/sslmode=require/.test(c)) throw new Error('kratos.yml dsn does not carry sslmode=require');
});

// ── 5. the database's OWN testimony: Ory sessions encrypted ──
check('pg_stat_ssl: hydra sessions are TLS-encrypted (database testimony)', () => {
  const out = psql(`${BASE} sslmode=disable`,
    `select count(*) from pg_stat_ssl s join pg_stat_activity a using(pid) where a.datname='hydra' and s.ssl=true and a.pid<>pg_backend_pid()`);
  if (parseInt(out.trim(), 10) < 1) throw new Error('no TLS-encrypted hydra session visible in pg_stat_ssl');
});
check('pg_stat_ssl: kratos sessions are TLS-encrypted (database testimony)', () => {
  const out = psql(`${BASE} sslmode=disable`,
    `select count(*) from pg_stat_ssl s join pg_stat_activity a using(pid) where a.datname='kratos' and s.ssl=true and a.pid<>pg_backend_pid()`);
  if (parseInt(out.trim(), 10) < 1) throw new Error('no TLS-encrypted kratos session visible in pg_stat_ssl');
});
check('pg_stat_ssl: polis sessions are TLS-encrypted (database testimony)', async () => {
  // Polis (node/typeorm) pools lazily — connections exist only during activity
  // and idle-close within seconds (measured). Deterministic choreography:
  // restart the component, then poll the database testimony through the
  // guaranteed boot-migration activity window. node-postgres diverges from
  // libpq: sslmode=require VERIFIES the cert (aliased to verify-full) — the
  // doctrine posture (encrypted, no CA verification) is sslmode=no-verify.
  sh('docker', ['restart', 'primebrick-polis']);
  for (let i = 0; i < 12; i++) {
    await new Promise(r => setTimeout(r, 1500));
    try {
      const out = psql(`${BASE} sslmode=disable`,
        `select count(*) from pg_stat_ssl s join pg_stat_activity a using(pid) where a.datname='polis' and s.ssl=true and a.pid<>pg_backend_pid()`);
      if (parseInt(out.trim(), 10) >= 1) return;
    } catch { /* poll again */ }
  }
  throw new Error('no TLS-encrypted polis session captured within the boot-activity window');
});

// ── run ──
const main = async () => {
  console.log('');
  for (const [name, fn] of CHECKS) {
    try {
      await fn();
      console.log(`GREEN  ${name}`);
    } catch (err) {
      failures++;
      console.log(`RED    ${name} — FAIL — ${err.message}`);
    }
  }
  console.log(`\n${CHECKS.length - failures}/${CHECKS.length} GREEN\n`);
  process.exit(failures ? 1 : 0);
};
main();
