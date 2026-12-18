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
| 2026-12-18 10:09 UTC | commit+push process correction | ✅ done | `5d3f0a7 plan(website-compliance): enforce single-question TIC cadence` pushed | prima domanda singola posta |
| 2026-12-18 10:13 UTC | risposta perimetro massimo ricevuta | ✅ done | utente: “A - spettro completo, ma alcune cose le aggreghiamo…” | decisione transcritta in Part H; ricerca ufficiale avviata prima della prossima domanda |
| 2026-12-18 10:16 UTC | web research fonti ufficiali standard candidati | ✅ done | ISO official pages: 27001/27002/27017/27018/27701/29100/42001/23894; EU: NIS2 ha sostituito NIS1 dal 18-10-2024, AI Act esiste; US/candidate: SOC 2, NIST CSF 2.0, CISA ZTMM 2.0; PCI DSS v4.0 | prossima singola domanda: identificare “quella americana” senza indovinare |
| 2026-12-18 10:22 UTC | risposta framework USA ricevuta | ✅ done | utente: “tutte queste… troviamo evidenze empiriche nei piani e nel codice… dividi la ricerca in micro task… servono tutti secondo me!” | SOC 2/NIST CSF/CISA ZTMM/PCI DSS tutti in scope; ricerca profonda obbligatoria prima della proposta di aggregazione |
| 2026-12-18 10:42 UTC | R2-A/R2-B/R2-C evidence pass interrotto per richiesta stato utente | 🟠 interim | evidenze raccolte su SOC2/NIST/CISA/PCI, ISO family, GDPR/CCPA/CPRA readiness; nessuna implementazione website toccata | risultati parziali transcritti in Part I prima di rispondere; ricerca continua dopo chiarimento stato |

> Standalone plan. Related open compliance context: `analysis-privacy-compliance-us-regulations.md`, `feature-privacy-retention-matrix.md`, `arch-conformity-center.md`. This is a website/messaging lane, not the implementation lane of the compliance program.

## Status: 🟠 TIC ROUND 2 — deep evidence microtasks running; interim findings recorded, aggregation not yet proposed — Plan date: 2026-12-18 10:44 UTC / 11:44 CET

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

### Round 2 — inventory and information architecture (strictly sequential)

Questions/topics, in logical order, one per turn:
1. ✅ Maximum catalog scope — answered 2026-12-18: full spectrum, with aggregation.
2. 🟠 Clarify which US framework the user meant by “quella americana” — open; candidates must be explained in chat before asking.
3. Validate the proposed aggregation into compliance families/pages.
4. Validate whether legal norms and technical standards appear as one catalog with badges/facets or as visually separated groups.
5. Validate hub route/name and page slugs.
6. Validate ordering/editorial priority.
7. Validate navigation shape inside the already-ratified new menu.
8. Validate relationship with existing live docs pages (`docs.primebrick.dev/getting-started/compliance-assessment`, `vpat-2.5-int`, `gdpr-data-protection` — all HTTP 200 verified with browser user-agent).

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

## Part H — Round 2 scope answer + candidate taxonomy research

### H1. User decision — maximum catalog scope

User answer, verbatim: **“A - spettro completo, ma alcune cose le aggreghiamo (es.: io non vedo NIS, NIS2 e quella americana che non ricordo, e che possono andare inisieme a ISO 27001, secondo me ci sono almeno altre 2 o e ISO che ti sei perso ! , WCAG e VPAT possono andare insieme, etc.)”**

Binding interpretation:
- The catalog is **full spectrum**, not privacy-only.
- The hub must aggregate related frameworks into a small number of comprehensible compliance families/pages rather than creating one isolated page for every acronym.
- The user explicitly expects missing standards to be discovered empirically, not limited to the acronyms already named in the prompt.
- **WCAG + VPAT** can be aggregated; accessibility standards must be treated as one family rather than unrelated badges.
- **NIS/NIS2 + the unnamed American framework + ISO 27001** are perceived by the user as one coherent security/governance cluster. The exact American framework is not yet known and must not be guessed.

### H2. Empirical research results — official sources only

Officially verified candidates relevant to a full-spectrum catalog:

