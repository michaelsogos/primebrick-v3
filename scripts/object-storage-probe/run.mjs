import { execFile } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { S3SigV4Client, unsignedRequest } from './sigv4.mjs';

const MODULE_DIR = path.dirname(fileURLToPath(import.meta.url));
const WORKSPACE_DIR = path.resolve(MODULE_DIR, '..', '..');
const COMPOSE_FILE = path.join(MODULE_DIR, 'compose.seaweedfs.yml');
const ARTIFACT_DIR = path.join(WORKSPACE_DIR, 'ai-plans', 'artifacts', 'object-storage-probe');
const PROJECT = 'pb-object-storage-probe';
const IMAGE = 'chrislusf/seaweedfs:4.56';
const ENDPOINT = 'http://127.0.0.1:28333';
const ENDPOINT_B = 'http://127.0.0.1:28334';
const MASTER_PORTS = [29333, 29334, 29335];
const ACCESS_KEY = 'probe_access_key';
const SECRET_KEY = 'probe_secret_key';

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function runCommand(command, args, { cwd = WORKSPACE_DIR, timeout_ms = 30_000, allow_failure = false } = {}) {
  return new Promise((resolve, reject) => {
    execFile(command, args, { cwd, timeout: timeout_ms, windowsHide: true, maxBuffer: 16 * 1024 * 1024 }, (error, stdout, stderr) => {
      const result = {
        command: [command, ...args].join(' '),
        code: error && typeof error.code === 'number' ? error.code : 0,
        stdout: String(stdout),
        stderr: String(stderr),
      };
      if (error && !allow_failure) {
        const failure = new Error(`command failed (${result.code}): ${result.command}\n${result.stderr || result.stdout}`);
        failure.result = result;
        reject(failure);
      } else {
        resolve(result);
      }
    });
  });
}

function compose(args, options = {}) {
  return runCommand('docker', ['compose', '-f', COMPOSE_FILE, '-p', PROJECT, ...args], options);
}

async function waitFor(description, fn, { timeout_ms = 30_000, interval_ms = 500 } = {}) {
  const started = Date.now();
  let lastError;
  while (Date.now() - started < timeout_ms) {
    try {
      const value = await fn();
      if (value) {
        return { value, elapsed_ms: Date.now() - started };
      }
    } catch (error) {
      lastError = error;
    }
    await sleep(interval_ms);
  }
  const detail = lastError ? ` Last error: ${lastError.message}` : '';
  throw new Error(`timeout waiting for ${description} after ${timeout_ms}ms.${detail}`);
}

async function fetchJson(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(5_000) });
  if (!response.ok) throw new Error(`${url} returned HTTP ${response.status}`);
  return response.json();
}

function normalizeRaftLeader(leader) {
  const [service, portPart] = String(leader).split(':');
  const port = String(portPart || '').split('.')[0];
  return service && port ? `${service}:${port}` : String(leader);
}

async function readRaftLeader() {
  for (const port of MASTER_PORTS) {
    try {
      const json = await fetchJson(`http://127.0.0.1:${port}/cluster/status`);
      if (json.Leader) return normalizeRaftLeader(json.Leader);
    } catch {}
  }
  return null;
}

async function waitForS3Tcp() {
  await fetch(ENDPOINT, { method: 'GET', signal: AbortSignal.timeout(5_000) });
  return true;
}

function parseMemoryMib(memUsage) {
  const match = String(memUsage).trim().match(/^([0-9.]+)\s*([A-Za-z]+)/);
  if (!match) return 0;
  const value = Number(match[1]);
  const unit = match[2].toLowerCase();
  if (unit === 'b') return value / 1024 / 1024;
  if (unit === 'kib' || unit === 'kb') return value / 1024;
  if (unit === 'mib' || unit === 'mb') return value;
  if (unit === 'gib' || unit === 'gb') return value * 1024;
  return value;
}

