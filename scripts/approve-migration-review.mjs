// approve-migration-review — governed remediation: approva una patch pending_review
// attraverso il cammino end-user vero (proxy edge + pin di istanza), misura il prima/dopo.
// Uso: node scripts/approve-migration-review.mjs <instance_pin> <patch_name_senza_sql>
import { mintEphemeralAdminActor, loginActor, destroyEphemeralActor } from './test-auth-actor.mjs';

const [pin, patchName] = process.argv.slice(2);
if (!pin || !patchName) {
  console.error('uso: node approve-migration-review.mjs <instance_pin> <patch_name>');
  process.exit(1);
}
const EDGE = 'http://localhost:3001';
const PIN_H = { 'x-pb-instance-pin': pin };

const actor = await mintEphemeralAdminActor();
try {
  const token = await loginActor(actor);
  const auth = { authorization: `Bearer ${token}`, 'content-type': 'application/json', ...PIN_H };

  const before = await fetch(`${EDGE}/api/v1/system/db-migration/status`, { headers: auth });
  const beforeBody = await before.json().catch(() => null);
  console.log(`PRIMA: http=${before.status} degraded=${beforeBody?.degraded ?? '?'} pending_review=${JSON.stringify(beforeBody?.patches?.filter?.((p) => p.status === 'pending_review').map((p) => p.patch_name) ?? [])}`);
  if (before.status !== 200) { console.log('RIFIUTO/irraggiungibile — il cammino proxy+pin non copre questa rotta?'); process.exit(2); }

  const res = await fetch(`${EDGE}/api/v1/system/db-migration/approve`, {
    method: 'POST', headers: auth,
    body: JSON.stringify({ patch_name: patchName, note: 'drivex-lane: revisione meccanica completata — alter gia no-op nel db condiviso (colonne gia char(64)), creates additive. Approvata per utente.' }),
  });
  const body = await res.json().catch(() => null);
  console.log(`APPROVE: http=${res.status} degraded_dopo=${body?.result?.degraded ?? '?'}`);

  await new Promise((r) => setTimeout(r, 3000));
  const after = await fetch(`${EDGE}/api/v1/system/db-migration/status`, { headers: auth });
  const afterBody = await after.json().catch(() => null);
  const applied = afterBody?.patches?.find?.((p) => p.patch_name === patchName)?.status ?? '?';
  console.log(`DOPO: http=${after.status} degraded=${afterBody?.degraded ?? '?'} patch_status=${applied}`);
  process.exit(afterBody?.degraded === false && applied === 'applied' ? 0 : 3);
} finally {
  await destroyEphemeralActor(actor.username).catch(() => {});
}
