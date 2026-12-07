# Custom `folder-box` icon (single glyph) + Lucide contribution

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
| `primebrick-v3-ui/docs/ai/workflow.md:35-64` | Documentation deep-dive is mandatory before TIC/TOC; docs first, code second. | This plan starts from the governing icon/workflow/upstream docs, then verifies the SVG sources empirically. |
| `primebrick-v3-ui/docs/ai/workflow.md:95-125` | TIC does not modify source; every census/probe belongs to TIC; TOC contains zero discovery. | Naming, collision, donor-geometry and spacing facts are collected now; implementation waits for the user-approved glyph. |
| `primebrick-v3-ui/docs/ai/workflow.md:127-140` | Behavioral verification is written as final persistent specs in canonical locations, never throwaway probes. | The final geometry pin belongs in `primebrick-v3-ui/test/custom-icons.test.ts` and the FE render spec, while the visual preview is the user-decision artifact. |
| `primebrick-v3-ui/docs/ai/workflow.md:142-152` + `primebrick-v3-ui/docs/gitflow.md:1-61` | Every repo touch starts with gitflow audit; commits push immediately; one open work branch; unexpected/orphan branches are STOP. | Audits are clean, but ui is already on `feature/tables-dictionary-icon` and workspace on `feature/nav-virtual-groups-red-specs`; no new branch is created in TIC/preview. Branch choice for implementation is an explicit user decision. |
| `primebrick-v3-ui/docs/ai/workflow.md:170-192` | Every turn re-reads docs, uses definitive tests, is empirical, avoids workarounds, and stops on anomalies. | The stale `table-dictionary` x10.5/x11 drift surfaced during the census is recorded as a blocker-adjacent anomaly instead of being absorbed silently. |
| `primebrick-v3-ui/docs/ai/commit-verification.md:8-33` | Modification turns end in commits; typecheck plus runtime verification; plan updated before commit. | The preview turn commits only the plan/preview bookkeeping; implementation commits happen only after GREEN specs and runtime proof. |
| `primebrick-v3-ui/docs/ai/enforcement-over-verification.md:1-27` | Tests are the second net; behavior should be enforced at construction/lint time. | `folder-box` enters the closed `CUSTOM_ICONS` registry with exact node tuples and collision tests; upstream validity is checked with the upstream lint gates, not by eyeball alone. |
| `primebrick-v3-ui/docs/ai/temp-files.md:22-29` | Temporary artifacts belong in `D:\git\primebrick\temp\` and are cleaned up. | The visual preview HTML lives in `temp/`; no scratch file is created inside project repos. |
| `primebrick-v3-ui/docs/ai/file-operations.md:14-30` | Verify existence/content empirically; never trust editor-open files. | Every cited SVG/test/doc path was read from disk or fetched upstream; editor state is ignored. |
| `primebrick-v3-ui/docs/dev-guide/special-icons.mdx:833-835` | `CUSTOM_ICONS` is the registry for authored lucide-vocabulary glyphs; node tuples are the upstream PR payload; names must never collide with lucide. | `folder-box` is a `CUSTOM_ICONS` candidate and its node tuples must copy verbatim into the upstream payload. |
| `primebrick-fe-v3/docs/dev-guide/components/dynamic-icon.mdx:25-39` | `DynamicIcon` resolves authored registries synchronously before the lucide glob and visibly marks missing names. | End-user proof must render through `DynamicIcon`, not merely inspect source data. |
| `primebrick-workspace/lucide-contrib/CONTRIBUTIONS.md:25-39` | Fork clone, PR payload mirror and in-repo `CUSTOM_ICONS` mirror are the local assets for upstream work. | Payloads must eventually be mirrored under `temp/lucide-pr/` and registered in `CUSTOM_ICONS`. |
| `primebrick-workspace/lucide-contrib/CONTRIBUTIONS.md:53-66` | Upstream status lifecycle and post-merge fallback removal rules. | `folder-box` stays local until upstream ships the same name; the no-collision test then forces removal of the fallback. |
| `primebrick-workspace/ai-plans/lucide-contrib-upstream-remediation.md:33-48` | Current upstream template/specification/metadata lessons and maintainer rejection evidence. | The new icon is designed against the current upstream rules from the start; no stale template or under-credited metadata. |
| `primebrick-workspace/ai-plans/lucide-contrib-upstream-remediation.md:58-70` | Windows validation caveats, exact changed-icon lint procedure, visual user-geometry gate, validated upstream submissions. | Validation must target only changed icons after formatting; bare `pnpm optimize` is forbidden; geometry requires explicit user approval before implementation/PR. |
| https://lucide.dev/contribute/icons/specification#spacing | Distinct elements must have at least 2px visual separation. | The unscaled scan/file cube is too large for the folder cavity; candidates must be measured, not assumed. |
| https://lucide.dev/contribute/icons/specification#pixel-alignment + #shared-geometry | Grid alignment is preferred, but off-grid geometry is allowed for recognizable geometry/visual quality; shared elements should reuse established geometry. | The scan/file cube geometry is the donor, scaled only as needed to satisfy spacing and visual density. |
| https://lucide.dev/contribute/icons/naming-conventions#_3-name-icons-for-what-they-depict + #_7-order-elements-by-size | Names describe the depicted shape and order larger elements first. | `folder-box` is shape-first: a folder containing a smaller box; lowercase kebab-case, larger folder first. |
| https://lucide.dev/contribute/icons/code-conventions#allowed-elements + #validation | Only simple SVG shapes; no transforms/fills/explicit strokes/use; run icon/SVG/JSON lint gates. | The final upstream SVG must bake all scale/translation into path data and pass the upstream validators. |
| https://lucide.dev/contribute/icons/metadata-conventions#contributor-rules + #reusing-metadata-extends-and-group | Based-on icons carry all contributors from all base icons; `$extends` is for the base icon and must not duplicate inherited values. | Metadata must credit `folder` plus cube-donor contributors and use `$extends:folder` carefully. |
| **TOC re-read 2026-12-07** — `primebrick-v3-ui/docs/ai/workflow.md:35-61` | Before TOC the governing docs must be re-read; doc-vs-plan conflict stops execution. | This turn re-read ui/fe/upstream docs before source edits. |
| **TOC re-read 2026-12-07** — `primebrick-v3-ui/docs/ai/workflow.md:127-152` | Verification lands as final persistent specs; gitflow audit and immediate push are mandatory. | RED specs go into canonical ui/FE test files before implementation; audits run before repo work. |
| **TOC re-read 2026-12-07** — `primebrick-v3-ui/docs/ai/commit-verification.md:8-33` | Every modification turn commits; typecheck plus runtime verification; plan updated before commit. | No implementation commit before GREEN + browser proof bookkeeping. |
| **TOC re-read 2026-12-07** — `primebrick-v3-ui/docs/ai/dev-server.md:67-85` | UI has no watch build; rebuild `dist/` explicitly with `pnpm build`; generated docs drift is STOP/report. | The stale ignored dist must be rebuilt deliberately after source implementation, and generated-doc drift inspected. |
| **TOC re-read 2026-12-07** — `primebrick-v3-ui/docs/gitflow.md:5-10,42-49,85-89` | Commit⇒push; audit open branches; do not ask to commit on an existing feature branch. | UI implementation continues on the already-open `feature/tables-dictionary-icon` branch. |
| **TOC re-read 2026-12-07** — `primebrick-v3-ui/docs/dev-guide/special-icons.mdx:833-835,891` | `CUSTOM_ICONS` tuples are the upstream payload and must never collide with lucide names. | `folder-box` is added exactly once in that registry and pinned verbatim in the persistent test. |
| **TOC re-read 2026-12-07** — `primebrick-fe-v3/docs/dev-guide/components/dynamic-icon.mdx:25-39` | `DynamicIcon` resolution order and missing-marker behavior are the user-visible contract. | FE render spec and browser proof must exercise `DynamicIcon`, not raw registry data. |
| **TOC re-read 2026-12-07** — `primebrick-fe-v3/docs/ai/e2e-browser-session.md:12-25,40-55,79-96` | Browser proof is headed/persistent, reuses the real session, and FE probes use `localhost` because IPv4 127.0.0.1 can fail. | Prova del 9 uses the real dev stack/browser, `http://localhost:5173`, with observed rendered output. |
| **TOC re-read 2026-12-07** — `temp/lucide-fork/docs/contribute/icons/specification.md:20-24,42-48,76-89` | 1px safe zone and 2px visual separation are musts; pixel alignment/shared geometry are strong shoulds. | BR100S already measured compliant; upstream SVG must preserve those exact properties. |
| **TOC re-read 2026-12-07** — `temp/lucide-fork/docs/contribute/icons/design-principles.md:312-350` | Reuse base icons/elements exactly where possible; keep modifier placement and size consistent. | Final payload reuses `folder-clock`'s interrupted folder and the scan/file cube verbatim. |
| **TOC re-read 2026-12-07** — `temp/lucide-fork/docs/contribute/icons/naming-conventions.md:56-59,80-83,106-110,158-161` | lowercase kebab-case; depict shape, group-variant naming, larger element first. | `folder-box` remains the compliant name. |
| **TOC re-read 2026-12-07** — `temp/lucide-fork/docs/contribute/icons/code-conventions.md:35-50,59-91` | Only simple shapes/attrs; no transforms/fills/explicit strokes/use; validate SVG+JSON. | Upstream payload is baked path data only and must pass `lint:icons`/`lint:json:icons`/`checkIcons`. |
| **TOC re-read 2026-12-07** — `temp/lucide-fork/docs/contribute/icons/metadata-conventions/index.md:50-58,60-81,87-108,138-166,174-206` | Contributors from all base icons; concise -ing use cases; lowercase non-name tags; `$extends` ordering/no duplicates; validation gates. | `folder-box.json` must credit folder + cube donors and use compliant metadata. |
| **TOC re-read 2026-12-07** — `temp/lucide-fork/.github/pull_request_template.md:18-24,35-61` | Icon PR needs real use cases, base-icon credits, design checklist, collision/optimization statements, existing-PR check. | PR body is prepared from the current template, not memory. |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-07 13:05 UTC | doc pass across workspace/ui/fe + upstream lucide docs | ✅ done | receipts above | use these as gates for design/preview |
| 2026-12-07 13:10 UTC | `bun ../primebrick-v3-sdk/tools/gitflow.ts audit` in ui + workspace | ✅ clean, with open branches | ui: `feature/tables-dictionary-icon`; workspace: `feature/nav-virtual-groups-red-specs`; both clean/synced | branch decision required before implementation |
| 2026-12-07 13:20 UTC | upstream raw SVG fetch (`folder`, `folder-code`, `folder-search-2`, `scan-box`, `file-box`) + `folder-box` probe | ✅ done | current upstream base SVGs match the local fork copies; `icons/folder-box.svg` returns 404 | no upstream name collision in current `main` |
| 2026-12-07 13:21 UTC | GitHub PR search `repo:lucide-icons/lucide folder-box in:title type:pr` | ✅ done | `total_count 0` | no competing upstream PR found |
| 2026-12-07 13:24 UTC | donor geometry census in `temp/lucide-fork/icons` | ✅ done | `folder.svg:12`; `folder-code.svg:12-14`; `folder-search-2.svg:12-14`; `scan-box.svg:12,17-18`; `file-box.svg:14-16` | scan-box and file-box carry the same cube translated; scan-box is the centered donor |
| 2026-12-07 13:28 UTC | local collision census | ✅ done | no `folder-box` in `temp/lucide-fork/icons`, pinned `@lucide/svelte` dist, ui src/test/docs, or `lucide-contrib` | name slot is free locally |
| 2026-12-07 13:30 UTC | adjacent drift check while reading icon tests | ⚠️ anomaly recorded, not silently absorbed | ui source has `table-dictionary` x11 (`primebrick-v3-ui/src/lib/icons/custom-icons.ts:52-60`) while ignored local `dist/icons/custom-icons.js` still has x10.5; FE render spec also still expects x10.5 (`primebrick-fe-v3/src/lib/__tests__/dynamic-icon-custom.test.ts:19-23`) | reconcile the stale FE spec/dist before any ui dist rebuild or final GREEN implementation verification |
| 2026-12-07 13:33 UTC | plan created | ✅ done | this file | build user-decision preview artifact |
| 2026-12-07 13:37 UTC | preview artifact written in temp | ✅ done | `temp/folder-box-preview.html`; node static server on `127.0.0.1:8327` returned HTTP 200 with the exact file size | render in browser and measure candidates |
| 2026-12-07 13:39 UTC | first visual inspection + spacing iteration | ✅ done | unscaled C0 visibly collided/crowded; S57 estimated visible gap 1.86px (<2); strict compliant maximum derived as S54 (estimated 2.03px); preview updated live | compare S54/S52/S47/S57L with user |
| 2026-12-07 13:40 UTC | Playwright browser verification | ✅ done | full-page screenshot `temp/folder-box-preview.png`; 57 SVGs rendered; candidates C0/S57/S54/S52/S47/S57L present; console errors 0; browser-measured donor bbox x7–17/y6.5–17.5 center (12,12) | user geometry decision |
| 2026-12-07 15:42 UTC | user review of centered candidates | ⚠️ design rejected, new direction given | user: “terribili, il box a 24 px nemmeno si capisce”; user proposes bottom-right placement “tipo folder-cog”; branch decision: continue existing icon branch | pivot preview to bottom-right structural variants before any implementation |
| 2026-12-07 15:45 UTC | bottom-right preview artifact written | ✅ done | `temp/folder-box-preview-v2.html`; same node static server on `127.0.0.1:8327` returned HTTP 200 | browser render + measurement |
| 2026-12-07 15:47 UTC | bottom-right Playwright verification | ✅ done | full-page screenshot `temp/folder-box-preview-v2.png`; 46 SVGs rendered; candidates BR65/BR75/BR85/BR100/BR100L/BR85F present; console errors 0 | user chooses exact bottom-right scale/position |
| 2026-12-07 15:57 UTC | user delegation on variant choice | ✅ decision rule changed | user: valid candidates are 85/100/100L, “devi guardare le specifiche, non sono io a decidere” | choose objectively against upstream spec/precedent, then record exact geometry |
| 2026-12-07 16:05 UTC | spec-driven geometry analysis | ✅ done | BR85 rejected: scaled donor breaks reuse/corner-radius/density/pixel-grid rules; BR100L rejected: arbitrary off-grid translation and noncanonical bottom-right anchoring; BR100 corrected to BR100S passes | exact BR100S geometry becomes the approved design basis |
| 2026-12-07 16:08 UTC | BR100S empirical validation | ✅ done | `temp/folder-box-preview-v2-spec.png`; 0 console errors; minimum estimated visual gap folder↔cube 2.835px (>2); stroke outer edge keeps exactly 1px canvas safe zone; alpha coverage 0.3049 vs folder-clock 0.298/file-box 0.334 | plan update; no source implementation before explicit `PROCEED` |
| 2026-12-07 16:22 UTC | user execution authorization | ✅ TOC authorized | user: “fase toc, aggiungi icona in UI lib e manda upstream pr a lucide, prima fai partire i check svg…” | start TOC wrapper: fresh receipts → audit → RED → implementation → GREEN/prova → upstream checks/PR |
| 2026-12-07 16:35 UTC | TOC doc re-read | ✅ done | fresh DOC RECEIPTS rows above cite ui/fe/upstream doc:line evidence | update plan before any source edit |
| 2026-12-07 16:38 UTC | gitflow audit before repo work | ✅ clean, with branch-state caveat | ui `feature/tables-dictionary-icon` clean/synced; FE `feature/nav-virtual-groups-red-specs` audit clean but had unrelated uncommitted e2e nav state earlier — not touched or committed; current FE diff is only the targeted spec file | reconcile x10.5/x11, then RED specs |
| 2026-12-07 16:31 UTC | RED specs before implementation | ✅ confirmed RED for the right reasons | ui `pnpm vitest run test/custom-icons.test.ts`: 2 failed / 10 passed, `FOLDER_BOX_NODES` undefined; FE `pnpm vitest run src/lib/__tests__/dynamic-icon-custom.test.ts`: 2 failed / 2 passed, stale-dist x10.5 plus missing `folder-box` marker | implement exact frozen tuples only |
| 2026-12-07 16:34 UTC | ui implementation + targeted GREEN | ✅ done | `src/lib/icons/custom-icons.ts` now carries exact BR100S `FOLDER_BOX_NODES` and registry entry; ui `pnpm vitest run test/custom-icons.test.ts` 12/12 passed | typecheck/build dist |
| 2026-12-07 16:35 UTC | ui typecheck/build | ✅ done | `pnpm check`: 0 errors/0 warnings; `pnpm build`: standards clean, sveld 158/158, svelte-package + fix-vendor-depth completed; rebuilt dist probes show `M11 3v18` and `folder-box` | FE render verification |
| 2026-12-07 16:37 UTC | FE targeted render spec | ✅ done | `pnpm vitest run src/lib/__tests__/dynamic-icon-custom.test.ts`: 4/4 passed in 52.49s; x11 drift resolved through rebuilt ui dist and corrected expectation | browser prova del 9 |
| 2026-12-07 16:40 UTC | prova del 9 on real dev stack | ✅ done | dev server already listening on 5173; real page `http://localhost:5173/`; mounted source `DynamicIcon` through Vite/Svelte runtime at 16/20/24/32/48px; DOM returned 5 SVGs × 4 exact paths with lucide chrome; screenshot `temp/folder-box-runtime-proof.png`; console errors are unrelated expired-session 401s, no icon warning/missing marker | update rows 5–9 and commit ui/FE selectively |
| 2026-12-07 16:46 UTC | upstream collision re-probe + branch prep | ✅ done | fetched upstream/main e284334d (2026-12-07); `icons/folder-box.svg/json` absent; GitHub search `repo:lucide-icons/lucide folder-box in:title type:pr` total_count 0; fork branch `feat/folder-box` created from current upstream/main | write payload and run upstream gates before PR |
| 2026-12-07 16:48 UTC | upstream SVG/metadata validation first pass | ⚠️ mandatory optimizer rewrite found | targeted eslint rejected the cube-body path serialization and emitted the optimized equivalent; prettier also required formatting. Geometry unchanged: relative arc endpoint is still (12,14.744). JSON eslint, cspell, and `pnpm checkIcons` otherwise clean | sync local tuple serialization, then revalidate all gates |
| 2026-12-07 16:52 UTC | optimizer serialization sync in ui/FE | ✅ GREEN | RED confirmed ui 1 failed/11 passed after changing the pinned expectation; source updated to optimized path only; ui vitest 12/12, svelte-check 0/0, standards clean, sveld 158/158, build completed; FE vitest 4/4 and check:types 0/0 | commit serialization sync; finish upstream branch/PR |
| 2026-12-07 16:56 UTC | upstream changed-icon gates final | ✅ GREEN | `pnpm exec prettier icons/folder-box.svg icons/folder-box.json --check`; `pnpm exec eslint icons/folder-box.svg icons/folder-box.json`; `pnpm exec cspell --no-progress icons/folder-box.json`; `pnpm checkIcons` all pass. Payload SVG paths all present verbatim in ui `FOLDER_BOX_NODES`. Commit hook additionally ran optimizeStagedSvgs/prettier/eslint/cspell/checkIcons successfully | push branch and open PR |
| 2026-12-07 16:59 UTC | upstream PR creation | ✅ PR opened | PR #5400 `https://github.com/lucide-icons/lucide/pull/5400` open, head `michaelsogos:feat/folder-box` @ ff81802d, exactly two added files (`icons/folder-box.svg/json`); API body has current template and automatic icon preview; initial checks PR Title Lint/Generate PR Title/triage/Icon Preview/Metadata Suggestions all success, zero issue comments | bookkeeping + docs proposal |
| 2026-12-07 17:02 UTC | contribution bookkeeping | ✅ done | payload mirrored in `temp/lucide-pr/folder-box.svg/json`, body in `temp/lucide-pr/bodies/folder-box.md`, request metadata in `folder-box-pr-body.json`; `lucide-contrib/CONTRIBUTIONS.md` submission row/history/local mirror updated | commit ledger/bookkeeping |
| 2026-12-07 17:08 UTC | governed docs update | ✅ approved + verified | user approved the exact proposed block; inserted `folder-box` catalog entry after `tables-dictionary` in `special-icons.mdx` with 5 rendered sizes × 4 paths; structural probe 5 SVG/20 path/16-48 sizes correct; ui `pnpm check` 0 errors/0 warnings | final commits; upstream review watch is external follow-up |

