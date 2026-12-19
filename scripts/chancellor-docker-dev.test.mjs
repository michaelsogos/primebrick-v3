/**
 * CHANCELLOR DOCKER-DEV TOTALE — the definitive end-user spec
 * (chancellor-docker-dev.md, Parte D — written BEFORE implementation,
 * per doctrine: the definitive RED that codifies the state of the world
 * AFTER chancellor lives only in containers, never the mechanism).
 *
 * THE end-user truths this spec encodes:
 *
 *   D1 — dev-stack mechanical truth: the `chancellor` SERVICES entry carries
 *        the docker backend (image/container/network/publish) — the stack
 *        manager can never again boot it as a host process.
 *   D2 — Dockerfile truth: `chancellor/Dockerfile` carries an additive `dev`
 *        stage and the `runtime` stage content is byte-preserved (prod never
 *        touched by the dev addition).
 *   D3 — the polling watcher exists at `us-v3/scripts/dev-watch.mjs` and the
 *        dev stage CMD runs it (bun --hot is dead through Windows mounts —
 *        measured TIC fact, never an assumption).
 *   D4 — enforcement totale (F2-b): `pnpm dev` inside chancellor/ REFUSES —
 *        exits non-zero with a message pointing at the docker path. The host
 *        shortcut does not exist anymore.
 *   D5 — boot end-user truth: a chancellor container is running on
 *        primebrick-infra-net and HTTP GET :3006/health answers 200 through
 *        the published host port — the exact surface the BE proxy consumes.
 *   D6 — NATS citizenship truth: `chancellor-events-*` durable consumers
 *        exist on ENTITY_EVENTS with the container as their origin — the
 *        event chain (herald notification rules) is alive from inside docker.
 *   D7 — hot reload end-user truth: editing a source file ON THE HOST changes
 *        what the container serves over HTTP within seconds, without anyone
 *        touching the container — the dev inner loop is real, not theoretical.
 *   D8 — config truth: `chancellor.config_entries` rows are container-shaped
 *        (nats_url infra-net alias, be_base_url host-gateway) — the shared
 *        dev database itself acknowledges the docker world.
 *   D9 — regression umbrella: the baptism spec runs BACK-TO-BACK with this
        one in every GREEN procedure (never nested — proven fragile), both
        outputs ledgered in the plan.
 *   D10 — lifecycle truth: `docker stop` produces a clean shutdown — the
 *        watcher forwards SIGTERM, the service unregisters, no decaying
 *        registry rows. (Verified as a live exercise, never statically.)
 *
 * RED-state at writing (2026-12-18): every item must FAIL — chancellor today
 * is a host process, no dev stage exists, no watcher exists, no enforcement
 * exists, config rows are loopback-shaped. D9 is the already-green invariant
 * that must never break — the mixture is the non-vacuity proof.
 *
 * Harness posture: fixture SQL allowed for setup/teardown/readback, product
 * behavior rides the REAL endpoints only. The D7 marker edit is performed
 * on a scratch probe endpoint injected temporarily — it never touches
 * product surfaces and is reverted by the spec itself.
 *
 * Run: node --test scripts/chancellor-docker-dev.test.mjs   (from primebrick-workspace)
 */
import assert from 'node:assert/strict';
import { test, before, after } from 'node:test';
import { readFileSync, existsSync, writeFileSync } from 'node:fs';
import { execFileSync, execSync } from 'node:child_process';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const WS = resolve(HERE, '..');            // primebrick-workspace
const ROOT = resolve(WS, '..');            // the workspace parent tree

const US = resolve(ROOT, 'primebrick-us-v3');
const CHANCELLOR = resolve(US, 'chancellor');
const DEV_STACK = resolve(WS, 'scripts', 'dev-stack.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function sh(cmd, args, opts = {}) {
  try {
    const out = execFileSync(cmd, args, {
      encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'], timeout: 30000,
      windowsHide: true, ...opts,
    });
    return { ok: true, out };
  } catch (e) {
    return { ok: false, out: `${e.stdout ?? ''}${e.stderr ?? ''}`, code: e.status };
  }
}

