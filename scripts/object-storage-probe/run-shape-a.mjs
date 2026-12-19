import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdir, writeFile } from 'node:fs/promises';
import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { S3SigV4Client } from './sigv4.mjs';

const execFileAsync = promisify(execFile);
const HERE = path.dirname(fileURLToPath(import.meta.url));
const COMPOSE_FILE = path.join(HERE, 'compose.shape-a.yml');
const PROJECT = 'pb-object-shape-a';
const ENDPOINT = 'http://127.0.0.1:28333';
const REPORT_DIR = path.resolve(HERE, '../../ai-plans/artifacts/object-storage-probe');
const ACCESS_KEY = 'probe_access_key';
const SECRET_KEY = 'probe_secret_key';

function runCommand(command, args, { timeout_ms = 30_000, allow_failure = false } = {}) {
  return new Promise((resolve, reject) => {
    execFile(command, args, { timeout: timeout_ms, maxBuffer: 16 * 1024 * 1024 }, (error, stdout, stderr) => {
      if (error && !allow_failure) {
        error.message = `${command} ${args.join(' ')} failed: ${error.message}\n${stderr}`;
        reject(error);
        return;
      }
      resolve({ code: error ? (error.code ?? 1) : 0, stdout, stderr });
    });
  });
}

const compose = (args, opts) => runCommand('docker', ['compose', '-f', COMPOSE_FILE, '-p', PROJECT, ...args], opts);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitFor(label, predicate, { timeout_ms = 60_000, interval_ms = 500 } = {}) {
  const start = Date.now();
  let lastError;
  while (Date.now() - start < timeout_ms) {
    try {
      const result = await predicate();
      if (result) return { ok: true, elapsed_ms: Date.now() - start, result };
    } catch (error) {
      lastError = error;
    }
    await sleep(interval_ms);
  }
  throw new Error(`timeout waiting for ${label} after ${timeout_ms}ms${lastError ? `: ${lastError.message}` : ''}`);
}

function makePayload(label, size = 4096) {
  const payload = Buffer.alloc(size);
  Buffer.from(`pb-shapea-${label}-`).copy(payload, 0);
  randomBytes(64).copy(payload, 128);
  for (let index = 192; index < size; index += 1) payload[index] = index % 251;
  return payload;
}

function responseSummary(response) {
  return {
    status: response.status,
    content_length: response.body.length,
    etag: response.headers.etag,
    version_id: response.headers['x-amz-version-id'],
    error: response.status >= 400 ? response.text.slice(0, 500) : undefined,
  };
}

async function measureResources() {
  const stats = await runCommand('docker', ['stats', '--no-stream', '--format', '{{.Name}}|{{.MemUsage}}|{{.CPUPerc}}'], { timeout_ms: 20_000 });
  const containers = [];
  for (const line of stats.stdout.trim().split(/\r?\n/).filter(Boolean)) {
    const [name, mem, cpu] = line.split('|');
    if (!name?.startsWith(PROJECT)) continue;
    const match = mem?.match(/([\d.]+)([KMG]i?B)/i);
    let mib = 0;
    if (match) {
      const value = Number.parseFloat(match[1]);
      mib = match[2].toLowerCase().startsWith('g') ? value * 1024 : match[2].toLowerCase().startsWith('k') ? value / 1024 : value;
    }
    containers.push({ name, memory_mib: Math.round(mib * 100) / 100, cpu_percent: Number.parseFloat(cpu) || 0 });
  }
  containers.sort((x, y) => x.name.localeCompare(y.name));
  return {
    containers,
    total_memory_mib: Math.round(containers.reduce((sum, c) => sum + c.memory_mib, 0) * 100) / 100,
    total_cpu_percent: Math.round(containers.reduce((sum, c) => sum + c.cpu_percent, 0) * 100) / 100,
  };
}

async function measureDisk() {
  const out = [];
  for (const [service, duPath] of [['seaweedfs', '/data'], ['postgres', '/var/lib/postgresql/data']]) {
    const result = await compose(['exec', '-T', service, 'du', '-sm', duPath], { timeout_ms: 15_000, allow_failure: true });
    const mib = Number.parseInt(result.stdout.trim().split(/\s/)[0], 10);
    if (Number.isFinite(mib)) out.push({ service, path: duPath, mib });
  }
  return out;
}

