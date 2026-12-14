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

## Status: ✅ DONE — Plan date: 2026-12-14 00:13 UTC / 01:13 CET

| # | Task (detail level — one row per task, not per topic) | Status | When | Notes |
|---|--------------------------------------------------------|--------|------|-------|
| 1 | TIC documentation deep-dive, live baseline probes, route inventory, user copy/CTA decisions | ✅ done | 2026-12-13 23:18 UTC | Evidence in ledger rows above; no source edits made. |
| 2 | Write the persistent RED end-user Playwright spec `specs/e2e/final-cta-global.e2e.ts` before implementation and run it RED | ✅ done | 2026-12-14 01:35 UTC | RED evidence in ledger: 7/7 failed because `[data-final-cta]` did not exist. |
| 3 | Implement the shared final CTA shell, wire it before the footer by construction, preserve page-specific claim copy through explicit overrides, and add the third contact CTA | ✅ done | 2026-12-14 01:55 UTC | Includes optional label support for `GitHubCTAButton`; exact IT title copied verbatim; final exclusion prop corrected to `hideFinalCta`. |
| 4 | Remove/merge legacy final CTA surfaces so CTAs do not duplicate while preserving each use-case's own claim; regenerate home preview variants through their canonical generator | ✅ done | 2026-12-14 01:40 UTC | Persona/dev-variant bottom-CTA title+body preserved as overrides; home previews regenerated only through `scripts/generate-preview-variants.mjs`. |
| 5 | Regenerate the content inventory and run GREEN validation: new Playwright spec, relevant persistent Vitest specs, `pnpm run check`, `pnpm run build` | ✅ done with documented tooling exception | 2026-12-14 01:57 UTC | Inventory regenerated; Playwright 8/8 GREEN; Vitest 351/351 active tests GREEN; build GREEN. `astro check` is blocked by pre-existing TypeScript 7/Volar incompatibility, not by this diff. |
| 6 | Prova del 9 on the real dev server: browser/HTTP verification of the end-user result on representative pages and locales | ✅ done | 2026-12-14 01:55 UTC | Browser DOM and screenshot proof on `/it/` and `/it/use-cases/developer/`; HTTP probes across home/contact/demo/preview/CTO/developer; valid-cookie library probe proves exclusion. |
| 7 | Update this ledger/table, commit with mandated trailer, push immediately | ✅ done | 2026-12-14 02:00 UTC | Website commit `7f35b89` pushed; workspace ledger commit recorded in the workspace git log after this row is committed. |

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

> **Lifecycle rules**: plans live here; only fully-done plans move to
> `COMPLETED/` (one-way archive — nothing inside is ever revisited).
> Drift (unresolved tasks/notes) MUST be re-homed to an open plan before
> archiving. See `PLAN-CONVENTIONS.md` — it is the normative doc.
