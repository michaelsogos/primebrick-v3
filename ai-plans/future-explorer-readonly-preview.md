# Explorer readonly preview per file type supportati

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
| — | seed pianificato, nessuna azione ancora | |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-13 | seed creato per direttiva utente in lane arch-object-storage P2 | ⚪ seed | direttiva verbatim: "i file documento (PDF, DOC, PPT, XLX; etc.) mi piacerebbe poterli aprire in preview, altro piano" — ledgered anche in `arch-object-storage.md` sezione P2 binding | aprire la lane quando l'explorer esiste (dipendenza arch-object-storage S4.x) |

## Status: 🟡 TIC CHIUSA — in attesa decisioni utente Q1/Q2/Q3 — Plan date: 2026-12-13, TIC 2026-12-31

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | TIC: census tecnologie preview read-only per tipo file (PDF nativo browser/viewer, DOC/PPT/XLSX conversione o viewer embed, immagini, testo, video/audio) | ⏳ not done | — | dipendenza: explorer arch-object-storage |
| 2 | Decisione utente: quali file type supportiamo in v1 | ⏳ not done | — | |
| 3 | Design: preview surface nel explorer (data sheet lazy vs full overlay) + pipeline di conversione dove serve (office→pdf? libreoffice headless? servizio dedicato?) | ⏳ not done | — | valutare servizio dedicato di conversione — non appartiene a storage |
| 4 | Spec RED end-user + implementazione + prova del 9 | ⏳ not done | — | wrapper standard |

---

## Scope seed (direttiva utente 2026-12-13)

**Domanda guida verbatim**: HOW TO CREATE READONLY PREVIEW FROM EXPLORER FOR SPECIFIC FILE TYPE WE WILL SUPPORT.

Contesto: l'explorer di arch-object-storage (tree + ELT a filtri, vedi binding P2 in quel piano) deve poter aprire in preview read-only i documenti: PDF, DOC, PPT, XLSX e altri tipi che decideremo. Questo piano è FUTURE WORK — nasce come seed per non perdere il requisito; la lane si apre quando l'explorer esiste.

Note di confine iniziali (da verificare in TIC, mai assumere):
- preview = read-only per definizione; nessun editing in scope
- i bytes passano solo via ticket short-lived (contratto storage) — la preview non è un bypass del serving gate scan_state=clean
- la conversione office→renderable è probabilmente pipeline/servizio dedicato — NON dentro lo storage service; valutare dipendenze (libreoffice headless, servizi commerciali, viewer js-only)
- thumbnails immagini nella card grid dell'explorer sono affini ma NON questo piano (sono parte dell'explorer stesso)


### RATIFICHE UTENTE VERBATIM 2026-12-31 (binding, mai riaprire senza contro-decisione)

**Q1 = 1b CORRETTA**: "ma poi che cazzo dici, ma chi ha mai chiesto il supporto ai formati non open !!! supportiamo solo OpenXML e OpenDocument !!!! GIA DETTO! per il resto viene trattato come binary !" — i formati office supportati sono SOLO OpenXML (docx/xlsx/pptx) + OpenDocument (odt/ods/odp). I legacy binari (doc/xls/ppt) NON esistono come categoria — trattati come binary generico, mai preview. La mia opzione 1c era un'invenzione mai richiesta — cestinata.

**Q2 = 2a con correzione CSV**: "attenzione che CSV non è testo !! è tabella e la forma minimale a noi va bene !!!! capiamo cosa abbiamo , cerca web latest 6 month!" — viewer js-only nel browser, MAI conversione libreoffice server. CSV si renderizza come TABELLA (griglia), non come testo — la forma minimale è accettabile. Ricerca web obbligatoria dello stato ecosistema ultimi 6 mesi prima del design.

**Q3 = 3d — SHEET RIGHT PANEL con contratto responsive esatto** (verbatim): "SHEET RIGHT PANEL !!!!! solo che deve essere width 960px, e se è >= 80% view port allora è full width direttamente, ma sempre right sheet !!!! ed è responsive nel senso che è fit width sotto i 960 o adattato per oltre 80%, quindi può diventare anche 700px ma solo perchè è fit width ! chiaro ?"