async function inspectImage() {
  const inspect = await runCommand('docker', ['image', 'inspect', 'chrislusf/seaweedfs:4.56'], { timeout_ms: 15_000 });
  const data = JSON.parse(inspect.stdout)[0];
  return {
    reference: 'chrislusf/seaweedfs:4.56',
    digest: (data.RepoDigests?.[0] ?? '').split('@')[1] ?? null,
    size_bytes: data.Size,
  };
}

export async function runShapeAProbe() {
  const client = new S3SigV4Client({ endpoint: ENDPOINT, access_key: ACCESS_KEY, secret_key: SECRET_KEY });
  const suffix = randomBytes(3).toString('hex');
  const privateBucket = `pb-private-${suffix}`;
  const assetsBucket = `pb-assets-${suffix}`;
  const lockBucket = `pb-lock-${suffix}`;
  const report = {
    schema_version: 1,
    status: 'red',
    generated_at: new Date().toISOString(),
    shape: 'A — single weed server all-in-one (master+volume+filer+S3 one process) + postgres metadata; marginal platform cost 1 container (postgres already exists)',
    image: null,
    s3: { authenticated: {}, anonymous: {} },
    object_lock: {},
    restart_recovery: {},
    resources: {},
    artifacts: {},
    cleanup: {},
  };
  const failures = [];

  const step = async (label, fn) => {
    try {
      return await fn();
    } catch (error) {
      failures.push({ step: label, error: error.message.slice(0, 500) });
      throw error;
    }
  };

  try {
    await compose(['down', '-v', '--remove-orphans'], { timeout_ms: 60_000, allow_failure: true });
    await step('compose_up', async () => {
      await compose(['up', '-d'], { timeout_ms: 180_000 });
    });
    report.image = await inspectImage();

    await step('wait_write_readiness', async () => {
      // Honest readiness: the endpoint answering 403 does NOT mean the system
      // can write — single-node raft self-election and the filer lock ring
      // take seconds after process start. Probe the real end-user semantic:
      // bucket create + object PUT must succeed.
      const bootStart = Date.now();
      await waitFor('write readiness (bucket create + PUT 200)', async () => {
        try {
          const rb = await client.request('PUT', `/pb-readiness-${suffix}`, { timeout_ms: 4000 });
          // 409 BucketAlreadyOwnedByYou means an earlier attempt succeeded
          // server-side during the raft bootstrap window — the bucket exists,
          // which is exactly what readiness needs; the PUT below is the gate.
          if (rb.status !== 200 && rb.status !== 409) return false;
          const rp = await client.request('PUT', `/pb-readiness-${suffix}/probe.bin`, { body: 'x', timeout_ms: 4000 });
          return rp.status === 200;
        } catch {
          return false;
        }
      }, { timeout_ms: 90_000, interval_ms: 1000 });
      report.boot_to_writable_ms = Date.now() - bootStart;
    });

    report.resources.idle = await measureResources();

    const privateKey = 'private/basic.bin';
    const privatePayload = makePayload('basic');
    const auth = report.s3.authenticated;

    await step('s3_matrix', async () => {
      auth.create_bucket = responseSummary(await client.request('PUT', `/${privateBucket}`));
      auth.put_object = responseSummary(await client.request('PUT', `/${privateBucket}/${privateKey}`, { body: privatePayload }));
      auth.head_object = responseSummary(await client.request('HEAD', `/${privateBucket}/${privateKey}`));
      const get = await client.request('GET', `/${privateBucket}/${privateKey}`);
      auth.get_object = responseSummary(get);
      auth.byte_exact_roundtrip = get.body.equals(privatePayload);
      const list = await client.request('GET', `/${privateBucket}`, { query: { 'list-type': 2 } });
      auth.list_objects_v2 = responseSummary(list);
      auth.list_contains_key = list.text.includes(privateKey);

      const presignedUrl = client.presign('GET', `/${privateBucket}/${privateKey}`, { expires_seconds: 300 });
      const presigned = await fetch(presignedUrl, { signal: AbortSignal.timeout(10_000) });
      const presignedBody = Buffer.from(await presigned.arrayBuffer());
      auth.presigned_get = { status: presigned.status, byte_exact: presignedBody.equals(privatePayload) };

      const versioningBucket = `pb-version-${suffix}`;
      auth.create_versioning_bucket = responseSummary(await client.request('PUT', `/${versioningBucket}`));
      const versioningXml = '<VersioningConfiguration xmlns="http://s3.amazonaws.com/doc/2006-03-01/"><Status>Enabled</Status></VersioningConfiguration>';
      auth.put_versioning = responseSummary(await client.request('PUT', `/${versioningBucket}`, { query: { versioning: '' }, body: versioningXml, headers: { 'content-type': 'application/xml' } }));
      const v1 = await client.request('PUT', `/${versioningBucket}/versioned.bin`, { body: makePayload('v1', 512) });
      const v2 = await client.request('PUT', `/${versioningBucket}/versioned.bin`, { body: makePayload('v2', 512) });
      auth.versioning_put_first = responseSummary(v1);
      auth.versioning_put_second = responseSummary(v2);
      auth.version_ids = [v1.headers['x-amz-version-id'], v2.headers['x-amz-version-id']];
      auth.version_ids_distinct = Boolean(auth.version_ids[0] && auth.version_ids[1] && auth.version_ids[0] !== auth.version_ids[1]);

      const mpBucket = `pb-mp-${suffix}`;
      await client.request('PUT', `/${mpBucket}`);
      const initMp = await client.request('POST', `/${mpBucket}/multipart.bin`, { query: { uploads: '' } });
      const uploadId = initMp.text.match(/<UploadId>([^<]+)<\/UploadId>/)?.[1];
      const partPayload = makePayload('part', 6 * 1024 * 1024);
      const part = await client.request('PUT', `/${mpBucket}/multipart.bin`, { query: { partNumber: 1, uploadId }, body: partPayload });
      const completeXml = `<CompleteMultipartUpload xmlns="http://s3.amazonaws.com/doc/2006-03-01/"><Part><PartNumber>1</PartNumber><ETag>${part.headers.etag}</ETag></Part></CompleteMultipartUpload>`;
      auth.multipart_complete = responseSummary(await client.request('POST', `/${mpBucket}/multipart.bin`, { query: { uploadId }, body: completeXml, headers: { 'content-type': 'application/xml' } }));

      auth.create_assets_bucket = responseSummary(await client.request('PUT', `/${assetsBucket}`));
      const assetKey = 'email/v1/logo.png';
      const assetPayload = makePayload('asset', 2048);
      auth.put_public_asset = responseSummary(await client.request('PUT', `/${assetsBucket}/${assetKey}`, { body: assetPayload }));
      const policy = JSON.stringify({
        Version: '2012-10-17',
        Statement: [{ Effect: 'Allow', Principal: '*', Action: ['s3:GetObject'], Resource: [`arn:aws:s3:::${assetsBucket}/*`] }],
      });
      auth.put_public_asset_policy = responseSummary(await client.request('PUT', `/${assetsBucket}`, { query: { policy: '' }, body: policy, headers: { 'content-type': 'application/json' } }));

      const anonPublic = await fetch(`${ENDPOINT}/${assetsBucket}/${assetKey}`, { signal: AbortSignal.timeout(10_000) });
      const anonPublicBody = Buffer.from(await anonPublic.arrayBuffer());
      report.s3.anonymous.public_asset_get = { status: anonPublic.status, byte_exact: anonPublicBody.equals(assetPayload) };
      const anonList = await fetch(`${ENDPOINT}/${assetsBucket}?list-type=2`, { signal: AbortSignal.timeout(10_000) });
      report.s3.anonymous.public_asset_list = { status: anonList.status, denied: anonList.status === 403 };
      const anonPut = await fetch(`${ENDPOINT}/${privateBucket}/forbidden.bin`, { method: 'PUT', body: 'x', signal: AbortSignal.timeout(10_000) });
      report.s3.anonymous.private_put = { status: anonPut.status, denied: anonPut.status === 403 };
      const anonGet = await fetch(`${ENDPOINT}/${privateBucket}/${privateKey}`, { signal: AbortSignal.timeout(10_000) });
      report.s3.anonymous.private_get = { status: anonGet.status, denied: anonGet.status === 403 };

      auth.delete_object = responseSummary(await client.request('DELETE', `/${privateBucket}/private/deleteme.bin`));
      await client.request('PUT', `/${privateBucket}/private/deleteme.bin`, { body: 'x' });
      auth.delete_object = responseSummary(await client.request('DELETE', `/${privateBucket}/private/deleteme.bin`));
    });

    await step('object_lock', async () => {
      const lock = report.object_lock;
      lock.create_lock_bucket = responseSummary(await client.request('PUT', `/${lockBucket}`, {
        headers: { 'x-amz-bucket-object-lock-enabled': 'true' },
      }));
      const retainUntil = new Date(Date.now() + 24 * 3600 * 1000).toISOString();
      const lockedPayload = makePayload('locked', 512);
      lock.put_with_retention = responseSummary(await client.request('PUT', `/${lockBucket}/locked.bin`, {
        body: lockedPayload,
        headers: {
          'x-amz-object-lock-mode': 'COMPLIANCE',
          'x-amz-object-lock-retain-until-date': retainUntil,
        },
      }));
      const lockedVersionId = lock.put_with_retention.version_id;
      // S3 semantics (AWS-identical): plain DELETE on a versioned bucket only
      // creates a delete marker (204). Retention is enforced on the VERSION:
      // DELETE ?versionId must be 403, and GET ?versionId must survive intact.
      const markerDelete = await client.request('DELETE', `/${lockBucket}/locked.bin`);
      lock.plain_delete_marker = responseSummary(markerDelete);
      const versionDelete = await client.request('DELETE', `/${lockBucket}/locked.bin`, { query: { versionId: lockedVersionId } });
      lock.delete_locked_version = responseSummary(versionDelete);
      lock.delete_locked_version.denied = versionDelete.status === 403;
      const versionGet = await client.request('GET', `/${lockBucket}/locked.bin`, { query: { versionId: lockedVersionId } });
      lock.get_locked_version_after_marker = responseSummary(versionGet);
      lock.get_locked_version_after_marker.byte_exact = versionGet.body.equals(lockedPayload);
    });

    await step('restart_recovery', async () => {
      const recovery = report.restart_recovery;
      const crashKey = 'private/crash-test.bin';
      const crashPayload = makePayload('crash');
      recovery.pre_restart_write = responseSummary(await client.request('PUT', `/${privateBucket}/${crashKey}`, { body: crashPayload }));

      await compose(['kill', 'seaweedfs'], { timeout_ms: 30_000 });
      const restartStart = Date.now();
      await compose(['start', 'seaweedfs'], { timeout_ms: 60_000 });
      let firstRead = null;
      let firstError = null;
      while (Date.now() - restartStart < 60_000) {
        try {
          const attempt = await client.request('GET', `/${privateBucket}/${crashKey}`, { timeout_ms: 3000 });
          if (attempt.status === 200) {
            firstRead = attempt;
            break;
          }
          firstError = new Error(`status ${attempt.status}`);
        } catch (error) {
          firstError = error;
        }
        await sleep(500);
      }
      recovery.recovery_ms = Date.now() - restartStart;
      if (!firstRead) {
        recovery.post_restart_read = { status: 0, byte_exact: false, error: `never recovered within 60s: ${firstError?.message}` };
      } else {
        recovery.post_restart_read = responseSummary(firstRead);
        recovery.post_restart_read.byte_exact = firstRead.body.equals(crashPayload);
      }
      const postWrite = await client.request('PUT', `/${privateBucket}/private/post-crash.bin`, { body: makePayload('postcrash', 512), timeout_ms: 15_000 });
      recovery.post_restart_write = responseSummary(postWrite);
    });

    report.resources.post_workload = await measureResources();
    report.resources.disk = await measureDisk();

    report.status = failures.length === 0 ? 'green' : 'red';
  } catch (error) {
    report.status = 'red';
    report.fatal = error.message.slice(0, 1000);
    const logs = await compose(['logs', '--tail', '120', 'seaweedfs'], { timeout_ms: 15_000, allow_failure: true });
    report.seaweedfs_logs_tail = logs.stdout.slice(-6000);
  } finally {
    if (failures.length > 0) report.failures = failures;
    await mkdir(REPORT_DIR, { recursive: true });
    const stamp = report.generated_at.replace(/[:.]/g, '-');
    const reportPath = path.join(REPORT_DIR, `shape-a-${stamp}.json`);
    const down = await compose(['down', '-v', '--remove-orphans'], { timeout_ms: 90_000, allow_failure: true });
    report.cleanup = { compose_down_attempted: true, compose_down_code: down.code };
    await writeFile(reportPath, JSON.stringify(report, null, 2));
    report.artifacts.report_path = path.relative(process.cwd(), reportPath).split(path.sep).join('/');
    await writeFile(reportPath, JSON.stringify(report, null, 2));
  }
  return report;
}
