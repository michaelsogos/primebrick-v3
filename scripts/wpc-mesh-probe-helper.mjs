// wpc-mesh-probe-helper.mjs — mesh probe vehicle for the WP-C spec.
// Copied into primebrick-be-v3 by the harness at runtime (module resolution
// is file-relative) and executed with bun --conditions=development.
// Usage: bun --conditions=development temp-wpc-mesh-runtime.mjs '<json-args>'
//   args: { mode: "register-durable", serviceCode, subject }
// mode register-durable: registers a durable route exactly like a service at
//   boot (makeNatsRoutes — the single construction point of work streams),
//   then exits. The harness inspects the born stream's config afterwards.
// Prints exactly one machine line: PROBE_RESULT:{...}

import {
  NatsClient,
  SecretVaultReader,
  MessageKeyProvider,
  setMessageKeyProvider,
  makeNatsRoutes,
  MESSAGE_KEY_MATERIAL_REF,
} from '@primebrick/sdk';
import pg from 'pg';

const args = JSON.parse(process.argv[2]);
const NATS_URL = process.env.NATS_URL ?? 'nats://localhost:4222';
const PG_URL = process.env.DATABASE_URL ?? 'postgres://primebrick:primebrick_dev@localhost:5432/primebrick';

function out(verdict) {
  console.log(`PROBE_RESULT:${JSON.stringify(verdict, (_k, v) => (typeof v === 'bigint' ? Number(v) : v))}`);
}

const pool = new pg.Pool({ connectionString: PG_URL });
try {
  const reader = new SecretVaultReader({ pool, schema: 'system' });
  const provider = new MessageKeyProvider(() => reader.readGenerations(MESSAGE_KEY_MATERIAL_REF));
  await provider.refresh();
  setMessageKeyProvider(provider);
  if (!provider.ready()) {
    out({ ok: false, phase: 'key-provider', error: 'provider not ready' });
    process.exit(0);
  }
  await NatsClient.getConnection(NATS_URL);

  if (args.mode === 'register-durable') {
    try {
      const subs = await makeNatsRoutes(
        [
          {
            subject: args.subject,
            durable: true,
            queue: args.serviceCode,
            verify: async () => null,
            handler: async () => ({}),
          },
        ],
        { serviceCode: args.serviceCode },
      );
      for (const s of subs) { try { s.unsubscribe?.(); } catch { /* draining irrelevant — the process exits */ } }
      out({ ok: true, registered: true, subject: args.subject });
    } catch (e) {
      out({ ok: true, registered: false, error: String(e?.message ?? e).slice(0, 300) });
    }
  } else {
    out({ ok: false, phase: 'args', error: `unknown mode ${args.mode}` });
  }
} catch (e) {
  out({ ok: false, phase: 'boot', error: String(e?.message ?? e).slice(0, 300) });
} finally {
  try { await NatsClient.close?.(); } catch { /* best effort */ }
  await pool.end().catch(() => {});
}
process.exit(0);
