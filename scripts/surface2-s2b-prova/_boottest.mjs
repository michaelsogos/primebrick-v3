import { execSync } from "node:child_process";
import { mintEphemeralAdminActor, loginActor, destroyEphemeralActor } from "../test-auth-actor.mjs";
const BE = "http://localhost:3001";
const RUN = Math.random().toString(36).slice(2, 8);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function api(token, method, path, body) {
  const headers = { cookie: `access_token=${token}` };
  if (body !== undefined) headers["content-type"] = "application/json";
  const res = await fetch(`${BE}${path}`, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined, redirect: "manual", signal: AbortSignal.timeout(15000) });
  let json = null; try { json = JSON.parse(await res.text()); } catch { }
  return { status: res.status, json };
}
const writer = await mintEphemeralAdminActor(`e2e_boot_w_${RUN}`.slice(0, 40));
const flooder = await mintEphemeralAdminActor(`e2e_boot_f_${RUN}`.slice(0, 40));
const wToken = await loginActor({ username: writer.username, password: writer.password });
const fToken = await loginActor({ username: flooder.username, password: flooder.password });
try {
  const list = await api(wToken, "GET", "/api/v1/entities/config_entry/list?limit=500");
  const items = list.json?.rows ?? list.json?.items ?? [];
  const points = items.find((r) => r.key === "security_rate_limit_authed_user_points");
  await api(wToken, "PUT", `/api/v1/entities/config_entry/${points.uuid}`, { entity: { ...points, value: "5" } });
  console.log("budget=5 scritto — restart crm-dev (boot-fetch fresco)...");
  execSync("docker restart primebrick-crm-dev", { encoding: "utf8" });
  console.log("attesa boot crm (35s)...");
  await sleep(35000);
  const t0 = Date.now();
  const statuses = [];
  for (let i = 0; i < 7; i++) {
    const r = await api(fToken, "GET", "/svc/crm/api/v1/entities/contact_type/list?limit=1");
    statuses.push(r.status);
  }
  const h = {}; for (const s of statuses) h[s] = (h[s] ?? 0) + 1;
  console.log("flood statuses:", JSON.stringify(h));
  await sleep(1200);
  let logs = "";
  try { logs = execSync(`docker logs primebrick-crm-dev --since ${Math.ceil((Date.now() - t0) / 1000) + 15}s 2>&1`, { encoding: "utf8", maxBuffer: 32 * 1024 * 1024 }); } catch (e) { logs = String(e.stdout ?? ""); }
  const wb = (logs.match(/rate_limit_would_block/g) ?? []).length;
  const unavail = (logs.match(/rate_limit_config_unavailable/g) ?? []).length;
  console.log(`crm events: ${wb} would-block, ${unavail} config_unavailable`);
  console.log(wb >= 1 ? "VERDETTO BOOT-FETCH: PASS — la distribuzione boot-time funziona, il gap e' la propagazione live" : unavail >= 1 ? "VERDETTO: holder crm irraggiungibile anche al boot" : "VERDETTO: consumo assente anche con config fresca — gap nella chain entity");
  const p2 = await api(wToken, "GET", `/api/v1/entities/config_entry/${points.uuid}`);
  const p2Row = p2.json?.entity ?? p2.json;
  await api(wToken, "PUT", `/api/v1/entities/config_entry/${points.uuid}`, { entity: { ...p2Row, value: "600" } });
  console.log("restore budget=600 inviato");
} finally {
  await destroyEphemeralActor(writer.username).catch(() => {});
  await destroyEphemeralActor(flooder.username).catch(() => {});
}