| Candidate | What it is, officially | Relevance to Primebrick catalog |
|---|---|---|
| ISO/IEC 27001:2022 | Requirements for an information-security management system (ISMS) | core security-governance anchor already cited publicly |
| ISO/IEC 27002:2022 | Control catalog/guidance used with ISO 27001 | already cited in existing product copy for concrete controls; belongs with ISO 27001, not as a standalone marketing acronym |
| ISO/IEC 27017 | Cloud-security guidance built on ISO 27002 for cloud customers/providers | highly relevant because Primebrick deploys/runs cloud-native systems; candidate for ISO/cloud-security family |
| ISO/IEC 27018 | Guidance for protecting PII in public clouds when acting as processor | relevant where customer personal data is processed in cloud deployment; candidate for privacy/cloud family |
| ISO/IEC 27701:2025 | Privacy Information Management System requirements; supports accountability for PII controllers/processors | highly relevant bridge between privacy law and security governance |
| ISO/IEC 29100:2024 | Privacy framework: terminology, actors, privacy safeguarding considerations | useful reference/background, but weaker public recognition; do not assume standalone page |
| ISO/IEC 42001:2023 | AI management system requirements | highly relevant because Primebrick is AI-native; candidate for AI-governance family |
| ISO/IEC 23894:2023 | Guidance on AI risk management | companion to ISO 42001 and EU AI Act; candidate inside AI-governance family |
| NIS2 Directive (EU) 2022/2555 | EU cybersecurity legal framework; official EU page says NIS2 replaced NIS1, which it repealed from 18 October 2024 | include NIS2; do **not** create separate NIS1 page because NIS1 is superseded/repealed |
| EU AI Act — Regulation (EU) 2024/1689 | first comprehensive EU legal framework for AI, risk-based | strong candidate for full-spectrum catalog if product AI claims/evidence can be shown honestly |
| SOC 2 / Trust Services Criteria | AICPA attestation/reporting framework over security, availability, processing integrity, confidentiality, privacy | the most commercially recognized US counterpart often paired with ISO 27001; **possible meaning of “quella americana”** |
| NIST Cybersecurity Framework 2.0 | US voluntary cybersecurity-risk outcomes framework | another possible US counterpart; broader framework than SOC 2, not an audit report |
| CISA Zero Trust Maturity Model v2.0 | US zero-trust maturity roadmap; five pillars + cross-cutting capabilities | already used in Primebrick MFA/security evidence; more specific than CSF |
| PCI DSS v4.0 | global payment-industry security standard for account data | relevant only where cardholder data is in scope; may belong to sectoral/data-protection family, not core ISO cluster |
| NIST SP 800-53 / 800-63B / 800-88 / FIPS 197 | US technical control/crypto/identity/sanitization references already appearing in product evidence | likely supporting references inside sections, not standalone hub cards |

### H3. US-framework clarification — RESOLVED as “all of them”

User answer, verbatim: **“tutte queste io le ho viste passare sotto i miei occhi, troviamo evidenze empiriche nei piani e nel codice e andiamo affondo affondo, non pigro ne superficiale, dividi la ricerca in micro task, c'è tanta, tanto materiale con cui lavorare, servono tutti secondo me!”**

Binding interpretation:
- **SOC 2, NIST CSF 2.0, CISA ZTMM 2.0 and PCI DSS are all in scope for the full-spectrum catalog.**
- The next step is not a superficial acronym list: the agent must search existing plans and code deeply for empirical evidence before proposing aggregations.
- The work must be split into microtasks and must distinguish real implemented/product evidence from mere textual references or future targets.
- No aggregation proposal may be treated as user-ratified until this evidence matrix is built and explained in chat.

### H4. Candidate aggregation axes (not yet user-ratified)

Draft only, to be validated after the US-framework clarification:

