# Combo API Pagination — paged vocabularies, ordering groups, audit attribution snapshot

# ⚠️ TURN PROTOCOL — READ THIS BLOCK EVERY TURN. IT IS THE WORKFLOW.

Every turn, in this order, NO EXCEPTIONS:
1. Read this whole plan — this block IS the operative workflow.
2. Fill in DOC RECEIPTS below before any action (cite doc:line).
3. State of the world = VERIFICATION LEDGER, never your memory.
4. Execute only the declared scope. Anomaly → STOP → report, max 2 retries.
5. Output waits ≤30s. Beyond that = anomaly, not "still running".
6. Before closing: write verdict + ledger + next step into the plan.
7. Prova del 9: every state claim carries `file:line` — if you cannot
   cite it, you did not verify it, it is an assumption.

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| dal-v3 src/repository/repository.ts:1851-1900 | `distinctAuditActors` — UNION over main-table created/updated/deleted_by, LEFT JOIN user_profiles + service_registry, `ORDER BY label`, NO pagination/search | the endpoint at the center of the vertical — digit-prefixed uuids sort before letters (ASCII), hence Prime Admin buried under dead-actor noise |
| sdk src/http/entity-router.ts:808-822 | audit-actors route: `handler: async () => ({ items: await service.auditActors() })` — zero query params | pagination/search contract must be added HERE |
| ui src/lib/components/combo-select/combo-select.svelte:679-703 | render window machinery exists: INITIAL_RENDER_LIMIT 50, RENDER_CHUNK 50, client infinite scroll, `onLoadMore` hook documented for server-paged consumers; re-window NEVER on options identity (scroll-position defense) | the building blocks exist — the vertical wires them to real server paging; the flick means the defense leaks somewhere (verify mechanism, cmdk re-filtering suspect) |
| CGUE C-484/24 (18.6.2026) + art. 4 co. 2 St. Lav. + art. 2220 c.c. + art. 17(3)(b)(e) GDPR | audit authorship retention is lawful: work-tool byproduct, not surveillance; erasure yields to legal obligation/legal claims; 10y business records canonical | legal basis for the display_name snapshot design and the two compliance docs — full analysis in website-landing-value-props.md |
| dal-v3 docs/ai/dal-testing.md (Test-DB convention MANDATORY) | Vitest + REAL PostgreSQL no mocks; test tables lifecycle-owned — dropped by the same suite's teardown, never left on shared dev DB; TRUNCATE RESTART IDENTITY CASCADE between tests | the RED spec owns its fixture table lifecycle |
| dal-v3 docs/dev-guide/api-reference.mdx:945 | distinctAuditActors documented contract: entity → Promise<{value,label}[]> — no paging/search | docs are the contract: extending the signature REQUIRES updating this mdx in-turn |
| dal-v3 src/entity/entity-service.ts:109-125 | ListQuery contract: search/page/page_size in — {items,page,page_size,total:bigint} out | the census wire envelope mirrors the list contract for uniformity |
| fe-v3 src/lib/entity-form/use-entity-ref-options.svelte.ts (whole file) | the CANONICAL server-paged consumer pattern: PAGE_SIZE, debounced onSearchInput with defaultSearchGate, onLoadMore appending bounded by total, seq-guard against stale responses, silent degradation | useAuditActorOptions becomes its mirror on the census endpoint — no meta needed (value/label arrive ready), PAGE_SIZE 100 per user requirement |
| fe-v3 src/lib/entity-form/use-audit-actor-options.svelte.ts:18-21 | OUTDATED doctrine comment: "no paging, no server search — the loaded set IS the complete vocabulary" | exactly the GET-ALL shape the user banned — the rewrite removes it |
| ui combo-select.svelte:719-731 | onLoadMore fires only when render window exhausted AND scrolled near bottom; loadingMore spinner row exists; $t() i18n mechanism inside the component (app.common.create/no_results/loading_data) | footer + scrollbar live INSIDE the component using the same i18n — consumers pass total+noun |
| fe-v3 docs/ai/commit-verification.md | type check alone NEVER verified; plan updated BEFORE every commit; empirical runtime proof mandatory | governs turn close-out |
| fe-v3 src/e2e/elt-filters-parity.spec.ts:195-210 | spec mechanics: openFiltersSheet, labeledControl, popover via [data-popover-content]/[cmdk-list], waitForResponse on audit-actors | the RED spec reuses these exact mechanics |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-01 | sed repository.ts:1851-1915 | census reads MAIN table not audit partitions — scalability concern revised: bounded by entity rows, not history | union query verbatim in receipts | paging/search/ordering contract design |
| 2026-12-01 | error-context yaml elt-filters-parity:195 | popover renders raw uuids — dead e2e actors sort first (digit-prefixed, ASCII before letters) | snapshot in test-results | ordering groups task |
| 2026-12-01 | vitest audit-actors-census pre-fix | RED exact 5/5 failed — ordering/pagination/search assenti | run output | implementazione 3 layer |
| 2026-12-01 | vitest audit-actors-census post-fix + regression | GREEN 5/5 + regression dal 976/976 (1 oracolo stale aggiornato al nuovo contratto) + tsc dal/sdk puliti | run output | prova del 9 |
| 2026-12-01 | playwright audit-actors-census.spec.ts (fe) | PROVA DEL 9 verde 3/3 in 10.2s — envelope paginato + ordering groups + search server-side attraverso il gateway reale con sessione utente | run output | ledger+commit |
| 2026-12-01 | vitest audit-actors-census (ERR13 red→green) + regression + tsc | PAGE_SIZE_MAX turn: RED exact-point poi GREEN 7/7 + regression dal 978/978 + tsc dal/sdk puliti. `PAGE_SIZE_MAX=250` esportato da @primebrick/core (wire contract unico); dal `coercePageSize` fail-closed shared list+census; `PageSizeExceededError extends ValidationError` (ERR13) — oracolo list pre-esistente passa invariato, prova che la gerarchia è il design corretto | run output | prova del 9 wire |
| 2026-12-01 | playwright audit-actors-census.spec.ts 4/4 | PROVA DEL 9 verde — page_size=251 → **422 ERR13** sul wire reale, page_size=250 → 200, mai clamp silenzioso | run output | ledger+commit |
| 2026-12-01 | grep mapper per ERR11 | **GAP SCOPERTO**: ERR11 (reversed-pair circular reference) è pg_raise di produzione in repository.ts:2534 ma NON ha caso in mapDalError → cade in default/500 invece di 409. Censito come known gap in error-mapping.mdx — fix rinviato a turno dedicato (decisione utente) | codice verificato | decisione utente su ERR11 |
| 2026-12-01 | docs | **Error census doc scritta** (user-ordered SUBITO): sdk dev-guide error-mapping.mdx — tabella completa ERR01-ERR13+legacy, classi origine PG/TS, verdetto 422 motivato (413/416/449 scartati), regola PAGE_SIZE_MAX=250 documentata anche in entity-router.mdx | file committati | commit dependency order |
| 2026-12-01 | vitest sdk dal-error-mapper 16/16 + tsc | ERR11 mini-turn chiuso: RED exact-point (unmapped→null) poi GREEN — caso mapper dedicato 409 same family ERR04/05, uuid/constraint/keys extras; census doc aggiornato, zero known gaps | run output | commit sdk 0277492 |
| 2026-12-01 | playwright combo-server-paging.spec.ts pre-fix | RED exact-point 2/2 failed — footer assente (element not found), search mai al server (0 richieste search=) | run output | implementazione 4 layer |
| 2026-12-01 | playwright combo-server-paging.spec.ts post-fix | GREEN 2/2 in 15.4s — footer x-di-y visibile, scroll appende pagine server, scrollTop>0 dopo append (NO FLICK), footer x cresce, search=prime arriva sul wire | run output | regression+commit |
| 2026-12-01 | analisi flick empirica | il flick NON si riproduce con append server-side: la causa era la SOSTITUZIONE integrale delle options del vecchio composable (full refetch → re-window collapse), non cmdk — la difesa scroll-position esistente funziona correttamente | spec verde assert scrollTop>0 | task 5 risolto per costruzione |
| 2026-12-01 | grep command-list/app.css | scoperta: utility canonica  (5px) ESISTEVA nel design system per queste superfici — command-list usava no-scrollbar. Fix: default shared → scrollbar-thin (intento documentato app.css:313-318), niente CSS custom | app.css @utility verificato | commit ui |

