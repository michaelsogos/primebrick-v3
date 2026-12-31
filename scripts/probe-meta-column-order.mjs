// probe-meta-column-order — lane utility: measures the WIRE TRUTH of entity
// meta column arrays vs their declared `order` fields, through the real edge.
// Answers: which producers feed scrambled arrays (the E2 defect surface).
import { mintEphemeralAdminActor, loginActor, destroyEphemeralActor } from './test-auth-actor.mjs';

const BE = process.env.BE_BASE_URL ?? 'http://localhost:3001';

async function getJson(path, token, pin) {
  const res = await fetch(`${BE}${path}`, {
    headers: { authorization: `Bearer ${token}`, ...(pin ? { 'x-pb-instance-pin': pin } : {}) },
    signal: AbortSignal.timeout(15000),
  });
  return { status: res.status, body: await res.json().catch(() => null) };
}

const actor = await mintEphemeralAdminActor();
try {
  const token = await loginActor(actor);
  // entities served by avalon lane (pin) — object is the admin storage view
  const pin = process.argv[2];
  const candidates = ['object', 'namespace', 'object_version', 'access_ticket'];
  for (const ent of candidates) {
    const { status, body } = await getJson(`/svc/avalon/api/v1/entities/${ent}/meta`, token, pin);
    if (!body?.columns) { console.log(`${ent}: http=${status} no columns`); continue; }
    const arr = body.columns.map((c) => `${c.key}${c.sticky ? '*' : ''}${c.order !== undefined ? `#${c.order}` : ''}`);
    // array positions of sticky columns vs their order fields
    const stickies = body.columns.filter((c) => c.sticky).map((c) => ({ key: c.key, order: c.order, pos: body.columns.indexOf(c) }));
    const scrambled = stickies.length > 1 && stickies.some((s, i) => i > 0 && Number(s.order) < Number(stickies[i - 1].order));
    console.log(`${ent}: sticky=${stickies.map((s) => `${s.key}@pos${s.pos}/ord${s.order}`).join(' ')} ${scrambled ? 'SCRAMBLED' : 'aligned'}`);
    console.log(`  array[0..5]: ${arr.slice(0, 6).join(' ')}`);
  }
} finally {
  await destroyEphemeralActor(actor.username).catch(() => {});
}
