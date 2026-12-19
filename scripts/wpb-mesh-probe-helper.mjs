// wpb-mesh-probe-helper.mjs — mesh probe vehicle for the WP-B spec.
// Copied into primebrick-be-v3 by the harness at runtime (module resolution
// is file-relative) and executed with bun --conditions=development.
// Usage: bun --conditions=development wpb-mesh-probe-runtime.mjs '<json-args>'
//   args: { mode: "reqrep"|"fire", identity: "system"|"user-noperm", subject, payload, timeoutMs? }
// Prints exactly one machine line: PROBE_RESULT:{...}

import pg from 'pg';
import {
  NatsClient,
  SecretVaultReader,
  MessageKeyProvider,
  setMessageKeyProvider,
  systemAuthUser,
  buildNatsAuthHeaders,
  callNats,
  MESSAGE_KEY_MATERIAL_REF,
} from '@primebrick/sdk';

const args = JSON.parse(process.argv[2]);
const NATS_URL = process.env.NATS_URL ?? 'nats://localhost:4222';
const PG_URL = process.env.DATABASE_URL ?? 'postgres://primebrick:primebrick_dev@localhost:5432/primebrick';

function safeSerialize(value) {
  try {
    // Full serialization — never truncated: the harness machine-reads this
    // field (W2 parses it back). The bigint replacer is load-bearing:
    // ext-json materializes integers as bigint and bare JSON.stringify dies.
    return JSON.stringify(value, (_k, v) => (typeof v === 'bigint' ? Number(v) : v));
  } catch {
    return '<unserializable>';
  }
}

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

  const config = { gateway: { headers: {} } };
  const user = args.identity === 'system'
    ? systemAuthUser('wpb-probe')
    : {
        // synthetic HUMAN user without any permission — the control class:
        // proves what a non-privileged human identity can(not) do on the lane
        id: 'wpb-probe-human',
        idp_code: 'wpb-probe',
        email: 'probe@example.invalid',
        name: 'wpb-probe',
        roles: [],
        permissions: new Set(),
        isAdmin: false,
        isSystem: false,
        idp_org: null,
        idp_username: null,
      };
  const headers = buildNatsAuthHeaders(user, config);

  if (args.mode === 'reqrep') {
    try {
      const reply = await callNats(args.subject, args.payload, {
        timeoutMs: args.timeoutMs ?? 6000,
        headers,
      });
      out({ ok: true, accepted: true, reply_kind: typeof reply, reply: safeSerialize(reply) });
    } catch (e) {
      out({ ok: true, accepted: false, error: String(e?.message ?? e).slice(0, 300) });
    }
  } else {
    // fire mode — publish then observe the domain evidence channel requested
    await NatsClient.publish(args.subject, args.payload, headers);
    await new Promise((r) => setTimeout(r, args.settleMs ?? 5000));
    if (args.evidence_sql) {
      const { rows } = await pool.query(args.evidence_sql, args.evidence_params ?? []);
      out({ ok: true, evidence_rows: rows.length, rows: rows.slice(0, 3) });
    } else {
      out({ ok: true, fired: true });
    }
  }
} catch (e) {
  out({ ok: false, phase: 'setup', error: String(e?.message ?? e).slice(0, 300) });
} finally {
  try { await pool.end(); } catch {}
  process.exit(0);
}