## Status: 🟠 WIP — Plan date: 2026-12-07 13:33 UTC / 14:33 CET · session 2026-12-07 (implementation, docs and submission complete; upstream PR #5400 open awaiting maintainer review)

| # | Task (detail level — one row per task, not per topic) | Status | When | Notes |
|---|--------------------------------------------------------|--------|------|-------|
| 1 | TIC doc pass: workspace/ui/fe workflow, icon registries, temp-file/gitflow/commit rules, upstream lucide specification/naming/SVG/metadata docs | ✅ done | 2026-12-07 | receipts above |
| 2 | TIC empirical census: current upstream base SVGs, donor cube equivalence, name collision (upstream file, upstream PRs, pinned package, local registry) | ✅ done | 2026-12-07 | Part A; `folder-box` slot is free |
| 3 | TOC-preview only: build a browser preview in `temp/` comparing control + scaled cube candidates inside the verbatim folder at 16/20/24/32/48px, with light/dark/nav-like context | ✅ done | 2026-12-07 | `temp/folder-box-preview.html` + `temp/folder-box-preview.png`; served at `http://127.0.0.1:8327/folder-box-preview.html`; Playwright-verified 57 SVGs, 6 candidates, 0 console errors; no source implementation |
| 4 | USER DECISION: pick geometry variant (or request another scale/position); also decide implementation branch because ui already has `feature/tables-dictionary-icon` open | ✅ done | 2026-12-07 | branch decided: continue existing icon branch; user rejected centered variants and delegated exact bottom-right choice to spec compliance; spec analysis selects BR100S (exact donor cube + exact `folder-clock` interruption). Explicit `PROCEED` still required before RED/source implementation |
| 5 | RED definitive persistent spec before implementation: exact approved `FOLDER_BOX_NODES` tuple + no-collision/grid contract in `primebrick-v3-ui/test/custom-icons.test.ts`; FE `DynamicIcon` render expectation updated in the same RED step | ✅ done | 2026-12-07 | RED confirmed before implementation: ui 2 failed/10 passed (`FOLDER_BOX_NODES` undefined); FE 2 failed/2 passed (stale x10.5 + missing folder-box marker) |
| 6 | Reconcile adjacent `table-dictionary` drift surfaced in TIC: FE render spec/comment x10.5 → approved x11 and rebuild ignored ui dist so runtime proof cannot accidentally pass on stale artifacts | ✅ done | 2026-12-07 | FE expectation corrected to approved x11; ui dist rebuilt deliberately; dist probe now shows `M11 3v18`, so stale-artifact trap is closed |
| 7 | Implement approved glyph in `primebrick-v3-ui/src/lib/icons/custom-icons.ts` as `FOLDER_BOX_NODES` + `CUSTOM_ICONS['folder-box']`; keep tuples verbatim contribution payload | ✅ done | 2026-12-07 | exact BR100S tuples transcribed without redesign; implementation diff is +15 lines only after preserving the file's legacy mixed-EOL bytes |
| 8 | GREEN verification in-session: ui `pnpm check`, targeted vitest, `pnpm build`; FE targeted `DynamicIcon` render spec; zero stale artifact influence | ✅ done | 2026-12-07 | ui vitest 12/12; svelte-check 0/0; standards clean; sveld 158/158; build completed; FE vitest 4/4 |
| 9 | Prova del 9 end-user: render `folder-box` through real `DynamicIcon` at user-visible sizes in browser/real stack and inspect the result visually | ✅ done | 2026-12-07 | real dev server `http://localhost:5173/`; source `DynamicIcon` mounted through Vite/Svelte at 16/20/24/32/48px; 5 SVGs × 4 exact paths; visual screenshot `temp/folder-box-runtime-proof.png`; unrelated expired-session 401s only |
| 10 | Upstream payload: branch in `michaelsogos/lucide`, baked SVG without transforms, compliant JSON metadata/contributors, changed-icon-only lint validation (`lint:icons`, `lint:svg:icons`, `lint:json:icons`, `checkIcons`) | ✅ done | 2026-12-07 | branch `feat/folder-box` from upstream/main e284334d; mandatory optimizer serialization applied; targeted prettier/eslint/cspell/checkIcons green; commit ff81802d pushed |
| 11 | Upstream PR using current template + bookkeeping in `primebrick-workspace/lucide-contrib/CONTRIBUTIONS.md` and payload mirror under `temp/lucide-pr/` | ✅ done | 2026-12-07 | PR #5400 open with exactly two added files; initial upstream checks green (title/triage/icon preview/metadata suggestions); bookkeeping and payload mirror updated |
| 12 | Docs reconciliation after implementation approval: update the custom-icons section in ui docs and correct the resolution-order sentence if still contradictory; propose exact text before editing docs | ✅ done | 2026-12-07 | exact block proposed in `temp/folder-box-docs-proposal.md`, user-approved, inserted after `tables-dictionary`; resolution-order sentence was already correct, so no corrective edit needed |
| 13 | TOC-preview pivot: bottom-right cube placement in the `folder-cog`/`file-box` construction language, with folder outline interruptions and larger donor-cube scales; browser preview + measurements before any implementation | ✅ done | 2026-12-07 | `temp/folder-box-preview-v2.html` + `.png`; Playwright 46 SVGs, 6 candidates, 0 console errors; BR75/BR85/BR100 are the user-decision shortlist |

