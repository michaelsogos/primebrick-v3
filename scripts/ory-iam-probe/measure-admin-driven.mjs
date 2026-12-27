// Measure: admin-driven extraction of secret material from kratos.
// The PrimeBrick model: WE decide, WE drive, kratos only verifies.
const ADMIN = 'http://localhost:4434/admin';
const out = (l, v) => console.log(`\n### ${l}\n${typeof v === 'string' ? v : JSON.stringify(v, null, 1)?.slice(0, 700)}`);

// 1. create an identity via admin API (the invitation-equivalent: silent provisioning)
const email = `admin-driven-${Date.now()}@example.com`;
const create = await fetch(`${ADMIN}/identities`, {
  method: 'POST', headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ schema_id: 'default', traits: { email, name: { first: 'Admin', last: 'Driven' } } }),
});
const identity = await create.json();
out('1. admin create identity', { status: create.status, id: identity.id?.slice(0, 8), state: identity.state });

// 2. does admin-created identity auto-fire any email? measure courier behavior indirectly:
// check identity verifiable addresses status right after creation
const check = await fetch(`${ADMIN}/identities/${identity.id}`).then(r => r.json());
out('2. verifiable addresses after admin-create', check.verifiable_addresses?.map(a => ({ value: a.value, verified: a.verified, status: a.status })) ?? 'none');

// 3. createRecoveryLinkForIdentity — does v26 have it?
const rl = await fetch(`${ADMIN}/recovery/link`, {
  method: 'POST', headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ identity_id: identity.id, expires_in: '1h' }),
});
const rlBody = await rl.json().catch(() => null);
out('3. POST /admin/recovery/link', { status: rl.status, body: rlBody });

// 4. createRecoveryCodeForIdentity — newer code variant?
const rc = await fetch(`${ADMIN}/recovery/code`, {
  method: 'POST', headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ identity_id: identity.id, expires_in: '1h' }),
});
const rcBody = await rc.json().catch(() => null);
out('4. POST /admin/recovery/code', { status: rc.status, body: rcBody });