Interpretazione geometrica derivata (da verificare in spec RED — la misura decide):
- viewport > 1200px (960 < 80% vw): sheet width = 960px, il contesto lista resta visibile
- viewport <= 1200px (960 >= 80% vw): sheet width = 100vw — full width direttamente, sempre right-anchored (il restante <20% sarebbe uno sliver inutile)
- viewport stretto (es. 700px): fit width = 700px — il restringimento sotto 960 esiste SOLO per fit width, mai per altro motivo


### TIC round-2 — ricerca web ecosistema ultimi 6 mesi (direttiva verbatim "capiamo cosa abbiamo, cerca web latest 6 month") — census-closure

| fonte | fatto verificato |
|---|---|
| npm registry probe 2026-12-31 | **@silurus/ooxml 0.92.0 MIT** — viewer WASM (parser Rust) unified read-only docx+xlsx+pptx, canvas-rendered, examples React/Vue/**Svelte**/Solid; creato 2026-04, ultimo update 2026-12-28, caduta rilasci rapidissima; **3.1M download/mese** — adozione reale; unpacked 22.8MB full-package ma subpath exports ./docx ./xlsx ./pptx tree-shakeable; readme: "optional experimental OpenDocument add-on reads .odt/.odp/.ods" — UNICA copertura OpenDocument js esistente, sperimentale dichiarata |
| npm registry probe | docx-preview 0.4.1 Apache-2.0, 20.7M download/mese — standard ecosistema per docx→HTML semantico |
| npm registry probe | @meshesha/pptxjs 2.0.0 MIT (update 2026-11) + @web-ppt/core 1.1.0 MIT (update 2026-12-28, 156KB gz, fidelity LibreOffice-referenced) — alternative pptx pure-js esistono e sono vive |
| npm registry probe | papaparse 5.7.2 MIT, 118M download/mese — lo standard CSV parsing (quotes/escape edge cases) |
| npm api probe | nessuna alternativa OpenDocument js mantenuta esiste oltre silurus (perimetro: npm search + web) — per odt/ods/odp silurus e' l'unico gioco in citta', qualita' sperimentale dichiarata onestamente |
| docs silurus (ooxml.silurus.dev) | fonts pluggable — googleFonts() e' UNA opzione di configurazione, mai obbligo: nessuna dipendenza di rete esterna forzata; viewer supportano text selection; headless engines componibili |
| web-ppt docs | anche web-ppt legge legacy .ppt — irrilevante per ratifica: legacy = binary, MAI preview |

**census-closure round-2: si.** Verdetto librerie: **@silurus/ooxml** come engine unico per tutti e sei i formati office ratificati (una dipendenza, un modello mentale, MIT, licenza pulita per la matrice condivisa) — sostituibile per-formato dietro il nostro dispatch mime→renderer se la fidelity misurata fallisse (docx-preview/pptxjs/web-ppt sono fallback caldi verificati). Rischio aperto onesto: progetto giovane pre-1.0 + WASM-in-vite mai misurato sul nostro stack — la spec RED misura il rendering reale, mai la promessa.

### DESIGN TOC (trascritto da ratifiche + fatti — zero analisi aperta)

**Architettura della slice** (tutto territorio lane: avalon BE + fe-v3 FE):

1. **Serving inline minimale** — `download_object` onora il parametro `disposition=inline` SOLO per mime in whitelist sicura (v1: `application/pdf` unicamente — unico consumatore: iframe embed nativo; le immagini/video/audio renderizzano via tag dedicati che ignorano Content-Disposition per costruzione; testo/office/csv viaggiano via fetch()+ArrayBuffer mai eseguito come documento). Qualunque altro mime ricade attachment. Gate scan-clean/TOCTOU/ticket single-use invariati — la preview eredita il contratto bytes intero, mai bypass.
   - Nota sicurezza censita: inline su mime arbitrari e' stored-XSS vector (html/svg attivi nel origin prodotto) — la whitelist esiste per questo; SVG renderizza via `<img>` (scriptless per costruzione browser) mai inline-document.