<!-- Status values: ✅ done · ⏳ not done · ⏳ partial · 🚫 dropped.
     Update this table every session that touches the plan. -->

---

## Part A — TIC findings (evidence, no memory)

### A.1 Name verdict — `folder-box` is available and shape-compliant

Empirical checks:

- upstream `main` has no `icons/folder-box.svg` — raw GitHub probe returned 404;
- upstream PR search `repo:lucide-icons/lucide folder-box in:title type:pr` returned `total_count 0`;
- pinned `@lucide/svelte` 1.70.0 has no `folder-box` module;
- no local references exist in `primebrick-v3-ui`, `primebrick-workspace/lucide-contrib`, or ai-plans.

Naming rule application: the icon depicts a **folder** containing a smaller
**box**. The name is lowercase kebab-case, shape-first rather than use-case
first, and orders the larger/container element first: `folder-box`.

### A.2 Base folder and inner-element placement precedent

`folder.svg:12` is the base outline:

```svg
<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
```

`folder-code.svg:12-14` keeps that same folder outline and places the inner
code chevrons in the central cavity, spanning approximately x8–16 / y10.5–15.5.

`folder-search-2.svg:12-14` likewise keeps the outline and places the search
circle/handle in approximately x9–15 / y10–16.

Conclusion: the usable centerline budget for a central inner element is the
same vertical band — about y10–16 — preserving roughly 4u centerline distance
(therefore about 2px visible separation with 2px strokes) from the folder's
top/bottom boundaries.