- **Privacy & data protection** — GDPR, CCPA+CPRA, ISO/IEC 27701, ISO/IEC 27018, possibly ISO/IEC 29100 as supporting reference.
- **Security governance & cyber resilience** — ISO/IEC 27001+27002+27017, NIS2, SOC 2/NIST CSF/CISA ZTMM depending on user clarification, OWASP as engineering-control framework.
- **AI governance** — EU AI Act, ISO/IEC 42001, ISO/IEC 23894.
- **Accessibility** — WCAG, VPAT, Section 508, EN 301 549 in one aggregated family.
- **Sectoral/regulated data** — HIPAA, GLBA, FERPA, PCI DSS; exact grouping must avoid implying healthcare/finance/education/payment obligations are interchangeable.

These axes are hypotheses, not decisions.

### H5. Deep-evidence microtasks mandated by user

Evidence sources to inspect before proposing aggregation:
1. Workspace plans under `primebrick-workspace/ai-plans/` — especially readiness, security, MFA, FLE, object-storage, conformity-center, website-content-review, product-story plans.
2. Website public copy/spec fixtures in `primebrick-v3-website` — what is already claimed publicly and what tests currently pin.
3. Product repositories (`primebrick-be-v3`, `primebrick-fe-v3`, `primebrick-us-v3`, `primebrick-dal-v3`, `primebrick-v3-sdk`, `primebrick-v3-core`, `primebrick-v3-docs`) — implementation evidence, scanner mappings, shipped controls, docs.
4. External official framework texts — only to define what each framework means, never as proof that Primebrick implements it.

Microtasks:
- **R2-A**: SOC 2, NIST CSF, CISA ZTMM, PCI DSS — inventory references and implementation evidence.
- **R2-B**: ISO 27001/27002/27017/27018/27701/29100 — inventory and distinguish implemented controls from aspirational/organizational requirements.
- **R2-C**: GDPR, CCPA/CPRA, HIPAA, GLBA, FERPA — consolidate readiness analyses and current product evidence.
- **R2-D**: AI governance (EU AI Act, ISO 42001, ISO 23894, NIST AI RMF if present) and accessibility (WCAG/VPAT/Section 508/EN 301 549).
- **R2-E**: consolidate an evidence matrix per candidate family, then present aggregation proposal in chat as the next single question.

Required matrix columns per acronym/framework: legal nature; applicable actor; existing claim/evidence location; implementation proof today; organizational/external requirement; overclaim risk; candidate aggregation.

## Part I — Interim deep-evidence findings (WIP, not yet a taxonomy proposal)

These findings are empirical notes collected after the user's “servono tutti” decision. They are **not** final grouping decisions and not yet a verdict on every article.

### I1. Compliance scanner reality

- Scanner source: `primebrick-v3-docs/scripts/compliance-scan.mjs`.
- It scans regex/keyword patterns in five cloned repos and maps them only to **ISO 27001, NIS2, GDPR, CCPA, OWASP** (`compliance-scan.mjs:43-341`, framework list at `:597`).
- A control becomes `compliant` with only **3 positive textual matches** (`:419-425`). This is useful as code-evidence indexing, but it is not a legal/compliance assessment and not proof that organizational measures are covered.
- It does **not** scan/map SOC 2, NIST CSF, CISA ZTMM, PCI DSS, ISO 27017/27018/27701/42001/23894, HIPAA, GLBA, or FERPA.
- Docs CI does run the scanner and PDF generation (`primebrick-v3-docs/package.json:20`; workflow `:55-59`). AGENTS text says it scans `pages/**` (`AGENTS.md:101`) while the actual script scans cloned product repos — documentation drift.
- Existing generated report in repo is stale/local (`public/compliance/compliance-report.json`, scanDate `2026-10-28T05:35:26Z`) and cannot be treated as current proof without regeneration/live verification.

### I2. Current public claims that must not be reused uncritically

