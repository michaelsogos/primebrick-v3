# Feature — Accessibility conformance: pipeline veritiera, remediation violazioni, VPAT vivo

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

## ⚠️ DOTTRINA VERITÀ — BINDING, verbatim utente 2026-12-18 (mai riaprire)

> "tutto quello che abbiamo fatto è vero, TU DEVI SMETTERLA DI ROMPERE IL
> CAZZO, SE C'È UN PIANO O UN CODICE ALLORA È IN ROADMAP E QUINDI ASSUNTO
> PER VERO!!! NON È VERO QUANDO NON ESISTE PROPRIO O È BUCATO E NON C'È UN
> PIANO O UNA REMEDIATION IN ATTO, QUELLO SOLO È KO!"

| stato reale | verdict |
|---|---|
| esiste e funziona | VERO |
| esiste un piano o il codice (anche incompleto) | **in roadmap → ASSUNTO PER VERO** |
| non esiste proprio | KO — fabrication |
| esiste ma è bucato E non c'è piano né remediation in atto | KO — fabrication |
| esiste ma è bucato MA c'è piano/remediation attivo | in roadmap → VERO |

**Questo piano È la remediation attiva** per il gap accessibilità: la sua
esistenza rende i meccanismi "in roadmap → assunto per vero" secondo la
dottrina — ma i claim pubblici che dichiarano cose FALSE anche rispetto alla
roadmap (es. "ogni route, ogni build") restano KO finché non vengono
corretti o resi veri. La correzione dei claim pubblici è coordinata con la
lane `feature-website-compliance-pages.md` — mai editare il website da qui.

## ⚠️ FRAMING BINDING — abilitatore, mai certificatore

La piattaforma contiene i meccanismi di misura+remediation+evidenza. La
conformità WCAG/508/EN 301 549 del prodotto finale del deployer dipende
anche dai suoi contenuti/pagine — ma l'admin UI shell di Primebrick deve
essere conforme per costruzione e l'evidenza deve essere fresca e onesta.

---

## 🧭 COLD START — sessione vergine: leggi QUESTO per primo

