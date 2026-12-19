#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const root = "D:/git/primebrick";
const targets = [
  "temp/lighthouse/profile",
  "temp/mt-probe/node_modules",
  "temp/pw-edge-profile/Default/Cache",
  "temp/pw-edge-profile/Default/Code Cache",
  "temp/pw-edge-profile/Crashpad",
  "temp/pw-edge-profile/BrowserMetrics",
  "temp/pw-edge-profile/Snapshots",
  "temp/pw-edge-profile/GrShaderCache",
  "temp/pw-edge-profile/ShaderCache",
  "temp/pw-edge-profile/GPUPersistentCache",
  "temp/pw-edge-profile/Default/GPUCache",
  "temp/pw-edge-profile/Default/DawnWebGPUCache",
  "temp/pw-edge-profile/Default/DawnGraphiteCache",
];

const preserved = [
  "temp/pw-edge-profile/Default/Service Worker",
  "temp/pw-edge-profile/Default/Service Worker/CacheStorage",
  "temp/pw-edge-profile/Default/Session Storage",
  "temp/dev",
  "temp/logs",
  "temp/mt-probe/probe.mjs",
  "temp/lighthouse/auth-audit.mts",
];

const httpExpectations = [
  ["FE dev", "http://localhost:5173", 200],
  ["BE health", "http://localhost:3001/api/v1/health", 200],
  ["job-handler health auth wall", "http://localhost:3006/api/v1/health", 401],
  ["CRM health auth wall", "http://localhost:3007/api/v1/health", 401],
];

function fmtMiB(bytes) {
  return `${(bytes / 1024 / 1024).toFixed(2)} MiB`;
}

function exists(p) {
  try {
    fs.lstatSync(p);
    return true;
  } catch {
    return false;
  }
}

function allocatedSize(p) {
  const st = fs.lstatSync(p);
  if (st.isSymbolicLink()) return 0;
  if (!st.isDirectory()) return (st.blocks || Math.ceil(st.size / 512)) * 512;
  let total = 0;
  for (const entry of fs.readdirSync(p)) {
    total += allocatedSize(path.join(p, entry));
  }
  return total;
}

async function probeHttp([name, url, expected]) {
  try {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(5000),
      redirect: "manual",
    });
    return { name, url, expected, actual: response.status, ok: response.status === expected };
  } catch (error) {
    return { name, url, expected, actual: error instanceof Error ? error.message : String(error), ok: false };
  }
}

const failures = [];
const presentTargets = [];
let presentTargetBytes = 0;

for (const rel of targets) {
  const abs = path.join(root, rel);
  if (exists(abs)) {
    const bytes = allocatedSize(abs);
    presentTargetBytes += bytes;
    presentTargets.push({ rel, bytes });
  }
}

if (presentTargets.length > 0) {
  failures.push(`${presentTargets.length}/${targets.length} deletion targets still exist (${fmtMiB(presentTargetBytes)})`);
}

for (const rel of preserved) {
  const abs = path.join(root, rel);
  if (!exists(abs)) failures.push(`preservation invariant missing: ${rel}`);
}

const serviceWorkerPath = path.join(root, "temp/pw-edge-profile/Default/Service Worker");
if (exists(serviceWorkerPath)) {
  const serviceWorkerBytes = allocatedSize(serviceWorkerPath);
  if (serviceWorkerBytes < 2.5 * 1024 * 1024 * 1024) {
    failures.push(`AI Service Worker cache shrank below 2.5 GiB: ${fmtMiB(serviceWorkerBytes)}`);
  }
}

const httpResults = await Promise.all(httpExpectations.map(probeHttp));
for (const result of httpResults) {
  if (!result.ok) failures.push(`${result.name} expected HTTP ${result.expected}, got ${result.actual}`);
}

if (failures.length > 0) {
  console.error("TEMP_CLEANUP_L1_RED_OR_FAILED");
  for (const failure of failures) console.error(`- ${failure}`);
  if (presentTargets.length > 0) {
    console.error("present targets:");
    for (const target of presentTargets) console.error(`- ${fmtMiB(target.bytes)} ${target.rel}`);
  }
  process.exit(1);
}

console.log("TEMP_CLEANUP_L1_GREEN");
console.log(`all ${targets.length} deletion targets absent`);
console.log(`all ${preserved.length} preservation invariants present`);
console.log("AI Service Worker cache remains above 2.5 GiB");
for (const result of httpResults) console.log(`${result.name}: HTTP ${result.actual}`);