Current website copy still contains high-risk broad claims:
- “All 10 mandatory security measures covered” for NIS2 (`primebrick-v3-website/src/i18n/translations.ts:272`). A regex scanner cannot prove organizational measures such as incident management/business continuity end-to-end.
- “Primebrick implements GDPR and CCPA requirements at the code level” (`translations.ts:281`). Readiness plans show DSR/rights machinery is absent; this cannot be reused as-is.
- GDPR docs say audit trails are retained indefinitely (`primebrick-v3-docs/pages/getting-started/gdpr-data-protection.mdx:30`), while the canonical DAL audit doc says monthly partitioned audit tables are retained 12 months and physically dropped (`primebrick-dal-v3/docs/dev-guide/audit-trail.mdx:70-78`).
- GDPR docs say every query is automatically scoped to the user's organization (`gdpr-data-protection.mdx:50-53`). Empirical code search found tenant pinning in the storage module (`primebrick-us-v3/storage/src/services/bytepath.ts` around tenant pinning/ACL), but **no universal DAL-level org scoping**. This claim is not reusable as a universal product fact.
- ISO/SOC2/NIST docs page (`primebrick-v3-docs/pages/getting-started/iso-27001-security-standards.mdx`) contains manual alignment tables, including SOC 2 and NIST CSF (`:68-88`), but those mappings are not generated by the compliance scanner and are not evidence of a SOC 2 report or CSF assessment.

### I3. Strong implementation evidence already verified

Authentication / Zero-Trust-adjacent:
- WebAuthn/passkey service exists with anti-enumeration fake ceremonies and Redis-backed session relay (`primebrick-be-v3/src/modules/auth/services/webauthn.service.ts:1-34`, `:154-214`); persistent tests exist in `src/modules/auth/__tests__/webauthn-passkeys.test.ts`.
- TOTP MFA exists with encrypted factor mirror and login challenge stash (`src/modules/auth/services/mfa.service.ts:1-23`, `:56-98`, `:185-238`).
- Step-up action authorization is single-use and route-targeted (`src/modules/auth/mfa-step-up.middleware.ts:1-22`, `:40-69`); persistent tests exist in `mfa-step-up-middleware.test.ts`.
- SDK step-up consumer contract documented at `primebrick-v3-sdk/docs/dev-guide/authentication.mdx:267-277`.

RBAC / access control:
- SDK RBAC has explicit deny-by-default evaluation with admin/system bypasses (`primebrick-v3-sdk/src/auth/rbac.ts:31-82`) and HTTP/NATS enforcement wrappers (`rbac-enforce.ts`).
- RPC route construction fails closed when non-public routes lack permissions (`primebrick-v3-sdk/src/http/rpc-router.ts:547-559`).

Field-level encryption / privacy engineering:
- AES-256-GCM field sealing exists with subject-bound AAD and authentication failure rejection (`primebrick-dal-v3/src/crypto/field-seal.ts:1-21`, `:54-94`).
- Per-record DEK custody is transactional and plaintext DEKs never persist; shredded keys are terminal (`primebrick-v3-sdk/src/kms/dek-custody.ts:1-25`, `:52-96`).
- Mesh root custody uses RAM+Redis, root never at rest with data, write path fail-closed until anchor ceremony (`primebrick-v3-sdk/src/kms/internal-kms-provider.ts:1-18`, `:63-75`).
- KMS ceremony routes implement genesis/rotation initiation with MFA step-up metadata (`primebrick-us-v3/kms/src/controllers/http/kms-actions-route.ts:98-150`).
- FLE is actually used on CRM personal data fields: customer email/tax code (`primebrick-us-v3/crm/src/domain/entities/customer_entity.ts:118-130`), local address fields (`local_address_entity.ts:42-80`), contact value/label (`customer_contact_entity.ts:42-52`), consent IP/user-agent (`customer_consent_entity.ts:53-58`), plus write-only provider/S3 secrets.
- FLE wire guard strips secured fields unless explicit `fieldsecurity.{entity}.{column}.read` grant; bare `*` and admin do not bypass it (`primebrick-v3-sdk/src/http/entity-router.ts:523-554`). Audit values are value-stripped per viewer (`:556-587`) and exports require separate `.export` leaf (`:840-858`).

Audit / retention:
- DAL audit writes field-level deltas for write ops and stores ciphertext for secured fields, never plaintext (`primebrick-dal-v3/docs/dev-guide/audit-trail.mdx:280-315`).
- Frozen write-time actor display name is intentional privacy design (`audit-trail.mdx:26-44`).
- Audit retention is 12 months by default and physically dropped by partition maintenance (`audit-trail.mdx:70-78`). This contradicts older public docs saying indefinite retention.

