#!/usr/bin/env node
/**
 * dev-stack-uat.mjs — UAT pipeline + lane instance machinery.
 * Version chain: v1.1 naming/polyglot base (2026-12-27/28), v1.2 spec-env,
 * v1.3 rust lane profile, v1.4 python UAT dispatch, v1.5 fleet board + doctor
 * (2026-12-28, cs-lane) — the design doctrine lives in
 * arch-devstack-uat-naming.md DESIGN v1.1, ratified as amended 2026-12-27.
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
import { existsSync, readFileSync, writeFileSync, readdirSync, rmSync, cpSync, mkdirSync, unlinkSync, renameSync } from 'node:fs';
import { tmpdir, hostname } from 'node:os';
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

/**
 * The constellation the UAT pipeline builds from. Lane-autonomy (design
 * W-LANEGEO.1, pilot-measured by security-lane in devstack-uat-pilot.md):
 * when this script lives inside a lane workspace copy
 * (`<machine>/_lanes/<slug>/primebrick-workspace/scripts`), the lane root IS
 * the constellation — the pipeline never falls back to machine checkouts,
 * so no foreign occupation of a machine checkout can ever block a lane.
 * Content truth is unchanged: align() ff-only-merges origin/develop either
 * way, so the build input is develop-tip in both geometries.
 * cmdLane must NEVER use this — lanes physically live under the machine
 * root, so lane resolution stays on machineRoot().
 */
export function constellationRoot() {
  const parts = SCRIPT_ROOT.replace(/\\/g, '/').split('/');
  const li = parts.lastIndexOf('_lanes');
  if (li !== -1 && li === parts.length - 2) return parts.slice(0, li + 2).join('/');
  return SCRIPT_ROOT;
}

/** True when the pipeline runs inside a lane constellation copy. */
function laneGeometry(root) {
  return root.replace(/\\/g, '/').includes('/_lanes/');
}

/** The artifact-input constellation — the repos whose code enters brick images. */
const UAT_REPOS = [
  'primebrick-us-v3',
  'primebrick-v3-sdk',
  'primebrick-dal-v3',
  'primebrick-v3-core',
  'primebrick-decimal',
  // The python product libraries — their sources enter python brick images
  // through vendoring, so their commits MUST turn the constellation key and
  // their checkouts pass preflight/align like every other artifact input.
  'primebrick-v3-sdk-py',
  'primebrick-v3-dal-py',
  'primebrick-v3-core-py',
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
  // laneOnly entries — development fixtures/bricks, never UAT citizens: the UAT
  // pipeline excludes them by construction (filter on laneOnly), cmdLane accepts
  // them. `dir` is relative to the LANE ROOT (_lanes/<slug>) — the generalized
  // semantics covers both shapes: bricks living in us-v3 declare the prefix,
  // lane-repo bricks declare their own path. `image` is explicit per the
  // cross-lane design (naming collisions resolve by declaration — the python
  // boilerplate image would collide with the TS one — never implicit convention).
  { name: 'py_boilerplate', port: 3020, laneOnly: true, dir: 'primebrick-us-v3/py-boilerplate', image: 'primebrick-py-boilerplate:dev' },
  { name: 'cs-dev-demo', port: 3022, laneOnly: true, dir: 'primebrick-v3-sdk-cs/fixtures/cs-dev-demo', image: 'primebrick-cs-dev-demo:dev' },
  // rust — the rust implementation of the boilerplate logical brick. DESIGN
  // INVERSION 2026-12-29 (user directive, fix-py-boilerplate-service-identity.md):
  // the cross-language shared `boilerplate` code — born as deliberate multi-instance
  // interchangeability — is DEAD: the user wants citizens distinguishable. Each
  // language registers its own snake code: rust `rs_boilerplate` (already in
  // develop, rs-lane), python `py_boilerplate` (this wave).
  { name: 'rs-boilerplate', port: 3020, laneOnly: true, dir: 'primebrick-us-v3/rs-boilerplate', image: 'primebrick-rs-boilerplate:dev' },
];

const NETWORK = 'primebrick-infra-net';
const GROUP_UAT = 'prime-bricks';
const GROUP_DEV = 'prime-bricks-dev';
const DB_URL = 'postgres://primebrick:primebrick_dev@postgres:5432/primebrick';

