import { mintEphemeralAdminActor, loginActor, destroyEphemeralActor } from "../test-auth-actor.mjs";
const BE = "http://localhost:3001";
const a = await mintEphemeralAdminActor("e2e_dbg_probe2");
const token = await loginActor({ username: a.username, password: a.password });
try {
  const list = await fetch(`${BE}/api/v1/entities/config_entry/list?limit=500`, { headers: { cookie: `access_token=${token}` } });
  const lj = await list.json();
  const items = lj.items ?? lj.rows ?? lj.data ?? [];
  const row = items.find((r) => r.key === "security_rate_limit_authed_user_points");
  console.log("row keys:", Object.keys(row).join(","));
  // envelope probe 1 — full row spread
  const p1 = await fetch(`${BE}/api/v1/entities/config_entry/${row.uuid}`, {
    method: "PUT", headers: { cookie: `access_token=${token}`, "content-type": "application/json" },
    body: JSON.stringify({ entity: { ...row, value: "5" } }),
  });
  console.log("P1 full-row:", p1.status, JSON.stringify(await p1.json().catch(() => null)).slice(0, 500));
  // envelope probe 2 — minimal writable fields
  const p2 = await fetch(`${BE}/api/v1/entities/config_entry/${row.uuid}`, {
    method: "PUT", headers: { cookie: `access_token=${token}`, "content-type": "application/json" },
    body: JSON.stringify({ entity: { uuid: row.uuid, version: row.version, key: row.key, type: row.type, value: "5" } }),
  });
  console.log("P2 minimal:", p2.status, JSON.stringify(await p2.json().catch(() => null)).slice(0, 500));
  // probe 3 — value as number not string
  const p3 = await fetch(`${BE}/api/v1/entities/config_entry/${row.uuid}`, {
    method: "PUT", headers: { cookie: `access_token=${token}`, "content-type": "application/json" },
    body: JSON.stringify({ entity: { ...row, value: "5", version: row.version } }),
  });
  console.log("P3 again:", p3.status, JSON.stringify(await p3.json().catch(() => null)).slice(0, 500));
} finally {
  await destroyEphemeralActor(a.username);
}
