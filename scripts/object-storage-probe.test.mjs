import test from 'node:test';
import assert from 'node:assert/strict';

import { runObjectStorageProbe } from './object-storage-probe/run.mjs';

test(
  'SeaweedFS HA probe proves authenticated S3, public immutable assets, failover, restart persistence, and resource evidence',
  { timeout: 12 * 60 * 1000 },
  async () => {
    const report = await runObjectStorageProbe();

    assert.equal(report.status, 'green');
    assert.equal(report.image.reference, 'chrislusf/seaweedfs:4.56');
    assert.match(report.image.digest, /^sha256:[0-9a-f]{64}$/);
    assert.ok(report.image.size_bytes > 0);

    assert.deepEqual(report.topology, {
      masters: 3,
      volumes: 3,
      filers: 2,
      s3_gateways: 2,
      metadata_db: 1,
      replication: '001',
    });

    assert.equal(report.s3.authenticated.create_bucket.status, 200);
    assert.equal(report.s3.authenticated.put_object.status, 200);
    assert.equal(report.s3.authenticated.head_object.status, 200);
    assert.equal(report.s3.authenticated.get_object.status, 200);
    assert.equal(report.s3.authenticated.list_objects_v2.status, 200);
    assert.equal(report.s3.authenticated.multipart_complete.status, 200);
    assert.equal(report.s3.authenticated.delete_object.status, 204);
    assert.equal(report.s3.authenticated.byte_exact_roundtrip, true);
    assert.equal(report.s3.authenticated.etag_present, true);
    assert.equal(report.s3.authenticated.version_ids_distinct, true);
    assert.equal(report.s3.authenticated.presigned_get.status, 200);
    assert.equal(report.s3.authenticated.presigned_get.byte_exact, true);

    assert.equal(report.s3.anonymous.private_put.denied, true);
    assert.equal(report.s3.anonymous.private_get.denied, true);
    assert.equal(report.s3.anonymous.public_asset_list.denied, true);
    assert.equal(report.s3.anonymous.public_asset_get.status, 200);
    assert.equal(report.s3.anonymous.public_asset_get.byte_exact, true);

    assert.match(report.failover.initial_leader, /^master[012]:933[345]$/);
    assert.match(report.failover.leader_after_master_stop, /^master[012]:933[345]$/);
    assert.notEqual(report.failover.leader_after_master_stop, report.failover.initial_leader);
    assert.ok(report.failover.master_failover_ms <= 15_000);
    assert.equal(report.failover.put_after_master_failover.status, 200);
    assert.equal(report.failover.get_after_master_failover.status, 200);
    assert.ok(report.failover.put_after_master_failover.duration_ms < 30_000);
    assert.equal(report.failover.put_after_volume_stop.status, 200);
    assert.equal(report.failover.get_after_volume_stop.status, 200);
    assert.ok(report.failover.put_after_volume_stop.duration_ms < 45_000);
    assert.equal(report.failover.put_after_filer1_stop.status, 200);
    assert.ok(report.failover.put_after_filer1_stop.duration_ms < 45_000);
    assert.ok(report.failover.put_after_filer1_stop.attempts >= 1);
    assert.equal(report.failover.get_after_filer1_stop.status, 200);
    assert.equal(report.failover.get_after_filer1_stop.byte_exact, true);
    assert.equal(report.failover.put_after_filer2_stop.status, 200);
    assert.ok(report.failover.put_after_filer2_stop.duration_ms < 45_000);
    assert.ok(report.failover.put_after_filer2_stop.attempts >= 1);
    assert.equal(report.failover.get_after_filer2_stop.status, 200);
    assert.equal(report.failover.get_after_filer2_stop.byte_exact, true);
    assert.equal(report.failover.secondary_gateway_get.status, 200);
    assert.equal(report.failover.secondary_gateway_get.byte_exact, true);
    assert.equal(report.failover.restarted_object_get.status, 200);
    assert.equal(report.failover.restarted_object_byte_exact, true);

    assert.ok(report.resources.idle.total_memory_mib > 0);
    assert.ok(report.resources.post_workload.total_memory_mib > 0);
    assert.equal(report.resources.idle.containers.length, 9);
    assert.ok(report.resources.idle.containers.every((entry) => entry.memory_mib >= 0));
    assert.ok(Number.isFinite(report.resources.idle.total_cpu_percent));
    assert.ok(report.resources.disk.measurements.length >= 3);

    assert.ok(report.artifacts.report_path.includes('ai-plans/artifacts/object-storage-probe/'));
    assert.equal(report.cleanup.compose_down_attempted, true);
  },
);
