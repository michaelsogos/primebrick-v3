// SLICE 4 spec — exact target metadata for the 5 upstream icon PRs.
// End-user result codified: the lucide reviewer/searcher sees curated,
// noise-free metadata on each PR branch. Curation decisions (user-delegated,
// acceptance-maximizing criterion) are embedded here as exact target objects:
//   trash-arrow-up         +retrieve            (skip "recycle bin" — inherited via $extends:trash)
//   table-dictionary       +glossary,+lexicon,+mapping  (skip "translation" — misleading i18n semantic; skip "reference data" — noise)
//   tables-dictionary      +taxonomy,+glossary  (align plural to singular coverage)
//   sequence-numeric-right +numbering,+enumeration,+indexing; categories UNCHANGED
//                          (sibling census: arrow-up-1-0=text+layout — no math/arrows churn)
//   folder-box             +isometric,+cad,+blueprint  (3D-engineering asset domain;
//                          skip container/storage/geometry/mesh/scene/downloadable/resources/collection/printable/manufacturing)

// Run: node lucide-contrib/metadata-spec.mjs   (exit 1 + diff report on mismatch)
import { readFileSync } from 'node:fs';
import { TARGETS } from './metadata-targets.mjs';

const ICONS_DIR = 'D:/git/primebrick/primebrick-workspace/temp/lucide-upstream-validation/icons';

function deepEqual(a, b, path, diffs) {
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) { diffs.push(`${path}: length ${a.length} != ${b.length}`); return; }
    a.forEach((v, i) => deepEqual(v, b[i], `${path}[${i}]`, diffs));
    return;
  }
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    for (const k of Object.keys(a)) {
      if (!(k in b)) { diffs.push(`${path}.${k}: missing in actual`); continue; }
      deepEqual(a[k], b[k], `${path}.${k}`, diffs);
    }
    for (const k of Object.keys(b)) if (!(k in a)) diffs.push(`${path}.${k}: unexpected in actual`);
    return;
  }
  if (a !== b) diffs.push(`${path}: ${JSON.stringify(a)} != ${JSON.stringify(b)}`);
}

let failures = 0;
for (const [name, target] of Object.entries(TARGETS)) {
  let actual;
  try {
    actual = JSON.parse(readFileSync(`${ICONS_DIR}/${name}.json`, 'utf8'));
  } catch (e) {
    console.log(`FAIL ${name}: cannot read/parse validation workspace json — ${e.message}`);
    failures++;
    continue;
  }
  const diffs = [];
  deepEqual(target, actual, name, diffs);
  if (diffs.length) {
    failures++;
    console.log(`FAIL ${name}: ${diffs.length} diff(s)`);
    diffs.slice(0, 12).forEach((d) => console.log(`  ${d}`));
  } else {
    console.log(`PASS ${name}`);
  }
}
if (failures) {
  console.log(`\n${failures}/${Object.keys(TARGETS).length} icons differ from target metadata — RED`);
  process.exit(1);
}
console.log(`\nall ${Object.keys(TARGETS).length} icons match target metadata — GREEN`);
