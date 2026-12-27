// surface2-empirical-probe — MISURA empirica dello stato reale (D2 TIC, mai una spec):
// quantifica il buco della superficie autenticata sullo stack reale.
//   Misure:
//   A — superficie AUTHENTICATED: 120 richieste entity-list a raffica con sessione
//       valida → distribuzione status. Il buco Unieuro se sono tutte 200.
//   B — controllo AUTH-PUBLIC: 7 login falliti stesso username finto (budget 5/300s)
//       → la 6a/7a DEVONO essere 429 se il controllo vive. Volume calibrato: mai
//       escalation IP (budget IP 50/300s mai avvicinato), nessun impatto utente reale.
// Run: bun scripts/surface2-empirical-probe.mjs  (real stack, read-only-ish)

import {
  mintEphemeralAdminActor,
  loginActor,
  destroyEphemeralActor,
} from "./test-auth-actor.mjs";

const BE = process.env.BE_BASE_URL ?? "http://localhost:3001";
const ADMIN = "e2e_surface2_probe_admin";

async function apiStatus(token, path) {
  const headers = {};
  if (token) headers.cookie = `access_token=${token}`;
  const res = await fetch(`${BE}${path}`, { headers, redirect: "manual" });
  await res.text();
  return res.status;
}

async function loginStatus(username) {
  const res = await fetch(`${BE}/api/v1/auth/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ username, password: "wrong-on-purpose" }),
    redirect: "manual",
  });
  await res.text();
  return res.status;
}

function histogram(statuses) {
  const h = {};
  for (const s of statuses) h[s] = (h[s] ?? 0) + 1;
  return Object.entries(h).map(([k, v]) => `${k}×${v}`).join(" ");
}

const actor = await mintEphemeralAdminActor(ADMIN);
let token = null;
try {
  token = await loginActor({ username: actor.username, password: actor.password });
} catch (e) {
  console.log(`harness auth fallito: ${String(e).slice(0, 100)}`);
  process.exit(2);
}

// ── A — superficie autenticata a raffica ────────────────────────────────────
console.log("A — authed surface: 120 entity-list a raffica (ondate da 30)...");
const statuses = [];
for (let wave = 0; wave < 4; wave++) {
  const batch = await Promise.all(
    Array.from({ length: 30 }, () => apiStatus(token, "/svc/crm/api/v1/entities/customer/list?limit=1")),
  );
  statuses.push(...batch);
}
console.log(`A risultato: ${histogram(statuses)}  (120 richieste totali)`);

// ── B — controllo auth-public ───────────────────────────────────────────────
console.log("B — controllo auth-public: 7 login falliti stesso username finto...");
const fakeUser = `surface2_probe_never_exists_${Date.now()}`;
const loginStatuses = [];
for (let i = 0; i < 7; i++) loginStatuses.push(await loginStatus(fakeUser));
console.log(`B risultato: ${histogram(loginStatuses)}  (7 tentativi)`);

await destroyEphemeralActor(actor.username).catch(() => {});
console.log("sonda completata — attore effimero rimosso");
