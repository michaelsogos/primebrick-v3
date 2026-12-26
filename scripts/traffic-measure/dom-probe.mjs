// dom-probe — esplorazione una-tantum del DOM lista clienti per fissare i selettori.
import { chromium } from "@playwright/test";
import { mintEphemeralAdminActor, destroyEphemeralActor } from "../test-auth-actor.mjs";

const actor = await mintEphemeralAdminActor("e2e_dom_probe");
console.log("attore mintato");
const browser = await chromium.launch({ headless: true });
const page = await (await browser.newContext()).newPage();
const consoleMsgs = [];
page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") consoleMsgs.push(`${m.type()}: ${m.text().slice(0, 160)}`); });
page.on("pageerror", (e) => consoleMsgs.push(`pageerror: ${String(e).slice(0, 160)}`));
const failedReqs = [];
page.on("requestfailed", (r) => failedReqs.push(`${r.url().slice(0, 110)} -> ${r.failure()?.errorText}`));
const badResponses = [];
page.on("response", (r) => { if (r.status() >= 400) badResponses.push(`${r.status()} ${r.url().slice(0, 110)}`); });

await page.goto("http://localhost:5173/login", { waitUntil: "domcontentloaded" });
await page.getByTestId("login-username-input").fill(actor.username);
await page.getByTestId("login-password-input").fill(actor.password);
await page.getByTestId("login-submit-button").click();
await page.waitForURL((u) => !u.pathname.includes("/login"), { timeout: 20000 });
await page.goto("http://localhost:5173/system/settings/users", { waitUntil: "domcontentloaded" });
await page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
await new Promise((r) => setTimeout(r, 4000));

const probe = await page.evaluate(() => {
  const out = {};
  // righe: qualsiasi attributo data-* su elementi riga
  const rowCand = document.querySelector("[data-row-index], tbody tr, [role='row']");
  out.row_sample = rowCand ? rowCand.outerHTML.slice(0, 300) : null;
  out.row_counts = {
    data_row_index: document.querySelectorAll("[data-row-index]").length,
    tbody_tr: document.querySelectorAll("tbody tr").length,
    role_row: document.querySelectorAll("[role='row']").length,
  };
  // bulk toolbar
  const bulk = document.querySelector("[data-testid='bulk-actions-toggle']");
  out.bulk_toggle_present = !!bulk;
  out.bulk_toggle_visible = bulk ? bulk.offsetParent !== null : false;
  // toolbar intera
  const toolbar = document.querySelector("[data-testid='bulk-actions-toolbar']") ??
    document.querySelector("thead")?.closest("div")?.querySelector("[class*='toolbar' i]");
  out.toolbar_sample = toolbar ? toolbar.outerHTML.slice(0, 400) : null;
  // paginazione: cerca bottoni con numeri o frecce in fondo
  const pager = document.querySelector("[class*='paginat' i], [data-testid*='pag' i], nav[aria-label*='pag' i]");
  out.pager_sample = pager ? pager.outerHTML.slice(0, 400) : null;
  // tutti i testid presenti nella pagina (censimento per non indovinare mai più)
  out.all_testids = [...new Set([...document.querySelectorAll("[data-testid]")].map((e) => e.getAttribute("data-testid")))].sort();
  // search input
  const search = document.querySelector("input[type='search'], input[placeholder*='erc' i], input[aria-label*='erc' i]");
  out.search_sample = search ? search.outerHTML.slice(0, 200) : null;
  return out;
});
await page.screenshot({ path: "out/dom-probe.png", fullPage: false });
console.log(JSON.stringify(probe, null, 2));
console.log("---CONSOLE---");
consoleMsgs.slice(0, 12).forEach((m) => console.log(m));
console.log("---FAILED-REQS---");
failedReqs.slice(0, 8).forEach((m) => console.log(m));
console.log("---BAD-RESPONSES---");
badResponses.slice(0, 10).forEach((m) => console.log(m));
console.log("---URL-FINALE---", page.url());

await browser.close();
await destroyEphemeralActor(actor.username).catch(() => {});
console.log("done");
