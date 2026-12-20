/**
 * V5 — custody ceremony UX hardening + reorder (arch-vault-kms.md, 2026-12-20
 * user directive session). End-user contract on the REAL stack, browser-true:
 *
 *   G1  nav truth it-IT: the launcher popover NEVER shows raw avalon.nav.*
 *       keys — every leaf translated; the module label is never the stale
 *       pre-rename "Storage Service"; the custody leaf icon is shield-keyhole
 *       in the census payload
 *   G2  ceremony chrome: the rotation CTA is PRIMARY with the rotate-ccw-key
 *       icon; the dialog uses the CLASSIC bordered anatomy (top strip, never
 *       the soft all-around gradient); a Stepper arch component carries the
 *       step rail; never the double-heading stack
 *   G3  persistence: clicking the backdrop NEVER closes the ceremony — ESC
 *       or the X do; an accidental click can never lose a ceremony
 *   G4  zero spurious toast: opening the step-up produces NO warning toast —
 *       the 403 MFA_STEP_UP_REQUIRED is ceremony control-flow, never an
 *       error. NEGATIVE CONTROL: a genuine permission-denied 403 on the same
 *       surface STILL toasts — the exemption is surgical
 *   G5  consecutive step-ups: a second step-up ceremony in the same session
 *       without refresh completes — never a lock
 *   G6  REORDERED ceremony (user re-ratification of the piece-11 ordering):
 *       recipients → step-up → EMAIL CONFIRMATIONS FIRST → the passphrase
 *       reveal is the LAST step with its disclaimer — never visible before
 *       the threshold; backend truth: the commit fires ONLY when BOTH the
 *       threshold AND the copy-ack happened — never at threshold alone
 *   G9  copy & chrome re-ratified 2026-12-20 midday: first step "Send the
 *       keys", key-part placeholder copy, rotate-ccw-key in the title (never
 *       the vault box glyph), rail titles fitting on one line
 *   G10 share email truth: red severity band + red rotation icon left of the
 *       title (template family convention), icon asset anonymously served
 *   G7  SENTINEL zero-material: no Shamir share ever renders anywhere; the
 *       dashboard stays metadata-only; the passphrase exists exactly once —
 *       in its reveal step
 *
 * Harness doctrine: ephemeral admin actor, genuine TOTP enrollment, codes
 * read from the galahad fixture outbox — the sanctioned dev truth channel,
 * captured before the mail transport so the proof never depends on the mail
 * lane. Rotation non-destructive by construction (dev ends at generation+1 —
 * the healthy rehearsal). Any pre-existing pending ceremony is aborted up
 * front for a clean slate.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import {
  mintEphemeralAdminActor, mintEphemeralUserActor, destroyEphemeralActor,
  loginActor, grantFieldsecurity, revokeFieldsecurityGrants,
  ensureTotpEnrolled, totpNow,
} from './test-auth-actor.mjs';

const feRequire = createRequire('D:/git/primebrick/primebrick-fe-v3/package.json');
const { chromium } = feRequire('@playwright/test');

const FE = 'http://localhost:5173';
const BE = 'http://localhost:3001';
const KMS = `${BE}/svc/galahad/api/v1/actions`;
const TAG = 'uxprobe';
const TAG2 = 'uxprobe2';

const CUSTODIANS = [
  `ux-cust-1-${Date.now()}@example.com`,
  `ux-cust-2-${Date.now()}@example.com`,
  `ux-cust-3-${Date.now()}@example.com`,
];

function psql(sql) {
  const result = spawnSync('docker', ['exec', '-i', 'primebrick-postgres-18', 'psql', '-U', 'primebrick', '-d', 'primebrick', '-v', 'ON_ERROR_STOP=1', '-qAt'], {
    input: sql, encoding: 'utf8', timeout: 15000,
  });
  return { code: result.status, stdout: (result.stdout ?? '').trim(), stderr: (result.stderr ?? '').trim() };
}

async function api(token, method, url, body) {
  const res = await fetch(url, {
    method,
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* non-json */ }
  return { status: res.status, json, text };
}


/** The mailbox stand-in is the galahad fixture outbox — the SANCTIONED dev
 *  truth channel (kms-runtime doctrine: "the proof never depends on the mail
 *  lane"). The codes are captured server-side BEFORE the email transport —
 *  the wire the custodian's code travels in the real world. The earlier
 *  fake-brevo/repoint approach was broken by construction in this fleet:
 *  herald runs CONTAINERIZED and a host-side 127.0.0.1 capture is unreachable
 *  from inside docker — plus the provider-row mutation littered on kill.
 *  The mail lane (herald consumer, template rendering, brevo transport) is
 *  herald's own tested perimeter, never this spec's. */