### A.3 Donor cube — scan-box and file-box are the same cube under translation

`scan-box.svg:12,17-18` carries the centered cube:

```svg
<path d="M12 12v5.5" />
<path d="M7.264 9.252 12 12l4.737-2.748" />
<path d="M7.995 8.514A2 2 0 007 10.244v3.516a2 2 0 00.996 1.73l3 1.74a2 2 0 002.008 0l3-1.74A2 2 0 0017 13.76v-3.517a2 2 0 00-.995-1.73l-3-1.742a2 2 0 00-1.892-.064z" />
```

`file-box.svg:14-16` carries the same three cube paths translated by
`(-5,+4.5)`:

- `7.264 → 2.264`, `12 → 7`, `16.737 → 11.737` on x;
- `9.252 → 13.752`, `12 → 16.5`, vertical end `17.5 → 22` on y.

Therefore there is no design fork between the two donors: `scan-box` is the
canonical centered copy; `file-box` proves upstream already reuses the same
cube by translation inside a container glyph.

### A.4 Spacing problem — the donor cube cannot be inserted unscaled

The browser-measured scan/file cube bbox is x7–17 / y6.5–17.5 before
considering stroke width (Playwright `getBBox()`, center exactly `(12,12)`).
Inside the folder, the bottom folder centerline is y20. An unscaled cube bottom
at y17.5 leaves only 2.5u centerline distance, i.e. about 0.5px visible
separation after two 2px strokes — below Lucide's mandatory 2px visual
separation. The top also enters the folder's tab/top-edge zone: estimated
visible top gap is negative (−1.5px against the y6 top/right boundary model).