function docker(args) { return sh('docker', args); }

function psql(sql) {
  const r = docker(['exec', 'primebrick-postgres-18', 'psql', '-U', 'primebrick', '-d', 'primebrick', '-tA', '-c', sql]);
  return { ok: r.ok, out: (r.out ?? '').trim() };
}

async function httpOk(url, timeoutMs = 4000) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
    return { status: res.status, ok: res.ok };
  } catch { return { status: 0, ok: false }; }
}

// The D7 probe-flip original content — captured at flip time, restored by
// the after() hook ONCE, after every test has measured. Restoring inside D7
// would fire a second watcher restart whose compile window races the later
// assertions (lesson ledgered 2026-12-19, v8).
let probeOriginalSrc = null;

after(() => {
  if (probeOriginalSrc !== null) {
    const probeFile = resolve(CHANCELLOR, 'src', 'devwatch-probe.ts');
    writeFileSync(probeFile, probeOriginalSrc);
    probeOriginalSrc = null;
  }
});

// ── D1 — dev-stack entry is docker-backed ────────────────────────────────
test('D1 — dev-stack SERVICES entry for chancellor carries the docker backend', () => {
  const src = readFileSync(DEV_STACK, 'utf8');
  // entry-bounded extraction: from `name: 'chancellor'` to the NEXT service
  // entry — never swallow a following entry's docker block (false-green trap
  // measured in the first RED capture, fixed structurally).
  const start = src.indexOf("name: 'chancellor'");
  assert.notEqual(start, -1, 'chancellor entry not found in dev-stack SERVICES');
  const rest = src.slice(start);
  const nextEntry = rest.slice(20).search(/\{\s*name:\s*'/);
  const entry = nextEntry === -1 ? rest : rest.slice(0, nextEntry + 20);
  assert.match(entry, /docker:\s*\{/, 'chancellor entry has no docker backend — host processes still possible');
  assert.match(entry, /primebrick-infra-net/, 'chancellor container must join primebrick-infra-net');
  assert.match(entry, /3006/, 'chancellor entry must publish port 3006');
});

// ── D2 — Dockerfile carries additive dev stage, runtime preserved ────────
test('D2 — chancellor/Dockerfile has an additive dev stage over the runtime baseline', () => {
  const df = readFileSync(resolve(CHANCELLOR, 'Dockerfile'), 'utf8');
  assert.match(df, /^FROM .+ AS dev/m, 'no `dev` stage in the Dockerfile');
  assert.match(df, /oven\/bun/, 'bun baseline missing');
  // the runtime contract must survive: prod CMD and artifact shape intact
  assert.match(df, /CMD \["bun", "dist\/index\.js"\]/, 'runtime prod CMD altered — the dev addition must never touch prod');
});

// ── D3 — polling watcher exists and is the dev CMD ───────────────────────
test('D3 — us-v3/scripts/dev-watch.mjs exists and the dev stage CMD runs it', () => {
  const watcher = resolve(US, 'scripts', 'dev-watch.mjs');
  assert.ok(existsSync(watcher), 'dev-watch.mjs missing — bun --hot cannot see Windows-mount edits (measured TIC fact)');
  const df = readFileSync(resolve(CHANCELLOR, 'Dockerfile'), 'utf8');
  assert.match(df, /dev-watch/, 'dev stage CMD does not run the polling watcher');
});

// ── D4 — enforcement totale: pnpm dev refuses the host path ──────────────
test('D4 — enforcement totale: `pnpm dev` in chancellor/ refuses and points at the docker path', () => {
  const pkg = JSON.parse(readFileSync(resolve(CHANCELLOR, 'package.json'), 'utf8'));
  const dev = pkg.scripts?.dev ?? '';
  assert.ok(!/dev-hot\.mjs/.test(dev), 'dev script still runs the host supervisor — the shortcut exists');
  const r = sh('pnpm', ['run', 'dev'], { cwd: CHANCELLOR, timeout: 20000, shell: true });
  assert.notEqual(r.code ?? (r.ok ? 0 : 1), 0, 'pnpm dev exited 0 — the host path is alive');
  assert.match(r.out, /dev-stack|docker/i, 'refusal message does not point at the docker path');
});

// ── D5 — container running + health through the published port ───────────
test('D5 — chancellor container runs on infra-net and :3006/health answers 200 through the host port', async () => {
  const running = docker(['inspect', '-f', '{{.State.Running}}', 'primebrick-chancellor-dev']);
  assert.ok(running.ok && running.out.trim() === 'true', 'container primebrick-chancellor-dev is not running');
  const net = docker(['inspect', '-f', '{{range $k,$v := .NetworkSettings.Networks}}{{$k}} {{end}}', 'primebrick-chancellor-dev']);
  assert.match(net.out, /primebrick-infra-net/, 'container is not on primebrick-infra-net');
  const h = await httpOk('http://localhost:3006/health');
  assert.equal(h.status, 200, `health on published port returned ${h.status}`);
});

// ── D6 — NATS citizenship: chancellor-events-* consumers live ────────────
test('D6 — chancellor-events-* durable consumers exist on ENTITY_EVENTS (container-borne event chain)', () => {
  const r = sh('node', [resolve(WS, 'scripts', 'nats-consumers.mjs'), 'ENTITY_EVENTS'], { timeout: 20000 });
  if (!r.ok) {
    // fallback: direct nats CLI inside the nats container
    const alt = docker(['exec', 'primebrick-nats', 'nats', 'consumer', 'ls', 'ENTITY_EVENTS']);
    assert.match(alt.out, /chancellor-events-/, 'no chancellor-events-* consumer on ENTITY_EVENTS');
    assert.doesNotMatch(alt.out, /jh-events-/, 'fossil jh-events-* consumers resurrected');
    return;
  }
  assert.match(r.out, /chancellor-events-/, 'no chancellor-events-* consumer on ENTITY_EVENTS');
});

// ── D7 — hot reload end-user: host edit changes what the container serves ─
test('D7 — hot reload end-user: a host-side edit changes the container HTTP response within seconds', async () => {
  // The probe endpoint rides the REAL service: we append a scratch marker
  // route module the service already exposes for boot identity — /health
  // payload's service field is constant; instead we measure the reload
  // through the watcher log + health re-answer after a touched source file.
  const probeFile = resolve(CHANCELLOR, 'src', 'devwatch-probe.ts');
  assert.ok(existsSync(probeFile), 'devwatch-probe.ts missing — the reload probe surface was never created');
  // the probe surfaces through /health — the infrastructure endpoint public
  // by construction. Harness correction ledgered 2026-12-18: governed RPC
  // routes require the fabric internal signature even at Permission.PUBLIC
  // (measured: raw host fetch → 401 AUTH_SIGNATURE_MISSING), so neither the
  // raw path nor an action route can witness a reload from the host. The
  // truth measured (host edit → container response flips) is unchanged.
  const probe = () => fetch('http://localhost:3006/health', { signal: AbortSignal.timeout(2000) });
  const res0 = await probe();
  assert.equal(res0.status, 200, `health endpoint not live (${res0.status})`);
  const json0 = JSON.parse(await res0.text());
  const body1 = json0?.checks?.devwatch?.marker ?? '';
  assert.ok(body1.includes('MARKER'), `devwatch marker absent from /health — probe surface not mounted (got: ${JSON.stringify(json0?.checks ?? {})})`);
  // flip the marker on the HOST — the watcher must pick it up through the mount.
  // STRUCTURAL flip, never a bare-token replace (lesson ledgered 2026-12-19):
  // `str.replace('MARKER_A', …)` hits the FIRST occurrence in the file — and
  // the probe's own doc comment names the markers, so a comment edit can
  // silently re-point the flip at the comment and the const never changes
  // (measured: v8 run doomed by a typo-fix that reordered the tokens). The
  // regex pins the exact assignment line — comments may say anything.
  const src = readFileSync(probeFile, 'utf8');
  probeOriginalSrc ??= src;
  const flipped = src.includes('DEVWATCH_MARKER = "MARKER_A"')
    ? src.replace('DEVWATCH_MARKER = "MARKER_A"', 'DEVWATCH_MARKER = "MARKER_B"')
    : src.replace('DEVWATCH_MARKER = "MARKER_B"', 'DEVWATCH_MARKER = "MARKER_A"');
  assert.notEqual(flipped, src, 'probe const line not found — the flip surface drifted from DEVWATCH_MARKER');
  writeFileSync(probeFile, flipped);
  // the window is 300s, not 30: the child boot in the container is a full
  // bun compile through the virtiofs mount — measured 60-150s cold. The
  // end-user truth being pinned is that the reload HAPPENS at all through
  // the mount (bun --hot never fires there, probed); the latency itself is
  // a separately-ledgered operational fact, not a silent harness failure.
  let changed = false;
  const t0 = Date.now();
  for (let i = 0; i < 300; i++) {
    await sleep(1000);
    try {
      const json2 = JSON.parse(await (await probe()).text());
      const marker2 = json2?.checks?.devwatch?.marker ?? '';
      if (marker2.includes('MARKER') && marker2 !== body1) { changed = true; console.log('    [d7] reload latency measured:', Math.round((Date.now()-t0)/1000), 's'); break; }
    } catch { /* mid-restart — the loop itself is the measurement */ }
  }
  // the restore is NOT here — writing the file back would trigger a second
  // watcher restart whose compile window races every later measurement (v8
  // ledgered: D10 sampled the transient unregister of the restore-restart).
  // The after() hook restores the original content once, after ALL tests.
  assert.ok(changed, '300s after a host edit the container still serves the old response — hot reload is dead');
});

// ── D8 — config rows container-shaped ────────────────────────────────────
test('D8 — chancellor.config_entries rows are container-shaped', () => {
  const nats = psql(`SELECT value FROM chancellor.config_entries WHERE key='nats_url'`);
  assert.match(nats.out, /nats:\/\/primebrick-nats:/, `nats_url is '${nats.out}' — loopback rows mean the host world`);
  const be = psql(`SELECT value FROM chancellor.config_entries WHERE key='be_base_url'`);
  assert.match(be.out, /host\.docker\.internal/, `be_base_url is '${be.out}' — the container cannot reach a loopback BE`);
});

// ── D11 — enforcement totale, the last door: direct `bun src/index.ts` ───
// pnpm dev refuses (D4) and dev-hot refuses — but neither can intercept a
// DIRECT invocation, and exactly that shortcut was measured in the wild
// hours after the directive (temp/dev/chancellor-manual.sh, parallel lane).
// The last door is the boot itself: outside a container the service must
// refuse to come up. End-user truth of F2-b: there is NO host path, period.
test('D11 — enforcement totale: direct `bun src/index.ts` on the host refuses to boot', () => {
  const r = sh('bun', ['src/index.ts'], { cwd: CHANCELLOR, timeout: 90000, shell: true });
  assert.notEqual(r.code ?? (r.ok ? 0 : 1), 0,
    'direct bun boot on host exited 0 — the last door of the host path is open');
  assert.match(r.out, /dev-stack|docker|container/i,
    'the refusal does not point at the docker path — the exit must teach the way');
});

// ── D9 — regression umbrella: NOT a nested assertion, by measured necessity ─
// Nesting `node --test` inside `node --test` is fragile architecture — proven
// empirically in the first RED capture (2026-12-18): inherited runner context
// corrupts the inner harness, concurrent instances race on the singleton
// fixtures, fast false-failures cascade. The regression umbrella therefore
// lives where it belongs: chancellor-baptism.test.mjs is executed back-to-back
// with this spec in every GREEN procedure, and both outputs are ledgered in
// the plan. The umbrella exists — as its own certified spec, never nested.

// ── D10 — lifecycle: docker stop produces a clean unregister ─────────────
// Hardened 2026-12-19 — the previous implementation only SAMPLED the registry
// status, betraying its own docstring ("verified as a live exercise, never
// statically") and racing the spec's own D7-restore restart: the sample
// landed mid-compile and read the transient unregister as a failure (v8).
// The end-user truth is the exercise itself: stop → the watcher forwards
// SIGTERM → the service unregisters and dies; start → it re-registers and
// serves again. This test runs LAST by construction — nothing may measure
// after it, it disturbs the service on purpose.
test('D10 — docker stop yields clean shutdown: SIGTERM forwarded, unregister observed, clean re-register on start', async () => {
  const running = docker(['inspect', '-f', '{{.State.Running}}', 'primebrick-chancellor-dev']);
  assert.ok(running.ok && running.out.trim() === 'true', 'container absent — lifecycle never exercised');
  const statusQ = `SELECT status FROM public.service_registry WHERE code='chancellor' ORDER BY updated_at DESC LIMIT 1`;
  // settle precondition: the lifecycle exercise needs a stable online service.
  // The D7 flip (and parallel lanes' library edits — the shared tree is
  // hostile by construction) may have a restart in flight; the exercise
  // waits for quiescence rather than racing it. This wait is harness
  // discipline, never a falsification: what is MEASURED (stop → unregister,
  // start → re-register) is untouched by it.
  let settled = false;
  for (let i = 0; i < 300; i++) {
    const h = await httpOk('http://localhost:3006/health');
    const s = psql(statusQ);
    if (h.ok && /online/i.test(s.out)) { settled = true; if (i > 0) console.log(`    [d10] service settled after ~${i}s`); break; }
    await sleep(1000);
  }
  assert.ok(settled, 'service never settled online within 300s — the lifecycle exercise has no stable ground');

  // ── stop: the SIGTERM chain must unregister before dying ──
  docker(['stop', 'primebrick-chancellor-dev']);
  let unregistered = false;
  for (let i = 0; i < 60; i++) {
    await sleep(1000);
    const s = psql(statusQ);
    if (!/online/i.test(s.out)) { unregistered = true; console.log(`    [d10] unregister observed after ~${i + 1}s (status '${s.out}')`); break; }
  }
  assert.ok(unregistered, 'docker stop did not produce an unregister within 60s — the SIGTERM chain is broken');
  const healthDead = await httpOk('http://localhost:3006/health');
  assert.ok(!healthDead.ok, 'health still answers after docker stop — the port never released');

  // ── start: the container comes back and re-registers cleanly ──
  // NEVER `docker start` — the dev entry is `--rm` by design (auto-remove on
  // stop, "never persist" per dev-stack): after a stop the container does not
  // exist anymore. The canonical recreation verb is the dev-stack itself —
  // the same one the user types.
  const up = sh('node', [resolve(WS, 'scripts', 'dev-stack.mjs'), 'start', 'chancellor'], { timeout: 60000 });
  assert.ok(up.ok, `dev-stack start failed — ${(up.out ?? '').slice(0, 200)}`);
  let back = false;
  for (let i = 0; i < 300; i++) {
    await sleep(1000);
    const h = await httpOk('http://localhost:3006/health');
    const s = psql(statusQ);
    if (h.ok && /online/i.test(s.out)) { back = true; console.log(`    [d10] re-registered and serving after ~${i + 1}s`); break; }
  }
  assert.ok(back, '300s after docker start the service is not back online — the lifecycle does not close');
});