async function measureResources() {
  const ps = await runCommand('docker', ['ps', '--filter', `label=com.docker.compose.project=${PROJECT}`, '--format', '{{.Names}}']);
  const names = ps.stdout.split(/\r?\n/).map((line) => line.trim()).filter(Boolean).sort();
  if (names.length === 0) return { containers: [], total_memory_mib: 0, total_cpu_percent: 0 };
  const stats = await runCommand('docker', ['stats', '--no-stream', '--format', '{{json .}}', ...names]);
  const containers = stats.stdout.split(/\r?\n/).filter(Boolean).map((line) => {
    const row = JSON.parse(line);
    return {
      name: row.Name,
      cpu_percent: Number(String(row.CPUPerc).replace('%', '')) || 0,
      memory_mib: parseMemoryMib(row.MemUsage),
      memory_usage: row.MemUsage,
      memory_percent: Number(String(row.MemPerc).replace('%', '')) || 0,
      pids: Number(row.PIDs) || 0,
    };
  }).sort((a, b) => a.name.localeCompare(b.name));
  return {
    containers,
    total_memory_mib: Number(containers.reduce((sum, row) => sum + row.memory_mib, 0).toFixed(2)),
    total_cpu_percent: Number(containers.reduce((sum, row) => sum + row.cpu_percent, 0).toFixed(2)),
  };
}

async function measureDisk() {
  const services = [
    { service: 'master0', path: '/data' },
    { service: 'master1', path: '/data' },
    { service: 'master2', path: '/data' },
    { service: 'volume1', path: '/data' },
    { service: 'volume2', path: '/data' },
    { service: 'volume3', path: '/data' },
    { service: 'postgres', path: '/var/lib/postgresql/data' },
  ];
  const measurements = [];
  for (const entry of services) {
    const result = await compose(['exec', '-T', entry.service, 'sh', '-c', `du -sm ${entry.path}`], { allow_failure: true, timeout_ms: 10_000 });
    const firstLine = result.stdout.trim().split(/\r?\n/)[0] || '';
    const mib = Number(firstLine.split(/\s+/)[0]);
    if (result.code === 0 && Number.isFinite(mib)) {
      measurements.push({ service: entry.service, path: entry.path, mib });
    } else {
      measurements.push({ service: entry.service, path: entry.path, error: (result.stderr || result.stdout).trim().slice(0, 300) });
    }
  }
  return { measurements };
}

async function waitForServiceHealthy(service, { timeout_ms = 30_000 } = {}) {
  await waitFor(`${service} Docker health`, async () => {
    const idResult = await compose(['ps', '-q', service], { timeout_ms: 10_000 });
    const containerId = idResult.stdout.trim().split(/\r?\n/)[0];
    if (!containerId) return false;
    const inspect = await runCommand('docker', ['inspect', '--format', '{{.State.Health.Status}}', containerId], { timeout_ms: 10_000, allow_failure: true });
    return inspect.stdout.trim() === 'healthy';
  }, { timeout_ms, interval_ms: 500 });
}

async function inspectImage() {
  const result = await runCommand('docker', ['image', 'inspect', IMAGE]);
  const rows = JSON.parse(result.stdout);
  const row = rows[0];
  const repoDigest = Array.isArray(row.RepoDigests)
    ? row.RepoDigests.find((entry) => entry.startsWith('chrislusf/seaweedfs@sha256:'))
    : null;
  return {
    reference: IMAGE,
    digest: repoDigest ? repoDigest.split('@')[1] : row.Id,
    size_bytes: row.Size,
  };
}

function responseSummary(response) {
  const summary = { status: response.status };
  if (response.status >= 400) summary.error = response.text.slice(0, 500);
  return summary;
}

function denied(response) {
  return {
    status: response.status,
    denied: response.status === 401 || response.status === 403,
    error: response.text.slice(0, 300),
  };
}

function makePayload(label) {
  const prefix = Buffer.from(`primebrick ${label}\n`, 'utf8');
  const binary = Buffer.alloc(4096);
  for (let index = 0; index < binary.length; index += 1) binary[index] = index % 251;
  return Buffer.concat([prefix, binary]);
}

function extractXmlValue(text, tag) {
  const match = text.match(new RegExp(`<${tag}>([^<]+)</${tag}>`));
  return match ? match[1] : null;
}

async function pollAnonymousGet(key, bucket, expected) {
  const result = await waitFor('anonymous public asset GET', async () => {
    const response = await unsignedRequest(ENDPOINT, 'GET', `/${bucket}/${key}`);
    return response.status === 200 ? response : null;
  }, { timeout_ms: 10_000, interval_ms: 500 });
  return {
    ...responseSummary(result.value),
    byte_exact: result.value.body.equals(expected),
  };
}

