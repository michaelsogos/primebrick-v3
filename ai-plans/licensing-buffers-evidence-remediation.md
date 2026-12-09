# buffers@0.1.1 unknown-license — evidence dossier & remediation (IMPORTANT, FUTURE)

# ⚠️ TURN PROTOCOL — READ THIS BLOCK EVERY TURN. IT IS THE WORKFLOW.

Every turn, in this order, NO EXCEPTIONS:
1. Read this whole plan — this block IS the operative workflow.
2. Fill in DOC RECEIPTS below before any action (cite doc:line).
3. State of the world = VERIFICATION LEDGER, never your memory.
4. Execute only the declared scope. Anomaly → STOP → report, max 2 retries.
5. Output waits ≤30s. Beyond that = anomaly, not "still running".
6. Before closing: write verdict + ledger + next step into the plan.
7. Prova del 9: every state claim carries `file:line` — if you cannot
   cite it, you did not verify it, it is an assumption.

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| primebrick-be-v3/docs/ai/workflow.md:106-117 | TIC is empirical — censuses belong in the plan verbatim | the exceljs usage census is complete in Part B |
| primebrick-workspace/ai-plans/PLAN-CONVENTIONS.md:1-60 | status honesty, drift re-homing | this plan is the re-homed home of the buffers risk until resolved |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-09 audit | license scan canonical closure | ✅ `buffers@0.1.1` = ONLY unknown-license package in 2,286 entries | audit session output; chain in Part A | — |
| 2026-12-09 TIC | `npm view buffers@0.1.1 license` | ✅ EMPTY — registry carries no license field | empty command output | — |
| 2026-12-09 TIC | npm registry metadata | ✅ repository = `git://github.com/substack/node-buffers.git`, author = James Halliday `<mail@substack.net>` | `npm view buffers` output | — |
| 2026-12-09 TIC | `curl -o /dev/null -w %{http_code} https://github.com/substack/node-buffers` | ✅ **404** — upstream repo is GONE | http 404 | archive.org is the only upstream-evidence lead |
| 2026-12-09 TIC | installed package inspection | ✅ no LICENSE file in tarball, no license field in package.json, no license section in README | `node_modules/.pnpm/binary@0.3.0/node_modules/buffers/` contents | — |
| 2026-12-09 TIC | exceljs usage census | ✅ exactly ONE consumer file in the whole codebase | `primebrick-v3-sdk/src/export/index.ts` (866 lines) — see Part B | — |

## Status: ⚪ TODO — IMPORTANT but FUTURE — Plan date: 2026-12-09 / evidence dossier complete, remediation deliberately deferred

> ⚠️ **VIRTUAL-FIX ASSUMPTION IN FORCE (user decision 2026-12-09):** until this
> plan lands, `buffers@0.1.1` is treated as MIT-compatible **provisionally** in
> the licensing engine overlay (`provisional: true`, pointing here). It counts in
> the valid-for-distribution group, but the assumption is VIRTUAL — the legal
> evidence does not exist today, and this plan is the commitment to produce it
> or eliminate the dependency. Do NOT close/archive this plan without resolving
> the underlying question; do NOT treat the virtual entry as evidence.

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | Decision: which remediation path (P1 replace / P2 evidence / P3 vendored shim) — user decides when the plan activates | ⏳ not done | — | analysis ready in Part C |
| 2 | Execute chosen remediation | ⏳ not done | — | per-path steps in Part C |
| 3 | Remove `provisional` flag from licensing overlay entry (or remove the package entirely) + regenerate notices | ⏳ not done | — | depends on licensing-compliance-engine plan existing |
| 4 | Spec GREEN + ledger + commits | ⏳ not done | — | — |

---

## Part A — The problem, precisely

`buffers@0.1.1` is a 2009-era utility by James Halliday ("substack") — iterable
buffer collections. It ships **without any license grant that can be evidenced**:

- no `license` field in its package.json (verified: `node_modules/.pnpm/binary@0.3.0/node_modules/buffers/package.json` — only name/version/repository);
- no LICENSE/COPYING file inside the published npm tarball;
- no license section in its README;
- no license metadata in the npm registry entry;
- the upstream repository `github.com/substack/node-buffers` returns **404** (deleted or hidden) — so even the "check the repo" fallback is dead.

Software without a license grant is **all-rights-reserved by default** under
copyright law. Using it inside a MIT-licensed distributed product is a latent
legal defect — not because anyone is likely to sue a 2009 abandoned utility,
but because *"probably fine"* is not a license. This is the single unknown in
an otherwise fully-licensed 2,286-entry closure.

**Why it is in the tree at all — the chain (all verified in
`primebrick-workspace/pnpm-lock.yaml`):**
```
@primebrick/sdk (direct dep: exceljs@4.4.0 — primebrick-v3-sdk/package.json:67)
└─ exceljs@4.4.0            lockfile:16311-16323
   └─ unzipper@0.10.14      lockfile:20221-20235
      └─ binary@0.3.0       lockfile:15165-15172  (MIT — clean)
         └─ buffers@0.1.1   lockfile:15250        (UNKNOWN)
```
`unzipper` pulls `binary` (a stream parser) which pulls `buffers` (its queue
primitive). The chain activates on the READ path of xlsx files — and exceljs is
used precisely for reading templates (see census below).

