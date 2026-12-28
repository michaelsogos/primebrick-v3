#!/usr/bin/env node
/**
 * prime-infra-dmz-proxy.spec.mjs — brick 1 della campagna prime-infra
 * (arch-prime-infra.md, mandato utente 2026-12-28).
 *
 * Il risultato END-USER che codifica — come lo vede l'utente:
 *  - `docker ps -a` mostra `dmz-proxy` nel progetto prime-infra, mai piu'
 *    `primebrick-pg-proxy`: il nome nudo perche' il gruppo porta gia'
 *    l'informazione (dottrina rename ratificata).
 *  - il proxy e' NATO dal compose governato nel workspace — zero bind mount
 *    host, codice nell'immagine, certificati auto-generati in volume.
 *  - le tre porte rispondono davvero quando il container e' su (prova positiva,
 *    mai assenza-di-errore): TLS handshake su 5433, TCP su 4223 e 6380.
 *  - la verita' infrastruttura vive in primebrick-workspace/infra/ — un solo
 *    posto, zero duplicati vivi (la copia lancelot e' morta).
 *  - la cartella originale C:\Users\Micha\primebrick-pg-proxy non esiste piu'
 *    (cancellazione post-verifica pre-autorizzata dal mandato).
 *  - `dev-stack status` mostra la sezione infra con dmz-proxy dentro.
 *  - AGENTS.md non porta piu' il refuso "cease to exist" — il workspace
 *    resta come kit operativo (ratifica utente 2026-12-28 sera).
 *
 * End-state del container: FERMO (mandato — non e' usato ora). La spec avvia
 * per la prova positiva e riferma: lascia il mondo nello stato del mandato.
 *
 * Run: node scripts/prime-infra-dmz-proxy.spec.mjs
 */

import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { connect as tlsConnect } from 'node:tls';
import { connect as netConnect } from 'node:net';

const CHECKS = [];
let failures = 0;
function check(name, fn) { CHECKS.push([name, fn]); }

