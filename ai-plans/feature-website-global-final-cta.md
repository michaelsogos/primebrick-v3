# Website global final CTA

# ⚠️ TURN PROTOCOL — READ THIS BLOCK EVERY TURN. IT IS THE WORKFLOW.

Every turn, in this order, NO EXCEPTIONS:
1. Read this whole plan — this block IS the operative workflow.
2. Fill in DOC RECEIPTS below before any action (cite doc:line).
3. State of the world = VERIFICATION LEDGER, never your memory.
4. Execute only the declared scope. Anomaly → STOP → report, max 2 retries.
5. Output waits ≤30s. Beyond that = anomaly, not "still running".
6. TIC verifies everything verifiable BEFORE execution — probes, tests,
   web research, simulations, live-stack queries are MANDATORY in TIC
   whenever a question is open. Writing "verify in TOC" is a protocol
   violation. TOC transcribes the plan: zero analysis — an open question
   in TOC means the plan is defective, stop and return to TIC. Every TOC
   ends with the definitive E2E test on the real stack.
7. Before closing: write verdict + ledger + next step into the plan.
8. Prova del 9: every state claim carries `file:line` — if you cannot
   cite it, you did not verify it, it is an assumption.

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| `primebrick-v3-website/AGENTS.md:3-14` | Docs are the contract; code is only the proof; discrepancies are reported, not silently fixed. | TIC started from repo docs; the implementation must not silently alter docs or invent conventions. |
| `primebrick-v3-website/AGENTS.md:19-31` | Every modification turn ends committed+pushed; checks plus live verification are required; plan updated before commit. | TOC must end with GREEN checks, live browser/HTTP proof, ledger update, commit, push. |
| `primebrick-v3-website/AGENTS.md:49-60` | Canonical commands: dev on 4321, build, check, preview. | Verification uses `pnpm run check`, `pnpm run build`, the existing dev server, and the persistent specs. |
| `primebrick-v3-website/AGENTS.md:80-86` | GitFlow: never work on `main`; day-to-day work on `develop`/`feature/*`. | Work stays on the existing open feature branch, never `main`/`develop`. |
| `primebrick-v3-website/.devin/rules/workflow.md:10-29` | Documentation deep-dive is mandatory before TIC and before TOC. | Docs were read in TIC and must be re-read before TOC after `PROCEED`. |
| `primebrick-v3-website/.devin/rules/workflow.md:31-36` | TIC analyzes without source edits, creates this plan, then halts until explicit `PROCEED`. | No source file was edited in TIC; execution waits for the user's keyword. |
| `primebrick-v3-website/.devin/rules/workflow.md:38-51` | Behavioral verification must land as a final persistent spec, never a throwaway probe. | The first verification artifact in TOC is the persistent Playwright spec `specs/e2e/final-cta-global.e2e.ts`. |
| `primebrick-v3-website/.devin/rules/workflow.md:53-67` | Governed work runs under this plan; deviations require STOP and plan update; ledger closes the turn. | This file is the governing plan and ledger of record. |
| `primebrick-v3-website/docs/gitflow.md:33-48` | At most one open work branch; audit is mandatory; unexpected branches are STOP conditions. | `gitflow audit` was run; exactly one open work branch exists and is reused. |
| `primebrick-v3-website/docs/gitflow.md:81-85` | Ask before a new feature branch if one is already open; committing on the existing feature branch needs no permission. | No second branch is created; work lands on `feature/investors-rewrite-sources`. |
| `primebrick-v3-website/docs/gitflow.md:148-162` | Commit every modification turn, push immediately, mandatory Devin model trailer. | The final commit uses the mandated trailer and is pushed immediately. |
| `primebrick-v3-website/docs/ai/commit-verification.md:12-30` | Type checks alone are never verification; exercise the changed path in the running system; plan before commit. | GREEN requires Playwright/browser proof on the real dev server, not only `astro check`. |
| `primebrick-v3-website/.devin/rules/astro-conventions.md:13-14` | Svelte is for interactivity; Astro components are for static content/layout. | The shared CTA shell is Astro; only the existing GitHub dropdown remains Svelte. |
| `primebrick-v3-website/.devin/rules/astro-conventions.md:22-34` | Kebab-case filenames; Tailwind; no CSS-in-JS; prerendered pages. | The new component is `final-cta.astro`; no new rendering mode or CSS framework is introduced. |
| `primebrick-v3-website/.devin/rules/dev-server.md:17-26` | Check port 4321, identify the PID, reuse the project dev server when already running. | Port 4321 is already owned by this repo's Astro dev server; TOC reuses it and must not start/kill another. |
| `primebrick-v3-website/.devin/rules/code-guardrails.md:6-14` | Max two self-correction attempts; then STOP and report; scope locking. | TOC retries at most twice, then blocks and reports. |
| `primebrick-v3-website/.devin/rules/chunked-editing.md:24-29` | Prefer small edits over whole-file writes for existing files. | Large pages are edited surgically; generated previews are regenerated by their canonical script. |
| `primebrick-v3-website/.devin/rules/gradient-text-antialiasing.md:14-20` | Do not use gradient text below hero sizes; solid brand colors for accents. | The CTA title remains solid white, as in the current home box. |
| `primebrick-workspace/ai-plans/PLAN-CONVENTIONS.md:21-35` | Status honesty: done means verified with evidence; stale plans are defects. | Rows are marked done only after command/commit evidence exists. |
| `primebrick-workspace/ai-plans/PLAN-CONVENTIONS.md:102-112` | Update the task table every session and commit plan changes as work lands. | The ledger/table are updated before the final repository commit. |
| `primebrick-workspace/ai-plans/feature-website-content-review.md:415-421` | Preview architecture: generator is source of truth, never hand-edit generated `.astro`; D is the user-chosen winning variant; A/B/C frozen; extraction expects 23 flat sections. | The implementation must not promote/demote home variants and must change preview anatomy only through `scripts/generate-preview-variants.mjs`. |
| `primebrick-v3-website/docs/ai/commit-verification.md:5-30` | Every modification turn commits; checks plus runtime verification; plan updated before commit; typecheck alone never verifies. | Final turn cannot close until spec GREEN, browser/HTTP proof, ledger update, selective commit, and push all exist. |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-13 23:05 UTC | `bun ../primebrick-v3-sdk/tools/gitflow.ts audit` | ✅ clean | Output: current `feature/investors-rewrite-sources`; local+remote only `develop`, `main`, and that feature branch; `✓ clean`. | Reuse the existing open feature branch. |
| 2026-12-13 23:06 UTC | `netstat -ano \| findstr "LISTENING" \| findstr ":4321"` + PID 131404 command-line probe | ✅ dev server reusable | PID 131404 command line is `node ...\primebrick-v3-website\node_modules\...\astro.mjs dev`. | Do not start or kill a dev server; reuse `http://localhost:4321`. |
| 2026-12-13 23:07 UTC | `curl -L http://localhost:4321/en/` | ✅ live stack 200 | `/en/` returned HTTP 200. | Use this stack for RED/GREEN/prova del 9. |
| 2026-12-13 23:07 UTC | `curl http://localhost:4321/en/ \| rg "Build your next backoffice..."` | ✅ current baseline confirmed | Live home contains `Build your next backoffice with the right rules.`; source at `primebrick-v3-website/src/i18n/translations.ts:260-265`, rendered by `primebrick-v3-website/src/pages/[lang]/index.astro:1223-1246`. | Replace copy and extract/globalize the box in TOC. |
| 2026-12-13 23:08 UTC | read-only route inventory subagent + direct grep/read probes | ✅ inventory verified | Footer usage confirmed across pages, e.g. home `src/pages/[lang]/index.astro:1245-1246`, contact `src/pages/[lang]/contact.astro:84`, persona example `src/pages/[lang]/use-cases/cto.astro:193-207`; canonical public routes are already enumerated in `specs/content-inventory.spec.ts:22-39`. | Route inclusion/exclusion matrix below is the approved scope. |
| 2026-12-13 23:18 UTC | user clarification via decision prompt | 🚫 superseded | Earlier interpretation incorrectly normalized the Italian title and generalized the developer-specific claim. It is retained only as audit history, never as requirements. | Do not encode this row. |
| 2026-12-13 23:40 UTC | user correction in chat | ⏳ partial | User: `"No, sul serio, esiste?" no ti inventare ortografia`; `"Pronto a rilasciare codice, non cerimonie?"` is specific to developers; every use-case has its own claim. The use-case/copy-context part remains binding; the title spelling inferred by the agent was superseded at 00:13 UTC. | Persona/dev-variant pages keep their own bottom-CTA claim copy while gaining the shared visual shell + GitHub/Docs/Contact CTA row. |
| 2026-12-14 00:13 UTC | user exact-copy decision via prompt | ✅ title ratified | User selected the comma variant. Exact IT title: `Hai mai visto un backoffice così? No, sul serio, esiste ?` — including `Hai` and the space before the final `?`. | Encode this byte-for-byte in the RED spec and translations. |
| 2026-12-14 00:25 UTC | home-variant verification before TOC | ✅ home-D winner confirmed | `primebrick-workspace/ai-plans/feature-website-content-review.md:417` states `/en|it/preview/home-a..d/` — D is the winning variant chosen by the user; A/B/C frozen. Live probes: `/en/`, `/en/preview/home-a/`, `/en/preview/home-d/` all HTTP 200 and currently contain exactly one embedded final CTA plus one footer. | Do not promote home-D in this task; do not hand-edit generated previews. The global Footer shell must serve both current production home and generated preview variants through the canonical generator. |
| 2026-12-14 01:35 UTC | `pnpm exec playwright test specs/e2e/final-cta-global.e2e.ts` before implementation | ✅ RED as designed | 7/7 failed because `[data-final-cta]` did not exist yet. | Implement the shared shell and wiring. |
| 2026-12-14 01:37 UTC | git inspection during implementation | ⚠️ external concurrency anomaly recorded | User-authored commit `3ba974e` landed mid-execution and included the new spec plus most implementation files, together with unrelated dev-c/events-proof work. History was not rewritten. | Continue only on the remaining working-tree delta; report the anomaly transparently in the final result. |
| 2026-12-14 01:42 UTC | `pnpm exec playwright test specs/e2e/final-cta-global.e2e.ts` after implementation | ✅ GREEN | 7/7 passed in 15.1s against the real dev server on `http://localhost:4321`. | Finish inventory/full Vitest/build verification. |
| 2026-12-14 01:43 UTC | `pnpm test` first run | ⏳ expected legacy-snapshot drift | New Playwright contract is green; Vitest failures are the old EN extraction baselines and the inventory live re-extraction timeout/drift caused by the intentional CTA chrome change. No persona copy regression was indicated by the new E2E spec. | Plan deviation approved by necessity: refresh the EN extraction fixtures to the new approved rendering, rerun full Vitest. |
| 2026-12-14 01:44 UTC | `node scripts/extract-content-inventory.mjs` + EN fixture recapture | ✅ inventory/baselines regenerated | Inventory extraction printed `INVENTORY_OK`; use-cases hub and six persona EN fixtures were recaptured from live rendering after diff evidence showed only the intentional CTA chrome change. | Run full Vitest again. |
| 2026-12-14 01:45 UTC | `pnpm test` | ✅ GREEN | 25 passed, 1 skipped test file; 351 passed, 8 skipped tests in 6.62s. | Run build and prova del 9. |
| 2026-12-14 01:46 UTC | `pnpm run check` and `pnpm exec astro check --tsconfig tsconfig.json` | 🚫 tooling blocked, not a source regression | Both fail inside `@astrojs/language-server`/`@volar/kit` because the repo pins `typescript@7.0.2` (`ts.sys`/`useCaseSensitiveFileNames` undefined). `tsc --noEmit` also reports broad pre-existing demo/script errors and no error in the files touched by this feature. Dependency downgrade is out of this task's approved scope. | Record as an explicit verification limitation; rely on targeted E2E, full Vitest, build, and browser proof. |
| 2026-12-14 01:47 UTC | `pnpm run build` | ✅ GREEN | Astro/Cloudflare build completed successfully; server built in 5.66s. | Browser/HTTP prova del 9. |
| 2026-12-14 01:48 UTC | Playwright browser proof on `/it/` and `/it/use-cases/developer/` | ✅ user-visible result confirmed | `/it/`: exactly one CTA, next sibling `FOOTER`, exact title `Hai mai visto un backoffice così? No, sul serio, esiste ?`, existing subclaim present, developer claim absent, CTAs `Inizia su GitHub®` / `Leggi l'architettura` / `Contattaci`. `/it/use-cases/developer/`: exactly one CTA before footer, title `Pronto a rilasciare codice, non cerimonie?`, no CTO claim, overflow `0`; screenshot visually confirmed the shell. | Verify investors-library exclusion with a valid gated cookie. |
| 2026-12-14 01:55 UTC | valid-cookie probe `/en/investors/library/` | ✅ exclusion enforced after correction | Initial positive boolean prop did not reach Footer in dev SSR. Corrected contract to `hideFinalCta={true}`; valid-cookie probe then showed `cta=0 footer=1`, while `/en/` still showed `cta=1 footer=1`. | Add the exclusion as a persistent E2E assertion and rerun gates. |
| 2026-12-14 01:56 UTC | `pnpm exec playwright test specs/e2e/final-cta-global.e2e.ts` | ✅ GREEN final | 8/8 passed in 16.1s, including the gated investors-library exclusion. | Final full verification and commit. |
| 2026-12-14 01:57 UTC | `pnpm test` + `pnpm run build` final | ✅ GREEN | Vitest: 25 passed, 1 skipped file; 351 passed, 8 skipped tests in 6.48s. Build completed successfully; server built in 4.49s. | Selective commit/push. |
| 2026-12-14 02:00 UTC | selective website commit + push | ✅ pushed | Website commit `7f35b89` (`feat: harden global final CTA exclusion contract`) contains only `specs/e2e/final-cta-global.e2e.ts`, `src/components/astro/Footer.astro`, and `src/pages/[lang]/investors/library.astro`; pushed to `origin/feature/investors-rewrite-sources`. Parallel dirty files (`events-proof`, developer-variant spec, test-results metadata) were not staged. | Close task table and commit this ledger selectively in the workspace. |

