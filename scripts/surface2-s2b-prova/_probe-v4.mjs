import { mintEphemeralAdminActor, loginActor, destroyEphemeralActor } from "../test-auth-actor.mjs";
const RUN = Math.random().toString(36).slice(2, 8);
const actor = await mintEphemeralAdminActor(`e2e_v4probe_${RUN}`.slice(0, 40));
const token = await loginActor({ username: actor.username, password: actor.password });
async function api(method, path, body) {
  const headers = { cookie: `access_token=${token}` };
  if (body !== undefined) headers["content-type"] = "application/json";
  const res = await fetch(`http://localhost:3001${path}`, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(15000) });
  const text = await res.text();
  return { status: res.status, body: text };
}
try {
  // v4 row — same-value rewrite
  const v4uuid = "0501eda4-4725-4e00-ae7d-0114bee1e5d0";
  const get1 = await api("GET", `/api/v1/entities/config_entry/${v4uuid}`);
  console.log("GET v4 row:", get1.status, get1.body.slice(0, 120));
  let row = null;
  try { const j = JSON.parse(get1.body); row = j.entity ?? j; } catch {}
  if (row) {
    const put = await api("PUT", `/api/v1/entities/config_entry/${v4uuid}`, { entity: { ...row, value: row.value } });
    console.log("PUT v4 same-value:", put.status, put.body.slice(0, 250));
  }
  // v7 row control
  const v7uuid = "01a2b498-0fbf-7483-be7a-c58951b3e087";
  const get2 = await api("GET", `/api/v1/entities/config_entry/${v7uuid}`);
  let row2 = null;
  try { const j = JSON.parse(get2.body); row2 = j.entity ?? j; } catch {}
  if (row2) {
    const put2 = await api("PUT", `/api/v1/entities/config_entry/${v7uuid}`, { entity: { ...row2, value: row2.value } });
    console.log("PUT v7 same-value:", put2.status, put2.body.slice(0, 250));
  }
} finally {
  await destroyEphemeralActor(actor.username).catch(() => {});
}