Conclusion: the correct construction is **not** a verbatim unscaled insert.
The cube must be uniformly scaled down and baked into path data (no SVG
`transform` in the final upstream payload). Scale/position is exactly what the
preview must decide visually. Strict centerline budgeting says the largest
fully compliant centered cube must fit y10–16; because the donor bbox is 11u
high, that ceiling is scale `6/11 ≈ 54.5%`. The preview therefore includes
S54 as the maximal strict-fit candidate.

### A.5 Preview candidates

All candidates use the verbatim upstream `folder` outline and the scan-box
cube geometry. Preview transforms are only a visualization convenience;
final implementation will bake coordinates into plain path data.

| id | construction | intent |
|---|---|---|
| C0 | unscaled scan cube, centered as in scan-box | control — visibly too large/cramped; measured estimated gaps −1.50px top / 0.50px bottom |
| S57 | uniform 57% scale, cube bbox centered at (12,13) | visually strong oversized probe; measured estimated gaps 1.86px top/bottom, just below the 2px rule |
| S54 | uniform 54% scale, centered at (12,13) | maximal strict fit; measured estimated gaps 2.03px top/bottom — the compliant-size ceiling candidate |
| S52 | uniform 52% scale, centered at (12,13) | safer visual separation/density; measured estimated gaps 2.14px top/bottom |
| S47 | uniform 47% scale, centered at (12,13) | smallest plausible candidate — recognition stress-test at 16px; measured gaps 2.41px |
| S57L | uniform 57% scale, optical center lowered to (12,13.35) | lower optical placement probe; measured gaps 2.21px top / 1.51px bottom, so bottom violates the strict budget |

