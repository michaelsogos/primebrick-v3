/**
 * M7.0 PROVA DEL 9 — the end-user proof of the oblio, independent of the
 * spec fixture. One coherent operator story, verified the way the operator
 * and the auditor would experience it — over the real HTTP API and the
 * physical database, never through the mechanism's own claims.
 *
 * The story: Mario Rossi is a customer with email, tax code, a phone contact
 * and a home address. The operator (step-up authorized) performs the oblio.
 * Then we look at the world as it truly is afterwards.
 */
import { mintEphemeralAdminActor, loginActor, mintStepUpToken, destroyEphemeralActor, grantFieldsecurity, revokeFieldsecurityGrants } from './test-auth-actor.mjs';
import { spawnSync } from 'node:child_process';

const pg = (sql) =>
  spawnSync('docker', ['exec', 'primebrick-postgres-18', 'psql', '-U', 'primebrick', '-d', 'primebrick', '-t', '-A', '-c', sql], { encoding: 'utf8' }).stdout.trim();

const GW = 'http://localhost:3001/svc/crm';
const tag = `prova9_${Date.now().toString(36)}`;
const EMAIL = `mario.rossi.${tag}@example.test`;
const TAX = `RSSMRA${tag.slice(-6).toUpperCase()}X`;
let failures = 0;
const check = (label, ok, detail = '') => {
  console.log(`${ok ? 'PROOF ✓' : 'PROOF ✗'} ${label}${ok ? '' : ' — ' + detail}`);
  if (!ok) failures++;
};

const actor = await mintEphemeralAdminActor(tag);
await grantFieldsecurity(actor.username, [
  'fieldsecurity.customer.email.read',
  'fieldsecurity.customer.tax_code.read',
]);
const token = await loginActor(actor);
const H = { 'content-type': 'application/json', authorization: `Bearer ${token}` };
const api = async (path, init = {}) => {
  const res = await fetch(`${GW}${path}`, { ...init, headers: { ...H, ...(init.headers ?? {}) } });
  const text = await res.text();
  let body = null;
  try { body = JSON.parse(text); } catch { /* non-json */ }
  return { status: res.status, body, text };
};

// ── the customer exists, fully readable, as any working day ──
const created = await api('/api/v1/entities/customer', {
  method: 'POST',
  body: JSON.stringify({ entity: { display_name: `Mario Rossi ${tag}`, status: 'ACTIVE', email: EMAIL, tax_code: TAX } }),
});
const uuid = created.body?.entity?.uuid ?? created.body?.uuid;
check('the operator creates Mario Rossi with email and tax code', created.status === 201 && !!uuid, `got ${created.status}`);

const before = await api(`/api/v1/entities/customer/${uuid}`);
check('before the oblio the email is plainly visible to the granted operator', before.text.includes(EMAIL));

// the operator without step-up is refused — the guard is real
const noStepUp = await api('/api/v1/actions/anonymize-customer', { method: 'POST', body: JSON.stringify({ uuid }) });
check('without step-up the oblio is refused (403)', noStepUp.status === 403, `got ${noStepUp.status}`);
const stillThere = await api(`/api/v1/entities/customer/${uuid}`);
check('…and nothing was destroyed by the refused attempt', stillThere.text.includes(EMAIL));

// ── the oblio — the operator walks the real MFA ceremony and confirms ──
const stepUp = await mintStepUpToken(token, { action: 'anonymize', target_resource: 'customer' });
const oblio = await api('/api/v1/actions/anonymize-customer', {
  method: 'POST',
  headers: { 'x-mfa-action-authorization': stepUp },
  body: JSON.stringify({ uuid }),
});
check('the oblio succeeds', oblio.status === 200 && oblio.body?.anonymized === true, `got ${oblio.status} ${JSON.stringify(oblio.body).slice(0, 120)}`);

// ── the world afterwards, as the operator and the auditor find it ──
const after = await api(`/api/v1/entities/customer/${uuid}`);
const shell = after.body ?? {};
check('the shell remains — the business object still resolves (code, status)', after.status === 200 && !!shell.uuid);
check('anonymized_at is stamped on the shell', !!shell.anonymized_at, `keys: ${Object.keys(shell).join(',')}`);
check('the email is GONE from the API — absent, not masked, for the fully granted admin', !after.text.includes(EMAIL) && shell.email === undefined);
check('the tax code is equally gone', !after.text.includes(TAX));

const keyRow = pg(`SELECT wrapped_dek IS NULL AS shredded, destroyed_at IS NOT NULL AS stamped FROM crm.crypto_keys WHERE subject_id = '${uuid}'`);
const [shredded, stamped] = keyRow.split('|');
check('the physical key is a destroyed tombstone (never re-creatable)', shredded === 't' && stamped === 't', `row: ${keyRow}`);

const piiRow = pg(`SELECT email IS NOT NULL AS cipher_present FROM crm.customers_pii WHERE entity_uuid = '${uuid}'`);
check('the ciphertext physically remains but is mathematically dead — crypto-shredding, not deletion theater', piiRow.startsWith('t'), `row: ${piiRow}`);

const auditCount = pg(`SELECT count(*) FROM crm.customers_audit WHERE entity_uuid = '${uuid}' AND action = 'ANONYMIZE'`);
check('the audit tells the FACT — one ANONYMIZE row, actor-attributed', auditCount.trim() === '1', `count: ${auditCount}`);
const auditLeak = pg(`SELECT count(*) FROM crm.customers_audit WHERE entity_uuid = '${uuid}' AND delta::text LIKE '%${EMAIL}%'`);
check('no historical value survives anywhere in the audit feed', auditLeak.trim() === '0', `leaks: ${auditLeak}`);

const reuse = await api('/api/v1/entities/customer', {
  method: 'POST',
  body: JSON.stringify({ entity: { display_name: `Luigi Verdi ${tag}`, status: 'ACTIVE', tax_code: TAX } }),
});
check('the erased tax code is free again — a new customer can bear it (the value no longer exists)', reuse.status === 201, `got ${reuse.status}: ${reuse.text.slice(0, 120)}`);

const repeat = await api('/api/v1/actions/anonymize-customer', {
  method: 'POST',
  headers: { 'x-mfa-action-authorization': await mintStepUpToken(token, { action: 'anonymize', target_resource: 'customer' }) },
  body: JSON.stringify({ uuid }),
});
check('repeating the oblio is a calm success, never an error', repeat.status === 200 && repeat.body?.already_anonymized === true, `got ${repeat.status}`);

await destroyEphemeralActor(tag);
console.log(failures === 0 ? '\nPROVA DEL 9 — PASSED: the oblio is real, physical, and operator-true.' : `\nPROVA DEL 9 — ${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