function docker(args) {
  return execFileSync('docker', args, { encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'], timeout: 20000, windowsHide: true }).trim();
}
function inspect(name) {
  try { return JSON.parse(docker(['inspect', name]))[0]; } catch { return null; }
}
function containers() {
  try { return docker(['ps', '-a', '--format', '{{.Names}}']).split('\n').filter(Boolean); } catch { return []; }
}

const TS_IP = '100.119.98.96';
const WS_ROOT = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
// machine root = la radice costellazione (D:/git/primebrick) sia che la spec
// giri dalla lane (_lanes/<lane>/primebrick-workspace) sia dal checkout
// macchina (primebrick-workspace) — la verita' misurata e' quella macchina.
const MACHINE_ROOT = WS_ROOT.includes('/_lanes/')
  ? WS_ROOT.slice(0, WS_ROOT.indexOf('/_lanes/'))
  : WS_ROOT.replace(/\/primebrick-workspace\/?$/, '');

function tcpProbe(host, port, timeoutMs = 6000) {
  return new Promise((resolve) => {
    const s = netConnect({ host, port, timeout: timeoutMs });
    s.once('connect', () => { s.destroy(); resolve(true); });
    s.once('timeout', () => { s.destroy(); resolve(false); });
    s.once('error', () => resolve(false));
  });
}
function tlsProbe(host, port, timeoutMs = 6000) {
  return new Promise((resolve) => {
    const s = tlsConnect({ host, port, rejectUnauthorized: false, timeout: timeoutMs });
    s.once('secureConnect', () => { s.destroy(); resolve(true); });
    s.once('timeout', () => { s.destroy(); resolve(false); });
    s.once('error', () => resolve(false));
  });
}

// D1: il container dmz-proxy esiste, nato dal compose, forma ARC
check('D1: dmz-proxy esiste nel progetto prime-infra, servizio dmz-proxy, zero bind mount host', () => {
  if (!containers().includes('dmz-proxy')) return 'nessun container dmz-proxy';
  const ins = inspect('dmz-proxy');
  if (!ins) return 'inspect fallito';
  const labels = ins.Config?.Labels ?? {};
  if (labels['com.docker.compose.project'] !== 'prime-infra') return 'progetto: ' + (labels['com.docker.compose.project'] ?? 'ASSENTE');
  if (labels['com.docker.compose.service'] !== 'dmz-proxy') return 'servizio: ' + (labels['com.docker.compose.service'] ?? 'ASSENTE');
  const binds = (ins.Mounts ?? []).filter((m) => m.Type === 'bind');
  if (binds.length) return 'bind mount host presenti: ' + binds.map((b) => b.Source).join(', ');
  return true;
});

// D2: porte pubblicate + restart policy
check('D2: porte 5433/4223/6380 pubblicate, restart unless-stopped', () => {
  const ins = inspect('dmz-proxy');
  if (!ins) return 'container assente';
  const ports = JSON.stringify(ins.HostConfig?.PortBindings ?? {});
  for (const p of ['5433', '4223', '6380']) {
    if (!ports.includes(p)) return 'porta ' + p + ' non pubblicata — bindings: ' + ports.slice(0, 120);
  }
  if ((ins.HostConfig?.RestartPolicy?.Name ?? '') !== 'unless-stopped') return 'restart policy: ' + (ins.HostConfig?.RestartPolicy?.Name ?? 'ASSENTE');
  return true;
});

// D3: prova positiva — le tre porte rispondono DAVVERO
check('D3: avviato il container, TLS handshake su 5433 + TCP su 4223/6380 rispondono — poi rifermato', async () => {
  const ins = inspect('dmz-proxy');
  if (!ins) return 'container assente';
  const wasRunning = ins.State?.Running === true;
  if (!wasRunning) {
    try { docker(['start', 'dmz-proxy']); } catch (e) { return 'start fallito: ' + e.message.slice(0, 100); }
  }
  try {
    let up = false;
    for (let i = 0; i < 20 && !up; i++) { up = await tcpProbe(TS_IP, 5433, 1500); if (!up) await new Promise((r) => setTimeout(r, 500)); }
    if (!up) return '5433 mai raggiungibile dopo 10s di polling';
    if (!(await tlsProbe(TS_IP, 5433))) return 'TLS handshake su 5433 fallito — il proxy non termina TLS';
    if (!(await tcpProbe(TS_IP, 4223))) return '4223 (nats) non risponde';
    if (!(await tcpProbe(TS_IP, 6380))) return '6380 (redis) non risponde';
    return true;
  } finally {
    if (!wasRunning) { try { docker(['stop', 'dmz-proxy']); } catch { /* best effort */ } }
  }
});

// D4: la verita' vive nel workspace, compose renderizza, zero segreti
check('D4: primebrick-workspace/infra/docker-compose.postgres.yml renderizza dmz-proxy, zero key.pem nel repo', () => {
  const composePath = MACHINE_ROOT + '/primebrick-workspace/infra/docker-compose.postgres.yml';
  if (!existsSync(composePath)) return 'compose assente in workspace/infra';
  const r = spawnSync('docker', ['compose', '-f', composePath, 'config'], { encoding: 'utf8', timeout: 30000 });
  if (r.error || r.status !== 0) return 'compose config fallito: ' + (r.stderr ?? '').slice(0, 150);
  if (!(r.stdout ?? '').includes('dmz-proxy')) return 'il compose renderizzato non contiene dmz-proxy';
  if (existsSync(MACHINE_ROOT + '/primebrick-workspace/infra/dmz-proxy/key.pem')) return 'key.pem nel repo — segreto committato, dottrina violata';
  return true;
});

// D5: zero legacy — container vecchio e cartella originale morti
check('D5: zero primebrick-pg-proxy in docker + cartella C:\\Users\\Micha\\primebrick-pg-proxy assente', () => {
  if (containers().includes('primebrick-pg-proxy')) return 'il container legacy esiste ancora';
  if (existsSync('C:/Users/Micha/primebrick-pg-proxy/proxy.js')) return 'la cartella originale esiste ancora — scisma di scrittura possibile';
  return true;
});

// D6: dev-stack status vede l'infra
check('D6: `dev-stack status` mostra la sezione infra con dmz-proxy', () => {
  const r = spawnSync('node', ['scripts/dev-stack.mjs', 'status'], { encoding: 'utf8', timeout: 40000, cwd: WS_ROOT });
  const out = (r.stdout ?? '') + (r.stderr ?? '');
  if (!/infra/i.test(out)) return 'nessuna sezione infra nello status';
  if (!out.includes('dmz-proxy')) return 'dmz-proxy non visibile nello status';
  return true;
});

// D7: la copia lancelot e' morta — una sola verita'
check('D7: zero duplicato vivo in primebrick-us-v3/lancelot/infra/docker-compose.postgres.yml', () => {
  const dup = MACHINE_ROOT + '/primebrick-us-v3/lancelot/infra/docker-compose.postgres.yml';
  if (existsSync(dup)) return 'la copia lancelot esiste ancora — due verita\'';
  return true;
});

// D8: dottrina workspace emendata — il refuso "cease to exist" e' morto
check('D8: AGENTS.md radice non porta piu\' "will cease to exist" e dichiara il kit operativo', () => {
  const p = 'D:/git/primebrick/AGENTS.md';
  if (!existsSync(p)) return 'AGENTS.md radice assente';
  const src = readFileSync(p, 'utf8');
  if (/will cease to exist/.test(src)) return 'il refuso cease-to-exist e\' ancora nel testo';
  if (!/kit operativo|operational kit/i.test(src)) return 'la verita\' nuova (kit operativo) non e\' scritta';
  return true;
});

// runner
for (const [name, fn] of CHECKS) {
  try {
    const r = await fn();
    if (r === true) console.log('GREEN  ' + name);
    else { failures++; console.log('RED    ' + name + ' — ' + r); }
  } catch (e) {
    failures++;
    console.log('RED    ' + name + ' — ' + (e.message ?? e).toString().slice(0, 140));
  }
}
console.log(`\n${CHECKS.length - failures}/${CHECKS.length} GREEN`);
process.exit(failures ? 1 : 0);