**Distribution reach:** `exceljs` is a runtime dependency of `@primebrick/sdk`,
which is consumed by `primebrick-be-v3` and all six US microservices — the chain
ships inside every backend Docker image. It is NOT dev-only and cannot be
excluded by artifact filtering.

## Part B — Usage census (what replacing/removing must preserve)

Exactly ONE source file consumes exceljs in the entire codebase:
`primebrick-v3-sdk/src/export/index.ts` (866 lines) — the template-based Excel
export engine. Verified call surface:

| usage | lines | what it does |
|---|---|---|
| `new ExcelJS.Workbook()` + `workbook.xlsx.readFile(templatePath)` | 140-143, 494-497, 563-564, 780-782 | reads xlsx TEMPLATE files (structure, styles, merged cells) |
| `ExcelJS.stream.xlsx.WorkbookWriter` + `addWorksheet` | 208-213 | streams output rows to disk — memory-bounded large exports |
| `workbook.xlsx.writeBuffer()` | 775 | in-memory output variant |

So the feature contract is: **read xlsx templates with fidelity (styles/layout),
write large xlsx outputs streamingly**. Any replacement must cover BOTH directions
— this is what eliminates most naive alternatives. The export feature itself is
referenced from the export types/helpers modules in the same directory; consumers
are BE/US services using the SDK export API (template-driven Excel generation).

## Part C — Remediation paths (analysis ready, user picks at activation)

### P1 — Replace exceljs with a clean-licensed library (preferred if a viable candidate exists)

Candidates to evaluate empirically at activation (license + template-read
fidelity + streaming write + maintenance):
- **write-excel-file** (MIT) — write-only, no template reading → insufficient alone.
- **xlsx-populate** — reads/writes xlsx with style fidelity; verify license
  (MIT per repo) and maintenance state at activation.
- **SheetJS `xlsx`** (Apache-2.0) — full-featured BUT distributed outside the npm
  registry (own CDN) since v0.18+, which collides with the fixed-version +
  registry-pinning doctrine; also verify style/template fidelity (historically weak).
- **exceljs fork maintenance** — exceljs itself is MIT and fine; the problem is
  only its `unzipper` transitive. A deeper option: PR/fork exceljs to replace
  `unzipper` with a modern zip reader (`fflate`, `yauzl` — both clean MIT) —
  benefits the ecosystem, moderate effort.
- Effort driver: the 866-line export engine is tightly coupled to exceljs API —
  template cell copying, style preservation, streaming writer. Estimate a real
  migration cost, not a dependency swap.

### P2 — Produce the license evidence for buffers as-is (cheapest if evidence exists)

Leads, in order:
1. **web.archive.org snapshot of github.com/substack/node-buffers** — substack's
   repos almost universally carried MIT/X11 or MIT licenses; if a snapshot of the
   repo shows LICENSE/README license text, archive it verbatim (URL + date +
   content) into the overlay evidence. NOTE: npm page/Snyk classify it as
   MIT/X11-ish — but those are derivative metadata, NOT a license grant; they
   support, never establish.
2. **Contact the author** — James Halliday is reachable/public; a one-line
   written confirmation ("yes, MIT") archived in the repo is acceptable evidence
   in practice for a low-risk 2009 utility (email in `npm view buffers`: mail@substack.net).
3. **Check sibling era-packages** — `binary@0.3.0` by the same author IS MIT and
   ships a license; contemporaneous publication patterns support (not prove) intent.

If solid evidence lands → overlay entry loses `provisional`, gains evidence
pointer. Cost: hours. This is the proportionate first attempt.

### P3 — Eliminate the chain without replacing exceljs (surgical)

`buffers` is a tiny queue primitive (~100 lines). `binary@0.3.0` uses it
internally. Technically the chain could be cut by forking/patching `binary` to
drop the dependency — but modifying/upstreaming a stranger's abandoned package
creates a NEW unmaintained artifact we own. Listed for completeness; NOT
recommended versus P1/P2 — it is the "hack that produces no value" shape the
user rightly rejected for other items.

### Decision drivers when activating

- P2 succeeds → done at minimal cost, zero code churn.
- P2 fails → P1 with candidate evaluation; budget real migration effort.
- P3 only if both fail and the feature must ship before migration.

## Part D — Acceptance criteria (when activated)

1. `buffers@0.1.1` either absent from the canonical lockfile closure, or backed
   by archived license evidence committed in the repo (with URL/date/content).
2. Licensing overlay entry for buffers: `provisional` flag REMOVED (evidence path)
   or entry REMOVED (elimination path); regenerated notices reflect reality.
3. If P1: the export engine's behavior is unchanged — persistent specs covering
   template-read fidelity and streaming output pass (write them as part of the
   migration; today the surface is verified only end-to-end via export usage).
4. Audit regeneration: zero UNKNOWN licenses in the canonical closure — for real,
   not virtually.

---

> **Lifecycle rules**: plans live here; only fully-done plans move to
> `COMPLETED/` (one-way archive — nothing inside is ever revisited).
> Drift (unresolved tasks/notes) MUST be re-homed to an open plan before
> archiving. See `PLAN-CONVENTIONS.md` — it is the normative doc.