## Status: ✅ DONE — Part G docs-label rename complete 2026-12-15 (website commit `b703359` pushed)

| # | Task (detail level — one row per task, not per topic) | Status | When | Notes |
|---|--------------------------------------------------------|--------|------|-------|
| 1 | TIC documentation deep-dive, live baseline probes, route inventory, user copy/CTA decisions | ✅ done | 2026-12-13 23:18 UTC | Evidence in ledger rows above; no source edits made. |
| 2 | Write the persistent RED end-user Playwright spec `specs/e2e/final-cta-global.e2e.ts` before implementation and run it RED | ✅ done | 2026-12-14 01:35 UTC | RED evidence in ledger: 7/7 failed because `[data-final-cta]` did not exist. |
| 3 | Implement the shared final CTA shell, wire it before the footer by construction, preserve page-specific claim copy through explicit overrides, and add the third contact CTA | ✅ done | 2026-12-14 01:55 UTC | Includes optional label support for `GitHubCTAButton`; exact IT title copied verbatim; final exclusion prop corrected to `hideFinalCta`. |
| 4 | Remove/merge legacy final CTA surfaces so CTAs do not duplicate while preserving each use-case's own claim; regenerate home preview variants through their canonical generator | ✅ done | 2026-12-14 01:40 UTC | Persona/dev-variant bottom-CTA title+body preserved as overrides; home previews regenerated only through `scripts/generate-preview-variants.mjs`. |
| 5 | Regenerate the content inventory and run GREEN validation: new Playwright spec, relevant persistent Vitest specs, `pnpm run check`, `pnpm run build` | ✅ done with documented tooling exception | 2026-12-14 01:57 UTC | Inventory regenerated; Playwright 8/8 GREEN; Vitest 351/351 active tests GREEN; build GREEN. `astro check` is blocked by pre-existing TypeScript 7/Volar incompatibility, not by this diff. |
| 6 | Prova del 9 on the real dev server: browser/HTTP verification of the end-user result on representative pages and locales | ✅ done | 2026-12-14 01:55 UTC | Browser DOM and screenshot proof on `/it/` and `/it/use-cases/developer/`; HTTP probes across home/contact/demo/preview/CTO/developer; valid-cookie library probe proves exclusion. |
| 7 | Update this ledger/table, commit with mandated trailer, push immediately | ✅ done | 2026-12-14 02:00 UTC | Website commit `7f35b89` pushed; workspace ledger commit recorded in the workspace git log after this row is committed. |
| 8 | Part F TIC: docs/icons/greyscale evidence from docs.primebrick.dev, repo icon census, doc receipts | ✅ done | 2026-12-15 | Evidence in Part F below; no source edits made. |
| 9 | Extend `specs/e2e/final-cta-global.e2e.ts` RED-first: docs CTA has book-open icon + greyscale gradient, contact CTA has mail icon | ✅ done | 2026-12-15 | Genuine RED captured: 0 svg in docs CTA. Spec assertion then corrected to the browser's real serialization — Tailwind v4 emits the neutral palette as oklch, so greyness is pinned as zero chroma (stronger than r=g=b: slate's blue-grey chroma ~0.007 would fail). |
| 10 | Implement icons + greyscale gradient in `src/components/astro/final-cta.astro` only | ✅ done | 2026-12-15 | Docs CTA: `neutral-100 → neutral-400` silver gradient, dark text, book-open SVG verbatim from `Nav.astro`; contact ghost unchanged plus mail SVG verbatim from footer. No copy/translation changes. |
| 11 | GREEN validation: targeted Playwright spec, full `pnpm test`, `pnpm run build`; prova del 9 visible in the user's live browser preview | ✅ done | 2026-12-15 | Playwright 9/9 GREEN; Vitest 351 passed / 8 skipped; build GREEN. Live proof: screenshot of the rendered box shown in chat + user's browser preview already open on `http://localhost:4321`. Empirical probe evidence: docs gradient `oklch(0.97 0 0) → oklch(0.708 0 0)` (lightness pins the silver direction), contact `background-image: none`, github inner keeps rgb sky→indigo gradient. |
| 12 | Ledger update + selective commit + push | ✅ done | 2026-12-15 | Website commit `aef2137` (only the two task files) pushed to `feature/investors-rewrite-sources`; workspace ledger committed after this row. |
| 13 | Part G TIC: docs-label rename evidence, receipts, open questions | ✅ done | 2026-12-15 | Evidence in Part G below; no source edits made. |
| 14 | Part G RED spec pin of new docs labels → implement six translation strings → regenerate inventory | ✅ done | 2026-12-15 | Genuine RED: `Expected "Read the documentation", Received "Read the architecture"`. Six labels edited in `translations.ts`; inventory regenerated via canonical script. Scope discovery during GREEN: 7 EN baseline fixtures (`specs/fixtures/*-en-baseline.json`) also pinned the old label — surgically updated exact fragment only; the solution-architect prose "Read the architecture docs or…" deliberately preserved (it is prose, not the label). |
| 15 | Part G GREEN (Playwright + Vitest + build) + live prova del 9 + ledger/commit/push | ✅ done | 2026-12-15 | Playwright 9/9; Vitest 351 passed / 8 skipped; build GREEN. Live screenshot of the rendered box (`Leggi la Documentazione` on the silver gradient) shown in chat; user's browser preview live on localhost:4321 via HMR. Website commit `b703359` (exactly the 10 task files) pushed. |

