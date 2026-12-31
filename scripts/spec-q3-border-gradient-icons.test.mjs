// spec-q3-border-gradient-icons — definitiva RED/GREEN per il batch visivo Q3.
// Ratifiche utente verbatim 2026-12-28 sera:
//   1. il bordo verticale tree/content si puo' togliere SOLO senza toccare il
//      componente condiviso — end-user: la linea non si vede piu', il drag resta
//   2. icone root: contorno (stroke) gradiente, non fill — l'omino riempito;
//      folder-users: omino front = punta massima del gradiente, omino back =
//      punta minima — casa nella ui lib accanto alle altre icone custom gradiente
// Verita' END-USER codificate:
//   B1: la linea del separatore split NON e' visibile a riposo (computata
//       trasparente) E il separatore draggable esiste ancora (role=separator)
//   I2: root personale — outline cartella con stroke url(#gradiente) e fill
//       none; l'omino (testa+spalle) ha fill pieno. root condivisi — stessa
//       forma amber, e l'omino front ha fill DIVERSO dall'omino back
//   I3: regressione — le cartelle figlie restano lucide neutre non colorate
// Exit 1 = RED, 0 = GREEN. Harness: playwright fe-v3 + psql dinamico.

process.env.VAULT_PROBE_CONTAINER ??= 'avalon-drivex';

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { mintEphemeralAdminActor, destroyEphemeralActor, grantFieldsecurity, revokeFieldsecurityGrants } from './test-auth-actor.mjs';

const FE_BASE = process.env.FE_BASE_URL ?? 'http://localhost:5173';
const FE_ROOT = 'D:/git/primebrick/primebrick-fe-v3';
const feRequire = createRequire(FE_ROOT + '/package.json');
const { chromium } = feRequire('@playwright/test');

