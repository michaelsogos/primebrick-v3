/**
 * SPEC — cold-start dev mount performance (slice L1.PERF, piano
 * ai-definitiva-cerebellum.md). End-user contract, never mechanism:
 *
 *   G1 — a user who arrives AFTER the dev server's warmup has completed
 *        mounts the heaviest page (the agentic assistant — full shell +
 *        remote chunk chain) at essentially the warm-server cost: arm-vs-arm
 *        comparative, noise-cancelled (absolute budgets are unmeasurable
 *        under parallel-lane machine load — control-measured 2026-12-17:
 *        even a fully warm server mounted in 19s under load). G1a counts
 *        transforms firing during the first mount (deterministic); G1b
 *        compares the two mount arms (perceptual).
 *   G2 — the warmup itself completes within WARMUP_WINDOW_MS of server
 *        readiness — the protection window is bounded, otherwise G1 is
 *        vacuous (a user arriving earlier would still pay the cold cost).
 *   G3 — regression sentinel: the login chain, already warmup-covered
 *        before this slice, stays warm — interactive login form under
 *        LOGIN_BUDGET_MS on a cold browser.
 *
 * Harness honesty notes:
 *   - the probe is the REAL vite CLI of fe-v3 spawned as a child process
 *     on probe port 5199 — identical config, identical transform pipeline.
 *     A fresh process is ALWAYS truly cold: vite's transform cache is
 *     in-memory per server instance. The dep-cache is content-hashed and
 *     config-identical, so it is validated-reused, never re-optimized.
 *   - warmup completion is detected empirically: vite:transform debug
 *     output must go quiet for QUIET_MS after activity — the recursive
 *     preTransformRequests crawl exhausts the static graph and the
 *     pipeline falls silent. Works in both states: RED (only the small
 *     login chain warms, quick quiet, measurement still cold) and GREEN
 *     (the full graph churns for a bounded window, then quiet).
 *   - the browser is a fresh context with no cache reuse — the true
 *     first-load condition.
 *
 * Runs standalone: node --test scripts/fe-cold-mount-perf.test.mjs
 * NOT part of the fe e2e suite — cross-repo live-stack performance
 * contract (precedent: herald-s1, vault-m10 workspace specs).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { mintEphemeralAdminActor, destroyEphemeralActor } from './test-auth-actor.mjs';

const FE_ROOT = 'D:/git/primebrick/primebrick-fe-v3';
const PROBE_PORT = 5199;
const BASE = `http://127.0.0.1:${PROBE_PORT}`;

const WARMUP_WINDOW_MS = 240000; // 4 min bounded protection window from server-ready
const LOGIN_BUDGET_MS = 5000;
const QUIET_MS = 6000;           // transform-log silence that signals warmup exhaustion
const WARMUP_DEADLINE_MS = WARMUP_WINDOW_MS + 120000; // hard cap before declaring no-warmup

// playwright lives in fe-v3's node_modules — resolve the toolchain of the
// target repo, never a duplicated install.
const feRequire = createRequire(FE_ROOT + '/package.json');
const { chromium } = feRequire('@playwright/test');

async function waitServerReady() {
  for (let i = 0; i < 150; i++) {
    try {
      const res = await fetch(`${BASE}/login`, { signal: AbortSignal.timeout(3000) });
      if (res.status > 0) return true;
    } catch { /* not up yet */ }
    await new Promise((r) => setTimeout(r, 2000));
  }
  return false;
}