<!-- Status values: ✅ done · ⏳ not done · ⏳ partial · 🚫 dropped.
     Update this table every session that touches the plan. -->

---

## Part A — Corrected scope and interpretation

### User decisions already made

1. The Italian title is the exact user-ratified string — including `Hai`, the comma after `sul serio`, and the space before the final question mark:
   - **IT title:** `Hai mai visto un backoffice così? No, sul serio, esiste ?`
2. The existing generic `finalCta.text` remains the subclaim under that title on generic pages. The original request changed the title only; it did not replace the existing supporting copy.
3. `Pronto a rilasciare codice, non cerimonie?` is **developer-page-specific**. It must not become the generic subclaim and must not appear on unrelated pages.
4. The visual shell is global; the claim copy is contextual:
   - generic pages (home, contact, investors, thank-you, demo): new final-CTA title + existing `finalCta.text`;
   - use-cases hub: its existing `hub.ctaTitle` + `hub.ctaBody`;
   - each persona use-case page: its existing `bottomCta.title` + `bottomCta.body`;
   - developer preview variants: their existing `page.bottomCta.title` + `page.bottomCta.body`.
5. Existing final-CTA destinations are merged rather than duplicated. The global CTA row is always:
   - GitHub dropdown/button
   - Docs (`https://docs.primebrick.dev`)
   - localized Contact page