### A.6 Adjacent anomaly recorded (not part of the glyph design)

While reading the icon specs, ui source was found at the approved x11
`table-dictionary` geometry (`primebrick-v3-ui/src/lib/icons/custom-icons.ts:52-60`),
but the ignored local ui `dist` artifact and the FE render spec still carry
x10.5 (`primebrick-fe-v3/src/lib/__tests__/dynamic-icon-custom.test.ts:19-23`).
This does not change `folder-box` design, but it makes any future GREEN proof
untrustworthy if the test accidentally passes against stale dist. Row 6 is
therefore a prerequisite before final implementation verification.

### A.7 GitFlow state

- `primebrick-v3-ui`: audit clean; current branch `feature/tables-dictionary-icon` (open, synced).
- `primebrick-workspace`: audit clean; current branch `feature/nav-virtual-groups-red-specs` (open, synced).
- No branch is created for TIC/preview.
- User decision at 15:42 UTC: continue the existing icon branch (`feature/tables-dictionary-icon`) for implementation.

### A.8 Bottom-right pivot — user-proposed structural solution

The centered candidates failed the real 24px legibility gate. The user proposed
bottom-right placement in the `folder-cog` language. This is structurally
consistent with upstream: bottom-right folder modifiers use an interrupted
folder outline instead of squeezing the modifier into the central cavity.
`file-box` additionally proves that the same cube can be integrated into a
container glyph at donor scale.