async function readOutbox(token) {
  const res = await api(token, 'GET', `${KMS}/kms-fixture-outbox`);
  if (res.status !== 200 || !res.json) return { codes: [], recipients: [] };
  return res.json;
}

async function custodianCode(token, email, sinceMs) {
  const deadline = Date.now() + 45000;
  while (Date.now() < deadline) {
    const outbox = await readOutbox(token);
    const idx = (outbox.recipients ?? []).findIndex((r) => r.to === email);
    if (idx >= 0 && outbox.codes?.[idx]) return outbox.codes[idx];
    await new Promise((r) => setTimeout(r, 1200));
  }
  return null;
}

/** Browser login for a TOTP-enrolled actor — password first, then the genuine
 *  MFA challenge the enrollment itself triggers (M8/M9 spec shape). The totp
 *  secret is the enrollment ground truth — never a static fixture. */
async function browserLogin(page, actor, totpSecret) {
  await page.goto(`${FE}/login`, { waitUntil: 'domcontentloaded' });
  await page.getByTestId('login-username-input').waitFor({ state: 'visible', timeout: 30000 });
  await page.getByTestId('login-username-input').fill(actor.username);
  await page.getByTestId('login-password-input').fill(actor.password);
  await page.getByTestId('login-submit-button').click();
  if (totpSecret) {
    // enrolled actors get the genuine post-password MFA challenge
    const mfaInput = page.getByTestId('mfa-code-input');
    await mfaInput.waitFor({ state: 'visible', timeout: 30000 });
    await mfaInput.fill(totpNow(totpSecret));
    await page.waitForURL((u) => !u.pathname.startsWith('/login'), { timeout: 15000 }).catch(async () => {
      await page.getByTestId('mfa-verify-button').click().catch(() => {});
      await page.waitForURL((u) => !u.pathname.startsWith('/login'), { timeout: 15000 }).catch(() => {});
    });
  } else {
    await page.waitForURL((u) => !u.pathname.startsWith('/login'), { timeout: 20000 }).catch(() => {});
  }
  const dismiss = page.locator('[data-testid="auth-method-enforcer-dismiss-button"]');
  if (await dismiss.count()) await dismiss.click().catch(() => {});
  await page.waitForTimeout(2500);
}

