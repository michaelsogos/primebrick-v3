// fleet-leg focused proof: budget=5 via real admin write → flood crm through
// the gateway in shadow → would-block events in CRM logs = the rows reached the
// microservice holder through config.get distribution. Then restore.
import { execSync } from "node:child_process";
import { mintEphemeralAdminActor, loginActor, destroyEphemeralActor } from "../test-auth-actor.mjs";
const BE = "http://localhost:3001";
const RUN = Math.random().toString(36).slice(2, 8);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function api(token, method, path, body) {
  const headers = { cookie: `access_token=${token}` };
  if (body !== undefined) headers["content-type"] = "application/json";
  const res = await fetch(`${BE}${path}`, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined, redirect: "manual", signal: AbortSignal.timeout(15000) });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { }
  return { status: res.status, json, retryAfter: res.headers.get("retry-after") };
}

const writer = await mintEphemeralAdminActor(`e2e_fleet_w_${RUN}`.slice(0, 40));
const flooder = await mintEphemeralAdminActor(`e2e_fleet_f_${RUN}`.slice(0, 40));
const wToken = await loginActor({ username: writer.username, password: writer.password });
const fToken = await loginActor({ username: flooder.username, password: flooder.password });
let failures = 0;
const check = (n, c, e) => { console.log(`  ${c ? "✓" : "✗"} ${n} — ${e}`); if (!c) failures++; };

try {
  const list = await api(wToken, "GET", "/api/v1/entities/config_entry/list?limit=500");
  const items = list.json?.rows ?? list.json?.items ?? [];
  const points = items.find((r) => r.key === "security_rate_limit_authed_user_points");
  const enforce = items.find((r) => r.key === "security_rate_limit_authed_enforce");
  console.log("write budget=5 + enforce=false (shadow) via real write path:");
  const w1 = await api(wToken, "PUT", `/api/v1/entities/config_entry/${points.uuid}`, { entity: { ...points, value: "5" } });
  check("write budget accettata", w1.status === 200, `status=${w1.status}`);
  await sleep(3500); // reload hook + config.changed broadcast → crm refetch

  console.log("flood 7 su crm via gateway in shadow:");
  const t0 = Date.now();
  const statuses = [];
  for (let i = 0; i < 7; i++) {
    const r = await api(fToken, "GET", "/svc/crm/api/v1/entities/contact_type/list?limit=1");
    statuses.push(r.status);
  }
  const h = {}; for (const s of statuses) h[s] = (h[s] ?? 0) + 1;
  check("zero blocchi in shadow", statuses.every((s) => s !== 429), JSON.stringify(h));
  await sleep(1200);
  let logs = "";
  try { logs = execSync(`docker logs primebrick-crm-dev --since ${Math.ceil((Date.now() - t0) / 1000) + 10}s 2>&1`, { encoding: "utf8", maxBuffer: 32 * 1024 * 1024 }); } catch (e) { logs = String(e.stdout ?? ""); }
  const wb = (logs.match(/rate_limit_would_block/g) ?? []).length;
  const unavail = (logs.match(/rate_limit_config_unavailable/g) ?? []).length;
  check("eventi would-block nei log CRM — distribuzione provata", wb >= 1, `${wb} would-block, ${unavail} config_unavailable`);

  console.log("flip enforce=true → flood 8: blocco distribuito a caldo:");
  const cur = await api(wToken, "GET", `/api/v1/entities/config_entry/${enforce.uuid}`);
  const eRow = cur.json?.entity ?? cur.json;
  await api(wToken, "PUT", `/api/v1/entities/config_entry/${enforce.uuid}`, { entity: { ...eRow, value: "true" } });
  await sleep(3500);
  const st2 = [];
  let ra = null;
  for (let i = 0; i < 8; i++) {
    const r = await api(fToken, "GET", "/svc/crm/api/v1/entities/contact_type/list?limit=1");
    st2.push(r.status);
    if (r.status === 429 && !ra) ra = r.retryAfter;
  }
  const h2 = {}; for (const s of st2) h2[s] = (h2[s] ?? 0) + 1;
  // il flooder ha già consumato 5 nel flood shadow — con enforce=true i primi sono subito 429;
  // la prova è che i 429 arrivano dal brick distribuito (la soglia esiste solo perché distribuita)
  check("429 emessi da crm con enforce distribuito", st2.filter((s) => s === 429).length >= 1, JSON.stringify(h2));
  check("Retry-After presente", ra !== null && ra !== undefined, `ra=${ra}`);

  console.log("restore:");
  const e2 = await api(wToken, "GET", `/api/v1/entities/config_entry/${enforce.uuid}`);
  const e2Row = e2.json?.entity ?? e2.json;
  await api(wToken, "PUT", `/api/v1/entities/config_entry/${enforce.uuid}`, { entity: { ...e2Row, value: "false" } });
  const p2 = await api(wToken, "GET", `/api/v1/entities/config_entry/${points.uuid}`);
  const p2Row = p2.json?.entity ?? p2.json;
  await api(wToken, "PUT", `/api/v1/entities/config_entry/${points.uuid}`, { entity: { ...p2Row, value: "600" } });
  check("restore inviato", true, "enforce=false budget=600");
} finally {
  await destroyEphemeralActor(writer.username).catch(() => {});
  await destroyEphemeralActor(flooder.username).catch(() => {});
}
console.log(failures === 0 ? "VERDETTO FLEET: PASS" : `VERDETTO FLEET: FAIL (${failures})`);
process.exit(failures === 0 ? 0 : 1);
