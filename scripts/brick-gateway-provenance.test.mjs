// brick-gateway-provenance — W4 end-user spec: the python brick behind the REAL
// internal-provenance contract. What this measures (never the mechanism):
//   P1/P2/P3 — a real authenticated actor reaches python routes THROUGH the
//              gateway, exactly like the browser does (entity list, RPC action,
//              module-assets chunk) — the consumption path of the launcher
//   P4 — forged cleartext x-user-* identity sent directly to the brick is
//        rejected as the injection attempt it is (never trusted)
//   P5 — unsigned direct traffic to a non-exempt route dies AUTH_SIGNATURE_MISSING
//   P6 — /health stays public without any signature (liveness never gated)
// RED at authoring time: python has no transport-edge at all — P1-P3 401
// AUTH_USER_CONTEXT_MISSING, P4 accepted (the hole), P5 wrong code.
import { mintEphemeralAdminActor, loginActor } from './test-auth-actor.mjs';

const BE = process.env.BE_URL ?? 'http://localhost:3001';
const BRICK = process.env.BRICK_URL ?? 'http://localhost:3020';
const CODE = process.env.BRICK_CODE ?? 'boilerplate';

let pass = 0, fail = 0;
function report(ok, label, detail = '') {
  if (ok) { pass++; console.log(`PASS ${label}`); }
  else { fail++; console.log(`FAIL ${label}${detail ? ' — ' + detail : ''}`); }
}

const actor = await mintEphemeralAdminActor(`w4prov${Date.now()}`);
const token = await loginActor(actor);
const authH = { authorization: `Bearer ${token}` };

// P1 — authenticated entity list through the gateway (the launcher's list path)
{
  const res = await fetch(`${BE}/svc/${CODE}/api/v1/entities/test_item/list?page=1&page_size=1`, { headers: authH, signal: AbortSignal.timeout(8000) });
  let code = ''; try { code = (await res.json())?.internal_code ?? ''; } catch {}
  report(res.status === 200, 'P1 — authenticated entity list through gateway answers 200', `status ${res.status} ${code}`);
}

// P2 — server-info RPC action through the gateway (the custom page's data path)
{
  const res = await fetch(`${BE}/svc/${CODE}/api/v1/actions/server-info`, { headers: authH, signal: AbortSignal.timeout(8000) });
  let body = null; try { body = await res.json(); } catch {}
  const ok = res.status === 200 && body?.service === CODE && typeof body?.version === 'string';
  report(ok, 'P2 — server-info RPC through gateway answers 200 honest shape', `status ${res.status} keys=${body ? Object.keys(body).join(',') : 'none'}`);
}

// P3 — module-assets chunk through the gateway (the browser's page fetch)
{
  const res = await fetch(`${BE}/svc/${CODE}/api/v1/module-assets/${CODE}-pages.js`, { headers: authH, signal: AbortSignal.timeout(8000) });
  const ct = res.headers.get('content-type') ?? '';
  const ok = res.status === 200 && ct.includes('javascript');
  report(ok, 'P3 — module-assets chunk through gateway answers 200 as javascript', `status ${res.status} ct=${ct}`);
}

// P4 — forged cleartext identity direct to the brick must die as injection
{
  const res = await fetch(`${BRICK}/api/v1/entities/test_item/list?page=1&page_size=1`, {
    headers: { 'x-user-id': 'forged-attacker', 'x-user-roles': 'admin', 'x-user-is-admin': 'true' },
    signal: AbortSignal.timeout(8000),
  });
  report(res.status === 401, 'P4 — forged cleartext x-user-* direct is rejected 401 (injection dead)', `status ${res.status}`);
}

// P5 — unsigned direct traffic to a non-exempt route dies AUTH_SIGNATURE_MISSING
{
  const res = await fetch(`${BRICK}/api/v1/entities/test_item/list?page=1&page_size=1`, { signal: AbortSignal.timeout(8000) });
  let code = ''; try { code = (await res.json())?.internal_code ?? ''; } catch {}
  report(res.status === 401 && code === 'AUTH_SIGNATURE_MISSING', 'P5 — unsigned direct traffic dies AUTH_SIGNATURE_MISSING', `status ${res.status} code=${code}`);
}

// P6 — /health stays public without any signature
{
  const res = await fetch(`${BRICK}/health`, { signal: AbortSignal.timeout(8000) });
  report(res.status === 200, 'P6 — /health public without signature', `status ${res.status}`);
}

console.log(`\nbrick-gateway-provenance [${CODE}] — PASS ${pass} FAIL ${fail} total ${pass + fail}`);
process.exit(fail > 0 ? 1 : 0);
