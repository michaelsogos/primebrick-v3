// ntfs-store-alignment.spec.mjs — contratto modalita' rust per la catena build TS.
// Dottrina misurata RS-W62 (arch-polyglot-rust-microservices.md): write 90x /
// read 447x attraverso il bind NTFS — i percorsi artifact-scriventi si shadowano
// con volumi nativi, i sorgenti restano sul bind (mai migrarli in docker).
//
// Contratto end-user della cura: la ricottura UAT non tocca il disco NTFS per
// lo store pnpm — la superficie piu' pesante della build (11GB/367k file misurati).
import { test, describe } from 'bun:test';
import assert from 'node:assert';
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const sh = (cmd) => {
  try { return execSync(cmd, { encoding: 'utf8', timeout: 60000 }).trim(); }
  catch (e) { return `ERROR: ${e.message.slice(0, 200)}`; }
};

const UAT = 'D:/git/primebrick/primebrick-workspace/scripts/dev-stack-uat.mjs';
const DEPLOY = 'D:/git/primebrick/primebrick-us-v3/scripts/deploy-service.mjs';

describe('ntfs-store-alignment — lo store pnpm delle build vive su volume nativo', () => {
  test('S1 — nessuna invocazione di build punta lo store sul path host bind-mounted', () => {
    const offenders = [];
    for (const [name, file] of [['dev-stack-uat', UAT], ['deploy-service', DEPLOY]]) {
      const src = readFileSync(file, 'utf8');
      const lines = src.split('\n');
      lines.forEach((line, i) => {
        if (/npm_config_store_dir=\$\{(vroot|virtiofsRoot)\}/.test(line) && !line.trim().startsWith('//')) {
          offenders.push(`${name}:${i + 1} — ${line.trim().slice(0, 90)}`);
        }
      });
    }
    assert.equal(offenders.length, 0,
      `store pnpm ancora su path NTFS bind-mounted (${offenders.length}):\n${offenders.join('\n')}`);
  });

  test('S2 — la catena monta il named volume primebrick-pnpm-store', () => {
    const src = readFileSync(UAT, 'utf8');
    assert.ok(/primebrick-pnpm-store/.test(src),
      'dev-stack-uat.mjs non monta il named volume — la cura dev-fleet (dev-stack.mjs:310) non e' + "'stata estesa alla catena UAT");
  });

  test('S3 — il volume esiste ed e' + "'" + 'scrivibile nativamente (cache accresce pigra)', () => {
    const vols = sh('docker volume ls');
    assert.ok(vols.includes('primebrick-pnpm-store'), 'volume primebrick-pnpm-store assente');
    // niente seed monolitico 11GB: la copia host conteneva ogni lane/esperimento
    // storico — la cache accresce pigra e SNELLA ad ogni build. Il contratto e'
    // la scrivibilita' nativa, non la pre-pienezza.
    const probe = sh('docker run --rm -v primebrick-pnpm-store:/store alpine sh -c "mkdir -p /store/.probe && echo ok > /store/.probe/w && cat /store/.probe/w && rm -rf /store/.probe"');
    assert.equal(probe, 'ok', `volume non scrivibile/leggibile nativamente: ${probe}`);
  });

  test('S4 — dentro la buildbox lo store risolve nel volume nativo, mai nel bind host', () => {
    // prova strutturale: il path dello store in-container deve essere coperto
    // da un mount di tipo volume — verificabile dichiarativamente nella sorgente
    const src = readFileSync(UAT, 'utf8');
    const mnt = src.match(/primebrick-pnpm-store[^'"]*/);
    assert.ok(mnt, 'mount del volume non trovato nella sorgente');
    // e il store-dir env deve puntare al mount, non a ${vroot}
    assert.ok(!/npm_config_store_dir=\$\{vroot\}/.test(src),
      'npm_config_store_dir punta ancora a ${vroot} — il bind host');
  });
});
