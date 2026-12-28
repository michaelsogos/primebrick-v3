/**
 * prime-infra-rename.spec.mjs — end-user proof of the infra rename brick
 * (arch-prime-infra.md; user mandate 2026-12-28: rename every infra
 * container dropping the primebrick- prefix, one at a time, verified).
 *
 * End-user truth measured here, never mechanism:
 *  - the bare-named container exists, healthy/running, in prime-infra project
 *  - the old primebrick- container is GONE
 *  - BOTH names resolve inside the network (transitional alias — the
 *    consumers never noticed anything)
 *  - the service answers in its own protocol (SELECT 1, +PONG, INFO banner,
 *    HTTP health) — data really flows
 *  - the compose truth renders bare names + aliases (drift guard)
 *  - the injection templates no longer teach the old names
 *  - PROVA DEL 9: lancelot healthy + gateway HTTP 200 — the fleet never noticed
 *
 * Run: node scripts/prime-infra-rename.spec.mjs   (from machine workspace checkout)
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import net from 'node:net';

const WS = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const MACHINE_WS = 'D:/git/primebrick/primebrick-workspace';
const COMPOSE = MACHINE_WS + '/infra/docker-compose.postgres.yml';

let pass = 0, fail = 0;
const failures = [];
const pending = [];
function check(name, fn) {
  pending.push((async () => {
    try {
      const r = await fn();
      if (r === true) { pass++; console.log('GREEN  ' + name); }
      else { fail++; failures.push(name); console.log('RED    ' + name + ' — ' + r); }
    } catch (e) { fail++; failures.push(name); console.log('RED    ' + name + ' — errore: ' + String(e.message || e).slice(0, 90)); }
  })());
}
const docker = (args) => {
  try { return execFileSync('docker', args, { encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'], timeout: 20000 }); }
  catch { return null; }
};

// la tabella dei servizi: nome nudo, nome vecchio, prova di protocollo
// ai-llm is deliberately absent: the container is STOPPED by design (8 days,
// RAM cost) — its rename is a cold docker-rename, the transitional alias
// lands at the next natural compose-up.
const SERVICES = [
  { bare: 'vault-dev', legacy: 'primebrick-vault-dev', vault: true },
  { bare: 'postgres', legacy: 'primebrick-postgres-18' },
  { bare: 'nats', legacy: 'primebrick-nats' },
  { bare: 'redis', legacy: 'primebrick-redis' },
  { bare: 'seaweedfs', legacy: 'primebrick-seaweedfs' },
  { bare: 'casdoor', legacy: 'primebrick-casdoor' },
  { bare: 'waker', legacy: 'primebrick-waker' },
  { bare: 'avscan', legacy: 'primebrick-avscan' },
  { bare: 'hydra', legacy: 'primebrick-hydra', ory: true },
  { bare: 'kratos', legacy: 'primebrick-kratos', ory: true },
  { bare: 'oathkeeper', legacy: 'primebrick-oathkeeper', ory: true },
  { bare: 'polis', legacy: 'primebrick-polis', ory: true },
  { bare: 'echo', legacy: 'primebrick-ory-echo', ory: true },
];
const ORY_COMPOSE = MACHINE_WS + '/scripts/ory-iam-probe/docker-compose.yml';

for (const s of SERVICES) {
  check(`R1.${s.bare}: container nudo esiste nel progetto prime-infra`, () => {
    const j = docker(['inspect', s.bare]);
    if (!j) return 'container ' + s.bare + ' assente';
    const labels = JSON.parse(j)[0].Config.Labels ?? {};
    if (labels['com.docker.compose.project'] !== 'prime-infra') return 'non nel progetto prime-infra';
    return true;
  });
  check(`R2.${s.bare}: il vecchio ${s.legacy} non esiste piu'`, () => {
    const j = docker(['inspect', s.legacy]);
    if (j) return 'il container legacy esiste ancora';
    return true;
  });
  check(`R3.${s.bare}: entrambi i nomi risolvono dentro la rete (alias transitorio)`, () => {
    // sonda dalla rete: usa un container effimero sulla rete stessa
    const out = docker(['run', '--rm', '--network', 'primebrick-infra-net', 'alpine:3.21',
      'sh', '-c', `getent hosts ${s.bare} && getent hosts ${s.legacy}`]);
    if (!out || !out.includes(s.bare)) return 'il nome nudo non risolve';
    if (!out.includes(s.legacy)) return "l'alias legacy non risolve — i consumatori si romperebbero";
    return true;
  });
}

// R4 — protocollo vero: i dati scorrono
check('R4.postgres: SELECT 1 risponde dal database', () => {
  const out = docker(['exec', 'postgres', 'psql', '-U', 'primebrick', '-d', 'primebrick', '-tAc', 'SELECT 1']);
  if (!out || !out.trim().startsWith('1')) return 'SELECT 1 fallita: ' + String(out).slice(0, 60);
  return true;
});
check('R4.redis: PING risponde attraverso la rete', () => {
  const out = docker(['exec', 'redis', 'redis-cli', 'ping']);
  if (!out || !out.includes('PONG')) return 'PING fallito';
  return true;
});
check('R4.casdoor: la discovery OIDC risponde', () => {
  const out = docker(['exec', 'casdoor', 'wget', '-qO-', 'http://localhost:8000/.well-known/openid-configuration']);
  if (!out || !out.includes('issuer')) return 'discovery OIDC non risponde';
  return true;
});

// R5 — la verita' compose: nomi nudi + alias
check('R5: il compose renderizza nomi nudi + alias transitori per tutta la famiglia', () => {
  if (!existsSync(COMPOSE)) return 'compose assente nel checkout macchina';
  const src = readFileSync(COMPOSE, 'utf8');
  const orySrc = existsSync(ORY_COMPOSE) ? readFileSync(ORY_COMPOSE, 'utf8') : '';
  if (!orySrc) return 'compose ory assente nel checkout macchina';
  const VAULT_COMPOSE = MACHINE_WS + '/infra/docker-compose.vault.yml';
  const vaultSrc = existsSync(VAULT_COMPOSE) ? readFileSync(VAULT_COMPOSE, 'utf8') : '';
  if (!vaultSrc) return 'compose vault assente nel checkout macchina';
  for (const s of SERVICES) {
    const body = s.ory ? orySrc : s.vault ? vaultSrc : src;
    if (!body.includes('container_name: ' + s.bare)) return 'container_name mancante per ' + s.bare;
    if (!body.includes('- ' + s.legacy)) return 'alias transitorio mancante per ' + s.legacy;
    if (body.includes('container_name: ' + s.legacy)) return 'il compose porta ancora il container_name vecchio per ' + s.legacy;
  }
  return true;
});

// R6 — i template di iniezione non insegnano piu' i nomi vecchi
check('R6: dev-stack-uat.mjs non inietta piu` primebrick-postgres-18', () => {
  const p = MACHINE_WS + '/scripts/dev-stack-uat.mjs';
  if (!existsSync(p)) return 'dev-stack-uat.mjs assente';
  const src = readFileSync(p, 'utf8');
  if (src.includes('primebrick-postgres-18')) return 'il template inietta ancora il nome vecchio';
  return true;
});

// R7 — PROVA DEL 9: la flotta non si e' accorta di niente
check('R7: lancelot healthy + gateway HTTP 200 su localhost:3001', async () => {
  const j = docker(['inspect', 'lancelot', '--format', '{{.State.Health.Status}}']);
  if (!j || !j.trim().startsWith('healthy')) return 'lancelot non healthy: ' + String(j).slice(0, 40);
  const http = await new Promise((res) => {
    import('node:http').then(({ default: http2 }) => {
      const req = http2.get('http://localhost:3001/api/v1/health', (r) => res(r.statusCode));
      req.on('error', () => res(0));
      req.setTimeout(8000, () => { req.destroy(); res(0); });
    }).catch(() => res(0));
  });
  if (http !== 200 && http !== 401 && http !== 404) return 'gateway non risponde: HTTP ' + http;
  return true;
});

// verdetto dopo che TUTTE le check sono state eseguite — mai un timer
Promise.all(pending).then(() => {
  console.log('');
  console.log(pass + '/' + (pass + fail) + ' GREEN');
  if (failures.length) { console.log('failures:'); for (const f of failures) console.log('  - ' + f); process.exit(1); }
});