OpenAPI / availability / integrity:
- OpenAPI spec is generated from the same route tables serving traffic (`primebrick-v3-sdk/docs/dev-guide/openapi-generation.mdx:6-19`), and `makeServiceRoutes` derives routes+spec from one declaration (`primebrick-v3-sdk/src/http/service-routes.ts:1-4`, `:126-130`).
- SDK exports health-check and service-registry machinery (`primebrick-v3-sdk/src/index.ts` exports around `:194-200`, `:410-417`); scanner detects these only textually, so deeper proof per service is still needed.

### I4. Framework-specific interim classification

| Framework | Interim evidence verdict |
|---|---|
| SOC 2 | No SOC 2 audit/report and no scanner mapping. Some technical controls supporting SOC 2 criteria exist (RBAC, MFA, audit, health/OpenAPI/encryption), but current docs table is manual alignment, not audit evidence. Public framing must be “supports evidence/control implementation”, never “SOC 2 compliant/certified”. |
| NIST CSF 2.0 | Manual docs mapping exists, no scanner mapping and no systematic CSF profile/assessment. Good candidate for explanatory mapping, not proof of certification (CSF is voluntary guidance anyway). |
| CISA ZTMM 2.0 | Narrow strong evidence exists for phishing-resistant passkeys + MFA step-up. It does not prove whole-platform Zero Trust maturity. Use only scoped claims about identity/authentication controls unless broader assessment is built. |
| PCI DSS | Strong relevant evidence for key management/access control/FLE exists, but PCI DSS applies only when cardholder data is in scope. No evidence of full PCI DSS applicability or assessment. Treat as payment-sector technical alignment, not general compliance. |
| ISO/IEC 27001/27002 | Strongest existing public/security family. Real implementation evidence exists for several controls; scanner indexes them textually. But ISO 27001 certifies an organization's ISMS, not a software product by itself. Must frame as “supports/maps/implements technical controls”, never “ISO-certified product” absent audit. |
| ISO/IEC 27017 | No existing references found in website/docs/code beyond this plan. Candidate for cloud-security grouping because platform is cloud-native/deployable, but no evidence mapping exists today. |
| ISO/IEC 27018 | No existing references found. Strong potential mapping to FLE/PII-in-cloud, but no explicit evidence mapping exists today. |
| ISO/IEC 27701 | Only a reference link in GDPR docs (`gdpr-data-protection.mdx:90-93`); no implementation mapping. Strong conceptual fit with FLE/audit/privacy engineering, but organizational PIMS processes remain outside software. |
| ISO/IEC 29100 | No existing references found. Treat as supporting vocabulary/framework, probably not a standalone public page unless user decides otherwise. |

### I5. Privacy-law readiness state from existing plans

Read so far: GDPR, CCPA, CPRA readiness plans.
- **GDPR**: strong architectural primitives exist (FLE, RBAC, audit retention/frozen attribution), but rights machinery is absent: DSR intake/access/erasure orchestration/restriction/object flags/data inventory/retention minimization (`analysis-gdpr-readiness.md:208-230`). Soft-delete is not erasure; crypto-shredding machinery exists but is not yet orchestrated as a rights lifecycle.
- **CCPA**: same DSR core is absent; 45-day SLA registry, verification, cross-store export, deletion evidence, opt-out plumbing are all missing (`analysis-ccpa-readiness.md:195-216`).
- **CPRA**: baseline CCPA plus deltas. Sensitive-private-communications exposure is significant because AI conversations/email payloads are plaintext in current analysis; SPI classification, GPC middleware, correction workflow, communications protection, retention disclosure are missing (`analysis-cpra-readiness.md:180-201`).
- These readiness files were rescoped to **platform primitives only** and explicitly forbade website/docs work inside that program. This website lane is separately authorized, but it must not pretend those primitives are already implemented.

HIPAA/GLBA/FERPA and AI/accessibility inventories are not yet read in this pass.

---

> **Lifecycle rules**: plans live here; only fully-done plans move to
> `COMPLETED/` (one-way archive — nothing inside is ever revisited).
> Drift (unresolved tasks/notes) MUST be re-homed to an open plan before
> archiving. See `PLAN-CONVENTIONS.md` — it is the normative doc.
