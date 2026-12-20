// brick-instance-pin — W5 end-user spec: the python brick is a first-class
// citizen of the instance-pin fabric (arch-dynamic-port-fabric S1), exactly
// like every TypeScript brick. What this measures (never the mechanism):
//   P1 — the service_registry row carries a LIVE instance_id in the
//        contractual grammar (NATS token [a-z0-9-]) — the identity the
//        proxy pins against exists and is discoverable
//   P2 — the brick's public /health exposes the SAME instance_id the
//        registry carries — one identity, two planes, never divergent
//   P3 — pin routing through the real gateway: a request carrying
//        x-pb-instance-pin with the live id reaches the brick (200); a pin
//        naming a dead/foreign instance dies 502 PIN_INSTANCE_UNAVAILABLE —
//        never a silent reroute
// RED at authoring time: the python sdk has no instance identity at all —
// P1 empty column, P2 missing field, P3 no live pin to match.
import { spawnSync } from 'node:child_process';
import { mintEphemeralAdminActor, loginActor } from './test-auth-actor.mjs';

const BE = process.env.BE_URL ?? 'http://localhost:3001';
const BRICK = process.env.BRICK_URL ?? 'http://localhost:3020';
const CODE = process.env.BRICK_CODE ?? 'boilerplate';

let pass = 0, fail = 0;
function report(ok, label, detail = '') {
  if (ok) { pass++; console.log(`PASS ${label}`); }
  else { fail++; console.log(`FAIL ${label}${detail ? ' — ' + detail : ''}`); }
}

function psql(sql) {
  const r = spawnSync('docker', ['exec', '-i', 'primebrick-postgres-18', 'psql', '-v', 'ON_ERROR_STOP=1', '-U', 'primebrick', '-d', 'primebrick', '-qAt'], {
    input: sql, encoding: 'utf8', timeout: 15000,
  });
  return (r.stdout ?? '').trim();
}

// P1 — the registry row carries a live instance_id in the contractual grammar
const registryIid = psql(`select coalesce(instance_id,'') from public.service_registry where code = '${CODE}' and deleted_at is null order by updated_at desc limit 1`);
{
  const ok = /^[a-z0-9-]+$/.test(registryIid) && registryIid.length >= 8;
  report(ok, 'P1 — service_registry carries a live instance_id in the NATS-token grammar', `value='${registryIid || '(empty)'}'`);
}

// P2 — public /health exposes the SAME instance_id (one identity, two planes)
let healthIid = '';
{
  const res = await fetch(`${BRICK}/health`, { signal: AbortSignal.timeout(8000) }).catch(() => null);
  let body = null; try { body = await res?.json(); } catch {}
  healthIid = typeof body?.instance_id === 'string' ? body.instance_id : '';
  const ok = healthIid.length > 0 && healthIid === registryIid;
  report(ok, 'P2 — /health exposes the same instance_id the registry carries', `health='${healthIid || '(missing)'}' registry='${registryIid || '(empty)'}'`);
}

// P3 — pin routing through the real gateway: live pin reaches the brick,
// dead pin dies explicit — never silent reroute.
const actor = await mintEphemeralAdminActor(`w5pin${Date.now()}`);
const token = await loginActor(actor);
const authH = { authorization: `Bearer ${token}` };
const LIST = `${BE}/svc/${CODE}/api/v1/entities/test_item/list?page=1&page_size=1`;
{
  const pin = healthIid || registryIid;
  const res = await fetch(LIST, { headers: { ...authH, 'x-pb-instance-pin': pin }, signal: AbortSignal.timeout(8000) }).catch(() => null);
  // vacuity guard: an empty pin is no pin at all — the 200 would prove nothing.
  const ok = pin.length > 0 && res?.status === 200;
  report(ok, 'P3a — request pinned to the live instance_id reaches the brick through the gateway', `pin='${pin || '(empty — vacuous)'}' status ${res?.status}`);
}
{
  const res = await fetch(LIST, { headers: { ...authH, 'x-pb-instance-pin': 'dead-instance-neverexisted' }, signal: AbortSignal.timeout(8000) }).catch(() => null);
  let code = ''; try { code = (await res?.json())?.internal_code ?? ''; } catch {}
  const ok = res?.status === 502 && code === 'PIN_INSTANCE_UNAVAILABLE';
  report(ok, 'P3b — pin naming a dead instance dies 502 PIN_INSTANCE_UNAVAILABLE, never silent reroute', `status ${res?.status} code=${code || '(none)'}`);
}

console.log(`\n${fail === 0 ? 'ALL GREEN' : 'RED'} — pass=${pass} fail=${fail}`);
process.exit(fail === 0 ? 0 : 1);
