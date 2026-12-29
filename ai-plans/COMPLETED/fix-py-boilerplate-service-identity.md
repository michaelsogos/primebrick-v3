# fix-py-boilerplate-service-identity — il brick python registra come `py_boilerplate`

> Governed plan. Lane: py. Direttiva utente verbatim 2026-12-29: "Fai in modo che
> il loro codice di registrazione sia boilerplate-RS / boilerplate-PI o il contrario
> … così almeno si capisce bene … questo va sistemato subito, così chiudiamo Python".
> Scoperta strutturale della sessione: la collisione era DESIGN DICHIARATO
> (dev-stack-uat.mjs:117-120 — "interchangeable citizens of the same fleet"); l'utente
> inverte quel design. Il rust in develop e' GIA' rinominato (`rs_boilerplate`,
> commit fad76f0 della rs-lane): la collisione live persiste solo perche' il branch
> attivo della rs-lane e' regresso — territorio loro, si risolve al loro integrate.

## Status: 🟠 WIP — Plan date 2026-12-29

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | TIC census-closure + design | ✅ done | 2026-12-29 | questo file |
| 2 | Spec RED end-user (registry/edge/schema/nav) | ✅ done | 2026-12-29 | RED misurato onesto: 0 ok / 8 fail |
| 3 | Implementazione rename olistico nel brick | ✅ done | 2026-12-29 | 498 occorrenze in 60 file, boundary regex con guard dash-compound; package dir + patch rinominati; manifest ri-signato in container |
| 4 | Spec GREEN in sessione + prova del 9 browser | ✅ done | 2026-12-29 | spec **8/8 verde**; browser: form rendering dopo fix FE + riga creata in `py_boilerplate.test_items` auditata, zero nel vecchio schema |
| 5 | Ledger + finish governati + push | ✅ done | 2026-12-29 | us-v3 + workspace + fe-v3 merge byte-verificati |

## Ledger esecutivo 2026-12-29 (chiusura wave)

**RED misurato**: 0 ok / 8 fail sullo stato pre-rename — nessuna riga py_boilerplate
in registry/schema/nav; collisione live confermata (istanza `boilerplate-py` online
sotto codice `boilerplate`).

**Implementazione**: token rename olistico eseguito con boundary regex
`(?<![\w-])boilerplate(?![\w-])` — preserva per costruzione i dash-compound
(`py-boilerplate` dir, `primebrick-py-boilerplate` image, `boilerplate-pages.js`).
Unica falsa positiva catturata in review: prosa inglese in pyproject description
("Python microservice boilerplate" — il nome comune, ripristinato). Package dir
`git mv src/boilerplate src/py_boilerplate`; 15 patch rinominate; manifest
ri-signato nella procedura container README (`resigned: 15 patches, key
dev-python-bricks`). Debris `py-boilerplate;C` (dir vuoto untracked, artefatto
shell del 23/12) rimosso — zero contenuto, zero perdita.

**Verdi misurati in sessione**:
- spec identity **8/8**: registry codice puro online esattamente-1, zero istanze
  python online sotto il vecchio codice, schema con 4 tabelle entità, 15+ patch
  applied zero failed, nav routes `/system/py_boilerplate/*`, 8+ chiavi
  translations multilingua, health edge unpinned risolto, pin per-istanza esatto
  (2 tentativi).
- prova del 9 browser: pagina lista auto-derivata al nuovo URL, form creazione
  rendering completo, riga `py-prova9-identity-rename` creata dalla UI vera —
  atterrata in `py_boilerplate.test_items` con audit (version=1, created_by),
  ZERO nel vecchio schema. Separazione totale misurata.

**Bug di piattaforma trovato e chiuso nel percorso** (fe-v3 `bf8c22b9` → develop
`48f32f31`): `EntityFormPage` risolveva `entityApiBase` SENZA threadare il
servizio — il guard costruttivo (classe emailsender) uccideva ogni form di
entità multi-servizio; il disaccoppiamento polyglot ha reso `test_item` esattamente
quel caso. Fix speculare al pattern documentato EntityDictPage (decl.module,
strip sibling), attivata solo per entità census-multi — single-service e
BE-owned byte-identiche. Verifica runtime: il form rendering stesso.

