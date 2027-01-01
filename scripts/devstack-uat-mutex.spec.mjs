#!/usr/bin/env node
/**
 * devstack-uat-mutex.spec.mjs — end-user result spec for the UAT pipeline mutex
 * (ops-uat-convergence-lock.md — incidente 2027-01-01: tre pipeline concorrenti,
 * 9 ore di saturazione triplicata, flotta mai convergente).
 *
 * What this codifies — the result AS THE USER SEES IT:
 *
 *   M1. a second concurrent `start --uat` launch DIES REFUSED, exit code 3,
 *       naming the holder (pid / launcher / started) — never two runs together;
 *   M2. the foreign holder's lock file is INTACT after the refusal — a refused
 *       process never deletes someone else's lock;
 *   M3. a stale lock (dead pid) is broken loudly and the launch proceeds past
 *       the mutex point — convergence never hostage of the dead;
 *   M4. a clean run leaves NO lock file behind — the exit hook covers even
 *       process.exit paths.
 *
 * Zero docker, zero fleet mutation: launches use the unknown-brick validation
 * as the harmless trapdoor — it exits immediately after the mutex point.
 *
 * Run: node scripts/devstack-uat-mutex.spec.mjs
 */

import { spawnSync, spawn } from 'node:child_process';
import { writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { resolve, dirname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const WS = resolve(HERE, '..');
// machineRoot: the constellation root — lane copies strip _lanes/<slug>.
const comps = WS.split(sep);
const li = comps.lastIndexOf('_lanes');
const MACHINE_ROOT = li !== -1 ? comps.slice(0, li).join(sep) : resolve(WS, '..');
const LOCK = `${MACHINE_ROOT}/.uat-pipeline.lock`;

let failures = 0;
const results = [];
function check(name, ok, detail) {
  results.push(`${ok ? 'PASS' : 'FAIL'} ${name}${ok ? '' : ` — ${detail}`}`);
  if (!ok) failures++;
}

function cleanup() {
  try { rmSync(LOCK, { force: true }); } catch { /* mai fatale */ }
}

function launch(args) {
  return spawnSync(process.execPath, ['scripts/dev-stack.mjs', 'start', '--uat', ...args], {
    cwd: WS, encoding: 'utf8', timeout: 60000,
  });
}

function writeLock(pid, launcher = 'D:/spec/fixture') {
  writeFileSync(LOCK, JSON.stringify({ pid, launcher, started: new Date().toISOString(), host: 'spec' }) + '\n');
}

// Guard rail (lezione 2027-01-01): la spec scrive e cancella il lock file —
// se una pipeline VERA lo detiene in questo momento, eseguire clobbera la sua
// protezione. Rifiutare loud, mai misurare sopra una corsa viva.
if (existsSync(LOCK)) {
  try {
    const holder = JSON.parse(readFileSync(LOCK, 'utf8'));
    let alive = false;
    try { process.kill(holder.pid, 0); alive = true; } catch (e) { alive = e.code === 'EPERM'; }
    if (alive) {
      console.error('RIFIUTO SPEC — una pipeline UAT vera e in corsa (pid ' + holder.pid + '): la spec riscrive il lock file e clobberebbe la sua protezione. Riesegui a pipeline finita.');
      process.exit(2);
    }
  } catch { /* lock corrotto — la spec lo pulisce comunque */ }
}

cleanup();

// M1+M2 — viva detentrice: rifiuto con identita', lock altrui intatto.
{
  const sleeper = spawn(process.execPath, ['-e', 'setTimeout(()=>{},20000)'], { detached: true, stdio: 'ignore' });
  sleeper.unref();
  writeLock(sleeper.pid);
  const r = launch([]);
  const out = `${r.stdout}${r.stderr}`;
  check('M1 corsa concorrente rifiutata exit 3 con identita detentore',
    r.status === 3 && out.includes('RIFIUTO') && out.includes(String(sleeper.pid)) && out.includes('D:/spec/fixture'),
    `exit=${r.status} out=${out.slice(0, 140).replace(/\n/g, ' ')}`);
  check('M2 lock altrui intatto dopo il rifiuto',
    existsSync(LOCK) && readFileSync(LOCK, 'utf8').includes(String(sleeper.pid)),
    'lock mancante o alterato');
  try { process.kill(sleeper.pid); } catch { /* gia' morto */ }
  cleanup();
}

// M3 — stantio: rottura loud, la corsa prosegue oltre il mutex.
{
  writeLock(99999, 'D:/spec/morto');
  const r = launch(['zzz-mutex-spec']);
  const out = `${r.stdout}${r.stderr}`;
  check('M3 lock stantio rotto loud e corsa prosegue',
    out.includes('lock stantio rimosso') && out.includes('99999') && (out.includes('brick sconosciuti') || out.includes('preflight')),
    `out=${out.slice(0, 160).replace(/\n/g, ' ')}`);
  cleanup();
}

// M4 — corsa pulita: nessun lock residuo.
{
  const r = launch(['zzz-mutex-spec']);
  void r;
  check('M4 nessun lock residuo dopo uscita', !existsSync(LOCK), 'lock residuo presente');
  cleanup();
}

console.log(results.join('\n'));
console.log(`\n${results.length - failures}/${results.length} ${failures === 0 ? 'GREEN' : 'RED'}`);
process.exit(failures === 0 ? 0 : 1);