test('L1.PERF — cold dev server, first real page mount inside the perceptual budget after warmup', async (t) => {
  // ── spawn the probe: the real vite CLI, real config, real cold cache ──
  let lastTransformAt = 0;
  let sawTransform = false;
  const child = spawn(
    process.execPath,
    ['node_modules/vite/bin/vite.js', '--port', String(PROBE_PORT), '--strictPort', '--host', '127.0.0.1'],
    {
      cwd: FE_ROOT,
      env: { ...process.env, DEBUG: 'vite:transform', FORCE_COLOR: '0' },
      stdio: ['ignore', 'pipe', 'pipe'],
    },
  );
  const onData = (buf) => {
    if (buf.toString().includes('vite:transform')) {
      sawTransform = true;
      lastTransformAt = Date.now();
    }
  };
  child.stdout.on('data', onData);
  child.stderr.on('data', onData);
  t.after(() => {
    try { spawn('taskkill', ['/T', '/F', '/PID', String(child.pid)]); } catch { /* best effort */ }
  });

  assert.ok(await waitServerReady(), 'probe vite must answer on 5199');
  const readyAt = Date.now();

  // ── warmup completion: measured, never inferred ────────────────────────
  // The first design inferred completion from transform-log silence — proven
  // a false positive in the first GREEN attempt (2026-12-17): a single heavy
  // file blocking the pipeline for >QUIET_MS fakes exhaustion mid-crawl
  // (quiet detected at 6.1s while the graph was still mostly cold). Silence
  // is inference; the honest signal is MEASURED warmth: sentinel modules
  // spanning the graph must serve fast. A slow sentinel means transforms
  // are still pending — the fetch itself warms the straggler it finds, so
  // the loop is self-correcting and convergence is eventual by construction.
  const SENTINELS = [
    '/src/routes/(app)/%5B...path%5D/+page.svelte',
    '/src/lib/entity-form/EntityFormPage.svelte',
    '/@fs/D:/git/primebrick/primebrick-v3-ui/src/lib/index.ts',
    '/@fs/D:/git/primebrick/primebrick-v3-ui/src/lib/components/ai-chat/conversation/conversation-content.svelte',
  ];
  const SENTINEL_FAST_MS = 150; // a warm transform-cache hit serves in single/low-double digit ms
  let warmupDoneAt = 0;
  let convergenceRounds = 0;
  const warmupStart = Date.now();
  while (Date.now() - warmupStart < WARMUP_DEADLINE_MS) {
    convergenceRounds++;
    let allFast = true;
    for (const url of SENTINELS) {
      const st0 = Date.now();
      let status = 0;
      try {
        const res = await fetch(BASE + url, { signal: AbortSignal.timeout(20000) });
        status = res.status;
      } catch { /* server busy — counts as cold */ }
      // a fast 404 would be VACUOUS warmth — the sentinel must prove the
      // module actually transformed (200), never just answered quickly.
      if (status !== 200 || Date.now() - st0 > SENTINEL_FAST_MS) allFast = false;
    }
    if (allFast) { warmupDoneAt = Date.now(); break; }
    await new Promise((r) => setTimeout(r, 5000));
  }
  console.log(`sentinel convergence rounds: ${convergenceRounds}`);
  assert.ok(warmupDoneAt > 0, `warmup never converged within the deadline — sentinels still cold after ${WARMUP_DEADLINE_MS / 1000}s`);

  // G2 — bounded protection window
  const warmupDuration = warmupDoneAt - readyAt;
  console.log(`warmup window measured: ${(warmupDuration / 1000).toFixed(1)}s`);
  assert.ok(
    warmupDuration <= WARMUP_WINDOW_MS,
    `G2 — warmup must complete within ${WARMUP_WINDOW_MS / 1000}s of ready (took ${(warmupDuration / 1000).toFixed(1)}s) — a longer window leaves the morning user unprotected`,
  );

  // ── the end-user measurement: cold browser, login, navigate, mount ─────
  const actor = await mintEphemeralAdminActor('perf_probe');
  t.after(async () => { try { await destroyEphemeralActor('perf_probe'); } catch { /* best effort */ } });
  const browser = await chromium.launch();
  t.after(async () => { try { await browser.close(); } catch { /* best effort */ } });
  const ctx = await browser.newContext();
  const page = await ctx.newPage();

  // G3 — login chain sentinel
  const loginT0 = Date.now();
  await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('input[type="password"]', { timeout: 30000 });
  const loginInteractive = Date.now() - loginT0;
  console.log(`login interactive: ${loginInteractive}ms`);
  assert.ok(loginInteractive <= LOGIN_BUDGET_MS, `G3 — login chain sentinel (took ${loginInteractive}ms)`);

  await page.fill('input[type="text"]', actor.username);
  await page.fill('input[type="password"]', actor.password);
  await page.click('button[type="submit"]');
  await page.waitForURL((u) => !u.pathname.startsWith('/login'), { timeout: 30000 }).catch(() => {});
  const dismiss = page.locator('[data-testid="auth-method-enforcer-dismiss-button"]');
  if (await dismiss.count()) await dismiss.click().catch(() => {});

  // G1 — THE contract, noise-cancelled by construction ─────────────────────
  // Control measurement (2026-12-17): under parallel-lane machine load even
  // a FULLY WARM server mounted in 19s — an absolute timing budget is
  // unmeasurable noise here. The honest end-user contract is therefore
  // comparative: arm 1 = first mount after warmup completes; arm 2 = the
  // SAME page reloaded immediately after, when the server is warm BY
  // DEFINITION (arm 1 itself completed any straggler). Both arms share the
  // machine conditions — noise cancels. In the defect state arm 1 pays the
  // full cold transform cost (measured 30-50s vs warm single-digit seconds,
  // ratio 3-10x); fixed, the arms converge. G1a adds the deterministic
  // noise-free arm: transforms firing DURING arm 1 — countable evidence
  // that warmup left work undone, independent of machine speed.
  const measureMount = async () => {
    const t0 = Date.now();
    let transformsDuring = 0;
    const countListener = (buf) => { if (buf.toString().includes('vite:transform')) transformsDuring++; };
    child.stdout.on('data', countListener);
    child.stderr.on('data', countListener);
    await page.goto(`${BASE}/system/ai/assistant`, { waitUntil: 'domcontentloaded' });
    let ms = -1;
    for (let i = 0; i < 150; i++) {
      await page.waitForTimeout(500);
      // the MFA-enforcer dialog is part of the real user flow — dismissing it
      // is what the user does; it must not masquerade as a mount failure.
      const enforcer = page.locator('[data-testid="auth-method-enforcer-dismiss-button"]');
      if (await enforcer.count()) await enforcer.click().catch(() => {});
      const mounted = await page.evaluate(() => !!document.querySelector('[data-testid="agentic-page"]'));
      if (mounted) { ms = Date.now() - t0; break; }
    }
    child.stdout.off('data', countListener);
    child.stderr.off('data', countListener);
    return { ms, transformsDuring };
  };

  const arm1 = await measureMount();
  assert.ok(arm1.ms > 0, 'the assistant page must mount at all — regression guard, never just timing');
  const arm2 = await measureMount();
  assert.ok(arm2.ms > 0, 'the assistant page must mount on reload — regression guard');
  console.log(`arm1 (post-warmup first mount): ${arm1.ms}ms, transforms during: ${arm1.transformsDuring}`);
  console.log(`arm2 (warm-by-definition reload): ${arm2.ms}ms, transforms during: ${arm2.transformsDuring}`);

  const ratio = arm1.ms / arm2.ms;
  console.log(`cold/warm ratio: ${ratio.toFixed(2)}`);
  assert.ok(
    arm1.transformsDuring <= 150,
    `G1a — ${arm1.transformsDuring} transforms fired DURING the user's first mount — warmup left the graph incomplete: the user pays compilation with their waiting time (deterministic count, noise-free)`,
  );
  assert.ok(
    arm1.ms <= arm2.ms * 2 + 2000,
    `G1b — first mount ${arm1.ms}ms vs warm reload ${arm2.ms}ms — the cold-first-load penalty exceeds 2x the warm truth: the morning user still stares at the skeleton`,
  );
});