Preview artifact: `temp/folder-box-preview-v2.html` served at
`http://127.0.0.1:8327/folder-box-preview-v2.html`; screenshot
`temp/folder-box-preview-v2.png`. Browser verification rendered 46 SVGs with
zero console errors.

| id | construction | measured cube bbox | design read |
|---|---|---|---|
| BR65 | 65% donor scale, center (17.7,16.4), standard interruption | 6.50×7.15, x14.45–20.95, y12.82–19.98 | small control; still risks illegibility |
| BR75 | 75% donor scale, center (17.75,16.5), standard interruption | 7.50×8.25, x14–21.5, y12.37–20.63 | smallest plausible readable candidate; most folder-preserving |
| BR85 | 85% donor scale, center (17.75,16.55), more open interruption | 8.50×9.35, x13.5–22, y11.87–21.23 | stronger cube readability while still visibly a folder |
| BR100 | verbatim donor scale, center (17,16.5), max-open interruption | 10×11, x12–22, y11–22 | maximum readability; modifier dominates the composition |
| BR100L | verbatim donor scale, center (16.8,16.3), max-open interruption | 10×11, x11.8–21.8, y10.8–21.8 | same scale, slightly more inside the folder silhouette |
| BR85F | BR85 over full untruncated folder | 8.50×9.35 | overlap control; proves the interruption is necessary |

Agent visual read, not approval: BR75 is the balanced `folder-cog`-like
construction, BR85 is the likely readability/balance sweet spot, BR100 is the
maximum-legibility but folder-dominant option. The user then narrowed the
valid field to BR85/BR100/BR100L and delegated the final choice to spec
compliance.

### A.9 Spec-driven final geometry decision — BR100S

The spec-compliant winner is **BR100S**, a corrected BR100: exact donor cube at
100% translated `(+5,+4.5)` plus the exact modern interrupted-folder
construction already upstream in `folder-clock`.

Decision matrix:

| candidate | verdict | objective reason |
|---|---|---|
| BR85 | ❌ rejected | Scaling the donor to 85% violates the “reuse established shapes without change” rule; the accepted 2px cube corner radii would become 1.7px even though the scaled cube is still ≥8px wide and should retain 2px radii; inner gaps shrink and density increases; generated coordinates move off the pixel grid. Its first `more-open` interruption also measured only 1.526px estimated visual gap, below the required 2px. |
| BR100L | ❌ rejected | Keeps donor scale but uses an arbitrary `(+4.8,+4.3)` translation: off-grid/non-established coordinates and no canonical bottom-right anchoring. It leaves the cube at x21.8/y21.8 instead of the x22/y22 centerline anchor used by bottom-right modifiers such as `folder-clock`, `folder-lock`, and `folder-sync`. |
| BR100S | ✅ selected | Reuses the exact scan/file cube geometry without scale redesign, translated `(+5,+4.5)` — the horizontal counterpart of upstream `file-box`; reuses the exact modern `folder-clock` interrupted outline; coordinates are already upstream-established; stroke centerlines max at x22/y22 so outer stroke edges keep exactly 1px canvas safe zone. |

