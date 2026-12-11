# Licensing compliance engine — third-party notices as build artifacts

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
| primebrick-be-v3/docs/ai/workflow.md:106-117 | TIC is empirical — censuses, probes, pseudo-code belong to TIC; TOC contains zero discovery work | all evidence for the engine design was gathered empirically in TIC (this file, Part A/B) |
| primebrick-be-v3/docs/ai/workflow.md:150-164 | plan-first: the plan is the ledger of record; deviation is a STOP | this file governs all licensing-engine work |
| primebrick-be-v3/docs/ai/workflow.md:166-183 | per-turn discipline: definitive tests only, empirical or nothing, anomalies are a STOP | TOC turns: fixture-driven persistent specs, no throwaway probes |
| primebrick-be-v3/docs/ai/enforcement-over-verification.md:1-21 | enforcement at construction/lint time, never a skippable check | the engine generates artifacts INSIDE the build/deploy scripts — staleness is unrepresentable by construction; CI gate is the second net |
| primebrick-be-v3/AGENTS.md:69-81 | BE Docker image = `pnpm deploy` artifact; image copies `package.json`, vendored `node_modules`, `dist`, `db-meta`, `scripts`, `docs` | the BE image physically conveys all runtime dependency code → full notice obligations; notices must enter the image build context |
| primebrick-v3-sdk/AGENTS.md | fixed versions only; sdk repo already hosts shared tooling (`tools/gitflow.ts`, `check-standards.ts`) | precedent for engine placement (decision D1) |
| primebrick-v3-sdk/tools/check-standards.ts:1-3 | sdk tools are **zero-dep** by convention ("zero-dep source scanner") | WS-A-T1 design consequence: engine core is dependency-free TS; no `yaml` dep — graph input abstraction with adapters (verified `yaml` MISSING in sdk) |
| primebrick-v3-ui/AGENTS.md | `peerDependencies` semver ranges are the deliberate exception for libraries | peer closure handling in scanner design |
| primebrick-workspace/ai-plans/PLAN-CONVENTIONS.md:1-60 | status honesty, COMPLETED rule, drift re-homing | governs this plan's lifecycle |
| primebrick-us-v3/docs/ai/workflow.md:102-125 | TIC is empirical; TOC contains zero discovery work | WS-B Turn 4 starts only after service shapes, sdk symlink, importer keys and deploy-context mechanics were verified empirically |
| primebrick-us-v3/docs/ai/workflow.md:127-140,170-206 | definitive persistent specs only; anomalies STOP; plan ledger before close | Turn 4 writes a repo-level wiring spec first, executes it RED before implementation and GREEN in-session |
| primebrick-us-v3/docs/ai/commit-verification.md:6-33 | every modification turn commits; plan updated before commit; typecheck plus runtime proof | commits are path-scoped per repo after artifact/runtime verification, never typecheck-only |
| primebrick-us-v3/docs/gitflow.md:5-10,33-63,77-90 | commit⇒push; one open work branch; only feature/release/hotfix vocabulary; audit first | current `feature/nav-virtual-groups-red-specs` is the sole open branch; foreign dirty files are never staged |
| primebrick-us-v3/docs/ai/enforcement-over-verification.md:1-27 | behavior enforced at construction/build time, tests are second net | `generate:licenses` is inserted in every service `prebuild`; Docker COPY carries artifacts into the image context |
| primebrick-us-v3/scripts/deploy-service.mjs:9-24,74-97 | deploy runs the full build chain then `pnpm deploy --prod` into the exact Docker build context | prova del 9 must inspect the emitted deploy context, not merely repo-root files |

### TOC turn ledger

**WS-A Turn 1 (2026-12-09, session budget-constrained ~20k tokens at start) — declared scope:**
engine core vertical on fixtures in `primebrick-v3-sdk/tools/licensing/` —
types + overlay v1 content + scan/classify/policy-gate + renderers (manifest +
notices), persistent spec RED→GREEN, CLI smoke. Explicitly NOT in this turn:
pnpm-lock/pnpm-ls real adapter, platform filtering, full SPDX emitter,
repo integrations (= WS-B). Branch note: sdk repo is on
`feature/nav-virtual-groups-red-specs` — the one-open-branch invariant forbids a
second work branch, so licensing commits land path-scoped on the current branch;
uncommitted foreign files (`src/http/rpc-router.ts`,
`src/http/__tests__/oauth-route-kinds.spec.ts` — security-hardening Turn-9a
handoff state) are NOT touched, NOT staged.

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-09 TIC | license audit across 11 repos / 15 package.json / 2 canonical lockfiles | ✅ complete | audit summary in Part A (numbers verified in prior session, lockfile canonical = `primebrick-workspace/pnpm-lock.yaml` + `primebrick-v3-website/pnpm-lock.yaml`) | — |
| 2026-12-09 TIC | sharp binary structure inspection | ✅ dynamic linking confirmed | `node_modules/.pnpm/@img+sharp-win32-x64@0.35.5/.../lib/` contains `libvips-42.dll`, `libvips-cpp-8.18.7.dll`, `sharp-win32-x64-0.35.5.node` as separate binaries | — |
| 2026-12-09 TIC | sharp nested license table read | ✅ 28 bundled libraries, 8× LGPLv3, cairo MPL-1.1 | `node_modules/.pnpm/@img+sharp-win32-x64@0.35.5/node_modules/@img/sharp-win32-x64/README.md` lines 5-59 | proves curation-overlay necessity |
| 2026-12-09 TIC | LGPL-3.0 text verbatim (spdx.org mirror of gnu text) | ✅ §4a-e + GPLv3 §6d mechanism confirmed | Part B quotes; SPDX `LGPL-3.0-or-later.html` full text | — |
| 2026-12-09 TIC | ui npm tarball bundling check | ✅ vendor file is a pure re-export, 429 bytes | `primebrick-v3-ui/dist/vendor/transformers.js` — no dependency code inside dist | npm tarballs do NOT physically convey dependency code |
| 2026-12-09 TIC | existing notice tooling census | ✅ zero — greenfield | no `NOTICE`/`THIRD-PARTY*` in any repo; no license tooling in scripts; npm `files` fields = `dist/` only | — |
| 2026-12-09 TIC | LICENSE inventory | ✅ 8 repos have MIT LICENSE; `primebrick-v3-docs`, `primebrick-v3-website`, `primebrick-workspace` do NOT | repo root listings | open question D5 |
| 2026-12-09 TIC | OFL Inter RFN check | ✅ no Reserved Font Name declared | `@fontsource-variable/inter/LICENSE` line 1 — bare copyright, no RFN suffix | embedding conditions are the standard OFL ones |
| 2026-12-09 TIC | gitflow audit workspace | ✅ clean, branch `feature/nav-virtual-groups-red-specs` | `bun ../primebrick-v3-sdk/tools/gitflow.ts audit` | — |

## Status: 🟡 IN PROGRESS — Plan date: 2026-12-09 / Turn 7 npm NOTICE CLOSED 2026-12-10 / PART J5 registry-state FE surface CLOSED 2026-12-11; residuals: Turn 6 branch-blocked, Turn 8 CI staleness, Turn 9 shell UX, Turn 10 OpenChain

| # | Task (detail level — one row per task, not per topic) | Status | When | Notes |
|---|--------------------------------------------------------|--------|------|-------|
| 1 | User decisions on open questions D1-D6 (end of plan) | ✅ done | 2026-12-09 | decisions D1-D6 ratified in Part F; D7/D8 recorded in later plan sections |
| 2 | RED spec: licensing overlay schema validation + policy gate (fails on UNKNOWN / unapproved license family) | ⏳ partial | 2026-12-09 | core gate spec DONE — `primebrick-v3-sdk/tools/__tests__/licensing-engine.test.ts` GREEN @ sdk `581b631`; schema-validation rows still open |
| 3 | Implement scanner: pnpm-lock parser → per-artifact closure computation → license resolution (package.json field → LICENSE file extraction → registry cache) | ⏳ partial | 2026-12-10 | real lockfile parser, closure walker, install-tree license extraction and platform filtering DONE @ sdk `494b10c` + `1aae9b5`; registry metadata cache remains NOT implemented — known gaps are governed through the typed overlay instead |
| 4 | Implement curation overlay v1 content: dual-license elections, sharp nested-binary table, nonstandard normalizations, buffers provisional entry | ✅ done | 2026-12-09 | `tools/licensing/overlay.ts` @ `581b631` — elections, full 28-lib sharp table, normalizations, buffers provisional w/ plan ref. POLISH open: sourceDirections for elkjs/lightningcss weak-copyleft rows |
| 5 | Implement renderers: `THIRD-PARTY-NOTICES.md` + `licenses/*.txt` full texts + machine-readable `licensing-manifest.json` per artifact | ✅ done | 2026-12-10 | notices+manifest+SPDX renderers, file emission, verbatim license texts, coherent slash-license filenames and zero-dep rendering DONE @ sdk `494b10c` + `1aae9b5` |

### WS-A Turn 1 execution ledger (2026-12-09 — CLOSED)

| step | result | evidence |
|---|---|---|
| gitflow audit sdk | ✅ clean, branch `feature/nav-virtual-groups-red-specs`; foreign uncommitted files identified (security-hardening Turn-9a handoff) and left untouched | audit output; `git status` path-scoped staging |
| zero-dep constraint discovery | ✅ `yaml` MISSING in sdk; tools are zero-dep by convention (`tools/check-standards.ts:2`) — engine redesigned dependency-free with graph-input abstraction | doc receipts |
| RED | ✅ honest RED: import failure, module absent | first vitest run |
| implementation | ✅ `tools/licensing/{overlay,engine}.ts` — 698 insertions | sdk `581b631` |
| bug fixing in-session | ✅ 2 real bugs caught by spec: SPDX `OR` regex false-positive on `-or-later` (hyphen=non-word boundary); LGPL license-texts section now carries verbatim full names per §4b (GPL+LGPL both) | vitest iterations |
| GREEN | ✅ **13/13 passed** licensing spec; full suite 797 passed / 8 failed — failures ALL foreign-owned in `src/http/__tests__/oauth-route-kinds.spec.ts` (documented Turn-9a handoff state, not this workstream); check-standards violations likewise foreign-only, zero on licensing files | vitest full run |
| prova del 9 | ✅ engine executed on realistic closure (transformers/sharp/elkjs/inter/jszip/buffers at real versions) — output visually inspected: legal-grade notices with LGPL relinking notice, GPLv3 §6d source directions, full nested table, election transparency, provisional honesty | bun live run, output in session transcript |

**Turn 1 boundary (honest residue for Turn 2+):** engine core is proven on in-memory
closures; the closure-computation adapters (real pnpm-lock/pnpm-ls graph walk),
license-text file extraction+emission, platform filtering, CLI file output, and
per-repo integration (WS-B) are NOT started. No artifacts committed in product
repos yet.

### WS-A Turn 2 execution ledger (2026-12-09 — CLOSED)

| step | result | evidence |
|---|---|---|
| format recon | ✅ lockfile v9 format verified empirically before spec: importer/link:/peer-suffix shapes, `os:[]/cpu:[]` in packages section, alias edge format `dep: realname@version` | lockfile reads @ lines 1-60, sharp entries, `@isaacs/cliui` alias block |
| RED | ✅ honest RED: modules absent, import failure | first vitest run |
| implementation | ✅ `tools/licensing/lockfile.ts` (parser+closure walker), `resolve.ts` (install index + meta extraction), `cli.ts` (orchestration+emission), `license-texts/` 20 canonical SPDX texts + PROVENANCE.md | sdk commit this turn |
| spec GREEN | ✅ **26/26** (13 engine + 13 adapters) in-session | vitest run |
| prova del 9 — REAL lockfile | ✅ end-user artifacts generated and inspected: `primebrick-be` 394 packages, `us-ai-docker` 86 packages — zero win32/darwin leakage, buffers provisional+exceljs chain correct, LGPL verbatim text (304 lines) emitted for foreign-platform binaries, relinking notice + GPLv3 §6d source directions present | temp output inspection (artifacts cleaned — WS-B owns repo placement) |
| bugs caught BY the prova | ✅ 4 real bugs fixed in-turn: (1) `.pnpm` dir parsing split at first `_` breaking `string_decoder` (underscore names); (2) pnpm alias edges `string-width-cjs: string-width@4.2.3` unresolved; (3) `const` reassignment passing vitest but failing bun runtime (vitest≠typecheck evidence); (4) `/` in license ids (`MIT/X11`) filesystem-unsafe filename | session transcript |
| type-fest election | ✅ real-lockfile gate caught `type-fest@0.20.2` dual `(MIT OR CC0-1.0)` — election added to overlay (governance working as designed) | overlay.ts |
| AND-compound design fix | ✅ sharp binaries declare `Apache-2.0 AND LGPL-3.0-or-later` — text requirement is per-OPERAND, not compound-named file; carriers win for simple conclusions, canonical for compound operands | cli.ts operandsOf logic |
| embedded canonical necessity | ✅ PROVEN empirically, not assumed: zero LGPL carriers anywhere in the workspace install tree — foreign-platform binaries can never carry their text on a Windows dev machine; gnu.org unreachable from this network, extraction via `spdx-license-list@6.9.0` (registry-verified provenance) | grep scan + PROVENANCE.md |
| typecheck | ✅ `tsc --noEmit` silent | this session |

### WS-A Turn 3 execution ledger (2026-12-09 — CLOSED) — browser closures + first repo wiring

| step | result | evidence |
|---|---|---|
| browser closure RED→GREEN | ✅ spec +2 rows (node-native exclusion, no-regression pin); mechanism: platform-constrained binaries excluded AS A CLASS (os/cpu metadata) + curated root list in overlay — no whack-a-mole | spec 15/15 adapters, 28/28 total GREEN in-session |
| Dockerfile discovery | ✅ BE Dockerfile copies only explicit paths — artifacts need explicit COPY lines, root-only commit insufficient | Dockerfile:11-18 |
| BE wiring end-to-end | ✅ generate:licenses script (bun + symlinked sdk path — no bin entry needed), prebuild chain extended, Dockerfile COPY lines added, artifacts generated+committed at BE root (12 files, 394 pkgs) | this turn commits |
| FE browser prova del 9 | ✅ 434 pkgs — elkjs/EPL-2.0 + Inter/OFL-1.1 texts present (the audit's browser-critical families), natives zero, OFL verbatim with Inter copyright | temp inspection, cleaned |
| license inference | ✅ svelte-toolbelt class: LICENSE-file signature inference when package.json field absent (MIT/Apache/ISC/LGPL/GPL/MPL/EPL/OFL/BSD) — conservative -only ids | resolve.ts inferLicenseFromText |
| gate catches fixed in-turn | ✅ lightningcss MPL-2.0 overlay entries; type-fest already in T2 | overlay.ts |
| over-inclusion note | honest: pure-JS build tooling reachable via runtime deps (rolldown) is included — compliance-SAFE direction, bundle-precision refinement = future | ledger note |

### WS-B Turn 4 execution ledger (2026-12-09 — US services slice CLOSED)

| step | result | evidence |
|---|---|---|
| scope discipline | ✅ only WS-B US-services slice executed; fabric-spec and all foreign dirty workstreams left untouched | path-scoped staging; foreign dirty files remained unstaged |
| doc receipts / gitflow | ✅ receipts added before execution; audit showed the existing sole open branch `feature/nav-virtual-groups-red-specs` in sdk/us/workspace | DOC RECEIPTS rows added this turn |
| persistent RED spec | ✅ `primebrick-us-v3/scripts/licensing-wiring.test.mjs` written before implementation; initial run failed 13/13 with the correct missing-wiring/missing-artifact signature | node --test first run |
| implementation | ✅ all 6 US services received exact `generate:licenses` commands, prebuild integration and Dockerfile COPY lines | us commit `c26ad8b` |
| artifact generation | ✅ real generation from service cwd: ai 86 packages/11 files; boilerplate 16/7; crm 17/7; emailsender 29/9; job-handler 24/8; webhook 22/8 | generator output + committed artifacts |
| anomaly caught by RED | ✅ ai notices referenced license files that were not emitted: stale `GPL-3.0.txt` name and compound `Apache-2.0 AND LGPL-3.0-or-later.txt`; root cause fixed in SDK renderer/CLI, not worked around | sdk commit `494b10c` |
| SDK regression proof | ✅ licensing engine+adapter suites 28/28 GREEN after sharpening the dangling-license-reference spec; `tsc --noEmit` silent | vitest + tsc in-session |
| wiring spec GREEN | ✅ 13/13 GREEN after regeneration, including ai LGPL surface, companion GPLv3 text, corresponding-source directions and every referenced license file existing | node --test final run |
| prova del 9 | ✅ US-ai real-image proof closed through `bugfix-us-docker-deploy-contract.md`: real `docker build` succeeded; image contained notices/manifest/SPDX/`licenses/` including GPL+LGPL texts; `src`, `test`, `.env` absent; real runtime dependency imports (`@primebrick/sdk`, `@primebrick/dal-pg`, `zod`) succeeded inside the container. BE image proof and FE/docs/website artifact proofs remain outside this row. | us `85d9f77`; docker run probe `PROBE_STATUS=0` |
| governed commits | ✅ sdk `494b10c` pushed; us `c26ad8b` pushed; workspace ledger `fd967ef` pushed before the stricter image anomaly was discovered; corrective ledger commit follows | git push output |
| remaining WS-B boundary | honest: FE/docs/website artifact wiring, docs/website LICENSE files, npm NOTICE and CI staleness remain open; docs LICENSE is additionally blocked by the user decision about illegal `chore/gitflow-cadence-docs` branch. The formerly blocking US Docker-image contract anomaly is closed in `bugfix-us-docker-deploy-contract.md` (us `85d9f77`). | task table below |

### WS-B Turn 4 — EXECUTION RECIPE (executed 2026-12-09 for the US-services slice; retained as reference)

**Step 1 — for EACH of the 6 US services (importer keys verified in lockfile:395-646):
boilerplate, crm, emailsender, job-handler, webhook, ai** — service dir primebrick-us-v3/<svc>:
1. node-script edit package.json: add script generate:licenses (copy BE shape, replace importer
   ../primebrick-be-v3 → ../primebrick-us-v3/<svc>, artifact us-<svc>-docker) AND extend prebuild
   chain with '&& pnpm generate:licenses' (inspect each prebuild first — shapes may differ)
2. Dockerfile: after the last COPY add the two lines (verify each Dockerfile copies explicit paths like BE):
   COPY THIRD-PARTY-NOTICES.md licensing-manifest.json licensing-sbom.spdx.json ./
   COPY licenses ./licenses
3. run generation from the service dir with cwd=service (bun ./node_modules/@primebrick/sdk/... —
   VERIFY the symlinked sdk path exists in us-v3 layout first: us services may resolve sdk via
   workspace root node_modules — adapt path; fallback: invoke from workspace root with --out <svc dir>)
4. priority order: ai FIRST (the LGPL-critical artifact), then others
5. one commit per batch or per service (path-scoped adds only!) + push

**Step 2 — LICENSE files:** copy the MIT LICENSE verbatim from primebrick-be-v3/LICENSE into
primebrick-v3-docs and primebrick-v3-website roots (D5 ratified), one commit each + push.

**Step 3 — FE/docs/website browser artifacts:** cli with --browser true --importer ../primebrick-fe-v3
(proven shape, 434 pkgs). FE wiring design decision still open: vite build integration point —
inspect adapter-auto output layout before wiring; docs/website have their own builds (wrangler/astro)
— TIC-level recon needed, do NOT guess.

**Step 4 — ledger update + workspace commit/push. Open questions if any → user decides, never guess.**

**Known open residues (all ledgered):** npm tarball NOTICE (D4), CI staleness second-net,
.gitattributes LF polish for license-texts, per-package copyright fidelity refinement, WS-C shell UX,
WS-D OpenChain, buffers remediation (separate plan).

**Turn 3 boundary:** BE is the wired pathfinder. NOT done: 6 US services + FE/docs/website wiring (WS-B mechanical replication), npm tarball NOTICE, OpenChain doc (WS-D), shell UX (WS-C), CI staleness second-net check, license-texts LF/CRLF .gitattributes polish.

**Turn 2 boundary (honest residue for Turn 3):** CLI is proven manually against
the real lockfile for two artifacts. NOT done: wiring into repo build scripts
(WS-B), per-repo artifact placement, FE/docs/website artifacts (browser closure
rules — different artifact shape), npm tarball NOTICE integration, schema-validation
spec rows, license-file-per-package copyright fidelity refinement (v1 emits one
text per license id; per-package attribution lives in the notices document —
legally sufficient, polishable).
| 6 | Wire generation into BE build/deploy pipeline + copy notices into Docker image context | ✅ done | `882e82c` | BE pathfinder wired in Turn 3 |
| 7 | Wire generation into the 6 US service Docker builds | ✅ done | sdk `494b10c`; us `c26ad8b` | 6/6 services wired; wiring spec 13/13 GREEN; ai deploy-context proof |
| 8 | Wire generation into FE build; notices reachable in the distributed browser artifact | ✅ done | fe `f5a96a2e` | static/licensing/ committed+served; wiring spec 2/2 GREEN; real dev-stack GET 200 ×5 assets |
| 9 | Wire generation into docs + website builds | ⏳ not done | — | static output |
| 10 | npm tarball NOTICE for sdk/dal/ui/core/decimal if decision D4 says yes | ✅ done | sdk `1aae9b5`; dal `5a7af62`; ui `6b9d9f0`; core `a3f13ba`; decimal `1e49c35` | full licensing artifact set committed and present in real npm tarballs; persistent spec 10/10 GREEN; informational-only need satisfied with self-contained notices |
| 11 | Enforcement gate: staleness check in check-standards/CI + policy gate on UNKNOWN licenses | ⏳ not done | — | second net per enforcement doctrine |
| 12 | Spec GREEN executed in session + prova del 9 end-user per artifact (inspect real docker image content / real browser-served file) | ⏳ partial | us `c26ad8b`, us `85d9f77` | US wiring spec GREEN + ai REAL image proof done; FE browser proof done (real GET on dev stack); BE image proof and docs/website artifact proofs remain |
| 13 | FE shell licenses surface: `shell.licenseDetail` panel registration + Licenses accordion in VersionsPanel + attestation/index/link-rows rendering from `licensing-manifest.json` (design Part G) | ⏳ not done | — | user-directed UX, design approved-pending |
| 14 | i18n `app.licenses.*` keys (FE fallback English-only per i18n doctrine) + data-testids per e2e-testid convention | ⏳ not done | — | — |
| 15 | LICENSE MIT first-party files in primebrick-v3-docs + primebrick-v3-website (decision D5) | ⏳ not done | — | trivial but governed — own commit per repo |
| 16 | SPDX ISO/IEC 5962 renderer output alongside internal manifest (decision D7) | ✅ done | sdk `494b10c`; us `c26ad8b` | SPDX 2.3 emitted alongside manifest in BE pathfinder and all 6 US artifacts |
| 17 | OpenChain ISO/IEC 5230 program document + self-certification questionnaire (decision D8) | ⏳ not done | — | slim program doc, engine covers most technical reqs — Part H |
| 18 | Ledger + governed commits + push per repo touched | ⏳ partial | sdk `1aae9b5`; dal `5a7af62`; ui `6b9d9f0`; core `a3f13ba`; decimal `1e49c35`; workspace `6902cea` + `ddd5710`; fe `0c60995d`; be `657e0a7`; workspace `5648097` + `e1663f4` | Turn 7 and J5 commits+pushes complete; row remains partial because future licensing rows will touch more repos |
| 19 | PART J5 — runtime service-registry licensing state visible in FE VersionsPanel badges + existing service.record detail counts | ✅ done | fe `0c60995d`; be `657e0a7`; workspace `5648097` + `e1663f4` | persistent E2E GREEN; real-shell screenshot proof; null licensing rows rendered honestly; BE self-row ingestion remains non-scope residual |

<!-- Status values: ✅ done · ⏳ not done · ⏳ partial · 🚫 dropped.
     Update this table every session that touches the plan. -->

Related plans: `licensing-buffers-evidence-remediation.md` (IMPORTANT/FUTURE — the provisional `buffers` overlay entry references it)

---

## Part A — Context, distribution model, audit baseline

### A.1 Distribution model (user-stated, 2026-12-09 — this is the legal frame)

PrimeBrick is **open-source, MIT-native, freely downloadable and installable**.
It is NEVER sold. Future commercial "bricks" (application modules) do not exist
yet and will be licensed separately when they arrive — out of scope here.
Revenue model is consulting and optionally preinstalled cloud hosting.

Consequences:
- No proprietary-secrecy concern anywhere: relinking/source obligations are
  trivially satisfiable because the entire application source is already public.
- Distribution still happens: users download/clone/install, Docker images and
  browser bundles physically convey third-party code. **License obligations are
  real even though nothing is sold.** "Open source and free" ≠ "no compliance".
- The compliance posture is therefore: maximally transparent notices, correct
  license texts, correct source-directions — not defensive minimization.

### A.2 Audit baseline (verified numbers from the 2026-12-09 audit session)

- Canonical dependency data: `primebrick-workspace/pnpm-lock.yaml` (workspace
  repos: be, fe, us×6, sdk, dal, core, ui, decimal, docs) +
  `primebrick-v3-website/pnpm-lock.yaml` (separate install).
- Canonical closure: 2,286 package@version entries, 1,802 unique names.
- Runtime union across entrypoints: 1,523 package@versions, 1,318 unique names.
- License census (canonical, per package@version): 2,207 permissive/notice-only,
  42 LGPL-involved, 26 MPL-2.0, 8 dual-with-permissive-choice, 1 OFL-1.1,
  1 EPL-2.0, 1 UNKNOWN (`buffers` — see dedicated plan).
- No AGPL, no SSPL, no GPL-only anywhere in the closure.
- Direct dependencies are nearly all permissive; every problem is transitive.
- Platform-optional binaries inflate counts conservatively (a real artifact
  ships exactly one platform's binary set — the engine must render per-artifact,
  see Part C).

### A.3 Distribution units — what physically conveys third-party code

| unit | contents | conveys 3rd-party code? | obligation class |
|---|---|---|---|
| git repos on GitHub | first-party source + lockfiles | NO (node_modules never committed) | first-party LICENSE only |
| npm tarballs (sdk, dal, ui, core, decimal) | `dist/` first-party compiled output; deps are declared, not bundled — verified: `primebrick-v3-ui/dist/vendor/transformers.js` is 429 bytes, pure `export * from` re-export | NO | informational notice is best practice, not strict obligation |
| BE Docker image | `pnpm deploy` artifact: vendored node_modules of FULL runtime closure | YES | full notices + license texts + source-directions |
| US Docker images ×6 (ai, boilerplate, crm, emailsender, job-handler, webhook — each has own Dockerfile, verified) | same deploy model | YES | full notices — `ai` image carries the sharp/LGPL chain |
| FE browser bundle | minified client JS shipped to every browser | YES | notices reachable from the distributed artifact |
| FE server runtime (if node-deployed) | `.svelte-kit/output` + node_modules | YES (same image logic) | same |
| docs/website Cloudflare static+worker | bundled JS/CSS/fonts shipped to browsers | YES | notices in static output |

**Design consequence: notices are PER-ARTIFACT, not per-repo.** A linux/x64
Docker image ships `@img/sharp-libvips-linux-x64` but never the win32/darwin
variants; the browser bundle ships neither. One monolithic notice file per repo
would be both over-inclusive (wrong legal content per artifact) and
under-inclusive (missing the nested binary licenses). The engine computes a
closure per artifact type.

---

## Part B — License-family compliance analysis (the "come si fa nel modo giusto")

### B.1 LGPL-3.0 — sharp/libvips chain (the critical case)

**Chain (verified in lockfile):**
```
@huggingface/transformers@4.3.1
└─ sharp@0.35.5                          (Apache-2.0 AND LGPL-3.0-or-later binary packages)
   └─ optionalDependencies: @img/sharp-<platform>@0.35.5
      └─ @img/sharp-libvips-<platform>@1.3.4   (LGPL-3.0-or-later)
```
`primebrick-workspace/pnpm-lock.yaml:11050-11058` (transformers→sharp),
`:19455-19485` (sharp→optional platform binaries).

**Entry points:** `@huggingface/transformers` is a direct runtime dependency of
`primebrick-v3-ui/package.json:186` and `primebrick-us-v3/ai/package.json:44`;
consumed at runtime in `primebrick-us-v3/ai/src/services/embedding-provider.ts:73`
(dynamic import) and browser-side via `primebrick-v3-ui/src/lib/vendor/transformers.ts`.
The website also has direct dev-only `sharp@0.35.3`
(`primebrick-v3-website/package.json:25`) — build-time only, never shipped.

**What the binaries physically are (verified):** separate dynamic libraries —
`libvips-42.dll` / `libvips-cpp-8.18.7.dll` / `sharp-win32-x64-0.35.5.node` on
Windows; `*.so` shared objects on Linux. NOT static linking. The user can replace
the library files in-place — the relinking freedom is technically preserved.

**The nested license surface (verified from `@img/sharp-win32-x64/README.md:23-53`):**
the prebuilt binaries bundle 28 third-party libraries, including 8 under LGPLv3
(fribidi, glib, libexif, libheif, librsvg, libvips, pango, proxy-libintl), cairo
under **MPL-1.1**, and a long tail of MIT/BSD/zlib-like licenses. sharp's own note:
*"Use of libraries under the terms of the LGPLv3 is via the 'any later version'
clause of the LGPLv2 or LGPLv2.1."*

> **This table is the proof that pure npm-metadata scanning is insufficient.**
> The LGPL/MPL obligations live INSIDE a prebuilt binary whose package.json only
> says `LGPL-3.0-or-later`. Correct compliance requires a curated overlay — the
> user's "hardcoded or mapped" instinct is not a shortcut, it is the only correct
> architecture.

**What LGPL-3.0 §4 requires (verbatim text verified from the license):**

> a) Give prominent notice with each copy of the Combined Work that the Library
> is used in it and that the Library and its use are covered by this License.
> b) Accompany the Combined Work with a copy of the GNU GPL and this license document.
> c) For a Combined Work that displays copyright notices during execution, include
> the copyright notice for the Library among these notices, as well as a reference
> directing the user to the copies of the GNU GPL and this license document.
> d) Do one of the following: 0) Convey the Minimal Corresponding Source … and the
> Corresponding Application Code in a form suitable for … recombine or relink …
> 1) Use a suitable shared library mechanism for linking with the Library …
> e) Provide Installation Information [only for User Products — consumer devices;
> not applicable to downloadable server software].

