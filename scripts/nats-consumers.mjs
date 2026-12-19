/**
 * nats-consumers — CLI helper: list the durable consumers of a JetStream
 * stream, one per line. Spec-harness surface (chancellor-docker-dev D6,
 * baptism B9 family): the observation transport is the host-published NATS
 * port — the truth observed is the stream state, identical from anywhere.
 *
 * Usage: node scripts/nats-consumers.mjs <STREAM_NAME>
 * Exit 0 with the names on stdout; exit 1 on connection/stream failure.
 */
import { createRequire } from 'node:module';

const stream = process.argv[2];
if (!stream) {
  console.error('usage: node scripts/nats-consumers.mjs <STREAM_NAME>');
  process.exit(2);
}

const req = createRequire('D:/git/primebrick/primebrick-be-v3/package.json');
const { connect } = req('@nats-io/transport-node');
const { jetstreamManager } = req('@nats-io/jetstream');

const nc = await connect({ servers: process.env.E2E_NATS_URL ?? 'nats://127.0.0.1:4222', timeout: 5000 });
try {
  const jsm = await jetstreamManager(nc);
  for await (const c of jsm.consumers.list(stream)) console.log(c.name);
} finally {
  await nc.close();
}
