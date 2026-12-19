# Export formatting engine — csv serializer canonico, derivazione meta completa, override dev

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
| primebrick-v3-sdk/src/export/README.md:1-15 | "Locale-aware: Dynamic date/number/currency formatting based on locale" + "Timezone support: IANA timezone handling" — la cultura è design dichiarato | la lane completa il claim per csv, non lo inventa |
| primebrick-v3-sdk/src/export/index.ts:170-181 | `convertToCsvRow` — quoting RFC 4180 corretto, ma `.toString()` cieco è TUTTA la serializzazione esistente | il punto di innesto del serializer: prima del writer, mai dentro il quoting |
| primebrick-v3-sdk/src/export/index.ts:931-961 | costruzione righe streaming csv — switch per tipo esiste ma serve xlsx; csv non ha step di serializzazione testuale | dove il serializer si applica nel path streaming |
| primebrick-v3-sdk/src/http/entity-export.ts:80-96 | `exportFieldMetadata` — derivazione meta→export OGGI: datetime→date+timezoneField (iana toggle), number, fallback string | la funzione da completare in Fase 2 (money/boolean/precision) |
| primebrick-v3-sdk/src/http/entity-export.ts:1-30 | template resolution `templates/<entity>_export_template.<ext>` — UN template, culture per-request | conferma: design language-passed già scelto, mai per-lingua |
| primebrick-v3-core/src/entity-meta.ts:259-282 | `MetaColumnType` chiuso: text/badge/boolean/color/date/datetime/number/sparkline/ref/ref_count/avatar | vocabolario tipi per la derivazione completa |
| primebrick-v3-core/src/entity-meta.ts:282-336 | `MetaColumnFormat` chiuso — include `money`, `date`, `datetime`, `time` | la semantica money/time esiste nel meta: derivare, mai chiedere |
| primebrick-v3-core/src/entity-meta.ts — interface MetaColumn | campi: `pg_type`, `secured`, `personal_data`, `format`, `uom`, `label_key`, `order` | precision da pg_type numeric(p,s); appendix da secured |
| primebrick-v3-sdk/src/export/helpers.ts:93-112 | `applyTimezone` POST-FIX (lane export-tz-determinism): formatToParts+UTC-anchored — corretto per xlsx/html | csv NON lo usa: ISO-UTC diretto per design ratificato |
| primebrick-v3-fabric-spec/harness — entity-export-engine | superficie conformance byte-exact multi-TZ (caso xlsx espanso utc/rome/ny) | la misura esiste: si estende con caso csv datetime-bearing |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-17 | probe pipeline csv reale con created_at | datetime → JS garbage `Mon Jun 15 2026 12:00:00 GMT+0000 (Tempo coordinato universale)` — TZ-processo dipendente ANCHE dopo fix xlsx (doppio shift), OS-lingua dipendente | output probe in sessione | Fase 1 |
| 2026-12-17 | audit superficie correttezza csv | quoting ✓ / CRLF assente (`\n`) / BOM assente / injection nessuna / delimiter hardcoded `,` | grep sdk/src/export/index.ts — zero hit FEFF/injection/delimiter | Fase 1 |
| 2026-12-17 | audit librerie empirico (installate e testate in $TEMP/csv-lib-audit) | vedi Part A — matrice completa | test matrix eseguiti su input identico | ratificato: TS csv-stringify, PY stdlib csv |
| 2026-12-17 | inventario template reali crm | `customer_export_template.xlsx` = solo placeholder layout `{#field}`/`{?key}`, zero numFmt custom, zero meta sidecar | zipfile probe byte-level | Fase 3 (override surface) |
| 2026-12-17 | inventario MetaColumn | format:money/uom/pg_type/boolean/date-vs-datetime esistono nel meta, mai derivati in export | entity-meta.ts probe | Fase 2 |
| 2026-12-17 | Fase 1 implementazione chiusa | TS csv-serializer.ts + wiring entrambi i path (raw record, mai row tz-shifted); catch naive-datetime: JS li legge process-local — fix naive-as-UTC in entrambe le lingue; quoted_match additivo per bare-LF (l'engine non la triggera di default — verificato); canonical_js_number ECMAScript-exact in python (repr shortest-digits + regole formato, digit-exact vs node su 0.1+0.2/1e±edges) | conformance 10/10 TS+PY; probe byte: BOM EFBBBF, CRLF, ISO .000Z, LF nudo solo embedded quotato (RFC-corretto) | Fase 1 GREEN |
| 2026-12-17 | fixture template esteso a 7 colonne (valid_at/valid_tz) | necessario per testare toggle-non-firing in csv; builder script riproducibile build-template.ts (la tabella ExportTable è superficie — ricreata); census fixture esplicito — valid_tz first-class, altrimenti header col_valid_tz non risolve (derivazione esclude iana-helper dal census default — comportamento piattaforma corretto, il census esplicito è il meccanismo deputato) | golden ri-estratti mai hand-edited; suite fabric-spec 408/408 | harness scope |
| 2026-12-17 | TIC Fase 2 — derivazione attuale TS | `exportFieldMetadata` mappa solo datetime/number, tutto il resto → string: boolean/date/time/money MAI derivati | sdk src/http/entity-export.ts:78-91 | Fase 2 |
| 2026-12-17 | TIC Fase 2 — derivazione attuale PY | identica forma speculare: datetime/number, resto string | sdk-py src/primebrick_sdk/entity_export.py:38-46 | Fase 2 |
| 2026-12-17 | TIC Fase 2 — vocabolario meta reale | MetaColumnType: text/badge/boolean/color/date/datetime/number/sparkline/ref/ref_count/avatar — boolean e date sono tipi di prima classe | core src/entity-meta.ts:259-270 | Fase 2 |
| 2026-12-17 | TIC Fase 2 — money semantic | il linkage valuta NON è format:money — è `uom:{kind:'currency', field}` sulla colonna numerica: il sibling field porta il currency code per-row; taxonomy completa incl. percent | core src/entity-meta.ts:440-466 | Fase 2 |
| 2026-12-17 | TIC Fase 2 — pg_type | physical PG type derivato da withColumnConstraints, authors MUST NOT set — numeric(p,s) parseabile per scale | core src/entity-meta.ts:641-643 | Fase 2 |
| 2026-12-17 | TIC Fase 2 — consumo TS esiste | xlsx numFmt per currency/percentage/number(precision)/date/datetime GIÀ implementato; html formatHtml* idem — la machinery di consumo c'è, manca solo la derivazione | sdk src/export/index.ts:386-405; types.ts:7-12 vocabolario ExportFieldMetadata | Fase 2 scope TS = solo derivazione |
| 2026-12-17 | TIC Fase 2 — consumo PY ASSENTE | python export_engine: zero currency/percentage/number-precision/boolean — solo datetime mm-dd-yy hardcoded + apply_timezone; html: formatHtml date/number soltanto | grep sdk-py export_engine.py — zero hit currency/percentage/boolean | Fase 2 scope PY = derivazione + consumo |
| 2026-12-17 | TIC Fase 2 — consumer reali census | boolean: 3+ meta reali (test-item.enabled, job is_system/live); money/currency-uom: ZERO in produzione; type:date puro: ZERO; time-of-day: ZERO — solo uom kind:time durata ms (job duration_ms) | grep us-v3 *.meta.ts | forward-looking contract, fixture = superficie di esercizio |

> Lane spin-off di `arch-polyglot-python-microservices.md` — nasce dall'anomalia
> csv-datetime scoperta durante la lane xlsx-tz (chiusa lì, commit sdk 33f4568).
> Al completamento delle fasi si TORNA al piano padre: W1.3 composition layer
> python è il task ratificato sospeso. Cross-ref bidirezionale: il piano padre
> porta il ledger di questo spin-off.

## RATIFICHE Fase 2 (2026-12-17, decisioni utente verbatim dopo spiegazione completa dei fork)

- **F1-a**: boolean in html = `true`/`false` canonico lowercase — mai localizzato. html è documento tecnico anche per i booleani; xlsx porta la cella booleana tipizzata (Excel localizza da sé); csv già ratificato in Fase 1.
- **F2-a**: date-only in csv = `YYYY-MM-DD` — la forma data-di-calendario onesta, coerente con PG/wire. Una data civile non è un istante: mai zone-shift in NESSUN formato per costruzione semantica.
- **F3**: time-of-day DEFERITO — zero consumer, persistenza non evidenziata. Si progetta quando nasce il primo consumer reale. Vincolo utente: **commento nel codice** ai punti di derivazione che lo dichiara scope-exclusion consapevole.
- **F4**: percentage DENTRO — verifica empirica completata senza domande residue: canonical fraction (0.2 = 20%) documentata core entity-meta.ts:430-431, allineata a Excel % numFmt, Intl percent style e csv raw. uom.kind:percent → export percentage.

### Design facts derivati in TIC (semantica forzata, non fork)

- export type `date` PRE-ESISTENTE significa "datetime reso date-only nel wall della zona" (includeTime=false / numFmt date-only) — vocabulary overlap col date-only puro. Risoluzione: tipo additivo interno `dateonly` — never-converted per costruzione. Il tipo legacy resta invariato (consumo mai esercitato in golden prima di ora — la copertura toggle xlsx arriva con la fixture estesa).
- boolean in html era divergente latente PRE-ESISTENTE (python str(True)='True' vs JS 'true') — la derivazione la chiude per costruzione col tipo dedicato.
- precision: scale da pg_type numeric(p,s) vince; currency default 2 allineato a scale tipico; number default 2 come il consumo attuale.
- valid_at nei casi xlsx attuali è blank ovunque — il toggle-firing in xlsx/html diventa esercitato per la prima volta con la fixture estesa.

## RATIFICA F5 (2026-12-17) — standard precisione numerica, evidence-based

### Receipts (doc:line verificati in TIC prima della decisione)

- `primebrick-fe-v3/src/lib/currency/currency-helpers.ts:66` — `currencyDecimals(code)`: la piattaforma DERIVA GIÀ i decimali money dalle minor units ISO 4217 del currency code (JPY 0, EUR 2, KWD 3), fallback 2. Lo standard money esisteva — il facet è la valuta stessa.
- `primebrick-v3-core/src/entity-meta.ts:430-455` — uom taxonomy: percent display-transform documentato; currency sibling field mandatory.
- grep entity-list/entity-form FE: NESSUN NumberFormat — i numeri semplici non hanno mai avuto uno standard display in piattaforma; il default-2 dell'export era l'unico, pre-meta, inventato.
- Intl currency style: se min/max fractionDigits non sono passati, ICU usa automaticamente le minor units della valuta — il dato fiscale è dentro ICU/CLDR, mai da reimplementare.

### Direttiva utente verbatim + micro-ratifiche

> "non va bene il default è 5 cifre decimali minimo, se è money (dipende dal facet credo allora può essere 2), 2 è perdita di qualità del numero sempre. solo fiscalmente ha valore."

- **Q1 → (i)**: plain numbers FINO A 5 decimali, NO padding — la qualità si preserva, il rumore mai. int cade naturalmente a zero decimali. Cap effettivo max(5, pg_scale) — mai troncare qualità fisicamente immagazzinata.
- **Q2 → max**: money precision = max(minor units ISO 4217 per-row, pg_type scale) — mai sotto il fiscale, mai sotto lo scale industriale. Padding SOLO money (fiscale).
- percent: stessa regola plain numbers (la frazione è un numero).
- csv: invariato — raw-machine canonico sempre.
- Conseguenza: la derivazione precision per plain numbers SI SEMPLIFICA — sotto no-padding lo scale è irrilevante per il display tranne che come estensione del cap oltre 5.

## RATIFICA GROUP (2026-12-17) — grouping-always, evidence-based

### Evidence empirica (probe misurati, non opinioni)

- node v24.14.1 ICU full: it-IT `1000=1000,00` `10000=10.000,00` — grouping parte solo da 5 cifre (CLDR minimumGroupingDigits=2 per italiano); en-GB raggruppa sempre.
- **browser reale Chrome/Edge 158 (playwright, evaluated in-page)**: IDENTICO — `1234=1234,00` in it-IT. La divergenza node-vs-browser NON esiste: entrambi CLDR-strict.
- `useGrouping:"always"` esplicito in Intl: `1234` it-IT → `1.234` — il knob esiste ed è uniforme.
- babel 2.19.0 NON implementa minimumGroupingDigits (`2.500,00` dove node dà `2500,00`) — dimostrabilmente byte-divergente dal reference: eliminata come candidata.
- xlsx numFmt `#,##0` raggruppa SEMPRE in Excel per costruzione del formato — grouping-always era già la realtà xlsx: la ratifica uniforma html a xlsx, non inventa una deviazione.
- Contesto mercato: Excel/documenti fiscali italiani raggruppano sempre — l'aspettativa utente è grouping-always (lo stesso utente esperto si aspettava `1.000,00`).

### Ratifica utente verbatim: "ii" → grouping-always

`useGrouping:"always"` in TUTTA la formattazione numerica export (number/currency/percent, html). xlsx invariato (già always per formato). Conseguenza: la regola è uniforme per-costruzione — sempre raggruppa col separatore del locale — e il port python hand-rolled si semplifica (niente tabella minimumGroupingDigits). Lo standard nasce in export e vale come riferimento di piattaforma per il futuro number-display FE.

## VERIFICATION LEDGER — Fase 2 closure (2026-12-17)

| evidenza | esito |
|---|---|
| spec RED non-vacuo pre-implementazione | xlsx/html derivation FAIL sui fatti giusti, commit `c7cfc33` — csv PASS-by-design (serializer value-driven), ledgered come sentinella |
| spec GREEN in sessione | 13/13 export contract + suite completa **411 pass / 0 fail** |
| conformance TS oracle | 10/10 byte-exact |
| conformance python | **10/10 byte-exact al primo run del port** — formattatori byte-verificati in probe pre-scrittura |
| prova del 9 end-user | byte ispezionati nel golden: `1.234,5` grouping-always+no-padding · `999,99 €` fiscal · `2.500,00 USD` per-row · `<td>20%</td>` percent no-padding · `<td>true/false` canonici · `15/06/2026` dateonly mai shiftata · xlsx numFmt `"€"#,##0.00` / `0.#####%` / `#,##0.#####` |
| multi-tz xlsx | birthday face-value byte-identico sotto UTC/Rome/NewYork — never-shifted dimostrato |
| governance sdk-py | GREEN; unittest host-env: 3 errori preesistenti (`nats` assente) identici al pre-change, non miei |
| mypy | zero errori nuovi nelle superfici toccate; 21 baseline entries "no longer reproduces" — **drift preesistente del baseline in file mai toccati dalla lane** (openapi/nats_events ecc.), segnalato: la rigenerazione del ledger mypy è governance repo-wide, fuori scope lane |

### Scoperte architetturali chiuse in corsa (tutte evidence-backed)

1. **streaming xlsx non applicava MAI numFmt** — il path di produzione era scoperto; `mm-dd-yy` nel golden era il default exceljs. Chiuso: il consumo della derivazione ora è identico nei due path.
2. **babel eliminata per prova byte** — minimumGroupingDigits non implementato (`2.500,00` vs reference `2500,00` pre-GROUP). Port python: tabelle locale probe-derived conformance-enforced — la strada che il contratto già percorreva.
3. **node/browser parità grouping misurata in Chrome reale** — nessuna divergenza CLDR; la ratifica grouping-always è uniforme per costruzione e semplifica il port.
4. `useGrouping: true` ≡ `'always'` in ECMA-402 — verificato byte-identico; la forma booleana è typecheck-clean su TS lib corrente.

## Status: 🟢 FASE 1 CHIUSA — 🟢 FASE 2 CHIUSA (derivazione meta completa, entrambe le lingue byte-exact) — csv serializer canonico GREEN entrambe lingue, prova del 9 superata — prossimo: Fase 2 TOC — Plan date: 2026-12-17

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | **Fase 1 — csv serializer canonico**: codec per-tipo raw-machine (ISO-UTC/raw-numbers/bool/iana-verbatim/null-empty) + dialetto config esplicito (comma/quote/CRLF/BOM-on) + adozione csv-stringify (TS) e stdlib csv (PY) + rimozione applyTimezone dal path csv + golden csv datetime-bearing multi-TZ + conformance entrambe lingue | ✅ done | 2026-12-17 | sdk 21b220e / sdk-py 8667638 / fabric-spec b979952 — conformance 10/10 entrambe lingue, suite 408/408, prova del 9 byte-level superata |
| 2 | **Fase 2 — derivazione meta completa**: exportFieldMetadata allineato al wired-by-design — money→currency+currencyField, boolean→bool, precision da pg_type numeric(p,s), date-vs-datetime distinti, time | ⏳ not done | — | "se il meta lo sa, l'export non lo chiede mai" |
| 3 | **Fase 3 — override surface dev**: `formats.fields.<col>.pattern` per-colonna (F1 ratificato per-colonna ONLY), grammatica LDML subset controllato (~15 token, implementato in entrambe le lingue — mai date-fns/babel come motori), trasversale xlsx/csv/html (innesto comune) | ⏳ not done | — | il dev definisce il SUO exporter |

---

## Part A — Evidenze TIC (tutto verificato empiricamente, mai derivato)

### A.1 Il bug originale e la sua catena causale

Input `2026-06-15T10:00:00Z` attraverso il path csv REALE (streaming):
`applyTimezone` (post-fix corretto) produce il Date UTC-anchored → `convertToCsvRow`
chiama `.toString()` → bytes JS-locale: `Mon Jun 15 2026 12:00:00 GMT+0000
(Tempo coordinato universale)` — process-tz dipendente (12:00 UTC / **14:00**
Rome — doppio shift anche dopo il fix xlsx), OS-lingua dipendente (nome tz
localizzato!). Il caso golden `happy/csv-en-gb-quoting` non porta datetime:
la superficie non ha MAI misurato questo comportamento.

### A.2 Matrice audit librerie — installate e testate su input identico

TS (node_modules reali, $TEMP/csv-lib-audit):

| | csv-stringify 6.6.0 | fast-csv 5.0.5 | papaparse 5.5.3 |
|---|---|---|---|
| Date default | epoch millis (deterministico, criptico) | **JS garbage TZ-dipendente — la stessa nostra** | ISO-UTC deterministico |
| BOM | nativo `bom:true` | opzione | assente |
| line ending | `\n` (CRLF configurabile) | `\n` | `\r\n` RFC default |
| type-cast hook | **`cast:{date,boolean,...}` nativo — verificato custom funzionante** | transform row-level | nessuno |
| streaming | ✓ | ✓ | ✗ string-based memory-bound |
| bool default | `1`/`0` | `true` | `true` |

PY (venv reale): stdlib csv (CRLF default, datetime str() deterministico tz-aware,
bool `True` capitalize-mismatch, zero-dep) / pandas 3.1.2 (~50MB non-starter) /
tablib 3.10.0 (thin wrapper stdlib) / **polars 2.2.0** (datetime ISO-T+offset,
bool `true` lowercase matcha JS, include_bom/separator/line_terminator/datetime_format
nativi, 10.3MB — MA colonnare: attrito strutturale con streaming row-by-row,
e il serializer nostro normalizza comunque tutto a stringhe a monte del writer).

**csv-parse 6.1.0 verificato: PARSER — zero capacità di scrittura** (exports:
parse/Parser/CsvError). Valida l'org node-csv (stesso autore di csv-stringify).

**Injection: ZERO lib su sei proteggono** — `=HYPERLINK` passa raw ovunque.
**Nessuna combinazione cross-linguaggio è byte-identica out-of-the-box** —
la parità è configurazione esplicita verificata dal golden harness in ogni scenario.

### A.3 Fatti prodotto decisivi

- csv è superficie end-user: `ExportDialog.svelte` FE offre csv come formato download
- il csv export è già template-driven (stesso xlsx template di xlsx/html — scan
  condiviso); layout/colonne già voce del dev oggi
- ExportConfig oggi: zero knob csv-specifici — dialetto hardcoded
- numeri in csv: raw deterministici già oggi (`1234.5` identico in ogni locale/tz)

## Part B — Il design RATIFICATO (ogni fork chiuso dall'utente 2026-12-17)

**B.0 framing vincolante**: csv e xlsx sono ENTRAMBI data surface — il rendering
"Mon 16 June" non è human-vs-data, è la necessità specifica di QUELLA export.
**Il dev deve sempre poter definire il suo exporter** — una piattaforma con csv
opinionated non-overridabili non serve a nessuno dal day-1.

**B.1 Librerie**: TS `csv-stringify` (streaming, cast nativo = innesto serializer,
BOM nativo) — PY stdlib `csv` (zero-dep, fit streaming naturale). Sopra entrambe:
il serializer per-tipo nostro — UNA spec, due port byte-allineati.

**B.2 Serializzazione canonica default (raw-machine)** — il dev non dichiara nulla:

- datetime/date → **ISO-UTC** (`2026-06-15T10:00:00.000Z`) — la forma piattaforma
  uniforme (PG/wire/redis/FE-transport); **applyTimezone NON gira nel path csv**;
  il determinismo è per costruzione, non per sforzo
- campi IANA → verbatim (consumer ha istante+zona, converte da sé)
- numeri → raw canonico (`1234.5` — mai locale nel default)
- boolean → `true`/`false` lowercase
- null/undefined → cella vuota
- tutto il resto dipende dalla DEFINITION del dev, mai dal default

**B.3 Dialetto csv** — definito esplicitamente in config (mai hardcoded sepolto):
default comma + `"` quoting + **CRLF** (RFC 4180 §2.1) + **BOM UTF-8 sì**
(ratificato — senza BOM Excel-IT mostra mojibake sugli accenti).

**B.4 Injection: NESSUN mangling** — il contro-esempio decisivo: un base64 che
inizia per `==` verrebbe corrotto dal prefix `'`. In un data layer i bytes sono
il dato; il rischio formula-injection è responsabilità del consumer che apre in
Excel. RATIFICATO: mai mangling.

**B.5 Architettura tre layer**:

```
LAYER 1 META-derived (automatico): colonne/ordine/label/tipi/timezoneField/
                                   currency/precision/boolean/appendix
LAYER 2 DEV export config (verticale, tutto opzionale):
  formats.fields.<col>.pattern  — PER-COLONNA ONLY (F1 ratificato)
  csv: { delimiter, bom, line_ending }  — dialetto, default espliciti
  columns/templates — esistono oggi
LAYER 3 REQUEST culture (sempre): locale+timezone query param — riempie le
  parti localizzate (nomi mesi/giorni); pattern dev vince sulla derivazione
  locale, culture riempie ciò che il pattern lascia aperto
```

**B.6 Grammatica pattern**: Unicode LDML subset controllato (~15 token: yyyy yy
MM MMM MMMM dd HH mm ss + letterali) — implementato DA NOI in entrambe le lingue
sopra Intl/CLDR (mai date-fns/babel come motori: controllo byte = contratto
conformance). NOTA TOC Fase 3: verificare come export_helpers.py risolve OGGI
i nomi localizzati per html (conformance passa — la soluzione esiste).

**B.7 Culture**: sempre presente per-request — il design language-passed è già
in produzione (UN template + locale query param + traduzioni statiche via {?key});
mai template per-lingua, mai entrambi.

**B.8 Numeri/currency in override**: pattern numerico del dev (`#,##0.00` style)
solo quando dichiarato per-colonna; default raw-machine. Currency: money deriva
da meta (Fase 2), rendering override come le altre colonne.

## RATIFICHE Fase 3 — F6/F7 (2026-12-18, decisioni utente verbatim)

### Receipts TIC Fase 3 (doc:line + probe empirici, tutti verificati prima delle decisioni)

- B.6-note chiuso: python NON risolve nomi mese/giorno localizzati oggi — i formati attuali sono tutti numerici, il problema non si era mai posto. Le tabelle nascono probe-derived da Intl (reference TS): it-IT MMMM gennaio…dicembre / MMM gen…dic, en-GB January…December / Jan…**Sept** (trappola byte: settembre en-GB e 4 caratteri, non Sep).
- `primebrick-v3-sdk/src/http/entity-export.ts:43` — EntityExportConfig (templates/columns) e il punto di innesto di `formats` — layer-2 dev voice accanto a columns/templates.
- Probe Excel REALE via COM su macchina it-IT (prova del 9 ante litteram): il prefisso numFmt `[$-it-IT]dd mmmm yyyy` e onorato da Excel — mese testuale renderizzato nella cultura PINNED indipendentemente dalla macchina del lettore: `[$-en-US]mmmm dd, yyyy` produce `June 15, 2026` su Excel italiano; `[$-de-DE]` produce `15 Juni 2026`. Unpinned segue la macchina. exceljs passa il prefisso byte-exact nel styles.xml (verificato: `<numFmt formatCode="[$-it-IT]dd mmm yyyy"/>`). Excel normalizza on-read in LCID hex (`[$-410]`) e token-lingua macchina — cosmetico, i bytes scritti restano i nostri.

### F6 — verbatim utente

> "se iana non c'e chi ti da il diritto di cambiare il valore ogni volta che lo esporti? deve essere nel formatting dd/MM/yyyy e UTC ma se aggiungiamo chesso ':{iana specificato tipo Europe/Rome}|+xx:xx' allora faremo la conversione e poi estraiamo la data, nessuna scelta arbitraria e giusta tranne il default UTC! se invece abbiamo il campo ianaof() allora rimangono le stesse opzioni sopra e 'Source Iana' ovvero usare lo iana persistito, ma il default e sempre UTC"

Derivazione vincolante:
- **pattern nudo = componenti UTC, SEMPRE** — mai culture-ambientale, mai request-timezone: nessuna scelta arbitraria. La conversione esiste solo se il dev la dichiara NEL pattern.
- **grammatica zone-suffix**: `<ldml>:{<zone>}` dove `<zone>` = nome IANA (`{Europe/Rome}`) · offset fisso (`{+02:00}`/`{-05:00}`) · keyword `iana` = source-iana per-riga, valido SOLO se la colonna porta il timezoneField derivato da meta (uso senza sibling = errore di costruzione, mai silent).
- scope: la grammatica e dell'OVERRIDE — il default xlsx/html meta-derivato di Fase 2 (toggle iana automatico da meta) resta ratificato e invariato; il pattern dev vince su tutto quando dichiarato. (Lettura esplicita presentata all'utente — veto possibile prima dell'implementazione.)

### F7 — verbatim utente + soluzione empiricamente provata

> "non possiamo usare il tipo DATE PERSONALIZZATO e dare noi un pattern che rientri nella lingua di excel?"

SI — misurato su Excel reale (probe sopra): **conversione LDML→numFmt con culture-pinning `[$-<locale>]`**. Cella tipizzata preservata (sort/filtri/ri-formatting vivi), cultura esatta per ogni lettore, il dev controlla la struttura. Il fork typedness-vs-exactness e dissolto: entrambe le proprieta insieme.
- Conversione meccanica LDML→numFmt con disambiguazione posizionale mm-mese/mm-minuto; token non convertibili = errore di costruzione esplicito, mai silent degradation.
- csv/html: il pattern LDML e renderizzato da noi byte-exact nella cultura della request (tabelle Intl probe-derived in entrambe le lingue).

## DESIGN Fase 3a (2026-12-18) — slicing ratificato per esecuzione + semantica completa TIC-verified

### Slicing esecutivo (trasparenza, non cambio design)

- **Fase 3a** — datetime LDML patterns + zone grammar, trasversale csv/xlsx/html, entrambe le lingue. QUESTA slice.
- **Fase 3b** — numeric patterns (B.8) — slice successiva, stesso innesto, interpreter separato.
Motivazione: il driving use case e sempre stato datetime ("Mon 16 June"); numeric e un interpreter indipendente che merita la sua RED dedicata.

### Evidence empirica aggiuntiva (probe Excel reale COM, macchina it-IT)

- `hh:mm:ss` numFmt renderizza `14:30:45` — **hh senza AM/PM e 24h**: LDML `HH` → excel `hh` diretto, corretto.
- Disambiguazione mm posizionale confermata: `mm/yyyy` → `06/2026` (mese); mm adiacente a hh = minuto.
- Letterali quotati `"` nel numFmt funzionano (`hh" ore "mm` → `14 ore 30`).
- LDML case-sensitive: `MM` mese, `mm` minuto — il converter mappa per-token e la posizione risultante e corretta per costruzione nei pattern realistici.

### Token subset implementato (esatto, chiuso — altro = errore di costruzione)

`yyyy yy` anno · `MMMM MMM MM` mese (testuale lungo/corto, numerico padded) · `dd` giorno · `HH` ora 24h padded · `mm` minuto padded · `ss` secondo padded · letterali: punteggiatura/spazi passano verbatim, lettere non-token = ERRORE costruzione (anti-typo, mai silent). Letterali quotati LDML `'` supportati.

### Semantica per tipo colonna

- `datetime`: tutti i token validi. Sorgente istante UTC; conversione zona SOLO da zone-suffix (F6).
- `dateonly`: token anno/mese/giorno validi sulla data civile; token orari = errore costruzione (la data civile non ha ore — fail-closed).
- altri tipi: pattern = errore costruzione in Fase 3a (numeric arriva in 3b).

### Zone resolution (F6 ratificato)

`<ldml>` nudo → UTC · `:{Europe/Rome}` IANA → conversione dichiarata · `:{+02:00}` offset fisso · `:{iana}` → per-row dal timezoneField meta-derivato, errore costruzione se la colonna non lo porta. Iana invalido nei dati = errore loud (come il toggle esistente — stessa semantica).

### Cultura per formato

- csv/html: rendering byte-exact nella locale della request (tabelle Intl probe-derived; python hand-rolled come Fase 2).
- xlsx: conversione LDML→numFmt + culture-pinning `[$-<locale>]` prefix — F7 ratificato e probe-proven su Excel reale. Cella tipizzata sempre.

### Injection (plumbing verificato file:line)

- `EntityExportConfig.formats.fields.<col>.pattern` (entity-export.ts:43) → overlay su `ExportFieldMetadata.pattern` dopo la derivazione in streamEntityExport → consumption layers csv/xlsx/html: `if field.pattern` vince su tutto il derivato, altrimenti default invariato.
- Validazione patterns upfront in streamEntityExport — errore prima del primo byte, mai mid-stream.
- ExportFieldMetadata.pattern: la forma contract che entrambe le lingue implementano.

### Fixture/case design — ADDITIVO, zero coverage loss

I casi portano rows+export config per-scenario (architettura esistente verificata). Nuovi casi pattern senza toccare la famiglia canonica/toggle esistente. Righe per-case con tz variabili per la prova per-row.

## Part C — Fasi (turni separati, ciascuna wrapper-completa)

Ogni fase: doc receipts → spec RED end-user → implementazione → spec GREEN
in-sessione → prova del 9 sui byte reali → ledger+commit+push. Commits chirurgici
(alberi sporchi da lane parallele — lezione ledgerata nel piano padre).

**Fase 1 — csv serializer canonico** (il bug originale muore):
spec RED = golden `happy/csv-...-datetime` multi-TZ pinned: datetime ISO-UTC
identico nelle tre zone + BOM + CRLF + bool/number/null canonici. TS+PY.
Prova del 9: bytes csv reali decodificati indipendentemente (hexdump/decoder
indipendente — mai il meccanismo), cross-TZ identici.

**Fase 2 — derivazione meta completa**: exportFieldMetadata esteso; spec RED =
entity con colonna money+boolean+numeric(p,s): export csv/xlsx portano currency/
bool/precision senza alcuna dichiarazione dev.

**Fase 3 — override surface**: formats.fields pattern LDML subset; spec RED =
export con pattern per-colonna `dd/MM/yyyy HH:mm` produce il formato dev in
csv/xlsx/html; default non overridden resta canonico.

**Poi si TORNA al piano padre** — W1.3 composition layer python.

## LEDGER Fase 3a — CHIUSA ✅ (2026-12-17, wrapper completo eseguito in-sessione)

### Verifica — numeri misurati, mai assunti

| superficie | esito in-sessione |
|---|---|
| spec RED pre-implementazione | commit `4af59e7` — 5 asserzioni pattern rosse sui fatti giusti, non-vacuo |
| spec entity-export GREEN | 18/18 test pass — incluse le 5 asserzioni pattern end-user |
| conformance TS oracle | **PASS 20/20 byte-exact** (harness/run.ts governed) |
| conformance python | **PASS 20/20 byte-exact al primo run del port** (container governed) |
| suite fabric-spec completa | **416 pass / 0 fail** |
| governance sdk-py | GREEN — host unittest: 3 errori preesistenti `nats` host-env (drift ledgered, mai introdotto qui) |

### Prova del 9 — Excel REALE via COM (macchina it-IT), i byte che l'utente vede

```
created_at  '2026-06-15 14:30'   ← pattern nudo = UTC sempre (F6): zero conversione arbitraria
valid_at    '15/06/2026 16:30'   ← :{iana} per-riga Rome — conversione SOLO dove dichiarata
birthday    '15 set 2026'        ← [$-410] pinning — mese testuale italiano, cella DATE tipizzata
```

Excel normalizza `[$-it-IT]` → `[$-410]` (LCID hex) e italianizza i token numFmt
in UI (`aaaa-mm-gg`) — la cultura pinnata sopravvive byte-exact nel file e il
mese testuale renderizza nella lingua pinnata per OGNI lettore.

### Anomalie emerse e chiuse in corsa — evidenza onesta

1. **commit-gap Fase 2 riparato**: il lavoro F5/GROUP (displayDecimalCap,
   currencyDecimalWidth, grouping-always) era verificato green ma mai entrato
   in git nella chiusura della sessione precedente — scoperto in questa
   sessione, STOP→report eseguito, riparato con commit trasparente unificato
   `f0485e1` (il messaggio dichiara il residuo). Nessun lavoro perso: il
   working tree lo portava intatto e la conformance 20/20 lo ri-prova.
2. **fixture rows incomplete**: le righe pattern non portavano price_currency —
   la derivazione valuta lanciava mid-export. Riparate come righe realistiche
   complete (mai frammenti minimali).
3. **flaky ambientale estraneo**: write-path/boot-orchestration ts=False per
   deriva porta effimera durante il rebuild matrix — superfici a zero codice
   condiviso con la lane. Rimisurate green in-sessione (write-path TS 10/10,
   boot TS 5/5, entrambe py verdi). Evidenza onesta: la porta effimera è un
   rischio-flakiness noto di quelle superfici, non di questa lane.

### Commit pushati

- sdk TS `f0485e1` (feature/export-tz-determinism) — engine Fase-3a + residuo Fase-2 trasparente
- sdk-py `a621dd0` (feature/entity-composition-w1) — port python byte-exact
- fabric-spec `764d548` + `53fd578` — golden GREEN, matrix/manifest/registry, plumbing testee

### Stato lane

**Fase 3a CHIUSA.** Restano: Fase 3b (numeric patterns override — stesso
innesto, interpreter separato) → poi rientro al piano padre W1.3a/b.

## TASK SPEC-CHAPTER (2026-12-17) — capitolo prosa language-neutral per entity-export-engine

Contesto: domanda utente "tutto questo è derivabile dalle spec per C# e gli altri?" — risposta
verificata: sì per architettura, con il gap che `spec_chapter: null` nel manifest — la grammatica
completa vive solo nel reference TS e nel piano. Questo task chiude il gap: la specifica in prosa
RFC2119 che rende C# implementabile senza leggere TypeScript.

### Receipts TIC (doc:line — tutti verificati prima di agire)

- `spec/ext-json.md:1-10` — il modello maturo: version header (`Specification version: 0.2.0`),
  status, dichiarazione RFC2119; sezioni numerate Scope/Terminology/contracts/Error/Conformance/Non-Goals
- `spec/ext-json.md` passim — **Evidence citations**: ogni claim normativo cita `Evidence: <case-id>` —
  l'anti-drift è il meccanismo che lega prosa e golden
- `specs/golden-format.spec.ts:80-82` — enforcement manifest: `spec_chapter` non-null → il file deve esistere
- `specs/golden-format.spec.ts:94-100` — coherence test ext-json (hardcoded): manifest spec_version == versione nel capitolo
- `specs/golden-format.spec.ts:140-151` — anti-drift citations: ogni id backticked citato in golden-format.md deve esistere nei golden (prefissi ser/des/neg/derive/seal — hardcoded per quelle superfici)
- `spec/manifest.json` surfaces[25] — entity-export-engine: `spec_chapter: null, spec_version: null` — il gap da chiudere

### Census coverage-gap (misurato sul golden corrente, 20 casi)

Pattern esercitati: `dd MMM yyyy`, `dd/mm/yyyy`, `yyyy-MM-dd HH:mm`, `dd/MM/yyyy HH:mm:{+02:00}`, `:{iana}`.
Implementato in ENTRAMBE le lingue ma NON golden-misurato (census onesto):
quoted literals `'...'` + escape `''` · year2 `yy` · offset negativo · MMMM long-month ·
denial invalid-IANA · denial pattern-on-wrong-type · denial no-tokens · denial zone-on-dateonly ·
unparseable passthrough.

### Design decisioni (da evidenza, mai arbitrarie)

- scope capitolo: tutta la superficie ESISTENTE (csv canonico F1 + derivazione F2 + override F3a).
  Numeric patterns (3b) saranno un version bump del capitolo, non questo task.
- struttura: mirror ext-json.md — Scope/Terminology/surface doctrines/csv contract/derivation/pattern+zone grammar/error contract/conformance/non-goals
- coverage extension: ~7 nuovi casi golden (3 happy token-forms + 4 denial) — ogni claim del capitolo
  diventa enforcement-backed; python deve passare byte-exact (eventuali divergenze emergono e si riparano — è il punto)
- versione capitolo 0.1.0; anti-drift export-specifico nel contract spec (i prefissi happy/denial sono il namespace export)
- coherence test export-specifico nel contract spec — additivo, mai modifica del test ext-json hardcoded

## LEDGER SPEC-CHAPTER — CHIUSO ✅ (2026-12-18, wrapper completo in-sessione)

Il gap `spec_chapter: null` è chiuso: entity-export-engine ha ora il capitolo di prosa
language-neutral che rende C# implementabile senza leggere il reference TypeScript.

### RED committato come evidenza — `89c74dc`

5 test end-user (implementer-persona) falliti sui fatti giusti prima dell'implementazione:
chapter exists/versioned/RFC2119 · manifest wiring + version coherence · mandatory sections ·
anti-drift citations · grammar coverage. Verificato non-vacuo, zero collateral.

### Cosa è stato costruito

- `spec/entity-export.md` — 260 righe, versione 0.1.0, RFC2119. 11 sezioni: Scope, Terminology,
  Surface Doctrines, Canonical csv, Meta-Derived Typing, Culture Tables, Pattern Override
  (token grammar/type applicability/rendering per format), Zone Grammar, Error Contract,
  Conformance Vectors, Non-Goals. Ogni claim normativo cita `Evidence: <case-id>` golden.
- manifest wiring: `spec_chapter` + `spec_version: 0.1.0` + count 20→27 — coherence enforced.
- golden coverage estesa 20→27 casi: quoted literals + escape `''`, year2 `yy`, MMMM long-month,
  offset fisso negativo, 4 denial nuovi (invalid-IANA, pattern-on-string, no-tokens, zone-on-dateonly).

### 🐛 Bug trovato DAL TRIBUNALE — il punto di tutto il disegno

L'estensione del corpus ha condannato entrambe le implementazioni identicamente:
`'o''clock'` renderizzava `oclock` — l'escape `''` veniva consumato come terminatore di quote
invece di emettere l'apostrofo letterale (semantica ICU: dentro E fuori le quote). Bug fedelmente
specchiato dal port python — la prova che il mirror era accurato E la prova che solo il golden
esteso poteva scoprirlo. Parser riscritti con scansione incrementale in entrambe le lingue;
fix committati separatamente e onestamente: sdk TS `fca5dbc`, sdk-py `1ff71c6`.

### Prova del 9 implementer-persona — audit sistematico claim-per-claim

Tre imprecisioni reali trovate e corrette nella prosa prima del commit:
1. la struttura delle sezioni era malformata (7.3 fisicamente dentro la sezione 8 dopo la promozione
   di Zone Grammar a top-level) — riordinata
2. la parola "positional" nel mapping numFmt suggeriva logica di conversione che il reference NON ha:
   verità più semplice — LDML `MM` e `mm` mappano entrambi a Excel `mm` ed Excel stesso disambigua
   mese-vs-minuto per posizione al rendering (misurato via COM la sessione precedente)
3. il set di punteggiatura verbatim dei letterali non era specificato ma i byte numFmt sono contratto —
   ora la classe esatta `/ . : -` + whitespace è in prosa
Verificato anche content-wise (non solo existence): il caso token-forms porta input `formats` e byte
output nello stesso vettore — l'implementer vede dichiarazione e risultato insieme.

### Numeri finali — tutto misurato in-sessione

| superficie | esito |
|---|---|
| conformance TS | 27/27 byte-exact |
| conformance python (docker) | 27/27 byte-exact |
| suite fabric-spec completa | **421 pass / 0 fail** |
| governance sdk-py | GREEN |

### Commit pushati

- fabric-spec `824eb21` — capitolo + spec test + golden 27 + extractor + manifest + matrix/registry
- sdk TS `fca5dbc` — apostrophe fix (solo quel file, mai swept i file delle lane parallele)
- sdk-py `1ff71c6` — apostrophe fix mirror

### Nota onesta preesistente (non di questa lane)

`entity-list-composition [py]` e `entity-meta-merge [py]` sono measured-red nella matrix committata
in HEAD — atteso e onesto: è esattamente il lavoro W1.3a/b in coda (composition layer python).

**SPEC-CHAPTER CHIUSO.** Restano: Fase 3b (numeric patterns override — ora con capitolo da
version-bumpare 0.1.0→0.2.0 come da enforcement) e W1.3a/b composition layer python.

## TIC Fase 3b — numeric patterns override (2026-12-18, receipts prima di agire)

### Receipts design ratificato (doc:line)

- `ai-plans/feature-export-formatting-engine.md` B.8: "pattern numerico del dev (`#,##0.00` style)
  solo quando dichiarato per-colonna; default raw-machine. Currency: money deriva da meta (Fase 2),
  rendering override come le altre colonne."
- slicing Fase 3: "Fase 3b — numeric patterns (B.8) — stesso innesto, interpreter separato"
- `spec/entity-export.md` §7: "The pattern is the dev's voice and MUST win over every meta-derived
  rendering, in every format, transversally" — principio trasversale gia ratificato per datetime
- `spec/entity-export.md` §11.1 non-goal: "Numeric pattern overrides ... are out of scope in version
  0.1.0 — they arrive with a later version bump" — Fase 3b include il bump 0.1.0 → 0.2.0 enforcement-backed
- `primebrick-v3-sdk/src/export/helpers.ts:221-247` — formatHtmlNumber F5: Intl maxFractionDigits=cap,
  grouping-always ratificato. `:249-271` formatHtmlCurrency fiscal-padded per-row. `:71-77`
  getExcelNumberPattern `#,##0.###` optional digits. `:85-108` getExcelCurrencyPattern literal-quoted
  placement da Intl formatToParts. `:110-115` getExcelPercentagePattern `0.##%`

### Probe empirici Excel reale COM (file byte-exact exceljs + apertura — metodo prova del 9)

Macchina it-IT, formati canonici en-US nel file:
- `#,##0.00` val 1234.5 → renderizza `1.234,50` — **i separatori seguono la macchina del LETTORE,
  sempre**. Il file numFmt e culture-neutral per costruzione.
- **`[$-en-US]#,##0.00` su macchina it-IT → `1.234,50`** — il pinning cultura NON influenza i
  separatori numerici (influenza solo token testuali — mesi, F3a). Per numeri xlsx: conversione
  meccanica pattern→numFmt, zero lavoro cultura, la data surface resta viva gratis.
- artefatto Excel nativo: `#,##0.##` su intero → `1.234,` separatore trailing. Il nostro rendering
  csv/html sara pulito — divergenza da dichiarare onestamente nel capitolo.
- sezioni negative `#,##0.00;(#,##0.00)` → `(1.234,50)` nativamente supportate.
- TRAPPOLA probing: assegnare NumberFormat via COM traduce il formato nella locale macchina
  (`.`→raggruppamento, corrompe il probe). Solo file byte-exact + apertura e prova vera. Ledgered.

### Architettura implementazione (da evidenza, stessa innesto F3a)

- grammatica: ICU/LDML decimal pattern subset chiuso — `0` digit-sempre, `#` digit-opzionale,
  `.` decimale, `,` grouping, `%` percento (x100 ICU), `;` subpattern negativo opzionale,
  letterali quotati `'...'` come datetime. Altro = errore costruzione (typo-guard).
- rendering csv/html: parser nostro → (minFrac, maxFrac, grouping, percento, prefix/suffix,
  neg-section) → cultura via tabelle probe-derived Intl (TS) / hand-rolled (python) — stessa
  dottrina F2/F3a: mai library-byte-dependent oltre i dati cultura.
- xlsx: conversione pattern→numFmt quasi-meccanica (stessi simboli); letterali double-quoted;
  celle tipizzate sempre; separatori gratis per costruzione.
- validazione upfront prima del primo byte — stesso ingresso streamEntityExport F3a.

## RATIFICA F8 — cultura nei numeric patterns (2026-12-18, verbatim utente + correzione errore)

### Verbatim utente

> "attenzione che avevamo proposto qualcosa di simile per le date tipo yyyy/MM/dd:{iana}, con la
> stessa logica il default è sempre EN nei numeri e senza separatori di migliala, pure data, :raw,
> altrimenti la culture può essere determinata dal dev :{#.##} #.##0.00 :{en:2}, cose di questo tipo,
> come detto noi forniamo default culture invariant neutro adatto alla superficie DATA - ETL, ma il
> dev può fare quello che vuole, ok?"
> e alla proposta (U/N/H): "E no cazzo, abbiamo deciso che datetime default è ISO UTC"

### Errore commesso e correzione (ledgered onestamente)

Ho proposto di estendere la logica invariant anche al datetime (opzione U) — riaprendo semantica 3a
ratificata. ERRORE: il datetime e CHIUSO — default canonico ISO-UTC (F1), pattern nudo = componenti
UTC sempre, conversione solo da zone-suffix dichiarata (F6), nomi mese nella cultura della request
(3a). Zero byte toccati, zero riapertura. La grammatica cultura e dei NUMERIC PATTERNS, punto.

### Design ratificato per derivazione vincolante

1. **Default (nessun pattern)**: canonico invariato — numeri EN dot-decimal senza separatori
   migliaia (`1234.5`), la forma neutra adatta alla superficie DATA-ETL. Gia vero oggi, non si tocca.
2. **Pattern numerico nudo in csv** = rendering **culture-invariant** (`.` decimal, `,` grouping
   dove il pattern lo dichiara): il "UTC dei numeri" — deterministico, mai ambientale. Il caso
   banca e risolto gratis: `#0.00` → `1234.50` sempre, in qualsiasi cultura della request.
3. **Pattern numerico nudo in html** = cultura della request — html e il documento umano, la
   superficie stessa e cultura (coerente con la derivazione meta Fase-2, stessa superficie).
4. **Suffisso cultura** (grammatica numerica, chiusa): `:{raw}` forza invariant in OGNI superficie
   (il pin ETL esplicito — significativo in html) · `:{<bcp47>}` forza la cultura dichiarata in
   OGNI superficie (il caso commercialista: `#,##0.00:{it-IT}` → `1.234,50` anche nel csv).
   Nessuna ambiguita zona/cultura nei numeri: i numeri non hanno zone — il suffisso e solo cultura.
5. **Precisione nel body, contesto nel suffisso** — mai fusioni tipo `:{en:2}`: il body `0.00`
   possiede la precisione, il suffisso possiede la cultura. Separazione dei compiti.
6. **xlsx numerico**: cultura irrilevante per costruzione — probe Excel reale: separatori seguono
   SEMPRE la macchina del lettore, il pinning non li influenza. Conversione pattern→numFmt meccanica.
7. **Datetime: UNTOUCHED** — nessuna interazione. Suffissi cultura su pattern datetime restano
   errore di costruzione (la grammatica zone 3a li rigetta come IANA invalidi — automatico).

### Grammatica numerica (subset chiuso ICU decimal — altro = errore costruzione)

`0` digit-sempre · `#` digit-opzionale · `.` punto decimale · `,` grouping · `%` percento (x100 ICU,
universale) · `;` subpattern negativo opzionale · `'{letterale}'` quoting LDML · `¤`/`¤¤` currency
simbolo/ISO risolto PER-ROW dai dati della riga (valido SOLO su colonne currency-meta — altrove
errore costruzione; il dev possiede il PLACEMENT, la cultura riempie simbolo e separatori).
ESCLUSI come errori costruzione: `E` scientifica, `@` significant digits, `*` padding, lettere qualsiasi.

### Rendering engine (dottrina F2/F3a invariata)

Parser nostro → struttura (minFrac/maxFrac/grouping/percento/prefix/suffix/negative-section/currency)
→ riempimento cultura via tabelle probe-derived (TS Intl / python hand-rolled). xlsx: conversione
meccanica + celle tipizzate. Artefatto Excel nativo noto (`#,##0.##` su intero = separatore trailing
in Excel) — il NOSTRO rendering csv/html e pulito, mai trailing separator nudo; il capitolo lo dichiara.

## Fase 3b CHIUSA — numeric patterns override (2026-12-18)

### Esito — tutto misurato in-sessione

| superficie | esito |
|---|---|
| conformance TS oracle | **35/35 byte-exact** |
| conformance python (docker) | **35/35 byte-exact** |
| spec end-user Fase 3b | 5/5 PASS (csv invariant, declared culture, html raw-pin, xlsx numfmt, misuse) |
| suite fabric-spec completa | **426 pass / 0 fail** |
| governance sdk-py | GREEN |

### Cosa è stato costruito

- `src/export/numeric-pattern.ts` (sdk TS) + mirror byte-exact `export_numeric.py` (sdk-py):
  parser del subset chiuso ICU decimal, rendering decimal-domain con rounding half-up
  (MAI binary FP — 0.075×100 = 7.5 esatto solo in digit-domain), conversione numFmt
  meccanica (regione digit verbatim — stessi simboli in Excel), risoluzione cultura F8.
- Family classification disjoint: digit tokens `0`/`#` → numeric, tutto il resto → datetime
  (la superficie errori 3a resta byte-exact).
- Capitolo `spec/entity-export.md` bumpato **0.1.0 → 0.2.0**: §7.3 numeric token grammar,
  §7.4 culture grammar, §7.5 rendering numerico per format, evidence anti-drift verdi.
- Manifest coherence: spec_version 0.2.0, cases 35.

### Prova del 9 — Excel reale via COM

```
B2 '999,99 EUR'   B3 '2.500,00 USD'   ← risoluzione currency PER-RIGA, stessa colonna
A2 '1.234,50'                         ← macchina it-IT: separatori del lettore (file culture-neutral)
C2 '20%'  C3 '8%'                     ← percent nativo — 0.075 → 8% half-up anche in Excel
```

### Bug trovati dal self-audit prima della misura (mai arrivati al golden)

1. carry fantasma con maxFrac=0 — 7.5 renderizzava 7 invece di 8: il carry di
   arrotondamento veniva assorbito da un digit-kept inesistente. Riparato prima
   della prima estrazione.
2. over-padding frazioni opzionali — `#,##0.##` su 1234.5 renderizzava `1,234.50`
   invece di `1,234.5`: `#` è digit-if-significant, mai zero-padding.
3. numFmt ricostruito invece che verbatim — `#0%` invece di `0%`: la conversione
   meccanica corretta passa la regione digit byte-exact (i token hanno identico
   significato in Excel) e trasforma solo gli affissi.
4. python RFC7807 title leak — `ValueError` invece di `Error` nell'envelope: la
   classe eccezione python perde nel titolo; la piattaforma ha la canonica
   `rpc_router.Error` esattamente per questo (stessa dottrina export_ldml).
5. secondo sito di validazione — entity-export.ts validava i pattern in DUE loop;
   il dispatch famiglia era stato applicato solo al primo. Trovato dalla misura
   harness, non dall'unit test: la verticale end-to-end è la verifica che conta.

### Anomalia cross-lane — SSE accept guard (ledgered, riparata a diff-zero)

Il commit estero `210f4d4` (lane SSE, branch condiviso sdk) ha introdotto l'accept-guard:
route `streaming:'sse'` rifiutano client senza `Accept: text/event-stream` (406). La misura
di compliance ha condannato tutti i 7 casi route-sse-stream TS. Causa radice nel fixture:
il probe non inviava Accept — ma la superficie misurata è "il wire format consumato da
EventSource" e EventSource invia SEMPRE quell'header (HTML spec): il probe non era un
consumer fedele. Riparazione di fedeltà meccanica nel fixture (harness, non lane files):
**7/7 PASS a golden-byte-zero-diff** — il golden non si è mosso, prova che la riparazione
è fedeltà e non evoluzione di contratto. La lane SSE deciderà se misurare anche il denial
406 come caso aggiuntivo — decisione loro, non assorbita qui.

### Hook gitflow riparato (lane hygiene, verificato empiricamente)

`primebrick-v3-sdk/tools/githooks/pre-commit`: enumerava `refs/heads/` verbatim — namespace
condiviso tra worktree, quindi una lane parallela legittima in worktree separato contava come
branch extra e bloccava TUTTI i commit simmetricamente. Riparazione worktree-aware (i branch
checked-out altrove sono esclusi — un worktree È un workspace). Verificata in entrambe le
direzioni: lane parallela legittima passa, branch junk nello stesso albero blocca ancora.
Commit sdk `094a48c`.
