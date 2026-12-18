# Feature — Website compliance/regulation pages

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
9. Non-vacuity: every prova del 9 carries evidence the problem existed
   BEFORE the fix — a proof that could never fail proves nothing.
10. Stop-gate mechanical: implementation edit without pre-existing RED
    spec / spec never executed GREEN in-session / missing commit / plan
    not updated — each BLOCKS the turn's closure.

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| `primebrick-v3-website/AGENTS.md:5-10` | le docs sono il contratto; il codice è solo la prova, mai il reverse | questa TIC è partita dalle regole/docs e usa il codice solo per verificare la struttura reale delle pagine use-case |
| `primebrick-v3-website/AGENTS.md:19-30` | ogni turno che modifica file termina con commit+push; piano aggiornato prima del commit | il piano viene creato e committato prima del turno di domande |
| `primebrick-v3-website/.devin/rules/workflow.md:18-26` | prima di TIC/TOC leggere le docs di ogni repo toccato; conflitto doc-vs-piano = stop | ho letto regole website + piani compliance prima di proporre qualsiasi struttura |
| `primebrick-v3-website/.devin/rules/workflow.md:31-36` | in TIC non modificare sorgenti; creare piano in `ai-plans`; halt fino a PROCEED | questo turno crea solo il piano e apre il round domande; zero modifiche al repo website |
| `primebrick-workspace/ai-plans/PLAN-CONVENTIONS.md:12-19` | piani solo in workspace, mai nei repo; naming kebab-case; formato `_template.md` | il piano vive qui come `feature-website-compliance-pages.md` e segue il template |
| `primebrick-workspace/ai-plans/_template.md:11-24` | TIC verifica tutto il verificabile prima dell'esecuzione; stop-gate su spec RED/GREEN, commit e ledger | le domande aperte restano in TIC; nessuna implementazione prima di spec RED definitiva |
| `primebrick-v3-website/docs/ai/commit-verification.md:8-31` | commit ogni modification turn; typecheck mai sufficiente; piano prima di ogni commit | la chiusura di ogni round avrà piano+commit; l'implementazione richiederà prova live end-user |
| `primebrick-v3-website/docs/gitflow.md:172-180` | nuovo task: branch `feature/<slug>` da `develop` prima della prima modifica tracked | il branch website verrà creato prima del primo edit di prodotto, non ora perché la TIC non modifica sorgenti |
| `primebrick-v3-website/.devin/rules/astro-conventions.md:9-15` | pagine marketing prerendered; Astro per contenuto statico, Svelte solo per interazione | il design dovrà essere statico/prerendered salvo esigenza interattiva esplicita |
| `primebrick-v3-website/.devin/rules/astro-conventions.md:16-20` | content collections: schema in `src/content/config.ts`, contenuti hand-written in `src/content/marketing/` | emersa una divergenza/incompletezza da decidere: oggi la collection marketing esiste ma è vuota e lo schema è minimo |
| `primebrick-v3-website/.devin/rules/gradient-text-antialiasing.md:14-20,33-34` | niente gradient text sotto hero size fuori home | qualunque anatomy nuova non potrà copiare gradienti di sezione dal developer use-case |
| `primebrick-v3-website/docs/ai/enforcement-over-verification.md:7-24` | enforcement a construction/lint time prima dei test | la spec finale dovrà impedire claim legali non supportati, non solo “controllarli dopo” |
| `primebrick-workspace/ai-plans/analysis-privacy-compliance-us-regulations.md:471-484` | missione binding: PrimeBrick è piattaforma abilitante; divieto assoluto di toccare docs/website **dentro quel programma** | questa nuova lane website deve essere ratificata come progetto separato o come deroga esplicita — domanda bloccante del round 1 |
| `primebrick-workspace/ai-plans/arch-conformity-center.md:22-33,54-61` | framing binding: “non siamo noi a certificare — abilitiamo la certificazione”; mai verdict legali | il copy delle pagine dovrà dire ciò che la piattaforma rende possibile/mostrabile, mai “siamo compliant” senza evidenza |
| `primebrick-workspace/ai-plans/feature-privacy-retention-matrix.md:137-147` | la retention disclosure per categoria richiede una fonte visibile/queryable | esempio concreto di come una pagina legge-requisito possa mostrare un risultato reale invece di retorica |
| `primebrick-v3-website/specs/e2e/use-cases-developer-canonical.e2e.ts:1-20,28-43` | la pagina developer canonica vieta meccanismi inventati e claim fabbricati nel browser | le nuove pagine compliance ereditano lo stesso principio end-user: mai vendere meccanismi non reali |
| `primebrick-v3-website/src/i18n/translations.ts:1-15` | il sito serve sei lingue: en/it/de/es/pt/fr | ogni decisione di copy architecture deve coprire sei lingue o definire fallback espliciti |
| `primebrick-v3-website/src/pages/sitemap.xml.ts:22-35` | la sitemap deriva automaticamente le route `.astro` sotto `src/pages/[lang]` | nuove pagine statiche entrano in sitemap per costruzione; esclusioni devono essere deliberate |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-18 09:00 UTC | lettura regole website `.devin/rules/*`, `AGENTS.md`, `docs/gitflow.md`, `docs/ai/*` | ✅ done | receipts sopra | vincoli acquisiti prima di qualsiasi proposta |
| 2026-12-18 09:04 UTC | `bun ../primebrick-v3-sdk/tools/gitflow.ts audit` in `primebrick-v3-website` | ✅ clean | output: current `develop`; local/remote solo `develop`+`main`; “clean — develop + main” | branch feature solo prima del primo edit prodotto |
| 2026-12-18 09:06 UTC | censimento route website | ✅ done | `src/pages/[lang]/use-cases/` contiene index + 6 persona page; nessuna route compliance/gdpr/privacy trovata | nuova sezione da progettare, non esiste già |
| 2026-12-18 09:08 UTC | verifica anatomy developer canonica | ✅ done | `developer.astro:59-75` monta `DevVariantShell` + proof components; `dev-variant-shell.astro:37-70` descrive layer HOW/artifacts/proofWall; `data-protection-proof.astro:197-216` mostra layout title + testo/proof | user story compatibile con anatomy proof esistente, ma va decisa la forma esatta |
| 2026-12-18 09:10 UTC | verifica i18n/hub | ✅ done | `LANGUAGES` sei lingue in `translations.ts:6-13`; use-case copy modules hanno fallback EN (`use-cases/types.ts:38-40`, `index.ts:7-9`) | scelta architetturale copy da ratificare |
| 2026-12-18 09:12 UTC | verifica content collection marketing | ✅ done + anomaly | `src/content.config.ts:5-12` definisce collection marketing minima; `src/content/marketing/` esiste ma è vuota; la regola cita `src/content/config.ts` mentre il file reale è `src/content.config.ts` | doc drift registrato; non correggere docs senza approvazione |
| 2026-12-18 09:14 UTC | lettura piani compliance aperti | ✅ done | master privacy Parte J/K; seed Conformity Center; B2 retention matrix | conflitto potenziale “non toccare website” isolato come domanda bloccante |
| 2026-12-18 09:17 UTC | scrittura piano seed TIC | ✅ done | questo file | commit path-scoped del piano, poi round 1 domande |
| 2026-12-18 09:23 UTC | commit+push piano seed | ✅ done | `967d66d plan(website-compliance): seed TIC for compliance pages` pushed su `feature/nav-virtual-groups-red-specs` | ledger row 11 allineata; round 1 in chat |
| 2026-12-18 09:24 UTC | commit+push ledger seed | ✅ done | `4b05a7d plan(website-compliance): ledger seed commit evidence` pushed | round 1 questions asked in chat |
| 2026-12-18 09:41 UTC | round 1 user answers received | ✅ done | lane autorizzata esplicitamente; truth standard = analisi empirica per-claim, non assunzione; audience = misto con risultato legale/operativo prima e prova tecnica dopo; home non toccata, nuovo menu + nuovo set pagine | trascrizione in Part E; errore domanda ridondante home registrato |
| 2026-12-18 09:43 UTC | inventario empirico framework candidate | ✅ done | readiness plans esistenti per GDPR/CCPA/CPRA/HIPAA/GLBA/FERPA; sito già cita ISO 27001/NIS2/OWASP/WCAG/VPAT/Section 508/EN 301 549; docs live verificate 200 con browser UA per compliance-assessment, VPAT, GDPR data protection | round 2 può chiedere scope reale senza partire da memoria |
| 2026-12-18 09:47 UTC | commit+push round 1 decisions | ✅ done | `94758f1 plan(website-compliance): ratify round 1 framing` pushed | round 2 aperto |
| 2026-12-18 10:05 UTC | round 2 batch respinto dall'utente | 🔴 process error | le quattro domande batch non hanno prodotto risposte substantive; utente: “se domande me le fai bene e una alla volta” | dottrina corretta in D0: una domanda per turno; si riparte dalla sola prima domanda |

