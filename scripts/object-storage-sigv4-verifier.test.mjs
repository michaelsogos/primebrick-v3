/**
 * S4.4 — SigV4 verifier unit spec (RED-first). The verifier is the security
 * boundary of the whole S3 surface: it MUST accept exactly what the real AWS
 * SDK signs and MUST reject everything else.
 *
 * Harness design (never synthetic signatures): a capture HTTP server receives
 * the EXACT request the AWS SDK produces — real SigV4 material, real
 * canonicalization edge cases. The captured material feeds the verifier.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';

const ACCESS_KEY = 'TESTKEYABCDEFGH123';
const SECRET_KEY = 'testsecretkey-testsecretkey-testsecr';

function captureServer() {
  const captured = [];
  const server = http.createServer((req, res) => {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      captured.push({
        method: req.method,
        url: req.url,
        headers: { ...req.headers },
        body: Buffer.concat(chunks),
      });
      res.writeHead(200, { 'content-type': 'application/xml' });
      res.end('<x/>');
    });
  });
  return { server, captured };
}

async function captureSignedRequest(command) {
  const { server, captured } = captureServer();
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  const client = new S3Client({
    region: 'us-east-1',
    endpoint: `http://127.0.0.1:${port}`,
    forcePathStyle: true,
    credentials: { accessKeyId: ACCESS_KEY, secretAccessKey: SECRET_KEY },
  });
  try { await client.send(command); } catch { /* capture server always 200s — errors irrelevant */ }
  server.close();
  assert.equal(captured.length, 1, 'exactly one signed request must be captured');
  return captured[0];
}

test('SigV4 verifier: real AWS SDK signatures accepted, everything else rejected', async () => {
  // RED — the verifier module does not exist yet
  const mod = await import('../../primebrick-us-v3/storage/src/services/sigv4-verify.ts').catch(() => null);
  assert.ok(mod, 'storage/src/services/sigv4-verify.ts must exist');
  assert.equal(typeof mod.verifySigV4, 'function', 'verifySigV4 must be exported');

  // ── positive: a real PutObject signature verifies ─────────────────────
  const put = await captureSignedRequest(new PutObjectCommand({ Bucket: 'backup', Key: 'a/b/c.txt', Body: 'hello-s3' }));
  const okPut = mod.verifySigV4({
    method: put.method,
    rawPath: put.url.split('?')[0],
    rawQuery: put.url.includes('?') ? put.url.slice(put.url.indexOf('?') + 1) : '',
    headers: put.headers,
    secretKey: SECRET_KEY,
  });
  assert.equal(okPut.ok, true, `real SDK PutObject signature must verify: ${okPut.error ?? ''}`);
  assert.equal(okPut.accessKeyId, ACCESS_KEY, 'the access key id is extracted from the credential scope');

  // ── positive: GetObject (no body, different signed headers shape) ─────
  const get = await captureSignedRequest(new GetObjectCommand({ Bucket: 'backup', Key: 'a/b/c.txt' }));
  const okGet = mod.verifySigV4({
    method: get.method,
    rawPath: get.url.split('?')[0],
    rawQuery: get.url.includes('?') ? get.url.slice(get.url.indexOf('?') + 1) : '',
    headers: get.headers,
    secretKey: SECRET_KEY,
  });
  assert.equal(okGet.ok, true, `real SDK GetObject signature must verify: ${okGet.error ?? ''}`);

  // ── negative: wrong secret NEVER verifies ─────────────────────────────
  const wrongSecret = mod.verifySigV4({
    method: put.method,
    rawPath: put.url.split('?')[0],
    rawQuery: '',
    headers: put.headers,
    secretKey: 'wrongsecret-wrongsecret-wrongsecret1',
  });
  assert.equal(wrongSecret.ok, false, 'wrong secret must NEVER verify');

  // ── negative: tampered signed header (host) NEVER verifies ────────────
  const tamperedHeaders = { ...put.headers, host: 'evil.example.com' };
  const tampered = mod.verifySigV4({
    method: put.method,
    rawPath: put.url.split('?')[0],
    rawQuery: '',
    headers: tamperedHeaders,
    secretKey: SECRET_KEY,
  });
  assert.equal(tampered.ok, false, 'tampered host header must NEVER verify');

  // ── negative: garbage authorization header → clean rejection ──────────
  const garbage = mod.verifySigV4({
    method: 'GET', rawPath: '/x', rawQuery: '',
    headers: { authorization: 'Bearer nonsense' },
    secretKey: SECRET_KEY,
  });
  assert.equal(garbage.ok, false, 'non-SigV4 authorization must be rejected cleanly');

  // ── negative: missing authorization entirely ──────────────────────────
  const missing = mod.verifySigV4({ method: 'GET', rawPath: '/x', rawQuery: '', headers: {}, secretKey: SECRET_KEY });
  assert.equal(missing.ok, false, 'missing authorization must be rejected cleanly');

  // ── structural evidence: what path does the real SDK sign? ────────────
  // Printed into the spec transcript — the canonical-prefix truth the route
  // reconstruction depends on (never assumed).
  console.log(`SIGNED-PATH-EVIDENCE put=${put.url} get=${get.url}`);
  console.log(`SIGNED-HEADERS-EVIDENCE ${put.headers.authorization}`);
});
