/**
 * P13 — crm registration sbloccata + etichette nav invariate per l'utente.
 *
 * Ferita: la wave-7 P12 ha seedato input di composizione plural byte-identici
 * ai nav seed storici delle due entità companion dei motivi di cancellazione.
 * Il gate REDUNDANT_NAV_SEED (service-lifecycle-subscriber.ts:390) rifiuta la
 * registrazione di crm — il brick è offline da giorni, export e pagine morte.
 *
 * Cura: soft-delete delle 14 righe ridondanti (2 chiavi × 7 lingue) — la
 * composizione produce byte-identico per costruzione, il fallback FE serve
 * già oggi le 14 rotte senza seed. Zero cambiamento visibile.
 *
 * Contratti end-user:
 * T1 — il payload traduzioni che il FE consuma NON porta più le due chiavi
 *      .nav ridondanti MA porta gli input di composizione con i valori esatti
 *      (garanzia byte-level che l'etichetta visibile non cambia);
 * T2 — crm serve attraverso il gateway (meta entity 200, mai più 502 offline);
 * T3 — la registrazione è sostenuta: heartbeat istanza crm più fresco di 120s.
 */
import { test, beforeAll } from "bun:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { loginActor } from "./test-auth-actor.mjs";

const GW = process.env.GW_BASE ?? "http://127.0.0.1:3001";
const username = process.env.P11_ACTOR_USERNAME;
const password = process.env.P11_ACTOR_PASSWORD;
let auth;

beforeAll(async () => {
  assert.ok(username && password, "P11_ACTOR_USERNAME/PASSWORD richiesti (attore pooled)");
  const login = await loginActor({ username, password });
  // loginActor rende il JWT grezzo — il contratto piattaforma per client
  // non-browser e' Bearer (test-auth-actor.mjs header), mai cookie.
  auth = { authorization: `Bearer ${login.token ?? login}` };
});

const NAV_KEYS = [
  "crm.customers_deleted_at_reasons.nav",
  "crm.customers_deleted_at_reason_graphs.nav",
];
const PLURAL_EXPECTED = {
  "crm.entities.customer_deleted_at_reasons.plural": "Motivi di eliminazione",
  "crm.entities.customer_deleted_at_reason_graph.plural": "Regole dei motivi di eliminazione",
};

test("T1 — payload traduzioni senza seed ridondanti, composizione intatta", async () => {
  const res = await fetch(`${GW}/api/v1/system/translations/crm/it-IT`, { headers: auth });
  assert.equal(res.status, 200, `translations endpoint status ${res.status}`);
  const body = await res.json();
  const entries = body.translations ?? body;
  for (const key of NAV_KEYS) {
    assert.ok(!(key in entries), `chiave ridondante ancora presente nel payload: ${key}`);
  }
  for (const [key, expected] of Object.entries(PLURAL_EXPECTED)) {
    assert.equal(entries[key], expected, `input composizione ${key} atteso "${expected}", trovato "${entries[key]}"`);
  }
});

test("T2 — crm serve attraverso il gateway (mai 502 offline)", async () => {
  const res = await fetch(`${GW}/svc/crm/api/v1/entities/customer/meta`, { headers: auth });
  assert.notEqual(res.status, 502, `crm ancora offline per il gateway (502)`);
  assert.equal(res.status, 200, `meta customer status ${res.status}`);
});

test("T3 — registrazione sostenuta: heartbeat crm fresco (<120s)", () => {
  const out = execFileSync("docker", [
    "exec", "-i", "postgres", "psql", "-U", "primebrick", "-d", "primebrick", "-qAt",
    "-c", "select extract(epoch from (now() - max(last_health_check_at)))::int from public.service_registry where code='crm' and instance_id='crm' and status='online'",
  ], { encoding: "utf8" }).trim();
  const age = Number.parseInt(out, 10);
  assert.ok(Number.isFinite(age), `nessuna riga crm online nel registry (query vuota: "${out}")`);
  assert.ok(age < 120, `heartbeat crm vecchio di ${age}s — registrazione non sostenuta`);
});