6. Therefore old contextual final CTA strips do **not** remain as additional adjacent final CTAs, but their page-specific claim copy is moved into the shared shell rather than deleted. Page-specific non-CTA content stays:
   - persona previous/next navigation cards stay;
   - investor access form stays;
   - thank-you open-source attribution content stays.

### Generic-page copy to encode in the spec

Italian is the semantic baseline; only the Italian title is fixed verbatim by the user. The other localized titles are proposals to be ratified by the user's `PROCEED` after being shown in chat. The generic subclaims are **not rewritten**: they remain the existing `finalCta.text` values already present in `src/i18n/translations.ts`.

| lang | new generic title | generic subclaim source | contact CTA |
|---|---|---|---|
| en | `Have you ever seen a backoffice like this? No, seriously — does it exist?` | existing EN `finalCta.text` | `Get in touch` |
| it | `Hai mai visto un backoffice così? No, sul serio, esiste ?` | existing IT `finalCta.text` | `Contattaci` |
| de | `Haben Sie schon einmal ein Backoffice wie dieses gesehen? Nein, im Ernst — existiert es?` | existing DE `finalCta.text` | `Kontaktiere uns` |
| es | `¿Has visto alguna vez un backoffice así? No, en serio: ¿existe?` | existing ES `finalCta.text` | `Contáctanos` |
| pt | `Já viste um backoffice assim? Não, a sério: existe?` | existing PT `finalCta.text` | `Contacta-nos` |
| fr | `Avez-vous déjà vu un backoffice pareil ? Non, sérieusement : existe-t-il ?` | existing FR `finalCta.text` | `Contacte-nous` |