> Standalone plan. Related open compliance context: `analysis-privacy-compliance-us-regulations.md`, `feature-privacy-retention-matrix.md`, `arch-conformity-center.md`. This is a website/messaging lane, not the implementation lane of the compliance program.

## Status: 🟠 TIC ROUND 2 — one-question-at-a-time correction applied; first-wave scope question open — Plan date: 2026-12-18 10:05 UTC / 11:05 CET

| # | Task (detail level — one row per task, not per topic) | Status | When | Notes |
|---|--------------------------------------------------------|--------|------|-------|
| 1 | Documentation deep-dive website + workspace + compliance plans before TIC | ✅ done | 2026-12-18 | receipts and ledger above |
| 2 | Seed plan created in `primebrick-workspace/ai-plans/` | ✅ done | 2026-12-18 | this file; commit in this same turn |
| 3 | TIC round 1 — governance/truthfulness/product framing questions to user | ✅ done | 2026-12-18 | user answers transcribed in Part E; website lane explicitly authorized |
| 4 | TIC round 2 — inventory of regulations, grouping, page ordering, hub/URL/navigation | ⏳ partial | 2026-12-18 | empirical inventory started; questions round 2 next |
| 5 | TIC round 3 — page anatomy, copy source-of-truth, preview/evidence assets, language rollout | ⏳ not done | — | starts only after round 2 answers |
| 6 | TIC round 4 — implementation architecture + final exhaustive RED spec design | ⏳ not done | — | must end with zero open questions before PROCEED |
| 7 | Create website feature branch before first tracked product edit | ⏳ not done | — | proposed slug: `feature/compliance-pages` |
| 8 | Write final persistent spec and execute it RED before implementation | ⏳ not done | — | spec must encode end-user visible result, not mechanism |
| 9 | TOC implementation in `primebrick-v3-website` | ⏳ not done | — | only after explicit PROCEED and complete TIC |
| 10 | Execute spec GREEN in-session + browser/HTTP prova del 9 on real dev stack | ⏳ not done | — | browser-visible result, never assumptions |
| 11 | Update ledger/task table + path-scoped commits + pushes every turn | ⏳ partial | 2026-12-18 | seed plan committed+pushed `967d66d`; ledger alignment commit follows in this same round |