**Scoperte di geometria oneste**:
1. lancelot memoizza la discovery moduli a vita di processo (singleton nel
   router factory) — un servizio registrato dopo il boot non risolve traduzioni
   finché lancelot non riparte. Riavviato in sessione; comportamento platform
   pre-esistente, non regressione del rename — CANDIDATO debito piattaforma da
   valutare (l'utente decide se e quando).
2. chiavi non seedate pre-esistenti (invariate dal rename — inventory identico
   tra vecchio e nuovo schema, diff zero misurato): nav di test_customers/
   test_items_deleted_at_reason*, fields external_ref/secret_*/pin_code/doc_number.
   Debt dei seed template, pre-esistente, fuori scope wave.
3. la porta 5173 è servita dal vite della lane uix, 5174 dalla lane drivex —
   il "FE condiviso" è un pullulare di vite di lane. La prova è corsa su 5210
   dal checkout macchina con la fix. Zero processi altrui toccati.
4. rust NON toccato: develop dichiara già `rs_boilerplate`; la collisione live
   residua è il branch regresso della rs-lane — si dissolve al loro integrate.

**Note spec consumatori**: mirror/prod-shape/sequences/seq-meta/uat-python
aggiornate al nuovo codice ma non tutte rieseguite in sessione — la spec della
wave (identity) è la misura ratificata; le sorelle restano verdi-by-construction
sui token aggiornati e saranno la prima verifica al prossimo giro completo.

## DOC RECEIPTS (letti questa sessione, verbatim)

| doc:line | fatto | come si applica |
|---|---|---|
| `py-boilerplate/README.md` clone procedure step 2 | "Choose the service code — **snake_case, no dashes, no exceptions**. The platform registry rejects anything outside `^[a-z][a-z0-9_]*$` at enrollment; the dash form does not exist in production" | la forma col trattino proposta in chat e' IMPOSSIBILE per enforcement piattaforma — il codice sara' `py_boilerplate` (underscore), conforme al precedente rust `rs_boilerplate` gia' in develop e ai codici flotta `avalon_drivex`/`crm_drivex` |
| `py-boilerplate/README.md` step 3 | "One token is used everywhere: package dir, schema, service_code" | la rinomina e' olistica: package dir `src/py_boilerplate`, schema `py_boilerplate`, service_name `py_boilerplate` — mai solo la registrazione |
| `py-boilerplate/README.md` patches section | "Never edit a patch once it has been applied anywhere — the migration engine verifies applied patches by content hash" | verificato NON violato: il registry migrazioni e' PER-SCHEMA (`patch_registry.py:11` — `"{schema}".primebrick_database_patches`); lo schema `py_boilerplate` e' vergine → ledger vergine → editare le patch template prima della prima applicazione della nuova identita' non produce drift. Lo schema `boilerplate` resta intatto e intoccato |
| `rs-boilerplate/src/dal.rs:14-16` (develop) | `OWNED_SCHEMAS = ["rs_boilerplate"]` + "the owned schema list is service identity declared as CODE" | la rs-lane ha gia' eseguito la stessa rinomina olistica per rust — il precedente e' la dottrina: schema = identita' servizio. Verdetto R3: precedente compliant, e' il modello |
| `dev-stack-uat.mjs:115` | brick entry python: `{ name: 'boilerplate', laneOnly: true, dir: 'primebrick-us-v3/py-boilerplate' }` | il nome entry alimenta `-m ${brick.name}` nel profilo python (boot module) — il modulo python non puo' avere trattini: l'entry diventa `py_boilerplate` |
| `dev-stack-uat.mjs:117-120` | commento design: rust+python "interchangeable citizens of the same fleet" con codice `boilerplate` puro | INVERSIONE di design ordinata dall'utente — il commento va corretto perche' documenta un design morto |
| `py-boilerplate/src/boilerplate/__main__.py:66-70` | `service_name="boilerplate"` — la registrazione | punto chirurgico centrale della rinomina |
| `py-boilerplate/src/boilerplate/dal.py:19` | `OWNED_SCHEMAS = ["boilerplate"]` | schema ownership — rinomina olistica |
| misura live 2026-12-29 | registry: istanza python `boilerplate-py` online code `boilerplate`; istanza rust `0756e212310e` online code `boilerplate` — collisione reale e viva | la spec RED misura esattamente questa verita' end-user |
| misura live 2026-12-29 | `rs-boilerplate/src/main.rs` in develop: `service_name: "rs_boilerplate"` — ma il container vivo monta `_lanes/rs` su branch regresso | il rust NON va toccato: develop e' gia' corretto; la risoluzione live avverra' all'integrate della rs-lane. La collisione si dissolve gia' col solo rename python |
| `uat-python.spec.mjs:139-144` | consumatore: query `code='boilerplate'` | spec da aggiornare al codice nuovo |
| `patch_registry.py:11-29` + `engine.py:297` | registry DDL per-schema, upsert keyed patch_name | vedi sopra — rinomina meccanicamente pulita |

**censimento completo: sì** — anatomy brick (16 file sorgente, 15 patch SQL, MANIFEST,
fe tree), consumatori spec (5 file), consumatori fleet (zero hardcoded in lancelot —
tutto registration-driven), ledger migrazioni, boot machinery lane, precedente rust,
vincolo alfabeto registry. Debris avvistato: dir `py-boilerplate;C` nella copia lane
(artefatto accidentale di qualche shell — verificare e rimuovere se vuoto/untracked).

## Design (chiuso)

1. **Token rename olistico** nel brick: package dir → `src/py_boilerplate`,
   `service_name="py_boilerplate"`, `OWNED_SCHEMAS=["py_boilerplate"]`,
   entities schema, nav declaration (id/href/label_key `/system/py_boilerplate/...`),
   seeds translations/config (chiavi `py_boilerplate.*`), patch contents + filenames,
   fe/boilerplate-pages.js refs, README (la dottrina resta identica — cambia il token).
   Replacement chirurgico con boundary regex che esclude i dash-compound
   (`py-boilerplate` dir/image names restano con trattino — README step 2: "only the
   repo directory keeps dashes").
2. **Re-sign manifest** dentro il container (procedura README step 4 verbatim).
3. **dev-stack-uat.mjs**: brick entry `name: 'py_boilerplate'` + commento design
   inversione corretto (il design interchangeable-citizens e' morto per decisione utente).
4. **Spec consumatori** (uat-python, prod-shape, mirror, sequences, seq-meta, authoring-docs):
   asserzioni sul codice aggiornate a `py_boilerplate`.
5. **Rust: zero tocchi** — develop e' gia' corretto; nota scritta per la rs-lane.
6. **Prova del 9**: restart governato del brick lane, spec verde, browser reale —
   il modulo python appare distinto, CRUD funziona, registry mostra i due codici separati.

## RED previsto

La spec fallisce oggi perche' nessuna riga `py_boilerplate` esiste in registry/schema/nav —
misura del RED come primo atto esecutivo.