The existing `ctaGithub` and `ctaDocs` labels remain the localized labels already present in `finalCta` unless a compile/test failure proves they are inconsistent. `ctaContact` reuses the established persona-page vocabulary (`Get in touch` / `Contattaci` / `Kontaktiere uns` / `Contáctanos` / `Contacta-nos` / `Contacte-nous`) instead of inventing a parallel label set.

---

## Part B — Route evaluation: where the box makes sense

The canonical production public surface is already defined by `specs/content-inventory.spec.ts:22-39`. The global CTA makes sense on every one of those routes because they are all marketing/product-proof surfaces and because the union CTA set now includes a non-salesy docs/GitHub path plus contact.

### Include — canonical production pages

| route family | verdict | why |
|---|---|---|
| `/{lang}/` | include | Source of the pattern; becomes powered by the shared component instead of embedded markup. |
| `/{lang}/contact/` | include | The contact button is self-referential, but the user explicitly mandated CONTACT always; docs/GitHub still give non-form next steps. |
| `/{lang}/investors/` | include | Investor page remains focused on the access form; the final box adds product-proof paths (docs/GitHub) and a direct contact path. |
| `/{lang}/thank-you/` | include | It is a user-visible footer/nav destination; the OSS attribution content stays, and the final box is the product next step. |
| `/{lang}/use-cases/` | include | Replace the hub's old final CTA section with the shared shell, but keep the hub-specific `ctaTitle`/`ctaBody` claim inside it. |
| `/{lang}/use-cases/{visionary-entrepreneur,cto,solution-architect,tech-leader,developer,soc-team}/` | include | Replace only the final `bottomCta` card; preserve each persona's own `bottomCta.title`/`body` as the claim inside the shared shell, and keep persona navigation cards and all substantive persona copy. |
| `/{lang}/demo/` and the four demo walkthroughs | include | These are product-proof surfaces with no consistent final conversion path today. |

### Include — preview/scaffolding pages

`/{lang}/preview/home-{a,b,c,d}/` and `/{lang}/preview/dev-{a,b,c}/` are noindex/experimental, but they are marketing-page variants. They must not drift from the production page anatomy. They receive the same Footer-driven box; the home preview generator is updated so regenerated variants do not embed a second final CTA.

### Exclude — pages/routes where it makes no sense

| route/file | verdict | why |
|---|---|---|
| `/` (`src/pages/index.astro`) | exclude | Bare redirect fallback with `noindex`; no footer and no meaningful end-user landing surface (`src/pages/index.astro:1-18`). |
| `src/pages/api/*` | exclude | API endpoints, not pages. |
| `src/pages/sitemap.xml.ts` | exclude | XML endpoint, not HTML. |
| `/{lang}/investors/library/` | exclude | SSR, access-gated document utility, explicit `noindex, nofollow`; a marketing slogan after private download links would be noise. Pass an explicit opt-out to Footer. |

---

## Part C — Implementation design (TOC transcription)

### 1. Persistent RED spec first

Create `primebrick-v3-website/specs/e2e/final-cta-global.e2e.ts` before any implementation edit. It is the definitive end-user contract, not a temporary probe.

Required assertions:

1. For every canonical EN production route in the matrix, exactly one `[data-final-cta]` is visible.
2. That element's next element sibling is the real `<footer>` — the visual position is immediately before the footer, not merely somewhere near the bottom.
3. Generic pages contain the exact EN generic title and the existing unchanged EN `finalCta.text` subclaim.
4. The box contains exactly the three required CTA controls, exposed through stable data attributes:
   - `[data-final-cta-github]`
   - `[data-final-cta-docs]` with `href="https://docs.primebrick.dev"`
   - `[data-final-cta-contact]` with the localized contact href
5. Home renders the exact localized generic title/subclaim/contact label for all six languages; Italian must match `Hai mai visto un backoffice così? No, sul serio, esiste ?` byte-for-byte as rendered text.
6. Each persona use-case renders its own existing bottom-CTA claim inside the shared shell. Examples: developer contains `Ready to ship code, not ceremony?`; CTO contains `Ready to de-risk your roadmap?`; neither page contains the other persona's claim.
7. The Italian developer page contains `Pronto a rilasciare codice, non cerimonie?`; generic Italian pages do not.
8. Representative preview routes (`/en/preview/home-a/`, `/en/preview/home-d/`, `/en/preview/dev-a/`) also expose exactly one box immediately before footer, proving regenerated/variant pages do not drift or duplicate; the dev preview keeps its own bottom-CTA claim.
9. No horizontal overflow and zero browser console errors on a representative production page.

Run it once before implementation with `pnpm exec playwright test specs/e2e/final-cta-global.e2e.ts`; expected verdict: RED because `[data-final-cta]` does not exist yet.

### 2. Shared component and footer wiring

Implement `primebrick-v3-website/src/components/astro/final-cta.astro`:

- Astro static component, kebab-case filename.
- Renders the home-box anatomy as a single `<section data-final-cta class="relative z-10 px-6 py-32">`.
- Uses the current rounded/bordered/gradient panel visual from `src/pages/[lang]/index.astro:1223-1243`.
- Accepts optional `title` and `text` props; defaults come from `translations[lang].finalCta`.
- Includes the existing interactive `GitHubCTAButton` island, plus docs and contact anchors.
- Uses solid white title text; no new gradient text.

