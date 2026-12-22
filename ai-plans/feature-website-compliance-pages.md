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
| `primebrick-workspace/ai-plans/feature-website-soc-deep-treatment.md:126-128` | VINCOLO PERSONAS binding: al SOC non frega niente del codice — mai snippet di codice come protagonisti (al massimo marginalia); i protagonisti sono i meccanismi di prova | dottrina cross-lane che risponde alla domanda preview-slot senza doverla chiedere: il medium di evidenza è l'artefatto operativo, non il codice |
| `primebrick-workspace/ai-plans/feature-website-soc-deep-treatment.md:86` | user verbatim iter 5: "il codice che cazzo c'entra? se metti codice allora devi dire cosa fa il DEV non cosa ottiene" — census del machinery reale, poi ricostruzione stereotipata onesta del flusso reale, mai screenshot | metodo vincolante per le preview compliance: census del meccanismo reale → recreation fedele dei formati reali con valori stereotipati, onestamente etichettata |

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
| 2026-12-18 10:55 UTC | R2-D AI/accessibility + fresh perimeter census | ✅ done | evidenze trascritte in Part I6/I7/I8; matrice consolidata in Part J; nessuna implementazione website toccata | spiegare la matrice in chat e fare UNA sola domanda di perimetro prima delle aggregazioni |
| 2026-12-18 11:20 UTC | round decisions user 2026-12-18 (settori, framing abilitatore, dottrina verità, perimetro A, 4 piani dedicati) | ✅ done | decisioni verbatim trascritte in Part K; draft creati: `feature-privacy-hyper-compliance.md`, `feature-ai-governance-compliance.md`, `feature-accessibility-conformance.md`, `analysis-compliance-perimeter-expansion.md` | commit path-scoped 5 file + prossima singola domanda: sector map R2-E |
| 2026-12-18 11:45 UTC | sector map ratification (user: "perfetto") | ✅ done | mappa 7 settori trascritta in Part K7 con placement Data Act/CRA ratificati | prossima singola domanda: aggregazione catene di evidenza dentro i settori |
| 2026-12-18 12:10 UTC | megamenu + per-acronym ratification (user verbatim, chiude la domanda aggregazione come violazione di protocollo) | ✅ done | Part K8: megamenu "Compliances & Regulations", ogni acronimo pagina propria sempre, catene MAI fuse; lezione di processo trascritta | verificare struttura URL/megamenu Use Cases nel website e proporre la singola domanda successiva |
| 2026-12-18 12:40 UTC | IA = specchio Use Case esatto ratificato (user verbatim, quarta volta) + anatomia pagina use-case estratta | ✅ done | Part K10: round 2 CHIUSO, flat megamenu + index catalogo, niente hub settore; correzione protocollo #2; Part L: sequenza sezioni verificata da soc-team.astro, modello contenuto per-articolo | prossima singola domanda round 3: contenuto dello slot PREVIEW — simulazione vs artefatto reale |
| 2026-12-18 13:20 UTC | megamenu content model ratificato con screenshot (user verbatim) | ✅ done | Part K11: megamenu 1:1 — prima voce overview "Tutte le compliances" (specchio "Tutti i Casi d'Uso"), poi una voce per pagina acronimo con icona+nome+tagline; MIEI "visual group headers" corretti e uccisi; settori = tassonomia per catalogo/ordinamento, non righe header | singola domanda ancora aperta: contenuto slot PREVIEW (non risposta dall'utente in questo turno) |
| 2026-12-18 14:00 UTC | preview-slot doctrine adottata da correzione cross-lane ratificata (soc-deep iter 5) — domanda NON posta per protocollo | ✅ done | Part M: codice mai medium di evidenza; census machinery reale → ricostruzione stereotipata onesta mai screenshot; artefatti pubblici reali (VPAT) come prova terminale; simulazione editoriale disconnessa morta | prossima singola domanda round 3: coverage depth — quali obblighi diventano sezioni |
| 2026-12-18 15:00 UTC | visual self-explanation doctrine ratificata (user verbatim su artefatto soc-deep) + coverage depth DERIVATA da verbatim ratificati — domanda A/B/C ritirata, mai posta | ✅ done | Part M4: preview deve spiegare da sola visivamente, pill morte, testi mai veicolo della spiegazione; Part M5: copertura corpus rilevante completa — niente omesso silenziosamente, combinazioni licenziate, framing abilitatore copre obblighi deployer, scope honesty per capitoli non-prodotto | round 3 sostanzialmente chiuso → prossima: domanda pilota + apertura round 4 |
| 2026-12-18 15:40 UTC | utente: "quando inizio a vedere qualcosa????" — round 4 compresso, pilota GDPR, esecuzione preview-first | ✅ decisione trascritta | Part N: worktree isolato `primebrick-v3-website-compliance` su `feature/compliance-pages` da develop (main tree occupato dalla lane soc-deep); pattern preview mirrorato da soc-deep; iteration 1 = hero + coverage skeleton + Art.32 flagship FLE + Art.17 compatto | spec RED → implementazione → GREEN → prova del 9 in questo turno |
| 2026-12-18 16:05 UTC | GDPR preview iteration 1 SHIPPED — spec 11/11 GREEN, astro check 0 errori, prova del 9 superata | ✅ done | RED confermato (8 fail) prima di scrivere riga di implementazione; visual verificato con screenshot reale (browser, 1440px, en); HTTP: en/it 200, de 404; website commit pushato su `feature/compliance-pages`; dev server worktree live su :4322 per valutazione utente — MAI sulla 4321 | **valutazione utente del template** — iterare su correzioni o ratificare; poi template scale-out sulle 28 pagine restanti |
| 2026-12-18 16:30 UTC | PROTOCOL CORRECTION #3 — user: "tutto astro live e non cazzate fake! abbiamo HMR e cmq lavori su pagine separate!" — architettura serving corretta | ✅ done | N5 ratificata: preview nel MAIN TREE servita dal dev server reale :4321 con HMR, mai proxy mai porte inventate; isolamento lane = solo git path-scoped; file copiati nel main tree, HMR 200 al primo hit, spec 11/11 GREEN contro il server reale :4321 riusato dall'harness, en/it 200 de 404, soc-deep intoccato e co-vivo; commit path-scoped su feature/soc-deep-treatment pushato (solo i 6 file compliance); server :4322 spento, worktree dormiente | **valutazione utente del template su :4321** — iterazioni future editano direttamente nel main tree |
| 2026-12-18 17:00 UTC | user: "è bellissima, ma perché sto guardando una pagina sul GDPR e basta? non mi torna" — la pagina pilota era orfana: la FAMIGLIA è il prodotto | ✅ iteration 2 shipped | catalogo `/preview/compliance/` live: 7 settori ratificati, 29 tessere con tagline reali en/it (asset che scala), GDPR viva e linkata, loop di navigazione chiuso (backlink GDPR→catalogo), nota onesta di iterazione; spec RED (8 fail) → GREEN 11/11 contro :4321 reale + GDPR spec ancora verde; visual verificato su screenshot; commit su branch condiviso | **valutazione utente della struttura famiglia** — settori/tagline/organizzazione; poi: prossima pagina pilota o megamenu preview |

> Standalone plan. Related open compliance context: `analysis-privacy-compliance-us-regulations.md`, `feature-privacy-retention-matrix.md`, `arch-conformity-center.md`. This is a website/messaging lane, not the implementation lane of the compliance program.

| 2026-12-18 | RESTRUCTURING 2-level IA completed — megamenu + overview + privacy sector page definitive ×6 | ✅ spec compliance-ia 42/42 GREEN on live :4321; astro check 0 errors; visual prova del 9 (super-hero, GDPR section, megamenu open) | website `225f24c` pushed; previews canonized+deleted; super-hero design: sector thesis + visual section index | user evaluation live |

## Status: 🟠 TOC — doctrine VALIDATED by user (Part P8); overview+privacy frozen as aesthetic reference; building: megamenu 7-tile mirror + all 6 missing sector pages ×6 — Plan date: 2026-12-18 21:30 UTC / 22:30 CET

| # | Task (detail level — one row per task, not per topic) | Status | When | Notes |
|---|--------------------------------------------------------|--------|------|-------|
| 1 | Documentation deep-dive website + workspace + compliance plans before TIC | ✅ done | 2026-12-18 | receipts and ledger above |
| 2 | Seed plan created in `primebrick-workspace/ai-plans/` | ✅ done | 2026-12-18 | this file; commit in this same turn |
| 3 | TIC round 1 — governance/truthfulness/product framing questions to user | ✅ done | 2026-12-18 | user answers transcribed in Part E; website lane explicitly authorized |
| 4 | TIC round 2 — inventory of regulations, grouping, page ordering, hub/URL/navigation | ✅ done | 2026-12-18 | closed in K10: inventory ✅ perimeter ✅ sectors ✅ megamenu ✅ per-acronym ✅ IA flat mirror ✅ |
| 5 | TIC round 3 — page anatomy, copy source-of-truth, preview/evidence assets, language rollout | ✅ done | 2026-12-18 | anatomy Part L; copy/languages mirror; preview doctrine Part M (M1-M4); coverage derived M5 |
| 6 | TIC round 4 — implementation architecture + final exhaustive RED spec design | ⏳ not done | — | must end with zero open questions before PROCEED |
| 7 | Create website feature branch before first tracked product edit | ⏳ not done | — | proposed slug: `feature/compliance-pages` |
| 8 | Write final persistent spec and execute it RED before implementation | ⏳ not done | — | spec must encode end-user visible result, not mechanism |
| 9 | TOC implementation in `primebrick-v3-website` | ⏳ not done | — | only after explicit PROCEED and complete TIC |
| 10 | Execute spec GREEN in-session + browser/HTTP prova del 9 on real dev stack | ⏳ not done | — | browser-visible result, never assumptions |
| 11 | Update ledger/task table + path-scoped commits + pushes every turn | ⏳ partial | 2026-12-18 | commits pushed through `3e3ef44`; Part K decisions + 4 spawned-plan drafts commit follows in this same turn |
| 12 | Spawn delta-closure plans for privacy/AI/accessibility/emerging-frameworks so gaps become "in roadmap → assumed true" | ✅ done | 2026-12-18 | `feature-privacy-hyper-compliance.md`, `feature-ai-governance-compliance.md`, `feature-accessibility-conformance.md`, `analysis-compliance-perimeter-expansion.md` — detailed virgin-session drafts per user order |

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

- **GDPR**: strong architectural primitives exist (FLE, RBAC, audit retention/frozen attribution), but rights machinery is absent: DSR intake/access/erasure orchestration/restriction/object flags/data inventory/retention minimization (`analysis-gdpr-readiness.md:208-230`). Soft-delete is not erasure. The FLE lane has since made the *mechanism* of crypto-erasure real for declared secured fields (M7 GREEN in `feature-field-security-fle.md`), but that is still not a GDPR rights workflow: intake, verification, cross-store erasure orchestration, deadline tracking and evidence registry remain absent.
- **CCPA**: same DSR core is absent; 45-day SLA registry, verification, cross-store export, deletion evidence, opt-out plumbing are all missing (`analysis-ccpa-readiness.md:195-216`).
- **CPRA**: baseline CCPA plus deltas. Sensitive-private-communications exposure is significant because AI conversations/email payloads are plaintext in current analysis; SPI classification, GPC middleware, correction workflow, communications protection, retention disclosure are missing (`analysis-cpra-readiness.md:180-201`).
- **HIPAA**: strong identity/authentication exists, but HIPAA-required platform primitives are missing or partial: idle-timeout automatic logoff, break-glass emergency access, purpose-tagged disclosure logging, 6-year configurable retention, object-body encryption, tamper-evident audit, tenant isolation, backup/restore machinery (`analysis-hipaa-readiness.md:220-243`). Public framing can only be “technical controls that can help a brick/deployment”, never HIPAA-ready.
- **GLBA**: MFA exists, but the plan verifies it is opt-in per route and there is no MFA-assurance floor. Missing: declarative MFA enforcement, disposal enforcement ≤2 years, inventory machinery, anomaly monitoring, tenant isolation, complete encryption/secret hygiene (`analysis-glba-readiness.md:201-224`). GLBA is a financial-institution/service-provider framework, not a general badge.
- **FERPA**: tenant isolation is the top blocker; disclosure recordkeeping for the life of the record, consent writing flows, anti-redisclosure export metadata and certified return/destruction are absent (`analysis-ferpa-readiness.md:175-197`). FERPA cannot be presented as supported today.
- These readiness files were rescoped to **platform primitives only** and explicitly forbade website/docs work inside that program. This website lane is separately authorized, but it must not pretend those primitives are already implemented.

### I6. AI-governance inventory (R2-D)

No existing first-party website/docs/code references found to **EU AI Act**, **ISO/IEC 42001**, **ISO/IEC 23894**, **ISO/IEC 42005**, or **NIST AI RMF** outside this plan. There is therefore no existing AI-governance mapping to reuse.

Strong implementation evidence that can support honest AI-governance content:

- The AI service is inference-only: it does **not** execute application tools itself; the caller drives the tool loop (`primebrick-us-v3/ai/docs/dev-guide/index.mdx:13-17`, architecture at `:57-77`).
- Write/action tools are user-gated: `client-tool-call` events become pending confirmations, “the action never executes itself”; a bounded 8-step loop prevents runaway continuations (`primebrick-us-v3/ai/fe/src/use-agentic-wire.svelte.ts:18-27`, `:65-68`, `:617-628`). Confirmation executes locally; decline is a first-class result (`:687-718`).
- There is a persistent browser E2E contract proving confirmation gates actions (`primebrick-fe-v3/src/e2e/agentic-assistant-tools.spec.ts:27-44`, `:188-242`).
- Conversations are ownership-scoped: `created_by` is the owner and every operation reaches only the actor's rows unless an escalation grant exists (`primebrick-us-v3/ai/src/services/conversations.service.ts:77-96`). Delete physically cascades messages + conversation in one transaction (`:191-210`).
- The assistant's user-facing contract states that write actions are confirmed, audited like user actions, and bounded by the user's permissions (`primebrick-us-v3/ai/docs/user-guide/index.mdx:26-47`).
- RAG is grounded in product documentation through pgvector/HNSW and a local `search_docs` tool (`dev-guide/index.mdx:43-77`).
- The default LLM is local/self-hosted (mistral.rs container, Qwen3-4B-Instruct) but any OpenAI-compatible endpoint can be configured (`dev-guide/index.mdx:314-322`). This is important sovereignty evidence, not proof of legal compliance.
- Optional PII redaction exists for cloud LLMs: emails/phones/cards replaced before the LLM call (`primebrick-us-v3/ai/src/services/redaction.ts:1-18`, `:31-33`, `:47-87`). Live config census in the parent privacy analysis found `redact_pii=false` (`analysis-privacy-compliance-us-regulations.md` ledger 2026-12-15 23:09), so it is an available control, not an enforced default.
- Per-request telemetry exists for model, token counts, tool steps, RAG hits, latency and errors (`dev-guide/index.mdx:219-235`), and feedback rows exist (`:237-247`). However `ai_telemetry` currently has no retention enforcement; B2 retention-matrix analysis confirms zero partition/retention governance for it before B2 implementation (`feature-privacy-retention-matrix.md:43-49`, `:60-65`).
- Rate limiting exists per user, optionally distributed through Redis (`dev-guide/index.mdx:143-156`).

AI-governance gaps / truth constraints:

- No AI Act applicability analysis, no provider/deployer role analysis, no risk classification, no Article 50 transparency audit/copy review, no high-risk determination, no FRIA/impact assessment, no model inventory/change governance artifact, no dataset/provenance governance, no AI incident process, no bias/robustness/evaluation program, no formal human-oversight policy.
- The confirmation architecture is strong technical evidence for human control over consequential actions, but it is not by itself “human oversight compliance”: the law/standards also require role assignment, competence, procedures, logging, risk assessment and deployment context.
- EU AI Act legal baseline refreshed empirically on 2026-12-18: Regulation (EU) 2024/1689 is in force; EUR-Lex shows a consolidated version dated 2026-07-27 after Regulation (EU) 2026/1744. This means any future article-level page must use the **current consolidated text**, not the original 2024 text alone. Article 50 transparency obligations for systems interacting directly with natural persons are especially relevant to the assistant, but exact amended scope/application dates must be read in the consolidated text before copywriting.
- ISO/IEC 42001:2023 is an organizational AI management-system standard; ISO/IEC 23894:2023 is AI risk-management guidance; ISO/IEC 42005:2025 is AI-system impact-assessment guidance; NIST AI RMF 1.0 is a voluntary, non-sector-specific framework for trustworthy AI. None is a product certification automatically conferred by code.

### I7. Accessibility inventory (R2-D)

Legal/standard nature verified from official sources on 2026-12-18:

- **WCAG 2.2** is a W3C Recommendation/web standard with testable success criteria at A/AA/AAA; it is not itself a law.
- **Section 508** is a US federal ICT accessibility requirement for federal agencies/procurement; the revised standards incorporate WCAG 2.0 Level A/AA, not WCAG 2.2.
- **EN 301 549 v3.2.1** is a harmonised European accessibility standard for ICT products/services, important in procurement; it references WCAG 2.1 A/AA for web parts.
- **VPAT** is a reporting template/document format, not a certification and not a standard.
- **European Accessibility Act (Directive (EU) 2019/882)** is a real law, but applies to specified consumer products/services after 28 June 2025 (including operating systems and e-commerce elements). It is not automatically applicable to every B2B admin framework; applicability must be assessed before using it as a headline.

Implementation/evidence reality:

- The FE repo has a real axe-core audit script (`primebrick-fe-v3/scripts/axe-audit.mjs`). It scans a curated list of **18 routes** (`:43-64`) using cumulative WCAG 2.0/2.1/2.2 A/AA/AAA plus Section 508 and EN 301 549 tags (`:66-83`) and writes `public/vpat/vpat-data.json` (`:202-207`).
- The audit is **manual**, not build-enforced: `test:a11y` exists (`primebrick-fe-v3/package.json:32-33`) but is not in `prebuild`, `build`, `test`, or `check` (`package.json:9-37`). The script intentionally exits 0 even with violations (`axe-audit.mjs:219-223`).
- The current committed audit data in both FE and docs is stale: audit date `2026-09-27T23:07:39.220Z`, axe `4.12.1`, 18 routes, **73 violations**, 676 passes, 29 incomplete (`primebrick-fe-v3/public/vpat/vpat-data.json`; same content in docs). The package now uses axe-core `4.14.0`, so the artifact is not current.
- The docs VPAT page is honest and useful: it states the data is generated from automated axe scans, provides PDF download, marks criteria without automated coverage as “Not Evaluated”, and documents the ~50/86 WCAG 2.2 automated coverage limitation (`primebrick-v3-docs/pages/getting-started/vpat-2.5-int.mdx:8-19`; `primebrick-v3-docs/src/components/VpatReport.tsx:386-423`).
- The docs build copies the FE audit JSON and generates the PDF (`primebrick-v3-docs/scripts/sync-vpat-data.mjs:20-36`; `generate-vpat-pdf.mjs:28-40`), but it does not rerun the accessibility audit.
- Website home claims “automated axe-core scans on every route, every build” in all languages (`primebrick-v3-website/src/i18n/translations.ts:232-242` and translations). This is **not true today**: the scan covers a curated 18-route list and is not chained into the FE build.
- CTO use-case copy says “the compliance scanner checks common accessibility issues” (`src/i18n/use-cases/pages/cto.ts:211-213`). This is **not true today**: the compliance scanner framework list has no WCAG/accessibility framework (`primebrick-v3-docs/scripts/compliance-scan.mjs:597`).

Accessibility aggregation consequence: this is the best candidate for a tightly aggregated family because WCAG, VPAT, Section 508 and EN 301 549 naturally form one evidence chain: testable standard → automated scan → conformance report → procurement/legal frameworks. But the page must say “evidence pipeline exists; current report is dated and contains violations”, never “WCAG compliant”.

### I8. Expanded perimeter discovered in fresh research (not yet scope-ratified)

The following relevant frameworks were **not** in the first candidate list and have zero or near-zero first-party coverage today. They must be consciously included or excluded; silently omitting them would make “full spectrum” ambiguous.

- **EU Cyber Resilience Act — Regulation (EU) 2024/2847**: horizontal cybersecurity requirements for products with digital elements, explicitly including software products. This is potentially a **direct product/manufacturer law**, unlike NIS2 (which primarily obliges operators/entities). EUR-Lex Article 1-2 verified. FOSS nuance matters: applicability depends on making available in the course of commercial activity; recitals/guidance discuss monetisation, paid support, data-use conditions and donations. This is highly relevant because Primebrick is MIT-licensed but may also be commercially supported/distributed. No existing repo mapping found.
- **DORA — Regulation (EU) 2022/2554**: EU digital operational resilience for financial entities and ICT third-party risk/contract arrangements. It is vertical finance, previously discarded in the FLE website lane as “vertical” (`feature-website-fle-section.md:32`), but the user's current “full spectrum” instruction reopens it consciously. No readiness plan exists.
- **EU Data Act — Regulation (EU) 2023/2854**: fair access/use of data, connected-product data access, cloud/data-processing-service switching and interoperability. Potentially relevant to data portability/export and self-hosting/no-lock-in positioning. No existing mapping found.
- **ISO/IEC 27555:2021** — guidelines on PII deletion. Highly relevant to erasure architecture/FLE. Official ISO page notes edition 2 is in FDIS as of 2026-11-06, so content must mention revision state if used. No existing mapping found.
- **ISO/IEC 42005:2025** — AI system impact assessment. Missing from the first ISO candidate list; naturally belongs with ISO 42001/23894 in AI governance.
- **European Accessibility Act — Directive (EU) 2019/882**: belongs in accessibility inventory but requires narrow applicability analysis; it is not interchangeable with EN 301 549.
- **Geographic privacy expansion candidates** (not deeply inventoried yet): UK GDPR/DPA 2018, Swiss FADP, Canada PIPEDA/PIPA, Brazil LGPD, Japan APPI, ePrivacy/cookie rules. “Full spectrum” cannot mean literally every privacy law on earth without exploding the hub; the perimeter needs a user decision.
- **US government/cloud procurement candidates** (not deeply inventoried): FedRAMP/StateRAMP. Narrow but important if the go-to-market includes public-sector SaaS. No evidence mapping exists.
- **COPPA/FCRA**: already consciously excluded from the platform privacy program (`analysis-privacy-compliance-us-regulations.md` Part I3/J3). They should not silently re-enter the catalog; if included, the honest page would be “not supported/out of scope unless vertically built”, which may or may not be desirable marketing.

---

## Part J — Consolidated evidence matrix (candidate family × truth today — NOT yet an aggregation decision)

Legend: **Strong** = implementation evidence exists and can be demonstrated; **Partial** = useful primitives exist but important gaps remain; **Mapping-only** = text/manual alignment exists but weak/no implementation verification; **Absent** = no current product/docs evidence found. “Org external” means the requirement is inherently organizational/deployment/legal and software can only enable it.

| Candidate | Legal/standard nature | Product evidence today | Truth constraint / risk | Candidate aggregation hypothesis (not ratified) |
|---|---|---|---|---|
| GDPR | EU privacy law; controller/processor/deployer obligations | **Partial/Strong for primitives**: FLE, RBAC, audit, retention machinery, ownership-scoped AI conversations, erasure mechanism for secured fields | DSR/erasure orchestration/data inventory/restriction/objection/consent flows absent; tenant isolation absent. Cannot say “GDPR compliant”. | Privacy & data protection, likely lead page/family. |
| CCPA+CPRA | California privacy law; CPRA is amendment, not separate statute | **Partial**: same security/data primitives; export/delete generic mechanisms exist | DSR registry/verification/45-day SLA/GPC/SPI/correction/limit-use absent. Must be one page/family, not two separate cards. | Same privacy family; paired with GDPR as rights machinery comparison. |
| ISO/IEC 27701 | Privacy information management system standard; organizational | **Mapping-only/Partial technical** — only one docs reference; privacy primitives exist | PIMS is organizational; software cannot itself be “certified” as the customer's PIMS. 2025 edition is standalone per ISO. | Supporting standard inside privacy family, not standalone law page. |
| ISO/IEC 27018 | Public-cloud PII processor guidance | **Absent as mapping**; strong potential fit with FLE/audit/self-hosting | No explicit implementation mapping today. 2025 edition verified. | Privacy/cloud privacy controls section. |
| ISO/IEC 29100 | Privacy framework/terminology | **Absent** | Useful vocabulary, weak commercial recognition. | Supporting reference, probably not card. |
| ISO/IEC 27555 | PII deletion guidelines | **Strong conceptual fit** because crypto-erasure/FLE exists | No explicit mapping; edition 2 in FDIS as of 2026-11-06. | Strong supporting section in erasure/privacy content. |
| HIPAA | US healthcare law; covered entities/business associates | **Partial**: identity/MFA/audit/FLE primitives | Missing break-glass, idle logoff, purpose-disclosure log, 6y retention, backup/restore, object encryption, tenant isolation. Not ePHI-ready. | Sectoral/regulated-data family. |
| GLBA | US financial safeguards law | **Partial**: MFA/RBAC/audit/FLE primitives | Missing MFA-assurance floor, disposal enforcement, inventory, monitoring, tenant isolation. | Sectoral/regulated-data family. |
| FERPA | US education-records law | **Partial/weak**: audit/consent seed/RBAC | Tenant isolation and disclosure recordkeeping absent; consent write flow absent. | Sectoral/regulated-data family. |
| PCI DSS | Payment-card industry standard, contractual/industry scope | **Partial**: FLE/key custody/RBAC/MFA evidence relevant to some requirements | Only applies if cardholder data in scope; no full PCI assessment. Must not imply general PCI compliance. | Sectoral/payment section; may stay separate from HIPAA/GLBA/FERPA if user wants precision. |
| ISO/IEC 27001 | ISMS certification standard for organizations | **Partial/Strong technical**: RBAC, MFA, audit, encryption, secure SDLC evidence; scanner/manual mappings exist | Certifies an organization's ISMS, not a software product. Current docs overstate some controls (multi-tenant isolation/immutable audit). | Security governance lead standard. |
| ISO/IEC 27002 | Control catalogue companion to 27001 | **Strong technical** in several controls, especially FLE citations already public | Control guidance, not a certificate. | Same ISO security governance family as 27001. |
| ISO/IEC 27017 | Cloud security controls guidance | **Absent as mapping** | No explicit mapping; 2026 edition verified. | Cloud-security section within security governance/privacy-cloud family. |
| SOC 2 | AICPA attestation report criteria, US market assurance | **Partial technical**: security/availability/processing-integrity/confidentiality/privacy support evidence | No audit/report. Docs table is manual alignment. Never “SOC 2 compliant/certified”. | US security assurance section inside security governance. |
| NIST CSF 2.0 | Voluntary US cybersecurity-risk framework | **Mapping-only/Partial** manual table + real controls | No formal CSF profile/current-state assessment. Not a certification. | Same US security assurance section as SOC 2/CISA. |
| CISA ZTMM 2.0 | US Zero Trust maturity model | **Strong but narrow**: passkeys/WebAuthn + MFA step-up | Does not prove whole-platform Zero Trust maturity across all five pillars. | Same US security assurance section, scoped to identity pillar unless broader proof exists. |
| NIS2 | EU cybersecurity directive for essential/important entities | **Partial**: scanner maps Article 21(2) textually; real controls exist | Scanner cannot prove incident process, continuity, supply-chain governance. “All 10 covered” public claim is unsafe. | EU cyber-resilience family. |
| OWASP Top 10/ASVS | Engineering security standards/frameworks | **Strong-ish technical**: validation, RBAC, parameterized access, auth, tests; scanner mapping exists | Not law and not certification; useful proof of engineering discipline. | Engineering-control baseline inside security governance. |
| EU Cyber Resilience Act | EU product cybersecurity regulation for products with digital elements | **Absent as explicit mapping**; secure development/audit/update primitives may be relevant | Potentially direct manufacturer obligations depending commercial FOSS analysis. Must be consciously scoped before inclusion. | Product-cybersecurity law, possibly separate from NIS2 despite both being “cyber”. |
| DORA | EU financial digital operational resilience law | **Absent** | Vertical finance/ICT third-party risk; no readiness plan. | Sectoral/regulated-data or regulated-operational-resilience family. |
| EU Data Act | EU data access/use/cloud switching/interoperability law | **Absent as mapping**; export/self-host/no-lock-in positioning may fit | Requires legal applicability analysis; no product mapping today. | Data governance/portability candidate. |
| EU AI Act | EU AI regulation; risk-based provider/deployer obligations | **Partial/Strong technical seeds**: human confirmation, ownership isolation, audit, local model default, redaction option, telemetry/feedback | No applicability/risk/transparency/governance mapping. Current consolidated 2026 text must be used. | AI governance lead law. |
| ISO/IEC 42001 | AI management-system organizational standard | **Absent as mapping**; technical seeds exist | Organizational management system, not a software feature. | AI governance supporting standard. |
| ISO/IEC 23894 | AI risk-management guidance | **Absent** | Guidance/framework, not certification. | AI governance supporting standard. |
| ISO/IEC 42005 | AI system impact assessment guidance | **Absent** | 2025 standard; no assessment machinery/artifacts. | AI governance supporting standard. |
| NIST AI RMF | Voluntary US AI risk framework | **Absent** | Useful trustworthy-AI vocabulary (valid/reliable, safe, secure, transparent, explainable, privacy-enhanced, fair). | AI governance supporting reference. |
| WCAG 2.x | W3C web accessibility standard | **Partial/Strong pipeline**: real axe audit machinery + VPAT rendering | Current artifact is stale and has 73 violations; scan not build-enforced; manual review required. Cannot claim conformance. | Accessibility family, one aggregated page. |
| VPAT 2.5 INT | Accessibility conformance report template | **Strong artifact pipeline**: JSON + HTML + PDF generation exists | Template is not certification; current report is dated. | Same accessibility page as WCAG. |
| Section 508 | US federal ICT accessibility procurement requirement | **Partial via VPAT mapping** | Uses WCAG 2.0 A/AA, not 2.2; Chapters 4-6 manual. | Same accessibility page. |
| EN 301 549 | EU harmonised ICT accessibility standard/procurement reference | **Partial via VPAT mapping** | Many clauses manual; not same as European Accessibility Act. | Same accessibility page. |
| European Accessibility Act | EU accessibility law for specified consumer products/services | **Absent as applicability mapping** | Narrow applicability; do not use as generic proof. | Accessibility page legal-context section if included. |
| COPPA/FCRA | US child privacy / consumer reporting laws | **Absent by design** | Already excluded in privacy program; inclusion would be an exclusion/not-supported statement, not a support page. | Probably excluded unless user wants explicit “not supported” scope page. |
| FedRAMP/StateRAMP | US government cloud procurement authorization paths | **Absent** | Relevant only if targeting government cloud offerings; very heavy organizational/evidence process. | Probably excluded unless go-to-market says public sector. |
| Global privacy laws beyond EU/California | LGPD, PIPEDA, UK GDPR, Swiss FADP, APPI, ePrivacy etc. | **Not inventoried deeply** | “Full spectrum” cannot literally mean every national law without scope explosion. | Requires explicit user perimeter decision. |

---

## Part K — Round 2 user decisions (2026-12-18 ~12:00 CET — BINDING, never reopen)

### K1. Taxonomy axis — SECTORS, not geography (verbatim user decision)

> "siamo sicuri che li vogliamo mettere insieme perché sono americani? io
> preferivo più per settore (Health, FinTech, Sec IT, etc.), come il primo
> punto, quello è un settore a tutti gli effetti, che sia americano o eu o
> altro."

Binding consequences:
- Hub/pages are grouped by **sector/domain**, never by jurisdiction. Privacy
  & data protection is itself a full sector, transversal across EU/US/any law.
- Candidate sector map (NOT yet ratified — this is the next single question):
  **Privacy & Data Protection** (GDPR, CCPA+CPRA, ISO 27701/27018/29100/27555,
  EU Data Act candidate) · **Sec IT / Security Governance** (ISO 27001/27002/
  27017, SOC 2, NIST CSF, CISA ZTMM, NIS2, OWASP, CRA candidate) · **Health**
  (HIPAA) · **FinTech** (GLBA, PCI DSS, DORA) · **Education** (FERPA) ·
  **AI Governance** (EU AI Act, ISO 42001/23894/42005, NIST AI RMF) ·
  **Accessibility** (WCAG, VPAT, Section 508, EN 301 549, EAA legal context).
- Each acronym still gets its own page dignity per the original user story;
  sectors organize the hub, they do not erase per-acronym pages. Natural
  clusters (CCPA+CPRA one page; WCAG/VPAT/508/EN301549 evidence chain) are
  aggregation questions still open in R2-E.

### K2. Enabler framing — deepened verbatim (BINDING copy/design principle)

> "non siamo la compliance né la promessa, siamo l'abilitatore, noi dobbiamo
> contenere tutti i meccanismi ma certe cose sono fuori dal nostro contesto!
> i backup non li facciamo noi ma ci assicuriamo che siano compliant per
> costruzione !!! @fieldsecurity()"
>
> "PrimeBrick abilita non promette certificazioni, noi supportiamo cose che
> altrimenti renderebbero il prodotto non certificabile !! che è peggio!"

Operational consequences for ALL page copy:
- Pages present **mechanisms the platform contains** — without which the
  deployer's product could not even be certifiable/conformable.
- Out-of-context items (backup infrastructure, org policies, contracts,
  roles) are never promised; instead we show how our construction makes
  them conformable. Canonical example ratified: backups are the deployer's
  job, but `@FieldSecured` guarantees backups physically contain only
  ciphertext — compliance-by-construction, not operational promises.
- The worst positioning is being the reason a product is **not certifiable**;
  the mission is removing exactly those blockers.

### K3. Truth doctrine — verbatim ratified, consistent with soc-deep-treatment lane

> "SE C'È UN PIANO O UN CODICE ALLORA È IN ROADMAP E QUINDI ASSUNTO PER VERO!!!
> NON È VERO QUANDO NON ESISTE PROPRIO O È BUCATO E NON C'È UN PIANO O UNA
> REMEDIATION IN ATTO, QUELLO SOLO È KO!"

Matrix: exists+works → TRUE · plan-or-code exists → in roadmap → ASSUMED TRUE ·
doesn't exist → KO fabrication · broken+no plan → KO · broken+active
plan/remediation → in roadmap → TRUE.

User applied it explicitly in this round: AI governance and accessibility are
treated as true on the website **because dedicated plans now exist** ("noi qui
lo daremo per scontato come true, se c'è un piano = a breve si farà!").
Consequence: claims may narrate the roadmap as direction-truth, but must
still be mechanism-true — never invent mechanisms not in any plan/code.

### K4. Perimeter — option A ratified verbatim

> "A - spettro completo prodotto, se nel mentre altre normative/compliances
> rientrano allora le citeremo in modo opportuno, se non rientrano oggi amen!"
>
> "voglio tutto! tutto! approfondimento con piano dedicato"

Binding: full product-relevant spectrum INCLUDING CRA, DORA, EU Data Act,
EAA and the deepening of AI/accessibility — with dedicated plans (K5).
Country-by-country privacy expansion, FedRAMP/StateRAMP, COPPA/FCRA stay on
the watch-list: cited opportunistically if they naturally re-enter scope,
never force-included.

### K5. Spawned dedicated plans (this turn — the user asked for drafts a virgin session can adopt)

| Plan | Covers | Key content |
|---|---|---|
| `feature-privacy-hyper-compliance.md` | Privacy circle end-to-end: blocks B3–B9 + D1–D9 of the parent program, ISO/IEC 27555 reference; user closes it with a parallel session | cold-start reading order, existing evidence file:line, per-block delta, TIC question map, acceptance criteria |
| `feature-ai-governance-compliance.md` | EU AI Act applicability + ISO 42001/23894/42005 + NIST AI RMF; AI governance machinery delta | strong existing seeds file:line, applicability questions, machinery candidates, coordination constraints |
| `feature-accessibility-conformance.md` | Curative: fresh audit, pipeline truthfulness, remediation, manual-eval workflow, component-level eval; absorbs parked `lighthouse-a11y-vpat-plan.md` | verified current state, false public claims ledgered, open decisions inherited |
| `analysis-compliance-perimeter-expansion.md` | CRA, DORA, EU Data Act, EAA applicability analysis + watch-list | per-framework TIC questions, FOSS/commercial CRA analysis, output = verdict matrix + feature spawn |

Redistribution ratified by structure: ISO/IEC 27555 lives in the privacy plan
(it is PII deletion guidance), ISO/IEC 42005 lives in the AI governance plan
(it is AI impact assessment). The expansion plan references both delegations.

### K6. Consequence for R2-E

The aggregation proposal must now be presented as a **sector map** — the next
single question to the user, one at a time, after these decisions are
explained in chat.

### K7. Sector map — RATIFIED 2026-12-18 (user: "perfetto", never reopen)

Seven sectors, binding hub taxonomy. Each acronym keeps its own page dignity
per the original user story; sectors organize the hub index only.

| Sector | Contents | Notes |
|---|---|---|
| **Privacy & Data Protection** | GDPR, CCPA+CPRA, ISO/IEC 27701, ISO/IEC 27018, ISO/IEC 27555, **EU Data Act** | transversal sector; Data Act placement ratified here (anti-lock-in/portability narrative) |
| **Sec IT — Security & Cyber Resilience** | ISO/IEC 27001, ISO/IEC 27002, ISO/IEC 27017, SOC 2, NIST CSF 2.0, CISA ZTMM 2.0, NIS2, OWASP, **Cyber Resilience Act** | CRA placement ratified here — product-security law inside the security governance sector |
| **Health** | HIPAA | |
| **FinTech** | GLBA, PCI DSS, DORA | |
| **Education** | FERPA | |
| **AI Governance** | EU AI Act, ISO/IEC 42001, ISO/IEC 23894, ISO/IEC 42005, NIST AI RMF | |
| **Accessibility** | WCAG, VPAT, Section 508, EN 301 549 + European Accessibility Act legal context | |

Still OPEN (next single questions, one at a time): hub URL shape, per-sector
page ordering, relationship with existing docs-site compliance pages.
Round-2 inventory is closed.

### K8. Megamenu + per-acronym pages — RATIFIED 2026-12-18 verbatim (never reopen)

> "Abbiamo deciso questa via, ognuna di loro è una pagina, tutte insieme sono
> il megamenu 'Compliances & Regulations'? avevamo deciso questo! che cazzo
> ti inventi ora?"

Binding consequences:
- Navigation form: a megamenu titled **"Compliances & Regulations"**.
- **EVERY acronym = its own page. ALWAYS.** Evidence chains are NEVER merged:
  WCAG, VPAT, Section 508 and EN 301 549 each get their own page even when
  the underlying evidence artifact is the same scan/report; same for ISO
  27001/27002/27017, ISO 42001/23894/42005, ISO 27701/27018/27555. Shared
  evidence is an implementation concern (reusable content components),
  never a reason to collapse pages.
- CCPA+CPRA stays ONE combined page — it was a single entry in the user's
  original story and CPRA is an amendment of CCPA, not a separate law.
- The 7 sectors (K7) group the page entries inside the megamenu/hub.
- Full page inventory implied: Privacy 6 (GDPR, CCPA+CPRA, ISO 27701,
  ISO 27018, ISO 27555, EU Data Act) · Sec IT 9 (ISO 27001, ISO 27002,
  ISO 27017, SOC 2, NIST CSF, CISA ZTMM, NIS2, OWASP, CRA) · Health 1
  (HIPAA) · FinTech 3 (GLBA, PCI DSS, DORA) · Education 1 (FERPA) ·
  AI Governance 5 (EU AI Act, ISO 42001, ISO 23894, ISO 42005, NIST AI RMF) ·
  Accessibility 4+ (WCAG, VPAT, Section 508, EN 301 549 — EAA appears as
  legal context unless the expansion analysis promotes it). ~29 pages total.

**PROTOCOL CORRECTION recorded**: the within-sector aggregation question
asked in chat violated the rule "never ask what plans/docs already answer" —
the original user story ("per acronimo, ognuna ha una sua pagina") had
already decided per-acronym pages. Lesson transcribed: before any TIC
question, re-check the ratified story parts; aggregation/merging proposals
that contradict per-acronym dignity are dead on arrival.

### K9. Use-case structure — verified empirically 2026-12-18 (facts, not decisions)

The model to mirror, verified in `primebrick-v3-website`:
- URL pattern: `/[lang]/use-cases/` hub index + `/[lang]/use-cases/<slug>/`
  per persona (6 personas: visionary-entrepreneur, cto, solution-architect,
  tech-leader, developer, soc-team — order is semantic by descending decision
  power, user directive).
- Megamenu already exists as pattern: `src/components/svelte/UseCasesMegaMenu.svelte`
  — flat list of persona entries, each with key/color/icon, presentation data
  in-component, copy in `src/i18n/use-cases/` (dedicated i18n module family,
  `getPersonasCopy`/`getMenuCopy`/`getHubCopy` per language).
- Hub index `src/pages/[lang]/use-cases/index.astro` (163 lines) renders the
  catalog with the same persona metadata.
- `VirtualTourMegaMenu.svelte` also exists — megamenu is the established nav
  pattern for families; multiple megamenus coordinate via a `megamenu-open`
  window event (opening one closes the others).
- All pages `prerender = true`, `getStaticPaths` over `LANGUAGES`.

Open IA consequence (next single question): with ~29 acronym pages across 7
sectors, does the megamenu link flat-directly to every page (mirroring use
cases, sectors as visual groups only) or do sectors become intermediate hub
pages? Not derivable from the use-case mirror because use cases have no
sector layer — the user decides.

### K10. IA = EXACT use-case mirror — RATIFIED 2026-12-18 verbatim (never reopen)

> "COME USE CASES DIO CANE!!! CAZZO!!! QUARTA VOLTA CHE LO DICO!!!"

Binding consequences — the information architecture is not a design space,
it is the use-case structure applied as-is:
- **Flat megamenu**: every entry links DIRECTLY to its acronym page. No
  intermediate sector hub pages.
- **One index catalog page** at the family root, mirroring
  `use-cases/index.astro`.
- **URL pattern** mirrors use cases: `/[lang]/<family-slug>/<page-slug>/`.
  Working family slug: `/compliance/` (proposed in chat in the message the
  user reviewed; user corrected the IA question but not the slug — adopted
  as working decision, trivially reversible until implementation).
- **ROUND 2 IS CLOSED.** Inventory ✅, perimeter ✅, sector taxonomy ✅,
  megamenu form ✅, per-acronym pages ✅, IA flat mirror ✅.

CORRECTED by K11 (2026-12-18 later): the sentence "sectors exist ONLY as
visual groups/headers inside the megamenu" was MY invention — the user never
said it and explicitly corrected it. Dead. See K11 for the ratified megamenu
content model.

**PROTOCOL CORRECTION #2 recorded**: the flat-vs-sector-hub question was the
second consecutive violation of the same rule — the answer ("structured like
the use cases") was in the ratified story since message 1. Root cause: I keep
treating scale differences (29 vs 6 entries) as license to reopen ratified
structure. They are not. The mirror is binding even when the mirror is
imperfect; implementation problems get solved inside the structure, never
by reopening it. Before writing ANY TIC question: grep the ratified parts
(K1–K10, original story) for the answer first — if it is there, the question
is dead.

### K11. Megamenu content model — RATIFIED 2026-12-18 verbatim with screenshot evidence (never reopen)

> "no non ci capiamo. il mega menu, come per use cases, è 1:1 con i punti che
> hai elencato e a cui corrisponde una pagina, e come vedi c'è sempre una
> overview page 'Tutti i casi d'uso' -> 'Tutte le compliances'??? ora è
> chiaro?"

The user attached a screenshot of the live use-cases megamenu: first entry
**"Tutti i Casi d'Uso"** (home icon — the overview/catalog page link), then
the persona entries in a 2-column grid, each entry = icon tile + name +
one-line tagline (e.g. SOC Team: "Evidenze, non promesse.").

Binding megamenu model for "Compliances & Regulations":
1. **First entry: the overview page** — mirroring "Tutti i Casi d'Uso" →
   ours is **"Tutte le compliances"** (per-language mirror copy). It links
   the family index/catalog page.
2. **Then one entry per page, 1:1** — every megamenu entry corresponds to
   exactly one acronym page. Nothing else in the megamenu: no sector
   headers as non-page furniture invented by me, no grouping apparatus that
   breaks the 1:1 correspondence. The use-case megamenu is the exact visual
   and structural mirror: icon tile + name + tagline per entry.
3. The 7 sectors remain the ratified taxonomy (K7) — they organize the
   catalog/overview page content and the entry ORDERING inside the megamenu
   (the use-case megamenu itself uses semantic ordering, not visual
   headers); they are NOT megamenu header rows and NOT intermediate pages.
   Exact ordering/accent-color mapping is a round-4 implementation detail.
4. Entry count = page count: ~29 entries + the overview entry. Scale is an
   implementation problem solved INSIDE the structure (grid layout),
   never a reason to reopen it (protocol correction #2 applies).

**Misread correction recorded**: in K8/K10-era chat I had transcribed
"sectors as visual groups/headers inside the megamenu" — my invention,
explicitly killed by the user. The megamenu is a pure flat 1:1 entry list
with the overview first, exactly like use cases.

---

## Part L — Round 3 opening: use-case page anatomy, verified empirically (2026-12-18)

Source: `primebrick-v3-website/src/pages/[lang]/use-cases/soc-team.astro` (205
lines, read in full) — soc-team chosen as the most compliance-adjacent persona.

### L1. Page section sequence (the mirror template)

1. **Hero** — persona badge chip (icon+label), H1 persona name, colored
   tagline, intro paragraph, two CTAs: contact (gradient) + "read the docs"
   linking to `https://docs.primebrick.dev` (target _blank).
2. **Preview frame** — browser-chrome mock (3 dots + window title + live
   badge pulsing "LIVE"), containing a simulated product surface: audit-log
   rows with mono font, signals panel, compliance evidence panel. NOTE: the
   use-case preview is a SIMULATION of the product, not real artifacts.
3. **"What changes"** — grid of cards (icon in colored tile + title + body html).
4. **Workflow** — 5-step horizontal stepper cards (icon, mono label, title, body).
5. **Compliance sample** — mono artifact block: comment header + `<pre>`
   syntax-highlighted content. This section type already exists in the mirror.
6. **Capabilities** — pill chips row.
7. **Quote** — big quotation mark svg + blockquote + attribution.
8. **FAQ** — `<details>/<summary>` accordion items.
9. **Prev/next navigation** — two large cards linking adjacent persona pages
   (semantic order ring).
10. **Footer** with per-page final CTA copy.

### L2. Construction facts

- Copy lives in per-page i18n modules: `src/i18n/use-cases/pages/soc-team.ts`
  + `pages/common.ts` shared (`pickLang` per language); personas hub copy in
  `src/i18n/use-cases/personas.ts`.
- `getStaticPaths` over LANGUAGES, `prerender = true`, `Head` with per-page
  metaTitle/metaDescription/pagePath.
- Accent color per persona (soc-team = rose) used consistently: badge, CTAs,
  icon tiles, glows, prev/next hover.
- Ambient background: fixed blurred color glows.
- HTML injection in copy via `set:html` for rows/bodies — the copy modules
  own rich inline formatting.

### L3. Mapping to the compliance family (user story, ratified)

User story verbatim: "dopo la hero le sezioni sono TITLE / WHAT|HOW+PREVIEW"
and "nelle pagine le sezioni sono ogni singolo art. di legge o combinazione
di cose che può produrre un preciso risultato". Interpretation binding for
round 3: the page hero presents the acronym; each content section is keyed
to a legal article/obligation (or a combination producing one precise
result) with WHAT the obligation means + HOW Primebrick enables it +
PREVIEW evidence. The use-case section sequence above is the skeleton;
the section CONTENT model is per-article.

### L4. Round-3 genuinely-open items (checked against ratified parts first)

- Copy architecture: ANSWERED by mirror (per-page i18n modules + common).
- Languages: ANSWERED by mirror (all LANGUAGES, prerendered).
- Docs relationship: LARGELY answered by mirror — hero already links
  docs.primebrick.dev as deep-dive; per-page deep links to specific docs
  pages (vpat-2.5-int, compliance-assessment, gdpr-data-protection) follow
  the same pattern.
- PREVIEW slot content: NOT answered anywhere — the mirror uses simulated
  product mocks, but the compliance family exists to prove "we really
  support it" and real artifacts exist (VPAT PDF, audit rows, ciphertext
  samples, scanner output, passkey ceremonies). Simulation vs real artifact
  vs real-artifact-in-mock-frame is a genuine user decision with truth
  implications — the next single question.

---

## Part M — Round 3: preview-slot doctrine — ADOPTED from cross-lane ratified correction (2026-12-18)

The preview-slot question (simulation vs real artifact vs hybrid) is ANSWERED
without asking, per protocol — the user ratified the doctrine in the parallel
soc-deep lane hours ago. Sources: `feature-website-soc-deep-treatment.md:86`
(user verbatim iteration 5) and `:126-128` (personas constraint binding from
content-review).

### M1. User verbatim (soc-deep iteration 5, 2026-12-18)

> "il codice che cazzo c'entra? se metti codice allora devi dire cosa fa il
> DEV non cosa ottiene!!! la preview non doveva essere la cerimonia e le
> passphrases?!?!"

### M2. Binding doctrine for compliance-page previews

1. **Code is NEVER the evidence medium** for this audience — code is the
   developer's language. Buyers/auditors/SOC readers verify through
   operational artifacts. At most marginalia, never protagonists.
2. **Method**: census the REAL machinery first (doc receipt, file:line) —
   then build a **stereotyped recreation of the real flow/artifacts**: real
   formats, real sequence, real operational truths, stereotyped values.
3. **Honesty label always**: "Ricostruzione stereotipata — il flusso reale,
   mai uno screenshot" / "Stereotyped recreation — the real flow, never a
   screenshot". Never fake screenshots, never unlabeled invention.
4. **Disconnected editorial simulation is dead** (former option B): a mock
   invented without census of the real mechanism violates the doctrine.
5. Where a real publishable artifact exists (the VPAT PDF is already a
   public downloadable document; scanner output is published in docs), the
   page may surface the REAL artifact access (download/viewer link) as the
   terminal proof — consistent with "Evidenze, non promesse". The recreation
   inside the preview frame illustrates; the real artifact access proves.
6. Secrets-adjacent flows (key ceremonies, passphrases, ciphertext samples)
   are ALWAYS recreated with stereotyped values — never real material,
   obviously; the recreation uses the REAL formats verified in the census
   (lengths, alphabets, structures) so a technical reader recognizes them.


### M4. Visual self-explanation doctrine — RATIFIED 2026-12-18 verbatim (never reopen)

(Note: M4/M5 precede M3 physically because this file is a ledger in
ratification order — read M3 first for the round-3 status snapshot.)

> "la preview fa' piuttosto cagare e togli anche la pill, se la preview non
> spiega senza fare testi allora è una merda !"

Binding consequences for every compliance-page preview:
1. **The preview must explain BY ITSELF, visually.** If understanding it
   requires reading texts, the preview has failed — "se non spiega senza
   fare testi allora è una merda". The visual composition IS the
   explanation: objects, positions, states, flows, presence/absence,
   before/after. Words inside the frame are at most one-two-word anchors
   on the objects themselves, never narration.
2. **No pill/chip labels** that narrate what the visual should be showing.
   The recreation-label chip ("✓ Ricostruzione stereotipata…") is dead as a
   pill — a label that explains what you are looking at is proof the visual
   is not explaining. Honesty about the recreation is carried by the page
   context/caption outside the evidence frame, never by furniture inside it.
3. Text columns beside the preview do NOT rescue a weak visual — the facts
   list and paragraphs exist for depth, but the preview must stand alone:
   a visitor who reads NOTHING must still come away understanding the
   mechanism.
4. Quality bar verbatim: "fa' piuttosto cagare" on the iteration-5 state —
   the recreation of record (text-labeled acts, chip rows) does NOT meet
   the bar. The bar is: visual self-explanation, artifact-real formats,
   zero narration furniture.
5. This doctrine constrains the soc-deep artifact too, but that artifact is
   the parallel lane's territory — this plan never edits it; the doctrine
   binding HERE governs the compliance pages from their first draft.

### M5. Coverage depth — DERIVED from ratified user verbatim, not asked (2026-12-18)

The A/B/C coverage question is closed by derivation, because the answer was
already in ratified user words — asking it would have been protocol
violation #3:
- Original story: "nelle pagine le sezioni sono ogni singolo art. di legge
  o combinazione di cose che può produrre un preciso risultato" — sections
  ARE the obligations, individually or in combinations producing one
  precise result.
- User ambition verbatim: "voglio ESSERE IPER COMPLIANT!" + "voglio tutto!
  tutto!"

Binding coverage doctrine:
1. **Nothing relevant is silently omitted** — every obligation of the
   framework that touches the product/deployer relationship gets covered.
   Cherry-picking only mechanism-backed obligations is dead (former
   option A dead by derivation).
2. **Combinations are licensed**: obligations that together produce one
   precise result may share a section — coverage is full, but section count
   is driven by results, not by article arithmetic.
3. **Enabler framing covers non-mechanism obligations**: where the
   obligation is a deployer process (e.g. GDPR art. 33 breach notification
   in 72h), the section shows what the obligation means and what the
   platform hands the deployer to satisfy it — never omitted because "it's
   not ours".
4. **Scope honesty for non-product chapters**: framework parts that do not
   touch the product relationship at all (supervisory authorities,
   penalties, member-state procedural law) are declared out-of-scope in a
   short honest note — never silently skipped, never essayed.
5. Depth varies naturally: mechanism-backed sections get the full
   WHAT|HOW+PREVIEW treatment; the rest get compact honest coverage. This
   is not a "hybrid option" — it is the consequence of the truth doctrine.

---

### M3. Round-3 status after this adoption

- anatomy ✅ verified (Part L) · copy architecture ✅ mirror · languages ✅
  mirror · docs relationship ✅ mirror · preview doctrine ✅ this part.
- Coverage depth: CLOSED by derivation in M5 (written after this note —
  ordering here is ratification order, not logic order).

---

---

## Part N — Round 4 compressed: pilot decision + preview-first execution architecture (2026-12-18)

Context: user — "torniamo alle nostre pagine, quando inizio a vedere
qualcosa????" The TIC rounds 1-3 are closed; the user's urgency ratifies the
compressed execution path: the preview-iteration pattern already proven by
the soc-deep lane IS the round-4 architecture for the validation phase.
Canonization architecture (megamenu wiring, i18n ×6 modules, catalog,
production URLs) is designed when the pilot preview is ratified, not before.

### N1. Pilot — GDPR (working decision by the lane, correctable)

The user did not pick among GDPR/PCI/WCAG — they asked for visible output
instead. Lane decision, stated openly: GDPR, because (a) richest verified
mechanism backing (FLE, audit, retention, crypto-erasure), (b) the privacy
lane is closing the DSR circle in parallel — the page can cite
roadmap-truth, (c) it is the flagship of the Privacy sector and exercises
the hardest content case: if the template holds for GDPR, the other 28 are
downhill.

### N2. Worktree isolation — verified facts

- `primebrick-v3-website` main tree is on `feature/soc-deep-treatment` with
  the parallel lane's ACTIVE uncommitted work — same-tree branching would
  hijack foreign state. Lane isolation: git worktree at
  `primebrick-v3-website-compliance/` on branch `feature/compliance-pages`
  from `develop` (60b4eee, verified up-to-date with origin).
- Spec harness contract (`specs/support/server-setup.mjs`): reuses healthy
  :4321 — which serves the WRONG tree for this lane. All spec runs use
  `SPECS_FORCE_EPHEMERAL=1` so the harness boots astro dev from the
  worktree. User visual iteration: dedicated dev server from the worktree
  on a distinct port, never touching :4321.

### N3. Preview iteration pattern (mirrored from soc-deep, verified)

- Page: `src/pages/[lang]/preview/compliance-gdpr.astro` — prerendered,
  en+it only, `noindex`, preview badge with iteration number, never linked
  from production nav; copy inline en+it inside proof components.
- Proof components: `src/components/preview/compliance/*.astro`.
- Sitemap: `EXCLUDE_PATHS` extended with `preview/compliance-gdpr`
  (filesystem-glob does not see getStaticPaths filtering — pattern
  replicated from `preview/soc-deep`).
- Spec: `specs/compliance-gdpr-preview.spec.ts` — fetch-based vitest
  encoding END-USER truths (route 200, markers present, fabrication guards
  absent), never mechanism tests.
- Canonization ×6 deletes the preview forever — same contract as soc-deep.

### N4. Iteration 1 content scope (this turn)

1. Hero — GDPR badge, title, enabler-doctrine tagline, intro, CTAs.
2. Coverage skeleton — the obligation map as page structure (permanent
   feature, not scaffolding): chapters grouped, sections keyed to articles.
3. Flagship section: **Art. 32 — Security of processing** with the FLE
   backup-by-construction visual (the user's own canonical example:
   backups are the deployer's job, but `@FieldSecured` makes them contain
   only ciphertext). Visual doctrine M4: self-explaining composition, zero
   narration furniture, stereotyped real-format artifacts.
4. Art. 17 — Right to erasure, compact honest treatment (crypto-erasure).

Truth discipline: every claim verified against the Part I/J evidence matrix
— FLE/crypto-erasure/audit are TRUE-today; DSR machinery is roadmap-truth
and phrased as such per the truth doctrine.

---

### N5. PROTOCOL CORRECTION #3 — serving architecture (user verbatim 2026-12-18,
binding, never reopen)

User verbatim: "tutto astro live e non cazzate fake! abbiamo HMR e cmq lavori
su pagine separate!" — the worktree+separate-port architecture was
over-engineering. THE RATIFIED SERVING ARCHITECTURE for website preview lanes:

- preview files live in the MAIN TREE (`primebrick-v3-website`), served by
  the real dev server on **:4321** with HMR — never proxies, never invented
  ports, never separate trees for serving;
- lane isolation is a GIT-level concern only (path-scoped commits, disjoint
  filesets) — NOT a filesystem/serving concern. The lanes' preview pages are
  disjoint files by construction (`preview/soc-deep` vs
  `preview/compliance-gdpr` + disjoint component dirs + disjoint specs) —
  they coexist in one tree with zero interference, and HMR picks new files
  up live (verified: 200 on first hit);
- the only shared-file touch is `sitemap.xml.ts` EXCLUDE_PATHS — one-line
  array, entries coexist;
- iteration happens editing files in the MAIN TREE directly; spec runs
  reuse the healthy :4321 server (no SPECS_FORCE_EPHEMERAL — the spec
  verifies the exact surface the user looks at, the strongest prova del 9);
- the worktree `primebrick-v3-website-compliance` + branch
  `feature/compliance-pages` are DORMANT artifacts of the superseded
  architecture — never edit there again; cleanup candidate.

---

---

## Part O — STRUCTURAL CORRECTION: 2 levels, acronyms are inner-page SECTIONS (ratified verbatim 2026-12-18, SUPERSEDES K8 one-page-per-acronym)

User verbatim: "ci deve essere stato un fraintendimento, è a 2 livelli, come
use case! il megamenu e 'all compliances' sono la stessa natura in viste
diverse, tutte portano a L2 (Privacy e protezione dei dati, Sicurezza e
cyber resilienza, etc.), e quelle che tu hai fatto come L3 dividendole in
ACRONIMI mi piace un sacco e mantienila come la vedo in all compliances, ma
non sono pagine sono SEZIONI DELLA PAGINA e quindi portano a un punto
preciso della pagina — la pagina è 'Privacy e protezione dei dati'."

THE RATIFIED STRUCTURE (never reopen):
- **L1**: megamenu + `/compliance/` overview — same nature, two views.
  Both lead to L2.
- **L2**: the 7 SECTOR pages — `/compliance/privacy/` etc. THE PAGE IS THE
  SECTOR. Mirrors use-cases persona pages (6 personas ↔ 7 sectors).
- **L3**: acronyms are SECTIONS inside the sector page — megamenu/overview
  tiles link to ANCHORS (`/compliance/privacy/#gdpr`). Never routes.
- tiles are live where the sector page exists, inert elsewhere — honest
  state discipline unchanged.
- sector page anatomy (user verbatim): super-hero at top (sector-level,
  design open — user invites proposals), then "una serie di HEROS WOW che
  URLANO" — each acronym section carries the GDPR-page-style hero (badge,
  big acronym, colored tagline, intro) the user loves; deep content inside
  the sections that have it.
- the GDPR preview content is STUPENDA per user verdict and becomes the
  GDPR section of the privacy page verbatim; its former hero is actually
  section-level — the sector needs its own super-hero.
- user verdicts on record: overview page "mi piace molto", GDPR page
  "LA TROVO STUPENDA", section-heroes series "mi piace".

Historical note: K8's "strict one-page-per-acronym" is superseded — the
user's intent all along was acronym UNITS, and the unit turned out to be
the inner-page section, not the route. The CCPA+CPRA exception dissolves
into the model (it is a section, as are all acronyms).

---

---

## Part P — TIC REDO: THE COMPLETE RATIFIED DOCTRINE (2026-12-18, user order verbatim: "FASE TIC, DOTTRINA, TUTTO DA RIFARE — DOVE SONO LE COSE CHE TI HO DETTO IO")

This part supersedes every contradicting interpretation in earlier parts wherever they conflict. It is transcribed from the user's verbatim directives only — no agent inventions. User validation pending in chat before any TOC.

### P1 — The megamenu is the USE CASES megamenu mirror. PERIOD. (verbatim: "NO HO DETTO CHE LA VOGLIO COME USE CASE MEGA MENU, GIA DETTO!")

The megamenu "Compliances & Regulations" is the exact structural mirror of the Use Cases megamenu:
- first entry: **"Tutte le compliances"** with the home icon → the overview page (mirror of "Tutti i Casi d'Uso");
- then **exactly 7 tiles — one per sector page** — flat, small, compact. Verbatim: "sarà molto più piccola e vedrò solo le 7 cazzo di pagine";
- **NO acronym tiles in the megamenu. NEVER.** Acronyms are not pages — they are inner-page sections — therefore they have no place in the megamenu. Verbatim: "le altre (gdpr, l3) non sono pagine ma sezioni";
- NO sector-group furniture either — the tiles ARE the sectors; there is nothing to group. The 29-tile grouped panel I built was a double violation: wrong content (acronyms) AND wrong shape (a wall of text instead of the compact mirror).

### P2 — Two levels. PERIOD. (verbatim: "CHE LA VOGLIO A 2 LIVELLI, GIA DETTO!")

- **L1** — the overview page `/compliance/` ("Tutte le compliances"): the full family catalog.
- **L2** — the 7 sector pages: Privacy e protezione dei dati, Sicurezza e cyber resilienza, Sanità, FinTech, Istruzione, Governance dell'AI, Accessibilità.
- **There is no L3 as pages.** Acronyms (~29) are inner-page SECTIONS of sector pages. Verbatim: "2 livelli, il terzo è sezione inner page".

### P3 — The megamenu and the overview are the same nature in two views (verbatim: "il megamenu e 'all compliances' sono la stessa natura in viste diverse, tutte portano a L2")

- megamenu = the compact view: 7 tiles → the 7 sector pages.
- overview = the detailed view: the 7 sectors WITH their acronym tiles inside — the user loves this shape verbatim: "quelle che tu hai fatto come L3 dividendole in ACRONIMI mi piace un sacco e mantienila come la vedo in all compliances". Acronym tiles in the overview link to the SECTION ANCHORS inside the sector pages (`/compliance/privacy/#gdpr`).
- both lead to L2 — the megamenu to the page top, the overview tiles to precise sections. Everything is navigation into the same 7 pages.

### P4 — Navigation is complete. Nothing is ever dead (verbatim: "Se non riesco a navigare perfettamente come voglio le pagine io non ti faccio andare avanti")

- **ALL 7 sector pages exist** — therefore every megamenu tile is live and every overview tile is live.
- **The inert/dimmed tile treatment dies** — it was an agent invention, never requested. No dead tiles anywhere, ever. A sector page with hero-only sections is a complete page: sections carry their full hero (acronym, tagline, description) — real content — and deep content canonizes section by section over time. Depth grows; navigation is never incomplete.

### P5 — Sector page anatomy (verbatim: "una serie di HEROS WOW che URLANO")

- super-hero at top, sector-level (implemented proposal awaiting user verdict);
- then the series of acronym SECTION heroes — each in the shape the user already judged stupenda on GDPR: big acronym, regulation badge where applicable, colored tagline, intro;
- deep content inside sections that have it — GDPR keeps its canonized content (coverage map, Art. 32 FLE visual, Art. 17 crypto-erasure) verbatim as the GDPR section of the privacy page.

### P6 — Doctrines still binding from before (unchanged)

- enabler doctrine: never certification promises, "gli obblighi sono tuoi, i meccanismi sono dentro";
- coverage: nothing relevant silently omitted; scope notes honest;
- visual self-explanation: visuals explain without words, zero narration furniture inside frames;
- truth: no invented personas/quotes; roadmap-truth always phrased as roadmap;
- all artifacts definitive ×6 languages from the first write — no previews for new pages.

### P7 — What the implementation owes (TOC checklist, only after user validation of this doctrine)

1. Megamenu rewrite: 7 sector tiles + all-entry — SMALL, mirror of use cases. The 29-tile grouped panel is DEAD.
2. Build the 6 missing sector pages (sec-it, health, fintech, education, ai-governance, accessibility) — super-hero + complete series of section heroes, ×6 languages.
3. Overview stays as built (user loves it) — tiles already anchor-linked; verify all live.
4. Privacy page stays as built pending user verdict on the super-hero.
5. Spec update: megamenu smallness pinned (7 tiles, no acronym tiles, no dead tiles), complete navigation pinned (every tile live everywhere).

---

### P8 — USER VALIDATION + aesthetic-reference constraint (2026-12-18, verbatim)

User verbatim: "corretto, ma non toccare l'attuale OVERVIEW PAGE e la GDPR
PAGE, sono talmente belle che le voglio tenere finché la reference estetica
ti sia replicabile mentre fai la prima pagina".

- Doctrine Part P VALIDATED — TOC authorized.
- `/compliance/` overview and `/compliance/privacy/` (the GDPR content)
  are FROZEN as the aesthetic reference — no restructuring, no reskinning.
  The only permitted touch is wiring-completion the doctrine itself demands
  (tiles flipping live as sector pages come into existence): zero aesthetic
  change, and it is declared transparently in the report.
- The first new sector page (sec-it) is built replicating that aesthetic —
  it is the proof the reference is replicable.

---

> **Lifecycle rules**: plans live here; only fully-done plans move to
> `COMPLETED/` (one-way archive — nothing inside is ever revisited).
> Drift (unresolved tasks/notes) MUST be re-homed to an open plan before
> archiving. See `PLAN-CONVENTIONS.md` — it is the normative doc.

---

### P9 — TOC execution ledger (2026-12-19, in-session)

Spec-first chain honored: spec updated to Part P truths → RED 45 failed/39 passed
→ implementation → GREEN.

**Implemented:**

1. `src/i18n/compliance/copy-sector-heroes.ts` — sector super-hero copy ×7 sectors
   ×6 languages (eyebrow/tagline/intro — the sector thesis that unites each family).
2. `MenuCopy.sectorTaglines` — short menu taglines (3-6 words) ×7×6 in
   copy-en-it/copy-rest; the megamenu tile descriptor asset.
3. `src/i18n/compliance/sectors.ts` — single source of truth: SECTOR_ORDER,
   SECTOR_SLUG (sec-it→security), SECTOR_MEMBERS, SECTOR_ACCENT, SECTOR_ICON.
4. `src/components/svelte/ComplianceMegaMenu.svelte` — REWRITTEN small: exact
   use-cases mirror (560px panel, all-entry + 7 flat sector tiles in 2-col grid,
   zero acronym tiles, zero group headers, zero dead tiles). The 29-tile wall is dead.
5. `src/components/compliance/sector-page.astro` — shared L2 template replicating
   the frozen privacy anatomy without touching it: super-hero (eyebrow/h1/thesis
   tagline/intro/CTAs) + visual section index + wow section-hero series with anchors;
   accent color parametrized per sector (sec-it rose, health emerald, fintech amber,
   education violet, ai-governance sky, accessibility cyan).
6. Six route files: security, health, fintech, education, ai-governance,
   accessibility — thin wrappers, `prerender = true`, ×6 languages.
7. Overview: LIVE_SECTORS completed (the single permitted wiring touch — zero
   aesthetic change, declared per P8): every acronym tile now live-linked to its
   section anchor.

**Verification (all in-session):**

- RED before implementation: 45 failed / 39 passed (new truths pinned).
- GREEN after: **84/84 passed** against the real dev server on :4321 (reused,
  nothing booted) — megamenu smallness, never-acronyms, overview ×6 live anchors,
  all 7 sector pages ×6 with sections+anchors, zero certification self-claims,
  previews dead.
- `astro check`: **0 errors**.
- Prova del 9 visual (playwright MCP on the real server): megamenu open — small
  panel, home entry + 7 tiles, Italian chrome correct; `/it/compliance/security/`
  super-hero with rose accent + 9-tile visual index; anchor navigation
  `/it/compliance/security/#soc-2` landing exactly on the SOC 2 section hero —
  the wow series confirmed (SOC 2 / NIST CSF / CISA ZTMM heroes in sequence).

**Incident mid-flight**: heredoc escaping ate the apostrophe escapes in the Italian
copy block (parse error, 500s) — root-caused, fixed by rewriting the it block with
double-quoted strings; lesson: never heredoc-copy with embedded escapes, write the
script file instead.

---

### P10 — Privacy page iteration directives (2026-12-19, user verbatim) + doc receipts

User directives verbatim: "partiamo come prima pagina dalla compliance/privacy.
mi piace ma è troppo larga rispetto al resto, via i sotto link alle sezioni, la
hero si chiude con le cta CONTATTI e DOCS. le cta sono sbagliate per stile e
forma. [intro copy] -> un po' banale, stiamo presentando PrimeBrick e la come o
cosa protegge la privacy dei dati personali. Quindi non devi spiegare quanto è
importante, ma quanto siano fighi noi nel farlo bene!"
Megamenu: APPROVED ("mega menu a 2 colonne grazie!") — no further work.

Parsed directives:
1. Width: the page is too wide vs the rest of the site — align to the canon width.
2. The visual section-index below the hero DIES — the hero closes with the CTAs.
3. CTAs wrong in style and shape — adopt the site canon exactly.
4. Intro copy rewritten PrimeBrick-centric: not "how important/regulated data is"
   (banal) but how great WE are at doing it well. COPY DOCTRINE generalized:
   sector intros present PrimeBrick excellence, never the importance of the topic.
   Applied to privacy NOW; other sectors revisited when their pages iterate.

Doc receipts (read this session, file:line):
- src/components/use-cases/dev/dev-variant-shell.astro:106 — hero container
  `mx-auto max-w-5xl` — THE canon content width.
- dev-variant-shell.astro:118 — primary CTA canon: `rounded-xl bg-gradient-to-r
  from-sky-500 to-cyan-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg
  shadow-sky-500/20 transition-all hover:scale-105`.
- dev-variant-shell.astro:119 — secondary CTA canon: `rounded-xl border
  border-slate-700 bg-slate-900/50 px-5 py-2.5 text-sm font-semibold
  text-slate-200 transition-all hover:border-sky-500 hover:text-sky-400`.
- src/pages/[lang]/compliance/privacy/index.astro:79,107 — the two max-w-6xl
  offenders (hero + index); sections already max-w-5xl.
- compliance components coverage-map.astro:19, art32-fle-proof.astro:35,
  art17-erasure-proof.astro:18 — already max-w-5xl, conformant.
- privacy CTAs (index.astro:86-101) — rounded-lg flat blue + border: the wrong
  shape the user flagged.
- user ordering "CONTATTI e DOCS": Contatti primary (gradient) first, Docs
  secondary (bordered) second.

Scope: privacy page edits + copy-sector-heroes privacy intro ×6 + sector-page.astro
template inherits the anatomy fixes (width, no index, canon CTAs) — the template
replicates the ratified aesthetic, which is now THIS. Overview untouched (no
feedback, still frozen-loved).

### P11 — Iteration execution ledger (2026-12-19, in-session)

Spec-first chain: 127 anatomy pins RED → implementation → **211/211 GREEN**
against the real :4321 server. One spec bug found mid-run: the width pin caught
the compiled Tailwind css definitions inside <style> instead of markup usage —
fixed to pin class-attribute usage (the end-user truth), never weakened.

Implemented:
1. privacy/index.astro — hero max-w-5xl canon, section index DEAD (hero closes
   with CTAs), CTAs canon shape: Contatti primary gradient sky→cyan rounded-xl
   hover:scale-105 first, Docs bordered-secondary second (user ordering).
2. copy-sector-heroes privacy intro rewritten ×6 PrimeBrick-centric:
   encrypts field-by-field by construction / access already logged / erasure
   reaches backups / proof exists before being asked — zero importance-lecture.
3. sector-page.astro template inherits the same anatomy fixes — the 6 sibling
   sector pages conform automatically.
4. Copy doctrine ledgered (P10): sector intros present PrimeBrick excellence,
   never the topic importance — other sectors revisited at their iteration.

Prova del 9 visual: /it/compliance/privacy/ — hero narrow canon, PrimeBrick-
centric intro, canon CTAs closing the hero, GDPR section hero directly after —
the index is gone, the series starts immediately.

---

### P12 — Iteration 2 directives (2026-12-19, user verbatim) + doc receipts

User verbatim: "perfetto ma le cta sono ancora sbagliate, e ora che la HERO vera
è definita dobbiamo renderla diversa dalle altre hero, pensavo di abbassare il
size dei titoli di sezioni, proviamo".

Parsed:
1. CTAs STILL wrong — the inner-page persona canon was the wrong guess; the
   canon is the HOME hero CTA pair (the site front door). Receipts read this
   session: src/pages/[lang]/index.astro:97-107 — secondary docs CTA:
   `inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r
   from-neutral-100 to-neutral-400 px-7 py-3.5 text-sm font-semibold
   text-neutral-900 hover:from-white hover:to-neutral-300 hover:scale-105` with
   book icon inside. GitHubCTAButton.svelte:76-81 — primary anatomy:
   linear-gradient(to right, #0ea5e9, #6366f1) [= sky-500→indigo-500], padding
   0.875rem 1.75rem [= py-3.5 px-7], border-radius 0.75rem [= rounded-xl],
   shadow sky. Icons inside both CTAs.
2. Hierarchy: the super-hero is now defined, so section heroes must be visually
   SUBORDINATE — lower the section title sizes (user proposal, experimental
   "proviamo"). Today inverted: GDPR h2 text-5xl/6xl > page h1 text-4xl/5xl/6xl.
   Trial: all section h2 → text-3xl sm:text-4xl uniform.

### P13 — Iteration 2 execution ledger (2026-12-19, in-session)

Spec-first: 84 RED pins (42 home-canon CTA + 42 hierarchy) → implementation →
**253/253 GREEN** against the real :4321 server.

Implemented:
1. CTAs = the HOME hero canon: primary gradient sky-500→indigo-500 px-7 py-3.5
   with mail icon (Contatti first), secondary LIGHT neutral gradient with book
   icon (docs) — the persona-shell small variant was the wrong canon guess.
   Privacy page + sector template both.
2. Hero hierarchy: section h2 titles lowered to text-3xl sm:text-4xl uniform —
   the super-hero (text-4xl/5xl/6xl) now dominates; the inversion (GDPR h2
   bigger than the page h1) is dead. Experimental per user "proviamo" —
   awaiting verdict.

Prova del 9 visual: /it/compliance/privacy/ — CTAs carry icons and the home
anatomy; GDPR visibly subordinate to the sector hero.

---

### P14 — Iteration 3 directives (2026-12-19, user verbatim) + doc receipts

User verbatim: "quasi, ma non è quella la label giusta e sopratutto avevo
chiesto di cambiare book-open in book-open-text !!!!"

Parsed with receipts:
1. LABEL — the docs CTA label must be the canonical localized
   `t.finalCta.ctaDocs` ("Leggi la Documentazione" ×6), NOT the literal
   URL string I invented. Receipts: src/i18n/translations.ts:403 (en), :991
   (it), :1579 (de), :2167 (es), :2755 (pt), :3343 (fr). Both sector pages
   already resolve `t = translations[langCode]` — the key is in scope.
2. ICON — book-open → book-open-text, a STANDING user directive already
   ratified elsewhere: workspace plan feature-website-soc-deep-treatment.md:121
   records the same fix for fe-v3 stragglers. Lucide upstream anatomy verified
   (lucide-static 0.544.0): paths M12 7v14, M16 12h2, M16 8h2, the book body,
   M6 12h2, M6 8h2 — the open book WITH text lines inside, vs the plain
   book-open (two facing-page paths only).

### P15 — Iteration 3 execution ledger (2026-12-19, in-session)

Spec-first: 48 RED pins (42 icon anatomy + 6 localized labels) → **259/259
GREEN** against the real :4321 server.

Implemented on privacy + sector template:
1. docs CTA label = `{t.finalCta.ctaDocs}` — the canonical localized string
   ×6, the literal URL label dead.
2. docs icon = book-open-text (lucide upstream anatomy, verified against
   lucide-static 0.544.0) — the open book WITH text lines, per the standing
   user directive already ratified for fe-v3 in the soc-deep plan.

Prova del 9 visual: /it/compliance/privacy/ — "Leggi la Documentazione" with
the correct icon, identical anatomy to the home hero pair.

---

### P16 — Page completion directive (2026-12-19, user verbatim) + design + doc receipts

User verbatim: "la pagina è da completare !"

Evidence first (never interpretation without looking): scrolled the live page —
after the GDPR deep section the five sections (ccpa-cpra, iso-27701, iso-27018,
iso-27555, eu-data-act) render as bare heroes: acronym + tagline + one-line
description, then nothing. The page visually deflates — this is what
"incomplete" means. P4 doctrine said hero-only sections are complete pages
with depth growing over time; the user now orders the completion NOW.

THE DESIGN (derivable from doctrine, no open question):
- register = the ratified GDPR pattern: whatLabel "What the law demands" /
  howLabel "How the platform answers" (copy-gdpr-deep.ts:60-80) — demand→
  mechanism pairing IS the page thesis made flesh ("i meccanismi si ripetono
  perché una costruzione sola li serve tutti").
- visual anatomy = art32-fle-proof.astro:30-50 minus the proof visual: mono
  ref badge (font-mono text-sm font-semibold text-blue-400) + entry title
  (text-2xl font-semibold) + grid lg:grid-cols-2 what/how.
- content sources (receipts): analysis-ccpa-readiness.md:72-77 (§1798.100-130
  baseline), analysis-cpra-readiness.md:31 (CPRA deltas: correction, SPI,
  GPC), feature-privacy-hyper-compliance.md:170-173 (ISO 27555 Edition 2 in
  FDIS — honest precision), Parte C/D deltas per framework.
- truth discipline: mechanisms that exist today (FLE, crypto-erasure M7,
  audit write-once) in present tense; machinery in roadmap per the ratified
  truth doctrine (plan exists → assumed true, GDPR-register voice); ISO 27701
  carries the honest scope note — it certifies ORGANIZATIONS, never products.
- scope: privacy page first (the validation surface); the sector template
  replicates the SHAPE after user verdict — same pattern as every iteration.

### P17 — Page completion execution ledger (2026-12-19, in-session)

Spec-first: 30 RED pins (5 sections × 6 languages) → **289/289 GREEN** first
attempt against the real :4321 server.

The editorial construction:
- new i18n module copy-privacy-sections.ts — ×6 languages definitive: 15
  mechanism entries total (4 CCPA+CPRA: §1798.110-115/105/120+.135/121; 2+note
  ISO 27701; 3 ISO 27018; 3+note ISO 27555; 3 EU Data Act) in the ratified
  whatLabel/howLabel register. The mechanisms repeat across sections ON
  PURPOSE — the repetition is the page thesis made flesh ("one construction
  serves them all"). Honest scope notes: ISO 27701 certifies organizations
  never products; ISO 27555 edition-2-in-FDIS precision.
- new component section-mechanisms.astro — exact art32 anatomy (mono ref
  badge, text-2xl title, grid lg:grid-cols-2 what/how) minus the proof visual;
  scope note as a bordered honest box.
- privacy page wiring: each hero-only section now renders its entries.

Prova del 9 visual: /it/compliance/privacy/#iso-27555 — the section no longer
deflates: entries in the exact register, two-column demand/answer grid.
Scope notes verified on wire it+en. Awaiting user verdict; the sector
template replication of the SHAPE for the other 6 sector pages is the natural
follow-up, section-by-section deep visual canonization remains the long road.

---

### P18 — Skeleton visual proofs directive (2026-12-19, user verbatim) + design + receipts

User verbatim: "bellissima, riesci ad aggiungere almeno uno per sezione degli
esempi skeleton significativi come hai fatto per GDPR?" ("sessioni" read as
"sezioni" — contextual, the five non-GDPR sections).

The reference anatomy (receipts read this session):
- art32-fle-proof.astro:53-133 — THE skeleton language: window-frame cards
  (rounded-xl border-slate-700/80 bg-slate-900/80, three-dot chrome header +
  mono frame label), record rows (field mono text-xs w-24 + value),
  plaintext slate-200 vs ciphertext rose-300/90 bg-rose-500/10 + lock icon,
  rounded-full → arrow between frames, caption below. Self-explaining, zero
  narration furniture inside frames (P6 doctrine).
- art17-erasure-proof.astro:1-44 — text-only + honesty box: the GDPR visual
  proofs are coverage-map + art32. The skeleton examples the user means are
  the art32-style visuals.

THE DESIGN — one meaningful skeleton visual per section, each depicting the
section's strongest REAL mechanism, never duplicating art32/art17:
1. ccpa-cpra → data-proof="gpc-flow": browser frame emits Sec-GPC: 1 →
   consent record frame honors the choice automatically (sale/share denied)
   — the §1798.120/.135 mechanism made visible.
2. iso-27701 → data-proof="audit-stream": the write-once audit trail —
   timestamped ACCESS/UPDATE/ANONYMIZE entries sealed at write time,
   evidence produced continuously as byproduct.
3. iso-27018 → data-proof="infrastructure-boundary": the deployment
   boundary — app/database/backups/keys all INSIDE your infrastructure,
   the third-party cloud outside and crossed: custody never leaves.
4. iso-27555 → data-proof="erasure-copies": key shredded in the vault →
   production/replica/backup frames all noise at once — erasure reaching
   every copy, the section's distinctive entry.
5. eu-data-act → data-proof="open-exit": the machine-readable export
   bundle (boring .json/.jsonl files) flowing out through an open arrow
   into whatever comes next — no lock anywhere.

### P19 — Skeleton visuals execution ledger (2026-12-19, in-session)

Spec-first: 30 RED pins (5 visuals × 6 languages) → **319/319 GREEN** against
the real :4321 server. Layout defect caught by the visual prova del 9 (vault
frame squeezed in the horizontal composition) — restructured vertically:
vault on top, arrow down, three copies below — composition now self-explaining.

The five skeleton proofs (copy-privacy-visuals.ts ×6 + 5 components, art32
frame anatomy replicated):
1. gpc-flow-proof.astro — browser emits Sec-GPC: 1 → consent record carries
   honored/opt-out rows (CCPA+CPRA §1798.120/.135).
2. audit-stream-proof.astro — write-once trail, timestamped ACCESS/UPDATE/
   EXPORT/ANONYMIZE entries with seal locks (ISO 27701 continuous evidence).
3. infrastructure-boundary-proof.astro — dashed boundary with app/database/
   backups/keys tiles inside, third-party cloud struck through outside
   (ISO 27018 custody).
4. erasure-copies-proof.astro — destroyed key in the vault → same ciphertext
   noise in production/replica/backup at once (ISO 27555 copies propagation).
5. open-exit-proof.astro — boring machine-readable export bundle (.json/.jsonl)
   flowing through an emerald arrow into an open dotted frame (EU Data Act).

Visual prova del 9 on 4 of 5 rendered proofs (erasure-copies after fix,
infrastructure-boundary, gpc-flow) — self-explaining, doctrine-clean.

---

### P20 — Closing block directive (2026-12-19, user verbatim) + design + receipts

User verbatim: "facciamo il blocco finale e chiudiamo la pagina" — answering
the agent-proposed gap analysis (page ends in the air after the last visual;
the thesis opened in the super-hero is never collected).

Canon receipts read this session: src/pages/[lang]/index.astro:132-135 — the
home thesis closing: centered, text-3xl/4xl/5xl, gradient sky→fuchsia→sky with
background-clip, two-line statement. CTA pair = the home canon already
ratified for this page (P12/P14).

Design: closing section after the last acronym section — centered thesis
two-liner in the home canon ("Le leggi cambiano. / La fisica dei dati no."),
one supporting line collecting the argument (same construction answers six
laws; the next law asks the same physical things), then the CTA pair repeated.
Copy module copy-privacy-closing.ts ×6 definitive.

Ledger 2026-12-19 (P20 closing): RED confirmed 6/6 lang pins failing ->
implemented copy-privacy-closing.ts + data-closing block (home thesis canon,
centered gradient, CTA pair repeated). Incident: a mid-turn python replace
never wrote the file back -> privacy page 500 -> 115 spec failures cascaded
(proof the suite exercises the page for real) -> root-caused in minutes,
fixed with direct edit. GREEN 325/325 on the real server. Prova del 9:
closing rendered in canon, verified as LAST element in main before footer.
astro check 0 errors. Website commit + workspace commit pending in this row.

---

### P21 — Security sector page full-stamp directive (2026-12-19, user verbatim) + design + receipts

User verbatim: "perfetta, avanti il prossimo" — after ratifying the privacy
page as closed ("perfetta"). The privacy page is the FINAL STAMP: super-hero
+ per-section (hero + demand→mechanism entries + one significant skeleton
visual + honest scope notes) + closing thesis block. Security is the next
sector — the biggest: 9 acronyms.

Doc receipts read this session:
- sectors.ts:23-31 — security inventory ratified: iso-27001, iso-27002,
  iso-27017, soc-2, nist-csf, cisa-ztmm, nis2, owasp, cra
- plan coverage rows (this file, positions ~65609-66600): per-acronym truth —
  27001 strong technical (RBAC/MFA/audit/encryption) BUT certifies ORGANIZATIONS
  not products (honest note mandatory); 27002 strong technical FLE public;
  27017 no mapping — cloud = your-infra boundary argument; SOC2 partial
  technical, attestation is an auditor report never a product property; NIST
  CSF voluntary outcomes not certification; ZTMM strong-but-narrow identity
  pillar (passkeys+stepup) + internal signed service identity (A7 envelope);
  NIS2 real controls, Art.23 24h/72h reporting needs facts the audit stream
  already carries; OWASP strong-ish engineering baseline not a cert; CRA
  absent mapping — secure-by-default/update primitives, scope honestly.
- section-mechanisms.astro:1-52 — the privacy entries anatomy: mono ref badge
  + title, two-col what/how grid, optional scope note box.
- copy-sector-heroes.ts sec-it intro — written pre-doctrine, topic-centric:
  must be rewritten PrimeBrick-centric per the copy doctrine ratified P13.

Design decisions (agent judgment, user will judge on the rendered page):
- uniform 2 entries per section (18 total) — quality over depth-per-section;
  the user may ask more for lead frameworks after seeing the page.
- 1 skeleton visual per section in the art32 window-chrome anatomy, designed
  to self-explain: grant gate (27001), FLE ciphertext (27002), your-infra
  deployment shapes (27017), continuous-evidence stream (soc-2), five-function
  columns IDENTIFY..RECOVER (nist-csf), signed internal envelope (ztmm),
  24h/72h incident timeline (nis2), injection as inert data (owasp),
  secure-by-default first boot (cra).
- extract generic mechanism-entries.astro; privacy section-mechanisms becomes
  a thin adapter feeding identical markup (frozen-page constraint honored —
  rendered output unchanged).
- security page = custom astro page mirroring privacy anatomy (rose accent),
  replacing the thin template wrapper for this sector only.
- closing block = same stamp as privacy, security-specific thesis copy.
- super-hero intro rewrite PrimeBrick-centric ×6.

Ledger 2026-12-19 (P21 security full stamp): RED confirmed 12/12 pins failing
(6 langs x entries+visuals test + closing test) -> implemented:
copy-security-sections.ts (1212 lines, 9 sections x 2 entries x 6 langs,
honest scope notes on iso-27001/soc-2/cisa-ztmm/cra), copy-security-visuals.ts
+ copy-security-closing.ts x6, mechanism-entries.astro extracted generic
(privacy section-mechanisms now thin adapter, rendered output unchanged —
frozen constraint honored), 9 proof visuals in art32 anatomy, security
index.astro custom page replacing the thin template wrapper (rose accent),
sec-it hero intro rewritten PrimeBrick-centric x6 per P13 doctrine.
GREEN 337/337 first shot on the real server. Prova del 9: super-hero rose
accent + PrimeBrick-centric intro verified rendered; injection-inert visual
self-explaining (hostile input -> inert $1 parameter); closing gradient
rose-tinted matching sector accent. Strange floating pill in screenshots
verified NOT in page DOM — automation browser artifact, innocent.
astro check 0 errors. Commits pending in this row.

---

### P22 — Health sector page full-stamp directive (2026-12-19/20, user verbatim) + TRUTH FRAME + design + receipts

User verbatim: "perfetta, avanti il prossimo" — security ratified, next in
the offered order is health (HIPAA, single-acronym sector).

CRITICAL TRUTH FRAME — receipts read this session:
- this plan position ~49903: "HIPAA: strong identity/authentication exists,
  but HIPAA-required platform primitives are missing or partial: idle-timeout
  automatic logoff, break-glass emergency access, purpose-tagged disclosure
  logging, 6-year configurable retention, object-body encryption, tamper-
  evident audit, tenant isolation, backup/restore machinery
  (analysis-hipaa-readiness.md:220-243). Public framing can only be technical
  controls that can help a brick/deployment, never HIPAA-ready."
- coverage row ~64553: HIPAA Partial — identity/MFA/audit/FLE primitives;
  missing break-glass, idle logoff, purpose-disclosure log, 6y retention,
  backup/restore, object encryption, tenant isolation. Not ePHI-ready.

Design consequences (binding): the health page uses the SAME demand→mechanism
register BUT answers only where present-tense truth exists (access control,
audit controls, encryption at rest, the self-hosted boundary — no vendor cloud
in the PHI path, so no BAA chain with the platform vendor). A visible honest
scope note enumerates what is still missing and refuses the words HIPAA-ready —
the doctrine made visible, same honesty register as the art17 box.
Editorial: depth concentrated — 5 entries in the single HIPAA section instead
of the uniform 2. Visual: minimum-necessary wire — patient record rows where
PHI fields travel as ciphertext envelopes unless the grant exists (the FLE
wire guard made visible). Emerald sector accent. Closing sector-tuned, keeps
the enabler doctrine loud. Hero intro rewritten PrimeBrick-centric x6 WITHIN
the truth frame (never HIPAA-ready claims).

P22 EXECUTION ✅ (2026-12-19) — health sector page complete, full stamp:
- copy-health-sections.ts ×6: HIPAA five entries (depth concentrated —
  access control §164.312(a)(1), audit controls §164.312(b), encryption
  §164.312(a)(2)(iv)/(e)(2)(ii), business-associate boundary, minimum
  necessary §164.502(b)) + the honest scopeNote refusing «HIPAA ready» —
  doctrine made visible, names exactly what is missing (break-glass, idle
  logoff, purpose-tagged disclosure log, configurable retention).
- copy-health-visuals.ts + copy-health-closing.ts ×6; visual
  minimum-necessary-proof.astro (patient record on the wire — operational
  columns plaintext, PHI columns ciphertext envelopes).
- health/index.astro rewritten full-stamp (emerald accent, sector gradient
  closing); hero intro rewritten PrimeBrick-centric ×6 WITHIN the truth
  frame (honesty-before-marketing line present in all six).
- Spec: 12 RED confirmed → 349/349 GREEN first try; astro check 0 errors
  (the parallel lane fixed its own spec errors in the meantime — lane
  discipline held, never touched). Visual prova del 9: HIPAA section,
  scope note, wire visual and closing all verified rendered in one pass.
- Test count progression: 253→259→289→319→325→337→349.

---

### P23 — Fintech sector page full-stamp directive (2026-12-19/20, user verbatim) + TRUTH FRAMES + design + receipts

User verbatim: "carina, avanti il prossimo" — health ratified, next in the
offered order is fintech (GLBA, PCI DSS, DORA — three acronyms).

CRITICAL TRUTH FRAMES — receipts read this session (never memory):
- this plan line 454: GLBA Partial — MFA/RBAC/audit/FLE primitives; missing
  MFA-assurance floor, disposal enforcement, inventory, monitoring, tenant
  isolation.
- this plan line 375: GLBA — MFA exists but opt-in per route, no assurance
  floor; missing declarative MFA enforcement, disposal <=2y, inventory
  machinery, anomaly monitoring, tenant isolation, complete encryption/secret
  hygiene (analysis-glba-readiness.md:201-224). Financial-institution/
  service-provider framework, not a general badge.
- this plan line 456: PCI DSS Partial — FLE/key custody/RBAC/MFA evidence
  relevant to some requirements; applies ONLY when cardholder data in scope;
  no full PCI assessment. Must not imply general PCI compliance.
- this plan line 466: DORA ABSENT — no readiness plan; vertical finance/ICT
  third-party risk.

Design consequences (binding): same demand→mechanism stamp, answers only on
present-tense truth. GLBA: MFA/passkey step-up chain, per-action access,
write-once audit, FLE — scopeNote names the missing floor/disposal/inventory/
monitoring/isolation. PCI DSS: key-custody separation, FLE cardholder fields,
per-action access, MFA — scopeNote: applies only when cardholder data in
scope, no assessment exists, never "PCI compliant". DORA — the hardest frame
(absent): entries honestly describe what the law demands of financial
entities answered by architectural facts that DO exist (no runtime dependency
on the vendor — self-hosted; structural substitutability/exit — MIT open
source + standard PostgreSQL; write-once audit as detection/investigation
primitive), scopeNote: no readiness mapping exists, we claim no DORA
alignment; DORA binds entities, not products. Refused terms pinned verbatim
across all six languages: «GLBA compliant», «PCI compliant», «DORA compliant».
Visuals: glba → MFA step-up chain; pci-dss → key-custody split (ciphertext in
the database, keys in the vault — neither half alone suffices); dora → the
substitutable stack (postgres standard / MIT source / your infra — every
layer replaceable). Amber sector accent. Hero intro rewritten PrimeBrick-
centric ×6 within the truth frames; honesty-before-marketing doctrine carried
into the closing. Sector-tuned closing: different angles, one construction.

P23 EXECUTION ✅ (2026-12-19) — fintech sector page complete, full stamp:
- copy-fintech-sections.ts ×6: 9 entries (3×3) — GLBA (access control
  §314.4(c)(1), MFA real mechanism §314.4(c)(1)(ii), encryption §314.4(c)(3)),
  PCI DSS (PAN unreadable Req 3.4, key custody separation Req 3.5/3.6,
  need-to-know+identity Req 7/8), DORA — the absent frame honestly carried:
  entries answer with architectural facts only (structural exit Art. 28,
  no runtime vendor dependency Art. 6-9, facts already sealed Art. 10-11).
  Honest scope notes refuse the badges verbatim: «GLBA compliant»,
  «PCI compliant», «DORA compliant» — spec-pinned in all six languages.
- copy-fintech-visuals.ts + copy-fintech-closing.ts ×6; 3 visuals:
  mfa-chain-proof (password alone opens nothing → step-up passkey →
  verified), key-custody-proof (ciphertext envelopes in the database,
  keys in the vault, dashed separation — neither half alone suffices),
  substitutable-stack-proof (infra/postgres/primebrick substitutable,
  vendor runtime/cloud barred absent-by-construction).
- fintech/index.astro rewritten full-stamp (amber accent, sector gradient
  closing); hero intro rewritten PrimeBrick-centric ×6 within truth frames.
- Spec: 24 RED confirmed → 373/373 GREEN first try. Visual prova del 9:
  key-custody split + substitutable stack + DORA honest note + closing all
  verified rendered. Test count progression: 253→…→349→373.

---

### P24 — Education sector page full-stamp directive (2026-12-19/20, user verbatim) + TRUTH FRAME + design + receipts

User verbatim: "perfetta" — fintech ratified, protocol re-pasted (the
continuation signal); next in the ratified order is education (FERPA,
single-acronym sector).

CRITICAL TRUTH FRAME — receipts read this session (never memory):
- this plan line 376: "FERPA: tenant isolation is the top blocker;
  disclosure recordkeeping for the life of the record, consent writing
  flows, anti-redisclosure export metadata and certified return/destruction
  are absent (analysis-ferpa-readiness.md:175-197). FERPA cannot be
  presented as supported today."
- this plan line 455: FERPA Partial/weak — audit/consent seed/RBAC
  primitives; tenant isolation and disclosure recordkeeping absent, consent
  write flow absent.
- this plan line 343: the consent seed is real FLE evidence — consent
  IP/user-agent encrypted in CRM (customer_consent_entity.ts:53-58) — but
  CRM-shaped, not records-shaped; NOT an entry.

Design consequences (binding): the weakest frame produces the strongest
honesty. Four entries (depth concentrated, single acronym), answers only on
present-tense primitives: per-action access control on records, write-once
audit recording, FLE encryption at rest (FERPA names no technology — the
honest framing is the stolen-backup question), the self-hosted boundary
(no vendor cloud in the student-record path — the school-official disclosure
category does not arise architecturally). scopeNote opens with the binding
verdict verbatim: FERPA cannot be presented as supported today; names every
missing machinery piece; refuses «FERPA compliant». Visual: student-record
wire — FERPA two-tier data model made visible (directory information rows
plaintext-operational, education-record rows ciphertext envelopes). Violet
sector accent. Closing captures the weakest-frame position: the machinery
unfinished, the honesty not. Hero intro rewritten PrimeBrick-centric ×6 —
honest primitives, never FERPA support.


---

### P24 ledger — Education page COMPLETE (2026-12-19/20)

Status: ✅ COMPLETE — full stamp on the weakest truth frame.

- Copy ×6: `copy-education-sections.ts` (24 voices = 4 entries × 6 langs),
  `copy-education-visuals.ts`, `copy-education-closing.ts` (closing:
  "Il machinery è incompiuto. L'onestà no." / "The machinery is unfinished.
  The honesty is not." — the weakest-frame position captured).
- Visual: `student-record-proof.astro` — FERPA two-tier data model on the
  wire: full_name/enrollment_status plaintext "directory information",
  grades/discipline_notes/financial_aid/ssn ciphertext envelopes.
- Page: `src/pages/[lang]/compliance/education/index.astro` rewritten
  full-stamp (violet accent, single ferpa member, honest scopeNote opening
  with the binding verdict verbatim, «FERPA compliant» refused ×6 and
  spec-pinned).
- Hero intros rewritten PrimeBrick-centric ×6 (honest primitives, never
  FERPA support).
- Verification: 12 RED pins confirmed pre-code → **385/385 GREEN** first
  try against live server. `astro check`: **0 errors, 0 warnings** (the
  soc-deep lane's transient soc-team.ts errors resolved by that lane —
  never touched). Prova del 9 visual: two-tier student-record visual +
  honest note («nessuno dovrebbe venderti «FERPA compliant» — noi
  inclusi») + violet closing all verified rendered. Test count
  progression: 373→385.
- Commits: website `5425d3c` (7 files, +662), workspace `1625237`.

NEXT in ratified order: **ai-governance** (5 acronyms — ai-act, iso-42001,
iso-23894, iso-42005, nist-ai-rmf; accent sky; real technical seeds exist:
human confirmation, ownership isolation, audit, local model default) →
then **accessibility** (4 — wcag/vpat/section-508/en-301-549; accent cyan;
VPAT pipeline genuinely exists and is public — strongest coverage).


---

### P25 — AI-governance sector page full-stamp directive (2026-12-20, user verbatim) + TRUTH FRAME + design + receipts

User verbatim: "fallo partire" — education ratified implicitly, next in the
ratified order is ai-governance (5 acronyms: ai-act, iso-42001, iso-23894,
iso-42005, nist-ai-rmf; accent sky; slug /compliance/ai-governance/).

CRITICAL TRUTH FRAME — receipts read this session (never memory):
- this plan I6 (lines 379-401): strong implementation evidence — AI service
  inference-only (the model never executes application tools itself, the
  caller drives the tool loop; `primebrick-us-v3/ai/docs/dev-guide/index.mdx:13-17`);
  write/action tools user-gated — client-tool-call events become pending
  confirmations, "the action never executes itself", bounded 8-step loop
  (`use-agentic-wire.svelte.ts:18-27`,`:65-68`,`:617-628`), decline first-class;
  persistent browser E2E contract proves confirmation gates actions
  (`primebrick-fe-v3/src/e2e/agentic-assistant-tools.spec.ts:27-44`);
  conversations ownership-scoped via created_by, delete cascades physically
  in one transaction (`conversations.service.ts:77-96`,`:191-210`); write
  actions confirmed + audited like user actions + bounded by the user's
  permissions (`user-guide/index.mdx:26-47`); RAG grounded in product docs
  via pgvector/HNSW (`dev-guide/index.mdx:43-77`); default LLM local
  self-hosted mistral.rs/Qwen3-4B (`dev-guide/index.mdx:314-322`) —
  sovereignty evidence, not legal compliance; optional PII redaction for
  cloud LLMs (`redaction.ts:1-18`,`:31-33`,`:47-87`) BUT live census found
  `redact_pii=false` — available control, NOT enforced default; per-request
  telemetry model/tokens/steps/RAG/latency/errors + feedback rows
  (`dev-guide/index.mdx:219-247`) BUT ai_telemetry has no retention
  enforcement; per-user rate limiting (`dev-guide/index.mdx:143-156`).
- this plan I6 gaps: NO AI Act applicability analysis, no provider/deployer
  role analysis, no risk classification, no Article 50 transparency audit,
  no FRIA/impact assessment, no model inventory/change governance, no
  dataset/provenance governance, no AI incident process, no bias/robustness
  evaluation program, no formal human-oversight policy. Confirmation
  architecture is strong technical evidence for human control but NOT
  "human oversight compliance" alone.
- this plan line 467: EU AI Act **Partial/Strong technical seeds**; lines
  469-472: ISO 42001 absent as mapping (seeds exist), ISO 23894 absent,
  ISO 42005 absent, NIST AI RMF absent — none is a product certification
  automatically conferred by code.
- this plan I6: Regulation (EU) 2024/1689 in force; consolidated version
  dated 2026-07-27 (post Regulation (EU) 2026/1744) — article-level copy
  must use the current consolidated text.

Design consequences (binding): the frame is PARTIAL-STRONG — real seeds
exist and are named with receipts, but no framework is presented as
supported. 14 demand→mechanism entries, answers only on present-tense
architecture:
- ai-act (4 entries): human oversight Art.14 → the confirmation gate
  (action never executes itself, decline first-class, 8-step bound, E2E
  contract); record-keeping → per-request telemetry + write-once audit
  (honest: no retention enforcement yet); sovereignty of inference → local
  model default, prompts never cross into a vendor cloud unless chosen;
  accountability → write actions audited exactly like user actions.
  scopeNote: no applicability/risk-classification/Art-50 audit/FRIA exists;
  roles belong to provider/deployer; refuses «AI Act compliant».
- iso-42001 (3 entries): ownership isolation + physical cascade delete;
  bounded operation; feedback loop. Note: certifies organizations, never
  products — no management-system artifact can ship in a box.
- iso-23894 (2 entries): inference-only architecture (model proposes,
  system disposes); per-user rate limiting. Note: no risk artifacts exist.
- iso-42005 (2 entries): telemetry as the raw material assessments are
  written FROM; RAG grounding — knowledge with a stated source. Note: 2025
  standard, zero assessment machinery.
- nist-ai-rmf (3 entries): privacy-enhanced → PII redaction (HONEST:
  opt-in, live census redact_pii=false — available not enforced); secure →
  ownership+audit+local inference; transparent → the published user-facing
  contract. Note: voluntary vocabulary, no formal profile.
Visuals (one per section): human-confirmation gate (ai-act flagship),
conversation ownership isolation, bounded 8-step loop, telemetry stream,
local inference boundary. Sky sector accent. Closing: the laws are young,
the control is built — support carries the honesty about what belongs to
organizations. Hero intro rewritten PrimeBrick-centric ×6 within the
partial-strong frame. «AI Act compliant» refused ×6 + spec-pinned.


---

### P25 ledger — AI-governance page COMPLETE (2026-12-20)

Status: ✅ COMPLETE — full stamp on the partial-strong truth frame.

- Copy ×6: `copy-ai-governance-sections.ts` (84 voices = 14 entries × 6
  langs: ai-act 4, iso-42001 3, iso-23894 2, iso-42005 2, nist-ai-rmf 3),
  `copy-ai-governance-visuals.ts` (5 visuals ×6), `copy-ai-governance-
  closing.ts` (closing: "Le leggi sono giovani. Il controllo è già
  costruito." — support carries the organizational honesty).
- Visuals: `confirmation-gate-proof.astro` (ai-act flagship — the action
  never executes itself, decline first-class, pending state pulsing),
  `conversation-ownership-proof.astro` (alice rows visible / bob rows dimmed
  struck), `bounded-loop-proof.astro` (steps 1-7 → the wall at step 8),
  `telemetry-stream-proof.astro` (model/tokens/steps/latency rows),
  `local-inference-proof.astro` (boundary box, mistral.rs local + data
  inside, cloud LLM api outside struck-through absent-by-default).
- Page: `src/pages/[lang]/compliance/ai-governance/index.astro` rewritten
  full-stamp (sky accent, 5 members, honest scopeNotes — «AI Act compliant»
  refused ×6 spec-pinned; redaction entry carries live-census honesty:
  available control, census off, NOT enforced default).
- Hero intros rewritten PrimeBrick-centric ×6 within the partial-strong
  frame (facts with receipts, never compliance claims).
- Verification: 12 RED pins confirmed pre-code → **397/397 GREEN** first
  try on the harness ephemeral server (user dev server was down — harness
  booted its own isolated instance per doctrine, never touched port 4321).
  `astro check`: **0 errors, 0 warnings** (210 files). Prova del 9 visual:
  confirmation gate + bounded loop + closing all verified rendered on the
  harness ephemeral server (port 4331, torn down after). Test count
  progression: 385→397.
- Commits: website `6fd4b99` (11 files, +1801), workspace `f30046b`.

NEXT in ratified order: **accessibility** — the last sector page (4
acronyms: wcag, vpat, section-508, en-301-549; accent cyan; the VPAT
pipeline genuinely exists and is public — strongest coverage, but the plan
I7 truth constraints bind: artifact stale 2026-09-27 with 73 violations,
scan manual not build-enforced, home "every route, every build" claim
UNTRUE today — the page must say "evidence pipeline exists; current report
is dated and contains violations", never "WCAG compliant").


---

### LANE TOPOLOGY CHANGE (2026-12-20 ~00:40 CET — user decision, BINDING)

Facts verified in the reflog this session:
- The GitFlow release cycle **3.18.0 completed**: feature/soc-deep-treatment
  merged into develop, release/3.18.0 → main + tag, main merged back into
  develop — all pushed. `feature/soc-deep-treatment` no longer exists.
  ALL compliance page work through education is now on main → Cloudflare
  auto-deploy to production.
- A new branch `feature/visionary-deep-treatment` was created from develop
  post-release in the main checkout.
- A dedicated compliance worktree exists at
  `D:\git\primebrick\primebrick-v3-website-compliance` on branch
  `feature/compliance-pages` — stale (single dead preview-pilot commit,
  never merged, superseded by canonization).

USER DECISION (2026-12-20, verbatim choice): the compliance lane lives
**on feature/visionary-deep-treatment in the main checkout** — shared
working branch exactly as soc-deep-treatment was before it. The ai-
governance commit `6fd4b99` stayed there; the branch was pushed with
upstream this session. Lane discipline UNCHANGED: the parallel lane owns
its files (soc-team*, translations.ts socLink additions, index.astro,
use-cases pages, sitemap, soc specs) — never stage them.


---

### P26 — AI-governance hero tagline correction (2026-12-20, user verbatim — BINDING)

User verbatim: «"Le leggi più giovani della Terra. La richiesta più vecchia:
evidenza." , questa no !» — then, after being offered three register-
correct alternatives: «non mi piace proprio, vorrei piuttosto, Anche l'AI,
il nuovo mondo, ha già le proprie leggi. più una cosa così». And on the
closing: «se parli della chiusura, quella può restare, ma se parli del sub
title hero, non mi piaceeee !!!!».

Binding decisions:
1. The ai-governance hero tagline is REJECTED — factually indefensible
   (the AI Act is not the youngest law on Earth; three of the five sections
   are not laws at all) and purple-prose register unlike the other six
   sector taglines.
2. Replacement concept is the user's own words, used verbatim:
   «Anche l'AI, il nuovo mondo, ha già le proprie leggi.» ×6 translations
   in register.
3. The closing block («Le leggi sono giovani. Il controllo è già
   costruito.») REMAINS — the user explicitly confirmed it; the rejection
   targeted only the hero subtitle. Closing spec pins unchanged.
4. The new tagline is spec-pinned ×6 (presence of new + absence of old),
   RED-before-implementation per protocol.


---

### P26 ledger — AI-governance tagline correction COMPLETE (2026-12-20)

Status: ✅ COMPLETE — user-verbatim tagline live.

- Tagline replaced ×6 in `copy-sector-heroes.ts` — user concept verbatim:
  «Anche l'AI, il nuovo mondo, ha già le proprie leggi.» (EN: «Even AI,
  the new world, already has its own laws.»). Closing block UNTOUCHED per
  user decision (spec pins unchanged).
- Verification: 6 RED pins confirmed pre-implementation (presence of new
  + absence of rejected purple prose ×6) → **403/403 GREEN** against the
  live dev server. Prova del 9 visual: hero rendered with the new tagline
  verified on the real dev server (localhost:4321, user server restarted
  this session after being found down — vite cache healthy, no corruption).
  Test count progression: 397→403.
- Operational note: the user dev server was found down at session start
  (nothing on :4321); restarted by the agent per user report «è down» —
  left running for the user. Production primebrick.dev verified healthy
  (200) — release 3.18.0 deploy fine.
- Commits: website __PENDING__, workspace __PENDING__.


---

### Operational note — vite zombie corruption, second incident same day (2026-12-20 ~01:00 CET)

The dev server restarted this session corrupted into the documented zombie
state within the hour (vite overlay deps_ssr 500 on every route — exact
signature of the dev-server rule). Documented cure applied: kill process,
delete node_modules/.vite, restart — server healthy, 200 verified on
multiple routes. Data point for the record: corruption struck a FRESH
server quickly; a parallel astro check ran re-optimization in the same
window (doc doctrine: check/build/harness are verified innocent — the root
cause is the upstream vite race vitejs/vite#22432, still open). Operational
truth confirmed again: a healthy running server never rots by itself —
corruption only enters at boot/restart/re-optimization events. Fewer
restarts = fewer dice rolls.


---

### P27 — Accessibility sector page full-stamp directive (2026-12-20, user verbatim) + TRUTH FRAME + design + receipts

User verbatim: "perfetta avanti il prossimo" — ai-governance ratified
(incl. tagline correction P26); next in the ratified order is
accessibility — the LAST sector page (4 acronyms: wcag, vpat, section-508,
en-301-549; accent cyan; slug /compliance/accessibility/).

CRITICAL TRUTH FRAME — receipts read this session (never memory):
- this plan I7 (lines 403-431): WCAG 2.2 is a W3C standard with TESTABLE
  criteria, not a law; Section 508 incorporates WCAG 2.0 A/AA (not 2.2);
  EN 301 549 v3.2.1 references WCAG 2.1 A/AA for web; VPAT is a reporting
  template, not a certification, not a standard; the EAA is a real law but
  narrow — never a headline.
- this plan I7 evidence reality: real axe-core audit script scans 18
  curated routes with cumulative WCAG 2.0/2.1/2.2 A/AA/AAA + 508 + EN tags
  (`primebrick-fe-v3/scripts/axe-audit.mjs:43-64`,`:66-83`,`:202-207`);
  audit MANUAL not build-enforced, exits 0 even with violations; committed
  artifact STALE — audit date 2026-09-27, axe 4.12.1 (package now 4.14.0),
  73 violations / 676 passes / 29 incomplete; docs VPAT page honest —
  automated origin stated, "Not Evaluated" marking, ~50/86 automated
  coverage documented (`vpat-2.5-int.mdx:8-19`; `VpatReport.tsx:386-423`);
  docs build copies JSON + generates PDF but does not rerun the audit
  (`sync-vpat-data.mjs:20-36`; `generate-vpat-pdf.mjs:28-40`).
- this plan I7 UNTRUTHS: website home claims "automated axe-core scans on
  every route, every build" ×6 — NOT TRUE (curated 18 routes, not chained
  in build); CTO use-case claims accessibility scanning — NOT TRUE. These
  are flagged for a separate user decision, NOT silently fixed in this
  round.
- this plan I7 binding verdict: "the page must say 'evidence pipeline
  exists; current report is dated and contains violations', never
  'WCAG compliant'". Tightly aggregated family: ONE evidence chain —
  testable standard → automated scan → conformance report → procurement.

Design consequences (binding): PARTIAL/STRONG-PIPELINE frame — the
instrument is real, ours and public, and precisely because real it shows
the warts. 10 demand→mechanism entries (wcag 3, vpat 3, 508 2, en-301 2):
the measuring instrument, the coverage honesty (50/86 automatable, Not
Evaluated marking), the public dated report WITH the 73 violations visible,
the generated-never-hand-written artifact, the public-not-behind-sales
VPAT 2.5 INT, the per-framework snapshots (2.0 for 508, 2.1 for EN), the
manual clauses honestly out of automation's reach. scopeNotes refuse
«WCAG compliant» ×6 spec-pinned, teach the reader to check the date on
every vendor's VPAT, keep the EAA honestly out of the headline. Visuals:
axe-scan report with violations visible; the pipeline chain routes→scan→
JSON→HTML+PDF; the per-framework snapshot tags; the automated/Not-
Evaluated coverage split. Cyan sector accent. Closing: "L'accessibilità
non si dichiara. Si misura." Hero intro rewritten PrimeBrick-centric ×6 —
killing the current "gira a ogni scansione" flirt with untruth (scans are
MANUAL) in favor of exact honesty: the pipeline exists, the report is
public, dated, with violations in the open.


### P27 — LEDGER closure (2026-12-20): accessibility page COMPLETE — ALL 7 SECTOR PAGES DONE

Round executed governed: 12 RED pins confirmed (415 total suite) before
code, then implementation — copy-accessibility-sections.ts (60 voices =
10 entries ×6), copy-accessibility-visuals.ts + copy-accessibility-
closing.ts ×6, 4 proof visuals (axe-scan with the real committed numbers
676 passes / 73 violations / audit 2026-09-27 visible; vpat-pipeline
chain; snapshot-tags 2.0→508 / 2.1→EN / 2.2→current; coverage-split
automated vs Not Evaluated), hero intros rewritten ×6 killing the
"runs on every scan" flirt with untruth, page rewrite (171 lines, cyan
accent). Result: **415/415 GREEN first try** against the live healthy
dev server (harness reuse path). Prova del 9 visual on 3 surfaces:
hero (honest 73-violations truth in the intro), axe-scan (amber
violations next to green passes, verdict line), coverage-split + EAA
honest scopeNote + cyan-gradient closing "L'accessibilità non si
dichiara. Si misura." Typecheck run before commit (result below in
git notes). THE 7 SECTOR PAGES ARE NOW ALL COMPLETE: privacy, security,
health, fintech, education, ai-governance, accessibility.

OPEN follow-ups flagged for user decision (NOT in this round's scope):
- the home page claim "automated axe-core scans on every route, every
  build" ×6 is NOT TRUE today (I7) — correct the copy or build the
  enforcement; user decision required.
- the CTO use-case accessibility-scanner claim is NOT TRUE today (I7).
- the stale audit artifact (2026-09-27, axe 4.12.1 vs current 4.14.0)
  could be refreshed by rerunning the scan — but refreshing it would
  publish CURRENT violations; that is a product decision, not a website
  one.


---

### P28 — Home/CTO scan-truth correction directive (2026-12-20, user verbatim — BINDING) + interpretation + design

User verbatim (answer to the release/untruth question):
"diciamo la vera verità che sarà, noi oggi scansioniamo veramente il
codice e generiamo veramente un VPAT, lo dobbiamo forse migliorare ma
c'è per davvero, ma è auto scansione come promesso. ma facciamo scansione
di codice terzo (finchè non diventano brick) e non facciamo supporto a
scansioni speciali, forniamo solo una VERA e SOLIDA auto certificazione !
ti torna ? se lo facciamo male lo risolveremo ma diciamo che lo facciamo
perchè è quello l'intento !"

INTERPRETATION (transcribed explicitly — if wrong the user corrects):
1. The scanning substance is REAL and stays claimable in present tense:
   the platform really scans its own code/routes with axe-core and really
   generates the VPAT — it exists, perhaps to be improved, but real.
2. It is SELF-scanning (auto-scansione) — the platform scans ITSELF.
   This IS the promise, and it is kept in substance.
3. Scope doctrine: no scanning of arbitrary third-party code — third-party
   code enters the scan discipline when it becomes a brick (part of the
   platform). No special/custom scan services. What we provide is one
   true and solid SELF-certification.
4. "se lo facciamo male lo risolveremo ma diciamo che lo facciamo perché
   è quello l'intento" — the copy may assert the pipeline as what the
   platform does because that is the intent; imperfections are improvement
   work. RESOLUTION with the binding truth doctrine: the copy asserts the
   real mechanism (self-scan over the product's own rendered routes, VPAT
   generated from real scan data, public report) WITHOUT the false
   literals that are not even true today: «every route», «every build»,
   «continuously» ×6. Asserting those literals would not be "the intent"
   — it would be a false fact. The strong true substance carries the
   claim.

Receipts re-read this session (never memory):
- `primebrick-v3-website/src/i18n/translations.ts` accessibility block ×6
  (en line ~232): text claims «runs on every route via axe-core»; WCAG
  card claims «on every route, every build … tested continuously» — both
  FALSE per I7 (manual, 18 curated routes, dated artifact).
- `primebrick-v3-website/src/i18n/use-cases/pages/cto.ts` FAQ answer ×6:
  «The compliance scanner checks for common accessibility issues in the
  generated components» — FALSE per I7 (no such scanner exists).
- SAME FILE, THIRD UNTRUTH discovered this session: posture body ×6 —
  «ISO 27001, NIS2, OWASP and VPAT accessibility reports all update on
  every build» — cadence FALSE for VPAT; included in this round's scope.
- plan I7 receipts unchanged: scan machinery real
  (`primebrick-fe-v3/scripts/axe-audit.mjs`), VPAT generated from real
  scan data, docs page public and honest — the TRUE substance the new
  copy asserts.

Design: 4 surfaces ×6 languages — home accessibility text, home WCAG
card, CTO FAQ answer, CTO posture body. New copy leads with «Primebrick
scans itself» (×6), states the self-scan over the product's own rendered
routes, the VPAT generated from real scan data, the self-certification
frame — public, dated, honest about what it does not cover. Release
decision stays OPEN (user did not pick a release option — the custom
answer replaced the question).


### P28 — LEDGER closure (2026-12-20): scan-truth correction COMPLETE + discoveries

Round executed governed: 12 RED pins confirmed (427 total suite) before
implementation; 24 exact replacements (12 translations.ts + 12 cto.ts);
427/427 GREEN in-session against the live server; prova del 9 visual on
the CTO FAQ accordion — the truthful answer renders, the phantom scanner
claim is gone. Typecheck result in git notes.

DISCOVERIES recorded honestly (they shaped the round):
1. DEAD COPY: the translations.ts `accessibility` block is NOT rendered
   anywhere — verified zero consumers in src/pages and src/components;
   the home renders t.security/t.securityPosture/t.securityCompliance
   but never t.accessibility. The I7 receipt «the home claims …» was
   true of the copy file, not of the rendered home. The corrections to
   that block are hygiene (truthful if ever resurrected) but end-user
   vacuous today. Ratified doctrine «home non toccata» (round 1) bars
   adding an accessibility section to the home silently — flagged as a
   possible user decision (the user directive «diciamo che lo facciamo»
   might want a home surface; currently the truth lives on the CTO page
   and the accessibility sector page).
2. SPEC-PIN CORRECTION mid-round, documented transparently: initial home
   presence-pins were defective (asserted self-scan copy on a surface
   that renders no accessibility copy at all). Corrected: home keeps
   absence-only guards (they scream if the false literals ever render);
   CTO page carries the presence pins (SELF_SCAN opens the FAQ answer
   ×6 + SELF_CERT frame + absence of phantom scanner + absence of false
   cadence). RED-ness evidence: the RED run proved none of the new
   strings existed anywhere (12 failures pre-implementation).
3. securityCompliance home block VERIFIED TRUE, no action: «an automated
   compliance scanner reads the Primebrick source code on every build»
   — the docs build chain (`primebrick-v3-docs/package.json` build:full)
   really runs `compliance-scan.mjs` + `generate-compliance-pdf.mjs` on
   every build. The scan-cadence claim for the security scan is fact.
   (Nuance unchanged: the VPAT PDF regenerates every build but from the
   committed — dated — scan artifact; the accessibility page already
   says exactly this.)
4. CTO posture body correction: dropped «all update on every build» ×6,
   replaced with «generated from scan data — never written by hand» ×6.

RELEASE DECISION still OPEN (user's custom answer replaced the release
question — never guess). State: ai-governance full stamp + tagline fix +
accessibility full stamp + this truth correction live only on
feature/visionary-deep-treatment, shared with the visionary lane in
progress.

---

## P29 — Overview deep treatment: the family stamp (2026-12-20)

### User directive (verbatim, 2026-12-20)

> "no quello che fai adesso e non presentarmi una pagina così vuota dopo che
> hai visto come abbiamo fatto le altre !"

The compliance overview `/[lang]/compliance/` is the entrance of the whole
family and today renders a flat catalog — bare hero, grid of small tiles, zero
proof visuals, zero evidence — while the seven sector pages carry the deep
stamp (super-hero, demand→mechanism entries, proof visuals, honest notes,
closing gradient). The user orders the overview elevated to the same standard
NOW. The directive supersedes the earlier frozen state (plan line 87-89: the
restructuring-era overview was ratified when sector pages did not exist yet —
the bar has moved).

### Doc receipts (read before design, never memory)

- current implementation: `src/pages/[lang]/compliance/index.astro` (172 lines —
  mirror of use-cases index: bare hero + sector tile grids + footer)
- spec pins on the overview: `specs/compliance-ia.spec.ts:88-126` — renders 200
  with all 29 family members ×6, NEVER fabrication guards ×6, every tile a live
  anchor ×6 — ALL KEEP, the round must not break them
- ratified tile love: plan P3 — "quelle che tu hai fatto come L3 dividendole in
  ACRONIMI mi piace un sacco e mantienila come la vedo in all compliances" —
  the tile grid SHAPE is untouchable; tiles link to section anchors
- sector stamp anatomy: `src/pages/[lang]/compliance/accessibility/index.astro:90-171`
  — super-hero (eyebrow/h1/accent tagline/intro/home-canon CTAs) → sections
  (hero + MechanismEntries + proof visual) → closing gradient + CTAs
- generic entries renderer: `src/components/compliance/mechanism-entries.astro`
  — entries + whatLabel/howLabel + optional scopeNote, refClass accent param
- the reuse doctrine: `mechanism-entries.astro:1-8` — "the mechanisms repeat
  across sections because the thesis is structural: one construction serves
  them all" — reuse IS the thesis
- sector hero taglines already written ×6: `copy-sector-heroes.ts` — reused
  verbatim for the elevated sector headers, zero new copy for them
- pillar visuals verified real and self-explaining:
  `infrastructure-boundary-proof.astro` (custody never crosses),
  `audit-stream-proof.astro` (write-once stream), `art32-fle-proof.astro`
  (backup-by-construction flagship), `grant-gate-proof.astro` (per-action
  verdicts) — all sector-copy-coupled, hence NOT reused raw in the family
  context: the family gets its own signature visual instead

### Design — the family stamp (ratified-by-construction constraints inside)

1. **SUPER-HERO elevated to stamp anatomy**: eyebrow mono + h1 + tagline in
   accent + rich intro + home-canon CTAs (contact gradient + docs neutral).
   Family accent: blue (the institutional overview color already in use).
2. **FAMILY PROOF SECTION "one construction"** — the page's own evidence:
   4 pillar mechanism entries (demand→mechanism) + the signature visual
   `four-pillars-proof.astro` — one frame, four self-explaining mini-panels
   (the boundary / the stream / the envelope / the gate). The pillars, all
   verified TRUE platform machinery in previous rounds:
   P1 custody — everything self-hosted, nothing crosses to a vendor cloud;
   P2 memory — the write-once audit stream, every action recorded;
   P3 ciphertext — field-level encryption, the backup is unreadable;
   P4 the gate — every action checked against the grant for THAT actor.
   The section scopeNote IS the family honest note: no page in this catalog
   is a certificate — certifications belong to organizations and auditors;
   what lives here is the machinery and its evidence.
3. **THE CATALOG, elevated, shape untouched**: the 7 sector blocks keep the
   exact tile grid; headers elevated — sector tagline (copy-sector-heroes ×6,
   already written) visible in the sector accent color under the sector name.
4. **CLOSING — the family thesis lands**: gradient line1/line2 + support +
   home-canon CTAs, data-closing attribute like the sector pages.

Ordering: super-hero → family proof → catalog → closing.

### Truth frame (binding)

- every pillar claim was verified end-to-end in its sector round — nothing new
  is asserted here that was not proven there; the entries cite the mechanism,
  never a certification
- the honest note is affirmative honesty: the catalog is machinery+evidence,
  certificates belong to organizations — the fabrication guards spec already
  pins the negative side
- scanner/VPAT are sector-scoped evidence (security/accessibility) — they are
  NOT family pillars and stay inside their sector pages

### Round steps (governed)

spec RED pins ×6 (super-hero, pillar entries, pillars visual, honest note,
sector taglines, closing + ordering) → implement copy-overview-deep ×6
(chunked pattern) + four-pillars-proof.astro + index.astro restructure →
GREEN in-session → prova del 9 visual → ledger + path-scoped commit.

### P29 ledger — round complete (2026-12-20)

- spec RED confirmed BEFORE implementation: exactly 12 failures (2 new tests × 6
  languages), all 427 pre-existing pins green — the ratified tile shape, live
  anchors and fabrication guards never moved
- implementation: `copy-overview-deep.ts` ×6 (tagline/family section/4 pillar
  entries/honest scopeNote/visual labels/closing — chunked write pattern),
  `four-pillars-proof.astro` (new signature visual — one frame, four panels:
  boundary/stream/envelope/gate), `index.astro` restructured to the family
  stamp (super-hero → family proof → elevated catalog → closing)
- GREEN executed in-session against the live healthy dev server: **439/439**
- prova del 9 visual on three surfaces: super-hero (tagline zero aggettivi in
  blue under the title), pillars visual self-explaining with honest note above
  and verdict below, closing gradient "Le certificazioni non si vendono. I
  meccanismi si costruiscono."
- typecheck: see commit message — foreign lane state at time of commit
- files: specs/compliance-ia.spec.ts, src/pages/[lang]/compliance/index.astro,
  src/components/compliance/four-pillars-proof.astro (new),
  src/i18n/compliance/copy-overview-deep.ts (new)
- lane note: the catalog tile shape is untouched per the ratified verbatim
  love; sector headers now carry the sector taglines already written ×6 in
  copy-sector-heroes — zero copy duplicated, the same object reused

**Status: ✅ COMPLETE — the compliance family is now coherent end to end:
the entrance matches the seven rooms.**

### Cross-ref (2026-12-20): home accessibility surface — user derogates «home non toccata»

User verbatim directive: accessibility gets «un blocco tutto suo» on the home,
under the ISO 27001/NIS2 section — the explicit derogation to the round-1
doctrine, for this one section. Execution ledgered in
`feature-website-home-backlog.md` item 4 (same round also carries the pin
collision repairs + ISO enrichment). The P28 truth frame binds the copy.

---

## Part Z — DELTA AUDIT 2026-12-23 — post-publication truth measurement (BINDING snapshot)

**Why this part exists**: the user ordered a full retrace — "ripercorri i piani fin dall'inizio, capire il delta per essere realmente totalmente compliant". The live pages were fetched fresh (`https://primebrick.dev/en/compliance/{privacy,security,health,fintech,education,ai-governance,accessibility}/`, all HTTP 200, 2026-12-23) and every published truth was classified against code and plans as of today. Classification per the ratified truth doctrine (K3): **REAL** = verified in code today; **ROADMAP** = no code yet but an open governed plan exists — assumed true per doctrine; **KO** = neither code nor plan — the true delta. The pages themselves are written honest: every sector page names its own missing machinery in the open — this audit verifies those statements and measures what stands behind them.

### Z1. Transversal claims — repeated on every page — verification

| published truth | verdict | evidence / state |
|---|---|---|
| FLE field-by-field encryption inside the database | ✅ REAL | `feature-field-security-fle.md` M1–M10 executed; I3 file:line evidence (field-seal, dek-custody, wire guard) |
| grant gate per-action per-entity, bare admin never bypasses field security | ✅ REAL | sdk rbac.ts:31-82, entity-router.ts:523-554 (I3) |
| write-once audit stream, frozen attribution | ✅ REAL with honest bound | dal audit-trail writes field-level deltas; retention is 12 months physically dropped (audit-trail.mdx:70-78) — the pages never claim infinite retention: coherent |
| passkeys/WebAuthn phishing-resistant | ✅ REAL | webauthn.service.ts + persistent tests (I3) |
| MFA step-up on sensitive operations | ✅ REAL + ⚠️ open defect | mfa-step-up.middleware.ts real; `arch-vault-kms.md` V4 carries a critical MFA-enrollment ceremony defect OPEN (task 15, urgent) — the mechanism is real, its vault-ceremony enrollment edge is not closed |
| self-hosted, no vendor cloud, no phone-home | ✅ TRUE by construction | sdk telemetry exports OTLP only to the deployer-configured collector (telemetry/*.ts:45) — no vendor endpoint exists in code |
| crypto-erasure reaches backups | ✅ TRUE by construction | ciphertext-only backups for declared secured fields; single-field mechanism real (FLE M7) — cross-store orchestration is ROADMAP (Z2) |
| service-to-service cryptographic identity — "even on the same host the call carries cryptographic identity or it does not execute" | ✅ REAL | arch-nats-durability-campaign WP-A (sealed envelopes) + WP-B (_system_process, bypass removal) closed, spec GREEN in session |
| DAL parameterizes by construction — injection class dead | ✅ REAL | dal-pg query plane parameterized, no concatenation path |
| brute-force progressive lockout | ✅ REAL | be auth user-locked-events.ts:31-35,93,113 — lockout facts schema + observation flow |
| rate limiting per user, optionally Redis-distributed | ✅ REAL | ai service dev-guide:143-156 |
| entity declared in schema = asset inventory as fact | ✅ TRUE by construction | metadata-first architecture |
| AI: inference-only service, human confirmation gate, 8-step hard bound | ✅ REAL | use-agentic-wire.svelte.ts + persistent browser e2e contract agentic-assistant-tools.spec.ts (I6) |
| AI: ownership-scoped conversations, physical cascade delete | ✅ REAL | conversations.service.ts:77-96,191-210 |
| AI: per-request telemetry written | ✅ REAL | ai_telemetry rows exist — but retention unenforced: ROADMAP (Z2) |
| axe-core scan pipeline + VPAT generation from measurement | ✅ REAL as machinery | axe-audit.mjs, sync-vpat-data.mjs, generate-vpat-pdf.mjs — but artifact stale (2026-09-27, 73 violations, axe 4.12 vs 4.14 current) and scan manual, not build-enforced: pages say so honestly |
| export in open machine-readable formats | ✅ REAL | ELT export machinery exists (xlsx/csv/pdf) — the Data-Act-shaped cross-store bundle is a different, deeper claim: ROADMAP |

### Z2. Missing machinery the pages themselves publish as "being built" — plan coverage today

| published missing truth | plan coverage | verdict |
|---|---|---|
| DSR workflow: intake, identity verification, cross-store orchestration, deadline tracking, evidence registry (GDPR/CCPA core) | `feature-privacy-hyper-compliance.md` B5 — TIC SEED only, never started | 🟡 ROADMAP (seed) |
| data inventory — where personal data physically lives (B3) | same plan, seed | 🟡 ROADMAP (seed) |
| erasure orchestration beyond single-field — cascade across owned records (B4) | same plan, seed — FLE M7 mechanism consumable | 🟡 ROADMAP (seed) |
| audit integrity / tamper-evidence hardening (B6) | same plan, seed | 🟡 ROADMAP (seed) |
| object-body encryption (B7) — HIPAA-adjacent | same plan, seed | 🟡 ROADMAP (seed) |
| session/security primitives incl. automatic idle logoff (B8) — HIPAA names it | same plan, seed | 🟡 ROADMAP (seed) |
| tenant isolation (B9) — the transversal giant: HIPAA, GLBA, FERPA all name it top blocker | hyper-compliance B9 seed + `arch-multi-tenancy.md` TIC open (census done, design unverified) | 🟡 ROADMAP (two seeds, zero implementation) |
| retention matrix enforcement — incl. ai_telemetry lifecycle | **✅ CLOSED 2026-12-18** — GREEN 8/8 + prova del 9 browser (feature-privacy-retention-matrix.md final ledger): auth_events 12mo, ai_telemetry 12mo, sender_log 3mo enforced + deployer override machinery + durable fire + herald self-arming | ✅ REAL — correction of the 2026-12-23 audit error (the audit read the stale status line, not the closure ledger) |
| GPC middleware (CPRA D4) | hyper-compliance D-blocks, seed | 🟡 ROADMAP (seed) |
| SPI classification + limit-use hook (CPRA D5) | same, seed | 🟡 ROADMAP (seed) |
| consent writing/revocation flows (D1) — entity exists, zero flows | same, seed | 🟡 ROADMAP (seed) |
| restriction/objection flags (GDPR Art. 18/21 — D2) | same, seed | 🟡 ROADMAP (seed) |
| break-glass emergency access (HIPAA) | `analysis-hipaa-readiness.md` TIC complete; no execution vehicle beyond hyper-compliance seeds | 🟡 ROADMAP (analysis only) |
| purpose-tagged disclosure logging (HIPAA/FERPA — disclosure recordkeeping for the life of the record) | analyses exist; no execution plan | 🟡 ROADMAP (analysis only) |
| declarative MFA-assurance floor (GLBA — today per-route opt-in) | `analysis-glba-readiness.md` TIC complete; no execution plan | 🟡 ROADMAP (analysis only) |
| disposal enforcement ≤2y (GLBA) | analysis + retention-matrix adjacency | 🟡 ROADMAP (analysis) |
| anomaly monitoring over the audit stream | analyses only, no plan | 🟡 ROADMAP (analysis) |
| anti-redisclosure export metadata + certified return/destruction (FERPA) | `analysis-ferpa-readiness.md` TIC complete; no execution plan | 🟡 ROADMAP (analysis only) |
| AI Act applicability/risk-classification/role analysis + Art. 50 transparency audit | `feature-ai-governance-compliance.md` — TIC SEED, never started | 🟡 ROADMAP (seed) |
| impact-assessment machinery (ISO/IEC 42005) | same seed | 🟡 ROADMAP (seed) |
| accessibility: build-enforced scan, fresh artifact, 73 violations burn-down | `feature-accessibility-conformance.md` — TIC SEED, never started | 🟡 ROADMAP (seed) |
| CRA applicability analysis (FOSS commercial nuance) + manufacturer-obligation mapping | `analysis-compliance-perimeter-expansion.md` TIC SEED, never executed — all 5 tasks open | 🟡 ROADMAP (seed) |
| DORA readiness/evidence-pack mapping | same seed (TIC-2) | 🟡 ROADMAP (seed) |
| Data Act switching/export-completeness verification | same seed (TIC-3) | 🟡 ROADMAP (seed) |
| EAA applicability verdict | same seed (TIC-4) | 🟡 ROADMAP (seed) |

### Z3. The KO list — no code, no executable plan, no remediation in motion — THE true delta (doctrine: only this is "not true")

| gap | why it is KO | what it blocks |
|---|---|---|
| **vulnerability disclosure process** — no SECURITY.md in any repo, no security.txt, no intake channel | verified 2026-12-23: zero artifacts; mentioned only inside the never-executed perimeter seed — a mention in a seed is not a plan in motion | CRA manufacturer obligations (the security page speaks of vulnerability handling); any responsible-disclosure intake at all — a security researcher TODAY has no channel |
| **execution ordering of the hyper-compliance blocks** — B3→B9/D1–D9 all seeds awaiting a user ordering decision (hyper-compliance task 2: "una parola dell'utente riordina") | the vehicle exists but was never ignited; no block has a RED spec | everything in Z2 marked (seed) — the seed-to-execution transition is itself an open decision |
| **perimeter-expansion TIC never executed** — CRA/DORA/DataAct/EAA verdict matrix absent | 5/5 tasks open since 2026-12-18 | the four verdicts the security/fintech pages already narrate architecturally — the legal-applicability groundwork is missing |

### Z4. Audit verdict — honest synthesis

1. **Every transversal architectural claim on the pages is REAL today** — verified or confirmed coherent 2026-12-23. The load-bearing machinery (FLE, grants, audit, passkeys, sealed service identity, ownership scoping, AI gates) exists and carries file:line evidence. One flagged defect: vault MFA-enrollment ceremony edge open in arch-vault-kms V4.
2. **Every sector page already publishes its own gaps in the open** — the site is truthful per the doctrine. Nothing published as "built" is absent.
3. **The delta-to-total-compliance is entirely in Z2/Z3**: all privacy/sector machinery is ROADMAP-covered by seeds but nothing is in execution; three items are KO (disclosure process, block ordering, perimeter verdicts).
4. **Closest-to-executable** (corrected 2026-12-23 evening): retention-matrix is CLOSED since 2026-12-18 — the audit's stale read is fixed above. The true frontier: hyper-compliance block ordering (one word reorders), then the never-ignited seeds (ai-governance, accessibility-conformance, perimeter-expansion).
5. Doctrine-compliant framing: nothing on the site is false today — but "total compliance" requires igniting execution, and the ignition order is a user decision, never the agent's.

### Z5 — ERRATA + fresh empirical pass (2026-12-23 evening — user-mandated retrace, evidence over memory)

Verified live against develop + the running mesh, correcting the audit of this same morning:

1. **B2 retention-matrix was already CLOSED** (2026-12-18, spec GREEN 8/8 + prova del 9 browser): the morning audit mis-read the stale status line at the plan head. Retention is REAL, not ROADMAP: three tables enforced, override machinery live, fire durable by construction.
2. **be-v3 census gap CLOSED** — be-v3 commit `11447bd` "api census gap: post-mounts re-enrollment + is_reserved census widening": the api row now carries `lancelot.partition_maintenance`/`lancelot.sequence_revive` callables (verified live in service_registry), the census read-path exempts `is_reserved` platform rows from the online filter (internal-request-routes.ts develop). i18n seeds shipped too (`1d4882b`). The ratified "next block" of the program queue is therefore already consumed — the queue advances.
3. **sequence_revive SQL-typing bug fixed** — live runs 2026-12-21: `lancelot.sequence_revive` + kay/avalon/crm all `succeeded` (was 7/7 failed in November). Debris note: `api.sequence_revive` rows marked `lost` ×3 — pre-rename fossil targets, cleanup territory not product defect.
4. **What remains genuinely open is unchanged in substance**: hyper-compliance B3–B9/D1–D9 seeds (nothing in execution), the three KO items (vulnerability disclosure process absent — verified: no SECURITY.md anywhere; block ignition ordering; perimeter-expansion verdicts), durability-campaign debris hygiene (TIC5PROBE 62k messages, orphan consumers), arch-object-lifecycle/arch-conformity-center seeds.