async function putWithRecoveryProbe(client, bucket, key, payload, { timeout_ms = 45_000, attempt_timeout_ms = 10_000, interval_ms = 1_000 } = {}) {
  const started = Date.now();
  const attempts = [];
  while (Date.now() - started < timeout_ms) {
    const attemptStarted = Date.now();
    try {
      const response = await client.request('PUT', `/${bucket}/${key}`, { body: payload, timeout_ms: attempt_timeout_ms });
      attempts.push({ status: response.status, duration_ms: Date.now() - attemptStarted });
      if (response.status === 200) {
        return { response, attempts, duration_ms: Date.now() - started };
      }
    } catch (error) {
      attempts.push({ status: 0, error: error.message, duration_ms: Date.now() - attemptStarted });
    }
    await sleep(interval_ms);
  }
  throw new Error(`PUT did not recover within ${timeout_ms}ms; attempts=${JSON.stringify(attempts)}`);
}

function reportPathFor(startedAt) {
  return path.join(ARTIFACT_DIR, `seaweedfs-${startedAt.toISOString().replace(/[:.]/g, '-')}.json`);
}

function evaluateGreen(report) {
  const auth = report.s3?.authenticated || {};
  const anon = report.s3?.anonymous || {};
  const failover = report.failover || {};
  return Boolean(
    auth.create_bucket?.status === 200
      && auth.put_object?.status === 200
      && auth.get_object?.status === 200
      && auth.byte_exact_roundtrip
      && auth.version_ids_distinct
      && auth.presigned_get?.byte_exact
      && anon.private_put?.denied
      && anon.private_get?.denied
      && anon.public_asset_list?.denied
      && anon.public_asset_get?.status === 200
      && failover.leader_after_master_stop
      && failover.leader_after_master_stop !== failover.initial_leader
      && failover.put_after_master_failover?.status === 200
      && failover.put_after_volume_stop?.status === 200
      && failover.put_after_filer1_stop?.status === 200
      && failover.get_after_filer1_stop?.byte_exact
      && failover.put_after_filer2_stop?.status === 200
      && failover.get_after_filer2_stop?.byte_exact
      && failover.secondary_gateway_get?.byte_exact
      && failover.restarted_object_byte_exact,
  );
}

