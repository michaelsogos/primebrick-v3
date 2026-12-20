/**
 * SPEC — fleet bun version pin. End-user result: every docker image in the
 * primebrick fleet builds on the ratified bun version (1.4.2), never the
 * legacy 1.1.0 that ships a broken WebCrypto (empty-plaintext AES-GCM),
 * dead fake timers, and a core-dumping http shard. RED until every pin is
 * moved; GREEN when the fleet is uniform.
 *
 * Scope: every Dockerfile in primebrick-us-v3, primebrick-be-v3, and the
 * workspace buildbox. The buildbox copies the bun BINARY into a glibc base
 * — its source must be the debian variant (oven/bun:X.Y.Z, musl-linked
 * alpine binaries cannot run on glibc); service images are alpine-based
 * and must use the -alpine variant.
 */
import { test, expect } from "bun:test";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";

const ROOT = new URL("../../", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const RATIFIED = "1.4.2";

function* dockerfiles(dir) {
  if (!existsSync(dir)) return;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name.startsWith(".")) continue;
    const p = join(dir, entry.name);
    if (entry.isDirectory()) yield* dockerfiles(p);
    else if (entry.name === "Dockerfile") yield p;
  }
}

function pinsOf(path) {
  const text = readFileSync(path, "utf8");
  const pins = [];
  for (const m of text.matchAll(/oven\/bun:([0-9.]+)(-alpine)?/g)) {
    pins.push({ version: m[1], alpine: Boolean(m[2]) });
  }
  return pins;
}

test("T1 — no oven/bun pin older than the ratified version anywhere in the fleet", () => {
  const offenders = [];
  for (const repo of ["primebrick-us-v3", "primebrick-be-v3"]) {
    for (const df of dockerfiles(join(ROOT, repo))) {
      for (const pin of pinsOf(df)) {
        if (pin.version !== RATIFIED) offenders.push(`${df} -> oven/bun:${pin.version}${pin.alpine ? "-alpine" : ""}`);
      }
    }
  }
  expect(offenders).toEqual([]);
});

test("T2 — service images (alpine-based) pin the ratified alpine variant", () => {
  const bad = [];
  for (const df of dockerfiles(join(ROOT, "primebrick-us-v3"))) {
    const pins = pinsOf(df);
    if (pins.length === 0) continue;
    for (const pin of pins) {
      if (!pin.alpine || pin.version !== RATIFIED) bad.push(`${df} -> ${pin.version}${pin.alpine ? "-alpine" : ""}`);
    }
  }
  expect(bad).toEqual([]);
});

test("T3 — the buildbox copies the bun binary from the DEBIAN variant at the ratified version", () => {
  const text = readFileSync(join(ROOT, "primebrick-workspace/scripts/buildbox.Dockerfile"), "utf8");
  const m = text.match(/oven\/bun:([0-9.]+)(-alpine)?/);
  expect(m).not.toBeNull();
  expect(m[1]).toBe(RATIFIED);
  expect(m[2]).toBeUndefined();
});