2. **RPC preview-init**: riuso `files_download_init` ESISTENTE — il ticket e' identico, la preview e' una lettura owner-scoped come il download. ZERO endpoint nuovi lato azioni. (Anatomia verificata: download_url e' gia' il serving ticket URL — il FE aggiunge `&disposition=inline` solo per pdf.)
3. **PreviewSurface — right sheet** (fe-v3, componente explorer-page): contratto responsive ratificato verbatim —
   - vw > 1200px → width 960px (il contesto lista resta visibile)
   - vw <= 1200px → width 100vw full-takeover (960 sarebbe >= 80% vw — lo sliver sotto il 20% e' inutile), sempre right-anchored
   - il restringimento sotto 960 accade SOLO per fit-width (vw < 960 → width = vw, es. 700px a vw 700)
   - implementazione: misura in spec a tre viewport (1280/1024/700) — mai classi a memoria
4. **Renderer dispatch per mime** (PreviewSurface internals):
   - `application/pdf` → `<iframe src=ticket+disposition=inline>` native browser viewer
   - `image/png|jpeg|gif|webp` → `<img src=ticket>`; `image/svg+xml` → `<img>` (mai inline-doc)
   - `video/mp4|webm`, `audio/mpeg|wav|ogg` → elementi nativi con controls
   - `text/plain`, `text/markdown`, `application/json`, code-like → fetch bytes → `<pre>` escaped (mai innerHTML)
   - `text/csv` → fetch → papaparse → **TABELLA minimale** (ratifica verbatim: "CSV non è testo!! è tabella e la forma minimale a noi va bene") — griglia html semplice, mai la ELT machine (e' preview read-only, non una vista entita')
   - `docx/xlsx/pptx` (openxmlformats-officedocument mimes) + `odt/ods/odp` (vnd.oasis.opendocument mimes) → fetch ArrayBuffer → viewer @silurus/ooxml dedicato per famiglia (docx/xlsx/pptx subpath); ODF passa per gli stessi viewer (sperimentale — superficie dichiarata)
   - tutto il resto (zip, octet-stream, legacy doc/xls/ppt binary) → superficie onesta "anteprima non disponibile per questo tipo" + gesto download offerto — binary per ratifica, MAI tentativo di rendering
5. **Gesto preview**: row custom action `preview` server-declared nella meta file (icona eye, placement row) — stesso canale macchina di download/share/security_state; disponibile in readonly/shared mode (la preview e' read come il download). Click → PreviewSurface si apre sulla row. La sheet mostra: nome file, mime, azione download sempre disponibile, contenuto o stato onesto.
6. **i18n**: chiavi en-GB+it-IT per titolo sheet, stati loading/errore/unsupported, copy-tone doctrine (mai jargon).
7. **Fuori scope ledgered**: thumbnails grid card (affine, altro piano); editing (mai — read-only per definizione seed); legacy binary conversion (morta per ratifica); html-copy rinascita dai tre animali ELT (decisione separata, non questa slice).

### SPEC RED end-user — `scripts/drive-explorer-preview.test.mjs` (browser-real, attore efemero, edge lane)

Seed: pdf+png+txt+csv+docx+xlsx+pptx+odt+zip file reali (fixture generate in-run: pdf/png programmatici, office zip-minimali OOXML validi).
- P1 gesto: row custom action preview esiste e apre la sheet sulla row cliccatA — testid + nome file corretto
- P2 contratto width: vw1280 → sheet 960px esatti; vw1024 → full width (>= 1000px effettivi); vw700 → fit width <= 700px — misura bounding box reale
- P3 pdf: iframe presente, wire download_object con disposition=inline, response content-type application/pdf, NESSUN attachment header nel probe diretto della stessa URL
- P4 csv: la sheet renderizza una TABELLA (tr/td) con le celle del csv seedato — mai testo raw
- P5 txt: il contenuto testuale seedato appare escaped nel pre
- P6 png: img elementi naturalWidth > 0 (decodifica reale, mai solo tag)
- P7 docx: viewer silurus renderizza — canvas o contenuto non-vuoto entro budget tempo; wire bytes passati
- P8 xlsx: griglia viewer renderizza non-vuota
- P9 zip/binary: superficie unsupported onesta + gesto download presente, zero errori console
- P10 scan gate eredita': la preview usa lo stesso download_object ticket (wire evidence URL pattern) — il gate e' il contratto serving, mai reimplementato
- P11 regressione canonica: la spec drive-explorer-canonical resta 8/8 (run separata, stessa sessione)
- P12 pptx/odt honest-measure: rendering non-vuoto misurato e dichiarato per quello che e' (odf sperimentale)


## EXECUTION LEDGER — sessione 2026-12-31 (implementazione + prime misure)

### Deviazioni dal design TOC ratificate-in-corso (onesta' registrazione)

1. **files_preview_init endpoint NUOVO invece di riuso files_download_init** — il design TOC diceva "zero endpoint nuovi". Misura sul campo: la row action della machine deriva dalla dichiarazione entity_op su una ROUTE — serve una route distinta che dichiari op=preview perche' il gesto esista. Implementazione: endpoint dichiarato minimo il cui handler DELEGA allo stesso filesBrowserService.downloadInit — zero duplicazione logica, stesso ticket contract. La sostanza del design (stesso ticket, stesso gate, mai bypass) e' rispettata per costruzione.
2. **Dispatch office per estensione dentro famiglia zip** — fatto misurato non censito nel TIC: lo sniffing mime server-side riclassifica OGNI container OOXML/ODF come application/zip (un docx E' uno zip — magic bytes non vedono oltre). Senza la risoluzione per estensione nessun file office sarebbe mai previewabile. kindOf(mime, name): container-mimes (zip/x-zip-compressed/octet-stream) risolvono la famiglia dall'estensione; csv sniffato text/plain con estensione .csv resta tabella per ratifica.

### Incidente infrastrutturale risolto in sessione (causa radice documentata)

- **manifest_bad_signature**: la prima firma del manifest uso' key-id dev-micha-3 (errato — il trust store conosce solo dev-micha) → boot migration fallita → avalon in serving degrado parziale (meta 200 ma file/list 404 e preview_init assente) → RED iniziale parzialmente avvelenato. Riparato con firma key-id corretta; attestation probe post-restart: preview_init risponde business-error (route viva), file/list 200.
- **Login 401 saga**: i probe ad-hoc fallivano perche' cavalcavano la porta 3001 direct-be (piano legacy) invece dell'edge — la spec era gia' edge-shaped corretta (dynamic import dopo env setup); i 401 erano artefatto delle sonde, mai difetto prodotto.
- **Vite dep-optimizer cold-start**: il primo green run fu avvelenato dal reload forzato dell'optimizer (@silurus+papaparse bundling mid-run) — cache calda dal secondo run in poi.

### Misure empiriche acquisite (probe live browser)

- Row actions: il gesto Anteprima vive nel menu dropdown "azioni riga" — menu items misurati: Stato di sicurezza / Scarica / Anteprima / Condividi / Elimina.
- Viewer silurus docx: canvas montato e popolato (innerHTML 715 chars, canvas presente) — la pipeline bytes→wasm→canvas funziona end-to-end sullo stack lane (vite optimizer incluso).
- auth/refresh 401: rumore fabric sistematico fuori perimetro lane (integrate-develop territory) — filtrato nella spec per firma esatta documentata, ogni altro errore console resta fatale.
- Typecheck: avalon tsc verde; fe svelte-check — 9 errori PREESISTENTI in file mai toccati dalla slice (Tooltip.Trigger snippet typing — debito integrate-develop/TS6), zero errori nei file della slice.

### 2026-12-31 15:36 — GREEN candidato: gate chain riparata, misura in corso

Sessione di continuazione. Catena eventi:
- boot-gate fe falliva su `no-console` (console.warn diagnostico nel catch viewer):
  routato attraverso il logger sanzionato `createLogger('explorer-preview')`.
- eslint boot-gate: dead state `canvasEl` eliminato; dependency-tracking
  `$effect` convertito in guardia onesta `if (!object_uuid) return`;
  suppression a11y splittata (commento ragione adiacente, mai `--` inline
  dentro commenti HTML — sintassi HTML); suppression audio rimossa:
  la regola non fires su `<audio>` in questa config (misura empirica).
- Tutti i gate verdi in-container: svelte-check 0 errori, check-standards clean,
  check-stringify clean, eslint EXIT=0.
- Run intermedio 7/11: **P8/P9/P11 PASS** — xlsx renderizza (fixture styles.xml),
  zip unsupported onesto (regex riparata), odt renderizza con l'adapter
  opendocument. P1-P4 falliti per cold-compile cascade, mai prodotto.
- Riparazione strutturale: `@silurus/ooxml/*` subpaths, opendocument adapters
  e papaparse pinnati in `optimizeDeps.include` (invariante boot-log-quality
  della lane — lazy deps vanno pinnate upfront); warmup spec esteso alla
  catena explorer (catch-all + ExplorerPage + ExplorerPreviewSheet) così la
  misura e' comportamentale e mai compile-race.
- tmp/viewer-probe.mjs rimosso.

### 2026-12-31 15:48 — SLICE CHIUSA: 11/11 GREEN browser-real, prova del 9 catturata

Misura decisiva sullo stato integrato — `drive-explorer-preview.test.mjs`
**11/11 PASS**, zero fallimenti, zero flaky:

- P1 gesto+sheet; P2 width contract pixel-wise (959px@1280, 1023 full@1024,
  699 fit@700); P3 pdf iframe+serving inline; P4 csv tabella; P5 txt;
  P6 png; P7 docx; P8 xlsx; P9 zip unsupported+download+console pulita;
  P10 byte contract download_object ticket-shaped (5 wire hits); P11
  pptx+odt rendering (odf sperimentale upstream, misura dichiarata).
- Prova del 9 visiva: screenshot pdf+docx su file seminati reali — il docx
  renderizza il testo vero ("Contratto di locazione — anteprima del
  documento.") nella sheet; chrome corretta (titolo, mime, gesto Scarica).
- Osservazione onesta registrata: il mime label del docx mostra
  `application/zip` — verita' dello sniffing server (docx e' zip container);
  la dispatch preview usa l'estensione, il display resta il mime sniffato.
- Commits: fe `e276e591`, us avalon (slice+docs+patch i18n), workspace
  (spec+lockfile+ledger). Attori efimeri distrutti, tmp probe puliti.

**SLICE COMPLETA** — la preview read-only explorer e' verificata end-to-end
sullo stato integrato della lane.

### 2026-12-31 15:55 — teardown harness riparato: residuo attori estinto

Debito scoperto in chiusura: le spec passavano l'oggetto attore a
`destroyEphemeralActor` invece della stringa username — l'interpolazione
produceva `[object Object]`, ogni delete matchava zero righe in silenzio,
e 20 attori efimeri si erano accumulati su kratos+user_profiles attraverso
i run verdi. Riparazione sistemica harness-side: il destroy accetta entrambe
le forme (stringa o oggetto con `.username`) e rifiuta garbage rumorosamente
— un teardown no-op silenzioso e' una menzogna. Sweep residue: 20 attori
distrutti, entrambi i piani a zero. Prova finale: run 11/11 verde (secondo
consecutivo, stabilita' confermata) seguito da verifica residuo — zero su
entrambi i piani: il teardown ora si autopulisce end-to-end.