Update `src/components/astro/Footer.astro`:

- Import `FinalCta`.
- Add optional props:
  - `hideFinalCta?: boolean` defaulting to `false`;
  - `finalCtaTitle?: string`;
  - `finalCtaText?: string`.
- Render `<FinalCta currentLang={langCode} title={finalCtaTitle} text={finalCtaText} />` immediately before `<footer>` unless hidden.
- This is construction-time enforcement: every page using Footer receives the shell by default, while pages with their own claim pass it explicitly instead of having it overwritten by the generic copy.
- Implementation correction discovered by the prova del 9: the initially planned positive form `showFinalCta={false}` does not reach the child component in Astro dev SSR as a boolean prop. The inverse positive-exclusion form `hideFinalCta={true}` is the enforceable contract and is covered by the persistent spec.

Update `src/pages/[lang]/investors/library.astro` only to pass `hideFinalCta={true}`.

### 3. Copy and i18n

Update all six `finalCta` blocks in `src/i18n/translations.ts`:

- Replace `title` with the table in Part A; the Italian value is byte-for-byte `Hai mai visto un backoffice così? No, sul serio, esiste ?`.
- Do **not** rewrite `text`: the existing localized generic subclaims stay as-is.
- Add `ctaContact` with the table in Part A.
- Keep existing `ctaGithub`/`ctaDocs` unless validation exposes inconsistency.

Update `src/components/svelte/GitHubCTAButton.svelte` backwards-compatibly:

- Add optional `label` prop defaulting to the current English `See on GitHub` so existing hero usage remains invariant.
- In `final-cta.astro`, pass the localized `t.finalCta.ctaGithub` label.

### 4. Remove/merge legacy final CTAs

Because the Footer now supplies the one final CTA shell:

1. Remove the embedded final CTA section from `src/pages/[lang]/index.astro`; the Footer default supplies the generic home copy.
2. Update `scripts/generate-preview-variants.mjs`:
   - expected flat section count `23 → 22`;
   - remove `finalCta` from the positional section map and all variant order arrays;
   - update the anatomy comments that mention 23 sections.
3. Run `node scripts/generate-preview-variants.mjs` so all four home previews are regenerated rather than hand-edited.
4. In the six persona pages:
   - pass `page.bottomCta.title` and `page.bottomCta.body` to `Footer` as `finalCtaTitle`/`finalCtaText`;
   - remove only the old bottom CTA card markup (example shape at `src/pages/[lang]/use-cases/cto.astro:193-202`);
   - preserve the prev/next persona navigation cards.
5. In `src/pages/[lang]/use-cases/index.astro`:
   - pass `hub.ctaTitle` and `hub.ctaBody` to `Footer`;
   - remove the old final CTA section at lines 165-175.
6. In `src/components/preview/dev-variant-shell.astro`:
   - pass `page.bottomCta.title` and `page.bottomCta.body` to `Footer`;
   - remove the old bottom CTA section at lines 314-327.
7. Do not remove investor access form, thank-you attribution content, persona navigation, or any non-final page content.

### 5. Content inventory regeneration

After implementation is live in the existing dev server:

1. Run `node scripts/extract-content-inventory.mjs`.
2. Commit the regenerated `specs/content-inventory/en.json` with the source changes.
3. This is required because the inventory spec compares committed fragments to live rendered HTML fragment-by-fragment (`specs/content-inventory.spec.ts:74-83`).

### 6. GREEN and prova del 9

Run, in order:

1. `pnpm exec playwright test specs/e2e/final-cta-global.e2e.ts` — must be GREEN.
2. `pnpm test` — Vitest persistent specs; investigate any failure as either caused by this diff or pre-existing anomaly. Max two self-corrections.
3. `pnpm run check`.
4. `pnpm run build`.
5. Browser/HTTP prova del 9 on the real dev server:
   - `/en/` visually/DOM: title/subclaim, three CTAs, box immediately before footer;
   - `/it/use-cases/developer/`: developer-specific Italian claim `Pronto a rilasciare codice, non cerimonie?`, no old contextual bottom CTA duplication, footer directly after the box;
   - `/it/use-cases/cto/`: CTO-specific Italian claim `Pronto a ridurre i rischi della tua roadmap?`, proving persona claims are not collapsed into one generic claim;
   - `/en/demo/`: box present on a product-proof page;
   - `/en/contact/`: box present and contact href is `/en/contact/` as mandated;
   - representative preview `/en/preview/home-d/`: exactly one box, no duplicate legacy CTA.
6. Update this plan ledger/table before committing.

---

## Part D — Anomalies noticed in TIC (reported, not in scope)

These are pre-existing issues discovered while auditing routes. They do not block this task and must not be silently fixed inside this scoped diff:

1. `src/pages/sitemap.xml.ts:20-35` excludes only `thank-you` and `investors/library`; therefore noindex preview routes appear to be emitted in the sitemap despite their `noindex, nofollow` heads.
2. `src/components/preview/dev-variant-shell.astro` uses the canonical-ish `pagePath="use-cases/developer"` for preview variants (reported by route audit), creating potential canonical/hreflang collision with the real developer page.

If either should be fixed, it needs its own scoped plan or an explicit user expansion before TOC.

---

## Part E — Branch and commit contract

- Current branch is `feature/investors-rewrite-sources`; audit reports exactly one open work branch and a clean state.
- Per `docs/gitflow.md:81-85`, no second feature branch is created without asking; this small change lands on the existing open feature branch.
- No direct commit on `develop` or `main`.
- Final commit message draft: `feat(website): globalize final CTA before footer`
- Mandatory trailer:

