#!/usr/bin/env node
/**
 * dev-stack-uat.mjs — UAT pipeline + lane instance machinery (dev-stack v1.1,
 * arch-devstack-uat-naming.md DESIGN v1.1, ratified as amended 2026-12-27).
 *
 * Doctrine carried by construction:
 *  - UAT = production shape: zero host mounts, pinned dependencies vendored
 *    into the image via the canonical `pnpm deploy` artifact path (the SAME
 *    mechanism CI uses), persistent detached containers, bare brick names
 *    in group prime-bricks. The bare name is the machine's privilege — one
 *    instance per brick, like production.
 *  - Only lancelot publishes a host port (3001) — the edge contract with the
 *    browser. Internal bricks publish nothing: intra-fabric addressing by
 *    bare container name over primebrick-infra-net, advertised in the
 *    registry as http://<brick>:<port> (fabric truth, arch-dynamic-port-fabric).
 *  - Lane dev instances live in prime-bricks-dev, named <brick>-<slug>,
 *    mounting ONLY the lane root. The service code stays the BARE brick
 *    name for everyone — multi-instance registry rows are the production
 *    shape (user ratification 2026-12-27); the slug lives in the container
 *    name only, which is also the instance's network address.
 *
 * The module is lane-location-aware: invoked from a lane worktree it still
 * operates the MACHINE constellation for UAT (UAT is machine business,
 * wherever the invoker sits).
 */

import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const SCRIPT_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

/** Machine constellation root — lane-aware: <machine>/_lanes/<lane> strips back. */
export function machineRoot() {
  const parts = SCRIPT_ROOT.replace(/\\/g, '/').split('/');
  const li = parts.lastIndexOf('_lanes');
  if (li !== -1 && li === parts.length - 2) return parts.slice(0, li).join('/');
  return SCRIPT_ROOT;
}

/** The artifact-input constellation — the repos whose code enters brick images. */
const UAT_REPOS = [
  'primebrick-us-v3',
  'primebrick-v3-sdk',
  'primebrick-dal-v3',
  'primebrick-v3-core',
  'primebrick-decimal',
];

// Il workspace repo e' parte della costellazione di build di fatto: il manifest
// decide la membership dei brick (kay ci e' morto sopra, 2026-12-27), il lockfile
// decide la risoluzione. MA non entra nella chiave per commit — i piani ci fluiscono
// di continuo e invaliderebbero tutto a ogni merge: entra per CONTENUTO dei due
// file che contano (misura della verita' di dipendenza, non della cronologia).
const WORKSPACE_REPO = 'primebrick-workspace';
const WORKSPACE_KEY_FILES = ['pnpm-workspace.yaml', 'pnpm-lock.yaml'];

/**
 * UAT fleet truth — canonical internal ports (the brick's own listen port,
 * container-internal only now). lancelot is the only edge: publishes 3001.
 */
export const BRICKS = [
  { name: 'lancelot', port: 3001, edge: true },
  { name: 'herald', port: 3008 },
  { name: 'nimue', port: 3004 },
  { name: 'kay', port: 3005 },
  { name: 'chancellor', port: 3006 },
  { name: 'crm', port: 3007 },
  { name: 'avalon', port: 3009 },
  { name: 'blaise', port: 3010 },
  { name: 'bedivere', port: 3011 },
  { name: 'galahad', port: 3100 },
  // Polyglot lane-only citizens: ONE logical brick (pure service code, one
  // canonical internal port), N interchangeable language implementations in
  // `impls` — the lane directory decides which one boots. laneOnly: the UAT
  // pipeline is pnpm-deploy production-shape = typescript-only today; these
  // entries are excluded from it by construction. Port truth: measured live
  // in boilerplate.config_entries (http_port=3020 — the shared config row of
  // the service code, identical for every implementation; container-network
  // isolation makes the same internal port collision-free across instances).
  {
    name: 'boilerplate', port: 3020, laneOnly: true,
    impls: [
      // rust implementation — rs-lane contribution (RS-W47). The python
      // implementation line is py-lane territory: it lands with their wave
      // (same shape — lang 'python', dir 'py-boilerplate').
      { lang: 'cargo', dir: 'rs-boilerplate', image: 'primebrick-rs-boilerplate:dev' },
    ],
  },
];

const NETWORK = 'primebrick-infra-net';
const GROUP_UAT = 'prime-bricks';
const GROUP_DEV = 'prime-bricks-dev';
const DB_URL = 'postgres://primebrick:primebrick_dev@primebrick-postgres-18:5432/primebrick';

