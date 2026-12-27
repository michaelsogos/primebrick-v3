// traffic-measure — misura del traffico legittimo end-user (D2 Surface-2 TIC).
// Pilota il FE vero (localhost:5173) con un attore effimero e registra OGNI
// richiesta HTTP con timestamp, classificata per scenario e route-pattern.
// Output: out/events-<run>.jsonl + out/summary-<run>.json stampato anche a console.
//
// Scenari: boot+login · navigazione lista · paginazione · ricerca · edit/save ·
// bulk export scope=all (il generatore machine-paced) · idle 60s · power-user.
// Ogni scenario in try/catch: un fallimento si logga e la misura continua —
// mai perdere la corsa per un selettore.
//
// Run: bun scripts/traffic-measure/measure.mjs [--profile human|power] [--only idle,bulk]

import { chromium } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import {
  mintEphemeralAdminActor,
  destroyEphemeralActor,
} from "../test-auth-actor.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, "out");
mkdirSync(OUT, { recursive: true });

const FE = process.env.FE_BASE_URL ?? "http://localhost:5173";
const args = process.argv.slice(2);
const argVal = (name, dflt) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : dflt;
};
const PROFILE = argVal("profile", "human");
const ONLY = argVal("only", null)?.split(",") ?? null;

// pacing — human = utente reale che legge; power = utente intensivo veloce
const PACE = PROFILE === "power" ? { short: 250, medium: 600, long: 1200 } : { short: 900, medium: 2000, long: 4000 };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const events = [];
let scenario = "pre";
function record(req, status) {
  const u = new URL(req.url());
  events.push({
    t: Date.now(),
    scenario,
    method: req.method(),
    host: u.host,
    path: u.pathname,
    resource: req.resourceType(),
    status: status ?? null,
  });
}

const RUN = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
const outPath = join(OUT, `events-${RUN}.jsonl`);
const actor = await mintEphemeralAdminActor(`e2e_traffic_measure_${PROFILE}`);
console.log(`attore effimero: ${actor.username} — profilo ${PROFILE}`);

// --persist <dir>: profilo browser persistente — la cache (localStorage, etag
// store, HTTP cache) sopravvive tra le corse. Prima corsa = prima visita in
// assoluto; seconda corsa stesso profilo = il lunedì mattina reale.
const PERSIST = argVal("persist", null);
let browser, ctx;
if (PERSIST) {
  ctx = await chromium.launchPersistentContext(PERSIST, { headless: true });
  browser = ctx.browser() ?? { close: () => ctx.close() };
} else {
  browser = await chromium.launch({ headless: true });
  ctx = await browser.newContext();
}
const page = await ctx.newPage();
page.on("requestfinished", async (req) => {
  try { record(req, (await req.response())?.status() ?? null); } catch { record(req, null); }
});
page.on("requestfailed", (req) => record(req, null));