function docker(args, { allowFail = false, timeoutMs = 30000 } = {}) {
  try {
    return execFileSync('docker', args, { encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'], timeout: timeoutMs, windowsHide: true }).trim();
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

  dev-stack start spec-env           le fixture di misura delle spec (oggi il broker
                                     nats-lifecycle del contratto fabric): nascono nel
                                     gruppo prime-bricks-specs, nome spec-*, zero mount.
  dev-stack stop spec-env            le spegne — l'ambiente muore per comando, mai per memoria.
  dev-stack status                   la flotta come sta: UAT, lane, gruppi.
  dev-stack stop [--uat|<nome...>]   ferma container (UAT o singoli).
  dev-stack logs <nome> [--follow]   log di un container.
  dev-stack doctor                   sola lettura: cosa e' conforme e cosa no.

Cosa NON puoi fare: avviare brick di sviluppo dai checkout macchina — i checkout
macchina sono la fotocopia di develop e servono solo alla UAT. Lo sviluppo vive
nelle lane.`);
}

// ─── preflight ──────────────────────────────────────────────────────────────

function preflight(root, { laneMode = false } = {}) {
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
    // Geometria lane (W-LANEGEO.1): il branch-check 'develop' e' impossibile per
    // costruzione nei worktree di lane — develop appartiene al checkout macchina e
    // git vieta la condivisione. La verita' che serve e' contenuto == develop tip,
    // imposta dal gate reale: align() ff-only merge a seguire, che fallisce loud se
    // la lane porta lavoro non mergiato. Il branch-check resta intero in geometria
    // macchina; in lane-mode si verifica solo che la testa sia attaccata.
    if (laneMode) {
      if (branch === 'HEAD') {
        violations.push({ repo, problem: 'checkout detached — la lane lavora su branch', remedy: `git -C ${repoPath} checkout feature/<lane>-lane allineato a origin/develop` });
        continue;
      }
    } else if (branch !== 'develop' && !(repo === WORKSPACE_REPO && branch === 'HEAD')) {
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

// Worker del build: ogni effimero porta nome e label di gruppo (MACHINERY §7 —
// "ogni effimero merita --name <lane>-<scopo> per attribuzione"). Senza nome la
// pipeline che muore a meta' lascia container anonimi orfani sulla board.
let workerSeq = 0;
function workerName(scope) {
  return `uat-build-${scope}-${process.pid}-${++workerSeq}`.replace(/[^a-zA-Z0-9_.-]/g, '-');
}
const WORKER_LABELS = ['--label', 'com.docker.compose.project=prime-bricks-build'];

function reapOrphanedBuildWorkers(log) {
  const ids = spawnSync('docker', ['ps', '-aq', '--filter', 'name=uat-build-'], { encoding: 'utf8', windowsHide: true });
  if (ids.status !== 0 || !ids.stdout) return;
  const list = ids.stdout.split('\n').map((s) => s.trim()).filter(Boolean);
  if (!list.length) return;
  log(`  reaping ${list.length} worker orfani di corse precedenti (uat-build-*)`);
  spawnSync('docker', ['rm', '-f', ...list], { stdio: 'inherit', windowsHide: true });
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
      '--name', workerName(`chain-${repo}`),
      ...WORKER_LABELS,
      '--network', 'primebrick-infra-net',
      '-v', `${root}:${vroot}:rw`,
      '-v', 'primebrick-pnpm-store:/pnpm-store',
      '-w', `${vroot}/${repo}`,
      '-e', `npm_config_store_dir=/pnpm-store`,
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
  // Language dispatch — auto-detected from the brick directory, never a table
  // flag: pyproject.toml means python. The `dir` entry resolves the divergence
  // (brick 'boilerplate' lives in py-boilerplate — the bare name is the TS
  // clone-source's dir, and building THAT would produce the wrong-language
  // artifact under the same image tag).
  // `dir` e' root-relativo nella semantica convergente v1.3 (laneOnly entries
  // dichiarano il prefisso del repo — cmdLane risolve allo stesso modo): il join
  // non aggiunge prefissi. Il fallback fleet e' il cammino convenzionale us-v3.
  const entry = BRICKS.find((b) => b.name === brick);
  const dir = entry?.dir ?? `primebrick-us-v3/${brick}`;
  const python = existsSync(join(root, dir, 'pyproject.toml'));
  if (python) return buildPythonBrick(root, brick, dir, key, log);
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
    '--name', workerName(`deploy-${brick}`),
    ...WORKER_LABELS,
    '--network', 'primebrick-infra-net',
    '-v', `${root}:${vroot}:rw`,
    '-v', 'primebrick-pnpm-store:/pnpm-store',
    '--tmpfs', `${vroot}/temp/deploy-out:rw,exec,size=2g`,
    '-w', `${vroot}/primebrick-us-v3`,
    '-e', `npm_config_store_dir=/pnpm-store`,
    '-e', 'DATABASE_URL=postgres://primebrick:primebrick_dev@postgres:5432/primebrick',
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

// The python mirror of the TS artifact path — same governed shape (buildbox
// container, tmpfs context, tar streaming into docker build), simpler payload:
// deploy-python-service.mjs vendors the pure source trees (zero symlinks
// measured, zero install step) and already includes the Dockerfile in the
// context. The compileall gate inside the image build is the enforcement.
async function buildPythonBrick(root, brick, dir, key, log) {
  const tag = imageTag(brick, key);
  // dir e' root-relativo (semantica v1.3); il deploy script risolve invece
  // join(repoRoot=us-v3, service) — vuole il cammino us-v3-relativo. La riduzione
  // e' fail-closed: un brick python fuori us-v3 non ha oggi una macchina di
  // vendoring (le librerie si risolvono dentro la stessa costellazione repo).
  const USV3_PREFIX = 'primebrick-us-v3/';
  if (!dir.startsWith(USV3_PREFIX)) {
    throw new Error(`${brick}: dir '${dir}' fuori primebrick-us-v3 — la build UAT python vendora solo brick us-v3 (contratto deploy-python-service.mjs)`);
  }
  const service = dir.slice(USV3_PREFIX.length);
  // cucitura pip (W-PILOT.1): il brick e' FROM primebrick/python-brick-runtime:<pin>
  // — la base image e' la DIPENDENZA di costruzione. Il pin si legge dal FROM
  // dichiarato nel Dockerfile del brick (sorgente di verita' unica lato brick);
  // se l'immagine manca la si costruisce dal Dockerfile di flotta — self-relative
  // a questo script, stessa geometria in machine e lane. Il buildkit risolve
  // il resto. Se il build fallisce la pipeline muore qui, mai a meta' brick.
  const brickDockerfile = join(root, dir, 'Dockerfile');
  const fromMatch = readFileSync(brickDockerfile, 'utf8').match(/^FROM primebrick\/python-brick-runtime:([\d.]+)/m);
  if (!fromMatch) {
    throw new Error(`${brick}: il Dockerfile non dichiara FROM primebrick/python-brick-runtime:<versione> — la cucitura pip e' la forma prod ratificata (W-PILOT.1)`);
  }
  const baseTag = `primebrick/python-brick-runtime:${fromMatch[1]}`;
  if (!docker(['image', 'inspect', baseTag], { allowFail: true })) {
    log(`  ${brick.padEnd(12)} base image ${baseTag} mancante — build dal Dockerfile di flotta…`);
    const selfDir = dirname(fileURLToPath(import.meta.url));
    const bb = spawnSync('docker', ['build', '-f', join(selfDir, 'python-brick-runtime.Dockerfile'), '-t', baseTag, selfDir], { encoding: 'utf8', timeout: 600000, windowsHide: true });
    if (bb.status !== 0) throw new Error(`${brick}: build base image fallita — ${(bb.stderr ?? bb.stdout ?? '').slice(-300)}`);
  }
  log(`  ${brick.padEnd(12)} build artefatto vendored python (${service})…`);
  const vroot = virtiofsRoot(root);
  const hostOut = join(root, 'temp', 'deploy-out', service);
  spawnSync('node', ['-e', `require('node:fs').rmSync(${JSON.stringify(hostOut)}, { recursive: true, force: true })`], { windowsHide: true });
  const dep = spawn('docker', [
    'run', '--rm',
    '--name', workerName(`deploypy-${service}`),
    ...WORKER_LABELS,
    '--network', 'primebrick-infra-net',
    '-v', `${root}:${vroot}:rw`,
    '--tmpfs', `${vroot}/temp/deploy-out:rw,exec,size=2g`,
    '-w', `${vroot}/primebrick-us-v3`,
    'primebrick-buildbox:dev',
    'sh', '-c', `node scripts/deploy-python-service.mjs ${service} 1>&2 && tar -C ${vroot}/temp/deploy-out/${service} -cf - .`,
  ], { stdio: ['ignore', 'pipe', 'inherit'], windowsHide: true });
  log(`  ${brick.padEnd(12)} docker build ${tag}…`);
  const b = spawn('docker', ['build', '--target', 'runtime', '-t', tag, '-'], {
    stdio: ['pipe', 'inherit', 'inherit'], windowsHide: true,
  });
  dep.stdout.pipe(b.stdin);
  b.on('close', () => { if (dep.exitCode === null) dep.kill(); });
  const [depRc, buildRc] = await Promise.all([
    new Promise((res) => dep.on('close', res)),
    new Promise((res) => b.on('close', res)),
  ]);
  if (depRc !== 0) throw new Error(`${brick}: deploy-python-service.mjs fallito (rc ${depRc}) — output sopra`);
  if (buildRc !== 0) throw new Error(`${brick}: docker build fallito (rc ${buildRc})`);
  return { brick, tag, built: true };
}

// ─── reconcile ──────────────────────────────────────────────────────────────

function containerShape(name) {
  const raw = docker(['inspect', name], { allowFail: true });
  if (!raw) return null;
  try { return JSON.parse(raw)[0]; } catch { return null; }
}

// ─── wave-6 brickstate — the per-module private volume ────────────────────
// arch-module-certification §2.6: the runtime private key "vive SOLO nel volume
// di deployment di quella installazione". The volume is per-MODULE-per-
// installation, never per-container: replicas of one module (lane instances
// AND the UAT instance — same mesh, same installation) mount the SAME volume
// and share the one module identity (§2.7 scale-up doctrine). The path inside
// the container is a platform constant of the sdk contract.
const BRICKSTATE_CONTAINER_PATH = '/var/lib/primebrick/brick-state';
const brickstateVolume = (module) => `primebrick-brickstate-${module}`;

function shapeConforming(ins, brick, tag) {
  if (!ins) return false;
  // Hostname parlante = forma convergente (instance-pin fabric 2026-12-28): un
  // container nato prima dell'allineamento porta il container-id random — NON
  // conforme, la riconciliazione lo ricrea con identita' parlante. Migrazione
  // della flotta per costruzione, mai chirurgia a mano.
  if (ins.Config?.Hostname !== brick.name) return false;
  const img = ins.Config?.Image;
  if (img !== tag) return false;
  const group = ins.Config?.Labels?.['com.docker.compose.project'];
  if (group !== GROUP_UAT) return false;
  const binds = (ins.Mounts ?? []).filter((m) => m.Type === 'bind');
  if (binds.length) return false;
  // wave-6: the brickstate volume is part of the converged shape — a container
  // without it (pre-wave fleet) is NON-conforming and the reconciliation
  // recreates it with the volume. Same migration-by-construction doctrine as
  // the hostname pin above: the fleet migrates, never hand surgery.
  const stateVol = (ins.Mounts ?? []).find((m) => m.Type === 'volume' && m.Destination === BRICKSTATE_CONTAINER_PATH);
  if (!stateVol || stateVol.Name !== brickstateVolume(brick.name)) return false;
  const policy = ins.HostConfig?.RestartPolicy?.Name;
  if (policy !== 'unless-stopped' && policy !== 'always') return false;
  const ports = ins.HostConfig?.PortBindings ?? {};
  const published = Object.keys(ports).filter((k) => Array.isArray(ports[k]) && ports[k].length);
  if (brick.edge) {
    // La registrazione uat-api e' forma conforme dal 2026-12-31: un lancelot
    // nato prima ne e' privo — NON conforme, la riconciliazione lo ricrea.
    // Migrazione per costruzione, mai chirurgia a mano sul vivo.
    if (!ins.Config?.Labels?.['traefik.http.routers.uat-api.rule']) return false;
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
  // --hostname = il nome brick (instance-pin fabric, dottrina 2026-12-28): identita'
  // parlante stabile a ricreazione — l'sdk la legge da os.hostname() mai da config.
  const args = [
    'run', '-d', '--name', name,
    '--hostname', name,
    '--restart', 'unless-stopped',
    '--label', `com.docker.compose.project=${GROUP_UAT}`,
    '--network', NETWORK,
    // wave-6: the module private volume — docker auto-creates the named volume
    // at first mount, zero provisioning. Isolation is physical construction:
    // no other module ever mounts this volume.
    '-v', `${brickstateVolume(name)}:${BRICKSTATE_CONTAINER_PATH}`,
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
    // Registrazione uat-api (design ratificato 2026-12-31): l'edge instrada
    // /api+/svc di uat.localhost al gateway flotta — la shell production
    // (container webapp, prime-hosting) resta catchall sullo stesso host a
    // priorita' minore. Il browser parla path relativi same-origin: nessuna
    // configurazione nel client, la topologia vive solo nell'edge.
    args.push('--label', 'traefik.enable=true');
    args.push('--label', 'traefik.http.routers.uat-api.rule=Host(`uat.localhost`) && (PathPrefix(`/api`) || PathPrefix(`/svc`))');
    args.push('--label', 'traefik.http.routers.uat-api.priority=100');
    args.push('--label', 'traefik.http.routers.uat-api.service=uat-api');
    args.push('--label', 'traefik.http.services.uat-api.loadbalancer.server.port=3001');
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

// ─── pipeline mutex — mai due corse UAT insieme ─────────────
// Incidente misurato 2027-01-01: tre pipeline `start --uat` concorrenti (due
// orfane detached di una lane spenta + una di un'altra sessione) hanno
// macinato la macchina in saturazione triplicata per nove ore — la stessa
// classe di carico che aveva crashato Docker Desktop la notte precedente.
// La corsa concorrente e' possibile solo perche' nulla la impedisce:
// enforcement-over-verification — il rifiuto vive qui, non nella disciplina.
// Un lock file a path machine-wide (machineRoot, uguale da qualunque lane):
// acquisizione atomica O_EXCL, il detentore e' identificato nel rifiuto per
// nome (pid, copia workspace lanciatrice, orario, host). Lock stantio — il
// pid non esiste piu' (sessione morta, taskkill): auto-rimosso con riga loud,
// la convergenza non resta mai ostaggio di un morto.

function uatLockPath() {
  return join(machineRoot(), '.uat-pipeline.lock');
}

function pidAlive(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (err) {
    return err.code === 'EPERM';
  }
}

function acquireUatLock() {
  const p = uatLockPath();
  const payload = `${JSON.stringify({
    pid: process.pid,
    launcher: SCRIPT_ROOT,
    started: new Date().toISOString(),
    host: hostname(),
  })}\n`;
  for (;;) {
    try {
      writeFileSync(p, payload, { flag: 'wx' });
      break;
    } catch (err) {
      if (err.code !== 'EEXIST') throw err;
      let holder = null;
      try {
        holder = JSON.parse(readFileSync(p, 'utf8'));
      } catch { /* lock corrotto — trattato come stantio */ }
      if (holder?.pid && pidAlive(holder.pid)) {
        console.error(
          `RIFIUTO — una pipeline UAT e' gia' in corsa: pid ${holder.pid}, lanciata alle ${holder.started}\n` +
          `  da ${holder.launcher} (host ${holder.host}).\n` +
          `  Due corse concorrenti saturano la macchina e rincorrono la stessa flotta — la classe\n` +
          `  che ha crashato il daemon. Attendi che finisca; se e' davvero impantanata uccidi il pid\n` +
          `  e rilancia (il lock stantio si auto-rimuove).`,
        );
        process.exit(3);
      }
      console.log(
        `  lock stantio rimosso — il pid ${holder?.pid ?? '?'} non esiste piu' ` +
        `(era di ${holder?.launcher ?? '?'}, lanciata alle ${holder?.started ?? '?'})`,
      );
      // Rottura atomica: rename su nome unico — una sola corsa concorrente la
      // vince (la seconda trova ENOENT e ricade nel giro, dove vede il lock
      // fresco del vincitore). unlink diretto lascerebbe la finestra in cui
      // due rotture simultanee cancellano il lock fresco l'una dell'altra.
      try {
        renameSync(p, `${p}.stale.${process.pid}`);
      } catch {
        continue;
      }
      try {
        unlinkSync(`${p}.stale.${process.pid}`);
      } catch { /* il nome unico e' spazzatura inerte — mai fatale */ }
    }
  }
  // Rilascio con controllo di proprieta': il file si cancella solo se porta
  // ancora il NOSTRO payload byte-per-byte — mai il lock di un altro detentore
  // subentrato in una corsa di rottura stantio.
  const release = () => {
    try {
      if (readFileSync(p, 'utf8') === payload) unlinkSync(p);
    } catch { /* gia' rimosso o non nostro — mai fatale */ }
  };
  // process.exit() bypassa i finally: il rilascio vive nell'exit hook, che
  // copre ogni via di uscita sincrona (preflight rifiutato, mattoni falliti,
  // completamento). La morte violenta (taskkill) la copre il rilevamento
  // stantio all'acquisizione.
  process.on('exit', release);
  return release;
}

export async function cmdUatStart(brickNames) {
  acquireUatLock();
  const root = constellationRoot();
  const inLane = laneGeometry(root);
  const log = (s) => console.log(s);
  const targets = brickNames.length ? brickNames : BRICKS.filter((b) => !b.laneOnly).map((b) => b.name);
  const unknown = targets.filter((t) => !BRICKS.some((b) => b.name === t));
  if (unknown.length) {
    console.error(`brick sconosciuti: ${unknown.join(', ')} — noti: ${BRICKS.map((b) => b.name).join(', ')}`);
    process.exit(1);
  }

  console.log(`== UAT pipeline — fase 1/4: preflight ${inLane ? 'costellazione lane (geometria autonoma)' : 'checkout macchina'} ==`);
  const violations = preflight(root, { laneMode: inLane });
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
  // I worker di corse morte a meta' resterebbero orfani sulla board — il --rm
  // raccoglie solo chi esce vivo, la corsa nuova raccoglie i cadaveri prima di
  // spawnare i propri (MACHINERY §7 — attribuzione + pulizia).
  reapOrphanedBuildWorkers(log);
  try {
    const missing = targets.filter((name) => brickNeedsBuild(name, key));
    // La catena TS serve solo ai brick TS: un target tutto-python non compila
    // contro nessun dist — la catena sarebbe minuti di build regalati e rumore
    // regen nei checkout senza alcun artefatto che lo consumi.
    const tsMissing = missing.filter((name) => {
      const entry = BRICKS.find((b) => b.name === name);
      return !existsSync(join(root, entry?.dir ?? `primebrick-us-v3/${name}`, 'pyproject.toml'));
    });
    if (tsMissing.length > 0) {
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

// ─── language profiles — the plug-in point of the polyglot lane command ─────
//
// One entry per language, owned by its lane (user doctrine 2026-12-28: "ognuno
// per il suo"). The ts entry is the byte-exact extraction of the original
// hardwired behavior — zero regression by construction. python/rust profiles
// are plugged in by their own lanes: adding one entry here is the whole job.
// Detection is automatic from characteristic files in the brick dir — zero
// manual dimension (py-lane W-LANE.1 design, cross-lane ratified as correct).

function detectLanguage(brickDirHost) {
  if (existsSync(join(brickDirHost, 'pyproject.toml'))) return 'python';
  if (existsSync(join(brickDirHost, 'Cargo.toml'))) return 'rust';
  try {
    if (readdirSync(brickDirHost).some((f) => f.endsWith('.csproj'))) return 'cs';
  } catch { /* unreadable dir falls through to ts default */ }
  return 'ts';
}

const LANGUAGE_PROFILES = {
  // TypeScript — extracted verbatim from the pre-polyglot cmdLane: bun dev-watch
  // over the brick plus the four shared library sources, workdir inside us-v3.
  ts: {
    boot({ vroot, brick }) {
      const usv3 = `${vroot}/primebrick-us-v3`;
      const watchRoots = `src,db-meta,${vroot}/primebrick-v3-sdk/src,${vroot}/primebrick-dal-v3/src,${vroot}/primebrick-v3-core/src,${vroot}/primebrick-decimal/src`;
      return {
        cmd: `bun ${usv3}/scripts/dev-watch.mjs --cwd ${usv3}/${brick.name} --watch ${watchRoots} -- bun --conditions=development src/index.ts`,
        workdir: `${usv3}/${brick.name}`,
        extraDockerArgs: [],
        extraEnv: [],
      };
    },
  },
  // C# — dotnet watch over the mounted live source. Polling is mandatory
  // (DOTNET_USE_POLLING_FILE_WATCHER is set in the image): inotify events do
  // not propagate through virtiofs (rs-lane lesson). The nuget cache volume
  // keeps restore offline-after-first and off the host filesystem.
  cs: {
    boot({ vroot, brickDirRel }) {
      return {
        cmd: 'dotnet watch run --non-interactive',
        workdir: `${vroot}/${brickDirRel}`,
        extraDockerArgs: ['-v', 'primebrick-nuget-cache:/nuget-cache'],
        extraEnv: [],
      };
    },
  },
  // python — extracted byte-faithful from the py-lane implementation merged in
  // develop (7ab8d03): dev_watch.py with os.pathsep-separated roots carrying the
  // python lib sources (lib edits hot-restart), PYTHONPATH only the brick src —
  // the libs resolve at runtime from the constellation root (W-CONV.1 proven
  // converged entry, spec mirror 16/16 green on their lane).
  python: {
    boot({ vroot, brickDirRel, brick }) {
      return {
        cmd: `python dev_watch.py -m ${brick.name} --watch src:db-meta:${vroot}/primebrick-v3-sdk-py/src:${vroot}/primebrick-v3-dal-py/src:${vroot}/primebrick-v3-core-py/src`,
        workdir: `${vroot}/${brickDirRel}`,
        extraDockerArgs: [],
        extraEnv: [`PYTHONPATH=${vroot}/${brickDirRel}/src`],
      };
    },
  },
  // rust — byte-faithful extraction of the RS-W47/P1-proven cargo shape. The
  // target overlay volume is PER-INSTANCE (named after the container): cargo
  // fingerprints carry source paths — two lanes sharing one target invalidate
  // each other's rebuilds into a full-compile ping-pong (the virtiofs compile
  // bottleneck measured in P1 is why the overlay exists at all). The shared
  // registry/git volumes keep dependency fetches offline-after-first across
  // the whole fleet. NODE_ENV=production is MANDATORY: without it the rust
  // http server binds loopback and the brick is unreachable inside the fabric
  // (measured RS-W47 — dns resolves, connection refused).
  rust: {
    boot({ vroot, brickDirRel, container }) {
      return {
        cmd: 'exec bash scripts/dev-watch.sh',
        workdir: `${vroot}/${brickDirRel}`,
        extraDockerArgs: [
          '-v', `${container}-target:${vroot}/${brickDirRel}/target`,
          '-v', 'primebrick-rs-cargo-registry:/usr/local/cargo/registry',
          '-v', 'primebrick-rs-cargo-git:/usr/local/cargo/git',
        ],
        extraEnv: ['NODE_ENV=production'],
      };
    },
  },
};

export async function cmdLane(brickName, slug) {
  if (!brickName || !slug) {
    console.error('uso: dev-stack lane <brick> <slug> — es. dev-stack lane herald drivex');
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
  // Dir resolution: laneOnly entries declare `dir` relative to the lane root
  // (lane bricks do not live in us-v3); UAT bricks keep the conventional path.
  const brickDirRel = brick.dir ?? `primebrick-us-v3/${brickName}`;
  const brickDirHost = join(laneRoot, brickDirRel);
  if (!existsSync(brickDirHost)) {
    console.error(`RIFIUTO — la lane ${slug} non contiene ${brickDirRel} in ${laneRoot}.`);
    console.error('La costellazione della lane deve essere completa: clona i repo mancanti dentro la lane e rilancia.');
    process.exit(2);
  }
  const lang = detectLanguage(brickDirHost);
  const profile = LANGUAGE_PROFILES[lang];
  if (!profile) {
    console.error(`RIFIUTO — linguaggio '${lang}' rilevato in ${brickDirRel}: nessun profilo lane implementato.`);
    console.error('I profili vivono in LANGUAGE_PROFILES (scripts/dev-stack-uat.mjs) — la lane proprietaria del linguaggio innesta la sua entry in quella tabella.');
    process.exit(2);
  }
  const container = `${brickName}-${slug}`;
  const image = brick.image ?? `primebrick-${brickName}:dev`;
  if (!docker(['image', 'inspect', image], { allowFail: true })) {
    console.error(`immagine dev '${image}' mancante — buildala: docker build --target dev -t ${image} ${brickDirHost}`);
    process.exit(2);
  }
  docker(['rm', '-f', container], { allowFail: true });
  // `container` joins the boot contract (v1.3): per-instance resources (the
  // cargo target overlay) key on the instance identity. Backward-compatible —
  // ts/cs/python profiles never read it.
  const boot = profile.boot({ vroot, brickDirRel, brick, container });
  const cmd = boot.cmd;
  docker([
    'run', '-d', '--name', container,
    '--hostname', container,
    '--restart', 'unless-stopped',
    '--label', `com.docker.compose.project=${GROUP_DEV}`,
    '--network', NETWORK,
    '-v', `${laneRoot}:${vroot}:rw`,
    // wave-6: the module private volume — language-neutral, keyed on the
    // MODULE name never on the container instance: lane replicas and the UAT
    // instance of one module share the one identity (§2.7 scale-up doctrine,
    // same mesh = same installation). Central in the run args, never in the
    // language profiles: no language may forget it.
    '-v', `${brickstateVolume(brickName)}:${BRICKSTATE_CONTAINER_PATH}`,
    ...boot.extraDockerArgs,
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
    ...boot.extraEnv.flatMap((kv) => ['-e', kv]),
    // edge registration (prime-hosting-edge design v1, 2026-12-31): the lane
    // gateway is born with its traefik labels — Host(<slug>.localhost) on the
    // /api+/svc prefixes routes straight here, priority 100 so it always wins
    // over the shell catch-all (prime-hosting-dev, priority 10). The route
    // lives exactly as long as this container does — zero edge state. Only
    // lancelot carries them: every other brick is mesh-internal business.
    ...(brickName === 'lancelot' ? [
      '--label', 'traefik.enable=true',
      '--label', 'traefik.http.routers.lane-api-' + slug + '.rule=Host(`' + slug + '.localhost`) && (PathPrefix(`/api`) || PathPrefix(`/svc`))',
      '--label', `traefik.http.routers.lane-api-${slug}.priority=100`,
      '--label', `traefik.http.routers.lane-api-${slug}.service=lane-api-${slug}`,
      '--label', `traefik.http.services.lane-api-${slug}.loadbalancer.server.port=3001`,
    ] : []),
    '-w', boot.workdir,
    image, 'sh', '-c', cmd,
  ]);
  console.log(`${container} creato nel gruppo ${GROUP_DEV} (${lang}) — service code ${brickName} puro (multi-istanza), advertise http://${container}:${brick.port}`);
  console.log(`log: dev-stack logs ${container} --follow`);
}

// ─── lane-install (2027-01-01) ──────────────────────────────────────────────
// The governed lane dependency refresh — the closure of the gap registered in
// MACHINERY.md §6 (enforcement-machinery-map.md): the ts lane boot chain never
// installs, so an integrate-develop carrying a new dependency leaves the brick
// crash-looping on the missing module (measured: lancelot-compliance dead on
// @opentelemetry/api, dal-v3 commit 2c9a470). Before this command the only
// path was a hand-rolled one-shot container — the exact violation class the
// docker-guard exists to block.
//
// Geometry is the cmdLane-proven one, byte-for-byte: the lane root bind at the
// host-identical virtiofs path (so pnpm's symlink topology is exactly what the
// bricks resolve at runtime), the shared primebrick-pnpm-store volume making
// every refresh offline-after-first, the primebrick-fe:dev image (the pinned
// toolchain that already runs the fe boot-chain install). The container is
// ephemeral `--rm` by construction — install is an operation, never a service.
//
// `--frozen-lockfile` is the contract: the lockfile is git-truth — when the
// tree and the lockfile disagree the install dies LOUD, because silently
// rewriting resolution inside a container is how uncommitted drift is born.
export async function cmdLaneInstall(slug) {
  if (!slug) {
    console.error('uso: dev-stack lane-install <slug> — es. dev-stack lane-install compliance');
    process.exit(1);
  }
  const root = machineRoot();
  const laneRoot = join(root, '_lanes', slug).replace(/\\/g, '/');
  const wsRootHost = join(laneRoot, 'primebrick-workspace');
  if (!existsSync(join(wsRootHost, 'pnpm-workspace.yaml'))) {
    console.error(`RIFIUTO — la lane '${slug}' non contiene primebrick-workspace/pnpm-workspace.yaml in ${laneRoot}.`);
    console.error("La costellazione della lane deve essere completa: il workspace repo e' la radice di installazione della costellazione.");
    process.exit(2);
  }
  // HOST-SIDE geometry, measured 2027-01-01 and cross-proven by the drivex
  // lane in production: the lane tree's node_modules must be WINDOWS-shaped
  // because two consumer families read the same tree —
  //   1. host-side tooling (the playwright runner loads @playwright/test from
  //      the lane checkout) — Windows cannot traverse linux-created relative
  //      symlink reparse points (measured: ENOTFOUND through the junction,
  //      while the drivex lane's windows-absolute junctions resolve exactly);
  //   2. the lane bricks (linux containers bind-mounting the tree) — the
  //      virtiofs server resolves Windows junctions SERVER-SIDE and serves
  //      the target content to linux as plain directories: lancelot-drivex
  //      boots and serves off exactly this shape today.
  // An in-container install writes linux symlinks that consumer (1) cannot
  // read — proven broken by measurement. The host install is also physically
  // faster: no virtiofs bridge for millions of small-file ops.
  const lockHost = join(wsRootHost, 'pnpm-lock.yaml');
  const fingerprint = createHash('sha256').update(readFileSync(lockHost)).digest('hex').slice(0, 16);
  const t0 = Date.now();
  console.log(`lane-install ${slug}: lockfile fingerprint sha256:${fingerprint} — install host-side in corso (junction windows-shape, i brick la leggono via virtiofs)`);
  // CI=true is load-bearing, measured 2027-01-01: when the modules state
  // diverges (foreign-shape modules, layout/version drift) pnpm asks
  // interactively "modules will be removed and reinstalled, proceed?" — a
  // question no scripted invocation can answer, so the install silently
  // never ran while exiting 0. CI mode answers with the truthful default
  // and the refresh actually happens. corepack honors the packageManager
  // pin (pnpm@9.15.9) — the unpinned pnpm on the host drifts major versions.
  const r = spawnSync('corepack', ['pnpm', 'install', '--frozen-lockfile'], {
    cwd: wsRootHost,
    encoding: 'utf8',
    timeout: 2400000,
    windowsHide: true,
    env: { ...process.env, CI: 'true' },
    shell: true,
  });
  const dt = Math.round((Date.now() - t0) / 1000);
  const out = `${r.stdout ?? ''}${r.stderr ?? ''}`.trim();
  if (r.status !== 0) {
    console.error(`lane-install ${slug} FALLITO (exit ${r.status}, ${dt}s) — coda output:`);
    console.error(out.split('\n').slice(-10).join('\n'));
    console.error("--frozen-lockfile e' il contratto: se il tree e il lockfile non concordano la deriva va riparata nel repo, mai silentemente.");
    process.exit(r.status ?? 1);
  }
  console.log(out.split('\n').slice(-4).join('\n'));
  console.log(`lane-install ${slug} completato in ${dt}s — fingerprint sha256:${fingerprint} applicato (host-side, zero residuo container)`);
}

// ─── spec-env (v1.2) ────────────────────────────────────────────────────────
// Le fixture di supporto alle spec: infrastrutture dedicate alla misura che
// NON sono brick ne' infra condivisa. Il primo membro e' il broker NATS del
// contratto service-lifecycle (primebrick-v3-fabric-spec): i subject lifecycle
// sono costanti di piattaforma e il BE vero risponde service.register con ack
// sealati di flotta — il broker dedicato e' obbligatorio, mai quello dev.
// Estensibile per dati: un nuovo membro della lista, mai nuovo codice.
// Dottrina ARC: nome spec-<cosa>, gruppo prime-bricks-specs, zero bind mount,
// persistente finche' non si esegue stop spec-env — visibile in status.

const SPEC_ENV_FIXTURES = [
  {
    name: 'spec-nats-lifecycle',
    image: 'nats:2.14.3',
    publish: [{ host: '4229', container: '4222' }],
    // jetstream obbligatorio: il contratto service-lifecycle misura stream
    // persistenti — il broker dev di costellazione nasce gia' con [-js];
    // senza il flag ogni testee misura 'jetstream is not enabled' (rosso
    // ambientale misurato 2026-12-28, mai pubblicare quella cella).
    cmdArgs: ['-js'],
    why: 'broker dedicato del contratto service-lifecycle (fabric-spec)',
  },
  {
    name: 'spec-decimal-pg',
    image: 'postgres:18',
    publish: [],
    env: ['POSTGRES_PASSWORD=postgres'],
    network: 'spec-decimal-net',
    // the decimal PG-parity chain resolves the oracle by name — containers
    // on the default bridge have no mutual DNS, a dedicated network is
    // structural. The network carries the group label and dies on stop.
    why: 'oracolo PG18 della parity-chain primebrick-decimal-rs (rs-lane)',
  },
];

const GROUP_SPECS = 'prime-bricks-specs';

function inspectFixture(name) {
  const raw = docker(['inspect', name], { allowFail: true });
  if (!raw) return null;
  try {
    return JSON.parse(raw)[0];
  } catch {
    return null;
  }
}

export async function cmdSpecEnvStart() {
  for (const f of SPEC_ENV_FIXTURES) {
    const existing = inspectFixture(f.name);
    if (existing?.State?.Running) {
      console.log(`${f.name}: gia' attivo — niente da fare`);
      continue;
    }
    if (existing) {
      docker(['start', f.name]);
      console.log(`${f.name}: riavviato — ${f.why}`);
      continue;
    }
    const portArgs = f.publish.flatMap((p) => ['-p', `${p.host}:${p.container}`]);
    if (f.network) {
      const netExists = docker(['network', 'inspect', f.network], { allowFail: true });
      if (!netExists) {
        docker(['network', 'create', '--label', `com.docker.compose.project=${GROUP_SPECS}`, f.network]);
        console.log(`${f.network}: rete creata nel gruppo ${GROUP_SPECS} — muore con stop spec-env`);
      }
    }
    const envArgs = (f.env ?? []).flatMap((kv) => ['-e', kv]);
    const netArgs = f.network ? ['--network', f.network] : [];
    docker([
      'run', '-d',
      '--name', f.name,
      '--label', `com.docker.compose.project=${GROUP_SPECS}`,
      '--restart', 'unless-stopped',
      ...netArgs,
      ...envArgs,
      ...portArgs,
      f.image,
      ...(f.cmdArgs ?? []),
    ]);
    console.log(`${f.name}: creato nel gruppo ${GROUP_SPECS} — ${f.why}`);
    if (f.publish.length > 0) {
      console.log(`  porte: ${f.publish.map((p) => `localhost:${p.host}→${p.container}`).join(', ')}`);
    }
  }
  console.log('spec-env pronto. Quando hai finito: dev-stack stop spec-env — l\'ambiente muore per comando, mai per memoria.');
}

export async function cmdSpecEnvStop() {
  let removed = 0;
  for (const f of SPEC_ENV_FIXTURES) {
    const existing = inspectFixture(f.name);
    if (!existing) {
      console.log(`${f.name}: assente — niente da fermare`);
      continue;
    }
    docker(['rm', '-f', f.name]);
    console.log(`${f.name}: rimosso — zero residuo`);
    removed++;
  }
  const nets = [...new Set(SPEC_ENV_FIXTURES.map((f) => f.network).filter(Boolean))];
  for (const net of nets) {
    const exists = docker(['network', 'inspect', net], { allowFail: true });
    if (exists) {
      docker(['network', 'rm', net]);
      console.log(`${net}: rete rimossa — zero residuo`);
    }
  }
  if (removed === 0) console.log("spec-env era gia' spento — il mondo e' pulito.");
}

export function specEnvStatus() {
  const lines = [];
  for (const f of SPEC_ENV_FIXTURES) {
    const existing = inspectFixture(f.name);
    const state = existing ? (existing.State?.Running ? 'attivo' : 'fermo') : 'assente';
    lines.push(`  ${f.name}: ${state}`);
  }
  return lines;
}

// ─── fleet board + doctor (v1.5) ────────────────────────────────────────────
//
// The end-user surface the guidance has promised since v1.1 and the
// implementation never delivered: `dev-stack status` answers "la flotta come
// sta: UAT, lane, gruppi" and `dev-stack doctor` exists as the read-only
// conformance report. Both read docker truth live — never state files, never
// assumptions (the status of a container is what docker says it is).

// prime-infra measured live 2026-12-28 (R9 correction in session): the iam-lane
// prime-infra campaign (arch-prime-infra.md) governs edge infrastructure —
// dmz-proxy measured in the fleet with compose project prime-infra. Its
// doctrine per their spec (prime-infra-dmz-proxy.spec.mjs D1/D2): zero host
// binds, restart unless-stopped; host port publish IS the design of an edge
// proxy — never a violation there.
const FLEET_GROUPS = [
  { label: 'prime-bricks', title: 'UAT (production-shape)' },
  { label: 'prime-bricks-dev', title: 'lane instances (sviluppo)' },
  { label: 'prime-bricks-specs', title: 'spec fixtures (misura)' },
  { label: 'prime-infra', title: 'edge infrastructure (dmz)' },
];

function fleetContainers() {
  const out = docker(['ps', '-a', '--format', '{{.Names}}'], { allowFail: true });
  if (!out) return [];
  return out.split('\n').filter(Boolean).map((name) => {
    let ins = null;
    try { ins = JSON.parse(docker(['inspect', name]))[0]; } catch { /* vanished between ps and inspect — race-tolerant */ }
    if (!ins) return null;
    const labels = ins.Config?.Labels ?? {};
    const group = labels['com.primebrick.group'] ?? labels['com.docker.compose.project'] ?? null;
    return {
      name,
      group,
      running: ins.State?.Running === true,
      status: ins.State?.Status ?? 'unknown',
      mounts: ins.Mounts ?? [],
      portBindings: ins.HostConfig?.PortBindings ?? {},
      restartPolicy: ins.HostConfig?.RestartPolicy?.Name ?? '',
    };
  }).filter(Boolean);
}

/** The fleet board lines — grouped, one line per container, the docker truth
 *  as the user sees it in docker ps but organized by the governed groups. */
export function fleetBoard() {
  const all = fleetContainers();
  const lines = [];
  for (const g of FLEET_GROUPS) {
    const members = all.filter((c) => c.group === g.label).sort((a, b) => a.name.localeCompare(b.name));
    lines.push(`  ${g.label} — ${g.title} (${members.length}):`);
    for (const m of members) {
      lines.push(`    ${m.name.padEnd(34)} ${m.running ? 'up' : 'DOWN'}  (${m.status})`);
    }
    if (members.length === 0) lines.push('    (nessun container)');
  }
  const ungrouped = all.filter((c) => !FLEET_GROUPS.some((g) => g.label === c.group));
  if (ungrouped.length > 0) {
    lines.push(`  fuori gruppo governato (${ungrouped.length}):`);
    for (const m of ungrouped.sort((a, b) => a.name.localeCompare(b.name))) {
      lines.push(`    ${m.name.padEnd(34)} ${m.running ? 'up' : 'DOWN'}  gruppo: ${m.group ?? 'nessuno'}`);
    }
  }
  return lines;
}

/** The doctrine conformance of one container, by group — RATIFIED RULES ONLY
 *  (R9 correction 2026-12-28: the first implementation generalized dmz-proxy's
 *  spec onto all infra and flagged config binds/manual-restart datastores as
 *  violations — invented doctrine, never ratified anywhere. The ratified
 *  doctrine lives in arch-devstack-uat-naming and covers exactly the UAT and
 *  lane groups; everything else is reported transparently WITHOUT a verdict —
 *  an invented red is worse than no red). Returns null for unmeasured groups,
 *  else the violations list — empty means conforme. */
function conformanceViolations(c) {
  const binds = c.mounts.filter((m) => m.Type === 'bind');
  const published = Object.keys(c.portBindings ?? {});
  if (c.group === 'prime-bricks') {
    const v = [];
    if (binds.length > 0) v.push(`UAT con host bind mount (${binds.map((b) => b.Source).join(', ')}) — il codice deve vivere nell'immagine`);
    const bare = c.name;
    if (published.length > 0 && !(bare === 'lancelot' && published.length === 1)) {
      v.push(`UAT pubblica porte host (${published.join(', ')}) — solo lancelot:3001 ha quel privilegio`);
    }
    if (c.restartPolicy !== 'unless-stopped') v.push(`restart policy '${c.restartPolicy || 'assente'}' — UAT e' persistente unless-stopped`);
    return v;
  }
  if (c.group === 'prime-bricks-dev') {
    const v = [];
    if (binds.length > 1) v.push(`lane instance con ${binds.length} bind mount — la dottrina e' esattamente uno (la root di lane)`);
    if (published.length > 0) v.push(`lane instance pubblica porte host (${published.join(', ')}) — il fabric interno basta`);
    return v;
  }
  return null; // prime-infra / prime-bricks-specs / ungrouped — outside ratified doctrine perimeter
}
/** `dev-stack doctor` — the read-only conformance report: every live
 *  container against the doctrine of its group. Exit zero always — the
 *  report IS the answer, red content included. */
export async function cmdDoctor() {
  const all = fleetContainers();
  if (all.length === 0) {
    console.log("nessun container in flotta — il mondo e' pulito (o docker e' spento).");
    return;
  }
  let conformi = 0;
  let nonConformi = 0;
  let fuoriPerimetro = 0;
  for (const c of all.sort((a, b) => a.name.localeCompare(b.name))) {
    const violations = conformanceViolations(c);
    if (violations === null) {
      fuoriPerimetro++;
      console.log(`  ${c.name.padEnd(34)} (fuori perimetro dottrina ratificata — gruppo: ${c.group ?? 'nessuno'})`);
    } else if (violations.length === 0) {
      conformi++;
      console.log(`  ${c.name.padEnd(34)} conforme (${c.group})`);
    } else {
      nonConformi++;
      console.log(`  ${c.name.padEnd(34)} NON CONFORME: ${violations.join('; ')}`);
    }
  }
  console.log(`
${conformi} conformi, ${nonConformi} non conformi, ${fuoriPerimetro} fuori perimetro — report read-only, zero side-effect.`);
}

// ─── hosting (prime-hosting-edge design v1, 2026-12-31) ─────────────────────
// User-ratified 2026-12-31 sera (verbatim order): ONE dev frontend container
// for the whole machine — `prime-hosting-dev` — and ONE UAT frontend —
// `prime-hosting` — all traffic through traefik, born from the machinery,
// never from per-lane compose files. The per-lane vite containers
// (fe-compliance, fe-drivex, ...) are the waste this command kills: measured
// 2026-12-31, two+ vite node processes resident in parallel, hundreds of MB
// and permanent CPU each, serving lanes nobody was using.
//
// Why the per-lane vite existed at all (evidence, vite-plugin-lane-pin.ts):
// it did two lane-specific jobs beyond serving the shell — proxying /api to
// the lane gateway and injecting x-pb-instance-pin on /svc calls. Both jobs
// moved to their honest homes in this design:
//   - routing /api+/svc of <slug>.localhost to lancelot-<slug> is EDGE
//     business — traefik labels born with the lane gateway (cmdLane);
//   - lane coherence inside the mesh is GATEWAY business — an unpinned
//     request through a lane-born lancelot prefers lane instances
//     (preferLaneInstances in us-v3 proxy-service.ts, additive, fleet
//     round-robin unchanged). The pin plugin degrades to a no-op without
//     PB_LANE by its own construction — vite here is lane-NEUTRAL.
//
// Geometry: identical to the proven fe-lane compose (arch-dynamic-port-fabric
// W-NATIVE) — the lane tree lives in the linux-native lane-src volume
// (vite+sveltekit over the virtiofs bind never served, measured), with
// per-member node_modules shadow volumes at their sibling positions. The
// difference is lifecycle: ONE container named prime-hosting-dev, recreated
// on the active lane's volumes — the mutex is construction, not discipline.
//
// Sync doctrine: the lane's git truth is the Windows checkout — that is
// where the agent edits and commits. The volume is a runtime artifact
// refreshed FROM the Windows tree at (re)creation time by this command
// (sources only: node_modules is shadowed, .git is irrelevant to vite).
// Mid-session Windows edits need `dev-stack hosting sync <slug>` — or a
// recreate. HMR inside the session is native-fs fast by construction.

// dev naming v2 (user directive 2026-12-31 notte): the dev container carries
// the lane slug exactly like the lane bricks (MACHINERY §3 <brick>-<slug>) —
// `webapp-compliance` tells you WHOSE frontend is burning in Docker Desktop,
// never an anonymous shared name. prime-hosting-dev stays as the GROUP only.
// The fossil constant era prime-hosting-dev as a container name — the
// migration kills it at every dev birth.
const HOSTING_DEV_FOSSIL = 'prime-hosting-dev';
function hostingDevName(slug) { return `webapp-${slug}`; }
function hostingDevContainers() {
  const out = docker(['ps', '-a', '--filter', 'label=com.docker.compose.project=prime-hosting-dev', '--format', '{{.Names}}'], { allowFail: true });
  if (!out) return [];
  return out.split('\n').map((s) => s.trim()).filter((n) => n === 'webapp' || n.startsWith('webapp-'));
}
// Group names carry the user's own split verbatim (2026-12-31): DEV
// artifacts group as prime-hosting-dev, the UAT production-shape will group
// as prime-hosting — confusingly labeling dev work with the UAT name was
// measured in the user's rage: the group IS the visible truth in Docker
// Desktop, and a dev mirror wearing the UAT badge is a lie in the parade.
const HOSTING_GROUP = 'prime-hosting-dev';
const HOSTING_GROUP_UAT = 'prime-hosting';
// ── la legge dei 2 slot — emendamento utente verbatim 2027-01-01: "solo 2
// FE possono rimanere attive assieme, le altri aspettano !!!!" — AL PIU' 2
// hosting dev concorrenti sulla macchina. La lane in eccesso e' RIFIUTATA
// esplicitamente: aspetta — mai omicidio dei fratelli (la forma pre-wave
// uccideva ogni webapp-* a ogni nascita, mutex-1), mai prelazione. La UAT
// resta il suo container unico fuori conteggio (ratifica 2026-12-31). La
// coesistenza e' possibile perche' la coerenza lane e' del gateway
// (preferLaneInstances in proxy-service.ts, develop 2027-01-01) e il routing
// shell e' per-lane — mai il catchall condiviso, che fonderebbe due shell
// coesistenti in un round-robin frankenstein (stesso router-name = fusione
// del provider docker, misurata nel design).
const HOSTING_DEV_SLOTS = 2;

// The node_modules shadow set of the vite closure — byte-identical to the
// fe-lane compose contract (the image boot chain populates them on first
// boot: pnpm install --frozen-lockfile --filter frontend...).
const HOSTING_NM_SHADOWS = [
  ['fe-nm', 'primebrick-fe-v3/node_modules'],
  ['ws-nm', 'primebrick-workspace/node_modules'],
  ['ui-nm', 'primebrick-v3-ui/node_modules'],
  ['core-nm', 'primebrick-v3-core/node_modules'],
  ['decimal-nm', 'primebrick-decimal/node_modules'],
];

// The mirror — runs INSIDE an ephemeral container: /win is the Windows lane
// checkout read-only (virtiofs), /lane the native volume. Copy what changed,
// delete what vanished, sources only. Single node -e payload because the
// image carries node and nothing else scriptable.
const HOSTING_MIRROR_JS = String.raw`
const { readdirSync, statSync, mkdirSync, copyFileSync, rmSync, utimesSync } = require('node:fs');
const { join } = require('node:path');
const SKIP = new Set(['node_modules', '.git', '_machinery-wt', '.svelte-kit', 'dist']);
function walk(dir, base, out) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(e.name)) continue;
    const abs = join(dir, e.name);
    const rel = base ? base + '/' + e.name : e.name;
    if (e.isDirectory()) walk(abs, rel, out);
    else if (e.isFile()) out.set(rel, statSync(abs));
  }
}
// Parallel worker pool, measured necessity 2026-12-31: every virtiofs op is
// a ~10-17ms round trip and a serial mirror pays it file-by-file — the first
// full sync of a lane measured in tens of minutes. Latency overlaps almost
// perfectly: 24 concurrent copies compress the same wall to minutes. The
// pool is a dumb index pump — correctness lives in the sequential walk.
async function pump(items, width, worker) {
  let i = 0;
  const lanes = Array.from({ length: Math.min(width, items.length) }, async () => {
    while (i < items.length) {
      const cur = items[i++];
      await worker(cur);
    }
  });
  await Promise.all(lanes);
}
const fsp = require('node:fs/promises');
(async () => {
  const src = new Map(); walk('/win', '', src);
  const dst = new Map(); try { walk('/lane', '', dst); } catch {}
  const todo = [];
  let unchanged = 0;
  for (const [rel, st] of src) {
    const cur = dst.get(rel);
    if (cur && cur.size === st.size && Math.abs(cur.mtimeMs - st.mtimeMs) < 2000) { unchanged++; continue; }
    todo.push([rel, st]);
  }
  let copied = 0, copyErr = 0;
  await pump(todo, 24, async ([rel, st]) => {
    try {
      const to = join('/lane', rel);
      mkdirSync(join(to, '..'), { recursive: true });
      await fsp.copyFile(join('/win', rel), to);
      // copyFile does NOT carry mtime — without realigning it every sync
      // would re-copy the world (the incremental key is size+mtime).
      try { utimesSync(to, st.atime, st.mtime); } catch {}
      copied++;
    } catch { copyErr++; }
  });
  let removed = 0;
  for (const rel of dst.keys()) {
    if (!src.has(rel)) { try { rmSync(join('/lane', rel)); removed++; } catch {} }
  }
  console.log('mirror: copied=' + copied + ' removed=' + removed + ' unchanged=' + unchanged + (copyErr ? ' ERRORS=' + copyErr : ''));
  if (copyErr) process.exit(1);
})().catch((e) => { console.error('mirror crash: ' + e.message); process.exit(1); });
`;

// ── hosting uat — la forma produzione del frontend flotta ─────────────────
// Design ratificato utente 2026-12-31 (verbatim in ai-plans/prime-hosting-edge.md):
// UN solo container FE UAT sulla macchina, nome `webapp`, gruppo prime-hosting,
// edge-routed come uat.localhost — mai una porta pubblicata, mai un nome
// anonimo. L'immagine e' l'artefatto production-shape: adapter-node, sorgenti
// COPIATI dentro (mai bind mount), gate chain completa nel build.
//
// Il context di build NASCE qui — assembly in temp dai checkout macchina:
// la fotocopia develop e' la sorgente dottrinale dell'artefatto UAT, stessa
// regola dei brick. Il workspace yaml viene trimmato alla closure frontend
// (misura 2026-12-31: --frozen-lockfile tollera gli importer assenti, il
// lockfile resta byte-onesto per i membri presenti).
// primebrick-v3-sdk non e' nel grafo import del frontend ma la prebuild gate
// chain invoca i suoi tools per path sibling (check-standards/stringify,
// generate:licenses — misurato in package.json): senza i sorgenti sdk il build
// muore nella chain. I tools girano via bun a zero install extra — la forma dev
// lo dimostra a ogni boot.
const UAT_CLOSURE = ['primebrick-fe-v3', 'primebrick-v3-ui', 'primebrick-v3-core', 'primebrick-decimal', 'primebrick-v3-sdk'];
const UAT_COPY_EXCLUDES = new Set([
  'node_modules', '.git', 'dist', '.svelte-kit', 'build', 'test-results',
  'playwright-report', 'temp', '.vite', '.env',
]);

async function cmdHostingUat() {
  const root = machineRoot();
  for (const repo of ['primebrick-workspace', ...UAT_CLOSURE]) {
    if (!existsSync(join(root, repo))) {
      console.error(`RIFIUTO — il checkout macchina ${repo} non esiste in ${root}. La UAT si builda dalla fotocopia develop, mai dalla lane.`);
      process.exit(2);
    }
  }
  const feHead = git(join(root, 'primebrick-fe-v3'), ['rev-parse', '--short', 'HEAD']);
  console.log(`hosting uat — build di primebrick-fe:uat dai checkout macchina (fe-v3 @ ${feHead})`);

  // ── assembly del context ──
  const ctx = join(tmpdir(), 'primebrick-uat-ctx');
  rmSync(ctx, { recursive: true, force: true });
  const wsDir = join(ctx, 'primebrick-workspace');
  mkdirSync(wsDir, { recursive: true });
  for (const f of ['pnpm-lock.yaml', 'package.json', '.npmrc']) {
    const src = join(root, 'primebrick-workspace', f);
    if (existsSync(src)) cpSync(src, join(wsDir, f));
  }
  writeFileSync(
    join(wsDir, 'pnpm-workspace.yaml'),
    '# generato da dev-stack hosting uat — closure frontend soltanto.\n' +
    '# il lockfile pieno resta valido: pnpm tollera gli importer assenti con\n' +
    '# --frozen-lockfile (misurato 2026-12-31, esperimento scratch host).\n' +
    'packages:\n' + UAT_CLOSURE.map((r) => `  - "../${r}"`).join('\n') + '\n',
  );
  for (const repo of UAT_CLOSURE) {
    cpSync(join(root, repo), join(ctx, repo), {
      recursive: true,
      filter: (src) => !UAT_COPY_EXCLUDES.has(src.replace(/\\/g, '/').split('/').pop()),
    });
  }

  // ── build — stream live all'operatore, minuti la prima volta ──
  console.log('docker build in corso (stream live) — la cache rende le corse successive veloci:');
  const build = spawnSync('docker', [
    'build', '--target', 'uat', '-t', 'primebrick-fe:uat',
    '-f', join(ctx, 'primebrick-fe-v3', 'Dockerfile'), ctx,
  ], { stdio: 'inherit', windowsHide: true });
  if (build.status !== 0) {
    console.error(`docker build fallito (exit ${build.status}) — il log sopra e' la diagnosi. Niente e' stato creato.`);
    process.exit(1);
  }

  // ── nascita del container webapp — UN solo container FE UAT, per costruzione ──
  docker(['rm', '-f', 'webapp'], { allowFail: true });
  docker([
    'run', '-d', '--name', 'webapp',
    '--hostname', 'webapp',
    '--restart', 'unless-stopped',
    '--label', 'com.docker.compose.project=prime-hosting',
    '--network', NETWORK,
    // Registrazione edge: uat.localhost serve la shell production. Priority 20 —
    // sopra il catchall dev (10, HostRegexp sulle lane) perche' uat.localhost
    // matcherebbe anche quello, sotto i router api (100) perche' /api+/svc sono
    // del gateway flotta. Go-regexp non ha lookahead: la priorita' e' il meccanismo.
    '--label', 'traefik.enable=true',
    '--label', 'traefik.http.routers.hosting-uat.rule=Host(`uat.localhost`)',
    '--label', 'traefik.http.routers.hosting-uat.priority=20',
    '--label', 'traefik.http.routers.hosting-uat.service=hosting-uat',
    '--label', 'traefik.http.services.hosting-uat.loadbalancer.server.port=3000',
    'primebrick-fe:uat',
  ]);
  console.log(`webapp creato nel gruppo prime-hosting — UN solo container FE UAT sulla macchina.`);
  console.log(`edge: http://uat.localhost:7000 — shell production da adapter-node, /api+/svc al gateway flotta (lancelot).`);
  console.log(`verifica browser: uat.localhost deve risolvere — se manca: dev-stack hosting hosts`);
}

export async function cmdHosting(action, slug, flags) {
  // `--all` e' un flag per costruzione del parser di dev-stack (startsWith
  // '--'): arriva nel Set flags, mai come slug — la pulizia macchina si
  // invoca `hosting stop --all` e sarebbe morta invisibile senza questo
  // rebind (misurato in review pre-commit della wave 2-slot).
  if (slug === '--all' || (flags instanceof Set && flags.has('--all') && action === 'stop')) slug = '--all';
  if (!action || !['dev', 'sync', 'stop', 'status', 'hosts', 'uat'].includes(action)) {
    console.error('uso: dev-stack hosting <dev|sync|stop|status|hosts|uat> [slug]');
    console.error('  dev <slug>   — crea/ricrea webapp-<slug> sulla lane <slug> (legge 2-slot: al piu\' 2 hosting dev concorrenti, la lane in eccesso aspetta — mai omicidio)');
    console.error('  sync <slug>  — rinfresca il volume lane-src dal checkout Windows senza ricreare il container');
    console.error('  stop <slug>  — ferma e rimuove il webapp-<slug> di quella lane (mai i fratelli)');
    console.error('  stop --all   — rimuove TUTTI i webapp-* dev (pulizia macchina livello utente)');
    console.error('  status       — stato dei container hosting (dev + uat) e degli slot');
    console.error('  hosts        — registra <lane>.localhost e uat.localhost nel file hosts di Windows (UAC solo se manca qualcosa)');
    console.error('  uat          — builda primebrick-fe:uat e crea/ricrea il container webapp (gruppo prime-hosting, edge uat.localhost)');
    process.exit(1);
  }

  if (action === 'uat') {
    await cmdHostingUat();
    return;
  }

  if (action === 'hosts') {
    await cmdHosts();
    return;
  }

  if (action === 'status') {
    const devs = hostingDevContainers();
    for (const n of devs) {
      const raw = docker(['inspect', '-f', '{{.State.Status}} since {{.State.StartedAt}}', n], { allowFail: true });
      const labels = docker(['inspect', '-f', '{{index .Config.Labels "traefik.http.routers.hosting-dev.rule"}}', n], { allowFail: true });
      const legacy = (labels ?? '').includes('HostRegexp') ? ' [legacy-catchall — ricreare col machinery nuovo]' : '';
      console.log(`${n}: ${raw ? raw.trim() : 'assente'}${legacy}`);
    }
    if (devs.length === 0) console.log('nessun webapp-<slug> dev presente — dev-stack hosting dev <slug>');
    console.log(`slot dev: ${devs.length}/${HOSTING_DEV_SLOTS} occupati${devs.length >= HOSTING_DEV_SLOTS ? ' — PIENO: le altre lane aspettano' : ` — ${HOSTING_DEV_SLOTS - devs.length} libero/i`}`);
    const uatRaw = docker(['inspect', '-f', '{{.State.Status}} since {{.State.StartedAt}}', 'webapp'], { allowFail: true });
    console.log(uatRaw ? `webapp (UAT): ${uatRaw.trim()}` : 'webapp (UAT): assente — dev-stack hosting uat');
    return;
  }

  // ── stop — scopato per costruzione: sotto coesistenza rimuovere TUTTI i
  // webapp-* sarebbe omicidio cross-lane. `stop <slug>` e' il lifecycle della
  // lane; `stop --all` e' pulizia macchina esplicita livello utente; il bare
  // stop insegna e non tocca nulla.
  if (action === 'stop') {
    if (slug === '--all') {
      for (const n of hostingDevContainers()) docker(['rm', '-f', n], { allowFail: true });
      docker(['rm', '-f', HOSTING_DEV_FOSSIL], { allowFail: true });
      console.log(`webapp-* dev rimossi (pulizia macchina --all) — la shell delle lane non e' servita finche' non rinasci con: dev-stack hosting dev <slug>`);
      return;
    }
    if (!slug) {
      console.error(`RIFIUTO — \`hosting stop\` nudo e' morto con la coesistenza (legge 2-slot, 2027-01-01): rimuoverebbe il frontend delle ALTRE lane.`);
      console.error('usa: dev-stack hosting stop <slug>   — solo il container di quella lane');
      console.error('     dev-stack hosting stop --all   — pulizia macchina esplicita, rimuove tutto');
      console.error('     dev-stack hosting status       — chi occupa gli slot adesso');
      process.exit(1);
    }
    const victim = hostingDevName(slug);
    if (!docker(['inspect', '-f', '{{.Name}}', victim], { allowFail: true })) {
      console.log(`${victim} assente — niente da fare (slot non occupato da '${slug}')`);
      return;
    }
    docker(['rm', '-f', victim], { allowFail: true });
    console.log(`${victim} rimosso — lo slot dev e' libero, la shell di '${slug}' non e' servita finche' non rinasci con: dev-stack hosting dev ${slug}`);
    return;
  }

  if (!slug) {
    console.error(`uso: dev-stack hosting ${action} <slug> — la lane e' obbligatoria`);
    process.exit(1);
  }
  const root = machineRoot();
  const laneRoot = join(root, '_lanes', slug).replace(/\\/g, '/');
  if (!existsSync(join(laneRoot, 'primebrick-fe-v3', 'vite.config.ts'))) {
    console.error(`RIFIUTO — la lane '${slug}' non contiene primebrick-fe-v3 in ${laneRoot}.`);
    process.exit(2);
  }
  if (!docker(['image', 'inspect', 'primebrick-fe:dev'], { allowFail: true })) {
    console.error("immagine 'primebrick-fe:dev' mancante — buildala: docker build --target dev -t primebrick-fe:dev " + join(laneRoot, 'primebrick-fe-v3'));
    process.exit(2);
  }

  // ── la legge dei 2 slot — PRIMA del sync: il rifiuto costa zero, mai un
  // mirror da 60s+ per poi scoprire che la lane deve aspettare. Conteggio =
  // esistenza nel gruppo (ps -a): un container crash-looping brucia risorse
  // peggio di uno sano; il proprio omonimo non conta — ricreare se stessi
  // conserva lo slot che gia' si tiene. Mai omicidio, mai prelazione: chi
  // eccede ASPETTA, e il messaggio nomina chi occupa per il coordinamento
  // tra lane (mai l'utente coordinatore — decisione 2026-12-23).
  if (action === 'dev') {
    const occupants = hostingDevContainers().filter((n) => n !== hostingDevName(slug));
    if (occupants.length >= HOSTING_DEV_SLOTS) {
      console.error(`RIFIUTO — legge 2-slot (emendamento utente 2027-01-01): ${occupants.length}/${HOSTING_DEV_SLOTS} slot dev occupati da [${occupants.join(', ')}] — la lane '${slug}' ASPETTA.`);
      console.error(`nessun container e' stato toccato. Quando uno slot si libera (dev-stack hosting stop <slug-dell'altra-lane> — concordato tra lane) riprova: dev-stack hosting dev ${slug}`);
      console.error('stato attuale: dev-stack hosting status');
      process.exit(2);
    }
  }

  const srcVolume = `primebrick-lane-src-${slug}`;
  docker(['volume', 'create', srcVolume], { allowFail: true });
  for (const [key] of HOSTING_NM_SHADOWS) {
    docker(['volume', 'create', `primebrick-${key}-${slug}`], { allowFail: true });
  }

  // ── sync: Windows checkout → native volume (sources only) ──
  const t0 = Date.now();
  console.log(`hosting sync ${slug}: mirror del checkout Windows nel volume nativo ${srcVolume}`);
  // the mirror run surfaces its own death honestly, measured 2026-12-31:
  // docker() allowFail swallows stderr into a silent null and the first
  // failure class (junk-cache file storms) was invisible — the error text
  // IS the diagnosis, never drop it.
  // MACHINERY.md §7 discipline, violated once and measured in the user's
  // rage 2026-12-31: even ephemeral operations are born NAMED
  // (<lane>-<scopo> attribution) and GROUPED — a random-named container in
  // Docker Desktop is an orphan nobody can attribute, and an unattributed
  // leftover is how machines die. rm -f first: a crashed predecessor must
  // never block the retry.
  docker(['rm', '-f', `hosting-mirror-${slug}`], { allowFail: true });
  let syncOut = null;
  try {
    syncOut = execFileSync('docker', [
      'run', '--rm',
      '--name', `hosting-mirror-${slug}`,
      '--label', `com.docker.compose.project=${HOSTING_GROUP}`,
      '--network', 'none',
      '-v', `${laneRoot}:/win:ro`,
      '-v', `${srcVolume}:/lane:rw`,
      'primebrick-fe:dev',
      'node', '-e', HOSTING_MIRROR_JS,
    ], { encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'], timeout: 1800000, windowsHide: true }).trim();
  } catch (e) {
    console.error(`hosting sync FALLITO (exit ${e.status ?? 'timeout'}) — il volume resta allo stato precedente. Errore:`);
    console.error(String(e.stderr ?? e.message ?? '').trim().split('\n').slice(-8).join('\n'));
    process.exit(1);
  }
  console.log(syncOut.trim());
  console.log(`sync completato in ${Math.round((Date.now() - t0) / 1000)}s`);

  if (action === 'sync') return;

  // ── dev: recreate this lane's hosting container on its own volumes ──
  // Legge 2-slot (emendamento 2027-01-01): la nascita non uccide MAI i
  // fratelli — la coesistenza e' la forma ratificata, il rifiuto a monte e'
  // il solo guardiano. Si rimuove solo il PROPRIO omonimo (ricreazione =
  // lifecycle della lane). Il fossile prime-hosting-dev muore se presente
  // (migrazione della forma v1) — e' nome morto, mai container di una lane.
  const devName = hostingDevName(slug);
  docker(['rm', '-f', devName], { allowFail: true });
  docker(['rm', '-f', HOSTING_DEV_FOSSIL], { allowFail: true });
  const mounts = [
    '-v', `${srcVolume}:/lane:rw`,
    ...HOSTING_NM_SHADOWS.flatMap(([key, rel]) => ['-v', `primebrick-${key}-${slug}:/lane/${rel}:rw`]),
    '-v', 'primebrick-pnpm-store:/root/.local/share/pnpm/store:rw',
  ];
  docker([
    'run', '-d', '--name', devName,
    '--hostname', devName,
    '--restart', 'unless-stopped',
    '--label', `com.docker.compose.project=${HOSTING_GROUP}`,
    '--network', NETWORK,
    ...mounts,
    '-e', 'WORKSPACE_ROOT_IN_CONTAINER=/lane',
    '-e', 'PB_NATIVE_FS=1',
    // store-dir cure (measured live 2026-12-31, plan D1): the workspace
    // .npmrc carries a windows-shaped store-dir that linux reads as
    // RELATIVE — without this env the boot-chain install builds a junk
    // store tree inside the volume and the shared store volume is dead.
    // npm_config_store_dir beats the project npmrc by npm precedence.
    '-e', 'npm_config_store_dir=/root/.local/share/pnpm/store',
    // NO PB_LANE — vite is lane-NEUTRAL in this shape: the pin plugin
    // degrades to a no-op by its own construction, and /api+/svc never
    // reach vite at all because the edge routes them to the lane gateway.
    // API_ORIGIN/PB_BE_URL/DATABASE_URL stay lane-aware per the ratified
    // fe-lane compose contract (infra/docker-compose.fe-lane.yml): the
    // container is recreated per active lane, the predev i18n fallback
    // fetch MUST reach the lane gateway or translations degrade silently.
    '-e', 'API_ORIGIN=http://lancelot-' + slug + ':3001',
    '-e', 'PB_BE_URL=http://lancelot-' + slug + ':3001',
    '-e', 'DATABASE_URL=postgres://primebrick:primebrick_dev@postgres:5432/primebrick',
    // Registration IS these labels — the docker provider reads them and the
    // route lives exactly as long as the container does. Legge 2-slot: il
    // routing e' PER-LANE — router/service omonimi `hosting-dev-<slug>` con
    // Host(`<slug>.localhost`) esatto, MAI il catchall HostRegexp condiviso:
    // sotto coesistenza due container con lo stesso router-name verrebbero
    // FUSI dal provider docker in un unico service round-robin — la shell di
    // una lane servita al browser dell'altra, frankenstein per costruzione.
    // Una lane non hostata non serve nulla: sta aspettando, e il vuoto e'
    // la verita' onesta del suo stato. Priorita' 15 esplicita: batte il
    // catchall legacy dei container pre-wave (10) durante la transizione,
    // resta sotto la shell UAT (20) e i router api di lane (100) che vincono
    // i loro prefix per costruzione.
    '--label', 'traefik.enable=true',
    '--label', `traefik.http.routers.hosting-dev-${slug}.rule=Host(\`${slug}.localhost\`)`,
    '--label', `traefik.http.routers.hosting-dev-${slug}.priority=15`,
    '--label', `traefik.http.routers.hosting-dev-${slug}.service=hosting-dev-${slug}`,
    '--label', `traefik.http.services.hosting-dev-${slug}.loadbalancer.server.port=5173`,
    '--label', `traefik.http.services.hosting-dev-${slug}.loadbalancer.healthcheck.path=/@vite/client`,
    '--label', `traefik.http.services.hosting-dev-${slug}.loadbalancer.healthcheck.interval=10s`,
    '--label', `traefik.http.services.hosting-dev-${slug}.loadbalancer.healthcheck.timeout=3s`,
    'primebrick-fe:dev',
  ]);
  console.log(`${devName} creato nel gruppo ${HOSTING_GROUP} sulla lane '${slug}' — legge 2-slot: mai piu' di 2 hosting dev concorrenti, i fratelli non si toccano.`);
  console.log(`edge: http://${slug}.localhost:7000 — shell da vite, /api+/svc al gateway della lane (lancelot-${slug}).`);
  console.log(`primo boot: la chain installa nei volumi shadow (minuti la prima volta, secondi dopo) — log: dev-stack logs ${devName} --follow`);
}

// ── hosting hosts — la registrazione di risoluzione dei nomi lane ─────────
// Misura fondante (2026-12-31 sera): Windows non risolve <lane>.localhost e
// il browser dell'utente non vede NULLA anche con l'edge verde — pagina di
// errore DNS. Chromium fa eccezione interna per *.localhost, ma il contratto
// copre OGNI browser. Forma: una riga hosts per lane verso 127.0.0.1 in un
// blocco managed riscrivibile. La scrittura esige elevazione — il comando si
// auto-eleva via UAC SOLO quando manca qualcosa; se tutto e' a posto esce 0
// senza mai disturbare l'operatore (idempotente).
export async function cmdHosts() {
  const lanesRoot = 'D:/git/primebrick/_lanes';
  const lanes = readdirSync(lanesRoot, { withFileTypes: true })
    .filter((e) => e.isDirectory() && !e.name.startsWith('_') && !e.name.startsWith('primebrick') && e.name.length <= 12)
    .map((e) => e.name)
    .sort();
  // uat.localhost — the UAT world's own DNS name (design v2, user directive
  // 2026-12-31 notte): not a lane, but a first-class door of the edge.
  if (!lanes.includes('uat')) lanes.push('uat');
  if (lanes.length === 0) {
    console.error('hosting hosts: nessuna lane trovata in ' + lanesRoot);
    process.exitCode = 1;
    return;
  }
  const hostsPath = 'C:/Windows/System32/drivers/etc/hosts';
  let current = '';
  try { current = readFileSync(hostsPath, 'utf8'); } catch { /* unreadable = treated as missing */ }
  const present = (l) => new RegExp(`127\\.0\\.0\\.1[\\t ]+${l}\\.localhost`).test(current);
  const missing = lanes.filter((l) => !present(l));
  if (missing.length === 0) {
    console.log(`hosting hosts: tutte le ${lanes.length} lane risolvono (blocco presente) — niente da fare`);
    return;
  }
  // Modalita' read-only (spec H8): la spec VERIFICA e basta — l'elevazione
  // e' un atto umano singolo, mai innescato da una run automatizzata.
  // Misura 2027-01-01: spec H8 + invocazione manuale in parallelo hanno
  // accodato elevazioni concorrenti che hanno corrotto il file hosts.
  if (process.env.HOSTING_HOSTS_READONLY) {
    console.error(`hosting hosts (read-only): mancano ${missing.length} lane (${missing.join(', ')}) — cura: dev-stack hosting hosts interattivo`);
    process.exitCode = 1;
    return;
  }
  console.log(`hosting hosts: mancano ${missing.length} lane (${missing.join(', ')}) — scrittura elevata, UAC in arrivo`);
  // Zero escape annidati: le entry viaggiano in un file dati, lo ps1 e' statico.
  const tmp = process.env.TEMP ?? 'C:/Windows/Temp';
  // Path temp UNICI per invocazione — misura 2027-01-01: due cmdHosts in
  // corsa concorrente (manuale + spec H8) condividevano i path, il finally
  // di una cancellava il file entries sotto il processo elevato dell'altra
  // e il blocco managed veniva riscritto VUOTO — ogni lane irrisolvibile.
  const uniq = `${process.pid}-${Date.now()}`;
  const entriesPath = join(tmp, `primebrick-hosts-entries-${uniq}.txt`);
  const ps1Path = join(tmp, `primebrick-hosts-write-${uniq}.ps1`);
  writeFileSync(entriesPath, lanes.map((l) => `127.0.0.1\t${l}.localhost`).join('\r\n') + '\r\n');
  const ps1 = [
    `$h='C:/Windows/System32/drivers/etc/hosts'`,
    // Mutex GLOBALE di sistema — il disastro 2027-01-01 e' nato da due
    // elevazioni concorrenti in read-modify-write: una leggeva len=0 mentre
    // l'altra era in mezzo al truncate interno di Set-Content. Il mutex
    // serializza gli scrittori a prescindere da quante invocazioni sono in volo.
    `$mutex = New-Object System.Threading.Mutex($false, 'Global\\PrimebrickHostsWrite')`,
    `$acquired = $false`,
    `try {`,
    `  $acquired = $mutex.WaitOne(60000)`,
    `  if (-not $acquired) { throw 'mutex timeout — altro scrittore hosts in volo' }`,
    // Backup preventivo prima di qualunque write: se qualcosa muore a meta',
    // il ripristino e' una copia. Il file del 2027-01-01 e' stato recuperato
    // solo grazie a una copia esportata prima del disastro.
    `  Copy-Item $h ($h + '.primebrick-bak') -Force`,
    `  $x=Get-Content $h -Raw -ErrorAction SilentlyContinue`,
    `  if ($x -match 'primebrick-lane-edge') {`,
    `    $x = $x -replace '(?s)# primebrick-lane-edge.*?# end primebrick-lane-edge\\r?\\n?', ''`,
    `  }`,
    `  $entries = Get-Content '${entriesPath.replace(/'/g, "''")}' -Raw`,
    `  $nl = [Environment]::NewLine`,
    `  $block = $nl + '# primebrick-lane-edge (managed - dev-stack hosting)' + $nl + $entries + '# end primebrick-lane-edge' + $nl`,
    `  Set-Content -Path $h -Value ($x + $block) -NoNewline`,
    `} finally {`,
    `  if ($acquired) { $mutex.ReleaseMutex() }`,
    `  $mutex.Dispose()`,
    `}`,
  ].join('\r\n');
  writeFileSync(ps1Path, ps1);
  try {
    execFileSync('powershell', ['-NoProfile', '-Command',
      `Start-Process powershell -Verb RunAs -Wait -WindowStyle Hidden -ArgumentList '-NoProfile','-ExecutionPolicy','Bypass','-File','${ps1Path}'`],
      { stdio: 'inherit', timeout: 300000, windowsHide: true });
  } finally {
    try { rmSync(ps1Path); } catch { /* temp residue is benign */ }
    try { rmSync(entriesPath); } catch { /* temp residue is benign */ }
  }
  let after = '';
  try { after = readFileSync(hostsPath, 'utf8'); } catch { /* unreadable */ }
  const stillMissing = lanes.filter((l) => !after.includes(`${l}.localhost`));
  if (stillMissing.length > 0) {
    console.error(`hosting hosts: FALLITO — mancano ancora ${stillMissing.join(', ')} (UAC negato?)`);
    process.exitCode = 1;
    return;
  }
  console.log(`hosting hosts: ${lanes.length} lane registrate — i browser risolvono <lane>.localhost:7000 da ora`);
}