function docker(args, { allowFail = false } = {}) {
  try {
    return execFileSync('docker', args, { encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'], timeout: 30000, windowsHide: true }).trim();
  } catch (e) {
    if (allowFail) return null;
    throw e;
  }
}

function git(repoPath, args) {
  return execFileSync('git', ['-C', repoPath, ...args], { encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'], timeout: 30000, windowsHide: true }).trim();
}

// ─── guidance ───────────────────────────────────────────────────────────────

export function printGuidance() {
  console.log(`dev-stack — il comando nudo non fa niente. Cosa puoi fare:

  dev-stack start --uat [brick...]   la pipeline UAT completa: verifica i checkout
                                     macchina (develop + puliti, rifiuto con rimedio
                                     esatto), li allinea a develop, ricostruisce le
                                     immagini production-shape dei brick il cui codice
                                     e' cambiato, avvia/aggiorna i container.

      Vuoi aggiornare la UAT? Riavviala tutte le volte che vuoi: il codice si
      auto-allinea al fetch di develop, le patch si applicano al boot dei brick.

  dev-stack lane <brick> <slug>      istanza di sviluppo: <brick>-<slug> nel gruppo
                                     prime-bricks-dev, monta solo la root della lane
                                     _lanes/<slug>, sorgente vivo con hot reload.

  dev-stack status                   la flotta come sta: UAT, lane, gruppi.
  dev-stack stop [--uat|<nome...>]   ferma container (UAT o singoli).
  dev-stack logs <nome> [--follow]   log di un container.
  dev-stack doctor                   sola lettura: cosa e' conforme e cosa no.

Cosa NON puoi fare: avviare brick di sviluppo dai checkout macchina — i checkout
macchina sono la fotocopia di develop e servono solo alla UAT. Lo sviluppo vive
nelle lane.`);
}

// ─── preflight ──────────────────────────────────────────────────────────────

function preflight(root) {
  const violations = [];
  for (const repo of [...UAT_REPOS, WORKSPACE_REPO]) {
    const repoPath = join(root, repo);
    if (!existsSync(join(repoPath, '.git'))) {
      violations.push({ repo, problem: 'checkout assente', remedy: `clone mancante in ${repoPath}` });
      continue;
    }
    let branch = '';
    try { branch = git(repoPath, ['rev-parse', '--abbrev-ref', 'HEAD']); } catch {
      violations.push({ repo, problem: 'git illeggibile', remedy: 'verifica il checkout a mano' });
      continue;
    }
    // Il workspace repo vive detached per costruzione: il branch develop e'
    // occupato dal worktree di servizio ws-share-wt (infrastruttura di merge
    // delle lane). La fotocopia detached e' valida — l'allineamento ff-only
    // misura la verita' del contenuto, non l'attaccatura della testa.
    if (branch !== 'develop' && !(repo === WORKSPACE_REPO && branch === 'HEAD')) {
      violations.push({
        repo, problem: `branch '${branch}' invece di develop`,
        remedy: `una lane lo occupa — falla chiudere/migrare al proprio worktree; poi: git -C ${repo} checkout develop`,
      });
      continue;
    }
    const dirt = measureRealDirt(repoPath);
    if (dirt.phantom.length > 0) {
      // Sporcizia fantasma: i container legacy machine-mounted (es. primebrick-avalon-dev)
      // toccano i file attraverso il mount — stat/mtime jitter, contenuto byte-identico
      // (misurato: git diff vuoto). Guarigione sicura per costruzione: il checkout
      // pathspec-limited tocca SOLO file il cui contenuto e' gia' identico all'indice.
      healPhantom(repoPath, dirt.phantom);
    }
    if (dirt.real.length > 0 || dirt.untracked.length > 0) {
      const all = [...dirt.real, ...dirt.untracked];
      const files = all.slice(0, 5).join(', ');
      violations.push({
        repo, problem: `checkout sporco (${all.length} file con contenuto diverso: ${files})`,
        remedy: 'ispeziona: lavoro di una lane mai committato (non distruggerlo — la lane lo chiude) oppure sporcizia docs-rigenerati da ripristinare',
      });
    }
  }
  return violations;
}

// La sporcizia VERA e' contenuto diverso (git diff), mai stat jitter (git status).
// I container legacy con la root macchina montata rw toccano i file rigenerandoli
// identici: porcelain li accusa ma diff tace. Separare le due classi e' la differenza
// tra un guardiano utile e uno che grida al lupo ogni dieci minuti.
function measureRealDirt(repoPath) {
  const porcelain = git(repoPath, ['status', '--porcelain']);
  if (!porcelain) return { real: [], untracked: [], phantom: [] };
  const lines = porcelain.split('\n').filter(Boolean);
  const untracked = lines.filter((l) => l.startsWith('??')).map((l) => l.slice(3).trim());
  const changed = new Set([
    ...git(repoPath, ['diff', '--name-only']).split('\n').filter(Boolean),
    ...git(repoPath, ['diff', '--cached', '--name-only']).split('\n').filter(Boolean),
  ]);
  const tracked = lines.filter((l) => !l.startsWith('??')).map((l) => l.slice(3).trim());
  const real = [];
  const phantom = [];
  for (const path of tracked) {
    (changed.has(path) ? real : phantom).push(path);
  }
  return { real, untracked, phantom };
}

function healPhantom(repoPath, phantom) {
  for (const path of phantom) {
    try { git(repoPath, ['checkout', '--', path]); } catch { /* lo stat jitter si ripresenta — non e' mai un errore bloccante */ }
  }
}

// ─── align ──────────────────────────────────────────────────────────────────

function align(root) {
  const report = [];
  for (const repo of [...UAT_REPOS, WORKSPACE_REPO]) {
    const repoPath = join(root, repo);
    const before = git(repoPath, ['rev-parse', 'HEAD']);
    git(repoPath, ['fetch', 'origin', 'develop']);
    try {
      git(repoPath, ['merge', '--ff-only', 'origin/develop']);
    } catch {
      throw new Error(`${repo}: develop locale diverso da origin — merge ff-only impossibile. Intervento manuale richiesto, la UAT non parte.`);
    }
    const after = git(repoPath, ['rev-parse', 'HEAD']);
    report.push({ repo, moved: before !== after, from: before.slice(0, 8), to: after.slice(0, 8) });
  }
  return report;
}

// ─── build ──────────────────────────────────────────────────────────────────

function constellationKey(root) {
  const shas = UAT_REPOS.map((r) => git(join(root, r), ['rev-parse', 'HEAD'])).join('+');
  const wsContent = WORKSPACE_KEY_FILES.map((f) => {
    try { return readFileSync(join(root, WORKSPACE_REPO, f), 'utf8'); } catch { return 'missing'; }
  }).join('');
  return createHash('sha256').update(shas).update(wsContent).digest('hex').slice(0, 12);
}

function imageTag(brick, key) {
  return `primebrick-${brick}:uat-${key}`;
}

const LIB_CHAIN = ['primebrick-decimal', 'primebrick-v3-core', 'primebrick-dal-v3', 'primebrick-v3-sdk'];

function brickNeedsBuild(brick, key) {
  return docker(['image', 'inspect', imageTag(brick, key)], { allowFail: true }) === null;
}

// Cache per-commit del chain-build: lo stamp vive fuori dai repo (temp/ alla root),
// si scrive SOLO a build riuscito e vale solo se il dist esiste fisicamente. Un build
// fallito a meta' non lascia stamp — la corsa successiva ritenta, come deve essere.
function chainStampPath(root, repo) {
  return join(root, 'temp', `uat-chain-${repo}.sha`);
}

function chainCurrent(root, repo) {
  const stamp = chainStampPath(root, repo);
  if (!existsSync(stamp)) return false;
  if (!existsSync(join(root, repo, 'dist', 'index.js'))) return false;
  const sha = git(join(root, repo), ['rev-parse', 'HEAD']);
  return readFileSync(stamp, 'utf8').trim() === sha;
}

function ensureLibraryChain(root, log) {
  const vroot = virtiofsRoot(root);
  for (const repo of LIB_CHAIN) {
    if (chainCurrent(root, repo)) {
      log(`  chain ${repo.padEnd(22)} dist gia' allineato al commit — build saltato`);
      continue;
    }
    log(`  chain ${repo.padEnd(22)} build libreria…`);
    const r = spawnSync('docker', [
      'run', '--rm',
      '--network', 'primebrick-infra-net',
      '-v', `${root}:${vroot}:rw`,
      '-w', `${vroot}/${repo}`,
      '-e', `npm_config_store_dir=${vroot}/.pnpm-store`,
      'primebrick-buildbox:dev',
      'pnpm', 'run', 'build',
    ], { stdio: 'inherit', windowsHide: true });
    if (r.status !== 0) {
      throw new Error(`chain ${repo}: build libreria fallito (rc ${r.status}) — develop non compila i suoi mattoni base, la UAT non puo' partire. E' esattamente il problema che questa pipeline esiste per impedire: develop va riparato prima.`);
    }
    const sha = git(join(root, repo), ['rev-parse', 'HEAD']);
    writeFileSync(chainStampPath(root, repo), sha);
  }
}

async function buildBrick(root, brick, key, log) {
  const tag = imageTag(brick, key);
  if (!brickNeedsBuild(brick, key)) {
    log(`  ${brick.padEnd(12)} immagine ${tag} gia' presente — ricostruzione saltata`);
    return { brick, tag, built: false };
  }
  log(`  ${brick.padEnd(12)} build artefatto pnpm deploy…`);
  // Il deploy scrive centinaia di pacchetti con rename tmp→finale per ciascuno:
  // attraverso virtiofs quella danza perde contro il locking Windows (EACCES
  // misurato su exceljs, cs-lane Parte tmpfs come precedente ratificato).
  // L'artefatto nasce in tmpfs — filesystem nativo del container, zero gare.
  const vroot = virtiofsRoot(root);
  const hostOut = join(root, 'temp', 'deploy-out', brick);
  spawnSync('node', ['-e', `require('node:fs').rmSync(${JSON.stringify(hostOut)}, { recursive: true, force: true })`], { windowsHide: true });
  spawnSync('node', ['-e', `require('node:fs').rmSync(${JSON.stringify(join(root, 'temp', 'deploy-out', brick + '.tar'))}, { force: true })`], { windowsHide: true });
  // Il contesto docker NON puo' essere camminato dal client Windows: l'albero
  // pnpm e' symlink-denso e fsutil su NTFS lo rifiuta ("invalid file request"
  // misurato su @types/node 2026-12-27 — i symlink sono sani, e' la lettura
  // Windows il problema). La forma CI-fidele: il tar del contesto nasce nel
  // container Linux (semantica symlink nativa, identica al runner CI) e fluisce
  // in STREAMING sulla stdout del container direttamente nello stdin di
  // docker build — il byte-stream attraversa l'API docker, mai virtiofs.
  // Misura del perche': un tar di 948MB scritto su file attraverso il bind
  // mount virtiofs e' emerso corrotto ("invalid tar header", nimue 2026-12-28)
  // mentre i tar piccoli passavano — la scrittura grossa via virtiofs non e'
  // affidabile, lo streaming si. Igiene stdout: TUTTO il rumore del deploy
  // va su stderr (1>&2) perche' un solo byte estraneo sulla stdout corrompe
  // il flusso tar; tar stesso scrive solo il contenuto, errori su stderr.
  const dep = spawn('docker', [
    'run', '--rm',
    '--network', 'primebrick-infra-net',
    '-v', `${root}:${vroot}:rw`,
    '--tmpfs', `${vroot}/temp/deploy-out:rw,exec,size=2g`,
    '-w', `${vroot}/primebrick-us-v3`,
    '-e', `npm_config_store_dir=${vroot}/.pnpm-store`,
    '-e', 'DATABASE_URL=postgres://primebrick:primebrick_dev@primebrick-postgres-18:5432/primebrick',
    'primebrick-buildbox:dev',
    'sh', '-c', `node scripts/deploy-service.mjs ${brick} 1>&2 && cp ${brick}/Dockerfile ${vroot}/temp/deploy-out/${brick}/Dockerfile && tar -C ${vroot}/temp/deploy-out/${brick} -cf - .`,
  ], { stdio: ['ignore', 'pipe', 'inherit'], windowsHide: true });
  log(`  ${brick.padEnd(12)} docker build ${tag}…`);
  const b = spawn('docker', ['build', '--target', 'runtime', '-t', tag, '-'], {
    stdio: ['pipe', 'inherit', 'inherit'], windowsHide: true,
  });
  dep.stdout.pipe(b.stdin);
  // Se il build muore prima del tempo lo stdin si chiude e il produttore
  // resterebbe bloccato in scrittura: lo uccidiamo noi — l'errore e' gia' contato.
  b.on('close', () => { if (dep.exitCode === null) dep.kill(); });
  const [depRc, buildRc] = await Promise.all([
    new Promise((res) => dep.on('close', res)),
    new Promise((res) => b.on('close', res)),
  ]);
  if (depRc !== 0) throw new Error(`${brick}: deploy-service.mjs fallito (rc ${depRc}) — output sopra`);
  if (buildRc !== 0) throw new Error(`${brick}: docker build fallito (rc ${buildRc})`);
  return { brick, tag, built: true };
}

// ─── reconcile ──────────────────────────────────────────────────────────────

function containerShape(name) {
  const raw = docker(['inspect', name], { allowFail: true });
  if (!raw) return null;
  try { return JSON.parse(raw)[0]; } catch { return null; }
}

function shapeConforming(ins, brick, tag) {
  if (!ins) return false;
  const img = ins.Config?.Image;
  if (img !== tag) return false;
  const group = ins.Config?.Labels?.['com.docker.compose.project'];
  if (group !== GROUP_UAT) return false;
  const binds = (ins.Mounts ?? []).filter((m) => m.Type === 'bind');
  if (binds.length) return false;
  const policy = ins.HostConfig?.RestartPolicy?.Name;
  if (policy !== 'unless-stopped' && policy !== 'always') return false;
  const ports = ins.HostConfig?.PortBindings ?? {};
  const published = Object.keys(ports).filter((k) => Array.isArray(ports[k]) && ports[k].length);
  if (brick.edge) {
    return published.some((k) => ports[k].some((p) => p.HostPort === '3001'));
  }
  return published.length === 0;
}

function reconcileBrick(brick, tag, log) {
  const name = brick.name;
  const existing = containerShape(name);
  if (existing && shapeConforming(existing, brick, tag)) {
    if (existing.State?.Running) {
      log(`  ${name.padEnd(12)} conforme e in esecuzione — niente da fare`);
      return;
    }
    docker(['start', name]);
    log(`  ${name.padEnd(12)} conforme, era fermo — avviato`);
    return;
  }
  if (existing) {
    log(`  ${name.padEnd(12)} esistente non conforme (immagine/forma vecchia) — ricreo`);
    docker(['rm', '-f', name], { allowFail: true });
  }
  const args = [
    'run', '-d', '--name', name,
    '--restart', 'unless-stopped',
    '--label', `com.docker.compose.project=${GROUP_UAT}`,
    '--network', NETWORK,
    '-e', `DATABASE_URL=${DB_URL}`,
    '-e', 'PRIMEBRICK_MIGRATION_TRUST=dev',
    '-e', `PRIMEBRICK_ADVERTISE_URL=http://${name}:${brick.port}`,
    '-e', 'FORCE_COLOR=1',
  ];
  if (brick.edge) {
    // La 3001 e' contratto di bordo UAT: se qualcun altro la pubblica il run
    // fallisce con un errore docker opaco E lascia uno zombie in Created.
    // Diagnosi prima, con nome del responsabile — la migrazione e' convivenza.
    const occupants = docker(['ps', '--filter', 'publish=3001', '--format', '{{.Names}}'], { allowFail: true })
      .split('\n').map((x) => x.trim()).filter((x) => x && x !== name);
    if (occupants.length) {
      throw new Error(
        `porta 3001 gia' pubblicata da: ${occupants.join(', ')} — il contratto di bordo e' della UAT. ` +
        `Se e' un container dev/legacy la migrazione lo deve spegnere o rimodernare ` +
        `(le lane non pubblicano porte host: i test passano dal gateway col pin di istanza).`,
      );
    }
    args.push('-p', '3001:3001');
  }
  args.push(tag);
  try {
    docker(args);
  } catch (err) {
    // docker run che fallisce dopo la creazione lascia il container in Created:
    // a questo punto qualunque container con questo nome e' il nostro zombie.
    if (containerShape(name)) docker(['rm', '-f', name], { allowFail: true });
    throw err;
  }
  log(`  ${name.padEnd(12)} creato — ${tag}`);
}

// ─── uat pipeline ───────────────────────────────────────────────────────────

export async function cmdUatStart(brickNames) {
  const root = machineRoot();
  const log = (s) => console.log(s);
  const targets = brickNames.length ? brickNames : BRICKS.filter((b) => !b.laneOnly).map((b) => b.name);
  const unknown = targets.filter((t) => !BRICKS.some((b) => b.name === t));
  if (unknown.length) {
    console.error(`brick sconosciuti: ${unknown.join(', ')} — noti: ${BRICKS.map((b) => b.name).join(', ')}`);
    process.exit(1);
  }
  const laneOnlyNamed = targets.filter((t) => BRICKS.find((b) => b.name === t)?.laneOnly);
  if (laneOnlyNamed.length) {
    console.error(`RIFIUTO — lane-only, la pipeline UAT production-shape e' typescript-only oggi: ${laneOnlyNamed.join(', ')}`);
    console.error('Per lo sviluppo: dev-stack lane <brick> <slug>');
    process.exit(2);
  }

  console.log('== UAT pipeline — fase 1/4: preflight checkout macchina ==');
  const violations = preflight(root);
  if (violations.length) {
    console.error('\nRIFIUTO — i checkout macchina non sono la fotocopia pulita di develop:');
    for (const v of violations) console.error(`  ${v.repo}: ${v.problem}\n    rimedio: ${v.remedy}`);
    console.error('\nNiente e\' stato toccato. Sistema i checkout e rilancia.');
    process.exit(2);
  }
  console.log('  tutti i checkout sono su develop e puliti');

  console.log('== fase 2/4: allineamento a origin/develop ==');
  const aligned = align(root);
  for (const a of aligned) {
    console.log(`  ${a.repo.padEnd(22)} ${a.moved ? `${a.from} → ${a.to}` : 'immutato'}`);
  }

  const key = constellationKey(root);
  console.log(`== fase 3/4: build immagini production-shape (chiave costellazione ${key}) ==`);
  try {
    const missing = targets.filter((name) => brickNeedsBuild(name, key));
    if (missing.length > 0) {
      console.log('  catena librerie condivise (decimal → core → dal → sdk) — il brick compila contro il dist, non contro il sorgente:');
      ensureLibraryChain(root, log);
    }
    const tags = new Map();
    const failures = [];
    // Un brick che fallisce non deve bloccare la flotta: la frattura va riparata,
    // ma gli altri brick nel frattempo nascono — la spec misura chi manca e il
    // rilancio successivo riprova solo quelli (la cache salta i gia' costruiti).
    for (const name of targets) {
      try {
        const r = await buildBrick(root, name, key, log);
        tags.set(name, r.tag);
      } catch (err) {
        failures.push(name);
        console.error(`  ✕ ${name}: ${String(err.message || err).split('\n')[0]} — continuo con gli altri brick`);
      }
    }

    console.log('== fase 4/4: riconciliazione container UAT ==');
    for (const name of targets) {
      if (!tags.has(name)) continue;
      const brick = BRICKS.find((b) => b.name === name);
      reconcileBrick(brick, tags.get(name), log);
    }
    if (failures.length) {
      console.error(`\n${failures.length} brick falliti in questa corsa: ${failures.join(', ')} — la frattura va riparata, poi rilancia`);
      process.exitCode = 1;
    }
  } finally {
    restoreBuildNoise(root, log);
  }
  console.log('\nUAT allineata. Verifica end-user: docker ps, gruppo prime-bricks — browser su http://localhost:3001');
}

// Il build del brick rigenera i docs dentro l'albero macchina montato rw — effetto
// collaterale ereditato dal machinery pre-esistente, mai lavoro di lane. La pipeline
// ripulisce cio' che lei stessa ha sporcato: il preflight garantisce che alla partenza
// i checkout erano puliti, quindi ogni modifica tracked apparsa durante la corsa e'
// per costruzione rumore del build stesso. Mai `git clean`: dist/ e' gitignored e deve
// sopravvivere — e' il motivo per cui la catena librerie esiste.
function restoreBuildNoise(root, log) {
  for (const repo of UAT_REPOS) {
    const repoPath = join(root, repo);
    const dirty = git(repoPath, ['status', '--porcelain']);
    if (!dirty) continue;
    git(repoPath, ['checkout', '--', '.']);
    const stillDirty = git(repoPath, ['status', '--porcelain']);
    const tracked = stillDirty.split('\n').filter((l) => l && !l.startsWith('??')).length;
    if (tracked > 0) log(`  ATTENZIONE ${repo}: ${tracked} file tracked ancora sporchi dopo il ripristino — indagare`);
    else log(`  ${repo.padEnd(22)} rumore di build ripristinato — checkout pulito`);
  }
}

// ─── uat stop ───────────────────────────────────────────────────────────────

export async function cmdUatStop(brickNames) {
  const targets = brickNames.length ? brickNames : BRICKS.filter((b) => !b.laneOnly).map((b) => b.name);
  for (const name of targets) {
    const ins = containerShape(name);
    if (!ins) { console.log(`  ${name.padEnd(12)} assente — niente da fermare`); continue; }
    if (!ins.State?.Running) { console.log(`  ${name.padEnd(12)} gia' fermo — resta persistente`); continue; }
    docker(['stop', name]);
    console.log(`  ${name.padEnd(12)} fermato — il container resta (persistente, riparte in ~1s)`);
  }
}

// ─── lane instances ─────────────────────────────────────────────────────────

function virtiofsRoot(hostPath) {
  if (process.platform !== 'win32') return hostPath;
  const posix = hostPath.replace(/\\/g, '/');
  return '/mnt/host/' + posix.replace(/^([A-Za-z]):/, (m, d) => d.toLowerCase() + '/').replace(/\//, '');
}

// ── language boot templates — the per-language bootstrap truth, extracted
// byte-faithful from the measured legacy entries (dev-stack.mjs SERVICES:
// python W-CONV / rust P1-proven / TS universal). The template yields ONLY the
// language-specific parts; the shared doctrine (network, group, standard env,
// lane-root-only bind, zero host ports) is assembled by cmdLane uniformly.
// Territory: cargo = rs-lane (RS-W47), python = py-lane (lands with their
// wave — same shape), typescript = the original v1.1 form.
const LANE_TEMPLATES = {
  typescript: {
    build(ctx) {
      const watchRoots = `src,db-meta,${ctx.vroot}/primebrick-v3-sdk/src,${ctx.vroot}/primebrick-dal-v3/src,${ctx.vroot}/primebrick-v3-core/src,${ctx.vroot}/primebrick-decimal/src`;
      return {
        image: `primebrick-${ctx.brick.name}:dev`,
        cmd: `bun ${ctx.usv3}/scripts/dev-watch.mjs --cwd ${ctx.usv3}/${ctx.dir} --watch ${watchRoots} -- bun --conditions=development src/index.ts`,
        mounts: [],
        env: {},
        requires: [],
      };
    },
  },
  cargo: {
    // The compiled-language dev loop (legacy P1-proven entry): the target dir
    // is overlaid as a PER-INSTANCE named volume — cargo small-file IO over a
    // virtiofs bind dominates the loop (measured), and cargo's target-dir lock
    // would serialize parallel replicas on a shared one. Registry/git caches
    // are content-addressed: shared lane-wide by construction. NODE_ENV=
    // production is mandatory, not a posture choice: the brick binds 0.0.0.0
    // only under it (sdk-rs http_server.rs) — loopback inside a container is
    // unreachable from the fabric by construction.
    build(ctx) {
      return {
        // the image is the impl's explicit declaration, never a convention —
        // brick.name would collide across implementations of one logical
        // brick (measured 2026-12-28: primebrick-boilerplate:dev is the TS
        // image — selecting it boots the wrong toolchain in silence).
        image: ctx.impl?.image ?? `primebrick-${ctx.dir}:dev`,
        cmd: 'bash scripts/dev-watch.sh',
        mounts: [
          [`${ctx.container}-target`, `${ctx.usv3}/${ctx.dir}/target`],
          ['primebrick-rs-cargo-registry', '/usr/local/cargo/registry'],
          ['primebrick-rs-cargo-git', '/usr/local/cargo/git'],
        ],
        env: { NODE_ENV: 'production' },
        requires: ['primebrick-v3-sdk-rs', 'primebrick-v3-dal-rs', 'primebrick-v3-core-rs'],
      };
    },
  },
};

export async function cmdLane(brickName, slug, flags = new Set()) {
  if (!brickName || !slug) {
    console.error('uso: dev-stack lane <brick> <slug> [--impl=<lang>] — es. dev-stack lane herald drivex');
    process.exit(1);
  }
  const brick = BRICKS.find((b) => b.name === brickName);
  if (!brick) {
    console.error(`brick sconosciuto '${brickName}' — noti: ${BRICKS.map((b) => b.name).join(', ')}`);
    process.exit(1);
  }
  const root = machineRoot();
  const laneRoot = join(root, '_lanes', slug).replace(/\\/g, '/');
  const vroot = virtiofsRoot(laneRoot);
  const usv3 = `${vroot}/primebrick-us-v3`;
  const container = `${brickName}-${slug}`;

  // ── implementation resolution — ONE logical brick, N language
  // implementations (the polyglot truth): the lane directory decides which
  // one boots. Impl-less entries are the original typescript bricks.
  let lang = 'typescript';
  let dir = brickName;
  let impl = null;
  if (brick.impls) {
    const present = brick.impls.filter((i) => existsSync(join(laneRoot, 'primebrick-us-v3', i.dir)));
    const want = [...flags].find((f) => f.startsWith('--impl='))?.split('=')[1];
    let chosen = null;
    if (want) {
      chosen = present.find((i) => i.lang === want) ?? null;
      if (!chosen) {
        console.error(`RIFIUTO — implementazione '${want}' assente nella lane ${slug} (presenti: ${present.map((i) => `${i.lang}@${i.dir}`).join(', ') || 'nessuna'}).`);
        process.exit(2);
      }
    } else if (present.length === 1) {
      chosen = present[0];
    } else if (present.length === 0) {
      console.error(`RIFIUTO — la lane ${slug} non contiene nessuna implementazione di '${brickName}' in ${laneRoot}/primebrick-us-v3.`);
      console.error(`implementazioni censite: ${brick.impls.map((i) => `${i.lang} → ${i.dir}`).join(' | ')} — clona il repo mancante dentro la lane e rilancia.`);
      process.exit(2);
    } else {
      console.error(`RIFIUTO — piu' implementazioni di '${brickName}' presenti nella lane: ${present.map((i) => `${i.lang}@${i.dir}`).join(', ')}.`);
      console.error('scegli: dev-stack lane ' + brickName + ' ' + slug + ' --impl=<lang>');
      process.exit(2);
    }
    lang = chosen.lang;
    dir = chosen.dir;
    impl = chosen;
  }
  const template = LANE_TEMPLATES[lang];
  if (!template) {
    console.error(`RIFIUTO — il bootstrap '${lang}' non e' ancora implementato nel dev-stack: il territorio e' della lane proprietaria del linguaggio (contributo in corso — vedi coordinamento in arch-devstack-uat-naming).`);
    process.exit(2);
  }
  if (!existsSync(join(laneRoot, 'primebrick-us-v3', dir))) {
    console.error(`RIFIUTO — la lane ${slug} non contiene primebrick-us-v3/${dir} in ${laneRoot}.`);
    console.error('La costellazione della lane deve essere completa: clona i repo mancanti dentro la lane e rilancia.');
    process.exit(2);
  }

  const ctx = { brick, vroot, usv3, dir, container, laneRoot, impl };
  const tpl = template.build(ctx);
  const missing = (tpl.requires ?? []).filter((r) => !existsSync(join(laneRoot, r)));
  if (missing.length) {
    console.error(`RIFIUTO — la costellazione della lane ${slug} e' incompleta: manca ${missing.join(', ')} in ${laneRoot}.`);
    console.error('le path-deps del brick raggiungono i sibling — clona i repo mancanti dentro la lane e rilancia.');
    process.exit(2);
  }

  if (!docker(['image', 'inspect', tpl.image], { allowFail: true })) {
    console.error(`immagine dev '${tpl.image}' mancante — buildala: docker build --target dev -t ${tpl.image} ${join(laneRoot, 'primebrick-us-v3', dir)}`);
    process.exit(2);
  }
  docker(['rm', '-f', container], { allowFail: true });
  const dockerArgs = [
    'run', '-d', '--name', container,
    '--restart', 'unless-stopped',
    '--label', `com.docker.compose.project=${GROUP_DEV}`,
    '--network', NETWORK,
    '-v', `${laneRoot}:${vroot}:rw`,
  ];
  for (const [volSrc, volDst] of tpl.mounts ?? []) dockerArgs.push('-v', `${volSrc}:${volDst}:rw`);
  dockerArgs.push(
    '-e', `DATABASE_URL=${DB_URL}`,
    '-e', 'PRIMEBRICK_MIGRATION_TRUST=dev',
    '-e', 'PRIMEBRICK_DEV_CONTAINER=1',
    // NESSUN PRIMEBRICK_LANE — ratifica utente 2026-12-27 sera ("service code MAI
    // suffissato"): il brick di lane si registra col codice puro accanto alla UAT;
    // multi-istanza per codice e' la forma vera (round-robin produzione), il pin
    // x-pb-instance-pin e' la porta di lane/test. Lo slug serve solo al nome
    // container per il DNS fabric.
    '-e', `PRIMEBRICK_ADVERTISE_URL=http://${container}:${brick.port}`,
    '-e', `WORKSPACE_ROOT_IN_CONTAINER=${vroot}`,
    '-e', 'FORCE_COLOR=1',
  );
  for (const [k, val] of Object.entries(tpl.env ?? {})) dockerArgs.push('-e', `${k}=${val}`);
  dockerArgs.push('-w', `${usv3}/${dir}`, tpl.image, 'sh', '-c', tpl.cmd);
  docker(dockerArgs);
  const implNote = brick.impls ? ` [implementazione ${lang} @ ${dir}]` : '';
  console.log(`${container} creato nel gruppo ${GROUP_DEV}${implNote} — service code ${brickName} puro (multi-istanza), advertise http://${container}:${brick.port}`);
  console.log(`log: dev-stack logs ${container} --follow`);
}