---

## Part A — User objective, verbatim constraints, and interpretation boundary

User objective (semantic verbatim): create a new regulations/compliances page family in the Astro website repo. Regulation and compliance must have high dignity of their own, structured like Use Cases: by acronym — `GDPR`, `CCPA + CPRA`, etc. Each acronym gets its own page; each page shows **what** and **how** in the same spirit as the developer use case. After the hero, sections are conceptually:

```
TITLE
WHAT | HOW + PREVIEW
```

The pages are not dev docs, even though the HOW is technical. They must prove to a visitor that Primebrick genuinely supports the regulation. Each page section maps to a single legal article or to a combination of legal requirements that produces one precise end-user-visible result.

Interpretation boundary — **not yet a decision**: “like Use Cases / dev use case” means evidence-led marketing pages, not literal reuse of every developer-persona section. The final anatomy must be ratified in TIC.

## Part B — Verified current-state facts relevant to design

1. **Use Cases exist as a hub plus six persona pages.** Routes live under `src/pages/[lang]/use-cases/`; index plus six persona pages were enumerated empirically. The hub cards are semantic ordered in `src/pages/[lang]/use-cases/index.astro:30-64` and rendered at `:111-134`.
2. **Developer page is the canonical evidence-led model.** `src/pages/[lang]/use-cases/developer.astro:59-75` composes `DevVariantShell` plus one proof component per mechanism. The shell documents optional HOW/artifacts/proof-wall layers at `src/components/use-cases/dev/dev-variant-shell.astro:37-70`.
3. **Proof-section shape already matches the requested direction.** Example: `src/components/use-cases/dev/data-protection-proof.astro:197-216` renders a section title, explanatory WHAT copy on the left and a HOW proof/code surface on the right; `:231-260` adds a product-effect preview. This is evidence, not authorization to copy blindly.
4. **The website serves six languages.** `src/i18n/translations.ts:6-13`: en/it/de/es/pt/fr. Use-case shared copy supports fallback-to-EN through `pickLang` (`src/i18n/use-cases/index.ts:7-9`), while current use-case campaigns expect real entries for every served language (`specs/use-cases-i18n.spec.ts:100-109`).
5. **The marketing content collection exists but is unused.** `src/content.config.ts:5-12` defines a `marketing` collection over `src/content/marketing` with only `title`, `description`, `sort_order`; the directory is empty. The rules text references `src/content/config.ts`, but the actual file is `src/content.config.ts` — a doc drift to report, not silently fix.
6. **Sitemap inclusion is automatic for new `.astro` routes.** `src/pages/sitemap.xml.ts:26-35` derives page paths from `src/pages/[lang]`; no manual sitemap list should be needed unless deliberate exclusion is desired.
7. **Navigation/footer do not yet expose compliance as a first-class section.** `Nav.astro:31-55` currently exposes Home, Use Cases, Virtual Tour, Investors, Contact; `Footer.astro:58-76` exposes Virtual Tour and Use Cases columns. Adding a new family raises an information-architecture decision, not a mechanical detail.
8. **The home page already contains compliance/privacy claims.** Examples: GDPR section copy at `src/i18n/translations.ts:53-63`; security compliance at `:266-276`; data privacy at `:278-288`; FLE claims at `:300-310`. Some of these exact claims are listed as technically incomplete/target-state in the compliance program evidence (`analysis-privacy-compliance-us-regulations.md:339-355`), while the same program later reframed docs as target contract because nothing is in production (`:477-484`). This tension must be governed explicitly.