## Part D — TIC flick residuo (2026-12-01, user report: scroll oltre pagina 1 impossibile)

### Il report utente, tradotto in meccanica

Footer e ordinamento corretti, MA: arrivati al punto di pre-fetch lo scroll
salta a top — impossibile andare oltre i primi 100 record. Avviene con
QUALSIASI modalità di scroll (rotella, drag scrollbar, frecce). La mia spec
(scrollTop>0 dopo append programmatico) passava — quindi il flick è
specifico dello scroll REALE dell'utente, non dello scrollTo istantaneo:
la spec misurava il momento sbagliato con lo stimolo sbagliato. Questo è
l'insegnamento onesto: il test non riproduceva l'input dell'utente.

### Evidenze empiriche negli internals (receipts, file:line)

| sospetto | verdetto | evidenza |
|---|---|---|
| array replacement del composable | CONCORRENTE ma NON la radice — anche push granulare monterebbe nuovi Command.Item | — |
| bits-ui `#sort()` → `#selectFirstItem()` → `setValue` → `#scrollSelectedIntoView()` | **CONFERMATO per il caso frecce/highlight spostato**: ogni registrazione item risorteggia; senza search attiva riseleziona il primo item; se il valore cambia → scrollIntoView → top | node_modules/bits-ui/dist/bits/command/command.svelte.js:128-135, 214-231, 353-385, 557 |
| `setValue("")` → `this.key++` in afterTick | **SOSPETTO PRIMARIO per il caso mouse**: se key wrappa la lista in un {#key} block, la lista viene DISTRUTTA e ricreata → scrollTop azzerato fisicamente, nessuna difesa possibile | **CONFERMATO**: command-item.svelte:39 `{#key itemState.root.key}` su OGNI item + command-list.svelte:30 `{#key search===""}` sulla lista — key++ DISTRUGGE fisicamente il DOM |
| guard del composable `page===1` in onSearchInput | concorrente: se l'effetto ri-fuia dopo lo scroll (page>1) la guardia fallisce → fetchPage(1) REPLACE — reset totale | use-audit-actor-options.svelte.ts — la guardia è fragile per costruzione |
| `renderLimit` reset effect | scagionato: traccia solo search/open/badges, statici durante scroll | combo-select.svelte:697-706 |

### Piano proposto (TOC dopo PROCEED)

1. **RED aggiornato**: la spec deve scrollare COME L'UTENTE — wheel events
   reali + arrow keys, misurando scrollTop DOPO il settling dell'append,
   non durante. Se il flick è il {#key} rebuild, la spec deve cogliere
   scrollTop===0 o la perdita di posizione. Spec dishonest-corrected.
2. Verifica empirica `this.key` in bits-ui: se wrappa il viewport in un
   key-block → quella è la radice mouse-case (distruzione DOM fisica).
3. Fix candidati in ordine di preferenza architetturale:
   a. **disarmare la selezione cmdk**: la combo gestisce la selezione da sé
      (data-combo-selected) — il value interno cmdk serve solo per
      keyboard-nav. Se si può impedire la riselezione/lo scroll di bits-ui
      (es. disableInitialScroll + controllo del value), la lista smette
      di saltare per costruzione.
   b. composable: push granulare invece di replacement — riduce il costo
      di riconciliazione MA non risolve la radice se è il key-rebuild.
   c. guardia composable rafforzata: onSearchInput no-op se q identico al
      committed corrente indipendentemente da page.
4. GREEN + prova del 9 con scroll REALE (wheel/drag/frecce) — mai più
   scrollTo programmatico come proxy dell'utente.

### RISOLUZIONE (2026-12-01, secondo giro — fix semplice, nessuna patch)

Meccanismo radice confermato negli internals: bits-ui NON sincronizza il
value in entrata (root constructor legge opts.value.current una sola volta),
MA l'highlight visivo (command.svelte.js:1141 isSelected) e l'ancora della
keyboard-nav (#getSelectedItem via querySelector [data-selected]) leggono il
BINDING. Quindi con bind:value fully-controlled il consumer possiede tutto.
Fix consumer-side in combo-select.svelte, tre pezzi piccoli:
1. bind:value={cmdkValue} su Command.Root — ownership documentata bits-ui.
2. Veto effect: il reset spurio (salto al primo item da posizione profonda,
   search invariata) viene reimposto al valore utente nello stesso flush —
   invisibile perché i microtask completano prima del paint. I reset legittimi
   (search cambiata, navigazione stepwise verso il primo item) passano.
3. Scroll anchor: lastScrollTop catturato in handleListScroll; quando
   options.length CRESCE (append server) la posizione viene ripristinata
   dopo il settling — il salto interno di cmdk non raggiunge mai il paint.
   I replace (search nuova) restringono il count e scrollano a top
   correttamente — non entrano mai in questo branch.
4. Guard bug nel composable: dedupe solo sul committed, MAI su page===1 —
   dopo lo scroll (page>1) un input ripetuto stessa query non rifetcha più
   page 1 in replace (era il reset totale concorrente).
NESSUNA patch a bits-ui (vietata dall'utente), nessuna riscrittura.
PROVA: combo-server-paging.spec.ts 4/4 — arrow keys: scrollTop monotono
0→455→1127→1799→2471→3143→3781 con highlight che avanza senza mai
resettarsi (prima: 1127→152). wheel: 150 rendered, scrollTop 3104 stabile.
Regression elt-filters-parity 13/13 (--workers=4: con 12 workers il login
va in contesa — flakiness infrastrutturale preesistente, non regression).
svelte-check ui+fe 0 errori.

## Part E — TIC debiti traduzioni footer + entity-ref wiring (2026-12-01)

### Doc receipts (letti prima di agire)

| doc | cosa governa |
|---|---|
| be-v3 docs/dev-guide/translations.mdx | workflow end-to-end: patch SQL in db-meta/patches + firma MANIFEST + migrate; "Never a phase 2 — complete at birth or they are bugs": ogni chiave nasce seeded per TUTTE le 7 lingue (de-DE, en-GB, en-US, es-ES, fr-FR, it-IT, pt-PT) — il debito footer e' una VIOLAZIONE dottrinale introdotta col turno UI |
| be-v3 docs/ai/i18n-namespace-segregation.md | chiavi app.* vivono in public.translations, owner platform BE — la combo footer e' vocabolario condiviso, namespace corretto |
| us-v3 docs/ai/db-patches.md | never edit shipped patch; firma con primebrick-db sign --key @<keyfile>; dev key in workspace temp/ (devin-agent-ed25519.key presente) |
| patch precedente 20270101180000_i18n_combo_loading.sql | formato canonico: INSERT in public.translations, uuidv7(), una riga per lingua, created_by migration-<slug> |

### Mappatura empirica

- Chiavi mancanti nel BE (solo in FE en-GB fallback, righe 308-309):
  app.common.showing_x_of_y = "Showing {loaded} of {total} {noun}"
  app.common.actors = "actors"
- Footer rendering: combo-select.svelte:1359 interpola loaded/total/noun —
  il noun arriva GIA' tradotto dal consumer (isLabelTranslated=false path).
- Entity-ref wiring: FormFieldDispatcher.svelte:1459-1478 — il blocco
  entity_ref ha gia' onSearchInput/onLoadMore/loadingMore; mancano solo
  totalCount={entityRef.state.total} + paginationNoun. Il composable
  espone gia' state.total (use-entity-ref-options.svelte.ts:188).
  Noun per entity-ref: plurale dell'entita' referenziata — design point
  TOC (la meta del campo porta il target; verificare la chiave disponibile).
- Cache: i patch girano a boot prima del traffico — nessuna invalidazione
  Redis manuale (stesso precedente dei patch combo esistenti).

### TOC proposto

1. RED spec: wire-level GET /api/v1/system/translations/public/it-IT (e una
   seconda lingua non-en) contiene entrambe le chiavi con valore non-inglese;
   browser-level: combo created_by in UI italiana mostra footer tradotto.
2. Patch be-v3 db-meta: le 2 chiavi x 7 lingue = 14 righe, costruzioni
   gender-neutral per lingua (il noun e' interpolato — niente participi
   concordati), firma MANIFEST, migrate sullo stack.
3. Entity-ref wiring: 2 props nel blocco entity_ref.
4. GREEN + prova del 9 browser in italiano + regression parity.

### Esito TOC traduzioni (2026-12-01)

- RED exact-point: combo-footer-i18n.spec.ts 7/7 fallivano — chiavi assenti nel dict pubblico.
- Patch 20270101220000_i18n_combo_footer.sql: 2 chiavi x 7 lingue, costruzioni gender-neutral; firmata dev-micha-2, applicata (1 applied); Redis translations:i18n:public:* invalidata (7 chiavi) per dottrina cache-invalidation.
- GREEN 7/7 (--workers=2; contesa login a parallelismo alto, flakiness infra nota).
- APERTO — entity-ref wiring: il noun del footer entity-ref richiede il plurale dell'entita' referenziata la cui chiave namespace (system vs modulo) non e' derivabile senza decisione — domanda all'utente.
- APERTO — TIC icona user per actor combo + candidatura wrapped-comboselect: raccolta evidenze, presentata all'utente.

### Esito TOC icone + entity-ref wiring (2026-12-01)

- RED: spec actor user-icon falliva exact-point; implementata in use-audit-actor-options (_icon user, _icon_color sky-500 come send) + iconField nel UNICO blocco dispatcher — ogni superficie eredita, zero copia-incolla (verificato: nessun debt, la coppia composable+dispatcher e' il meccanismo di uniformita').
- Entity-ref: _icon risolta per entita' via NUOVO helper condiviso src/lib/shell/entity-icon.ts (resolveEntityIcon/resolveEntityPluralKey) — EntityRecordSheet refactored per adottarlo (niente duplicazione); footer totalCount + noun plurale derivato dal census moduli (ns = translations_module ?? id, fallback system per BE-owned — dottrina namespace-segregation). Icona assente se l'entita' non ne dichiara (absent data, never invented).
- GREEN: combo-server-paging 5/5 + elt-filters-parity 13/13; svelte-check pulito.

### Spin-off: curation plural job_schedule it-IT (2026-12-01) — ✅ done

- Ratifica utente: footer usa il plural entity (corretto che nav diverga); MA il valore it-IT di job.entities.job_schedule.plural curato a "Pianificazioni" (da "Pianificazioni Job"). Solo it-IT — le altre 6 lingue mantengono la forma disambiguata fino a curation esplicita.
- Receipts: translations.mdx "the fix is one UPDATE away"; seed provenance job-handler/db-meta/patches/0003 (mai editare patch shippate → nuova patch UPDATE); cache key pattern translations:i18n:<ns>:<lang>.
- RED exact-point: translations-curation.spec.ts falliva ("Pianificazioni Job"); patch 20270101230000_job_schedule_plural_it.sql firmata devin-agent, applicata, cache translations:i18n:job:it-IT invalidata.
- GREEN: 1 passed in 8.9s. Spec file e' il cumulo persistente per future curation regression.

- Estensione x6 lingue (stesso turno, ratifica utente "devi curare tutti"): il principio editoriale bare-noun applicato per lingua — Schedules, Zeitpläne, Programaciones, Planifications, Agendamentos. Nav keys NON toccate: chrome che puo' divergere per design. RED exact-point 6/7 fallivano; patch 20270102000000_job_schedule_plural_bare_x6.sql firmata devin-agent, applicata, 6 chiavi cache invalidate. Singular/title NON curati — fuori scope, segnalato all'utente.

### Esito TOC group projection + icone differenziate (2026-12-01)

- RED: wire spec (group assente) + browser spec icone — fallivano exact-point.
- dal repository: il CASE gruppo proiettato come "group" (nome completo, mai abbreviazioni — ratifica utente) negli items; tipi allineati entity-service + sdk entity-router; doc api-reference aggiornata.
- composable: actorChrome(group) — 1 user/sky-500, 2 bot/amber-500, 3 ghost/zinc-400 — glyph+colore dicono "non e' un utente vero" prima di leggere la label.
- INCIDENTE in-turno: edit script aveva rotto l'export del composable (helper inserito tra export e function) — pagina 500; rilevato via fe.log, riparato, documentato qui per onesta'.
- GREEN: combo-server-paging 6/6, audit-actors-census wire 5/5, regression elt-filters-parity 13/13, dal census 7/7.

### TIC+TOC task 8 — test redesign (2026-12-01)

- TIC evidence: il test originale PASSAVA in suite (13/13 x3) ma falliva isolato al click — elemento "not stable" poi DETACHED, mai arrivato alle assertion. Finestra di morte breve: beccarla e' fortuna, la suite verde era timing fortunato.
- Ipotesi meccanica documentata: il detach e' coerente con HMR vite durante editing parallelo (i run verdi erano in periodi quieti) — non provata perche' non riproducibile a sistema quieto.
- Redesign scritto: mai piu' first-N visibility — (1) identita' del nodo combobox prima/dopo il landing del census (anti-detach meccanico: se ricapita, fallisce exact-point invece del click timeout criptico); (2) search-to-find con fragment di label reale + search= sul wire; (3) scroll-to-find con wheel reale verso item oltre la finestra iniziale; (4) contratto uuid su TUTTE le righe renderizzate, silent-skip vietato: census senza persone risolte = FAIL dichiarato.
- Il vecchio test mentiva due volte: slice(0,5) provava solo la prima pagina; la guardia if(resolved) saltava il contratto uuid in silenzio.

### Task 7 — censimento findAll: REPORT (2026-12-01)

Censimento empirico grep su us-v3/src + be-v3/src (esclusi test/dist). Ogni occorrenza reverse-pathata al consumatore. Classificazione:

**LEGITTIMI — boot-config / config API governata:**
- config-repository-adapter.ts (ai, crm, emailsender, webhook, job-handler, boilerplate): full-read di config_entries al boot — la tabella config e' piccola, bounded, per costruzione letta intera
- be-v3 config-entries.service.ts findAll + findAllWithCache: la config API HTTP governata (config table standard, cache Redis + ETag) — superficie RBAC-governed, non business data

**LEGITTIMI — macchinario interno piattaforma:**
- service-registry findAll: lifecycle-subscriber, stale-detection-job, module-discovery, access-inventory, internal-request-routes (NATS) — registry e' metadata di sistema bounded, mai business data
- proxy-service findAllByCode: routing interno filtrato per code
- ai/docs-kb.service + docs-search-store: indexing/search interno su chunk documentazione — contenuto docs, non user data

**LEGITTIMI — integrita' referenziale interna:**
- ai/conversations.service.ts deleteConversation: findAll filtrato per conversation_uuid, proiezione solo uuid+version, dentro transazione di cascade-delete — non espone nulla, E' la referential integrity

**VIOLAZIONI: NESSUNA TROVATA.** Nessun percorso serve business data unbounded su HTTP a end user — /list entity-router e' paginato governato ovunque.

**ENFORCEMENT IMPLEMENTATO (2026-12-01, ratifica utente con precisione architetturale):** il punto non e' la primitiva findAll (esiste per un motivo — boot config, cascade interne, NATS closed-circuit) ma l'ESPOSIZIONE: route → service → dal.findAll su HTTP e' il data-breach legalizzato, RBAC non basta. Export resta l'unico canale bulk governato. Verifica preliminare su richiesta utente: nessuna catena CRUD/RPC esposta oggi — /list e' paginato per costruzione, conversations bounded limit+actor-scoped. Regola lint findall-exposure in sdk tools/check-standards.ts (gated, attivata in be-v3 + 6 servizi us-v3): whitelist per-file come atti deliberati reviewabili in PR. Vocabolari infrastruttura whitelisted con classe annotata: config_entries, translations, service-registry. Il lint ha SUBITO trovato usages legittimi che il grep del censimento aveva troncato (translations.service, system.service, telemetry, aggregated-router) — la whitelist e' ora il censimento vero, verificato a lint green su tutti i repo. RED proof: violazione piantata in crm controllers/http flagged exact-point, rimossa, clean. crm+be+ai verificati clean.

**GAP originale (superato):** findAll resta una primitiva dal usabile liberamente — la prossima violazione e' un copia-incolla distante. Per enforcement-over-verification: lint rule in check:standards che vieta repo.findAll/dal.findAll fuori dalla whitelist dei pattern legittimi censiti qui. Costo piccolo, chiude la porta per costruzione.

### Task 9 — audit attribution snapshot IMPLEMENTATO (2026-12-01)

- Decisione utente: Opzione A (write-path ora) + studio Opzione B dopo, senza fretta.
- Design: changed_by_name nullable su AuditLogEntity — frozen write-time copy; resolution in makeTableAuditPort.writeAudit (punto unico, 7 call site convergono): uuid → user_profiles via UserProfileRefEntity (dal-owned leaf), fittizi self-describing, orfani NULL con fallback read-path. Cache per-process: semanticamente perfetta perche' lo snapshot e' frozen per definizione.
- RED→GREEN iterative: spec audit-snapshot.test.ts 4 contratti (uuid freeze, SOPRAVVIVENZA ALL'ERASURE — la prova regina: profilo cancellato, firma intatta, fittizi, orfani NULL). 4/4 GREEN su postgres reale.
- Regression dal-audit-autoinject 5/5, tsc pulito. Incidenti in-turno onesti: collisione UUID_RE pre-esistente (rinominata ACTOR_UUID_RE), spec con API inventata (entityService inesistente — corretta a dal.add), shape minima user_profiles nel test-db separato primebrick_dal_test.
- Schema: 8 patch firmate (be public+system dev-micha-2; crm/ai/job-handler devin-agent; boilerplate/emailsender/webhook dev-micha-2 — keyring heterogenei scoperti al primo fallimento firma, ri-firmato correttamente). ALTER sui parent partman cascade automatico. Backfill exact: 0 resolved-but-null, 548 orfani NULL by design, "Prime Admin" frozen su righe reali.

## Status: 🟠 WIP — Plan date: 2026-12-01 / multi-turn

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | **Sorting 3-group nel census audit-actors** | ✅ done | 2026-12-01 | CASE WHEN grp + ORDER BY grp,label — repository.ts; provato dal-spec 5/5 + wire 3/3 |
| 2 | **Contratto paginazione+search server-side su audit-actors** | ✅ done | 2026-12-01 | envelope {items,page,page_size,total} dal→service→router; search ILIKE su label+value; api-reference.mdx aggiornato |
| 3 | **Combo-select: wiring server-paged reale** — consumer compone onLoadMore; pre-buffer quando l'ultima pagina caricata diventa visibile (raffinamento del -20: la latenza non deve mai far toccare il fondo); append senza flick | ⏳ partial | 2026-12-01 | useAuditActorOptions riscritto mirror di useEntityRefOptions (PAGE_SIZE 100); wiring actor_multi in FormFieldDispatcher; ensureSelectedLabels via census search su raw value |
| 4 | **Footer sticky nel popover** — copy in tutte le 7 lingue | ✅ done | 2026-12-01 | patch 20270101220000 firmata+applicata: showing_x_of_y + actors x7 lingue; spec combo-footer-i18n 7/7 |
| 5 | **Scroll-flick fix** — l'append non deve resettare la posizione | ✅ done | 2026-12-01 | radice REALE: bits-ui selectFirstItem su append — fix veto+anchor in combo-select (vedi Part D RISOLUZIONE); spec arrow/wheel 4/4 |
| 6 | **Scrollbar verticale sottile sempre visibile** nei popover combo | ✅ done | 2026-12-01 | scrollbar-thin canonica del design system applicata in command-list shared (era no-scrollbar) |
| 7 | **Censimento findAll()** — quante volte i servizi chiamano findAll, reverse-path alle rotte che la espongono, chi consuma; classificato (legittimi boot-config vs violazioni) — GET ALL è data-breach legalizzato, vietato per costruzione tranne export system RBAC | ✅ done | 2026-12-01 | report nel piano: zero violazioni; proposta lint whitelist findAll per enforcement |
| 8 | **Test redesign** — elt-filters-parity:195 riscritto: scroll N pagine → item appare; poi la via utente vera: search nella popover → trova; mai più first-N visibility | ✅ done | 2026-12-01 | redesign: node-identity anti-detach + search-to-find + scroll-to-find wheel reale + uuid contract senza silent-skip; 3/3 run isolate + suite 13/13 |
| 9 | **display_name snapshot nelle righe audit** — copia frozen at write-time; profilo cancellabile integralmente, attribuzione operativa sopravvive privacy-compliant | ✅ done | 2026-12-01 | Opzione A implementata: dal write-path + 8 patch schemi + backfill exact + prova del 9 live ("E2E Test Admin" frozen) — Opzione B studio rimandato |

> **task 9 closure — read path consumption** (2026-12-01 sera): doc receipts — `primebrick-fe-v3/docs/ai/workflow.md` (re-read obligation), `primebrick-fe-v3/docs/ai/dev-server.md:4` (stack survival via dev-stack detached), `primebrick-fe-v3/docs/ai/e2e-browser-session.md` (wait budget — enforced by lint). RED exact-point provato per revert: `expected 'Nome Cambiato' to be 'Nome Originale'` — il join live riscriveva la storia. Fix: `audit-query.ts` proietta `changed_by_name` + coalesce `snapshot ?? join` in entity-service. GREEN: dal spec 5/5 + census regression 12/12. Prova del 9: `audit-trail-snapshot.spec.ts` 1 passed 11s — create via gateway reale, rename profilo nel DB, wire serve il nome ORIGINALE frozen. Debiti chiusi nel turno: 10 violazioni check-standards (wait-padding + ext-json) in 5 spec dei turni precedenti che bloccavano il boot FE, 6 errori eslint (URLSearchParams mutable, dead code), tipo `group?` mai esteso nel composable census.
| 10 | **Doc DEV audit trail** — perché audit funziona così, cosa salva, giustificazione difensiva GDPR + frase canonica art. 30 | ✅ done | 2026-12-01 | taglio dev |
> **task 10+11 closure** (2026-12-01 sera): dev-doc dal esteso (intento+compliance+art.30 canonico+drift SQL riparato) — spec 5/5; user-doc be-v3 creato — spec 4/4. PROVA DEL 9: backend/audit-trail.mdx "The History of Every Record" ingerita in ai.docs_kb — la guida AI la citera agli utenti. ANOMALIA bloccante risolta in-turno: brick ai in loop registrazione da R1 plural (ai_cerebellum tabella singolare — unica violazione censita). Fix: nav:false + nuovo gate nav-derivation-enrollment.test.ts che valida la nav DERIVATA (il gate precedente validava quella grezza — il buco esatto). HMR non riesegue il boot: servito restart reale. Debito rename tabella → ai-module-rework-future-plan.md. NOTA da investigare: dal/dev/audit-trail.mdx presente in KB — possibile violazione tier dev-guide (preesistente, non scope).

> **task 10+11 receipts** (2026-12-01 sera, pre-implementation): `docs/ai/docs-audience.md` — 3 tier, user-guide→KB, dev-guide mai ingerita, be-v3 owner static user docs. `copy-tone-of-voice.md` — benefit first, GDPR termine ammesso, zero jargon implementativo. `primebrick-dal-v3/docs/dev-guide/audit-trail.mdx` (352 righe) — esiste ma è meccanica pura E IN DRIFT: l'SQL d'esempio non ha `changed_by_name`. be-v3 user-guide: zero pagine audit. Decisioni utente: dev-doc=intento+compliance nel dal; user-doc=solo compliance taglio utente in be-v3; trasparenza esplicita su sopravvivenza nomi + retention 12 mesi (entrambi fatti VERI verificati).
| 11 | **Doc USER audit trail** — prolissa, usage-oriented, normative spiegate, sempre "privacy compliant" | ✅ done | 2026-12-01 | taglio end-user |
| 12 | ~~Nota compliance nel piano website~~ | ✅ done | 2026-12-01 | website-landing-value-props.md — sezione compliance deep-dive con fonti |

<!-- Status values: ✅ done · ⏳ not done · ⏳ partial · 🚫 dropped. -->

---

## Part A — il framing corretto del problema (utente, 2026-12-01)

"Prime Admin non si vede" NON è un bug — in un'azienda di 100 dipendenti
qualcuno finisce sempre in fondo. Il problema vero è la UX della combo:
paginazione, indicazione x-di-y, pre-buffer fluido, search come via primaria.
Gli uuid morti sono attesi e corretti: traccia storica di chi non esiste più
(turnover 20-30%/anno + cancellazione post-disabilitazione T≥30gg = uuid
persi per sempre in produzione, non solo nei test — il sistema JOB GDPR/DPO
gestirà il lifecycle, è nel futuro).

## Part B — sequencing proposto (dipendenze reali)

1. **Turno 1**: task 1+2 — il census endpoint completo (ordinamento + paging +
   search) con RED spec API-level. Sblocca tutto il resto.
2. **Turno 2**: task 3+4+5+6 — la combo UI (wiring, footer, flick, scrollbar).
3. **Turno 3**: task 8 — test redesign end-user (scroll + search).
4. **Turno 4**: task 7 — censimento findAll (investigation + report).
5. **Turno 5**: task 9 — snapshot display_name (dal-level, patches).
6. **Turno 6**: task 10+11 — le due doc (dopo lo snapshot: descrivono il
   comportamento finale).

## Part C — note tecniche verificate

- Il census NON scansiona partizioni audit: UNION su 3 colonne della tabella
  principale — scala con le righe vive dell'entità, non con la storia.
- La combo ha già render-window 50+50 e hook onLoadMore — il vertical è
  wiring, non riscrittura.
- `system` writers risolvono via service_registry — gruppo 2 (fictitious
  non-uuid) include migration-*, nats subjects, system:<code> non risolti.