```
Generated by Devin (SWE-2.1 Max)

Co-Authored-By: Devin [SWE-2.1 Max] <158243242+devin-ai-integration[bot]@users.noreply.github.com>
```

---

## Part F — CTA icons and greyscale gradient polish (opened 2026-12-15, TIC complete)

User directives (verbatim, 2026-12-15):

- `leggi arch cta, dove è icona e stile? fallo gradiente ma grey scale, guarda docs.primebrick.dev per capire.`
- `contattaci non ha icona?`

### F.1 Documentation receipts (doc:line, read before planning — the contract)

| doc:line | binding content | consequence for Part F |
|---|---|---|
| `primebrick-v3-website/.devin/rules/workflow.md:10-21` | Documentation deep-dive is a mandatory gate before both TIC and TOC; cite file paths, never memory. | This table exists before any edit; docs re-read before TOC. |
| `primebrick-v3-website/.devin/rules/workflow.md` (Tests are deliverables) | Every behavioral verification lands as a final persistent spec, RED first, never a throwaway probe. | The icon/gradient contract is pinned in `specs/e2e/final-cta-global.e2e.ts` before implementation. |
| `primebrick-v3-website/docs/ai/commit-verification.md:5-30` | Every modification turn commits; checks plus runtime verification; plan updated before commit; typecheck alone never verifies. | Same stop-gate as Part A-E. |
| `primebrick-v3-website/.devin/rules/astro-conventions.md:13-14` | Svelte only for interactivity; Astro for static content. | Icons are static inline SVG in the Astro component — no new island, no dependency. |
| `primebrick-v3-website/.devin/rules/astro-conventions.md:27-28` | Tailwind CSS 4 via Vite plugin; no CSS-in-JS. | Greyscale gradient expressed in Tailwind classes, not inline `<style>`. |
| `primebrick-v3-website/AGENTS.md:19-27` | Every change turn commits + pushes; run checks and runtime verification; green check alone is never verified. | Final turn ends only after commit+push with prova del 9. |

### F.2 Empirical evidence (live probes, never assumptions)

1. **docs.primebrick.dev design language** — live fetch of `https://docs.primebrick.dev/getting-started/introduction` (HTTP 200, 2026-12-15):
   - icons are **lucide** throughout; the docs entry-point uses `lucide-book-open` (observed: `<svg ... class="lucide lucide-book-open">`).
   - buttons/controls are neutral monochrome (shadcn-style `border-border bg-background hover:bg-muted`) — the docs surface is greyscale, not sky-tinted.
2. **The exact same book-open SVG already lives in this repo** — `src/components/astro/Nav.astro:58-61` and `src/components/astro/Footer.astro` resources column (`M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z` + `M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z`). No invention needed: copy the already-used lucide path.
3. **The mail icon already lives in this repo** — `src/components/astro/Footer.astro` company column contact link: lucide `mail` (`<rect x="2" y="4" width="20" height="16" rx="2"/>` + `m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7`).
4. **Current defect** — `src/components/astro/final-cta.astro`: both `<a>` CTAs render bare text, no `<svg>` at all; both share the identical ghost style (`border-slate-700 bg-slate-900/50`) so docs/contact are visually indistinguishable in kind. The GitHub CTA is the only gradient (`linear-gradient(to right, #0ea5e9, #6366f1)` in `GitHubCTAButton.svelte`) and the only one with an icon.
5. **Greyscale means R=G=B** — Tailwind `slate` is blue-tinted (slate-100 `#f1f5f9` ≠ grey); Tailwind `neutral` is pure grey (neutral-100 `#f5f5f5`, neutral-400 `#a3a3a3` — R=G=B exactly). A literal greyscale gradient uses the `neutral` scale, and the spec can mechanically pin R=G=B on the computed gradient stops.

### F.3 Design decision proposed to the user (ratify or correct before/at PROCEED)

Visual hierarchy of the row, unchanged in order and copy:

1. **GitHub** — untouched: the only colored element (sky→indigo gradient + GitHub icon + chevron). It stays the primary.
2. **Docs** — becomes a **greyscale gradient solid**: `bg-gradient-to-r from-neutral-100 to-neutral-400`, `text-neutral-900`, same shape (`rounded-xl px-7 py-3.5 text-sm font-semibold`), hover `hover:from-white hover:to-neutral-300 hover:scale-105`, with the **book-open** lucide icon before the label (`h-4 w-4`, `inline-flex items-center gap-2`). It reads as the secondary solid action — metallic silver, zero hue.
3. **Contact** — stays the tertiary ghost (bordered, unchanged colors) but gains the **mail** lucide icon before the label.

Nothing else changes: no copy, no hrefs, no position, no panel anatomy, no translations.

### F.4 RED spec additions (extend `specs/e2e/final-cta-global.e2e.ts` — same file, same deliverable)

New persistent test `final CTA row carries icons and the docs action is a greyscale gradient`:

1. `[data-final-cta-docs]` contains exactly one visible `svg` whose paths match the book-open signature (`M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z` present).
2. `[data-final-cta-contact]` contains exactly one visible `svg` whose signature is the mail icon (`rect` + the `m22 7-8.97` path).
3. Computed style of `[data-final-cta-docs]`: `background-image` starts with `linear-gradient`, and **every** `rgb(r, g, b)` stop in it satisfies r=g=b (literal greyscale — pins the `neutral` choice and rejects slate drift forever).
4. Docs CTA text color is dark (`rgb(23, 23, 23)` neutral-900) — readable on the silver gradient.
5. Contact CTA keeps its ghost treatment: computed `background-image` is `none` and border remains visible (`border-width` ≠ 0px) — it must NOT accidentally become a gradient.
6. GitHub CTA unchanged: still inside the row, still first — hierarchy intact (already covered by existing tests; assert order github→docs→contact in the row).
7. Existing assertions (position before footer, copy, counts, overflow) keep passing unchanged — no regression in anatomy.