## Part C — Binding truthfulness frame already established elsewhere

The compliance program and Conformity Center seed converge on one framing:

- PrimeBrick is an **enabling platform**: it provides governed primitives and evidence that make conformity achievable.
- PrimeBrick must not present itself as the certifier of the customer’s legal compliance.
- Public wording should say what the platform supports, maps, enforces, or evidences — never imply legal certification or universal compliance unless there is end-to-end proof.

This frame is now explicitly applicable to the website lane because the user authorized this project in round 1. The older prohibition remains scoped to the compliance-primitives program, not to this user-requested public proof surface.

## Part D — TIC question rounds (logical order)

### D0. Interaction doctrine — user correction 2026-12-18 10:05 UTC

User correction, verbatim: **“fase tic, se domande me le fai bene e una alla volta. LA DOTTRINA !!! ???”**

Binding process rule from now on: **one question per turn**. Every question must be self-contained, technically precise, and necessary — never a batch, never redundant with what the user already said. After each answer: transcribe decision → update this plan → commit+push → only then ask the next single question.

The first round-2 batch of four questions is therefore void: it produced no substantive answers and must not be treated as user input on inventory, taxonomy, route, or docs relation.

### Round 1 — governance, truthfulness, and purpose (done)

Goal: close the frame before any inventory or design. Questions in chat, self-contained.

### Round 2 — inventory and information architecture

Planned topics:
1. Which acronyms are in scope for the first wave: GDPR, CCPA+CPRA, ISO 27001, NIS2, HIPAA, GLBA, FERPA, OWASP, WCAG/Section 508/EN 301 549, others.
2. Whether “regulation” and “standard/framework” are separated or all treated as compliance families.
3. Hub route/name: `/compliance/`, `/regulations/`, `/conformity/`, or other; acronym route slugs.
4. Ordering logic and grouping: privacy/security/sector/accessibility, or editorial priority.
5. Navigation shape inside the already-ratified new menu: simple hub link vs mega-menu entries; home remains untouched by user decision.
6. Relationship with existing live docs pages (`docs.primebrick.dev/getting-started/compliance-assessment`, `vpat-2.5-int`, `gdpr-data-protection` — all HTTP 200 verified with browser user-agent).

### Round 3 — anatomy, evidence, copy, and language rollout

Planned topics:
1. Exact page anatomy after hero: whether every section is `TITLE / WHAT / HOW + PREVIEW`, and whether WHAT/HOW are columns or sequential blocks.
2. What counts as PREVIEW: real product screenshot, recreated but truthful UI artifact, code/document excerpt, DB/evidence fragment, flow diagram, or downloadable report.
3. Evidence standard per legal article: implemented today vs target-state vs planned; whether pages may show roadmap/target behavior at all.
4. Copy source architecture: use-case-style TypeScript copy modules vs marketing content collection vs hybrid data-driven model.
5. Language rollout: all six at once, EN+IT first with fallback, or wave model.
6. Legal disclaimer/interpretive boundary visible on every page.

