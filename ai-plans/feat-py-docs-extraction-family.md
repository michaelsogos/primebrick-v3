# feat: variante python della docs-site extraction family (residuo 19)

> Wave autonoma da `arch-polyglot-root.md` task 19 — "decidere/implementare".
> Il contenuto dev-guide python esiste (condizione di sblocco della deferita).

## TIC — census-closure

Fonti lette integralmente, ricevute file:linea:

| fonte | fatto censito | conseguenza design |
|---|---|---|
| arch-polyglot-root.md:119 | testo residuo 19, tre capitoli nominati + "decidere/implementare" | la decisione e' delegata alla lane — evidence-based, mai copia TS |
| COMPLETED/arch-polyglot-python-microservices.md:1695 | deferita by-design: "famiglia docs-site extraction TS/TypeDoc-specifica; la variante python e' decisione pendente, verra' quando esiste il primo contenuto dev-guide, mai come copia del meccanismo TS" | vincolo ratificato: variante python-nativa |
| sdk-py/docs/ai/README.md:20-25 | nota esclusione: "extractor choice, MDX sync — pending decision… added when the first dev-guide content exists" | la condizione e' maturata; la nota va sostituita dai capitoli |
| sdk/docs/ai/docs-dev-guide.md | convenzioni editoriali MDX: audience esterna, tono, Mermaid component mai fence, frontmatter title+description, sezioni AUTO-GENERATED, inglese, edit incrementali | capitolo quasi integralmente portable — non e' TS-specifico, e' zudoku-specifico |
| sdk/docs/ai/docs-order.md | disciplina _order.json: slug in posizione logica, mai alfabetica | portable verbatim; il meccanismo e' gia' live nei repo py |
| sdk/docs/ai/docs-pipeline.md | pipeline end-to-end: prebuild rigenera (extract-docs TypeDoc), main-only sync, cron 6h self-release, KB invariant (dev-guide MAI nel KB prodotto), MDX-safety escaping | la meta' infrastrutturale e' gia' language-neutral e live per python; la meta' TypeDoc va sostituita con variante py |
| sdk/docs/ai/docs-sync-on-close.md | disciplina close: diff-base per branch type, superficie user-facing enumerated, extraction refresh, anti-rewrite check | portable con enumerazione superfici py |
| sdk/package.json:47,49 | extract-docs in prebuild: render meccanico da _extracted/api.json | il punto di enforcement TS e' build-time |
| sdk/docs/dev-guide/api-reference.mdx:1-10 | struttura contratto: AUTO-GENERATED marker, frontmatter, tabelle per simbolo, "do not edit by hand" | forma della pagina resa — il contratto di consumo del sito |
| sdk/docs/dev-guide/_order.json | api-reference registrato ULTIMO | contratto pubblicazione |
| primebrick-v3-docs/scripts/repos.mjs:80+ | i tre repo py GIA' registrati (W-DOCS.1) | MDX sync gia' risolto — niente da costruire |
| primebrick-v3-docs origin/main pages/ | core-py/dal-py/sdk-py presenti — pagine LIVE sul sito | conferma empirica del wiring |
| primebrick-v3-docs/AGENTS.md | sync chain completa; MAI committare in quel repo senza ordine esplicito | la prova del 9 locale non committa nulla li' |
| us-v3/scripts/py-authoring-docs.spec.mjs | W-DOCS.1: esecuzione dei blocchi documentati come anti-drift | enforcement comportamentale gia' esistente — complementare, non sostituito |
| py repos specs/check_governance.py | esiste in tutti e tre i repo, stdlib, runs pre-commit | il gancio di enforcement python-nativo: freshness oracle qui |
| scala API misurata | core-py ~95, dal-py ~285, sdk-py ~296 def/class pubblici vs sdk-ts 124 export → 11.7k righe reference | la superficie py e' troppo grande per mano umana — estrazione necessaria |

**censimento completo: si'**

## La decisione (parte "decidere" del residuo) — evidence-based

1. **Estrazione: SI', python-nativa.** La superficie pubblica (~676 simboli) rende la
   reference a mano non mantenibile; le lib sono pubbliche su PyPI — un prodotto open
   source senza API reference e' superficie incompleta. NON e' copia del meccanismo TS:
   TypeDoc e' analisi statica di tipi; la variante py e' introspezione runtime stdlib
   (`inspect`) — zero dependency nuove (stdlib-first doctrine), disegno radicalmente
   diverso reso possibile dal linguaggio.
2. **Enforcement: commit-time, non build-time.** I repo py non hanno build; hanno
   `specs/check_governance.py` eseguito prima di ogni commit. L'oracle di freshness
   (rigenera e confronta bytes — stessa proprieta' oracle di fabric-spec) vive li':
   PIU' stretto del prebuild TS. Enforcement-over-verification dottrinale.
3. **Quattro capitoli adottati** (non tre — il residuo ne nomina tre ma la nota di
   esclusione ne dichiara quattro; sync-on-close e' parte della famiglia): dev-guide
   (quasi verbatim — e' zudoku-specifico), order (verbatim), pipeline (variante py),
   sync-on-close (variante py con superfici enumerate py).
4. **MDX sync: gia' live** — zero lavoro infrastrutturale, verificato su origin/main.
5. **Machinery self-contained per repo** — dottrina indipendenza repo; niente import
   cross-repo. Duplicazione piccola onesta > accoppiamento.

## Cosa si costruisce

Per OGNI repo (core-py, dal-py, sdk-py):
- `tools/extract_api_docs.py` — introspezione stdlib: walk del package, simboli
  pubblici (no leading-underscore, rispetto __all__), signature via inspect, docstring
  via getdoc → `docs/dev-guide/_extracted/api.json` + render `api-reference.mdx`
  con escaping MDX-safety dei docstring.
- freshness oracle dentro `specs/check_governance.py` — rigenera in-memory, confronta
  bytes coi committati, fallisce con istruzione di riparazione.
- i 4 capitoli in `docs/ai/` + aggiornamento indice README (la nota di esclusione
  muore — la decisione e' chiusa).
- `_order.json` registra `api-reference` ultimo.

Spec end-user persistente: `primebrick-workspace/scripts/py-docs-extraction-family.spec.mjs`
(spanning tre repo — stessa geometria di py-meta-merge-depends-on).

Prova del 9: build zudoku locale del portale con le pagine iniettate — il sito
compila e renderizza la reference python (nessun commit nel repo docs: la sua
regola vieta commit agente; il rilascio vero segue il treno release py come da
pipeline, mai forzato).

## Ledger esecuzione

| passo | evidenza |
|---|---|
| TIC | questa tabella — census chiuso 2026-12-29 sera |