export async function runObjectStorageProbe() {
  const startedAt = new Date();
  const artifactPath = reportPathFor(startedAt);
  const report = {
    schema_version: 1,
    status: 'red',
    generated_at: startedAt.toISOString(),
    image: { reference: IMAGE },
    topology: { masters: 3, volumes: 3, filers: 2, s3_gateways: 2, metadata_db: 1, replication: '001' },
    s3: { authenticated: {}, anonymous: {} },
    failover: {},
    resources: {},
    comparative_baseline: [
      { candidate: 'SeaweedFS', license: 'Apache-2.0', probe: 'live HA probe in this report' },
      { candidate: 'RustFS', license: 'Apache-2.0', probe: 'documental baseline: GA 2026-09, MNMD min 4 nodes, documented RAM requirements materially higher' },
      { candidate: 'MinIO', license: 'AGPL/commercial split', probe: 'excluded for copyleft/default licensing fit' },
      { candidate: 'Garage', license: 'AGPLv3', probe: 'excluded for copyleft/default licensing fit' },
      { candidate: 'Ceph/Rook', license: 'mixed open source', probe: 'excluded for operational weight' },
    ],
    artifacts: {},
    cleanup: { compose_down_attempted: false },
  };
  let composeStarted = false;

  try {
    await runCommand('docker', ['version'], { timeout_ms: 10_000 });
    await compose(['down', '-v', '--remove-orphans'], { allow_failure: true, timeout_ms: 60_000 });
    await compose(['pull'], { timeout_ms: 6 * 60_000 });
    await compose(['up', '-d'], { timeout_ms: 120_000 });
    composeStarted = true;
    report.image = await inspectImage();

    const leaderWait = await waitFor('initial Raft leader', readRaftLeader, { timeout_ms: 60_000, interval_ms: 500 });
    report.failover.initial_leader = leaderWait.value;
    await waitFor('S3 endpoint TCP response', waitForS3Tcp, { timeout_ms: 60_000, interval_ms: 500 });
    await sleep(5_000);
    report.resources.idle = await measureResources();

    const client = new S3SigV4Client({ endpoint: ENDPOINT, access_key: ACCESS_KEY, secret_key: SECRET_KEY });
    const clientB = new S3SigV4Client({ endpoint: ENDPOINT_B, access_key: ACCESS_KEY, secret_key: SECRET_KEY });
    const suffix = Math.floor(startedAt.getTime() / 1000).toString(36);
    const privateBucket = `pb-private-${suffix}`;
    const assetBucket = `pb-assets-${suffix}`;
    const versionBucket = `pb-version-${suffix}`;
    const privateKey = 'private/basic.bin';
    const persistentKey = 'private/persistent.bin';
    const assetKey = 'email/v1/probe-logo.bin';
    const payload = makePayload('basic');
    const persistentPayload = makePayload('persistent');
    const assetPayload = makePayload('asset');

    const createPrivate = await client.request('PUT', `/${privateBucket}`);
    report.s3.authenticated.create_bucket = responseSummary(createPrivate);

    const anonPrivatePut = await unsignedRequest(ENDPOINT, 'PUT', `/${privateBucket}/forbidden.bin`, { body: payload });
    report.s3.anonymous.private_put = denied(anonPrivatePut);

    const putObject = await client.request('PUT', `/${privateBucket}/${privateKey}`, { body: payload });
    report.s3.authenticated.put_object = responseSummary(putObject);
    report.s3.authenticated.etag_present = Boolean(putObject.headers.etag);

    const headObject = await client.request('HEAD', `/${privateBucket}/${privateKey}`);
    report.s3.authenticated.head_object = responseSummary(headObject);

    const getObject = await client.request('GET', `/${privateBucket}/${privateKey}`);
    report.s3.authenticated.get_object = responseSummary(getObject);
    report.s3.authenticated.byte_exact_roundtrip = getObject.body.equals(payload);

    const listObjects = await client.request('GET', `/${privateBucket}`, { query: { 'list-type': '2' } });
    report.s3.authenticated.list_objects_v2 = responseSummary(listObjects);
    report.s3.authenticated.list_contains_key = listObjects.text.includes(`<Key>${privateKey}</Key>`);

    const anonPrivateGet = await unsignedRequest(ENDPOINT, 'GET', `/${privateBucket}/${privateKey}`);
    report.s3.anonymous.private_get = denied(anonPrivateGet);

    const presignedUrl = client.presign('GET', `/${privateBucket}/${privateKey}`, { expires_seconds: 120 });
    const presignedResponse = await fetch(presignedUrl, { signal: AbortSignal.timeout(10_000) });
    const presignedBody = Buffer.from(await presignedResponse.arrayBuffer());
    report.s3.authenticated.presigned_get = {
      status: presignedResponse.status,
      byte_exact: presignedBody.equals(payload),
    };

    const deleteObject = await client.request('DELETE', `/${privateBucket}/${privateKey}`);
    report.s3.authenticated.delete_object = responseSummary(deleteObject);

    const createVersion = await client.request('PUT', `/${versionBucket}`);
    report.s3.authenticated.create_versioning_bucket = responseSummary(createVersion);
    const versioningBody = '<VersioningConfiguration xmlns="http://s3.amazonaws.com/doc/2006-03-01/"><Status>Enabled</Status></VersioningConfiguration>';
    const versioningPut = await client.request('PUT', `/${versionBucket}`, {
      query: { versioning: '' },
      headers: { 'content-type': 'application/xml' },
      body: versioningBody,
    });
    report.s3.authenticated.put_versioning = responseSummary(versioningPut);
    const v1 = await client.request('PUT', `/${versionBucket}/versioned.bin`, { body: makePayload('version-1') });
    const v2 = await client.request('PUT', `/${versionBucket}/versioned.bin`, { body: makePayload('version-2') });
    report.s3.authenticated.versioning_put_first = responseSummary(v1);
    report.s3.authenticated.versioning_put_second = responseSummary(v2);
    report.s3.authenticated.version_ids = [v1.headers['x-amz-version-id'] || null, v2.headers['x-amz-version-id'] || null];
    report.s3.authenticated.version_ids_distinct = Boolean(
      v1.headers['x-amz-version-id']
        && v2.headers['x-amz-version-id']
        && v1.headers['x-amz-version-id'] !== v2.headers['x-amz-version-id'],
    );

    const multipartKey = 'private/multipart.bin';
    const multipartPayload = makePayload('multipart');
    const initiate = await client.request('POST', `/${privateBucket}/${multipartKey}`, { query: { uploads: '' } });
    const uploadId = extractXmlValue(initiate.text, 'UploadId');
    if (!uploadId) throw new Error(`multipart initiate did not return UploadId: HTTP ${initiate.status} ${initiate.text.slice(0, 300)}`);
    const part = await client.request('PUT', `/${privateBucket}/${multipartKey}`, {
      query: { partNumber: '1', uploadId },
      body: multipartPayload,
    });
    const etag = part.headers.etag;
    if (!etag) throw new Error(`multipart part did not return ETag: HTTP ${part.status}`);
    const completeBody = `<CompleteMultipartUpload xmlns="http://s3.amazonaws.com/doc/2006-03-01/"><Part><PartNumber>1</PartNumber><ETag>${etag}</ETag></Part></CompleteMultipartUpload>`;
    const complete = await client.request('POST', `/${privateBucket}/${multipartKey}`, {
      query: { uploadId },
      headers: { 'content-type': 'application/xml' },
      body: completeBody,
    });
    report.s3.authenticated.multipart_complete = responseSummary(complete);

    const createAssets = await client.request('PUT', `/${assetBucket}`);
    report.s3.authenticated.create_assets_bucket = responseSummary(createAssets);
    const putAsset = await client.request('PUT', `/${assetBucket}/${assetKey}`, { body: assetPayload });
    report.s3.authenticated.put_public_asset = responseSummary(putAsset);
    const policy = JSON.stringify({
      Version: '2012-10-17',
      Statement: [{
        Sid: 'PublicReadGetObject',
        Effect: 'Allow',
        Principal: '*',
        Action: 's3:GetObject',
        Resource: `arn:aws:s3:::${assetBucket}/*`,
      }],
    });
    const putPolicy = await client.request('PUT', `/${assetBucket}`, {
      query: { policy: '' },
      headers: { 'content-type': 'application/json' },
      body: policy,
    });
    report.s3.authenticated.put_public_asset_policy = responseSummary(putPolicy);
    report.s3.anonymous.public_asset_get = await pollAnonymousGet(assetKey, assetBucket, assetPayload).catch((error) => ({ status: 0, byte_exact: false, error: error.message }));
    const anonListAssets = await unsignedRequest(ENDPOINT, 'GET', `/${assetBucket}`, { query: { 'list-type': '2' } });
    report.s3.anonymous.public_asset_list = denied(anonListAssets);

    const initialLeaderService = report.failover.initial_leader.split(':')[0];
    await compose(['stop', initialLeaderService], { timeout_ms: 30_000 });
    const failoverWait = await waitFor('new Raft leader after master stop', async () => {
      const leader = await readRaftLeader();
      return leader && leader !== report.failover.initial_leader ? leader : null;
    }, { timeout_ms: 15_000, interval_ms: 250 });
    report.failover.leader_after_master_stop = failoverWait.value;
    report.failover.master_failover_ms = failoverWait.elapsed_ms;

    const haMasterKey = 'private/ha-master.bin';
    const haMasterPayload = makePayload('ha-master');
    const putMasterStarted = Date.now();
    const putAfterMaster = await client.request('PUT', `/${privateBucket}/${haMasterKey}`, { body: haMasterPayload, timeout_ms: 30_000 });
    report.failover.put_after_master_failover = responseSummary(putAfterMaster);
    report.failover.put_after_master_failover.duration_ms = Date.now() - putMasterStarted;
    const getMasterStarted = Date.now();
    const getAfterMaster = await client.request('GET', `/${privateBucket}/${haMasterKey}`, { timeout_ms: 30_000 });
    report.failover.get_after_master_failover = responseSummary(getAfterMaster);
    report.failover.get_after_master_failover.duration_ms = Date.now() - getMasterStarted;
    report.failover.get_after_master_failover.byte_exact = getAfterMaster.body.equals(haMasterPayload);
    await compose(['start', initialLeaderService], { timeout_ms: 30_000 });

    await compose(['stop', 'volume1'], { timeout_ms: 30_000 });
    const putVolumeStarted = Date.now();
    const putAfterVolume = await client.request('PUT', `/${privateBucket}/${persistentKey}`, { body: persistentPayload, timeout_ms: 45_000 });
    report.failover.put_after_volume_stop = responseSummary(putAfterVolume);
    report.failover.put_after_volume_stop.duration_ms = Date.now() - putVolumeStarted;
    const getVolumeStarted = Date.now();
    const getAfterVolume = await client.request('GET', `/${privateBucket}/${persistentKey}`, { timeout_ms: 30_000 });
    report.failover.get_after_volume_stop = responseSummary(getAfterVolume);
    report.failover.get_after_volume_stop.duration_ms = Date.now() - getVolumeStarted;
    report.failover.get_after_volume_stop.byte_exact = getAfterVolume.body.equals(persistentPayload);
    await compose(['start', 'volume1'], { timeout_ms: 30_000 });

    for (const filerService of ['filer1', 'filer2']) {
      await compose(['stop', filerService], { timeout_ms: 30_000 });
      const activeClient = filerService === 'filer1' ? clientB : client;
      const haFilerKey = `private/ha-${filerService}.bin`;
      const haFilerPayload = makePayload(`ha-${filerService}`);
      const filerRecovery = await putWithRecoveryProbe(activeClient, privateBucket, haFilerKey, haFilerPayload, { timeout_ms: 45_000 });
      const putKey = `put_after_${filerService}_stop`;
      const getKey = `get_after_${filerService}_stop`;
      report.failover[putKey] = responseSummary(filerRecovery.response);
      report.failover[putKey].duration_ms = filerRecovery.duration_ms;
      report.failover[putKey].attempts = filerRecovery.attempts.length;
      report.failover[putKey].attempt_detail = filerRecovery.attempts;
      const getFilerStarted = Date.now();
      const getAfterFiler = await activeClient.request('GET', `/${privateBucket}/${haFilerKey}`, { timeout_ms: 30_000 });
      report.failover[getKey] = responseSummary(getAfterFiler);
      report.failover[getKey].duration_ms = Date.now() - getFilerStarted;
      report.failover[getKey].byte_exact = getAfterFiler.body.equals(haFilerPayload);
      if (filerService === 'filer1') {
        const secondaryGet = await activeClient.request('GET', `/${privateBucket}/${persistentKey}`, { timeout_ms: 30_000 });
        report.failover.secondary_gateway_get = responseSummary(secondaryGet);
        report.failover.secondary_gateway_get.byte_exact = secondaryGet.body.equals(persistentPayload);
      }
      await compose(['start', filerService], { timeout_ms: 30_000 });
      await waitForServiceHealthy(filerService);
      await sleep(3_000);
    }

    await waitFor('Raft leader before restart', readRaftLeader, { timeout_ms: 30_000, interval_ms: 500 });
    await compose(['restart'], { timeout_ms: 120_000 });
    await waitFor('Raft leader after full restart', readRaftLeader, { timeout_ms: 60_000, interval_ms: 500 });
    await waitFor('S3 endpoint after full restart', waitForS3Tcp, { timeout_ms: 60_000, interval_ms: 500 });
    const restartedGetWait = await waitFor('persistent object GET after full restart', async () => {
      const response = await client.request('GET', `/${privateBucket}/${persistentKey}`);
      return response.status === 200 ? response : null;
    }, { timeout_ms: 60_000, interval_ms: 1_000 });
    report.failover.restarted_object_get = responseSummary(restartedGetWait.value);
    report.failover.restarted_object_byte_exact = restartedGetWait.value.body.equals(persistentPayload);

    report.resources.post_workload = await measureResources();
    report.resources.disk = await measureDisk();
    report.status = evaluateGreen(report) ? 'green' : 'red';
  } catch (error) {
    report.error = {
      message: error.message,
      stack: error.stack,
    };
  } finally {
    if (composeStarted) {
      report.cleanup.compose_down_attempted = true;
      const down = await compose(['down', '-v', '--remove-orphans'], { allow_failure: true, timeout_ms: 120_000 });
      report.cleanup.compose_down_code = down.code;
      report.cleanup.compose_down_stderr = down.stderr.trim().slice(0, 1000);
    }
    await mkdir(ARTIFACT_DIR, { recursive: true });
    report.artifacts.report_path = path.relative(WORKSPACE_DIR, artifactPath).split(path.sep).join('/');
    await writeFile(artifactPath, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
  }

  return report;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const report = await runObjectStorageProbe();
  process.stdout.write(`${JSON.stringify({ status: report.status, report_path: report.artifacts.report_path, error: report.error?.message }, null, 2)}\n`);
  if (report.status !== 'green') process.exitCode = 1;
}
