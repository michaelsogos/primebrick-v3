#!/usr/bin/env node
/**
 * spec-hosting.spec.mjs — il contratto end-user del prime-hosting-edge
 * (design v2, direttiva utente verbatim 2026-12-31 notte:
 *
 *   "la FE UAT deve essere una, decidi tu la porta, per me dovrebbe essere
 *    dinamica o dns based! il suo container deve essere \"webapp\" o \"fe\"
 *    e deve stare sotto prime-hosting! le FE DEV hanno un errore, devono
 *    avere un prefix \"fe\" o \"webapp\" e lo SLUG! come i cazzo di BRICK!
 *    e questi hanno poi il loro DNS hostname! la porta non dovrebbe contare
 *    ma nel caso è dinamica!!!"
 *
 * Naming ratificato (specchio dei brick — MACHINERY §3 `<brick>-<slug>`):
 *   DEV  — container `webapp-<slug>` nel gruppo compose `prime-hosting-dev`.
 *          EMENDAMENTO TWO-SLOT ratificato utente 2027-01-01 verbatim: "solo
 *          2 FE possono rimanere attive assieme, le altri aspettano !!!!" —
 *          AL PIU' 2 hosting dev concorrenti; la lane in eccesso e' RIFIUTATA
 *          esplicitamente (aspetta: mai omicidio dei fratelli, mai prelazione).
 *          Ogni shell si registra all'edge col SUO hostname — router per-lane
 *          Host(`<slug>.localhost`), mai il catchall condiviso (fonderebbe le
 *          shell di due lane coesistenti in un round-robin frankenstein).
 *   UAT  — container `webapp` nel gruppo compose `prime-hosting`, UNO solo,
 *          production-build della fotocopia develop (machine checkout),
 *          la forma che simula la produzione.
 *   DNS  — `<lane>.localhost` per le lane, `uat.localhost` per il mondo UAT;
 *          la porta non conta mai perche' nulla e' pubblicato: parla solo
 *          l'edge, per nome (Host-based routing, dinamico per costruzione).
 *
 * Le assertions misurano cio' che l'utente e il browser toccano:
 *
 *   H1 — UN solo container FE dev sulla macchina: esiste `webapp-<slug>`
 *         nel gruppo prime-hosting-dev, zero fratelli webapp-*, zero fossili
 *         `prime-hosting-dev` / `fe-<slug>`.
 *   H2 — la shell della lane risponde attraverso l'edge:
 *         GET http://<lane>.localhost:7000/ → 200 HTML.
 *   H3 — /api/v1/openapi.json via edge → 200 (gateway della lane vivo).
 *   H4 — /svc/<brick> anonimo → 401 voce RFC7807 del gateway, mai plain-text.
 *   H5 — la legge dei 2 slot: AL PIU' 2 webapp-* dev nel gruppo, zero fossili.
 *   H6 — nessuna porta host pubblicata sui container hosting (dev e uat).
 *   H7 — <lane>.localhost RISOLVE sulla macchina (getaddrinfo — la verita'
 *         del browser, mai il trasporto con trucco).
 *   H8 — `dev-stack hosting hosts` esiste ed e' idempotente-verde (rc 0).
 *   H9 — il mondo UAT esiste: container `webapp` running nel gruppo
 *         prime-hosting, UNO solo, mai fratelli.
 *   H10 — la shell UAT e' la PRODUZIONE: GET http://uat.localhost:7000/
 *         → 200, il body NON porta il bootstrap dev vite (/@vite/client,
 *         /@fs/) e referenzia asset hashati /assets/ — i byte che andranno
 *         in produzione, mai la forma dev.
 *   H11 — l'API del mondo UAT attraversa l'edge verso il gateway di flotta:
 *         GET http://uat.localhost:7000/api/v1/openapi.json → 200.
 *   H12 — uat.localhost RISOLVE sulla macchina.
 *   H13 — la shell di ogni lane si registra col SUO hostname: il container
 *         webapp-<slug> della lane misurata porta router per-lane
 *         Host(`<slug>.localhost`) con priorita' che batte il catchall legacy
 *         (>10) — i container nuova-forma degli altri idem; i legacy-catchall
 *         pre-wave sono riportati come transizione, mai verdi per costruzione.
 *   H14 — SLOT LAW end-to-end: riempiti i 2 slot (probe additive, mai
 *          toccando container pre-esistenti), la terza lane e' RIFIUTATA con
 *          rc!=0 e messaggio che nomina gli occupanti — zero disturbo misurato
 *          sugli occupanti. Liberato uno slot (stop scopato, il fratello
 *          intatto), la lane che aspettava ENTRA. Cleanup integrale di cio'
 *          che la spec crea (container + volumi), pre-stato ripristinato.
 *   H15 — `hosting stop` nudo rifiuta e insegna (sotto coesistenza il bare
 *          stop sarebbe omicidio cross-lane): rc!=0, zero container rimossi.
 *
 * INTERLOCK di protezione (mai un'asserzione): sotto il machinery pre-fix la
 * nascita UCCIDEVA i fratelli — misura dev-stack-uat.mjs:1620 pre-fix — quindi
 * la fase di creazione probe partirebbe come omicidio certo. La spec legge la
 * presenza della slot-law nel machinery e pre-fix salta le creazioni marcando
 * H14/H15 come non-misurabili (= FAIL onesto di RED): post-fix misura tutto
 * live. Le asserzioni statiche (H5/H13) restano misurate in ogni era.
 *
 * Ombra legacy in transizione (two-slot wave 2027-01-01): i container dev
 * nati pre-wave portano il catchall HostRegexp condiviso — una lane NON
 * hostata il cui nome matcha riceverebbe la shell della lane sbagliata
 * (frankenstein). La forma nuova registra solo Host(`<slug>.localhost`):
 * chi non e' hostato non serve nulla, perche' sta aspettando. Il catchall
 * muore alla prima ricreazione naturale del container legacy — la spec lo
 * riporta in H13 come transizione, mai come verde.
 *
 * Precondizione onesta: la lane passata come argomento (default compliance)
 * ha la costellazione viva; per H9-H11 la flotta UAT deve esistere — la
 * spec NON costruisce ne' lane ne' flotta, misura l'hosting.
 *
 * Uso: node scripts/spec-hosting.spec.mjs [slug]
 */