### Round 4 — implementation and verification design

Planned topics:
1. Route/component/data architecture and exact impacted files.
2. Persistent spec shape: static source checks, HTTP rendering checks, browser layout checks, no-overclaim forbidden-pattern checks.
3. Non-vacuity RED: what exact absence proves the pre-fix problem (routes 404, hub absent, required article sections absent, preview missing).
4. Live verification surface: dev server port 4321 reuse rules, browser screenshots/HTTP status, sitemap/hreflang verification.
5. Branch slug and commit sequencing.

## Part E — Round 1 user decisions (binding)

### E1. Lane authority — website explicitly in scope now

User answer, verbatim: **“è corretto, PERCHE SEI TU A FARLO ORA !! ESISTI PER QUESTO ! ORA TOCCA A TE !”**

Binding interpretation: this is an explicitly authorized website lane, owned by the agent now. The older prohibition against touching website/docs inside the compliance-primitives program does not block this separate, user-requested website project. This does **not** authorize unrelated rewrites of docs or home copy.

### E2. Truth standard — empirical per claim, never assumed

User answer, verbatim: **“quanto detto è già tutto standard è già stato rettificato e quindi devi fare una anlisi empirica per esserne certo, anzi mancano delle cose ed è per questo che facciamo le compliance pages”**

Binding interpretation: the agent must not assume that current public claims are false, nor assume they are true. Every legal/compliance claim used in the new pages requires fresh empirical verification against the current code/docs/live behavior. The pages exist because something is missing in how compliance support is exposed/explained; the verification work must establish precisely what can be proven today.

### E3. Audience — mixed, operational/legal result first, technical proof second

User selected option **c**: mixed audience where the page first explains the legal/operational result in comprehensible terms and then proves technically how Primebrick makes it possible.

Binding interpretation: these are not dev docs. The HOW can be technical, but it must serve the visitor's understanding of the requirement and the evidence, not become implementation documentation.

### E4. Existing home — untouched; new menu and new page family

User answer, verbatim: **“a, nuovo menu e nuovo set di pagine , ho detto \"SIMILE A USE CASES\" , che domanda è ?”**

Binding interpretation: do not touch the existing home copy in this lane. Build a new menu and a new set of pages, structurally similar to Use Cases. Agent error registered: this question was partly redundant because the user had already said “simile a use cases”; future rounds must not re-ask what the user already answered.

## Part F — Preliminary scope hypotheses (NOT decisions)

These are only options to be evaluated after answers:

- A first-class compliance hub under `/[lang]/compliance/` with acronym pages such as `/[lang]/compliance/gdpr/` and `/[lang]/compliance/ccpa-cpra/`.
- A shared Astro shell for compliance pages, with static content prerendered and evidence/proof components per legal requirement.
- A persistent spec under `specs/` plus browser E2E under `specs/e2e/` encoding route availability, visible article sections, evidence/preview presence, i18n behavior, and forbidden overclaim phrases.
- No modification of existing home copy in this lane; the user ratified a new menu and new page family instead.

## Part G — Known anomalies / conflicts already detected

1. **Program-scope conflict — RESOLVED by user round 1**: this website lane is explicitly authorized now; the older prohibition remains scoped to the compliance-primitives program and does not block this project.
2. **Documentation drift**: `.devin/rules/astro-conventions.md` references `src/content/config.ts`; actual file is `src/content.config.ts`. No silent doc fix.
3. **Marketing collection mismatch**: rules point hand-written marketing content to `src/content/marketing/`, but existing use-case pages use TypeScript copy modules instead. Need a conscious architectural decision.
4. **Workspace repo is dirty with unrelated files** and currently on `feature/nav-virtual-groups-red-specs`; this lane commits only its own plan path, never unrelated workspace drift.
5. **Existing website compliance claims require fresh empirical verification before reuse**. The older compliance-program evidence cannot be treated as current truth either way: the user states rectification already happened; therefore every claim intended for the new pages must be re-proven against the current stack, not copied or rejected from memory.

---

> **Lifecycle rules**: plans live here; only fully-done plans move to
> `COMPLETED/` (one-way archive — nothing inside is ever revisited).
> Drift (unresolved tasks/notes) MUST be re-homed to an open plan before
> archiving. See `PLAN-CONVENTIONS.md` — it is the normative doc.