**Analysis for PrimeBrick's case:**
- PrimeBrick (MIT application) + libvips (LGPL library) = a "Combined Work" where
  the Application part stays under terms of our choice (MIT) — LGPL explicitly
  permits this. **No license contamination of PrimeBrick code. Confirmed compatible.**
- §4a: prominent notice that libvips et al. are used and LGPL-covered → the
  generated `THIRD-PARTY-NOTICES.md` IS this notice.
- §4b: accompany with copies of GPL-3.0 AND LGPL-3.0 license texts → the generated
  `licenses/` directory carries both verbatim.
- §4c: if the software "displays copyright notices during execution" — an in-app
  licenses view (FE shell) satisfies this cleanly; decision D3.
- §4d: relinking. Strictly, 4d1's "copy already present on the user's computer
  system" targets system-shared libraries; since WE ship the .so/.dll inside the
  image, the safe reading is 4d0: convey Minimal Corresponding Source +
  Corresponding Application Code suitable for relinking. **For PrimeBrick this is
  nearly free**: the application source is fully public on GitHub (open-source
  distribution model, A.1), the library source is upstream, and the conveyance
  mechanism is GPLv3 §6d network distribution, verbatim:

  > "Convey the object code by offering access from a designated place (gratis or
  > for a charge), and offer equivalent access to the Corresponding Source in the
  > same way through the same place at no further charge. … If the place to copy
  > the object code is a network server, the Corresponding Source may be on a
  > different server (operated by you or a third party) that supports equivalent
  > copying facilities, **provided you maintain clear directions next to the object
  > code saying where to find the Corresponding Source**."

  → The notices artifact must carry, for each LGPL component: exact version,
  upstream source URL at exact tag/commit, and the sharp-libvips build-scripts
  repo URL (`github.com/lovell/sharp-libvips`) which is the corresponding-source
  definition of the prebuilt binaries. This is the "clear directions next to the
  object code" that §6d demands. Optionally (belt-and-braces, cheap for us since
  everything is open): mirror the exact libvips source tarball version in a
  PrimeBrick-owned `third-party-source/` download location — decision D6.
- Modification discipline: never patch libvips/sharp binaries; if a patched build
  is ever needed, the patched source must be published — record as a standing rule.

### B.2 MPL-2.0 — lightningcss (+platform binaries), axe-core, @axe-core/playwright

File-level weak copyleft. Unmodified use as separate dependencies is compatible
with MIT distribution. Obligations: license text inclusion, and MPL-covered files
must have source made available (upstream URL at exact version satisfies practice;
§3.2). `lightningcss` native binaries ship in build tooling chains — per-artifact
analysis decides whether they reach any distributed artifact (mostly build-time:
Vite/Tailwind/docs). `axe-core` is devDependency-only (`primebrick-fe-v3/package.json:38,64`)
— never distributed, but listed in dev-closure notices for completeness.
Modification discipline: never patch MPL files in-place; fork-and-publish if ever needed.

### B.3 EPL-2.0 — elkjs@0.9.3

Chain: `mermaid@12.1.0 → elkjs` (`primebrick-workspace/pnpm-lock.yaml:17844-17866`),
mermaid is direct FE runtime (`primebrick-fe-v3/package.json:111`), genuinely
loaded in the browser (`primebrick-fe-v3/src/lib/shell/docs/docs-render.ts` dynamic
import — verified in audit session). Weak copyleft, module-level: unmodified use
compatible; notice + license text + source-direction required in the distributed
browser artifact. Bundling/minification does not create a copyleft problem for
unmodified upstream code, but the corresponding source direction must exist — the
notices artifact carries it.

### B.4 OFL-1.1 — @fontsource-variable/inter@5.3.0

Direct FE runtime dependency (`primebrick-fe-v3/package.json:97`); woff2 assets
verified present in `.svelte-kit/output/client/_app/immutable/assets/inter-*.woff2`
while NO license text was found alongside them — **this is a verified compliance
gap in the current build output**. OFL-1.1 permits embedding/bundling with software;
requirements: copyright notice + OFL text must accompany redistribution; font not
sold standalone (irrelevant — nothing is sold); no Reserved Font Name is declared
(verified: LICENSE line 1 bare copyright, no RFN suffix) so modification/rename
constraints are minimal. Engine must emit OFL text + copyright into the browser
artifact alongside the font assets.

### B.5 Dual-licenses — elections to record in the overlay

| package | expression | election | rationale |
|---|---|---|---|
| jszip@3.10.1 | `(MIT OR GPL-3.0-or-later)` | **MIT** | permissive path exists — never the GPL branch |
| dompurify@3.4.17 | `(MPL-2.0 OR Apache-2.0)` | **Apache-2.0** | notice-only, no weak-copyleft duties |
| json-schema@0.4.0 | `(AFL-2.1 OR BSD-3-Clause)` | **BSD-3-Clause** | notice-only, well-understood |
| (MIT OR CC0/Apache) trivial cases | — | MIT | — |

The election must be recorded in the overlay and printed in the notices —
silent dual-license treatment is how GPL branches sneak into audits.

### B.6 Nonstandard licenses — normalization map (overlay)

- `rgbcolor@1.0.1`: `MIT OR SEE LICENSE IN FEEL-FREE.md` → elect MIT, archive both texts.
- `slick@1.12.2`: `MIT (http://mootools.net/license.txt)` → MIT, normalize SPDX label.
- `parse-cache-control@1.0.1`: `BSD` → BSD-3-Clause per LICENSE file content, dev-only anyway.
- `argparse@2.0.1`: `Python-2.0` → permissive, notice-only.
- `buffers@0.1.1`: **PROVISIONAL entry → see `licensing-buffers-evidence-remediation.md`.**
  User decision 2026-12-09: treat as virtually-fixed MIT-compatible for distribution
  classification, flagged `provisional: true` in overlay + notices until the
  dedicated plan lands.

### B.7 Permissive bulk (2,207 entries)

MIT/ISC/BSD/Apache-2.0/etc. all require: copyright notice + license text inclusion
in distributions. Apache-2.0 additionally: preserve NOTICE file contents when present.
This is mechanical — the engine copies each package's LICENSE file text. No
compatibility concerns. npm tarballs: dependencies are not physically conveyed,
so notices there are informational best practice (decision D4).

### B.8 What is NOT required (explicit negative space)

- No copyleft propagates to PrimeBrick first-party code: no GPL/AGPL/SSPL exists
  in the closure; weak copyleft (LGPL/MPL/EPL) is component-scoped for unmodified use.
- No patent grant concerns beyond Apache-2.0's explicit grant (which is a benefit).
- No runtime in-app disclosure is legally forced for server-only artifacts — but
  the FE in-app view is cheap and is the cleanest §4c answer (decision D3).

---

## Part C — Engine architecture

### C.0 Design principles

1. **Enforcement over verification** (`docs/ai/enforcement-over-verification.md`):
   generation is wired INTO the build/deploy scripts — artifacts can never be
   stale by construction, because the build itself regenerates them. The CI
   staleness check is only the second net.
2. **Per-artifact closures** — notices computed per distribution unit (Part A.3),
   with platform filtering (linux-x64 image ≠ win32 dev machine ≠ browser bundle).
3. **Curation overlay is a first-class governed artifact** — typed, schema-validated,
   reviewed in PRs. It encodes legal elections, not just metadata fixes.
4. **Pure TS, zero new runtime dependencies in product code** — engine is dev tooling;
   its own deps are devDeps of the hosting repo.
5. **Artifacts committed** — user requirement: generated files travel with the code
   in git, so anyone cloning sees obligations without running anything.

### C.1 Components

```
licensing/
├── scan        — parse pnpm-lock.yaml of the repo; resolve the artifact closure
│                 (entrypoint deps, recursive, peer-materialized, platform-filtered);
│                 license resolution order: package.json license field →
│                 LICENSE/LICENCE/COPYING file in package → npm registry metadata cache
├── overlay     — `licensing.overlay.ts` typed data: per package[@version|range]:
│                 license override/election, nested-binary license tables,
│                 normalization, provisional flags, artifact inclusion/exclusion,
│                 extra attribution lines (upstream source URLs, copyright holders)
├── render      — emitters per artifact type (below)
├── policy      — gate: FAIL the build when any closure package resolves to
│                 UNKNOWN, or a license family without overlay approval, or a
│                 GPL/AGPL/SSPL expression appears anywhere (future-drift guard)
└── verify      — regeneration-diff check for CI/check-standards (second net)
```

### C.2 Overlay v1 content (drafted in TIC — TOC is transcription)

- elections: jszip→MIT, dompurify→Apache-2.0, json-schema→BSD-3-Clause
- normalizations: rgbcolor/slick/parse-cache-control/argparse per B.6
- buffers@0.1.1: `{ license: "MIT", provisional: true, ref: "licensing-buffers-evidence-remediation.md" }`
- sharp nested table: verbatim 28-library table from `@img/sharp-win32-x64/README.md`
  (LGPLv3 ×8, cairo MPL-1.1, remainder MIT/BSD/zlib-like) + corresponding-source
  directions: `@img/sharp-libvips-*@1.3.4` ↔ upstream libvips version + build scripts
  at `github.com/lovell/sharp-libvips` + `github.com/libvips/libvips`
- license-text attachments: GPL-3.0 + LGPL-3.0 verbatim copies (required by §4b),
  OFL-1.1 + Inter copyright, MPL-2.0, EPL-2.0
- platform filter rules: per artifact type — `docker-linux` keeps `*-linux-x64`/
  `linuxmusl` binaries only; `browser` excludes node native binaries entirely;
  `npm-tarball` excludes everything (closure is informational)

### C.3 Rendered artifacts (per artifact, committed)

```
THIRD-PARTY-NOTICES.md     — human+legal readable: package, version, license,
                             copyright holder, upstream URL, election notes,
                             nested tables, source-directions for copyleft parts
licenses/<license-id>.txt  — verbatim license texts actually used (deduped by id)
licensing-manifest.json    — machine-readable: full closure + license + overlay
                             provenance (feeds future SBOM/CycloneDX alignment,
                             CI gates, audit regeneration)
```

### C.4 Placement — open question D1 (user decides)

Option A (recommended, precedent-following): `primebrick-v3-sdk/tools/licensing/` —
same pattern as `gitflow.ts`, `check-standards.ts` (verified existing:
`primebrick-v3-sdk/tools/`). Repos invoke cross-repo like gitflow already does.
Option B: new published internal npm package `@primebrick/licensing-tools`
(devDependency everywhere, fixed version — cleaner independence, more infra).
Option C: per-repo script copies — violates DRY, drift-prone, NOT recommended.

---

## Part D — Per-repo integration design

| repo/artifact | generation hook | artifact destination | notes |
|---|---|---|---|
| primebrick-be-v3 Docker | inside `scripts/deploy.mjs` before `pnpm deploy --prod`; notices copied into deploy-out context | image root `/licenses/` + `THIRD-PARTY-NOTICES.md`; ALSO committed at repo root | closure = be runtime deps, linux platform filter |
| primebrick-us-v3 ×6 | same deploy script pattern per service | same per image | `ai` image is the sharp/LGPL carrier — most important artifact |
| primebrick-fe-v3 | inside `pnpm build` (pre-build step) | static asset served to browsers (e.g. `static/licenses/` copied verbatim + route/page per decision D3) + committed at repo root | closure = browser-bundled deps, not devDeps |
| primebrick-v3-docs / website | inside build scripts | static output + repo root | website sharp is dev-only → excluded from runtime closure, documented |
| npm libs ×5 | prepack/prepublish hook | NOTICE inside tarball if D4=yes; committed at repo root regardless | informational — no strict obligation (A.3) |

Commit cadence: artifacts regenerate at build time and are committed in the same
commit as the change that altered the dependency tree (they diff only when deps
change — noise-free otherwise).

---

## Part E — Acceptance criteria / spec design (RED-first)

End-user-facing results the persistent specs must encode:

1. `THIRD-PARTY-NOTICES.md` regenerated from current lockfiles contains: the
   sharp/libvips LGPL section with all 8 LGPLv3 nested libraries, source-direction
   URLs, correct elections for jszip/dompurify/json-schema, OFL Inter entry with
   copyright, elkjs EPL entry, ZERO UNKNOWN entries, zero AGPL/SSPL/GPL-only entries.
2. Policy gate: a synthetic fixture lockfile containing an UNKNOWN-license package
   or a GPL-only package FAILS generation with a readable error (spec executes the
   engine binary against fixtures — persistent test, first write is final).
3. Overlay schema: an overlay entry referencing a package absent from the closure
   warns; duplicate/conflicting entries fail.
4. Prova del 9 per artifact (TOC execution): inspect the REAL built artifacts —
   `docker run`/`docker export` or the build context listing for BE/ai images
   (`/licenses/` present, correct content); real browser GET of the FE notices
   asset on the dev stack; website static output listing.
5. Diff-noise check: regeneration with unchanged lockfiles is byte-identical
   (deterministic output — sorted, stable).

---

## Part F — Decisions taken (user, 2026-12-09 — verbatim direction in chat)