import { execFileSync } from 'node:child_process';
import http from 'node:http';
import { lookup } from 'node:dns/promises';
import { readFileSync, readdirSync, existsSync } from 'node:fs';

const slug = process.argv[2] ?? 'compliance';
let failures = 0;
const results = [];

function check(id, ok, detail) {
  results.push({ id, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'} ${id} — ${detail}`);
  if (!ok) failures++;
}

function docker(args) {
  try {
    return execFileSync('docker', args, { encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'], timeout: 15000, windowsHide: true }).trim();
  } catch { return null; }
}

// edgeGet — dials the edge by IP and speaks the Host header explicitly.
// The RESOLUTION of the name is asserted separately (H7/H12): this transport
// isolates the router truth from the resolver truth, so a failure reads
// exactly which layer is broken.
function edgeGet(path, host) {
  return new Promise((resolveP) => {
    const req = http.request(
      {
        host: '127.0.0.1',
        port: 7000,
        path,
        method: 'GET',
        headers: { Host: `${host}:7000` },
        timeout: 10000,
      },
      (res) => {
        let body = '';
        res.on('data', (c) => { body += c; });
        res.on('end', () => resolveP({ status: res.statusCode, body, headers: res.headers }));
      },
    );
    req.on('error', (e) => resolveP({ status: 0, body: String(e), headers: {} }));
    req.on('timeout', () => { req.destroy(); resolveP({ status: 0, body: 'timeout', headers: {} }); });
    req.end();
  });
}

function containersNamed(prefix) {
  const out = docker(['ps', '-a', '--format', '{{.Names}}']);
  if (!out) return [];
  return out.split('\n').map((s) => s.trim()).filter((n) => n === prefix || n.startsWith(`${prefix}-`) || n.startsWith(prefix));
}

function groupOf(name) {
  return docker(['inspect', '-f', '{{index .Config.Labels "com.docker.compose.project"}}', name]) ?? '';
}

function isRunning(name) {
  return (docker(['inspect', '-f', '{{.State.Status}}', name]) ?? '') === 'running';
}

// ── H1: il dev container e' webapp-<slug>, zero fossili ──
const devName = `webapp-${slug}`;
const devExists = isRunning(devName);
const fossils = ['prime-hosting-dev', `fe-${slug}`].filter((n) => docker(['inspect', '-f', '{{.Name}}', n]) !== null);
check('H1', devExists && fossils.length === 0,
  devExists
    ? fossils.length === 0
      ? `${devName} running, zero fossili`
      : `fossili presenti: ${fossils.join(', ')} — rimuoverli (docker rm -f ${fossils.join(' ')})`
    : `${devName} assente — dev-stack hosting dev ${slug}`);

// ── H5 (anticipata: la conta fratelli serve a leggere H1) — la legge dei
// 2 slot: al piu' 2 hosting dev concorrenti, mai di piu' (emendamento
// utente 2027-01-01: "solo 2 FE possono rimanere attive assieme, le altri
// aspettano"). Zero fossili di naming misurati in H1. ──
const devSiblings = containersNamed('webapp').filter((n) => n !== 'webapp' && groupOf(n) === 'prime-hosting-dev');
check('H5', devSiblings.length >= 1 && devSiblings.length <= 2,
  `webapp-* dev nel gruppo prime-hosting-dev: [${devSiblings.join(', ') || 'nessuno'}] — legge 2-slot: ${devSiblings.length <= 2 ? 'rispettata' : 'VIOLATA (>2 attivi!)'}`);

// ── H2: shell della lane via edge ──
const shell = await edgeGet('/', `${slug}.localhost`);
check('H2', shell.status === 200 && shell.body.includes('<'), `GET / → ${shell.status} (${shell.body.length}b)`);

// ── H3: openapi del gateway di lane via edge ──
const api = await edgeGet('/api/v1/openapi.json', `${slug}.localhost`);
check('H3', api.status === 200, `GET /api/v1/openapi.json → ${api.status} (${api.body.length}b)`);

// ── H4: voce gateway RFC7807 su /svc anonimo ──
const svc = await edgeGet('/svc/crm/api/v1/openapi.json', `${slug}.localhost`);
const svcVoice = svc.headers['content-type']?.includes('problem') || svc.body.includes('"type"') || svc.body.includes('urn:primebrick');
check('H4', svc.status === 401 && svcVoice, `GET /svc/crm/... → ${svc.status} voce=${svcVoice ? 'gateway RFC7807' : 'sconosciuta'}`);

// ── H6: zero porte pubblicate sui container hosting ──
const hostingContainers = [...devSiblings, ...(containersNamed('webapp').filter((n) => n === 'webapp'))];
let pubClean = true;
const pubDetail = [];
for (const c of hostingContainers) {
  const pb = docker(['inspect', '-f', '{{json .HostConfig.PortBindings}}', c]);
  if (pb && pb !== '{}' && pb !== 'null') { pubClean = false; pubDetail.push(`${c}:${pb.slice(0, 60)}`); }
}
check('H6', pubClean, pubClean ? 'nessuna porta host pubblicata — la sola porta e\' l\'edge' : `pubblicate: ${pubDetail.join(' ')}`);

// ── H7: il nome della lane RISOLVE sulla macchina ──
let laneResolves = false;
let laneResolveDetail = '';
try {
  const addr = await lookup(`${slug}.localhost`);
  laneResolves = addr.address === '127.0.0.1' || addr.address === '::1';
  laneResolveDetail = `${slug}.localhost → ${addr.address}`;
} catch (e) {
  laneResolveDetail = `getaddrinfo fallita: ${e.code ?? e}`;
}
check('H7', laneResolves, laneResolveDetail + (laneResolves ? '' : ' — cura: dev-stack hosting hosts'));

// ── H8: il comando hosts del machinery esiste ed e' idempotente-verde ──
// READONLY: la spec verifica e basta — l'elevazione e' atto umano singolo,
// mai innescata da una run automatizzata (misura 2027-01-01: elevazioni
// concorrenti spec+manuale hanno corrotto il file hosts della macchina).
let hostsRc = -1;
let hostsOut = '';
try {
  hostsOut = execFileSync('node', ['scripts/dev-stack.mjs', 'hosting', 'hosts'], {
    encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'], timeout: 30000, windowsHide: true,
    env: { ...process.env, HOSTING_HOSTS_READONLY: '1' },
  });
  hostsRc = 0;
} catch (e) {
  hostsRc = e.status ?? -1;
  hostsOut = String(e.stdout ?? '') + String(e.stderr ?? '');
}
check('H8', hostsRc === 0, `dev-stack hosting hosts → rc=${hostsRc} ${(hostsOut.trim().split('\n')[0] ?? '').slice(0, 100)}`);

// ── H9: il mondo UAT esiste — webapp running nel gruppo prime-hosting ──
const uatContainers = containersNamed('webapp').filter((n) => n === 'webapp' || groupOf(n) === 'prime-hosting');
const uatExact = uatContainers.filter((n) => n === 'webapp');
check('H9', uatExact.length === 1 && isRunning('webapp') && groupOf('webapp') === 'prime-hosting',
  uatExact.length === 0
    ? 'container webapp assente — dev-stack hosting uat'
    : `webapp gruppo=${groupOf('webapp')} stato=${docker(['inspect', '-f', '{{.State.Status}}', 'webapp'])}`);

// ── H10: la shell UAT e' la produzione — byte build, mai bootstrap dev ──
const uatShell = await edgeGet('/', 'uat.localhost');
const devBootstrap = uatShell.body.includes('/@vite/client') || uatShell.body.includes('/@fs/');
const hashedAssets = uatShell.body.includes('/assets/');
check('H10', uatShell.status === 200 && !devBootstrap && hashedAssets,
  `GET uat.localhost/ → ${uatShell.status} (${uatShell.body.length}b) dev-bootstrap=${devBootstrap ? 'PRESENTE — e\' la shell dev, non la produzione!' : 'assente'} asset-hashati=${hashedAssets}`);

// ── H11: l'API del mondo UAT via edge → gateway di flotta ──
const uatApi = await edgeGet('/api/v1/openapi.json', 'uat.localhost');
check('H11', uatApi.status === 200, `GET uat.localhost/api/v1/openapi.json → ${uatApi.status} (${uatApi.body.length}b)`);

// ── H12: uat.localhost RISOLVE sulla macchina ──
let uatResolves = false;
let uatResolveDetail = '';
try {
  const addr = await lookup('uat.localhost');
  uatResolves = addr.address === '127.0.0.1' || addr.address === '::1';
  uatResolveDetail = `uat.localhost → ${addr.address}`;
} catch (e) {
  uatResolveDetail = `getaddrinfo fallita: ${e.code ?? e}`;
}
check('H12', uatResolves, uatResolveDetail + (uatResolves ? '' : ' — cura: dev-stack hosting hosts'));

// ── H13: la registrazione edge della shell e' per-lane, mai catchall ──
// La label docker E' la registrazione traefik (provider docker): asserirla
// sul container e' asserire la costruzione che garantisce che due lane
// coesistenti non si fondano mai in un round-robin frankenstein. Strict sul
// container della lane misurata e su ogni container nuova-forma; i legacy
// catchall pre-wave sono transizione riportata — mai verdi per costruzione.
function labelsOf(name) {
  const raw = docker(['inspect', '-f', '{{json .Config.Labels}}', name]);
  try { return raw ? JSON.parse(raw) : {}; } catch { return {}; }
}
{
  const legacyTransitional = [];
  let perLaneOk = true;
  const perLaneDetail = [];
  for (const n of devSiblings) {
    const slugN = n.replace(/^webapp-/, '');
    const labels = labelsOf(n);
    const routerKey = `traefik.http.routers.hosting-dev-${slugN}.rule`;
    const prioKey = `traefik.http.routers.hosting-dev-${slugN}.priority`;
    const legacyRule = labels['traefik.http.routers.hosting-dev.rule'] ?? '';
    if (!labels[routerKey] && legacyRule.includes('HostRegexp')) {
      if (n === devName) {
        // la lane misurata non ha tolleranza: la sua shell DEVE essere
        // nuova-forma — altrimenti la macchina non implementa il contratto
        // sulla superficie che la spec sta misurando (mai verde vacuo).
        perLaneOk = false;
        perLaneDetail.push(`${n}: la shell della lane misurata e' legacy-catchall — ricreare: dev-stack hosting dev ${slugN}`);
      } else {
        legacyTransitional.push(n);
      }
      continue;
    }
    const ruleOk = (labels[routerKey] ?? '') === `Host(\`${slugN}.localhost\`)`;
    const prio = parseInt(labels[prioKey] ?? '0', 10);
    const prioOk = prio > 10;
    if (!(ruleOk && prioOk)) {
      perLaneOk = false;
      perLaneDetail.push(`${n}: rule=${labels[routerKey] ?? 'ASSENTE'} prio=${labels[prioKey] ?? 'ASSENTE'}`);
    }
  }
  check('H13', perLaneOk && devSiblings.length > 0,
    perLaneOk
      ? `router per-lane corretti su [${devSiblings.join(', ')}] prio>10` +
        (legacyTransitional.length ? ` — transizione legacy-catchall: [${legacyTransitional.join(', ')}] (muore alla loro prossima ricreazione)` : ' — zero legacy catchall')
      : `registrazione rotta: ${perLaneDetail.join(' | ')}`);
}

// ── H14/H15: la SLOT LAW end-to-end — riempimento, rifiuto, attesa, re-entry ──
// La misura crea container veri dal machinery (probe additive su lane reali
// inattive) e li smantella in coda ripristinando il pre-stato. MAI toccare
// container pre-esistenti: sono delle lane che lavorano. INTERLOCK pre-fix:
// il machinery senza slot-law uccideva i fratelli a ogni nascita — la fase
// di creazione partirebbe come omicidio certo dei container esistenti —
// la spec rinuncia e marca non-misurabile (RED onesto pre-fix).
const uatSrc = readFileSync(new URL('./dev-stack-uat.mjs', import.meta.url), 'utf8');
const slotLawPresent = uatSrc.includes('HOSTING_DEV_SLOTS');

function devStackHosting(hostingArgs, timeoutMs = 600000) {
  try {
    const out = execFileSync('node', ['scripts/dev-stack.mjs', 'hosting', ...hostingArgs], {
      encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'], timeout: timeoutMs, windowsHide: true,
    });
    return { rc: 0, out: String(out) };
  } catch (e) {
    return { rc: e.status ?? -1, out: String(e.stdout ?? '') + String(e.stderr ?? '') };
  }
}

function laneHasFe(lane) {
  return existsSync(`D:/git/primebrick/_lanes/${lane}/primebrick-fe-v3/vite.config.ts`);
}

if (!slotLawPresent) {
  check('H14', false, 'NON-MISURABILE pre-fix: il machinery non porta la slot-law — qualsiasi creazione probe ucciderebbe i container esistenti (nascita omicida misurata pre-fix). RED onesto.');
  check('H15', false, 'NON-MISURABILE pre-fix: hosting stop nudo rimuove TUTTI i webapp-* dev (omicidio cross-lane per costruzione pre-fix). RED onesto.');
} else {
  // — inventario iniziale: i container pre-esistenti non si toccano MAI —
  const preExisting = containersNamed('webapp').filter((n) => n !== 'webapp' && groupOf(n) === 'prime-hosting-dev');
  const preVolumes = new Set((docker(['volume', 'ls', '--format', '{{.Name}}']) ?? '').split('\n').map((s) => s.trim()).filter(Boolean));
  const lanes = readdirSync('D:/git/primebrick/_lanes', { withFileTypes: true })
    .filter((e) => e.isDirectory() && !e.name.startsWith('_') && e.name !== 'uat')
    .map((e) => e.name);
  const hostedSlugs = preExisting.map((n) => n.replace(/^webapp-/, ''));
  // la lane misurata e' controllata dall'operatore (precondizione spec),
  // mai creata dalla spec come probe — il riempimento usa solo lane terze.
  const freeLanes = lanes.filter((l) => l !== slug && !hostedSlugs.includes(l) && laneHasFe(l) && !docker(['inspect', '-f', '{{.Name}}', `webapp-${l}`]));
  const created = [];
  const cleanup = () => {
    for (const c of created) {
      devStackHosting(['stop', c], 120000);
      docker(['rm', '-f', `webapp-${c}`]);
    }
    const postVolumes = (docker(['volume', 'ls', '--format', '{{.Name}}']) ?? '').split('\n').map((s) => s.trim()).filter(Boolean);
    for (const v of postVolumes) {
      if (!preVolumes.has(v) && created.some((c) => v.endsWith(`-${c}`))) docker(['volume', 'rm', '-f', v]);
    }
  };

  let h14ok = true;
  const h14log = [];
  try {
    // — riempimento adattivo: probe fino a 2 slot occupati —
    const fillNeeded = Math.max(0, 2 - preExisting.length);
    for (let i = 0; i < fillNeeded; i++) {
      const probe = freeLanes.find((l) => !created.includes(l));
      if (!probe) { h14ok = false; h14log.push('nessuna lane libera con fe-checkout disponibile come probe'); break; }
      const r = devStackHosting(['dev', probe]);
      if (r.rc !== 0 || !docker(['inspect', '-f', '{{.Name}}', `webapp-${probe}`])) {
        h14ok = false;
        h14log.push(`probe ${probe}: creazione fallita rc=${r.rc} — ${r.out.trim().split('\n').pop()?.slice(0, 140)}`);
        break;
      }
      created.push(probe);
      h14log.push(`probe ${probe} creato (slot ${preExisting.length + created.length}/2)`);
    }

    if (h14ok) {
      // — la terza lane ASPETTA: rifiuto esplicito, zero disturbo —
      const victim = freeLanes.find((l) => !created.includes(l));
      if (!victim) {
        h14ok = false;
        h14log.push('nessuna lane libera residua per il ruolo di vittima del rifiuto');
      } else {
        const occupantsNow = containersNamed('webapp').filter((n) => n !== 'webapp' && groupOf(n) === 'prime-hosting-dev');
        const r = devStackHosting(['dev', victim], 120000);
        const namesOccupants = occupantsNow.every((n) => r.out.includes(n));
        const afterRefusal = containersNamed('webapp').filter((n) => n !== 'webapp' && groupOf(n) === 'prime-hosting-dev');
        const victimAbsent = !docker(['inspect', '-f', '{{.Name}}', `webapp-${victim}`]);
        const zeroDisturbo = occupantsNow.every((n) => afterRefusal.includes(n)) && afterRefusal.length === occupantsNow.length;
        if (!(r.rc !== 0 && namesOccupants && victimAbsent && zeroDisturbo)) {
          h14ok = false;
          h14log.push(`rifiuto rotto: rc=${r.rc} nomina-occupanti=${namesOccupants} vittima-assente=${victimAbsent} zero-disturbo=${zeroDisturbo} — ${r.out.trim().split('\n').slice(0, 2).join(' / ').slice(0, 160)}`);
        } else {
          h14log.push(`vittima ${victim} rifiutata rc=${r.rc} nominando [${occupantsNow.join(', ')}], zero disturbo`);

          // — liberato uno slot, chi aspettava ENTRA; lo stop e' scopato —
          if (created.length > 0) {
            const freedProbe = created[0];
            const siblingBefore = created[1] ?? preExisting[0] ?? null;
            const rs = devStackHosting(['stop', freedProbe], 120000);
            const probeGone = !docker(['inspect', '-f', '{{.Name}}', `webapp-${freedProbe}`]);
            const siblingIntact = siblingBefore ? !!docker(['inspect', '-f', '{{.Name}}', siblingBefore]) : true;
            if (!(rs.rc === 0 && probeGone && siblingIntact)) {
              h14ok = false;
              h14log.push(`stop scopato rotto: rc=${rs.rc} probe-rimosso=${probeGone} fratello-intatto=${siblingIntact}`);
            } else {
              created.shift();
              h14log.push(`stop ${freedProbe} scopato: fratello ${siblingBefore ?? '(nessuno)'} intatto`);
              const r2 = devStackHosting(['dev', victim]);
              const victimBorn = !!docker(['inspect', '-f', '{{.Name}}', `webapp-${victim}`]);
              if (!(r2.rc === 0 && victimBorn)) {
                h14ok = false;
                h14log.push(`re-entry rotta: rc=${r2.rc} vittima-nata=${victimBorn} — ${r2.out.trim().split('\n').pop()?.slice(0, 140)}`);
              } else {
                created.push(victim);
                h14log.push(`${victim} entra dopo la liberazione — chi aspettava e' servito`);
              }
            }
          } else {
            h14log.push('nota: zero probe creati dalla spec (slot pre-riempiti da lane reali) — stop-scoping/re-entry non esercitabili senza toccare container altrui, rifiuto comunque misurato');
          }
        }
      }
    }
  } finally {
    cleanup();
  }
  check('H14', h14ok, h14log.join(' — ').slice(0, 400));

  // — H15: bare stop rifiuta e insegna, zero container rimossi —
  const beforeBare = containersNamed('webapp').filter((n) => n !== 'webapp' && groupOf(n) === 'prime-hosting-dev');
  const rb = devStackHosting(['stop'], 30000);
  const afterBare = containersNamed('webapp').filter((n) => n !== 'webapp' && groupOf(n) === 'prime-hosting-dev');
  const nothingKilled = beforeBare.every((n) => afterBare.includes(n));
  check('H15', rb.rc !== 0 && nothingKilled,
    `hosting stop nudo → rc=${rb.rc} zero-rimozioni=${nothingKilled} — ${rb.out.trim().split('\n')[0]?.slice(0, 120)}`);
}

console.log(`\nspec-hosting: ${results.length - failures}/${results.length} ${failures === 0 ? 'PASS' : 'FAIL'} — lane '${slug}'`);
process.exit(failures === 0 ? 0 : 1);