async function loginViaForm(page, actor) {
  await page.goto(`${FE_BASE}/login`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('input[type="password"]', { timeout: 30_000 });
  await page.fill('input[type="text"]', actor.username);
  await page.fill('input[type="password"]', actor.password);
  await page.click('button[type="submit"]');
  await page.waitForURL((u) => !u.pathname.startsWith('/login'), { timeout: 30_000 }).catch(() => {});
  const dismiss = page.locator('[data-testid="auth-method-enforcer-dismiss-button"]');
  if (await dismiss.count()) await dismiss.click().catch(() => {});
}

const FILES_URL = '/avalon/files/personal';
const RUN = Date.now() % 100000;

test('spec-q3: bordo split invisibile + icone root stroke-gradiente', { timeout: 300_000 }, async (t) => {
  const actor = await mintEphemeralAdminActor('q3_visual');
  await grantFieldsecurity(actor.username, ['access.avalon.*']);
  t.after(async () => {
    try { await destroyEphemeralActor('q3_visual'); } catch { /* best effort */ }
    try { await revokeFieldsecurityGrants(); } catch { /* best effort */ }
  });

  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 950 } });
  const page = await ctx.newPage();
  page.setDefaultTimeout(20_000);
  await loginViaForm(page, actor);

  await page.goto(`${FE_BASE}${FILES_URL}`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-testid="explorer-tree"]', { timeout: 25_000 });
  // una cartella vera — i figli del tree devono esistere per I3
  await page.click('button:has-text("Nuova cartella")');
  await page.waitForSelector('[data-testid="explorer-new-folder-name"]', { timeout: 10_000 });
  await page.fill('[data-testid="explorer-new-folder-name"]', `q3-cartella-${RUN}`);
  await page.click('[data-testid="explorer-new-folder-confirm"]');
  await page.waitForTimeout(2500);
  const treeNow = await page.locator('[data-testid="explorer-tree"]').innerText();
  if (!treeNow.includes(`q3-cartella-${RUN}`)) {
    await page.locator('[data-testid="tree-root-personal"] button').first().click().catch(() => {});
    await page.waitForTimeout(1500);
  }

  // ── B1: la linea del separatore non si vede, il drag resta ──────────
  await test('B1: linea separatore invisibile a riposo, separatore draggabile presente', async () => {
    const probe = await page.evaluate(() => {
      const sep = document.querySelector('[data-testid="split-pane-handle-0"]');
      if (!sep) return { error: 'separatore assente — il drag morto' };
      const line = sep.firstElementChild;
      if (!line) return { error: 'linea interna assente' };
      const cs = getComputedStyle(line);
      return {
        role: sep.getAttribute('role'),
        bg: cs.backgroundColor,
        w: cs.width,
      };
    });
    assert.ok(!probe.error, probe.error);
    assert.equal(probe.role, 'separator', 'il role separator WAI-ARIA deve restare');
    const transparent = probe.bg === 'rgba(0, 0, 0, 0)' || probe.bg === 'transparent';
    assert.ok(transparent, `la linea del separatore ancora visibile: background ${probe.bg} — il bordo non tolto`);
  });

  // ── I2: roots stroke-gradiente con omini pieni ───────────────────────
  await test('I2: roots stroke gradiente fill none + omini pieni (shared: due toni)', async () => {
    const probe = await page.evaluate(() => {
      function iconFacts(testid) {
        const root = document.querySelector(`[data-testid="${testid}"]`);
        if (!root) return { error: `${testid} assente` };
        const svgs = [...root.querySelectorAll('svg')];
        const icon = svgs.find((s) => s.querySelector('linearGradient'));
        if (!icon) return { error: `${testid}: nessuna svg con gradiente` };
        const paths = [...icon.querySelectorAll('path, circle')].map((el) => ({
          tag: el.tagName.toLowerCase(),
          fill: el.getAttribute('fill') ?? '',
          stroke: el.getAttribute('stroke') ?? '',
          d: (el.getAttribute('d') ?? '').slice(0, 12),
        }));
        return { paths };
      }
      return { personal: iconFacts('tree-root-personal'), shared: iconFacts('tree-root-shared') };
    });
    assert.ok(!probe.personal?.error, probe.personal?.error ?? 'personal ok');
    assert.ok(!probe.shared?.error, probe.shared?.error ?? 'shared ok');

    for (const [label, facts] of [['personal', probe.personal], ['shared', probe.shared]]) {
      // l'outline della cartella: stroke gradiente + fill none
      const outline = facts.paths.find((p) => p.d.startsWith('M10.254') || p.d.startsWith('M5.254'));
      assert.ok(outline, `${label}: outline cartella non trovato`);
      assert.ok(outline.stroke.includes('url('), `${label}: outline stroke non gradiente: "${outline.stroke}"`);
      assert.ok(outline.fill === 'none' || outline.fill === '', `${label}: outline fill non vuoto: "${outline.fill}" — il fill pieno appartiene al design vecchio`);
      // almeno una forma omino con fill PIENO (mai none, mai vuoto)
      const filledPeople = facts.paths.filter((p) => p.fill !== '' && p.fill !== 'none' && !(p.d.startsWith('M10.254') || p.d.startsWith('M5.254')));
      assert.ok(filledPeople.length >= 1, `${label}: nessun omino riempito — fill: ${JSON.stringify(facts.paths.map((p) => p.fill))}`);
    }
    // shared: due toni distinti tra gli omini
    const sharedFills = [...new Set(probe.shared.paths.filter((p) => p.fill !== '' && p.fill !== 'none' && !p.d.startsWith('M5.254')).map((p) => p.fill))];
    assert.ok(sharedFills.length >= 2, `shared: omini non differenziati — fills: ${sharedFills.join(' | ')}`);
  });

  // ── I3: regressione figli neutri ─────────────────────────────────────
  await test('I3: cartelle figlie restano lucide neutre non colorate', async () => {
    const probe = await page.evaluate(() => {
      const rows = [...document.querySelectorAll('[data-testid="explorer-tree"] svg')].filter(
        (s) => (s.getAttribute('class') ?? '').includes('lucide-folder') && !(s.getAttribute('class') ?? '').includes('folder-user'),
      );
      if (!rows.length) return { error: 'nessun folder figlio renderizzato' };
      const c = rows[0];
      const cs = getComputedStyle(c);
      return { fill: cs.fill, stroke: cs.stroke };
    });
    assert.ok(!probe.error, probe.error);
    assert.equal(probe.fill, 'none', `figlio fill non neutro: ${probe.fill}`);
    assert.ok(!/amber|orange|215|#f/i.test(probe.stroke), `figlio stroke colorato: ${probe.stroke}`);
  });

  await browser.close();
});