- **D1 — engine placement**: **`primebrick-v3-sdk/tools/licensing/`** — ONE engine,
  identical invocation in every repo ("la voglio uguale per tutti se possibile e in
  tutti i repo"). The sdk/tools placement is accepted ON THE CONDITION that the
  licensing data also gets the UI+FE surface — which D3 confirms, so the condition
  is satisfied. Follows the verified `gitflow.ts`/`check-standards.ts` precedent.
- **D2 — repo-root committed artifacts**: YES — pre-decided in the original brief:
  artifacts are generated at build time, committed, travel with the code.
- **D3 — in-app licenses view**: YES — user-directed UX shape: extend the EXISTING
  sidebar version-badge → version sheet flow with a new "Licenses" accordion inside
  `VersionsPanel`; the accordion shows an attestation mini-content + index; license
  links open the license text in a SECOND STACKED SHEET (the sheet-host two-pane
  stack, which the user explicitly cited as an existing well-done pattern).
  Full design + empirical architecture evidence in Part G.
- **D4 — npm tarball NOTICE**: YES — include in sdk/dal/ui/core/decimal tarballs.
- **D5 — first-party LICENSE gaps**: YES — add MIT LICENSE to `primebrick-v3-docs`
  and `primebrick-v3-website` (workspace excluded — private meta-tooling).
- **D6 — corresponding source**: upstream directions at exact versions (GPLv3 §6d
  mechanism) — no self-hosted mirror.
- **D7 — SPDX ISO/IEC 5962**: YES — the renderer emits an SPDX-standard SBOM
  alongside the internal manifest from the start (retrofitting later costs more;
  enables truthful ISO-format language in the attestation + interop with external
  audit tooling).
- **D8 — OpenChain ISO/IEC 5230**: YES — slim program document + official
  self-certification questionnaire in scope. The engine already covers most
  technical requirements; the marginal cost is the process documentation.
- **D9 — attestation constraints (user-verified direction)**: NO logos, NO
  certification-mark imagery, NO membership badges — certification logos are
  protected trademarks and using them without entitlement is itself a violation.
  Attestation language is factual/process-based, NEVER a warranty or guarantee
  ("certified 100% compliant" creates liability instead of removing it). Strength
  comes from verifiable claims: exact closure, SPDX ISO format, OpenChain-aligned
  program. See Part H.

---

## Part G — UX/UI design: shell licenses surface (TIC, empirically grounded)

### G.1 Architecture evidence (verified 2026-12-09, all file:line)

| fact | evidence |
|---|---|
| Version badge in sidebar opens the versions sheet | `primebrick-fe-v3/src/lib/components/sidebar/SidebarVersionBadge.svelte` — `openSheet(n, {})` |
| VersionsPanel renders 3 accordions today: `core`, `installed`, `system` | `primebrick-fe-v3/src/lib/shell/sheets/panels/VersionsPanel.svelte:104,249,367` — `Accordion.Root type="multiple"` already in use, `core` open by default |
| Panel registry is a CLOSED union `SHEET_PANEL_IDS` | `primebrick-fe-v3/src/lib/shell/sheets/sheet-manager.svelte.ts:14-42` — new panels register here (governed extension point, enforcement doctrine) |
| Two-sheet stack is a first-class mechanism | `sheet-manager.svelte.ts:55-61` — "Two-sheet stack (max 2 panes): when a sheet is already open… A stacked closeSheet pops the right pane and the left one slides back" — opened via `openSheet(id, params, { stack: true })` |
| Panels are namespaced | `shell.*`, `entity.*`, `service.*`, `config.*` — licenses panels follow as `shell.licenses*` |

### G.2 Interaction flow (end-user result)

```
SidebarVersionBadge.click
  └─ openSheet('shell.versions')                       [existing]
       └─ VersionsPanel — NEW 4th accordion "Licenses"  [value="licenses", initially CLOSED:
                                                            core stays the open one]
            ├─ attestation banner (compact, success-tone)
            ├─ license-family index chips (family + count)
            └─ license link-rows (one per license family actually present
               in the artifact + one row for the full third-party notices)
                    click row
                      └─ openSheet('shell.licenseDetail', { license_id }, { stack: true })
                           └─ right pane slides in over/beside versions sheet
                                ├─ header: license family name + version
                                ├─ "used by" section: packages of THIS artifact
                                │   carrying that license (name@version list)
                                ├─ full verbatim license text (scrollable, mono)
                                ├─ source-directions block for copyleft families
                                │   (LGPL/MPL/EPL: upstream URLs at exact versions)
                                └─ back/close → pops right pane, versions sheet
                                   slides back (built-in stack behavior)
```

### G.3 Anatomy sketch (what the user sees)

```
┌─ Versions sheet ─────────────────────────────────┐
│ ⊞ Versions                                       │
│ ▾ Core modules                                   │
│   shell v3.x.x · backend v3.x.x · …              │
│ ▸ Installed modules                              │
│ ▸ System                                         │
│ ▾ Licenses                        ← NEW          │
│   ┌────────────────────────────────────────────┐ │
│   │ ✓ Open source & redistributable            │ │
│   │ PrimeBrick is MIT-licensed open source.    │ │
│   │ NNN third-party components verified —      │ │
│   │ all licenses permit use & redistribution.  │ │
│   │ No copyleft contamination · build <date>   │ │
│   └────────────────────────────────────────────┘ │
│   [MIT ×154] [Apache-2.0 ×21] [BSD ×9] [OFL ×1]… │
│   📄 MIT License                             ›   │
│   📄 Apache License 2.0                      ›   │
│   📄 GNU LGPL v3 (+ GPL v3 text)             ›   │
│   📄 SIL Open Font License 1.1               ›   │
│   📄 Eclipse Public License 2.0              ›   │
│   ────────────────────────────────────────────   │
│   📄 Full third-party notices (all packages) ›   │
└──────────────────────────────────────────────────┘
        click "GNU LGPL v3" →
┌─ Versions sheet (dimmed left) ┬─ License detail (right pane) ──────┐
│                               │ ← GNU LGPL v3.0                    │
│                               │ Used by 3 components in this build:│
│                               │  · sharp 0.35.5                    │
│                               │  · @img/sharp-libvips-linux-x64 …  │
│                               │  · libvips (nested binary) 8.18.x  │
│                               │ ────────────────────────────────── │
│                               │ [verbatim license text, scroll]    │
│                               │ ────────────────────────────────── │
│                               │ Source code (exact versions):      │
│                               │  · github.com/libvips/libvips …    │
│                               │  · github.com/lovell/sharp-libvips │
└───────────────────────────────┴────────────────────────────────────┘
```

### G.4 Data flow — fully static, zero backend

- Build time: the engine emits into `primebrick-fe-v3/static/licenses/`:
  `licensing-manifest.json` (families, packages, versions, upstream URLs,
  source-directions, attestation metadata) + one `<license-id>.txt` per family.
  SvelteKit copies `static/` verbatim into the client output — the data is part
  of the distributed browser artifact **by construction** (the same artifact the
  legal texts must accompany — self-satisfying compliance).
- Runtime: the accordion reads `licensing-manifest.json` via fetch (static asset,
  cached, offline-safe); the detail sheet loads `<license-id>.txt` on demand.
  No API, no auth, no backend involvement — works in every deployment shape.
- **The attestation is true by construction**: the policy gate fails the build
  if any UNKNOWN/GPL-family license exists, so a build that produced the manifest
  is a build where the attestation holds. The banner text is rendered from
  manifest counts, never hardcoded claims.

### G.5 Contract details (governed conventions respected)

- testids: `versions-accordion-licenses`, `licenses-attestation`,
  `licenses-link-<license-id>`, `license-detail-*` — kebab-case purpose-driven per
  `docs/ai/e2e-testid-convention.md`.
- i18n: UI chrome strings under `app.licenses.*` — FE fallback English-only per
  i18n doctrine (BE owns translations for everything else). License TEXTS are
  verbatim legal documents — never translated, never localized.
- Components: reuse `@primebrick/ui` Accordion (already in VersionsPanel),
  Badge, DynamicIcon, SheetPanelLayout — zero new primitives except the small
  `LicenseDetailPanel.svelte` + the accordion section inside `VersionsPanel`.
- Panel registration: add `'shell.licenseDetail'` to `SHEET_PANEL_IDS` and wire
  in `SheetHost.svelte` — the closed-registry extension point.
- Styling: same row/badge/chip vocabulary already used in VersionsPanel
  (`font-mono` version badges, muted rows, primary icons) — visual coherence
  with the existing sheet is mandatory.

### G.6 RED spec shape (persistent, first-write-final)

E2E on the real dev stack: open version badge sheet → expand Licenses accordion
→ attestation banner visible with truthful counts matching the committed manifest
→ click LGPL row → stacked detail sheet opens showing license text + used-by list
+ source directions → close pops back to versions sheet. Unit-level: manifest
schema validation spec (fixture-driven).

---

## Part H — Officialness layer: SPDX, OpenChain, attestation language (decisions D7-D9)

### H.1 SPDX ISO/IEC 5962 output (D7)

- The renderer emits `licensing-sbom.spdx.json` (SPDX 2.3 JSON, ISO/IEC 5962:2021)
  per artifact next to the internal `licensing-manifest.json`.
- SPDX is a FORMAT conformance, not a certification of us — the truthful claim is
  "licensing metadata published in SPDX ISO/IEC 5962 format", never "SPDX certified".
- Relationship: internal manifest = our consumption format (UI, gates); SPDX =
  interop format (external auditors, enterprise customers' compliance tooling,
  future brick commercial due-diligence). One pipeline, two serializers.
- Overlay provenance must survive into SPDX fields (LicenseConcluded vs
  LicenseDeclared distinction maps naturally: declared = upstream metadata,
  concluded = our curated election — SPDX was designed exactly for this).
- Implementation note: SPDX 2.3 JSON schema is stable and simple; no library
  needed — a typed emitter is ~200 lines and keeps zero-dependency purity.

### H.2 OpenChain ISO/IEC 5230 conformance program (D8)

- OpenChain is THE international standard for open-source license compliance
  programs (Linux Foundation project, ISO-published). Self-certification is
  free, legitimate and official: complete the questionnaire honestly, then the
  public statement "PrimeBrick's open-source compliance program conforms to
  OpenChain ISO/IEC 5230" is lawful and verifiable.
- What the standard requires vs what exists (TIC mapping, to be detailed in TOC):

| OpenChain requirement area | covered by |
|---|---|
| identify OSS components in distributed artifacts | engine scanner (per-artifact closures) |
| identify license obligations | overlay + license resolution |
| create/distribute compliance artifacts | renderers + build-time generation |
| policy/scope documentation | TO WRITE — slim `COMPLIANCE.md`/program doc |
| roles & responsibilities | TO WRITE — one section (who owns licensing decisions) |
| handling inbound/outbound inquiries | TO WRITE — contact + process section |
| training/awareness | TO WRITE — minimal onboarding paragraph for contributors |

- Deliverable shape: a program document living in a discoverable governed location
  (proposal: root `COMPLIANCE.md` in the main repos or a single canonical doc in
  the sdk/core repo referenced everywhere — placement decided in TOC against
  repo-independence doctrine) + archived copy of the completed official
  questionnaire + the public conformance statement text.
- Honesty constraint: self-certification is only valid if the questionnaire
  answers are TRUE — gaps found while answering become tasks, never edited away.

### H.3 Attestation language — warranty-safe formulations (D9)

- NEVER: "certified compliant", "guaranteed", logos/badges/membership marks.
- YES shape (factual, process-based, verifiable): "PrimeBrick is MIT-licensed
  open source. This build's third-party components (N verified) are licensed
  under terms permitting use and redistribution. Licensing metadata is generated
  automatically from the exact dependency closure at build time and published in
  SPDX ISO/IEC 5962 format. The project maintains an open-source compliance
  program aligned to OpenChain ISO/IEC 5230."
- The in-app banner uses a SHORT factual variant; the full text lives in the
  notices/detail sheets. i18n chrome yes, legal verbatim no (G.5).

### H.4 Public website presence — tracked as FUTURE project

The Astro website repo (`primebrick-v3-website`) is the natural public surface
for the certification/compliance story (landing pages or dedicated section —
serious trust signal for the project, user directive 2026-12-09). It is
deliberately OUT of this plan's scope: tracked as its own FUTURE project in
`licensing-website-compliance-presence.md` (IMPORTANT/FUTURE stub). Dependency:
consumes this engine's artifacts/attestation once they exist.

---

> **Lifecycle rules**: plans live here; only fully-done plans move to
> `COMPLETED/` (one-way archive — nothing inside is ever revisited).
> Drift (unresolved tasks/notes) MUST be re-homed to an open plan before
> archiving. See `PLAN-CONVENTIONS.md` — it is the normative doc.

---

## WS-B/WS-C/WS-D remainder — TURN DIVISION (TIC 2026-12-09, post-US-Docker-contract closure)

Recon empirico eseguito in questa TIC (read-only, zero implementazione):

| finding | evidence | consequence |
|---|---|---|
| FE = SvelteKit `adapter-auto`, `static/` committed e copiato verbatim nel build | `primebrick-fe-v3/svelte.config.js:1-33`, `ls static/` → favicon/icons.svg/vendor/sw-regex-ai.js | wiring FE = generazione dentro `static/licensing/` — quella directory committed È la forma FE di "repo root" per un artifact browser (D2 soddisfatto: committed, travels with code, served) |
| FE prebuild chain esistente: `i18n-fallback && version-sync && check:types && lint && check:standards && check:stringify && extract-docs` | `primebrick-fe-v3/package.json` scripts | `generate:licenses` si inserisce in coda alla catena, stesso pattern US |
| importer FE verificato nel lockfile canonico | `primebrick-workspace/pnpm-lock.yaml:154` → `../primebrick-fe-v3:` | command shape: `--browser true --importer ../primebrick-fe-v3` (forma già provata in Turn 3: 434 pkgs) |
| docs = zudoku build → dist/ statico, `public/` copied, deploy wrangler | `primebrick-v3-docs/package.json` scripts, `dist/400.html` esiste | wiring docs = generazione in `public/licensing/` pre-build |
| website = astro build → dist/client+server, `public/` copied, deploy wrangler | `primebrick-v3-website/package.json` scripts, `dist/client` esiste | wiring website = generazione in `public/licensing/` pre-build |
| npm auto-include LICENSE anche con `files:["dist/"]` — il meccanismo always-include è provato | `npm pack --dry-run` in sdk mostra LICENSE+README nel tarball senza files entry | task 10 = generare `NOTICE` committed a repo root nei 5 lib; npm-packlist include NOTICE* per la stessa regola — verifica empirica con pack dry-run nella prova del turno |
| nessun prepack/prepublish hook esistente nei 5 lib | package.json inspection | nessun hook necessario se NOTICE è committed (D2) — il tarball lo raccoglie automaticamente |
| FE: nessun Dockerfile — il browser artifact è il build vite, servito via dev/preview/CDN statico | `ls primebrick-fe-v3/Dockerfile` absent | prova del 9 FE = GET reale dell'asset sullo stack dev/preview, non docker |

### Turni residui — ordine governato

| turn | scope | task rows | blocker/dipendenze |
|---|---|---|---|
| **Turn 5** | WS-B/FE wiring: `generate:licenses` in FE prebuild + emissione in `static/licensing/` + spec wiring persistente + prova del 9 GET browser reale | 8 (+12 partial FE) | nessuno — branch FE = `feature/nav-virtual-groups-red-specs` legale, dirty solo i18n fallback foreign (escluso) |
| **Turn 6** | WS-B/docs+website wiring + LICENSE MIT first-party (D5) | 9, 15 (+12 partial) | **BLOCKER gitflow**: docs è su `chore/gitflow-cadence-docs` (audit ILLEGAL), website su `feature/investors-rewrite-sources` (altro workstream) — serve normalizzazione branch o decisione utente esplicita prima del turno |
| **Turn 7** | npm NOTICE ×5 libs (sdk/dal/ui/core/decimal) — generazione committed + verifica inclusione tarball | 10 | nessuno strutturale |
| **Turn 8** | CI staleness second-net (check-standards/CI gate su artifact stantii + UNKNOWN policy già nel motore) | 11 | nessuno |
| **Turn 9** | WS-C shell UX: Licenses accordion in VersionsPanel + stacked-sheet license text + i18n keys (design Part G già approvato) | 13, 14 | dipende da Turn 5 (il manifest deve essere servito) |
| **Turn 10** | WS-D OpenChain program doc + self-certification questionnaire | 17 | nessuno — documentazione di programma |

Ogni turno esegue il wrapper completo: doc receipts → spec RED end-user → implementazione → spec GREEN in sessione → prova del 9 reale → ledger + commit + push. La divisione è meccanica dal piano: il prossimo turno eseguibile senza blocker è **Turn 5 (FE wiring)**.

Ledger hygiene nota (non bloccante): le righe 2/3/5 della task table mostrano "partial" stale — il lavoro engine è chiuso dai turni WS-A; la correzione delle righe avviene nel prossimo commit workspace di turno.

### Turn 5 doc receipts (FE wiring, 2026-12-09)
| doc:line | what it says | how it applies |
|---|---|---|
| primebrick-fe-v3/docs/ai/workflow.md:127-206 | tests are deliverables; anomalies STOP; ledger mandatory | persistent wiring spec RED-first, ledger this turn |
| primebrick-fe-v3/docs/ai/commit-verification.md:6-33 | commit after runtime verification of changed path | FE commit after spec GREEN + real browser-served GET |
| primebrick-fe-v3/docs/ai/enforcement-over-verification.md:1-27 | enforce at construction time | generate:licenses in prebuild chain — artifacts cannot drift from build |
| licensing plan Part D row FE | static asset served to browsers + committed | `static/licensing/` is the canonical committed+served location |

### WS-B Turn 5 execution ledger (2026-12-09 — FE wiring CLOSED)

| step | result | evidence |
|---|---|---|
| doc receipts | ✅ turn-5 receipts appended to plan before any edit | plan section above |
| layout discovery | ✅ FE has NO node_modules/@primebrick/sdk symlink — sibling-path invocation `bun ../primebrick-v3-sdk/tools/licensing/cli.ts` matches established FE pattern (`check:standards` uses same shape) | package.json inspection |
| persistent RED | ✅ `primebrick-fe-v3/scripts/licensing-wiring.test.mjs` — 2/2 fail with correct missing-wiring/missing-artifact signature | first node --test run |
| implementation | ✅ generate:licenses script + prebuild chain extension; artifacts generated into `static/licensing/` — 13 files, fe-browser closure (EPL-2.0, OFL-1.1 texts present; zero sharp/@img natives per browser closure) | generator output |
| spec GREEN | ✅ 2/2 in session — wiring + end-user coherence (every referenced license text emitted, browser-critical families present) | final node --test run |
| prova del 9 | ✅ REAL browser-served GET on running dev stack (port 5173, pre-existing server reused never killed): `/licensing/THIRD-PARTY-NOTICES.md` 200 21.5kB, manifest 200 191kB, SPDX 200 147kB, OFL-1.1.txt 200, EPL-2.0.txt 200; heading `fe-browser` verified in served bytes | curl output this session |
| governed commit | ✅ fe `f5a96a2e` pushed — foreign i18n fallback dirty file excluded via path-scoped staging | git push output |

**Turn 5 boundary:** FE wiring done. NOT done: docs/website wiring + LICENSE files (Turn 6 — branch blocker), npm NOTICE (Turn 7), CI staleness (Turn 8), WS-C shell UX (Turn 9 — manifest now served, unblocked), WS-D OpenChain (Turn 10).

### Turn 7 doc receipts (npm NOTICE, reconciled 2026-12-10)
| doc:line | what it says | how it applies |
|---|---|---|
| primebrick-v3-sdk/docs/ai/workflow.md:102-125 | TIC is empirical; no discovery may be deferred to TOC | before implementation the optional/required census and the real npm-pack behavior were measured; the earlier always-include assumption is superseded by evidence |
| primebrick-v3-sdk/docs/ai/workflow.md:142-152 | gitflow audit is mandatory; unexpected branch state is a STOP | audits were run for sdk/dal/ui/core/decimal before touching them; decimal-on-develop is normalized before any commit |
| primebrick-v3-sdk/docs/ai/workflow.md:154-168 | the plan is the ledger of record; deviation is a STOP | this reconciliation rewrites the Turn-7 scope before implementation instead of silently following the stale handoff |
| primebrick-v3-sdk/docs/ai/workflow.md:170-206 | definitive persistent specs only; empirical or nothing; anomalies STOP; ledger before close | the npm spec is extended first and executed RED; every claim in this section carries command evidence |
| primebrick-v3-sdk/docs/ai/commit-verification.md:8-33 | modification turns commit; typecheck plus runtime proof; plan before commit | sdk engine turn ends only after specs+typecheck+real pack inspection and path-scoped pushed commits |
| primebrick-v3-sdk/docs/ai/enforcement-over-verification.md:1-27 | enforcement at construction/build time, tests second net | artifact generation sits in `prebuild`; tarball inclusion is enforced by static `files` entries, with pack dry-run as regression proof |
| primebrick-v3-sdk/docs/gitflow.md:5-10,33-45,72-90 | commit⇒push; one open work branch; never work directly on develop; ask before a second branch | decimal has no open work branch → dedicated `feature/licensing-notices`; ui already has one → licensing commit stays path-scoped there |
| primebrick-v3-sdk/docs/gitflow.md:109-120,166-168 | release version bump precedes merge; commit/push cadence | user instruction recorded 2026-12-10: IF a real release becomes necessary, ask permission first, then use git flow with a patch bump; no release is planned by this turn |
| primebrick-decimal/AGENTS.md:36-38 | decimal is a zero-dependency leaf and must not gain runtime deps | `packages.length === 0` is the truthful npm-decimal closure; the spec must encode a zero-dependency notice rather than demand packages |
| licensing plan Part A.3 lines 226-243 | npm tarballs declare but do not physically convey dependency code; notices are informational best practice | shipping the full artifact set is compliance-safe, self-contained, and keeps one engine shape |
| licensing plan Part C.2/C.3 lines 447-472 | platform filtering is per artifact; rendered artifact set is notices + licenses + manifest (+ SPDX per D7) | npm tarballs carry the complete rendered set so every reference inside NOTICE resolves inside the tarball |

---

## Turn 7 — RECONCILED STATE + EXECUTION RECIPE (2026-12-10; supersedes the 2026-12-09 partial handoff where they conflict)

**Decisione utente ratificata e raffinata: OPZIONE 2 = optional-only.** Per artifact npm platform-neutral (no `--os`, no `--cpu`, no `--browser`) i pacchetti raggiungibili solo via optional edges E con metadata `os`/`cpu` sono esclusi come classe; i required platform-constrained restano nella closure. Le notices devono dichiarare la regola: i binari/pacchetti opzionali platform-specific sono selezionati per-piattaforma all'installazione dal consumatore e ciascuno è auto-licenziato dal proprio pacchetto npm.

### Evidenze TIC empiriche (2026-12-10 — command-proven)

| evidence | consequence |
|---|---|
| `node --test scripts/licensing-npm-notice.test.mjs` in sdk → 2/5: dal+core pass; sdk fails `licenses/MIT/X11.txt referenced but not emitted`; ui fails missing artifacts; decimal fails `manifest.packages.length > 0` | handoff “2/5” confirmed, but ui has NO artifacts at all and decimal can never pass the current unconditional positive-count assertion |
| optional/required census over the real workspace lockfile → sdk `systeminformation@5.33.13` and ui `onnxruntime-node@1.30.0` are REQUIRED platform-constrained packages, both MIT | filtering every os/cpu package would make notices false; required-closure semantics are mandatory |
| same census, after excluding optional-only os/cpu as a class → license violations zero in all 5 closures | Opzione 2 is sufficient; no whack-a-mole overlay list for esbuild/img variants |
| real sdk `npm pack --dry-run --ignore-scripts --json` → NOTICE/THIRD-PARTY-NOTICES/manifest/SPDX/licenses all absent; LICENSE+README present | the earlier “npm auto-include NOTICE like LICENSE” assumption is FALSE on npm 11.11.0 with `files` present |
| temp minimal probe (created+removed under `primebrick/temp`) → `files:["dist/"]` excludes NOTICE/licenses; `files:["dist/","NOTICE","licenses/"]` includes both | correct enforcement is explicit static `files` entries; no prepack magic required |
| artifact byte census → full artifact set cost is small (sdk ~293KB unpacked; dal ~29KB; core ~4.6KB; decimal ~1.7KB) | full artifact set in tarballs is the correct end-user shape: self-contained, no dangling license references, one engine shape |
| gitflow audits → sdk/dal/core on `feature/nav-virtual-groups-red-specs`; ui on `feature/tables-dictionary-icon`; decimal on `develop` dirty | decimal must be moved to a legal feature branch before commit; ui stays on its single existing branch path-scoped |

### Final scope approved by user direction (“voglio il modo perfetto”)

1. **Engine npm filtering**: optional-only + os/cpu excluded as a class; required platform-constrained included; requiredness is precomputed from a required-only closure so traversal order cannot misclassify a package reached by both optional and required paths.
2. **Notices disclosure**: platform-neutral npm notices include an explicit section describing the excluded optional platform-specific class and why it is not listed in a platform-neutral artifact.
3. **License filename coherence**: one shared license-id→filename normalization is used by both notices and emitter; `MIT/X11` becomes one coherent emitted+referenced filename.
4. **Zero-dep truth**: npm-decimal renders an explicit “no third-party runtime dependencies” notice; `packages.length === 0` is valid when the closure is empty.
5. **Tarball end-user shape**: all five libs carry the complete licensing artifact set in the npm tarball via explicit `files` entries: `NOTICE`, `THIRD-PARTY-NOTICES.md`, `licensing-manifest.json`, `licensing-sbom.spdx.json`, `licenses/`.
6. **Branches**: decimal uses new `feature/licensing-notices` (no open work branch exists there); ui licensing work remains path-scoped on the already-open `feature/tables-dictionary-icon`.
7. **Release constraint recorded**: a real release is NOT in scope; if one becomes necessary, ask the user first, then use git flow with patch version bump.

### Resume recipe — Turno 7a (engine+specs in sdk) poi 7b (packaging/rigenerazione/chiusura)

**7a — definitive RED first, then engine sdk:**
1. Extend `tools/__tests__/licensing-adapters.test.ts` before implementation: (a) platform-neutral closure excludes optional-only os/cpu packages and their private subtrees; (b) required os/cpu packages stay; (c) a package reachable through optional and required paths is treated as required regardless of traversal order; (d) docker linux-x64 no-regression pin still includes linux/x64 optional binaries; (e) platform-neutral notices carry the declared exclusion section; (f) slash-license references equal emitted normalized filenames.
2. Extend `scripts/licensing-npm-notice.test.mjs` before implementation: packaging `files` entries, zero-dep semantics, complete artifact set coherence, and real `npm pack --dry-run --ignore-scripts` end-user tarball assertions.
3. Execute RED and record exact failures.
4. Implement `lockfile.ts`/`engine.ts`/`cli.ts`: required-closure pre-pass, optional-only platform filtering, exclusion metadata passed to notices, shared license-id filename normalization, zero-dep notices.
5. GREEN suite completa + `tsc --noEmit`; fix within max 2 retries or STOP.
6. Commit sdk path-scoped (exclude foreign docs/dev-guide extracted files) + push.

**7b — packaging, rigenerazione e chiusura:**
1. Create/checkout decimal `feature/licensing-notices` carrying the existing dirty licensing state; do not commit anything on develop.
2. Extend `files` in the 5 package.json artifacts exactly as scoped; regenerate via existing `pnpm generate:licenses` wiring in each repo.
3. `node --test scripts/licensing-npm-notice.test.mjs` in sdk → 5/5 GREEN in-session.
4. Prova del 9 end-user: real `npm pack --dry-run --ignore-scripts --json` per lib; assert NOTICE + notices + manifest + SPDX + licenses are present in the tarball listing as the npm consumer receives them.
5. Commit per-repo path-scoped + push ×5 (sdk first after 7a), then ledger+commit+push workspace.
6. Attenzione dirty foreign: sdk `docs/dev-guide/_extracted` + `api-reference` are foreign, never stage; workspace `lucide`/`pnpm-workspace` dirty files are foreign, never stage.

### Turn 7 execution ledger (2026-12-10 — CLOSED)

| step | result | evidence |
|---|---|---|
| plan reconciliation | ✅ committed+pushed before implementation | workspace `6902cea` |
| engine RED | ✅ honest RED, 4/20 targeted failures | vitest adapters: optional-only filter absent; optional-first misclassified required; no platform disclosure/slash coherence; no zero-dep truth |
| npm end-user RED | ✅ honest RED, 10/10 failures | node:test: 5× missing static `files` entries + 5× real tarball missing NOTICE |
| sdk engine implementation | ✅ required-closure pre-pass, optional-only os/cpu filtering, platformExcluded manifest+notices, shared license filename normalization, zero-dep rendering | `tools/licensing/{lockfile,engine,cli}.ts` |
| sdk spec GREEN | ✅ 33/33 licensing tests | `pnpm vitest run tools/__tests__/licensing-engine.test.ts tools/__tests__/licensing-adapters.test.ts` |
| sdk typecheck | ✅ clean | `pnpm exec tsc --noEmit` |
| decimal branch normalization | ✅ moved dirty licensing state off develop | new branch `feature/licensing-notices` |
| packaging enforcement | ✅ static files entries in all 5 package.json | `NOTICE`, notices, manifest, SPDX, `licenses/` |
| regeneration | ✅ all 5 generated without gate violations | sdk 12 files/284 packages; dal 6/19; ui 9/235 + 78 platformExcluded; core 4/2; decimal 3/0 |
| persistent npm spec GREEN | ✅ 10/10 in-session | `node --test scripts/licensing-npm-notice.test.mjs` |
| prova del 9 | ✅ REAL tarballs created+inspected in temp, then cleanup verified | `npm pack --ignore-scripts --pack-destination <temp>` ×5; tar listing+extracted NOTICE: requiredFiles 4/4 in all, licenseTexts sdk 9/ui 6/dal 3/core 1/decimal 0 |
| typechecks other libs | ✅ clean | dal/core `tsc --noEmit`; decimal `pnpm typecheck`; ui `svelte-check` 0 errors/0 warnings |
| per-repo commits+pushes | ✅ complete | sdk `1aae9b5`; dal `5a7af62`; ui `6b9d9f0`; core `a3f13ba`; decimal `1e49c35` — all pushed; decimal branch `feature/licensing-notices` created because develop dirty was illegal commit surface |
| final gitflow audit | ✅ clean structure in all touched repos | sdk only foreign dirty `docs/dev-guide/_extracted/api.json` + `docs/dev-guide/api-reference.mdx`; workspace only foreign dirty `pnpm-workspace.yaml`; never staged |

**Turn 7 boundary — CLOSED:** npm NOTICE/artifact-set task is complete for sdk/dal/ui/core/decimal. No release was created or needed. Registry-cache fallback remains honestly unimplemented (task 3 partial); overlay schema validation remains open (task 2 partial). Next governed residuals unchanged below.

### Turn division invariata
Turn 6 (docs/website — blocker branch), Turn 8 (CI staleness), Turn 9 (WS-C shell UX — sbloccato da Turn 5), Turn 10 (WS-D OpenChain).

---

# PART J — BRICK COMMERCIAL LICENSING: product need (TIC 2026-12-10 — user mandate verbatim, NEVER descope)

## User requirement — verbatim distillato (ratificato, mai riaprire senza nuova evidenza)

**Theme: consentire la COMMERCIALIZZAZIONE DEI BRICK, con noi garantori delle logiche di compliance, dando strumenti giusti e facili.**

1. **Noi (PrimeBrick) MIT sempre** — la governance MIT distribution fatta fin qui resta il fondamento, senza distinzioni.
2. **Un brick third-party owned può licenziarsi COMMERCIALE** — motivi validi, scelta del brick author, non nostra.
3. **Il license file nel brick CI DEVE ESSERE** — pena la build. Ma in fase di installazione (registrazione servizi) la conformità si dichiara **rispetto al brick stesso, non a PrimeBrick-prodotto**. Senza license file manca l'auto-dichiarazione stessa → NON è blocker: brick owned possono restare on-premise tutta la vita, logica interna non condivisibile — "fatti loro se non vogliono la compliance".
4. **License file malformed** → trattato come assente ma con errore MALFORMED/INVALID specifico.
5. **License corretta e MIT** → vale tutto ciò che già esiste, senza distinzione.
6. **License corretta NON-MIT/commerciale** → conformità ADATTIVA: serve una matrice di regole che indicano cosa ogni licenza di dipendenza abilita/chiude rispetto alla licenza self-declared del brick, partendo dal MIT come baseline più open. Una licenza commerciale non ha problemi con lib MIT; alcune licenze non consentono proprio, altre vogliono attribution/garanzie — esattamente il lavoro già fatto engine + FE (version sheet → single licenses sheet).
7. **Lib third-party con sua licenza necessaria al brick** → se il check non trova la license o trova incompatibilità: FAIL e il dev deve rispondere. NON cambia niente nel meccanismo — cambia solo *quanto e quando* una licenza è valida. Il dev può fornire il path al file license o al materiale "pubblicabile" (solo txt raw/md/simili — NO binary) → la compliance passa perché l'auto-dichiarazione del dev è **asserzione e sua responsabilità**.
8. **La catena first-party (core/sdk/dal/…) è consolidata da noi** — nel check di un brick NON si riconsidera mai: il brick dev non può e non deve rispondere per eccezioni/fail delle deps interne (es. hugging face).

## DOC RECEIPTS — TIC 2026-12-10 (doc:line, prima di ogni azione)

| doc:line | cosa dice | come si applica |
|---|---|---|
| `primebrick-v3-sdk/docs/ai/workflow.md:127-151` | TIC verification mandatory — ogni domanda checkabile chiusa in TIC con evidenza; TOC è trascrizione, mai analisi; ogni TOC finisce con E2E definitivo | versione workflow AGGIORNATA 2026-12-10 — questo TIC la segue letteralmente |
| `primebrick-v3-sdk/tools/licensing/engine.ts:21-27` | LicenseFamily = permissive/weak-copyleft/lgpl/font/strong-copyleft/unknown | tassonomia già esistente — la base della matrice di compatibilità adattiva |
| `primebrick-v3-sdk/tools/licensing/engine.ts:170-176` | policy HARDCODED: strong-copyleft "forbidden in PrimeBrick distribution" | questo è il punto esatto che diventa adattivo: il gate oggi assume MIT-distribution per tutti — va parametrizzato sulla self-declared license del brick |
| `primebrick-v3-sdk/tools/licensing/engine.ts:111-114` | obligationsFor: weak-copyleft→source-direction, lgpl→+relinking-notice | le "garanzie di riconoscimento o altro" citate dall'utente esistono già come obligations per-family |
| `primebrick-v3-sdk/src/microservice/create-microservice.ts:415` | boot chain: NATS connect → service register → HTTP server | service.register È il punto di installazione/registrazione dove lo stato di conformità self-declared si dichiara |
| `primebrick-v3-sdk/src/nats/nats-routes.ts:100,129` | service.register = first-time client enrollment, service-to-service lane | il canale esiste ed è governato — hook naturale per la compliance declaration |
| grep "brick" su sdk docs dev-guide | ZERO hit come concetto di packaging | FINDING: non esiste oggi un formato manifest/packaging "brick" — brick = microservizio/modulo third-party costruito sull'sdk |

## TIC evidence — findings empirici (zero assunzioni)

- **F-J1 — non esiste brick manifest**: nessun formato dichiarativo brick oggi; il license self-declaration anchor va progettato (candidati: LICENSE file root parsing, package.json license field, campo nel payload service.register). DECISIONE APERTA.
- **F-J2 — la policy gate è MIT-hardcoded**: `engine.ts:172` vieta strong-copyleft "in PrimeBrick distribution" — corretto per NOI, ma il brick commerciale ribalta il piano: per un brick proprietary strong-copyleft resta incompatibile (GPL contamina), mentre le permissive restano libere. La matrice è per-coppia (brick-license × dep-license), non per-licenza singola.
- **F-J3 — first-party consolidation è già meccanicamente isolabile**: le closure sono per-artifact e i pacchetti `@primebrick/*` sono identificabili dal namespace — la regola "mai riconsiderare la catena first-party" si implementa come boundary deterministico del grafo: le dipendenze raggiunte SOLO attraverso `@primebrick/*` sono responsabilità nostra consolidata, le dipendenze DIRETTE del brick no. Verifica ulteriore necessaria in TOC-design: edge case di una dep condivisa (raggiunta sia via brick diretto sia via first-party) — vince la responsabilità brick se il brick la dichiara direttamente.
- **F-J4 — dev-assertion lane non esiste**: oggi non c'è alcun meccanismo per cui il brick dev possa fornire path a license file/materiale pubblicabile per una dep di terze parti. L'overlay è il precedente concettuale (asserzione governata) ma è nostro, interno — serve una lane brick-local equivalente con formato text-only enforcement (txt/md/simili, no binary).
- **F-J5 — FE surface già esistente come precedente UX**: version sheet → licenses sheet (Turn 9 in corso nel piano) mostra come le notices arrivano all'utente — la compliance brick dovrà dichiarare il suo stato in modo visibile equivalente (se ratificato).
- **F-J6 — licenze commerciali non sono SPDX-standard**: la self-declaration di un brick commerciale non sarà un license id SPDX — serve vocabolario esteso (es. `LicenseRef-Commercial-*` stile SPDX custom oppure dichiarazione esplicita nel manifest brick). DECISIONE APERTA.

## Decisioni aperte per l'utente (MAI indovinare — bloccano il TOC design)

- **D-B1 — anchor della self-declaration**: dove vive la licenza del brick? (a) LICENSE file root + parsing id, (b) package.json license field, (c) campo esplicito in un futuro brick manifest/service.register payload, (d) combinazione con precedence. Raccomandazione: (a)+(b) con (c) come override esplicito — il LICENSE file è già pena-la-build, il payload lo rende machine-visible a registrazione.
- **D-B2 — stato di conformità a registrazione**: cosa dichiara esattamente service.register? (self-license id, compliance state computed, per-dep violations count, publishable-assertions count?) E cosa vede l'operatore in FE per un brick non-compliant-but-allowed (on-premise interno)?
- **D-B3 — la matrice di compatibilità**: chi la governa? Proposta: tabella curated interna per-coppia (brick-family × dep-family → allowed/conditional-obligations/forbidden), versionata nel repo, overlay-style — stessa dottrina "precisa e deterministica, eccezioni censite a mano".
- **D-B4 — sequencing con Turn A**: Turn A (validation+registry) è prerequisito fondamentale (precisione deterministica) — procede prima. Brick licensing diventa la prossima slice del piano dopo Turn A/Turn 8/10 o campagna parallela? Raccomandazione: Turn A → poi design slice brick-licensing B0 (brick probe su un caso pilota interno, es. un servizio us-v3 trattato come se fosse brick esterno).

## Scope statement

Questo PART J è TIC-complete come raccolta requisiti+evidenze. NON è ancora un piano eseguibile: le decisioni D-B1..D-B4 generano il design B0 che a sua volta genera spec RED. Nessuna riga di codice è stata scritta per questo need in questa sessione.

---

## PART J — TIC round 2 CLOSE + design B0 (2026-12-10 — decisioni utente ratificate, PROCEED in TIC)

### User ratifications 2026-12-10

- **B1**: utente chiede conferma standard → verificato, vedi sotto. **B2**: proposta delegata a me. **B3**: sì matrice curated interna. **B4**: "siamo in fase tic ancora, fai tutti i turni che credi" — questo TIC-close copre tutto il design; TOC inizia solo dopo ratifica del design.

### B1 verdict — EMPIRICAL, web receipts

| fonte | cosa dice |
|---|---|
| REUSE spec 3.2/3.0 (reuse.software/spec-3.2, /spec-3.0) | standard formalizzato FSFE/Linux Foundation: license texts in `LICENSES/<SPDX-id>.txt` nella ROOT del progetto; `LICENSE`/`COPYING` root riconosciuti come covered-file exceptions |
| REUSE tutorial | SPDX License List come vocabolario machine-readable; expressions SPDX per combinazioni |
| OpenChain ISO/IEC 5230 analysis | compliance artifacts = copies of licenses, attribution notices, SPDX documents — accompany supplied software |
| SPDX spec (via REUSE) | licenze non-standard/commerciali: `LicenseRef-<id>` è l'escape valve SANZIONATO dallo standard |

**VERDETTO: l'utente ha ragione.** Lo standard è license file in root: `LICENSE` (convenzione universale npm/GitHub) + `LICENSES/` dir per i testi delle dep (REUSE). La self-declaration machine-readable è l'SPDX expression; commerciale = `LicenseRef-Commercial-*`. **B1 DESIGN RATIFICATO: anchor = LICENSE file root (parsed) + package.json license field cross-check; mismatch/malformed = INVALID specifico. NESSUN brick manifest nuovo inventato — lo standard esiste già, lo adottiamo.**

### B2 — proposta design (delegata a me, da ratificare)

**Interpretazione vincolante del requisito utente** (risolve la tensione "pena la build" vs "non è blocker"): la compliance **governa la distribuzione/commercializzazione, non l'esistenza**. Un brick senza licenza gira on-premise (uso interno, fatti loro) ma è `undeclared` — mai commercializzabile né distribuibile nel ecosystem.

**Pipeline end-to-end:**

1. **Build/pack time del brick** (tooling sdk): LICENSE file assente → artifact compliance con stato `undeclared` (non fail — il brick esiste); LICENSE malformed/invalid → stato `invalid-declaration` con errore specifico MALFORMED/INVALID; LICENSE valido → parsing SPDX id/expression, cross-check con package.json license field (mismatch = INVALID).
2. **Scan engine parametrico**: la closure del brick scansionata con policy determinata dalla coppia (self-license × dep-license) via matrice B3. Boundary first-party: il sottografo `@primebrick/*` è consolidato, mai riconsiderato; dep raggiunta ANCHE direttamente dal brick → responsabilità brick (edge case pinnato).
3. **Assertion lane dev**: file brick-local (es. `licensing-assertions.json` + testi in `licenses/` brick-local) — il dev dichiara path al testo licenza pubblicabile per una dep; enforcement text-only (txt/md, no binary — check a construction); ogni assertion porta disclaimer embedded "dev assertion, dev responsibility".
4. **Registrazione (service.register payload extension)**: campo `licensing`: `{ self_license, state, deps_total, deps_violations, deps_asserted, obligations_count }`. Stati: `compliant` / `compliant-with-obligations` / `violations` / `undeclared` / `invalid-declaration`. Computed at boot dal brick stesso, dichiarato al BE. **Mai blocking la registrazione** — è dichiarazione di stato, non gate.
5. **BE ingestion**: persiste lo stato licensing per servizio (entity esistente client_registry/services — census struttura in TOC J4).
6. **FE surface**: versions panel / service registry — badge licensing per brick + detail sheet che riusa la macchina Turn 9 (licenses accordion). Un brick `undeclared`/`invalid`/`violations` è VISIBILE all'operatore — la trasparenza è l'incentivo, non il blocco.

### B3 — matrice di compatibilità curated (ratificata, contenuto iniziale proposto)

Tabella versionata nel sdk (`tools/licensing/compatibility-matrix.ts`), stessa dottrina overlay: precisa, deterministica, eccezioni censite a mano.

| dep family ↓ / brick self-license → | MIT (e permissive OSS) | commercial/proprietary (`LicenseRef-*`) |
|---|---|---|
| permissive (MIT/BSD/Apache/ISC…) | allowed | allowed |
| font (OFL etc.) | allowed+obligations | conditional-obligations |
| weak-copyleft (MPL/EPL) | allowed+obligations (source-direction) | conditional — file-level copyleft obligations, NOTICE+source-direction |
| lgpl | allowed+obligations (relinking) | conditional — relinking-notice mandatory |
| strong-copyleft (GPL/AGPL/SSPL) | **forbidden** | **forbidden** — contamina il proprietary |
| unknown/unresolved | **fail-closed** | **fail-closed** |

Ogni cella conditional porta le obligations esatte (già esistenti in `obligationsFor`). Estensione matrice = modifica curated versionata, mai inference.

### Turn sequence proposta (TOC slices — ognuna col wrapper completo)

- **J1** — engine: policy parametrica per self-license + matrice B3 + spec RED matrice (sostituisce/estende il gate MIT-hardcoded; retrocompat: default MIT = comportamento attuale invariato, pinnato in spec)
- **J2** — closure boundary first-party `@primebrick/*` + edge-case dep condivisa + assertion lane text-only enforcement
- **J3** — LICENSE root parsing + SPDX expression validation + cross-check package.json + stati malformed/undeclared
- **J4** — service.register payload extension + BE ingestion/persistenza
- **J5** — FE surface (badge + detail sheet, riuso Turn 9)
- **J6** — pilota end-to-end: un servizio us-v3 scansionato COME SE fosse brick esterno commerciale — prova del 9 reale

**Sequencing rispetto al piano esistente**: Turn A (validation+registry cache) resta prerequisito e può procedere subito in parallelo logico — la precisione deterministica è fondamento di J1. Proposta operativa: **Turn A → J1 → J2 → J3 → pilota minimo J6-early, poi J4/J5/J6 completi**. Turn 8/10 del vecchio piano restano validi indipendenti.

### TIC-close statement

Tutte le domande checkabili sono chiuse con evidenza in PART J round 1+2. Le uniche cose aperte sono ratifiche utente sul design B0 proposto (B2 interpretation + pipeline, matrice content, turn sequence). Zero righe implementative scritte. TOC = trascrizione di questo design dopo ratifica.

---

## TURN A — validation + registry cache execution (2026-12-10 — PROCEED ratificato, wrapper completo)

### DOC RECEIPTS Turn A (doc:line prima di agire)

| doc:line | cosa dice | applicazione |
|---|---|---|
| `primebrick-v3-sdk/docs/ai/workflow.md:127-151` | TIC verification mandatory, TOC transcription-only, E2E finale | wrapper seguito alla lettera |
| `primebrick-v3-sdk/docs/ai/commit-verification.md` (canonical) | typecheck + runtime proof prima di commit, piano aggiornato prima | ledger+commit chiusura |
| `tools/licensing/engine.ts:111-202` | obligationsFor, overlay precedence, gate fail-closed, warnings overlayExtra-only | estensione su struttura esistente — mai riscrivere |
| `tools/licensing/overlay.ts:1-178` | OverlayEntry shape: match/license/provisional/notes/nested/sourceDirections/reason | schema da validare = questo tipo + regole semantiche |
| utente 2026-12-10 ratifica | governance precisa+deterministica, eccezioni censite a mano nell'overlay che vincono sull'inferenza, evidence-first, alternative npm caso-per-caso | validazione fail-closed, failure evidence-shaped, registry=inferenza deterministica con resolution visible, overlay vince sempre |

### Turn A spec design (RED prima di implementazione — API pinned dalla spec)

**Validation — nuovo modulo `tools/licensing/validation.ts`:**
- `validateOverlayEntries(entries)` → violations[] deterministiche; generation REFUSES overlay invalido (fail-closed a construction, integrato in resolveLicenses)
- casi RED: (1) typo license id `'mit '`/`'MIT '`/unknown-id non in vocabulary → violation con l'id e l'entry; (2) election incoerente — entry per pacchetto dual-license che elegge licenza non tra i rami → violation; (3) license id valido SPDX/approved esteso (incl. forme nonstandard già censite nell'overlay sharp tipo `'libpng License'` solo in nested) → passa; (4) top-level entry license DEVE essere id atomico noto — nested restano verbatim free-form by design
- vocabulary license-id: SPDX set noto al classifier + estensioni censite — la lista nasce dal classifier stesso, niente duplicazione

**Registry cache — engine tier nuovo:**
- resolution order pinned: package.json declared → LICENSE file extraction → **registry exact-version lookup** → overlay curation (overlay comunque vince sempre a prescindere — precedence check prima di tutto, come oggi)
- `registryFetcher` injectable port `(name, version) => Promise<{license?: string} | null>` — unit spec deterministica con fake fetcher; live probe nella prova del 9
- manifest field nuovo `resolution?: 'declared'|'license-file'|'registry'|'overlay'` per ogni package — visibility della provenienza in review
- network failure/fetcher null → fail-closed con errore evidence-shaped: package key, declared raw, cosa manca, cosa fare (add overlay entry) — il messaggio È il pacchetto-evidenza per la decisione utente
- zero-dep mantenuto: fetch nativo Node 18+, nessuna nuova dependency

**Prova del 9 end-user**: (1) rimozione temporanea entry emnapi dall'overlay in probe-branch in-memory → generazione sdk reale passa con `resolution:'registry'` nel manifest invece di fallire; (2) overlay volutamente rotto in probe → generazione rifuta con violation chiara; (3) failure evidence-shaped leggibile completa su unknown synth package.

### Execution ledger Turn A
| step | result | evidence |
|---|---|---|
| receipts+design | ✅ questo row, plan committed | workspace commit del checkpoint |
| RED spec written+executed | ✅ honest RED 6 failed/3 passed (vitest run in-session) | `sdk/tools/__tests__/licensing-validation.test.ts` — 9 test: 3 validation-reject + 1 validation-accept + 5 registry; i 6 failure sono ESATTAMENTE i contratti nuovi (validation non rifiuta ancora typo/unknown/incoherent; registryFetcher/resolution non esistono); i 3 pass sono pin di comportamento preesistente (standing overlay valida, fail-closed unknown già presente) |
| implementation | ✅ sdk `d7c2b01` | async `runEngine`, validation fail-closed in `tools/licensing/validation.ts`, registry exact-version tier, resolution provenance, cli composition root con native fetch zero-dep |
| anomaly stop spec async/API | ✅ risolta con decisioni utente 2026-12-10 | `await` harness ratificati; shape `resolved` confermata senza alias `packages`; migration suite preesistente ratificata |
| spec async harness alignment | ✅ sdk `5350911` — decisione utente 1 ratificata, zero implementation code | correzione meccanica `async/await` nella sola validation spec, assertions invariate; vitest RED rieseguito in-sessione = esattamente 6 failed/3 passed; `pnpm exec tsc --noEmit` exit 0 |
| spec result shape alignment | ✅ sdk `aba4ce6` | spec corretta a `r.resolved`, nessun alias; RED rieseguito prima dell'implementazione = esattamente 6 failed/3 passed |
| GREEN in-sessione | ✅ | `licensing-validation` 9/9 + licensing 3 suite 42/42; full `pnpm test` sdk = standards clean + 72/72 file, 847/847 test; `pnpm exec tsc --noEmit` exit 0 |
| prova del 9 end-user | ✅ | comando reale `pnpm generate:licenses` sdk: probe temporaneo emnapi (overlay rimosso + dependency iniettata solo nel lockfile efimero) → artifact scritto e riga `@emnapi/runtime@1.11.3` con `overlay:false`, `resolution:'registry'`, `licenseConcluded:'MIT'`; overlay rotto jszip `MIT ` → exit 1, violation `stray whitespace`, no artifacts written; buffers senza overlay → exit 1, `exact-version registry lookup returned no license` + istruzione overlay; fonti ripristinate e stato reale rigenerato |
| artifact regen + npm spec | ✅ sdk `d7c2b01`, dal `95c8e03`, ui `69316cf`, core `684e207`; decimal nessun delta | 5 librerie rigenerate; `node scripts/licensing-npm-notice.test.mjs` = 10/10 pass dopo cleanup artifact orfano |

### TURN A — ANOMALY STOP 2026-12-10 (pre-implementation, attende decisione utente)

**Evidenza meccanica, zero interpretazione:**
- il piano impone `runEngine` **async vero** e vieta wrapper sync finti (`Resume recipe` punto 2 / RESUME BLOCK implementazione punto 1);
- la spec definitiva `tools/__tests__/licensing-validation.test.ts` invoca però `runEngine` senza `await` alle righe 32, 40, 47, 58, 116: dopo la migrazione async quei test leggerebbero `ok/violations` su una `Promise`, quindi non possono diventare GREEN senza una correzione meccanica della spec (`async`+`await`, assertions invariate);
- la stessa spec legge `r.packages` alle righe 73, 84, 99, mentre `EngineResult` corrente espone `resolved`: il piano non ratifica né alias `packages` né rename/correzione spec;
- la suite preesistente `licensing-engine.test.ts` usa `runEngine` sync in tutti i test: la migrazione async richiede update meccanico della suite con assertions invariate, non esplicitamente ratificato.

**Perché STOP:** implementare scegliendo una delle due superfici (`packages` alias vs spec corretta a `resolved`) oppure modificare la spec definitiva senza ratifica sarebbe design in TOC. Domande aperte → utente decide.

**Decisioni richieste prima del prossimo TOC:**
1. ✅ RATIFICATO utente 2026-12-10 — correzione meccanica della spec RED con `async`/`await` mancanti, assertions invariate; eseguita in sdk `5350911` senza implementation code.
2. ✅ DECISO utente 2026-12-10 — delega esplicita all'agente sulla raccomandazione: spec corretta a `resolved`, nessun alias `packages` aggiunto; `licensing-manifest.json` end-user resta comunque `packages`.
3. ✅ RATIFICATO utente 2026-12-10 — migration meccanica `async`/`await` della suite preesistente `licensing-engine.test.ts`, assertions invariate.

### TURN A — PARTIAL STATE HANDOFF (resume meccanico, sessione fresca)

**Stato committato**: piano (receipts+design+RED evidence) + spec RED `tools/__tests__/licensing-validation.test.ts`. Working tree sdk può avere la spec non committata se il commit sdk non è avvenuto — committarla path-scoped PRIMA di riprendere.

**Resume recipe**:
1. `cd primebrick-v3-sdk && pnpm vitest run tools/__tests__/licensing-validation.test.ts` → deve ridare 6 fail (sanity del RED).
2. Implementazione pinned dalla spec: (a) `runEngine` diventa **async** (spec usa await) — migrare i caller (cli.ts) ad await; compatibilità: nessun wrapper sync finto, async vero; (b) `ResolvedPackage.resolution?: 'declared'|'license-file'|'registry'|'overlay'`; (c) `EngineInput.registryFetcher?: (name,version)=>Promise<{license?:string}|null>`; (d) validazione integrata in runEngine a construction: typo/whitespace id reject, unknown-id reject (vocabulary = ids noti al classifier + forme censite overlay), election-incoerente reject SOLO quando declaredLicense è dual/multi e l'elected non è tra i rami parsati; (e) registry tier PRIMA del fail unknown, MAI per overlay-covered (precedence check prima); fetcher assente → comportamento attuale fail-closed invariato.
3. GREEN → suite completa licensing (engine+adapters+validation) → tsc.
4. Prova del 9 come da spec design sopra (emnapi probe, broken-overlay probe, evidence-shaped output reale).
5. Ledger+commit path-scoped+push. ATTENZIONE dirty foreign sdk: mai staggiare docs/dev-guide/_extracted+api-reference.

---

## ⚡ RESUME BLOCK — Turn A (self-contained, zero-rianalisi — sessione fresca parte da QUI)

**Stato frozen 2026-12-10**: spec RED committata sdk `4a921e7` su `feature/nav-virtual-groups-red-specs`; piano aggiornato/pushato. Implementazione ZERO righe. Baseline RED: `pnpm vitest run tools/__tests__/licensing-validation.test.ts` in `primebrick-v3-sdk` = **6 failed / 3 passed** — se diverso, STOP anomalia.

**File chiave (non rileggere tutto il piano):**
- spec da far green: `primebrick-v3-sdk/tools/__tests__/licensing-validation.test.ts` (9 test, i contratti sono la verità)
- implementare in: `tools/licensing/engine.ts` — `runEngine` ora sync a :118, `EngineInput` :52, `ResolvedPackage` :29, classifier PERMISSIVE/classify :91-98, `licenseFileName` :74
- caller da migrare ad await: `tools/licensing/cli.ts` (usa runEngine sync)
- overlay shape: `tools/licensing/overlay.ts` — OverlayEntry{match,license?,provisional?,notes?,nested?,sourceDirections?,reason}
- suite da non rompere: licensing-engine 13 test + licensing-adapters 20 test (33/33 verdi pre-Turn-A) + `scripts/licensing-npm-notice.test.mjs` 10/10 cross-repo

**Implementazione pinned (trascrizione, mai analisi):**
1. `runEngine` → **async**; cli.ts await; nessun wrapper sync finto
2. `ResolvedPackage.resolution?: 'declared'|'license-file'|'registry'|'overlay'`
3. `EngineInput.registryFetcher?: (name,version)=>Promise<{license?:string}|null>`
4. validation a construction dentro runEngine: (a) id con whitespace/case-sporco reject; (b) id ignoto reject — vocabulary = ids del classifier + forme censite nelle entry nested overlay esistenti; (c) election reject solo se declared dual/multi e elected non è un ramo parsato; (d) nested license strings restano free-form by design
5. registry tier: solo se no declared + no licenseText + no overlay-match; MAI chiamato per overlay-covered (spec spia); fetcher assente/null → fail-closed evidence-shaped `name@version` + menzione overlay — messaggio = pacchetto evidenza per decisione utente
6. overlay precedence invariata (vince sempre, come oggi)

**GREEN target**: 3 suite licensing verdi + tsc --noEmit pulito.
**Prova del 9**: (1) probe emnapi senza overlay → `pnpm generate:licenses` sdk passa con `resolution:'registry'` in licensing-manifest.json; (2) overlay rotto in probe → generazione rifiuta con violation chiara; (3) output errore evidence-shaped leggibile. Poi rigenera i 5 lib e ri-verifica npm spec 10/10.
**Commit**: path-scoped; MAI staggiare `docs/dev-guide/_extracted/api.json`+`api-reference.mdx` (foreign) né workspace `pnpm-workspace.yaml`/altri piani foreign. Trailer Devin standard.
**Dopo Turn A**: PART J sequence — J1 policy parametrica+matrice B3 (design nel piano, ratificato) → J2 boundary first-party+assertion lane → J3 LICENSE parsing → pilota us-v3-as-brick → J4/J5/J6. Decisions D-B* chiuse in PART J round 2.

---

## TURN J1 — policy parametrica + compatibility matrix (2026-12-10 — PROCEED ratificato: "la tabella è sensata, proviamo il POC")

### Ratifiche utente 2026-12-10 pre-TOC

- matrice B3 contenuto: ✅ "la tabella è sensata" — tabella PART J round 2 approvata così com'è
- sequenza POC: ✅ "proviamo il POC" — J1 → catena verso pilota, residual Turn 8/9/10 non bloccanti

### DOC RECEIPTS J1 (doc:line, prima di agire)

| doc:line | cosa dice | come si applica |
|---|---|---|
| `primebrick-v3-sdk/docs/ai/workflow.md:127-150` | TIC verification mandatory; TOC = trascrizione; anomalia → STOP; ogni TOC finisce con E2E definitivo end-user | questo turno segue il wrapper letteralmente |
| `primebrick-v3-sdk/tools/licensing/engine.ts:224-229` | gate MIT-hardcoded: strong-copyleft → violation "forbidden in PrimeBrick distribution" | il punto esatto sostituito/esteso dalla matrice parametrica |
| `primebrick-v3-sdk/tools/licensing/engine.ts:230-232` | unknown family → violation fail-closed | resta fail-closed in entrambe le colonne della matrice, invariato |
| `primebrick-v3-sdk/tools/licensing/engine.ts:111-116` | obligationsFor: weak-copyleft→+source-direction, lgpl→+relinking-notice | obligations per-family già esistenti — la matrice le riusa, mai duplica |
| `primebrick-v3-sdk/tools/licensing/engine.ts:55-62` | EngineInput shape — nessun selfLicense oggi | extension point: `selfLicense?: string` opzionale |
| `primebrick-v3-sdk/tools/licensing/engine.ts:301-305` | notices claim "PrimeBrick is MIT-licensed open source" | in policy mode il claim deve adattarsi alla self-license — un artifact commerciale non può mentire |
| `primebrick-v3-sdk/tools/licensing/cli.ts:80-87` | composizione runEngine nel cli | `--self-license` flag pass-through per la prova del 9 |
| piano PART J:973-986 | matrice B3 ratificata: righe dep-family, colonne brick-self-license, celle allowed/conditional/forbidden/fail-closed | contenuto trascritto 1:1 in `compatibility-matrix.ts` — mai inference |

### TIC evidence — census comportamento attuale (zero assunzioni, verificato in sessione)

- **E-J1-1**: il gate strong-copyleft (`engine.ts:224`) è l'UNICO punto policy-dipendente del motore; weak-copyleft/lgpl/font passano già con obligations — cioè il comportamento attuale È la colonna oss-permissive della matrice. Retrocompat = colonna MIT byte-identica per costruzione.
- **E-J1-2**: `obligationsFor` è family-driven e indipendente dalla policy — la matrice non cambia le obligations, cambia il VERDICT (allowed/conditional/forbidden) e la visibilità.
- **E-J1-3**: cli.ts compone `runEngine` senza self-license — il flag è un pass-through meccanico, zero architettura nuova.
- **E-J1-4**: npm-ui contiene `lightningcss-*` MPL-2.0 (weak-copyleft) — è l'artifact reale perfetto per la prova del 9 commerciale: la colonna commerciale lo rende `conditional` visibile, la colonna MIT lo rende `allowed`, differenza end-user misurabile nel manifest.

### Design decisioni meccaniche (agente-delegated, stessa natura di Turn A shape — non product-level)

- **D-J1-1 surface**: `EngineInput.selfLicense?: string`. ASSENTE = modalità legacy byte-identica (messaggi violation verbatim attuali, zero campi nuovi nel manifest). PRESENTE = policy mode: manifest top-level `selfLicense`, per-package `policyVerdict: 'allowed'|'conditional'`, violation matrix-flavored.
- **D-J1-2 colonna mapping**: self-license `LicenseRef-*` → colonna commercial; classify(selfLicense)='permissive' → colonna oss-permissive; qualunque altra self-license (es. GPL come self) → violation construction fail-closed "no curated matrix column — extend deliberately, never infer".
- **D-J1-3 unknown family**: resta fail-closed in entrambe le colonne, messaggio invariato — non è una cella della matrice, è il gate preesistente.
- **D-J1-4 conditional ≠ blocking**: passa la generazione, verdict visibile nel manifest — la trasparenza è l'incentivo (B2 ratificato), il blocco è solo per forbidden/unknown.

### Spec design J1 (RED prima di implementazione — end-user visible)

File: `primebrick-v3-sdk/tools/__tests__/licensing-compatibility.test.ts`. Contratti:

1. **retrocompat default**: engine SENZA selfLicense, dep GPL → violation verbatim "forbidden in PrimeBrick distribution"; manifest JSON non contiene chiavi `selfLicense` né `policyVerdict`
2. **retrocompat obligations**: senza selfLicense, MPL passa con source-direction, LGPL con relinking-notice — invariato
3. **commercial+permissive**: selfLicense `LicenseRef-Commercial-Acme-1.0` + dep MIT → ok, manifest top-level `selfLicense`, package `policyVerdict:'allowed'`
4. **commercial+weak-copyleft**: MPL-2.0 → PASSA con `policyVerdict:'conditional'` + obligation source-direction
5. **commercial+lgpl**: LGPL-3.0-only → PASSA conditional + relinking-notice
6. **commercial+font**: OFL-1.1 → PASSA conditional
7. **commercial+strong-copyleft**: GPL-3.0-only → violation evidence-shaped che nomina self-license + matrice + forbidden; ok=false
8. **commercial+unknown**: license id ignota → fail-closed violation (unknown invariato)
9. **explicit MIT self-license**: colonna oss-permissive — MPL `policyVerdict:'allowed'` (NON conditional: la conditionalità è della colonna commerciale), GPL forbidden matrix-flavored
10. **self-license fuori matrice**: `GPL-3.0-only` come self → violation construction "no curated compatibility-matrix column", mai inference
11. **notices truthfulness**: policy mode commerciale → notices NON contengono "PrimeBrick is MIT-licensed", contengono la self-license id

**Baseline RED attesa**: test 1-2 passano (comportamento preesistente), test 3-11 falliscono → ~9 failed / 2 passed. Misurata empiricamente, se diversa → STOP anomalia.

### Prova del 9 J1 (end-user, stack reale)

1. **retrocompat byte-identica**: rigenera i 5 artifact set con cli default → `git diff` ZERO su tutti i manifest/notices/sbom (prova più forte possibile: comportamento attuale invariato a livello di byte)
2. **probe commerciale reale**: `bun tools/licensing/cli.ts --self-license LicenseRef-Commercial-Probe-1.0` su npm-ui (closure reale, lightningcss MPL dentro) → manifest letto: lightningcss `policyVerdict:'conditional'` + source-direction, deps MIT `allowed`, top-level selfLicense visibile
3. **probe forbidden**: stessa corsa con un pacchetto GPL iniettato nel lockfile effimero → violation matrix-flavored evidence-shaped, no artifacts written

### Execution ledger J1
| step | result | evidence |
|---|---|---|
| receipts+design+ratifiche | ✅ questo row | sezione scritta pre-azione, matrice ratificata utente verbatim |
| RED spec | ✅ honest RED 9 failed / 4 passed | `tools/__tests__/licensing-compatibility.test.ts` 13 test: i 9 failure ESATTAMENTE i contratti policy-mode nuovi (selfLicense/manifest/verdict/violations/notices); i 4 pass = pin preesistenti (3 retrocompat + 1 fail-closed unknown) |
| implementation | ✅ | `tools/licensing/compatibility-matrix.ts` nuovo (tabella curated B3 trascritta 1:1); engine: `selfLicense?` input, matrixColumnFor (LicenseRef→commercial, permissive→oss-permissive, altro→construction violation), matrixGate in entrambi i resolution path, legacy gate verbatim solo senza selfLicense; manifest top-level selfLicense + per-package policyVerdict; notices truthfulness; cli `--self-license` pass-through |
| GREEN in-sessione | ✅ | spec compatibility 13/13; licensing 4 suite 55/55; `tsc --noEmit` exit 0; check-standards clean |
| prova del 9 | ✅ | (1) retrocompat BYTE-IDENTICA: rigenerati 5 artifact set con motore nuovo → zero diff+zero untracked su notices/manifest/sbom/licenses in tutti e 5 i repo; (2) probe commerciale reale npm-ui `--self-license LicenseRef-Commercial-Probe-1.0` → manifest letto: selfLicense top-level, verdict counts {allowed:234, conditional:1}, lightningcss@1.33.0 MPL → conditional+source-direction, dep MIT → allowed, notices senza claim "PrimeBrick is MIT-licensed" e con la self-license id; (3) probe forbidden overlay effimero lightningcss=GPL-3.0-only → exit 1, violation evidence-shaped con self-license+matrice+reason, ZERO artifacts written, overlay ripristinato clean |
| npm notice spec | ✅ 10/10 | `node scripts/licensing-npm-notice.test.mjs` dopo rigenerazione — artifact invariati, consumer tarball coerenti |

---

## TURN J2a — first-party boundary (2026-12-10 — PROCEED utente su J2; split ledgered)

### Sequencing refinement (meccanico, non scope change)

J2 come pinnato copre due feature separabili: boundary first-party + assertion lane. Esecuzione in due quanta: **J2a boundary** (questo turno) → **J2b assertion lane** (prossimo). Scope totale invariato, zero descope.

### DOC RECEIPTS J2a (doc:line, prima di agire)

| doc:line | cosa dice | come si applica |
|---|---|---|
| `primebrick-v3-sdk/tools/licensing/lockfile.ts:276-282` | il walker SEGUE i `link:` workspace — riseeda la queue dall'importer linkato | i link first-party della monorepo si dissolvono nella closure: corretto (sono nostri), il boundary registry è un caso diverso |
| `primebrick-v3-sdk/tools/licensing/lockfile.ts:236-263` | computeRequiredKeys — pass separata che decide optional vs required per piattaforma | il boundary va applicato ANCHE qui, o la classificazione optional sarebbe incoerente col walk principale |
| `primebrick-v3-sdk/tools/licensing/lockfile.ts:284-285` | resolveAlias prima del matching | il boundary check va post-resolveAlias: il nome reale del pacchetto è quello risolto |
| census empirico 2026-12-10 | ZERO `@primebrick/*` rows nei manifest dei 5 artifact (dal total:19, ui total:235) | il boundary è no-op per gli artifact nostri → retrocompat byte-identica per costruzione |
| piano PART J:925 F-J3 | deps raggiunte SOLO via `@primebrick/*` = consolidate; dep raggiunta anche direttamente dal brick → responsabilità brick | skip-at-first-party-node implementa la semantica ESATTA per costruzione: un pacchetto scompare solo se OGNI path passa per first-party |

### TIC evidence — semantica boundary derivata per costruzione

- **E-J2a-1**: saltare il nodo first-party (no emit, no traversal) implementa esattamente F-J3: una dep condivisa entra comunque dal path non-first-party del brick (BFS multi-path); una dep esclusiva first-party non ha alcun path alternativo → assente. L'edge case pinnato non richiede logica speciale — emerge dal grafo.
- **E-J2a-2**: il brick reale esterno dipende da `@primebrick/sdk` da REGISTRY (version semver, non link:) — solo allora il boundary si attiva. Nella monorepo mai: prova del 9 richiede lockfile effimero con entry registry-style iniettata.
- **E-J2a-3**: byte-identity constraint — `firstPartyConsolidated` nel manifest va reso SOLO quando non-empty (precedente opposto platformExcluded che esisteva già sempre): i 5 artifact hanno zero first-party → zero diff.

### Design decisioni meccaniche (agente-delegated)

- **D-J2a-1**: `computeClosureDetailed` gains `firstPartyNamespaces?: string[]` default `['@primebrick/']` — sempre attivo, non dipende da selfLicense: è closure-shape, non policy.
- **D-J2a-2**: `ClosureResult.firstPartyConsolidated: {name,version}[]` — i ROOT first-party incontrati (l'evidenza del boundary); i transitivi sono assenti per costruzione, mai enumerati.
- **D-J2a-3**: manifest top-level `firstPartyConsolidated` solo se non-empty + notices paragraph esplicativo solo se non-empty.

### Spec design J2a (RED prima di implementazione — end-user visible)

File: `tools/__tests__/licensing-first-party.test.ts`, fixture lockfile in-memory stile adapters:

1. **root pruned**: brick con `@primebrick/sdk@3.5.8` registry → né sdk né il suo transitivo esclusivo nella closure; `firstPartyConsolidated` li dichiara (root)
2. **shared dep edge**: dep raggiunta sia dal brick direttamente sia via first-party → RESTA in closure (responsabilità brick)
3. **transitive-only-first-party**: catena sdk→a→b tutta interna → a e b assenti
4. **manifest visibility**: con boundary attivo il manifest top-level ha `firstPartyConsolidated` con le root; notices spiegano il consolidamento
5. **retrocompat**: closure senza first-party → manifest JSON senza chiave `firstPartyConsolidated` (byte-shape invariata)
6. **scan mai eseguito su first-party**: `@primebrick/sdk` non compare mai in packages né riceve license scan — neppure se senza metadata
7. **requiredKeys coherence**: dep opzionale raggiunta solo via first-party non influenza la classificazione required/optional delle altre

**Baseline RED attesa**: tutti fail tranne retrocompat pin (5) — misurata empiricamente.

### Prova del 9 J2a

1. rigenerazione 5 artifact → byte-identica (boundary no-op confermato empiricamente)
2. probe lockfile effimero: `@primebrick/sdk` registry-style + snapshot con deps reali iniettato in npm-ui importer → generazione reale passa, manifest letto: sdk+transitivi assenti, `firstPartyConsolidated` dichiara la root, shared-dep presente

### Execution ledger J2a
| step | result | evidence |
|---|---|---|
| receipts+design+split | ✅ questo row | sezione scritta pre-azione |
| RED spec | ✅ honest RED 7 failed / 2 passed | `tools/__tests__/licensing-first-party.test.ts` 9 test: 7 failure = contratti boundary nuovi; 2 pass = pin retrocompat + shared-dep edge guard |
| implementation | ✅ | `tools/licensing/first-party.ts` nuovo (namespace+helper); lockfile.ts: skip-at-first-party-node in ENTRAMBI i walk (main+requiredKeys) post-resolveAlias, roots raccolte dedup; engine: defense-in-depth filter mai-scansiona-first-party, manifest firstPartyConsolidated solo-se-non-empty, notices sezione esplicativa; cli wiring |
| GREEN in-sessione | ✅ | spec first-party 9/9; licensing 5 suite 64/64; `tsc --noEmit` exit 0; check-standards clean |
| prova del 9 | ✅ | (1) byte-identity: 5 artifact rigenerati zero diff/untracked; (2) probe lockfile effimero npm-ui con `@primebrick/sdk@3.5.8` registry-style + snapshot deps lightningcss(shared)+pg(fp-only) → exit 0, manifest letto: firstPartyConsolidated dichiara la root, sdk+pg ASSENTI, lightningcss PRESENTE (shared-edge reale), notices con sezione boundary; lockfile ripristinato clean |

---

## TURN J2b — assertion lane (2026-12-10 — PROCEED utente; decisione scope RATIFICATA A)

### Ratifica utente 2026-12-10 — assertion scope = A (override libero sempre)

Domanda aperta di semantica legale posta in TIC, risposta utente: **A — l'asserzione vince su tutto**: il dev può asserire qualunque licenza per qualunque dep, incluse GPL→MIT; massima libertà, disclaimer dev-responsibility, anche a costo di asserzioni legalmente insensate (la responsabilità è il meccanismo, la trasparenza è la garanzia).

### DOC RECEIPTS J2b (doc:line, prima di agire)

| doc:line | cosa dice | come si applica |
|---|---|---|
| piano PART J:906 requisito 7 verbatim | "se il check non trova la license o trova incompatibilità: FAIL e il dev deve rispondere … il dev può fornire il path al file license o al materiale pubblicabile (solo txt raw/md/simili — NO binary) → la compliance passa perché l'auto-dichiarazione del dev è asserzione e sua responsabilità" | la lane esiste per entrambi i casi; formato text-only enforcement a construction |
| piano PART J:968 B0 point 3 | file brick-local + enforcement text-only check a construction + disclaimer embedded "dev assertion, dev responsibility" | disclaimer reso nei notices di ogni artifact che usa asserzioni |
| `primebrick-v3-sdk/tools/licensing/engine.ts:186-215` | tier chain: overlay → declared/license-file → registry → fail-closed | l'asserzione si innesta come tier dopo overlay e prima dell'evidenza — decisione A ratificata |
| `primebrick-v3-sdk/tools/licensing/validation.ts:45-53` | vocabolario license ids governato | le asserzioni usano lo stesso vocabolario + `LicenseRef-*` (escape valve SPDX per accordi custom) |
| `primebrick-v3-sdk/tools/licensing/cli.ts:57-87` | composizione: lockfile → closure → install-tree meta → engine | cli = composition root: legge licensing-assertions.json dal brick root (importer dir), valida filesystem, passa dati puri all'engine |

### TIC evidence + design derivato (semantica finale pinnata)

- **E-J2b-1 precedenza**: overlay(nostro, vince sempre) → **assertion(dev)** → declared/license-file → registry → fail-closed. L'asserzione riconclude la licenza; famiglia/matrice/obligations operano sul risultato asserito come al solito — il potere del dev è riconcludere, non disattivare la matrice (asserire GPL resta forbidden).
- **E-J2b-2 LicenseRef-\***: escape valve SPDX per accordi commerciali custom. classify → unknown, ma il gate unknown NON si applica a resolution 'assertion': lo stato non è ignoto, è dev-asserito-custom. Verdict in policy mode: `conditional` — le condizioni sono la veridicità dell'asserzione stessa, che è responsabilità del dev.
- **E-J2b-3 formato file**: `licensing-assertions.json` nel brick root (auto-detect cli all'importer path, zero flag): `{assertions:[{match,license,textPath,reason}]}` — tutti i campi obbligatori non-vuoti.
- **E-J2b-4 enforcement text-only a construction (cli)**: textPath deve esistere, restare dentro il brick root (no assoluti/no `..`), estensione `.txt`/`.md`, contenuto utf8 senza NUL bytes (no binary). Violazione = exit 1 no artifacts.
- **E-J2b-5 visibilità end-user**: manifest per-package `resolution:'assertion'` + `assertionReason`; notices sezione "Developer assertions" con disclaimer embedded "asserted by the brick developer, who takes full responsibility — not independently verified"; il testo fornito entra in `licenses/` come carrier.
- **E-J2b-6 retrocompat**: zero licensing-assertions.json nei nostri 5 repo → byte-identica per costruzione.
- **E-J2b-7 validation engine (pura)**: license id in vocabolario governato O `LicenseRef-*`; no whitespace/OR-expression; reason/match non-vuoti → violation construction. validation cli (filesystem): esistenza/estensione/contenuto/path-escape + warning se assertion non matcha nessun pacchetto.

### Spec design J2b (RED prima di implementazione)

File: `tools/__tests__/licensing-assertions.test.ts` — contratti end-user:

1. **gap fill**: dep senza licenza + assertion MIT+testo → passa, concluded MIT, `resolution:'assertion'`, assertionReason visibile, testo emesso
2. **override evidence**: dep declared GPL-3.0-only + assertion MIT → PASSA (decisione A), concluded MIT, resolution assertion — la violazione strong-copyleft NON scatta perché la conclusione è MIT
3. **override libero anche senza gap**: dep declared MIT + assertion Apache-2.0 → concluded Apache-2.0 (la libertà è totale, la visibilità è la contropartita)
4. **overlay vince sempre**: pacchetto overlay-covered + assertion confliggente → vince overlay, resolution overlay
5. **asserted GPL resta forbidden**: assertion license GPL-3.0-only in modalità legacy → violation strong-copyleft verbatim (la matrice/gate opera sul concluso)
6. **LicenseRef escape**: assertion LicenseRef-Commercial-X in policy mode commerciale → passa conditional, mai unknown-gate; in legacy mode → passa senza policyVerdict
7. **validation engine**: license id sconosciuto (non vocabolario, non LicenseRef) → violation construction; whitespace/OR → violation; reason vuota → violation
8. **notices disclaimer**: sezione Developer assertions con testo disclaimer responsabilità dev + reason + package
9. **retrocompat**: zero assertions → nessuna chiave/sezione nuova
10. **cli construction** (prova del 9 copre filesystem): textPath binary/missing/escaped → exit 1

**Baseline RED attesa**: ~8-9 fail, pin retrocompat pass — misurata empiricamente.

### Prova del 9 J2b

1. byte-identity 5 artifact (nessun assertions file esiste) → zero diff
2. probe reale npm-ui con licensing-assertions.json temporaneo nel repo root: override visibile su pacchetto reale + LicenseRef conditional + notices sezione disclaimer letta
3. probe rotto: textPath binario/mancante → exit 1 violation evidence-shaped, zero artifacts

### Execution ledger J2b
| step | result | evidence |
|---|---|---|
| receipts+design+ratifica A | ✅ questo row | decisione utente esplicita in sessione |
| RED spec | ✅ honest RED 10 failed / 3 passed | `tools/__tests__/licensing-assertions.test.ts` 13 test: 10 failure = contratti assertion nuovi; 3 pass = pin retrocompat/precedenze preesistenti |
| implementation | ✅ | validation.ts: validateAssertionEntries (vocabolario+LicenseRef, whitespace/OR/reason); engine: tier assertion post-overlay pre-evidenza, LicenseRef mai unknown-gate+conditional in policy mode, asserted-GPL resta forbidden, warning unmatched, notices Developer assertions con disclaimer; cli: auto-detect licensing-assertions.json, enforcement text-only a construction (path escape/estensione/NUL bytes/esistenza), testo asserito = carrier licenza |
| GREEN in-sessione | ✅ | spec assertions 13/13; licensing 6 suite 77/77; check-standards clean; tsc: zero errori licensing (1 errore foreign src/cerebellum sessione parallela utente — non scope, non toccato) |
| prova del 9 | ✅ | (1) byte-identity 5 artifact zero diff; (2) probe reale npm-ui: @ark/schema override MIT→Apache-2.0 resolution assertion+reason visibili+testo carrier spedito in licenses/, lightningcss LicenseRef assertion PERDE contro overlay MPL-2.0 (precedenza garante reale), notices sezione disclaimer "full responsibility... not been independently verified"; (3) probe rotto: primo tentativo difettoso (printf non scrisse NUL veri — il file non era binario, passò correttamente): probe corretto con NUL reali → exit 1 "contains NUL bytes — binary material is forbidden"; missing file → exit 1 "does not exist in the brick"; zero artifacts in entrambi; zero residue repo/temp |

---

## TURN J3 — brick self-license reale: LICENSE parsing + SPDX validation + cross-check (2026-12-10, PROCEED)

### DOC RECEIPTS J3 (doc:line, prima di agire)
- piano PART J B1 (ratificato): anchor = LICENSE file root parsed + package.json license cross-check; mismatch/malformed = INVALID specifico; NESSUN brick manifest inventato
- piano verbatim utente pt.3-4: senza license file = undeclared NON blocker; malformed = trattato come assente con errore INVALID specifico; "partendo dal MIT come baseline più open"
- validation.ts:14-34 — PERMISSIVE_LICENSE_IDS vocabolario curated; validation.ts:57 isLicenseRef escape valve SPDX
- census empirico 5 repo: package.json license VUOTO + file `license` lowercase MIT con copyright holder variabile — il parsing deve escludere la riga copyright dal match
- cli.ts:165,274 — self-license oggi solo da flag esplicito

### Design (derivato da B1, zero domande aperte)
**deriveSelfLicense(brickRoot, pkgLicense)** in nuovo self-license.ts:
1. file cercato case-insensitive tra varianti LICENSE[.md/.txt] nel brick root
2. package.json non-empty → validazione SPDX strict (vocabolario esistente + LicenseRef-*); sintassi invalida → invalid-declaration
3. LICENSE parsing = containment whitespace/case-normalized di body canonici curated (MIT/Apache-2.0/ISC/BSD-2/BSD-3) — copyright holder variabile escluso dal match; deterministico, mai fuzzy/inference
4. combinazioni: no file → undeclared (il file È l'auto-dichiarazione); LicenseRef pkg + file non-empty → declared (il file È il testo commerciale, no template match); file parse T + pkg vuoto → declared T; pkg == T → declared; pkg != T → invalid mismatch; file unparseable senza LicenseRef → invalid; file empty → invalid malformed
5. scan policy: declared non-MIT-column → matrix come oggi; undeclared/invalid → MIT-baseline-open + visibilità stato; derived clean-MIT = legacy-equivalent
6. RETROCOMPAT PINNATA: derived declared-MIT → legacy byte-identico, NESSUN campo nuovo in manifest (invariante J1); stati non-legacy → selfLicense/selfLicenseState(/Detail) top-level manifest + sezione notices
7. flag --self-license esplicito > derivation (override probe/test)

### Spec design — tools/__tests__/licensing-self-license.test.ts (end-user: brick dev + operatore che legge manifest)
13 test: retrocompat byte-shape MIT-legacy; MIT-file-only declared; Apache-file matrix-column; LicenseRef+custom-text declared commercial matrix; LicenseRef senza file → undeclared; no file → undeclared scan-non-blocked; garbage file → invalid; mismatch pkg/file → invalid; invalid SPDX pkg → invalid; empty file → invalid malformed; flag override; notices visibility undeclared/invalid.

### Execution ledger
| step | stato | evidenza |
|---|---|---|
| receipts+design | ✅ questo row | — |
| RED spec | ✅ honest RED — modulo inesistente, spec non caricabile (15 test bloccati) | `tools/__tests__/licensing-self-license.test.ts` 15 test; harness meccanicamente allineato a artifacts.manifestJson/noticesMd pre-implementazione (assertions invariate, precedente Turn A) |
| implementation | ✅ | self-license.ts nuovo: deriveSelfLicense con validazione SPDX strict, template-anchor matching curated (MIT/Apache/ISC/BSD-2/BSD-3, copyright holder escluso), matrice combinazioni B1 completa; engine: input selfLicenseState/Detail + manifest keys condizionali + notices "Brick self-license declaration"; cli: derivation auto all'importer quando no flag, clean-MIT→legacy-pass-nothing, flag override |
| GREEN in-sessione | ✅ | spec 15/15 primo colpo; licensing 7 suite 92/92; zero errori tsc licensing |
| prova del 9 | ✅ | (1) byte-identity 5 artifact zero diff — retrocompat invariante con derivation ATTIVA (nostri repo derivano clean MIT → legacy path); (2) probe reale npm-ui: undeclared (file rimosso) → exit 0 scan non blocked 235 packages + selfLicenseState undeclared + detail evidence-shaped + nessuna chiave selfLicense; garbage file → invalid-declaration unparseable; mismatch MIT-file/Apache-pkg → invalid con entrambi i lati nominati; LicenseRef commerciale → declared, selfLicense in manifest, notices truthful "licensed under LicenseRef-Commercial-Probe-1.0", chiavi stato assenti. Nota onestà: probe commerciale lesse chiave verdict sbagliata (`verdict` vs `policyVerdict` serializzato) — contratto conditional coperto da spec compatibility 13/13; restore verificato clean |

---

## TURN J4 — TIC COMPLETA + design execution-ready (2026-12-10, PROCEED — census fatto, esecuzione rimandata per contesto sessione)

### DOC RECEIPTS J4 (doc:line, census empirico letto in sessione)
- `sdk/src/service/service-lifecycle-subjects.ts:59-118` — ServiceRegisterPayload extends ServiceHeartbeatPayload; campi snake_case opzionali (`capabilities?`, `schemas?`, `code_source?`) — il precedente di estensione payload È ESATTO: campo opzionale documentato, persistito dal BE, refreshed a ogni registrazione
- `sdk/src/service/service-registrar.ts:145-167` — payload costruito in register() da this.config — il punto di iniezione è ServiceRegistrarConfig + create-microservice options plumbing
- `sdk/src/microservice/create-microservice.ts:415` — boot chain NATS connect → service register → HTTP; il manifest è leggibile prima del register
- `be/src/controllers/nats-sub/service-lifecycle-subscriber.ts:47-56` — handler register: validazione required fields, ack {registered} — mai blocking per campi opzionali assenti
- `be/src/modules/system/service-registry.service.ts` — entity service_registry con Project.field per colonna (pkg_name, capabilities precedente esatto per una nuova colonna jsonb)
- piano B2 (ratificato): payload `licensing: {self_license, state, deps_total, deps_violations, deps_asserted, obligations_count}`, stati compliant/compliant-with-obligations/violations/undeclared/invalid-declaration, MAI blocking

### TIC evidence — finding chiave
- **F-J4-1 il manifest È l'evidenza, boot lo legge e basta**: la scansione è pack-time; la presenza stessa di licensing-manifest.json implica gate passato a pack-time. Boot NON riscansiona — legge il file e computa il summary. Manifest assente → nessun campo licensing nel payload (servizio pre-compliance o brick non scansionato — visibile al BE come assenza).
- **F-J4-2 derivazione stato dal manifest** (deterministica): selfLicenseState presente → quello stato (`undeclared`/`invalid-declaration`); altrimenti `compliant-with-obligations` se qualche package porta policyVerdict conditional o obligations oltre notice/license-text; altrimenti `compliant`. `violations` non derivabile da un manifest esistente (gate fail = no artifacts) — resto dello stato per future re-scan lane, spec lo pinna come assente-non-mentitore.
- **F-J4-3 deps_asserted** = count resolution==='assertion'; obligations_count = count packages con obligations non-empty.

### Design execution-ready (TOC J4 splittato come J2 — J4a sdk / J4b BE)
**J4a — sdk payload side** (prossimo TOC):
1. `service-lifecycle-subjects.ts`: `LicensingSummary` interface + campo opzionale `licensing?: LicensingSummary` su ServiceRegisterPayload (extends heartbeat? NO — solo register: lo stato licensing cambia a deploy, non a heartbeat — heartbeat lo omette, precedente endpoints)
2. `service-registrar.ts`: config `licensing?: LicensingSummary` pass-through nel payload
3. `create-microservice.ts`: boot legge `licensing-manifest.json` da cwd (process.cwd(), documentato); assente/illeggibile → undefined silenzioso (mai blocking); presente → compute summary (funzione pura `summarizeLicensingManifest` in nuovo `src/service/licensing-summary.ts` — testabile in-memory)
4. spec RED `src/service/__tests__/licensing-summary.test.ts`: summary computation tutti gli stati + payload integration (registrar include licensing quando configurato, omette quando assente)
5. retrocompat: servizi senza manifest → payload byte-identico a oggi (pin spec)

**J4b — BE ingestion** (TOC dopo J4a):
1. colonna `licensing` jsonb nullable su system.service_registry — patch dal-pg nuova (mai edit shipped)
2. subscriber: persist come capabilities (precedente esatto riga entity) — refresh a ogni register
3. spec/prova: register reale di un servizio us-v3 → query PG mostra la colonna popolata

**Prova del 9 J4 completa = J6-early**: servizio us-v3 reale bootato → payload intercettato/BE row ispezionata. J4a prova intermedia onesta: boot reale con manifest sintetico controllato, payload catturato a livello NATS prima dell'ack.

### Execution ledger
| step | stato | evidenza |
|---|---|---|
| TIC census+design | ✅ questo row | receipts sopra, split ratificato per contesto — esecuzione prossima sessione |
| J4a spec RED → GREEN → prova | ⏳ | |
| J4b BE ingestion | ⏳ | |

---

## TURN J4a — TOC execution (2026-12-10, PROCEED esplicito)

### DOC RECEIPTS J4a (doc:line, riletti in questa sessione prima di agire)

| doc:line | cosa dice | come si applica in questo turno |
|---|---|---|
| `primebrick-v3-sdk/docs/ai/workflow.md:57-61` | prima del TOC rileggere i doc che governano le aree toccate; conflitto doc/plan = STOP | receipt freschi di questa sezione, non memoria della sessione precedente |
| `primebrick-v3-sdk/docs/ai/workflow.md:139-150` | TOC = trascrizione; anomalia STOP; ogni TOC finisce con spec persistente GREEN + prova end-user reale | esecuzione limitata a J4a; prova NATS reale prima della chiusura |
| `primebrick-v3-sdk/docs/ai/workflow.md:153-166` | i test sono deliverable persistenti nella posizione canonica, mai probe throwaway come sostituti | spec canonica `src/service/__tests__/licensing-summary.test.ts` scritta prima del codice |
| `primebrick-v3-sdk/docs/ai/workflow.md:205-218` | test definitivi, empirico o niente, anomalie STOP | la spec codifica il contratto wire; ogni divergence blocca il turno |
| `primebrick-v3-sdk/docs/ai/workflow.md:220-232` | la tabella del piano va aggiornata prima della chiusura | ledger J4a aggiornato prima del commit workspace |
| `primebrick-v3-sdk/docs/ai/commit-verification.md:8-27` | commit obbligatorio; typecheck + runtime verification; piano aggiornato prima del commit | chiusura solo dopo vitest/tsc pertinenti, boot proof, ledger, commit+push |
| `primebrick-v3-sdk/docs/ai/data-model-conventions.md:11-15` | snake_case identico end-to-end nei payload | il wire field è `licensing.self_license/state/deps_total/deps_violations/deps_asserted/obligations_count` |
| `primebrick-v3-sdk/docs/ai/data-model-conventions.md:39-45` | enforcement snake_case, no DTO rename | `LicensingSummary` nasce direttamente snake_case; nessun rename layer |
| `primebrick-v3-sdk/docs/dev-guide/ext-json.mdx:100-115` | ogni integer wire arriva come `bigint`; i contract number si convertono solo al consumption boundary | la spec registra il payload NATS decodificato con count bigint; `LicensingSummary` resta il contratto logico a number per il producer |
| `primebrick-v3-sdk/docs/ai/enforcement-over-verification.md:10-24` | preferire construction-time enforcement; test come second net | il boot legge il manifest nella construction path di `createMicroservice`; la spec è regression proof |
| `primebrick-v3-sdk/docs/dev-guide/service-registration.mdx:31-46` | `service.register` porta il payload completo e viene ritrasmesso dopo gateway restart | `licensing` sta solo su register, mai heartbeat; ogni re-register lo refresha |
| `primebrick-v3-sdk/docs/dev-guide/service-registration.mdx:87-93` | enrollment come mandatory checkpoint per nav | licensing resta non-blocking per decisione ratificata: nessuna validation gate aggiunta |
| `primebrick-v3-sdk/docs/gitflow.md:5-10` | ogni commit è pushato immediatamente | commit sdk+workspace path-scoped e push in chiusura |
| `primebrick-v3-sdk/docs/gitflow.md:33-49` | audit gitflow a session start; branch inatteso/orfano = STOP | audit eseguito: unico branch `feature/nav-virtual-groups-red-specs`; dirty files foreign non toccati |
| `primebrick-v3-sdk/docs/gitflow.md:86-90` | non chiedere permesso per commit su branch esistente | commit cadence applicata senza nuove richieste |
| `primebrick-v3-sdk/docs/ai/file-operations.md:14-30` | verifiche file empiriche, mai editor open files | tutti i path verificati da filesystem prima di edit/prove |
| `primebrick-v3-sdk/docs/ai/temp-files.md:10-29` | file temporanei solo in `primebrick/temp`, cleanup immediato | harness live-boot eventuale vive in `temp/` e viene rimosso dopo la prova |
| `primebrick-v3-sdk/src/service/service-lifecycle-subjects.ts:59-116` | `ServiceRegisterPayload` estende heartbeat e accetta campi opzionali snake_case | estensione nel tipo register, non in heartbeat |
| `primebrick-v3-sdk/src/service/service-registrar.ts:143-167` | payload register costruito da config nel registrar | pass-through `licensing` nel medesimo construction point |
| `primebrick-v3-sdk/src/microservice/create-microservice.ts:802-915` | registrar costruito dopo config/baseUrl e prima della registrazione | summary letto una volta da cwd e iniettato prima di `register()` |
| `primebrick-v3-sdk/tools/licensing/engine.ts:427-452` | manifest contiene `selfLicense`/`selfLicenseState` solo condizionalmente + `packages[]` | il summarizer legge evidence pack-time, mai riscansiona deps |
| piano J3 `licensing-compliance-engine.md:1302-1305` | no file → undeclared; invalid esplicito; MIT pulito → legacy senza nuovi campi manifest | semantica boot: undeclared/invalid sono copiati; legacy clean-MIT deriva `self_license: "MIT"` come ratificato sotto |

### Lacuna TIC chiusa prima del TOC — decisione utente

Emersa in TOC-preflight: il piano non diceva se `self_license` dovesse essere omesso o derivato per un manifest legacy/MIT pulito (dove J3 omette deliberatamente `selfLicense`). Spiegato all'utente che SPDX/REUSE non definiscono il wire field interno; che commerciale valido ≠ “not licensed”; che undeclared/invalid sono espliciti nel manifest; raccomandazione tecnica: derivare MIT perché nel generatore attuale l'assenza di entrambi i campi è il percorso legacy clean-MIT. **Utente: “ok” — ratifica la derivazione `self_license: "MIT"` per quel solo caso.**

### Spec definitiva RED — contratto END-USER prima dell'implementazione

File canonico: `primebrick-v3-sdk/src/service/__tests__/licensing-summary.test.ts`.

End-user outcome codificato: **un brick che boota con un licensing manifest valido pubblica sul reale handshake `service.register` un riepilogo licensing truthful e machine-readable; un brick senza manifest boota esattamente come oggi, senza campo `licensing` e senza essere bloccato.**

Casi obbligatori della spec:

1. manifest legacy/MIT pulito (no `selfLicense`, no `selfLicenseState`) → `self_license: "MIT"`, `state: "compliant"`, counts esatti;
2. almeno un package `policyVerdict: "conditional"` → `state: "compliant-with-obligations"`;
3. almeno un package con obligations oltre la baseline `notice`/`license-text` → `state: "compliant-with-obligations"` anche senza verdict;
4. `selfLicenseState: "undeclared"` / `"invalid-declaration"` → stato copiato verbatim, `self_license` omesso se il manifest non lo dichiara;
5. `selfLicense: "LicenseRef-Commercial-*"` → `self_license` copiato verbatim;
6. counts wire: `deps_total` = numero packages; `deps_asserted` = packages `resolution: "assertion"`; `obligations_count` = packages con `obligations` non-empty (baseline inclusa, per F-J4-3); `deps_violations` = `0` perché un manifest valido gated non può rappresentare violations — mai inventare uno stato `violations` in J4a;
7. manifest assente, JSON invalido o shape illeggibile → `undefined` silenzioso, mai throw, mai blocking;
8. registrar integration: con `licensing` configurato il payload `service.register` lo contiene snake_case identico; senza `licensing` la chiave è assente; heartbeat non la contiene mai; payload senza manifest resta retrocompatibile.

### Prova del 9 J4a — live boot intermedio ratificato

Dopo GREEN: boot reale di un microservice-harness controllato da directory temporanea con `licensing-manifest.json` sintetico, su NATS reale isolato per non interferire col BE utente; subscriber NATS cattura il payload `service.register` prima dell'ack e stampa il riepilogo come lo vedrebbe il consumatore wire. Il risultato atteso è il payload end-user, non il meccanismo: presenza di `licensing` populated nel caso manifest e assenza della chiave nel caso no-manifest. Cleanup del container/harness dopo evidenza.

### Execution ledger J4a

| step | stato | evidenza |
|---|---|---|
| receipts + lacuna self_license chiusa | ✅ | questa sezione; decisione utente “ok” sopra |
| spec RED | ✅ honest RED | `pnpm exec vitest run src/service/__tests__/licensing-summary.test.ts` → module absent `../licensing-summary.js`, 0 test eseguibili |
| implementazione sdk | ✅ | nuovo `src/service/licensing-summary.ts` (pure summarizer + boot read); `LicensingSummary`/`LicensingState` e campo register-only in `service-lifecycle-subjects.ts`; pass-through in `service-registrar.ts`; boot wiring in `create-microservice.ts`; export in `index.ts`; `docs/dev-guide/service-registration.mdx` aggiornato chirurgicamente |
| spec GREEN in-sessione | ✅ | `vitest run src/service/__tests__/licensing-summary.test.ts` 13/13; `vitest run src/service/__tests__` 111/111; full `vitest run` 909/910 con solo timeout preesistente/flaky `tools/__tests__/one-branch-enforcement.test.ts`, rerun isolato 5/5 GREEN; `pnpm check:standards` clean; `tsc --noEmit` riporta solo il noto errore foreign `src/cerebellum/registry.ts(1,30)` fuori scope |
| prova del 9 live boot | ✅ | boot reale `createMicroservice` da harness temporaneo su NATS 2.14.3 isolato (`127.0.0.1:14222`, container dedicato): subscriber wire-level ha catturato `service.register` prima dell'ack. Case no-manifest: `licensing_present=false`, `licensing=null`, poi ack e boot registered. Case manifest sintetico commerciale: `licensing_present=true`, payload wire `{"self_license":"LicenseRef-Commercial-Proof-1.0","state":"compliant-with-obligations","deps_total":3,"deps_violations":0,"deps_asserted":1,"obligations_count":3}`, ack solo dopo capture, boot registered. Harness e container cleanup verificati |
| ledger/commit/push | ✅ | sdk `7e8b0f6` path-scoped (solo licensing files + service-registration doc) pushed su `feature/nav-virtual-groups-red-specs`; workspace plan commit pushed in chiusura. Foreign dirty files (`src/cerebellum/`, `src/types/`, generated api docs, altri ai-plans) mai toccati |

Nota docs J4a: `pnpm extract-docs` non è stato eseguito perché `docs/dev-guide/_extracted/api.json` e `docs/dev-guide/api-reference.mdx` erano già dirty per il workstream foreign `src/cerebellum/`/`src/types/`; rigenerarli avrebbe mescolato API non committabili in questo turno. La pagina hand-written `service-registration.mdx` è aggiornata; la reference generated resta al workstream proprietario dei file dirty.

---

## TURN J4b — TOC execution (2026-12-11, PROCEED esplicito — BE ingestion)

### DOC RECEIPTS J4b (doc:line, riletti in questa sessione prima di agire)

| doc:line | cosa dice | come si applica in questo turno |
|---|---|---|
| `primebrick-be-v3/docs/ai/workflow.md:139-150` | TOC = trascrizione; ogni TOC finisce con spec persistente GREEN + prova end-user reale | esecuzione limitata a J4b; prova = row PG reale dopo register reale |
| `primebrick-be-v3/docs/ai/workflow.md:153-166` | test deliverable persistente in posizione canonica, mai probe throwaway | spec nel file canonico `src/controllers/nats-sub/__tests__/service-lifecycle-subscriber.test.ts` |
| `primebrick-be-v3/docs/ai/workflow.md:193` | ledger aggiornato prima della chiusura | ledger J4b prima del commit workspace |
| `primebrick-be-v3/docs/ai/workflow.md:209` | empirical or nothing | schema table e serialization census empirici, mai assunti |
| `primebrick-be-v3/docs/ai/commit-verification.md:8-23` | commit obbligatorio; typecheck + runtime verification; piano aggiornato prima del commit | chiusura solo dopo vitest/tsc/migrate/prova PG |
| `primebrick-be-v3/docs/ai/db-patches.md:28-51` | mai editare patch shipped; entity drift → compare → sign → commit di patch+MANIFEST+snapshots | nuova patch da `db:meta:compare`, firma devin-agent, commit completo |
| `primebrick-be-v3/docs/ai/data-model-conventions.md:11-17` | snake_case identico DB→TS→wire, no DTO | colonna `licensing` jsonb con shape `LicensingSummary` verbatim |
| `primebrick-be-v3/docs/ai/controller-boundary.md:44` | il controller chiama UN solo service method | nessuna logica nuova nel subscriber oltre la projection esistente (precedente capabilities) |
| `primebrick-dal-v3/src/meta/column-pg-io.ts:153-182` | jsonb payloads → JSON.stringify con nested bigint→number by construction | i counts wire arrivano bigint (ext-json) ma la codec DAL converte al write boundary: persistenza verbatim sicura, zero coercion manuale |
| `primebrick-be-v3/src/controllers/nats-sub/service-lifecycle-subscriber.ts:429-446` | `registerFields` projection unica condivisa insert/update scaler/direct — `capabilities: payload.capabilities ?? []` è il precedente esatto | `licensing: payload.licensing ?? null` nella stessa projection |
| `primebrick-be-v3/src/modules/system/service_registry_entity.ts` (capabilities/schemas jsonb+text[]) | colonna jsonb con decorator `@Column({pgType:"jsonb"})` + FULL_PROJECTION `Project.field` nel service | stessa shape per `licensing` ma nullable (assenza-manifest onesta) |
| `primebrick-v3-sdk/src/service/service-lifecycle-subjects.ts:67-121` | `LicensingSummary` snake_case, presente solo su register, assenza = no readable manifest | il BE importa il tipo dal sdk; nessuna validazione/gate aggiunta |

### Correzione fact-check al design J4 (ledgered, non silent drift)

Il design J4 diceva `system.service_registry` — empirico: la tabella è **`public.service_registry`** (`db-meta/patches/00000000000000_init_database.sql:420`, entity `@PublicEntity`). Esiste una sola tabella service_registry; la qualifica schema era un errore di nota, la patch target è `public.service_registry`.

### Spec definitiva RED — contratto END-USER prima dell'implementazione

File canonico: `primebrick-be-v3/src/controllers/nats-sub/__tests__/service-lifecycle-subscriber.test.ts` (test nuovi nel describe esistente).

End-user outcome codificato: **un brick che si registra con un licensing summary trova quel summary nella propria row `service_registry` — l'operatore può interrogarlo; un brick senza manifest registra esattamente come oggi e la colonna resta null; ogni re-register refresha la colonna allo stato dell'ultimo artifact.**

Casi obbligatori:
1. register CON `licensing` nel payload → insert row carry `licensing` verbatim snake_case (`self_license/state/deps_total/deps_violations/deps_asserted/obligations_count`);
2. re-register (update path) con licensing diverso → update row carry il NUOVO licensing — refresh semantics;
3. register SENZA licensing → row carry `licensing: null` — mai undefined-assente, mai reject: registrazione non-blocking per costruzione;
4. heartbeat mai scrive licensing (la colonna non compare nell'update heartbeat);
5. `licensing` compare in FULL_PROJECTION del service — la row letta dal DB lo restituisce (prova del 9 su PG reale).

### Prova del 9 J4b — ratificata

Register reale di un servizio us-v3 sullo stack dev (NATS/PG/BE live) con licensing-manifest presente → query PG `SELECT licensing FROM public.service_registry WHERE code=...` mostra il jsonb popolato coi valori attesi; servizio senza manifest → null. Se il boot reale us-v3 risultasse impedimento di ambiente (env/segreti), fallback onesto documentato: publish del payload reale via script sdk governed + query PG — mai unit-test travestito da prova.

### Execution ledger J4b

| step | stato | evidenza |
|---|---|---|
| receipts + census | ✅ | questa sezione; schema correction public.; bigint-codec F risolto per costruzione DAL |
| spec RED | ✅ | 4 test licensing nel file canonico subscriber — RED confermato 3 fail + 1 pinning prima dell implementazione |
| implementazione BE (entity+projection+subscriber+patch firmata+migrate) | ✅ | entity colonna jsonb nullable + FULL_PROJECTION + licensing: payload.licensing ?? null nella registerFields projection; patch 20261211120406_addcols_public_service_registry.sql da db:meta:compare (ALTER TABLE public.service_registry ADD COLUMN licensing jsonb), MANIFEST ri-firmato devin-agent (110 patch), migrate applied 1/0 failed |
| spec GREEN in-sessione | ✅ | 20/20 file subscriber (34/34 suite nats-sub), regression modules/system 83/83 + proxy 7/7, tsc BE zero errori (dist sdk rebuildato; extract-docs resta bloccato dal foreign cerebellum come ledgered in J4a) |
| prova del 9 PG row | ✅ | harness temp reale ServiceRegistrar+wiring fabric vault esatto su NATS/PG dev: caso manifest commerciale → row licensing jsonb verbatim con counts numeri JSON puri (conversione bigint codec DAL provata sul wire reale); caso re-register senza manifest → licensing refreshato a null, registrazione mai bloccata; row e harness rimossi, zero residui |
| ledger/commit/push | ✅ | BE ec0191c su feature/nav-virtual-groups-red-specs (pushed); piano workspace in questo commit |

---

## TURN J5/J6-census — evidenza che ridefinisce i prossimi slice (2026-12-11, sessione licensing)

### Evidenza empirica raccolta — la catena pack-time/boot/wire/ingestion è GIÀ VIVA in produzione dev

1. **Pack-time wiring esiste già per tutti i servizi us-v3**: ogni servizio (ai/crm/emailsender/job-handler/webhook/boilerplate) ha `generate:licenses` in package.json con args cli corretti, enforcement in `primebrick-us-v3/scripts/licensing-wiring.test.mjs` (prebuild regex + Dockerfile COPY assertions), deploy-service.mjs:45-47 porta manifest+sbom+licenses negli artifact. `licensing-manifest.json` presente in ogni dir servizio (es. crm: 17 deps, artifact us-crm-docker).
2. **Prova del 9 in the wild completata**: restart reale del servizio `ai` (touch index.ts, tsx watch) → row PG `public.service_registry` aggiornata: `ai = {state: compliant-with-obligations, self_license: MIT, deps_total: 86}`. emailsender già `{compliant, MIT, 29}` — si era ri-registrato durante la workstream user-locked. **La catena discrimina evidence vera**: stati diversi per closure diverse.
3. **crm/job/webhook hanno licensing NULL** solo perché non riavviati da dopo J4a — si popoleranno al primo restart naturale, zero azione richiesta. `api`/`settings` sono entry BE-side senza manifest (question aperta: il BE stesso dovrebbe avere generate:licenses? — censire in J5/J6).
4. **Manifest format reale**: i packages NON portano `resolution/policyVerdict/obligations` nel caso base — la derivazione state del summarizer dipende dai campi opzionali. Verificare in J5/J6 se `compliant` vs `compliant-with-obligations` riflette correttamente le obligations delle licenze copyleft/notice nel closure (es. ai ha 86 deps e qualcosa scatta — cosa? censire).

### Ridefinizione dei prossimi slice (corregge la nota "nessun artifact ha manifest" — FALSA, era basata su stato pre-J4a)

- **J6-early è di fatto CHIUSO** per il percorso felice: due servizi reali auto-dichiarano in PG con valori coerenti. Resta il pilota J6 pieno: servizio scansionato COME SE fosse brick esterno COMMERCIALE (LicenseRef, obligations dichiarate, assertion lane) — mai provato end-to-end.
- **J5 = FE surface** è il prossimo slice vero: badge/licensing state visibile operatore. Precedente UX: Turn 9 licenses sheet. La BE read path esiste già (FULL_PROJECTION include licensing — i consumers /modules lo trasportano, verificare quale endpoint serve la surface registry al FE).
- **Domande aperte per il TIC J5** (evidence-resolvable): (a) quale endpoint FE serve oggi le rows service_registry e licensing vi transita già? (b) shape UI del badge: state vocabulary 3 valori + absent; (c) api/settings entries — il BE dovrebbe auto-dichiararsi? (d) obligations faithfulness del manifest reale (punto 4 sopra).

### Ledger

| step | stato | evidenza |
|---|---|---|
| census pack-time us-v3 | ✅ | punto 1 — wiring completo già esistente, enforcement test incluso |
| prova in the wild catena completa | ✅ | punto 2 — ai+emailsender in PG reale dopo restart |
| ledger/commit | ⏳ | questo commit |
| TIC J5 FE surface | ⏳ | sessione fresca — prossimo slice |

---

# 🔄 RESTART BRIEF J5 — sessione vergine (scritto 2026-12-11, fine sessione J4b+census) — LEGGERE PRIMA DI TUTTO

## Dove siamo — fase esatta

**J4 chiuso end-to-end (a+b), catena licensing VIVA in produzione dev. Prossimo slice: J5 — FE surface (badge + detail sheet). La TIC di J5 NON è ancora fatta**: questo brief porta il census di partenza e le 4 verifiche residue esatte. Il workflow è il solito: TIC evidence-based completa → spec RED end-user → implementazione → GREEN → prova del 9 browser reale → ledger/commit/push. Mai implementare prima della spec RED.

## CHIUSO — mai ricostruire né riverificare

- **J4a sdk** (`7e8b0f6`): boot legge `licensing-manifest.json` da process.cwd() via `readLicensingSummary` (`primebrick-v3-sdk/src/service/licensing-summary.ts`), payload `licensing` solo su service.register, mai heartbeat, assente=nessuna chiave, mai blocking. Wire contract `LicensingSummary` snake_case in `src/service/service-lifecycle-subjects.ts:67-121`.
- **J4b BE** (`ec0191c`): colonna `licensing` jsonb nullable su **`public.service_registry`** (NON system — la nota vecchia era sbagliata), patch `20261211120406_addcols_public_service_registry.sql` firmata devin-agent. Subscriber persiste `licensing: payload.licensing ?? null` refresh-at-every-register (`service-lifecycle-subscriber.ts` registerFields). FULL_PROJECTION include licensing — i read path la trasportano già.
- **bigint wire**: i counts arrivano bigint al consumer per ext-json, il codec jsonb DAL converte nested bigint→number al write boundary (`primebrick-dal-v3/src/meta/column-pg-io.ts:153-182`) — provato sul wire reale, zero conversioni manuali necessarie.
- **Catena in the wild** (evidenza 2026-12-11): `ai` in PG = `{compliant-with-obligations, MIT, 86 deps}`, `emailsender` = `{compliant, MIT, 29}`. crm/job/webhook null solo perché non riavviati post-J4a — si popolano al primo restart naturale, mai forzare.
- **Pack-time wiring us-v3 completo**: `generate:licenses` in ogni servizio, enforcement `primebrick-us-v3/scripts/licensing-wiring.test.mjs`, Docker COPY in `deploy-service.mjs:45-47`.
- **sdk build riparato** (`d85ec2a`): cerebellum foreign fixato, `pnpm build` green, extract-docs funziona.

## State vocabulary completo del badge (fonte: licensing-summary.ts + service-lifecycle-subjects.ts)

`state` ∈ `compliant` | `compliant-with-obligations` | `undeclared` | `invalid-declaration`; `licensing` NULL = nessun manifest leggibile (servizio legacy/pre-J4a — onesto, mai inventare). `self_license` SPDX id o `LicenseRef-*` o "MIT" derivato legacy. counts: deps_total/deps_violations(sempre 0 per costruzione pack-time)/deps_asserted/obligations_count.

## Le 4 verifiche TIC residue — il lavoro esatto, in ordine

1. **Read path verso il FE**: `primebrick-be-v3/src/modules/system/module-discovery.service.ts` (+ suo test) è il punto di partenza censito — è il servizio che serve i moduli al FE shell. Verificare: quale endpoint/shape serve le row service_registry (probabilmente `/modules` o simile), se `licensing` transita già nel JSON (FULL_PROJECTION la include — verificare che il passthrough arrivi al wire senza stripping), e come il FE la consuma (`primebrick-fe-v3/src/lib/shell/modules-shell.svelte.ts` shellNav, tipo `ModuleInfo` in `api-types.ts`).
2. **Precedente UX licenses sheet (Turn 9)**: la surface version→licenses esiste in FE — censire dove vive (cerca `licenses` in fe-v3 src) e com'è fatta la detail sheet: J5 riusa quel pattern, mai inventare una superficie nuova.
3. **Shape badge**: dove compare lo stato licensing per il modulo — module launcher? detail sheet registry? Decidere da evidenza UX esistente; se due letture difendibili → utente decide.
4. **Faithfulness obligations manifest reale**: perché ai (86 deps) è compliant-with-obligations e emailsender (29) compliant? Leggere i due `licensing-manifest.json` reali e verificare cosa scatta (conditional verdict o extra-obligations) — la risposta deve essere evidence, e se la derivazione mente è un bug da ledgered, non da ignorare.
5. **api/settings entries**: il BE stesso si auto-registra senza manifest. Domanda da chiudere in TIC: il BE dovrebbe avere `generate:licenses` proprio? (censire se be-v3 ha licensing-manifest/gli artifact — probabilmente no, e va ledgered come gap o come non-scope con motivazione).

## Contratto end-user J5 (bozza da pinnare nella spec RED)

L'operatore apre la surface moduli/registro nel FE reale e **vede lo stato licensing di ogni servizio** (badge state + self_license + counts nella detail), incluso il caso null (mai inventato, mai nascosto — reso onestamente). La prova del 9 è browser reale sul dev stack: screenshot della surface con ai=obligations/MIT/86 e emailsender=compliant/MIT/29 visibili.

## Trappole attive (mai violare)

- Dirty foreign in us-v3 job-handler (`docs/user-guide/generated/*` + `nav-declaration.test.ts`) — MAI stageare; commit sempre path-scoped. Stesso per piani foreign nel workspace.
- Branch ovunque: `feature/nav-virtual-groups-red-specs`. Trailer commit: `Co-Authored-By: Devin [SWE-2.1 Max] <158243242+devin-ai-integration[bot]@users.noreply.github.com>`.
- Patch BE: entity edit → `pnpm db:meta:compare` → `npx primebrick-db sign --db-meta db-meta --key @D:/git/primebrick/temp/devin-agent-ed25519.key --key-id devin-agent` → `pnpm db:migrate`. Mai editare patch shipped.
- Dev stack live: BE 3001 (tsx watch, ricarica da solo), NATS 4222, PG 5432 `postgres://primebrick:primebrick_dev@127.0.0.1:5432/primebrick` (query probe: `import('pg')` da cwd dentro primebrick-be-v3). FE 5173 se serve. Restart servizio us = touch file .ts nel servizio.
- sdk dist: se il BE/FE typecheck non trova exports nuovi, `npx tsc` in primebrick-v3-sdk (prebuild chain ora green post-fix cerebellum).
- Temp script in `D:/git/primebrick/temp/`, mai nei repo, cleanup verificato a fine sessione.

## Ledger

| step | stato | evidenza |
|---|---|---|
| restart brief J5 scritto | ✅ | questa sezione |
| TIC J5 (4+1 verifiche) | ⏳ | sessione fresca |

---

## TURN J5 — FE surface TIC (2026-12-11 — restart brief consumed; PROCEED direction from user: “devi ripartire”)

### DOC RECEIPTS J5 — fresh reads before any implementation

| doc:line | what it says | how it applies this turn |
|---|---|---|
| `primebrick-fe-v3/docs/ai/workflow.md:127-150` | every checkable question must be closed in TIC with evidence; TOC is transcription only; every TOC ends with persistent GREEN spec plus end-user proof on the real stack | the 4+1 restart-brief verifications are executed and ledgered here before any implementation; browser proof is mandatory at close |
| `primebrick-fe-v3/docs/ai/workflow.md:153-176` | behavioral verification lands as final persistent specs in canonical locations, never throwaway probes; E2E docs are mandatory pre-reads | the J5 spec will be a committed persistent spec from first write, and E2E docs are receipted before writing/running it |
| `primebrick-fe-v3/docs/ai/workflow.md:186-200` | the plan is the ledger of record; deviation is a STOP; ledger updated before turn end | this section is appended before implementation; final status/evidence lands here before commit |
| `primebrick-fe-v3/docs/ai/workflow.md:207-227` | definitive tests only; empirical or nothing; no workarounds; anomalies STOP | licensing null/absence must be rendered honestly from evidence, never invented or hidden |
| `primebrick-be-v3/docs/ai/workflow.md:127-150` | BE-side questions are closed empirically in TIC; end-user proof is HTTP/DB/browser-visible, not mechanism | the `/modules` wire shape and `licensing` passthrough are verified against real code/stack before UI design is pinned |
| `primebrick-be-v3/docs/ai/data-model-conventions.md:11-20` | snake_case is identical DB→TS→wire→FE; no DTO renaming | FE typing consumes `licensing.self_license/deps_total/...` verbatim, with no rename layer |
| `primebrick-fe-v3/docs/ai/data-model-conventions.md:11-27` | FE TS shapes mirror BE JSON exactly; no fallback defaults or read-path normalization | `licensing` remains optional/null exactly as delivered; absent data stays visibly absent |
| `primebrick-fe-v3/docs/ai/enforcement-over-verification.md:7-24` | prefer construction/lint-time enforcement; tests are the second net | typing and closed panel/type registration make shape drift compile-visible; E2E is regression proof, not the primary gate |
| `primebrick-fe-v3/docs/ai/sheets.md:219-231` | adding a panel requires extending `SheetPanelId`, `SheetPanelPropsMap`, component under panels, registry in `SheetHost`, open from click | if TIC pins a detail sheet, it follows the closed registry path instead of inventing a new surface |
| `primebrick-fe-v3/docs/ai/sheets.md:233-248` | never mount local sheets, never invent panel layout, keep testids on interactive elements | J5 reuses the existing sheet anatomy/pattern and testid vocabulary |
| `primebrick-fe-v3/docs/ai/e2e-testid-convention.md:23-37` | testids are kebab-case `<component-scope>-<element-purpose>`, unique per page, row disambiguation by stable data attrs | badge/detail interactions receive purpose-driven testids before the E2E spec uses them |
| `primebrick-fe-v3/docs/ai/e2e-browser-session.md:12-38` | E2E is always headed and final persistent from first write | browser proof/spec never runs headless and never uses disposable probe specs |
| `primebrick-fe-v3/docs/ai/e2e-browser-session.md:40-67` | reuse the shared Edge session/CDP; auth via `/api/v1/auth/me`; ephemeral E2E actors only | J5 browser verification follows the existing authenticated real-stack contract |
| `primebrick-fe-v3/docs/ai/e2e-browser-session.md:78-99` | 5-second expectation budget; FE IPv6 localhost caveat; hydration gate before clicking | E2E assertions use bounded evidence waits and `localhost:5173`, never blind sleeps or `127.0.0.1` FE probes |
| `primebrick-fe-v3/docs/ai/i18n.md:23-33` | all translations are BE-owned; FE fallback only `app.*`; never hardcode user-facing text | any new licensing UI chrome uses translation keys, with fallback only where legally in scope |
| `primebrick-fe-v3/docs/ai/copy-tone-of-voice.md:14-29` | user-facing copy explains user benefit, avoids implementation jargon | badge/sheet copy speaks in licensing state terms understandable to operators, not payload/schema jargon |
| `primebrick-fe-v3/docs/ai/dev-server.md:9-30` | agent owns server lifecycle, never kill user-started processes, stack must survive the turn | dev-stack processes are reused/restarted only via the governed detached script; no ephemeral shell-owned stack |
| `primebrick-fe-v3/docs/ai/dev-server.md:40-51` | FE port 5173, BE 3001, detached start script | prova del 9 uses the real dev stack on canonical ports |
| `primebrick-fe-v3/docs/gitflow.md:6-11` | every commit is pushed immediately | all modification commits in FE/workspace are pushed in the same turn |
| `primebrick-fe-v3/docs/gitflow.md:34-45` | one open work branch; audit at session start/before touching repo | audits run for FE/BE/workspace before edits: all clean on `feature/nav-virtual-groups-red-specs` |
| `primebrick-fe-v3/docs/gitflow.md:87-91` | no permission needed to commit on the existing feature branch | J5 uses the existing branch path-scoped; no new branch |
| `primebrick-fe-v3/docs/gitflow.md:155-166` | agent commits carry the model trailer | commits use `Co-Authored-By: Devin [SWE-2.1 Max] ...` exactly |
| `primebrick-fe-v3/docs/ai/commit-verification.md:8-33` | modification turns end in commit only after typecheck plus runtime verification; plan updated before commit | no close before svelte-check/typecheck, persistent spec GREEN, browser proof, ledger and pushes |

### Gitflow/session-start audit evidence

`bun ../primebrick-v3-sdk/tools/gitflow.ts audit` in `primebrick-fe-v3`, `primebrick-be-v3`, and `primebrick-workspace` all report clean structure on `feature/nav-virtual-groups-red-specs`; no orphan/unexpected branch. This is audit evidence only — dirty foreign files remain excluded path-by-path later.

### TIC checklist (restart-brief contract, in order)

| # | verification | status | evidence |
|---|---|---|---|
| 1 | BE read path `/modules`/shape and licensing passthrough → FE `shellNav`/`ModuleInfo` | ✅ | closed in TIC findings below |
| 2 | Existing Turn-9 licenses sheet UX/pattern | ✅ | closed with corrected fact: design-only, not implemented |
| 3 | Badge surface decision from UX evidence; ambiguous readings → user decision | ✅ | closed: VersionsPanel row badge + existing service.record detail sheet |
| 4 | Faithfulness of real ai vs emailsender manifest state derivation | ✅ | closed: LGPL sharp/libvips extra obligations in ai only |
| 5 | BE `api`/`settings` self-declaration gap/scope decision evidence | ✅ | closed: artifacts exist, self-row ingestion gap ledgered as non-scope |

### TIC findings closed — evidence ledger (2026-12-11, same session; corrected after full plan re-read)

| # | verification | status | evidence |
|---|---|---|---|
| 1 | BE read path and licensing passthrough | ✅ closed | `/api/v1/modules` is nav/discovery and intentionally projects only nav/census fields, stripping `licensing` (`primebrick-be-v3/src/modules/system/module-discovery.service.ts:311-340`). The registry surface instead reads `GET /api/v1/system/services` → `SystemService.listServices()` pass-through (`system.service.ts:103-109`) → `ServiceRegistryService.findAll()`; FULL_PROJECTION already includes `licensing` (`service-registry.service.ts:32-35,60-87`). Single-record `GET /api/v1/system/services/:code` uses the same projection (`system.service.ts:111-122`). SSE snapshot sends the same list (`services-events.router.ts:41-48`) and register/heartbeat events re-read full rows (`service-lifecycle-subscriber.ts:460-514`). FE consumes this path verbatim in `fetchServices`/`fetchService` (`primebrick-fe-v3/src/lib/api.ts:419-430`) and `services-store.svelte.ts:17-66`; only the TS `ServiceInfo` type lacks `licensing` (`api-types.ts:160-189`). **No BE transport change needed.** |
| 2 | Turn-9 licenses sheet precedent | ✅ closed with corrected fact | The Turn-9 surface is **design-only, not implemented**: case-insensitive grep for `license|licensing` in `primebrick-fe-v3/src` finds zero implementation; rows 13/14 of this plan are still ⏳. Only static artifacts exist under `primebrick-fe-v3/static/licensing/`. Therefore J5 cannot “reuse the Turn 9 implementation”; it reuses the already implemented service-registry detail machine instead: `service.record` is registered (`sheet-manager.svelte.ts:31,200-209`, `SheetHost.svelte:64`) and already opened as a stacked sheet from registry refs (`TableCell.svelte:503-504`). Turn 9 remains an independent residual task. |
| 3 | Badge surface decision | ✅ closed by plan + user correction | PART J already says “versions panel / service registry” (`licensing-compliance-engine.md:971,994`). User correction in-session: there is only one place where everything is visible. That place is the VersionsPanel installed accordion: it renders every grouped registry row from `servicesState` (`VersionsPanel.svelte:249-363`). Decision: licensing badge on each VersionsPanel installed-module row; clicking the row opens the existing `service.record` sheet stacked; licensing detail/counts live in `ServiceRecordPanel`. No launcher/nav change and no `/api/v1/modules` projection change in J5. |
| 4 | ai vs emailsender manifest faithfulness | ✅ closed | Real manifests: ai has 86 packages; 4 sharp/libvips packages carry extra obligations `source-direction`/`relinking-notice` (LGPL or Apache+LGPL) in addition to baseline `notice`/`license-text`. emailsender has 29 packages and only baseline obligations. `summarizeLicensingManifest` marks extra obligations as `compliant-with-obligations` (`primebrick-v3-sdk/src/service/licensing-summary.ts:51-75`). Therefore ai=`compliant-with-obligations` and emailsender=`compliant` are faithful, not a derivation bug. |
| 5 | BE `api`/`settings` self-declaration | ✅ closed as gap/non-scope | Contrary to the restart-brief guess, BE artifacts already exist (`primebrick-be-v3/licensing-manifest.json`, `licensing-sbom.spdx.json`, `THIRD-PARTY-NOTICES.md`) and `generate:licenses` is wired in `package.json`. Live rows still show `api`/`settings` `licensing=null` because platform self-enrollment does not read/attach the manifest (`service-registry.service.ts:159-209`). Gap ledgered: BE self-row ingestion is out of J5 scope; J5 must render null honestly, never hide it. |

Additional contract correction: the SDK union includes `violations` as a fifth state (`service-lifecycle-subjects.ts:60-64`), even though the current summarizer never emits it. FE typing/rendering must not crash or invent a label for it.

### SPEC RED J5 — end-user contract pinned before implementation

**End-user result:** in the real shell, the operator opens the Versions panel → Installed modules and sees a licensing badge for every service row. `ai` visibly reads as compliant-with-obligations, `emailsender` as compliant, and rows whose registry `licensing` is null visibly read as having no licensing data (never omitted, never rewritten as `undeclared`). Clicking a row opens the existing service registry detail sheet stacked over Versions; the detail shows state, self license, dependencies checked, dependencies with obligations, developer assertions, and license violations exactly as carried by the wire payload.

**Implementation transcription (TOC, no further design):**
1. FE type only: add `LicensingState`/`LicensingSummary` snake_case types and `licensing?: LicensingSummary | null` to `ServiceInfo` in `primebrick-fe-v3/src/lib/api-types.ts`; no rename/DTO layer.
2. Add a small FE-host licensing presentation helper (host-shell-only, not a remote reusable component) mapping wire state/null to translation key + badge classes. `null` is `no_data`, distinct from `undeclared`; unknown future states degrade visibly to neutral `no_data` only if absent, otherwise render the raw state text rather than crashing.
3. VersionsPanel installed rows become semantic buttons (`type="button"`, keyboard-accessible by construction) with `data-testid="versions-installed-module-item"` and `data-service-code={code}`; click opens `openSheet('service.record', { code }, { stack: true })`. Row shows a compact licensing badge with `data-testid="versions-installed-licensing-badge"`. Existing status/count badges remain unchanged.
4. ServiceRecordPanel adds a Licensing section in the existing service info/detail anatomy, reusing SheetPanelLayout and Badge patterns. Testids: `service-record-licensing`, `service-record-licensing-state`, `service-record-licensing-self-license`, `service-record-licensing-deps-total`, `service-record-licensing-obligations`, `service-record-licensing-asserted`, `service-record-licensing-violations`.
5. i18n keys are `app.licensing.*` because this is shell chrome like `app.health.*`; BE owns all translations in `public.translations` and FE fallback gets English-only copies per `docs/ai/i18n.md:23-33,61-69`. Keys: `app.licensing.title`, `app.licensing.self_license`, `app.licensing.deps_total`, `app.licensing.obligations_count`, `app.licensing.deps_asserted`, `app.licensing.deps_violations`, `app.licensing.no_data_detail`, `app.licensing.state.compliant`, `app.licensing.state.compliant_with_obligations`, `app.licensing.state.violations`, `app.licensing.state.undeclared`, `app.licensing.state.invalid_declaration`, `app.licensing.state.no_data`.
6. Persistent E2E spec from first write: `primebrick-fe-v3/src/e2e/versions-panel-licensing.spec.ts`; headed real browser, ephemeral actor via `loginAsTestAdmin`, 5-second evidence budget. It pins en-GB, opens Versions → Installed, reads the real `/api/v1/system/services` wire only to select the expected live fixtures, asserts ai/emailsender badge state and at least one live null row's honest no-data badge, then opens ai detail and asserts MIT/86/86/0/0, and emailsender detail MIT/29/29/0/0.
7. Prova del 9 after GREEN: real browser screenshot/evidence on dev stack showing ai and emailsender badges plus detail counts; DB/wire values are the same live values already censused.

**Explicit non-goals J5:** no license-text accordion (Turn 9 residual), no `/api/v1/modules` projection change, no launcher/nav badge, no BE self-row manifest ingestion, no forced restart of crm/job/webhook.

**Deviation/anomaly already corrected:** the restart-brief sentence claiming the Turn-9 sheet exists in FE was false; the governing plan rows 13/14 and the grep evidence win. This is recorded here rather than silently absorbed.

### TOC/GREEN ledger J5 — implementation and end-user proof closed (2026-12-11)

| item | status | evidence |
|---|---|---|
| FE wire typing | ✅ | `ServiceInfo` now carries `licensing?: LicensingSummary \| null` verbatim in snake_case; no DTO/rename layer (`primebrick-fe-v3/src/lib/api-types.ts`). |
| Badge/list surface | ✅ | VersionsPanel → Installed modules rows expose `versions-installed-licensing-badge`; `ai` renders `Compliant with obligations`, `emailsender` renders `Compliant`, null rows render `No licensing data`. Rows open the already registered `service.record` sheet stacked. |
| Detail surface | ✅ | `ServiceRecordPanel` exposes `service-record-licensing` with state, self license, dependencies checked, packages with obligations, developer assertions, violations; null licensing renders explicit no-data copy. |
| i18n BE ownership | ✅ | two signed immutable seed patches applied locally: `20270103100000_i18n_licensing_service_state.sql` and `20270103110000_i18n_licensing_state_label.sql`; live DB count `98` rows = 14 keys × 7 languages. FE fallback contains English-only `app.licensing.*` copies. |
| Persistent spec RED→GREEN | ✅ | `primebrick-fe-v3/src/e2e/versions-panel-licensing.spec.ts`; final run `1 passed (14.9s)` on real dev stack, headed Chromium project, ephemeral actor. It asserts ai MIT/86/86/0/0 and emailsender MIT/29/29/0/0 plus honest null-row no-data badge. |
| Prova del 9 visual evidence | ✅ | screenshot artifact `primebrick-fe-v3/test-results/versions-panel-licensing-v-ad40e--and-registry-detail-counts-chromium/versions-panel-licensing-badges.png`; real shell screenshot shows `AI Assistants Manager` = `Compliant with obligations`, `Communication Sender` = `Compliant`, `CRM`/`Webhook`/`API Gateway` = `No licensing data` honestly. |
| Typecheck/build gates | ✅ | `pnpm check` in `primebrick-fe-v3`: svelte-check 0 errors/0 warnings, node tsconfig green, check-stringify clean [typed, 296 files], e2e wait-budget clean [120 spec files]. Targeted eslint on all touched FE files: clean. |
| Commits/pushes | ✅ | FE `0c60995d Expose service licensing state in versions panel` pushed; BE `657e0a7 Seed licensing state translations` pushed. Workspace plan commit follows in this same closeout. |
| Residual/non-scope ledger | ✅ | BE `api` self-row ingestion remains a known gap outside J5; license-text/artifact-compliance UX rows 13/14 remain separate pending scope; `/api/v1/modules` discovery projection intentionally unchanged. |

**J5 verdict: GREEN/closed.** The first runtime licensing state surface is live in the real shell, grounded in registry wire data and honest about absent declarations.

### Stop-gate closeout addendum J5 (2026-12-11)

A post-close stop-gate asked for a fresh execution of the persistent spec and an explicit ledger entry. The spec was re-run against the final pushed implementation state:

| item | result | evidence |
|---|---|---|
| persistent licensing E2E rerun | ✅ GREEN | `pnpm exec playwright test src/e2e/versions-panel-licensing.spec.ts --project=chromium --workers=1` → `1 passed (12.5s)` on the real dev stack |
| implementation drift after GREEN | ✅ none | FE/BE repos remain clean at pushed heads `0c60995d` / `657e0a7`; this addendum is workspace-only |
| next step | ▶️ | J5 remains closed. Next licensing work should choose explicitly between the separate Turn-9 artifact-compliance UX rows 13/14 or the ledgered BE self-row ingestion gap; they are not interchangeable scopes. |
