// ROW-9 spec — the 3 historical icon plans MUST carry the superseded banner
// in their first 10 lines, pointing at lucide-contrib-upstream-remediation.md.
// End-user result codified: a future session opening those files cannot mistake
// them for current truth (their geometry decisions — up-arrow trash, x10.5/x13.667
// dividers — are obsolete). Run: node lucide-contrib/superseded-plans-spec.mjs
import { readFileSync } from 'node:fs';

const PLANS = [
  'icon-trash-arrow-up-custom-glyph.md',
  'icon-table-dictionary-custom-glyph.md',
  'icon-tables-dictionary-custom-glyph.md',
];
const DIR = 'D:/git/primebrick/primebrick-workspace/ai-plans';
const REQUIRED = 'SUPERSEDED 2026-12-09 by `lucide-contrib-upstream-remediation.md`';

let failures = 0;
for (const p of PLANS) {
  const head = readFileSync(`${DIR}/${p}`, 'utf8').split('\n').slice(0, 10).join('\n');
  if (!head.includes(REQUIRED)) {
    console.log(`FAIL ${p}: superseded banner missing in first 10 lines`);
    failures++;
  } else if (!head.includes('historical reference only')) {
    console.log(`FAIL ${p}: banner present but missing "historical reference only" qualifier`);
    failures++;
  } else {
    console.log(`PASS ${p}`);
  }
}
if (failures) { console.log(`\n${failures}/${PLANS.length} plans not rehomed — RED`); process.exit(1); }
console.log(`\nall ${PLANS.length} plans carry the superseded banner — GREEN`);