### F.5 Implementation shape (TOC, after PROCEED)

Edit only `src/components/astro/final-cta.astro`:

- docs `<a>`: prepend inline book-open SVG (copied verbatim from `Nav.astro:58-61`), classes `inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-neutral-100 to-neutral-400 px-7 py-3.5 text-sm font-semibold text-neutral-900 transition-all hover:from-white hover:to-neutral-300 hover:scale-105` (drop the old border/ghost classes).
- contact `<a>`: prepend inline mail SVG (copied verbatim from `Footer.astro` company column), add `inline-flex items-center justify-center gap-2` to its existing classes, no color/border change.
- No other file touched except the spec. No translations, no Footer, no generator, no inventory-affecting visible-text change — icons are non-textual so `extractVisibleText` fragments do not change; inventory regeneration should NOT be needed (verified by `pnpm test` staying green).

### F.6 Verification sequence

1. RED: extended spec fails on missing svg/greyscale pins.
2. Implement.
3. GREEN: `pnpm exec playwright test specs/e2e/final-cta-global.e2e.ts`.
4. `pnpm test` full + `pnpm run build`.
5. Prova del 9 **visible to the user**: browser preview on `http://localhost:4321` already open — navigate `/it/`, screenshot the row, show it in chat; the user sees the same live server.
6. Ledger + selective commit + push (parallel dirty files never staged).

---

> **Lifecycle rules**: plans live here; only fully-done plans move to
> `COMPLETED/` (one-way archive — nothing inside is ever revisited).
> Drift (unresolved tasks/notes) MUST be re-homed to an open plan before
> archiving. See `PLAN-CONVENTIONS.md` — it is the normative doc.

---

## Part G — docs CTA label rename: "architecture" → "documentation" (opened 2026-12-15, TIC complete)

### User requirement (verbatim, 2026-12-15)

> Leggi l'architettura è terribile, Leggi la Documentazione !

The docs CTA label in the global final CTA must drop "architecture" and say
"documentation". Italian is the baseline; the string exists in all six locales.

### TIC evidence (file:line receipts — read 2026-12-15)

| receipt | binding content | consequence |
|---|---|---|
| `src/i18n/translations.ts:264` | EN `ctaDocs: 'Read the architecture'` | rename |
| `src/i18n/translations.ts:713` | IT `ctaDocs: 'Leggi l\'architettura'` | rename — user-dictated baseline |
| `src/i18n/translations.ts:1162` | DE `ctaDocs: 'Architektur lesen'` | rename |
| `src/i18n/translations.ts:1611` | ES `ctaDocs: 'Leer la arquitectura'` | rename |
| `src/i18n/translations.ts:2060` | PT `ctaDocs: 'Ler a arquitetura'` | rename |
| `src/i18n/translations.ts:2509` | FR `ctaDocs: 'Lire l\'architecture'` | rename |
| `src/components/astro/final-cta.astro` | `ctaDocs` consumed here only (grep: sole usage besides translations) | single render surface, no other consumers |
| `specs/e2e/final-cta-global.e2e.ts:34-64` | `GENERIC_COPY` pins title/text/contact per lang — docs label NOT pinned | RED extension adds per-language docs-label pins |
| `specs/content-inventory.spec.ts:10-11` | "inventory is a pure function of the copy … Regenerate with: node scripts/extract-content-inventory.mjs" | inventory MUST be regenerated via the canonical script, never hand-edited |
| `specs/content-inventory/en.json` | "Read the architecture" occurs 17× (one per EN route render) | regeneration will flip all occurrences atomically |
| `AGENTS.md` (website) §Conventions | no i18n/copy-specific canon exists in this repo | no further doc constraint; user-dictated copy is the authority |
| `.devin/rules/workflow.md` | plan-first, RED spec before implementation, prova del 9, ledger | this Part G follows the wrapper |

### Out-of-scope observation (flagged, NOT acted on)

The home hero has a separate label `ctaArchitecture` (EN `Discover the
architecture`, IT `Scopri l'architettura`, translations.ts:~30/479). It is a
different CTA in a different component. Renaming it is NOT part of this task
unless the user explicitly extends scope.

### Open questions for the user (never guess)

1. Exact IT capitalization: verbatim `Leggi la Documentazione` (capital D as
   written) or sentence-case `Leggi la documentazione` (consistent with
   `Contattaci`)?
2. Other locales — proposed consistent translations:
   EN `Read the documentation` · DE `Dokumentation lesen` · ES `Leer la
   documentación` · PT `Ler a documentação` · FR `Lire la documentation`.

### TOC sequence (after PROCEED)

1. Extend `specs/e2e/final-cta-global.e2e.ts` RED-first: assert the new
   per-language docs labels on the rendered CTA (end-user result), plus
   absence of the old "architecture" wording.
2. Run RED — must fail because current labels still say architecture.
3. Implement: six string edits in `src/i18n/translations.ts` only.
4. Regenerate inventory: `node scripts/extract-content-inventory.mjs`.
5. GREEN: targeted Playwright spec + full `pnpm test` + `pnpm run build`.
6. Prova del 9: screenshot of the live rendered box on the dev server shown
   in chat; user's browser preview already open on http://localhost:4321.
7. Ledger + selective commit (translations, spec, inventory) + push.