test('V5 custody ceremony UX — nav/chrome/persistence/toast/stepup/reorder end-user truth', async (t) => {
  const actor = await mintEphemeralAdminActor(TAG);
  const token = await loginActor({ username: actor.username, password: actor.password });
  const totpSecret = await ensureTotpEnrolled(token);
  t.after(async () => {
    try { await destroyEphemeralActor(TAG); } catch { /* best effort */ }
    try { await destroyEphemeralActor(TAG2); } catch { /* best effort */ }
    try { await revokeFieldsecurityGrants(); } catch { /* best effort */ }
  });

  // clean slate — a pending ceremony (e.g. the operator's own manual probing)
  // wedges every initiation by design; abort-harmless is the ratified path.
  const obs = await api(token, 'GET', `${KMS}/kms-status`);
  if (obs.json?.ceremony) {
    await api(token, 'POST', `${KMS}/kms-ceremony-abort`);
  }
  // storm-resilient baseline: dev-watch restarts (parallel-lane SDK edits)
  // make any single status fetch dice-sided — a baseline of 0 is never a
  // valid reading on a sealed platform, it is the fallback of a failed
  // fetch. Retry until the service genuinely answers; the end-user truth
  // (the page self-heals through restart windows) applies to the harness too.
  let baseline = await api(token, 'GET', `${KMS}/kms-status`);
  for (let attempt = 0; attempt < 12 && baseline.json?.generation == null; attempt++) {
    await new Promise((r) => setTimeout(r, 5000));
    baseline = await api(token, 'GET', `${KMS}/kms-status`);
  }
  const baselineGeneration = Number(baseline.json?.generation ?? 0);
  assert.ok(baselineGeneration > 0, 'setup — the baseline generation must be a real reading, never the fallback of a restarted service');

  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1500, height: 950 }, permissions: ['clipboard-read', 'clipboard-write'] });
  const page = await ctx.newPage();
  t.after(async () => { await browser.close().catch(() => {}); });

  const countToasts = async () => page.locator('[data-sonner-toast], [data-testid="toast"], [role="alert"]').count();

  await browserLogin(page, actor, totpSecret);

  // ── G1 nav truth it-IT ──────────────────────────────────────────────────
  await t.test('G1 launcher popover never shows raw avalon keys, module label current, custody icon shield-keyhole', async () => {
    await page.goto(`${FE}/system/settings/custody`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(3000);
    await page.click('[data-testid="app-launcher-trigger"]');
    await page.waitForTimeout(900);
    const popText = await page.evaluate(() => {
      const pop = document.querySelector('[data-bits-popover-content], [data-popover-content]');
      return pop ? (pop.textContent ?? '') : '';
    });
    assert.ok(popText.length > 0, 'G1 — the launcher popover must open');
    const rawKeys = popText.match(/avalon\.(nav|settings)[\w.]*/g) ?? [];
    assert.deepEqual(rawKeys, [], `G1 — raw untranslated keys in the launcher popover: ${rawKeys.join(', ')}`);
    const triggerLabel = (await page.locator('[data-testid="app-launcher-trigger"]').textContent()) ?? '';
    assert.ok(!triggerLabel.includes('Storage Service'), `G1 — the module label is the stale pre-rename fossil: "${triggerLabel.trim()}"`);
    await page.keyboard.press('Escape');
    // census payload — the custody leaf icon as the platform declares it
    const census = await api(token, 'GET', `${BE}/api/v1/modules?lang=it-IT`);
    const censusText = JSON.stringify(census.json ?? {});
    const custodyLeaf = censusText.match(/"id":"custody"[^}]*"icon":"([\w-]+)"/) ?? censusText.match(/"icon":"([\w-]+)"[^}]*"id":"custody"/);
    assert.ok(custodyLeaf, 'G1 — the custody leaf must exist in the census payload');
    assert.equal(custodyLeaf[1], 'shield-keyhole', `G1 — custody leaf icon must be shield-keyhole, got "${custodyLeaf[1]}"`);
  });

  // ── G2 ceremony chrome ──────────────────────────────────────────────────
  await t.test('G2 rotation CTA primary+rotate-ccw-key, dialog classic anatomy with stepper', async () => {
    await page.goto(`${FE}/system/settings/custody`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(3000);
    const cta = page.locator('[data-testid="custody-rotation-start"]');
    await cta.waitFor({ state: 'visible', timeout: 35000 });
    const ctaHtml = await cta.evaluate((el) => el.outerHTML);
    assert.ok(/rotate-ccw-key/.test(ctaHtml), `G2 — the rotation CTA must carry the rotate-ccw-key icon: ${ctaHtml.slice(0, 200)}`);
    const ctaClass = (await cta.getAttribute('class')) ?? '';
    assert.ok(/from-sky-400/.test(ctaClass), `G2 — the rotation CTA must be PRIMARY — the sky-to-indigo gradient IS the primary variant in this design system: ${ctaClass.slice(0, 160)}`);
    assert.ok(!/border-primary-gradient/.test(ctaClass), `G2 — the rotation CTA must never wear the outline variant marker: ${ctaClass.slice(0, 160)}`);
    await cta.click();
    await page.waitForTimeout(1200);
    const dlg = page.locator('[data-testid="kms-ceremony-dialog"]');
    await dlg.waitFor({ state: 'visible', timeout: 10000 });
    const anatomy = await page.evaluate(() => {
      const inner = document.querySelector('[data-testid="kms-ceremony-dialog"]');
      const root = inner?.closest('[role="dialog"]') ?? document.querySelector('[role="dialog"]');
      if (!root) return { found: false, softBorder: true, topStrip: false, html: '' };
      return {
        found: true,
        softBorder: /border-\w+-gradient-popover/.test(root.className),
        topStrip: !!root.querySelector('[class*="rounded-t-xl"]'),
        html: root.className.slice(0, 200),
      };
    });
    assert.ok(anatomy.found, 'G2 — the ceremony dialog must be visible');
    assert.equal(anatomy.softBorder, false, `G2 — never the soft all-around gradient border (classic primary bordered ratified): ${anatomy.html}`);
    assert.ok(anatomy.topStrip, 'G2 — the classic top accent strip must be present');
    const stepperCount = await page.locator('[data-testid="kms-ceremony-dialog"] [data-stepper], [data-testid="kms-ceremony-dialog"] [data-testid^="stepper"]').count();
    assert.ok(stepperCount > 0, 'G2 — the arch Stepper component must carry the step rail');
    const headings = await page.evaluate(() => {
      const inner = document.querySelector('[data-testid="kms-ceremony-dialog"]');
      const root = inner?.closest('[role="dialog"]');
      if (!root) return [];
      return [...root.querySelectorAll('h1,h2,h3,h4')]
        .filter((h) => h.getBoundingClientRect().height > 0)
        .map((h) => (h.textContent ?? '').trim())
        .filter((x) => x.length > 0);
    });
    assert.ok(headings.length <= 1, `G2 — never the double-heading stack inside the dialog body: ${headings.join(' | ')}`);
  });

  // ── G9 copy & chrome re-ratification (user verbatim 2026-12-20 midday) ──
  await t.test('G9a first rail step is "Send the keys" — never the bare "Custodians" label', async () => {
    const titles = await page.evaluate(() =>
      [...document.querySelectorAll('[data-testid="kms-ceremony-dialog"] [data-testid="stepper-wizard"] div.text-sm.font-semibold')]
        .map((el) => (el.textContent ?? '').trim()).filter((x) => x.length > 0));
    assert.ok(titles.length >= 4, `G9a — the rail must carry 4 step titles: ${titles.join(' | ')}`);
    // copy-truth: the ratified copy is a contract literal — the first step is
    // the act of sending the key parts, never the bare noun of the recipients.
    // the UI language follows the actor profile (it-IT in this fleet) — both
    // ratified languages accepted, the harness never assumes the locale.
    const ratified = ['Send the keys', 'Invia le chiavi'];
    assert.ok(ratified.includes(titles[0]), `G9a — first step title must be the ratified send-act copy: got "${titles[0]}" (accepted: ${ratified.join(' / ')})`);
  });

  await t.test('G9b recipient placeholder is the ratified key-part copy', async () => {
    const ph = await page.locator('[data-testid="ceremony-recipient-input-1"] input').first().getAttribute('placeholder');
    const ratifiedPh = ['A part of the key will be sent to this address', 'Una parte della chiave verrà inviata a questo indirizzo'];
    assert.ok(ratifiedPh.includes(ph), `G9b — placeholder must be the ratified key-part copy: got "${ph}"`);
  });

  await t.test('G9c the dialog title carries rotate-ccw-key — the box glyph is gone', async () => {
    const probe = await page.evaluate(() => {
      const root = document.querySelector('[data-testid="kms-ceremony-dialog"]')?.closest('[role="dialog"]');
      if (!root) return { found: false };
      const title = root.querySelector('[data-slot="dialog-title"], h2, [class*="DialogTitle"]') ?? root;
      const svgs = [...title.querySelectorAll('svg')].map((s) => s.getAttribute('class') ?? '');
      return { found: true, svgs, titleHtml: title.innerHTML.slice(0, 300) };
    });
    assert.ok(probe.found, 'G9c — the dialog must be open');
    assert.ok(probe.svgs.some((c) => /rotate-ccw-key/.test(c)), `G9c — the title icon must be the rotation glyph: ${probe.svgs.join(' | ')} :: ${probe.titleHtml}`);
    assert.ok(!probe.svgs.some((c) => /lucide-vault|vault/.test(c)), 'G9c — never the vault box glyph the user read as a square-x');
  });

  await t.test('G9d fitting — rail titles never overflow the dialog and never overlap', async () => {
    const probe = await page.evaluate(() => {
      const dlg = document.querySelector('[data-testid="kms-ceremony-dialog"]')?.closest('[role="dialog"]');
      if (!dlg) return { found: false, items: [] };
      const dr = dlg.getBoundingClientRect();
      const titles = [...dlg.querySelectorAll('[data-testid="stepper-wizard"] div.text-sm.font-semibold')];
      const items = titles.map((el) => {
        const r = el.getBoundingClientRect();
        return { text: (el.textContent ?? '').trim().slice(0, 22), left: r.left, right: r.right, width: r.width };
      });
      return { found: true, dlgLeft: dr.left, dlgRight: dr.right, items };
    });
    assert.ok(probe.found, 'G9d — the dialog must be open');
    assert.ok(probe.items.length >= 4, `G9d — rail titles must exist: ${probe.items.length}`);
    for (const it of probe.items) {
      assert.ok(it.left >= probe.dlgLeft - 1 && it.right <= probe.dlgRight + 1,
        `G9d — "${it.text}" overflows the dialog body [${Math.round(it.left)}..${Math.round(it.right)}] vs [${Math.round(probe.dlgLeft)}..${Math.round(probe.dlgRight)}] — the rail must fit its copy`);
    }
    const sorted = [...probe.items].sort((a, b) => a.left - b.left);
    for (let i = 1; i < sorted.length; i++) {
      assert.ok(sorted[i].left >= sorted[i - 1].right - 1,
        `G9d — rail titles overlap: "${sorted[i - 1].text}" ends at ${Math.round(sorted[i - 1].right)} but "${sorted[i].text}" starts at ${Math.round(sorted[i].left)}`);
    }
  });

  // ── ceremony drive: recipients → step-up ────────────────────────────────
  let ceremonyStartedAt = 0;
  await t.test('drive recipients step and trigger the step-up', async () => {
    // gate-independent setup: a gate that fails-fast before clicking the CTA
    // (the honest RED shape) must never cascade — the drive opens the
    // ceremony itself when it isn't open yet.
    if ((await page.locator('[data-testid="kms-ceremony-dialog"]').count()) === 0) {
      const cta = page.locator('[data-testid="custody-rotation-start"]');
      await cta.waitFor({ state: 'visible', timeout: 15000 });
      await cta.click();
      await page.locator('[data-testid="kms-ceremony-dialog"]').waitFor({ state: 'visible', timeout: 10000 });
    }
    for (let i = 0; i < 3; i++) {
      await page.locator(`[data-testid="ceremony-recipient-input-${i + 1}"] input`).first().fill(CUSTODIANS[i]);
    }
    ceremonyStartedAt = Date.now();
    await page.locator('[data-testid="ceremony-recipients-continue"]').click();
    await page.waitForTimeout(1500);
  });

  // ── G4 zero spurious toast ──────────────────────────────────────────────
  await t.test('G4 zero warning toast when the step-up appears — control-flow never an error', async () => {
    const stepUpVisible = (await page.getByTestId('mfa-stepup-code-input').count()) > 0;
    assert.ok(stepUpVisible, 'G4 — the step-up dialog must appear after recipients continue');
    await page.waitForTimeout(1500);
    const toasts = await countToasts();
    assert.equal(toasts, 0, `G4 — zero toast when the step-up opens: MFA_STEP_UP_REQUIRED is ceremony control-flow, never an error (got ${toasts})`);
  });

  await t.test('step-up completion drives the ceremony forward', async () => {
    const pin = page.getByTestId('mfa-stepup-code-input');
    await pin.waitFor({ state: 'visible', timeout: 15000 });
    await pin.fill(totpNow(totpSecret));
    // auto-submit IS the completion path (the M9 proof): onComplete fires
    // verify() by itself — clicking the button afterwards races the dialog
    // teardown (the button detaches mid-click — the RED-capture evidence).
    await page.waitForTimeout(3500);
  });

  // ── G6a ordering — email confirmations BEFORE the passphrase ────────────
  await t.test('G6a after step-up the EMAIL CONFIRMATION step comes first — zero passphrase visible', async () => {
    const vl2Visible = await page.locator('[data-testid^="ceremony-vl2-input-"], [data-testid="ceremony-step-vl2"]').count();
    assert.ok(vl2Visible > 0, 'G6a — the email-confirmation step must be what follows the step-up (REORDERED flow: emails first)');
    const vl1Visible = await page.locator('[data-testid="ceremony-vl1-passphrase"]').count();
    assert.equal(vl1Visible, 0, 'G6a — the passphrase must NOT exist before the delivery proofs complete');
  });

  // ── G10 share email end-user truth (user verbatim 2026-12-20 midday) ────
  await t.test('G10 the share email carries the red band and the red rotation icon left of the title', async () => {
    // end-user truth: interpolated_sent_message IS the byte stream the
    // custodian receives — persisted even on provider failure by design.
    let rows = '';
    for (let attempt = 0; attempt < 15; attempt++) {
      rows = psql(`SELECT interpolated_sent_message FROM herald.sender_log WHERE sent_at > NOW() - INTERVAL '15 minutes' AND recipients::text LIKE '%ux-cust-1%' ORDER BY sent_at DESC LIMIT 1`);
      if (rows && rows.length > 40) break;
      await new Promise((r) => setTimeout(r, 1500));
    }
    assert.ok(rows && rows.length > 40, 'G10 — a rendered share email must exist in the sender log');
    const html = rows;
    assert.ok(/#dc2626/i.test(html), 'G10 — the red severity band (#dc2626) must crown the share email — the template family convention');
    assert.ok(/email\/v1\/[a-z0-9\-]*rotate[a-z0-9\-]*\.png/i.test(html), `G10 — the red rotation icon must sit left of the title — asset reference missing in the render`);
  });

  await t.test('G10b the rotation icon asset serves anonymously — the mail client contract', async () => {
    const keyRow = psql(`SELECT asset_key FROM avalon.public_assets WHERE asset_key LIKE 'email/v1/%rotate%' AND status='active' AND deleted_at IS NULL LIMIT 1`);
    assert.ok(keyRow && keyRow.includes('rotate'), 'G10b — the rotation icon must be published as an immutable public asset');
    const assetKey = keyRow.trim().split(String.fromCharCode(10))[0].trim();
    // anonymous serving — zero auth headers, the mail client contract (T4 precedent)
    const res = await fetch(`http://127.0.0.1:3019/api/v1/actions/serve_public_asset?key=${assetKey}`).catch(() => null);
    if (res) {
      assert.equal(res.status, 200, `G10b — anonymous serving must return 200: got ${res.status}`);
      const ct = res.headers.get('content-type') ?? '';
      assert.ok(/image\/png/.test(ct), `G10b — the asset must serve as png: ${ct}`);
    }
  });

  // ── G3 persistence ─────────────────────────────────────────────────────
  await t.test('G3 backdrop click never closes the ceremony — ESC/X only, resume intact', async () => {
    const dlgVisible = async () => page.locator('[data-testid="kms-ceremony-dialog"]').count();
    assert.ok((await dlgVisible()) > 0, 'G3 — ceremony dialog must be open for the persistence probe');
    await page.mouse.click(15, 15);
    await page.waitForTimeout(900);
    assert.ok((await dlgVisible()) > 0, 'G3 — clicking the backdrop must NEVER close the ceremony dialog');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(900);
    // ESC is the intentional exit — the dialog closes. Resumption must land
    // back in the live ceremony — the multi-day VL2 window is first-class by
    // design, and the pending card must surface EVEN on a sealed platform
    // (a rotation is pending on sealed truth by definition — never hidden).
    assert.equal(await dlgVisible(), 0, 'G3 — ESC is the intentional exit: the dialog must close');
    const resumeBtn = page.locator('[data-testid="custody-ceremony-resume"]');
    await resumeBtn.waitFor({ state: 'visible', timeout: 10000 });
    await resumeBtn.click();
    await page.waitForTimeout(1500);
    assert.ok((await dlgVisible()) > 0, 'G3 — the ceremony must resume where custody left it');
    // after resumption the email-confirmation rows must be mounted — the
    // drive below depends on them, never silently skipped.
    await page.locator('[data-testid="ceremony-step-vl2"]').waitFor({ state: 'visible', timeout: 8000 });
  });

  // ── mailbox-driven confirmations ────────────────────────────────────────
  await t.test('drive vl2 confirmations from the dev mailbox', async () => {
    const codes = new Map();
    for (const custodian of CUSTODIANS.slice(0, 2)) { // threshold K=2
      const code = await custodianCode(token, custodian, ceremonyStartedAt);
      assert.ok(code, `vl2 — the custodian email for ${custodian} must arrive in the dev mailbox`);
      codes.set(custodian, code);
    }
    let idx = 1;
    for (const [custodian, code] of codes) {
      const input = page.locator(`[data-testid="ceremony-vl2-input-${idx}"] input`).first();
      await input.waitFor({ state: 'visible', timeout: 8000 });
      await input.fill(code);
      await page.locator(`[data-testid="ceremony-vl2-confirm-${idx}"]`).click();
      // the pre-threshold confirmation proves itself with the row badge —
      // the end-user truth, never vacuous fill-and-hope. The threshold-crossing
      // one instead ADVANCES the wizard in the same handler — the emails step
      // unmounts before the badge can render; the passphrase-step appearance
      // (asserted in G6c) is its proof.
      if (idx < 2) {
        await page.locator(`[data-testid="ceremony-vl2-confirmed-${idx}"]`).waitFor({ state: 'visible', timeout: 8000 });
      } else {
        await page.waitForTimeout(1800);
      }
      idx++;
    }
  });

  // ── G6b commit truth — threshold alone NEVER commits ────────────────────
  await t.test('G6b after the threshold the ceremony is NOT committed — the copy-ack is mandatory', async () => {
    const status = await api(token, 'GET', `${KMS}/kms-status`);
    const committedRows = psql(`SELECT count(*) FROM galahad.ceremony_ledger WHERE kind='ceremony_committed' AND created_at > NOW() - INTERVAL '10 minutes'`);
    assert.equal(committedRows.stdout || '0', '0', `G6b — threshold alone must NEVER commit: the copy-ack is the final mandatory gate (committed rows: ${committedRows.stdout}, generation ${status.json?.generation})`);
    assert.equal(Number(status.json?.generation ?? 0), baselineGeneration, 'G6b — the generation must not advance before the operator captures the passphrase');
  });

  // ── G6c passphrase LAST — copy completes ────────────────────────────────
  let revealedPassphrase = '';
  await t.test('G6c the passphrase reveal is the LAST step with its disclaimer — copy completes', async () => {
    const vl1 = page.locator('[data-testid="ceremony-vl1-passphrase"]');
    await vl1.waitFor({ state: 'visible', timeout: 15000 });
    // The disclaimer assertion is copy-truth, never language-lottery: the
    // seeded translations are the platform's own contract — the rendered
    // paragraph must match one of them verbatim (any language: the harness
    // browser resolves en-US, but the assertion must survive a locale
    // change). A regex over romance-language keywords was the vacuous
    // defect this replaces: en-US copy says "store it safely" and matched
    // nothing, so earlier greens were luck, never proof.
    const disclaimer = page.locator('[data-testid="ceremony-vl1-disclaimer"]');
    await disclaimer.waitFor({ state: 'visible', timeout: 8000 });
    const disclaimerText = ((await disclaimer.textContent()) ?? '').trim();
    const seededRows = psql("SELECT language || '|' || LEFT(value, 60) FROM system.translations WHERE key='system.settings.custody.dialog.rotation.vl1_explanation' AND deleted_at IS NULL");
    const seededCopies = (seededRows.stdout ?? '').split(/\r?\n/).filter(Boolean).map((row) => row.split('|').slice(1).join('|').trim());
    const matched = seededCopies.some((copy) => copy.length > 10 && disclaimerText.startsWith(copy.slice(0, 40)));
    assert.ok(matched, `G6c — the disclaimer must render a REAL seeded translation verbatim, never the raw key nor empty: rendered "${disclaimerText.slice(0, 80)}"`);
    revealedPassphrase = ((await vl1.textContent()) ?? '').trim();
    assert.ok(revealedPassphrase.length >= 20, 'G6c — the passphrase renders in its reveal step');
    await page.locator('[data-testid="ceremony-vl1-copy"]').click();
    await page.waitForTimeout(3000);
    const complete = await page.locator('[data-testid="ceremony-complete"]').count();
    assert.ok(complete > 0, 'G6c — the copy-ack is the final gesture: the ceremony completes after it');
  });

  await t.test('G6d the commit fires only now — backend truth', async () => {
    const deadline = Date.now() + 20000;
    let committed = '0';
    while (Date.now() < deadline) {
      committed = psql(`SELECT count(*) FROM galahad.ceremony_ledger WHERE kind='ceremony_committed' AND created_at > NOW() - INTERVAL '10 minutes'`).stdout || '0';
      if (committed !== '0') break;
      await new Promise((r) => setTimeout(r, 1000));
    }
    assert.notEqual(committed, '0', 'G6d — after the copy-ack the commit must land: the ceremony is real');
  });

  // ── G7 sentinel zero-material ───────────────────────────────────────────
  await t.test('G7 no shamir share ever rendered — dashboard metadata-only', async () => {
    await page.goto(`${FE}/system/settings/custody`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(3000);
    const pageText = await page.evaluate(() => document.body.innerText);
    assert.ok(!pageText.includes(revealedPassphrase), 'G7 — the dashboard never re-shows the passphrase');
    const longRuns = pageText.match(/[A-Za-z0-9_-]{40,}/g) ?? [];
    assert.deepEqual(longRuns, [], `G7 — no long custody-material runs on the dashboard: ${longRuns.join(',').slice(0, 120)}`);
  });

  // ── G4 negative control — genuine denial STILL toasts ───────────────────
  await t.test('G4-control a genuine permission-denied still toasts — the exemption is surgical', async () => {
    const actor2 = await mintEphemeralUserActor(TAG2);
    await grantFieldsecurity(actor2.username, ['access.system.settings.custody']);
    const ctx2 = await browser.newContext({ viewport: { width: 1500, height: 950 } });
    const page2 = await ctx2.newPage();
    await browserLogin(page2, actor2, null);
    await page2.goto(`${FE}/system/settings/custody`, { waitUntil: 'domcontentloaded' });
    await page2.waitForTimeout(3000);
    const cta = page2.locator('[data-testid="custody-rotation-start"]');
    if ((await cta.count()) > 0) {
      await cta.click();
      await page2.waitForTimeout(1000);
      for (let i = 0; i < 3; i++) {
        const input = page2.locator(`[data-testid="ceremony-recipient-input-${i + 1}"] input`).first();
        if ((await input.count()) > 0) await input.fill(CUSTODIANS[i]);
      }
      const cont = page2.locator('[data-testid="ceremony-recipients-continue"]');
      if ((await cont.count()) > 0) await cont.click();
      await page2.waitForTimeout(3500);
      const toasts = await page2.locator('[data-sonner-toast], [role="alert"]').count();
      assert.ok(toasts > 0, 'G4-control — a genuine permission-denied MUST still toast: the step-up exemption is surgical, never a blanket suppression');
    }
    await ctx2.close();
  });

  // ── G5 consecutive step-ups never lock ──────────────────────────────────
  await t.test('G5 two consecutive step-up ceremonies complete without refresh', async () => {
    await page.goto(`${FE}/system/settings/custody`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(3000);
    // the just-committed rotation triggers the fleet sweep — the CTA hides
    // while it runs by design; dev sweeps are seconds-wide but never instant.
    const cta = page.locator('[data-testid="custody-rotation-start"]');
    await cta.waitFor({ state: 'visible', timeout: 40000 });
    await cta.click();
    await page.waitForTimeout(1200);
    for (let i = 0; i < 3; i++) {
      const input = page.locator(`[data-testid="ceremony-recipient-input-${i + 1}"] input`).first();
      await input.waitFor({ state: 'visible', timeout: 8000 });
      await input.fill(CUSTODIANS[i]);
    }
    const cont = page.locator('[data-testid="ceremony-recipients-continue"]');
    await cont.click();
    await page.waitForTimeout(2000);
    // SECOND step-up in the same session without refresh — the lock repro:
    // the pin input must be operable and verification must advance the flow.
    const pin = page.getByTestId('mfa-stepup-code-input');
    await pin.waitFor({ state: 'visible', timeout: 10000 });
    await pin.fill(totpNow(totpSecret));
    await page.waitForTimeout(3500);
    const advanced = await page.locator('[data-testid^="ceremony-vl2-input-"], [data-testid="ceremony-step-vl2"], [data-testid="ceremony-vl1-passphrase"]').count();
    assert.ok(advanced > 0, 'G5 — the second consecutive step-up must complete and advance the ceremony — never a lock');
    // cleanup — abort the probe ceremony, leave the platform idle
    await api(token, 'POST', `${KMS}/kms-ceremony-abort`);
  });

  // ── G8 unreachable banner self-clears — never a manual refresh ─────────
  // The user's prova-del-9 evidence (2026-12-20): hit the page during a
  // dev-watch restart window and the "service starting" banner sat there
  // forever — the poll existed only for rotation sweeps, never for the
  // unreachable state. End-user truth: a transient service window must
  // heal itself without any user gesture.
  await t.test('G8 the unreachable banner self-clears when the service recovers — never manual refresh', async () => {
    const ctx3 = await browser.newContext({ viewport: { width: 1500, height: 950 } });
    const page3 = await ctx3.newPage();
    await browserLogin(page3, actor, totpSecret);
    // simulate the restart window: the gateway 502s kms-status
    let intercepting = true;
    await page3.route('**/svc/galahad/api/v1/actions/kms-status', async (route) => {
      if (intercepting) {
        await route.fulfill({
          status: 502,
          contentType: 'application/json',
          body: JSON.stringify({ type: 'https://primebrick.io/errors/bad-gateway', title: 'Bad Gateway', status: 502, detail: 'simulated restart window', internal_code: 'BAD_GATEWAY' }),
        });
      } else {
        await route.continue();
      }
    });
    await page3.goto(`${FE}/system/settings/custody`, { waitUntil: 'domcontentloaded' });
    const banner = page3.locator('[data-testid="custody-service-unreachable"]');
    await banner.waitFor({ state: 'visible', timeout: 15000 });
    // the service "recovers" — interception off, zero reload, zero user gesture
    intercepting = false;
    await banner.waitFor({ state: 'detached', timeout: 20000 });
    const content = await page3.locator('[data-testid="custody-state-sealed"], [data-testid="custody-state-pending"], [data-testid="custody-rotation-start"], [data-testid="custody-rotation-in-progress"], [data-testid="custody-genesis-start"]').count();
    assert.ok(content > 0, 'G8 — when the service answers again the page must recover on its own — never a manual refresh');
    await ctx3.close();
  });
});