Empirical validation in browser:

- Minimum sampled centerline distance folder↔cube: **4.835px**, therefore
  estimated visual gap **2.835px** after subtracting two 1px stroke radii —
  passes the required 2px visual separation.
- Closest sampled points: folder `(22,8)`, cube approximately
  `(19.581,12.186)`; no overlap or abrupt cut.
- Ink/alpha coverage at 24px: **0.3049**, versus `folder-clock` **0.298** and
  `file-box` **0.334**; the composition is heavy like established composite
  icons but not an outlier. (`circle` 0.217 and `square` 0.238 are simpler base
  references.)
- Browser preview `temp/folder-box-preview-v2-spec.png` rendered with zero
  console errors.

Exact geometry to transcribe in TOC, in upstream ordering style:

```ts
const FOLDER_BOX_NODES = [
  ['path', { d: 'M7 20H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2' }],
  ['path', { d: 'M12.264 13.752 17 16.5l4.737-2.748' }],
  ['path', { d: 'M12.995 13.014A2 2 0 0012 14.744v3.516a2 2 0 00.996 1.73l3 1.74a2 2 0 002.008 0l3-1.74A2 2 0 0022 18.26v-3.517a2 2 0 00-.995-1.73l-3-1.742a2 2 0 00-1.892-.064z' }],
  ['path', { d: 'M17 16.5V22' }],
] as const;
```

No transforms are allowed in the final SVG; the tuples above are already baked.

---

## Part B — Definitive end-user RED spec (before implementation)

The implementation is correct only when all of these end-user-visible facts
are true:

1. `<DynamicIcon name="folder-box">` renders one synchronous SVG (no missing-icon
   marker) with `viewBox="0 0 24 24"`, `fill="none"`, `stroke="currentColor"`,
   `stroke-width="2"`, round caps/joins, and inherits host color/size classes.
2. The rendered geometry is the approved bottom-right construction: an
   interrupted folder outline in the `folder-cog`/`file-box` family plus one
   isometric box derived from the scan/file cube geometry approved in row 4.
   Exact node tuples are pinned in `primebrick-v3-ui/test/custom-icons.test.ts`.
3. At 16px and 24px the box remains recognizable as a cube; at 16/20/24/32/48px
   it reads as a bottom-right element of a folder, not as an accidental overlap.
   Interruptions are deliberate and measured; the composition keeps Lucide's
   canvas-edge clearance and visual-separation rules wherever elements remain
   distinct.
4. `folder-box` has zero collision with pinned `@lucide/svelte` names; the
   persistent no-collision registry test covers it.
5. UI unit geometry spec, UI typecheck/build, and FE `DynamicIcon` render spec
   are GREEN in the implementation session. The x10.5/x11 stale-artifact trap
   in row 6 is resolved first.
6. The browser proof shows the icon as the end user sees it through real
   `DynamicIcon` rendering — not a source-only assertion.
7. The upstream payload is the same geometry as `CUSTOM_ICONS`, baked without
   transforms, with compliant metadata and all base contributors; upstream
   changed-icon validation passes before PR submission.

## Part C — Implementation sketch after user approval (TOC transcription, not discovery)

1. Transcribe the exact baked `FOLDER_BOX_NODES` tuple from A.9 without
   redesigning geometry or reintroducing transforms. Ordering is already
   upstream-style: interrupted folder first, cube paths after, matching
   bottom-right composite icons and `file-box` cube suborder.
2. Add `FOLDER_BOX_NODES` and `CUSTOM_ICONS['folder-box']` in
   `primebrick-v3-ui/src/lib/icons/custom-icons.ts` with a concise design
   comment naming the donor and approved scale/position.
3. Add the exact tuple pin and coordinate-grid exception policy in
   `primebrick-v3-ui/test/custom-icons.test.ts`; add the FE render block in
   `primebrick-fe-v3/src/lib/__tests__/dynamic-icon-custom.test.ts`.
4. Update `special-icons.mdx` only after proposing the exact docs text and
   receiving approval, because repo docs are governed.
5. Upstream metadata draft (to validate, not final before review):
   - contributors: `michaelsogos` + all contributors from `folder` and the
     cube donor (`folder`: colebemis, csandman, ericfennis, karsa-mistmere;
     `scan-box`: wojtekmaj, ericfennis, karsa-mistmere — deduplicated);
   - tags: `$extends:folder` first, then cube/box/3d/model/package concepts
     without repeating `folder` or `box` name parts as literal tags;
   - categories: `$extends:folder` plus design/development only if justified
     by comparison with `file-box`/`scan-box` metadata.

---

> **Lifecycle rules**: plans live here; only fully-done plans move to
> `COMPLETED/` (one-way archive — nothing inside is ever revisited).
> Drift (unresolved tasks/notes) MUST be re-homed to an open plan before
> archiving. See `PLAN-CONVENTIONS.md` — it is the normative doc.
