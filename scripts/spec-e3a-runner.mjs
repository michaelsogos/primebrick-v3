// runner paziente: attende il refill del bucket rate-limit (300s window)
// ritentando la spec fino a budget esaurito. La spec stessa resta pura.
import { spawnSync } from 'node:child_process';
const BUDGET_MS = 7 * 60_000;
const start = Date.now();
let attempt = 0;
while (Date.now() - start < BUDGET_MS) {
  attempt++;
  const r = spawnSync('node', ['spec-e3a-sticky-rename.test.mjs'], { encoding: 'utf8', timeout: 120000 });
  const out = (r.stdout ?? '') + (r.stderr ?? '');
  if (!out.includes('429')) {
    console.log(out.trim());
    process.exit(r.status ?? 1);
  }
  console.log(`tentativo ${attempt}: 429 — bucket saturo, attesa 35s…`);
  await new Promise((res) => setTimeout(res, 35000));
}
console.log('budget attesa esaurito — bucket mai refillato');
process.exit(1);