Draft seed scritto 2026-12-18 su richiesta utente ("approfondiamo e come
sopra piano curativo per delta e assunto come siamo OK!"). La TIC
approfondita è il tuo primo lavoro.

### Reading order obbligatorio

1. `primebrick-fe-v3/docs/ai/workflow.md` — ogni turno.
2. Questo file, tutto.
3. **`ai-plans/lighthouse-a11y-vpat-plan.md` — PIANO PARKED DA ASSORBIRE.**
   Contiene: spec Lighthouse già SHIPPED (`primebrick-fe-v3/src/e2e/lighthouse-a11y.spec.ts`,
   18 route, serial Edge), 17 report JSON committati in `public/vpat/lighthouse/`,
   reproduction recipe completo, pitfalls da non ripetere, decisioni aperte
   (allegato form, baseline gate, route-list consolidation) e il requisito
   2026-11-03 della valutazione component-library-level per `@primebrick/ui`.
   Le sue decisioni aperte sono ereditate qui: quel piano va chiuso/archiviato
   con reference quando questo li assorbe formalmente (lifecycle: il drift
   va re-homed prima dell'archiviazione).
4. `ai-plans/fe-testing-stack-vpat-plan.md` — il piano storico che ha costruito
   la pipeline axe/VPAT (contesto, mai rieseguire: è completato).
5. `primebrick-fe-v3/scripts/axe-audit.mjs` — lo scanner reale.
6. `primebrick-v3-docs/pages/getting-started/vpat-2.5-int.mdx` +
   `primebrick-v3-docs/src/components/VpatReport.tsx` + scripts
   `sync-vpat-data.mjs`/`generate-vpat-pdf.mjs` — la catena documentale.

---

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| `lighthouse-a11y-vpat-plan.md` intero | parked con spec shipped + decisioni aperte + requisito component-level | questo piano lo assorbe; mai rifare l'inventario |
| `feature-website-compliance-pages.md` Part I7 | censimento accessibilità 2026-12-18 con gap verificati | fonte delta di questo seed |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-18 11:10 UTC | draft seed scritto su richiesta utente | ✅ done | questo file | TIC-1: refresh audit + verifica gap attuali |

## Status: 🟠 TIC SEED — draft pronto; TIC approfondita da fare — Plan date: 2026-12-18 11:10 UTC / 12:10 CET

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | TIC-1: rieseguire audit axe + lighthouse sullo stack reale, fotografare lo stato attuale fresco (post-mesi di modifiche FE) | ⏳ not done | — | il dato committato è del 2026-09-27: mai pianificare remediation su dati vecchi |
| 2 | TIC-2: decisioni utente su pipeline (build-chained? gate? freshness?) — vedi Parte C | ⏳ not done | — | una domanda alla volta |
| 3 | TIC-3: piano remediation violazioni per impatto (critical→serious→moderate→minor) | ⏳ not done | — | dipende da TIC-1 |
| 4 | Assorbimento formale decisioni piano lighthouse parked | ⏳ not done | — | allegato form, baseline gate, route-list consolidation, component-level eval |
| 5 | Verità pubblica coordinata con lane website-compliance | ⏳ not done | — | claim "ogni route/ogni build" e "scanner checks accessibility" oggi falsi |

---

## Parte A — Stato reale verificato (2026-12-18, file:line)

### A.1 La pipeline esiste ed è ben costruita
- `primebrick-fe-v3/scripts/axe-audit.mjs`: `@axe-core/playwright` su 18 route
  curate (`:43-64`); tag cumulativi WCAG 2.0/2.1/2.2 A/AA/AAA + section508 +
  EN301549 (`:66-83`); output `public/vpat/vpat-data.json` (`:202-207`).
- `primebrick-v3-docs`: `sync-vpat-data.mjs` copia il JSON nella build docs
  (`:20-36`); `generate-vpat-pdf.mjs` produce il PDF VPAT 2.5 INT formale
  con tabelle WCAG/508/EN (`:28-40`); pagina HTML `vpat-2.5-int.mdx` con
  metodologia e limiti onesti (axe copre ~50/86 criteri WCAG 2.2, il resto
  "Not Evaluated — manual review required").
- Lighthouse spec shipped: `primebrick-fe-v3/src/e2e/lighthouse-a11y.spec.ts`
  — autenticata, serial, 18 route, report per-route + summary committati.

### A.2 I gap (il delta curativo)
1. **Dato stantio**: audit committato datato 2026-09-27T23:07:39Z, axe 4.12.1,
   73 violazioni / 676 pass / 29 incomplete. Il package ora porta axe-core
   4.14.0 — l'artefatto non rappresenta il codice corrente.
2. **Non build-enforced**: `test:a11y` non è in `prebuild`/`build`/`test`/`check`
   (`primebrick-fe-v3/package.json:9-37`). Lo script esce 0 anche con
   violazioni per design pre-remediation (`axe-audit.mjs:219-223`).
3. **Claim pubblici falsi oggi**: website home "automated axe-core scans on
   every route, every build" ×6 lingue (`primebrick-v3-website/src/i18n/translations.ts:232-242`
   e traduzioni) — falso: 18 route curate, mai in build. CTO use-case "the
   compliance scanner checks common accessibility issues" — falso: il
   compliance scanner non ha framework accessibility
   (`primebrick-v3-docs/scripts/compliance-scan.mjs:597`).
4. **Copertura manuale assente**: ~36 criteri WCAG 2.2 non coperti da axe
   restano eternamente "Not Evaluated" — nessun workflow/artefatto di
   valutazione manuale esiste.
5. **Violazioni mai remediate**: le 73 (o le attuali, da TIC-1) non hanno
   piano di fix.
6. **Component-library-level eval** (requisito 2026-11-03): nessuna audit
   dei primitivi `@primebrick/ui` in isolamento, generata a build lib e
   mergiata nel VPAT.

### A.3 Verità normative (per il contenuto corretto)
- WCAG 2.2 = W3C Recommendation (standard web, non legge).
- Section 508 incorpora WCAG **2.0** A/AA — non 2.2; capitoli 4-6 manuali.
- EN 301 549 v3.2.1 referenzia WCAG **2.1** A/AA per il web; molte clausole manuali.
- VPAT = template di reporting, non certificazione.
- European Accessibility Act: legge reale ma applicabilità consumer-specifica —
  la lane compliance-frameworks-expansion valuta; qui non si usa come claim.

## Parte B — Cosa il cerchio chiuso deve produrre (target)

1. **Freshness per costruzione**: l'evidenza pubblica non può essere vecchia
   senza che il sistema lo dichiari. Opzioni per la TIC (utente decide):
   - audit chained in prebuild/build (costo: tempo build, flake surface);
   - audit schedulato/CI dedicato con timestamp pubblicato e staleness
     badge onesto nel report;
   - entrambi: gate sulle regressioni + freshness disclosure.
2. **Remediation reale**: violazioni corrette per impatto, con spec che
   impediscono regressioni sulle pagine fixate (enforcement, non solo check).
3. **Manual evaluation workflow**: artefatto strutturato per i criteri non
   automatizzabili — chi li valuta, quando, con quale esito; mergiato nel
   VPAT come sezione vera, non "Not Evaluated" eterno.
4. **Component-level evidence**: audit dei primitivi `@primebrick/ui` —
   un bottone/modale/tabella accessibile per costruzione alza il pavimento
   di ogni brick. Requisito già scritto nel piano parked 2026-11-03.
5. **Verità pubblica**: claim allineati — o il meccanismo diventa vero
   (build-enforced) o la frase cambia. Decisione coordinata con la lane
   website-compliance-pages, che è l'unica a editare il sito.

## Parte C — Domande aperte per la TIC (una alla volta, utente decide)

1. Audit build-chained con gate vs schedulato con staleness disclosure vs ibrido?
2. Le 18 route curate bastano? Criterio di completezza route (ogni route
   shell? ogni brick? rappresentative per pattern?).
3. Allegato Lighthouse: artifact separato vs sezione merged nel VPAT?
   (ereditata dal piano parked)
4. Baseline gate su score regression: hard-fail o warn? (ereditata)
5. Route-list unica condivisa axe+lighthouse estratta in un file? (ereditata)
6. Component-level eval: stesso harness axe su storybook-like harness dei
   primitivi ui, o altra forma?
7. Manual evaluation: artefatto firmato da chi? frequenza?

## Parte D — Coordinamento

1. **Lane website-compliance-pages** edita il sito: qui NON si tocca il
   website. I claim falsi vengono segnalati a quella lane con la verità
   fresca di TIC-1.
2. **Lane compliance scanner/docs**: lo scanner compliance è territorio docs —
   se si decide di aggiungere accessibility framework allo scanner, si chiede
   all'utente e si apre nella lane corretta.
3. `@primebrick/ui` è repo separato con le sue regole: component-level eval
   vive lì come harness, consumata qui.
4. Il piano parked `lighthouse-a11y-vpat-plan.md` va chiuso con reference a
   questo piano una volta assorbito formalmente (task table qui sopra).

---

> **Lifecycle rules**: plans live here; only fully-done plans move to
> `COMPLETED/` (one-way archive — nothing inside is ever revisited).
> Drift (unresolved tasks/notes) MUST be re-homed to an open plan before
> archiving. See `PLAN-CONVENTIONS.md` — it is the normative doc.
