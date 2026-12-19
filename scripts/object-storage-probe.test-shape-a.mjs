import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runShapeAProbe } from './object-storage-probe/run-shape-a.mjs';

test('SeaweedFS shape-A single-container probe: S3 matrix, object lock, restart recovery, resource evidence', { timeout: 600_000 }, async () => {
  const report = await runShapeAProbe();
  console.log(`shape-a report: ${report.artifacts.report_path}`);

  assert.equal(report.status, 'green');

  const a = report.s3.authenticated;
  assert.equal(a.create_bucket.status, 200);
  assert.equal(a.put_object.status, 200);
  assert.equal(a.get_object.status, 200);
  assert.equal(a.byte_exact_roundtrip, true);
  assert.equal(a.list_objects_v2.status, 200);
  assert.equal(a.list_contains_key, true);
  assert.equal(a.presigned_get.status, 200);
  assert.equal(a.presigned_get.byte_exact, true);
  assert.equal(a.version_ids_distinct, true);
  assert.equal(a.multipart_complete.status, 200);
  assert.equal(a.delete_object.status, 204);

  const anon = report.s3.anonymous;
  assert.equal(anon.private_put.status, 403);
  assert.equal(anon.private_get.status, 403);
  assert.equal(anon.public_asset_get.status, 200);
  assert.equal(anon.public_asset_get.byte_exact, true);
  assert.equal(anon.public_asset_list.status, 403);

  const lock = report.object_lock;
  assert.equal(lock.create_lock_bucket.status, 200);
  assert.equal(lock.put_with_retention.status, 200);
  assert.equal(lock.delete_locked_version.denied, true, `versioned delete must be 403, got ${lock.delete_locked_version.status}`);
  assert.equal(lock.get_locked_version_after_marker.status, 200);
  assert.equal(lock.get_locked_version_after_marker.byte_exact, true);

  const recovery = report.restart_recovery;
  assert.equal(recovery.pre_restart_write.status, 200);
  assert.equal(recovery.post_restart_read.status, 200);
  assert.equal(recovery.post_restart_read.byte_exact, true);
  assert.equal(recovery.post_restart_write.status, 200);
  assert.ok(recovery.recovery_ms < 60_000, `recovery ${recovery.recovery_ms}ms exceeds declared 60s budget`);

  assert.equal(report.resources.idle.containers.length, 2);
  assert.ok(report.resources.idle.total_memory_mib > 0);
  assert.equal(report.cleanup.compose_down_code, 0);
});