const failures = [];
async function scenarioRun(name, fn) {
  if (ONLY && !ONLY.some((k) => name.includes(k))) return;
  scenario = name;
  const t0 = Date.now();
  try {
    await fn();
    console.log(`✓ ${name} (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
  } catch (err) {
    failures.push({ scenario: name, error: String(err).slice(0, 200) });
    console.log(`✗ ${name} — FALLITO ma la misura continua: ${String(err).slice(0, 120)}`);
  }
}

// ── S0: boot + login reale ──────────────────────────────────────────────────
await scenarioRun("s0_boot_login", async () => {
  await page.goto(`${FE}/login`, { waitUntil: "domcontentloaded" });
  await page.getByTestId("login-username-input").waitFor({ timeout: 15000 });
  await sleep(PACE.medium);
  await page.getByTestId("login-username-input").fill(actor.username);
  await sleep(PACE.short);
  await page.getByTestId("login-password-input").fill(actor.password);
  await sleep(PACE.short);
  await page.getByTestId("login-submit-button").click();
  // attende la shell applicativa — il menu o la sidebar compaiono
  await page.waitForURL((u) => !u.pathname.includes("/login"), { timeout: 20000 });
  await sleep(PACE.long);
});

// ── S1: navigazione alla lista clienti ─────────────────────────────────────
await scenarioRun("s1_list_navigation", async () => {
  await page.goto(`${FE}/system/settings/users`, { waitUntil: "domcontentloaded" });
  await page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
  await sleep(PACE.long);
});

// ── S2: paginazione e sort sulla lista ─────────────────────────────────────
await scenarioRun("s2_pagination", async () => {
  for (const id of ["elt-page-next", "elt-page-next", "elt-page-prev", "elt-page-last", "elt-page-first"]) {
    const btn = page.getByTestId(id);
    if (await btn.isVisible().catch(() => false) && await btn.isEnabled().catch(() => false)) {
      await btn.click();
      await sleep(PACE.medium);
    }
  }
  // page-size change — ricarica con dimensione diversa
  const ps = page.getByTestId("elt-page-size");
  if (await ps.isVisible().catch(() => false)) { await ps.click(); await sleep(PACE.short); await page.keyboard.press("Escape"); await sleep(PACE.short); }
});

// ── S3: ricerca typeahead — digitazione carattere per carattere ─────────────
await scenarioRun("s3_search_typeahead", async () => {
  const search = page.getByTestId("entity-search");
  if (!(await search.isVisible().catch(() => false))) throw new Error("search input non trovato");
  await search.click();
  for (const ch of "adm") {
    await search.press(ch);
    await sleep(PROFILE === "power" ? 120 : 350);
  }
  await sleep(PACE.medium);
  const clear = page.getByTestId("entity-search-clear");
  if (await clear.isVisible().catch(() => false)) await clear.click(); else await search.fill("");
  await sleep(PACE.medium);
});

// ── S4: dettaglio + edit + save ─────────────────────────────────────────────
await scenarioRun("s4_detail_edit_save", async () => {
  const row = page.locator("[data-row-index=\"1\"]").first();
  if (!(await row.isVisible().catch(() => false))) throw new Error("nessuna riga lista");
  await row.click();
  await sleep(PACE.long);
  // torna indietro senza edit se il form è troppo complesso da riempire ciecamente:
  // la misura onesta è il costo di apertura dettaglio + navigazione
  await page.goBack();
  await sleep(PACE.medium);
});

// ── S5: bulk export scope=all — IL generatore machine-paced ────────────────
await scenarioRun("s5_bulk_export_all", async () => {
  const toggle = page.getByTestId("bulk-actions-toggle");
  if (!(await toggle.isVisible().catch(() => false))) throw new Error("bulk toggle non visibile");
  await toggle.click();
  await sleep(PACE.short);
  // select-all header checkbox
  const selectAll = page.locator("thead input[type='checkbox'], th input[type='checkbox']").first();
  if (await selectAll.isVisible().catch(() => false)) {
    await selectAll.click();
    await sleep(PACE.short);
  }
  const exportBtn = page.getByTestId("entity-bulk-export").first();
  if (!(await exportBtn.isVisible().catch(() => false))) throw new Error("bulk export non visibile");
  await exportBtn.click();
  await sleep(PACE.medium);
  // scope=all dentro il dialog se presente
  const scopeAll = page.getByText(/tutti|all.*rows|intero/i).first();
  if (await scopeAll.isVisible().catch(() => false)) {
    await scopeAll.click();
    await sleep(PACE.short);
  }
  const confirm = page.getByTestId("entity-op-confirm").first();
  if (await confirm.isVisible().catch(() => false)) {
    await confirm.click();
    // la enumerazione machine-paced avviene ORA — resta in ascolto
    await sleep(PACE.long * 2);
  }
  // chiudi eventuali dialog residui
  await page.keyboard.press("Escape").catch(() => {});
  await sleep(PACE.short);
});

// ── S6: idle 60s — traffico di fondo per sessione aperta ───────────────────
await scenarioRun("s6_idle_60s", async () => {
  await sleep(60_000);
});

// ── S7: power-user — click veloci tra viste ────────────────────────────────
await scenarioRun("s7_poweruser_nav", async () => {
  const targets = [`${FE}/system/settings/users`, `${FE}/`];
  for (let round = 0; round < 4; round++) {
    for (const t of targets) {
      await page.goto(t, { waitUntil: "domcontentloaded" });
      await sleep(PACE.short);
    }
  }
});

scenario = "post";
await ctx.close().catch(() => {});
await destroyEphemeralActor(actor.username).catch(() => {});

// ── analisi ─────────────────────────────────────────────────────────────────
writeFileSync(outPath, events.map((e) => JSON.stringify(e)).join("\n") + "\n");

const API = events.filter((e) => e.host.includes("3001") || e.path.startsWith("/api/") || e.path.startsWith("/svc/"));
const byPath = {};
for (const e of API) {
  const key = e.path.replace(/\/[0-9a-f]{8}-[0-9a-f-]{27,}/g, "/:uuid").replace(/\/\d+/g, "/:n");
  byPath[key] = byPath[key] ?? [];
  byPath[key].push(e);
}

// peak-rate per finestra scorrevole (10s/60s/300s) sul totale richieste API
function peakRate(evts, windowMs) {
  let peak = 0;
  const ts = evts.map((e) => e.t).sort((a, b) => a - b);
  for (let i = 0; i < ts.length; i++) {
    let j = i;
    while (j < ts.length && ts[j] - ts[i] < windowMs) j++;
    peak = Math.max(peak, j - i);
  }
  return { count: peak, per_sec: +(peak / (windowMs / 1000)).toFixed(2) };
}

const perScenario = {};
for (const e of API) {
  perScenario[e.scenario] = perScenario[e.scenario] ?? [];
  perScenario[e.scenario].push(e);
}

const summary = {
  run: RUN,
  profile: PROFILE,
  totals: {
    all_events: events.length,
    api_requests: API.length,
    scenarios: Object.fromEntries(Object.entries(perScenario).map(([k, v]) => [k, v.length])),
  },
  peak_windows: {
    "10s": peakRate(API, 10_000),
    "60s": peakRate(API, 60_000),
    "300s": peakRate(API, 300_000),
  },
  top_paths: Object.entries(byPath)
    .map(([p, evts]) => ({ path: p, count: evts.length, peak_10s: peakRate(evts, 10_000).per_sec }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 15),
  failures,
};
writeFileSync(join(OUT, `summary-${RUN}.json`), JSON.stringify(summary, null, 2));
console.log(JSON.stringify(summary, null, 2));
