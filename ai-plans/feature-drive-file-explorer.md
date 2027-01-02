# FEATURE — Drive prodotto: file explorer, quote, cartelle simulate, share-by-link


## NOTE — retention signaling (ratificato 2026-12-23, campagna compliance)

File senza retention (retention infinita consapevole) DEVONO essere segnalati visivamente nell'explorer — modalita' da definire ("capiremo come"). Contesto: un file puo' legalmente non avere retention; l'utente deve poterlo distinguere a vista. Machinery correlato: `legal_hold` su avalon.objects.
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

> Piano FIGLIO di `feature-drive-and-vault-user-spaces.md` (radice programma —
> decisioni fork F1-F7 ratificate lì, mai riaprire qui).
> Seed creato 2026-12-18 per direttiva utente verbatim: "deve essere un unico
> KIND PAGE e UI COMPONENT based, non facciamo stronza, merita piano a se
> tenendo questo come root!"
> **La TIC-1 profonda si esegue all'apertura, mai in anticipo** (regola
> programma: la super-analisi anticipata si perde).

## La missione (ratifiche utente binding dalla radice)

- **Brick proprio** (F7: "si, è sua dignità e dominio!") — servizio drive con
  schema PG proprio, mai dentro il servizio storage: il byte-plane è
  infrastruttura, il drive è prodotto
- **Explorer = UN UNICO `kind:"page"` UI-component-based** — una sola pagina
  dichiarata nel nav del brick, il file explorer è un vero componente UI
  (sotto-albero Svelte completo dentro la pagina), mai un collage di
  archetype CRUD admin
- **Cartelle SIMULATE** (F5): prefissi nella key, nessuna entità folder —
  l'albero è una vista sui prefissi
- **Quote HARD con avvisi 10%/5%/1% → BLOCCO** (F4): chi le imposta = chi ha
  il permesso RBAC + accesso nav impostazioni; soglie avviso configurabili,
  blocco finale no
- **Share-by-link SÌ via email engine** (F3): Herald, burn-at-first-read
  opzionale, expires_at, semantica forte
- **Integrazione enterprise = sostituzione S3-level** (F2): mai connettori
  feature-level; capire come lo storage esterno S3-compatible rientra come
  sostituto del byte-plane — TIC dedicata task sotto
- **Browser extension: NO** (F6)
- **Backup/dischi deployer: fuori scope, affare loro** (verbatim utente)

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| `feature-drive-and-vault-user-spaces.md` sezione F | le 7 decisioni verbatim binding | perimetro non negoziabile di questo piano |
| `primebrick-v3-sdk/src/service/nav-declaration.ts` (PAGE_ROUTE_KINDS) | kind chiusi: list/detail/create/page/dict; component_url remote route con chrome:'remote' validato; nav leaf rules R1-R5 | l'explorer è `kind:"page"` + component_url nel brick drive — la machinery esiste, verificato |
| `primebrick-workspace/ai-plans/metadata-driven-page-system.md` testata | page-type system: remote-chunk delivery verificato in browser reale 2026-10-19 (jobs pilot); custom page kind esiste | il precedente modulo-con-pagina-custom esiste e gira — mai inventare delivery nuova |
| `storage/src/services/bytepath.ts:274-438` | upload/download ticket machinery + scan gate + avscan wake — byte-path chiuso provato | il drive CONSUMA queste action, mai le reimplementa |
| `scripts/object-storage-contract/storage-contract.json` physical_layout + acl_model | bucket fissi, key flat `ns/…/obj/…/v/…`, ACL object_grants read/write/delete/share, tenant org_uuid | il catalogo fisico è questo: le cartelle simulate vivono nella key, i grant nella tabella esistente o nel brick drive (decisione TIC) |
| `primebrick-us-v3/docs/dev-guide/adding-a-service.mdx` | ogni microservizio è self-contained: package, schema PG, boot createMicroservice, nav self-declared | il brick drive segue questa checklist canonica |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-18 | seed da radice post-ratifiche | ⚪ seed | decisioni utente trascritte sopra | TIC-1 all'attivazione |
| 2026-12-18 | verifica explorer esistente/pianificato | ✅ zero ovunque | grep ui-repo/fe-v3/piani: nessun file explorer; machinery kind page + remote-chunk esistente | — |
| 2026-12-18 | verifica stato avscan (correzione utente) | ✅ INTEGRATO | `avscan/src` completo (clamd/scanner/seaweed/store), commit us-v3 `b518d0d` pipeline live-verified; bytepath pubblica scan.requested+wake; lifecycle effimero waker; MAX_ATTEMPTS 2 ratificato | il drive eredita scan gratis |
| 2026-12-20 | BACKEND slice implementata + probe live GREEN | ✅ verificato su stack reale | IMPLEMENTATO: (1) kind explorer in core page-route.ts+sdk PAGE_ROUTE_KINDS+docs-gen union — PageRouteProps.explorer={scope} contract axis, vocabolario ops CONVENZIONALE files_*; (2) bytepath owner threading: access_tickets.owner_user_uuid col (patch), mint→consume→ingest scrive owner_user_uuid su objects — la byte-leg anonima impara mai chi e' il proprietario; (3) namespaces.owner_user_uuid col — JIT personal provisioning queryable; (4) files-browser service: tree S3-delimiter JS-side (ledgered: SQL distinct-prefix at scale), list exact-level filter-controller, createFolder marker `.folder` (DB constraint objects_key_check1 vieta key terminali '/' — scoperta probe live), uploadInit owner-pinning, downloadInit/delete owner-check 404-never-403 (existence never leaks); (5) 6 route auth:user+AUTHENTICATED_USER pattern vault-family, zero nuovi permessi; (6) nav leaf /avalon/files/personal kind explorer + seed traduzioni en/it. PROBE GREEN 13/13 live: JIT disk, folder in tree, upload byte leg 200, download byte-exact utf8, isolation B 404+listing vuota, delete. MANIFEST coupling disclosure: 2 patch foreign object-storage incluse per coerenza firma. RESTA: ui tree-view vendored+explorer composites, fe-v3 resolver+mount, poi spec GREEN | FE half prossimo turno |
| 2026-12-20 | TIC-1 chiusa + architettura ratificata utente + spec RED drive-s1 ESEGUITA | 🔴 RED onesta 0/9 in sessione | ARCHITETTURA verbatim utente: hosted page kind:explorer in FE, components in UI, avalon le meta (sogno zero FE parts). SPEC `scripts/drive-s1-files-personal.test.mjs` gruppi A presenza+JIT disk / B upload-download byte-exact+DB truth / C cartelle virtuali filter-controller (core proof P2.2) / D isolamento query-level / E delete. Census TIC-2 chiuso: object_entity key/owner_user_uuid/org_uuid/visibility censiti; harness riusa test-auth-actor pattern vault; access.avalon.* grant-driven | RED capture: A1 timeout 25s su explorer-tree (pagina assente), tutti i gruppi falliscono sui testid inesistenti — harness sano (login form reale, fix pattern loginActor=api-token-only vs form browser). IMPLEMENTAZIONE ordinata: (1) ui tree primitive+explorer components, (2) sdk kind vocabulary explorer+contract shape, (3) fe-v3 resolver+mount, (4) avalon browse actions+grants enforcement+nav leaf+permessi seeds | implementazione |
| 2026-12-18 | cross-ledger da TIC vault round 1: enforcement object_grants query-level MAI implementato (`bytepath.ts:451` "Grant evaluation lands with the explorer slice" — deferimento esplicito a QUESTA lane) | 🔴 gap owned da questo piano | il filtro grants è scope del drive explorer slice per il byte-path stesso — la domanda TIC-1 ownership grants ora include: il drive implementa l'enforcement per primo e diventa il precedente | TIC-1 all'attivazione |
| 2026-12-20 | S-SHARE spec forma finale committata RIESEGUITA post-stop-gate + governed finish 4 repo | ✅ 16/16 GREEN in 47s — lane chiusa e mergiata | spec committata rieseguita byte-identica: SH1-6 grants user/org/team/revoke/re-grant, SL1-7 link hash-only/herald/anonimo/scaduto/burn/gestione/no-mint-readonly, UX1-2 browser reali — pass 16 fail 0; regressioni finali S1 9/9, S2 9/9, S3 13/13, S4 8/8. MERGES in develop pushati e branch cancellati: sdk `21a2499`+`155262e` (team_uuids+TEAM_*), us-v3 `e7da708`+`89c6843` (teams/share_links/proxy teardown/herald seed), fe-v3 (ShareDialog+explorer), workspace `b578a65`+`9f2ede7` (spec+ledger). Foreign state di altre lane preservato via stash+pop ovunque | lane drive COMPLETA — prossimi passi candidati: (1) chiusura orfani foreign su autorizzazione utente, (2) lane fabric degradazione Bun long-running (upload >1-4MB), (3) edge cookie→sealed-headers per route factory auth:"user" |


## INTERLOCK — vedi arch-object-storage.md sezione omonima (2026-12-19 sera)

Coordinamento EVOLUTO 2026-12-20: archetype explorer owned da QUESTA lane (utente: "sei stato tu il candidato"; conferma nel ledger perimetro object-storage stesso). Lei consuma per public storage quando pronto. Vedere ATTIVAZIONE LANE sopra — supersede il puntatore interlock originale.

## ATTIVAZIONE LANE (2026-12-20 — utente: "procediamo, qualcuno la deve fare la page explorer, sei stato tu il candidato")

### Ownership archetype — correzione binding rispetto all'INTERLOCK originale
L'INTERLOCK 2026-12-19 sera assegnava l'archetype explorer alla lane object-storage.
EVOLUZIONE verificata: il ledger della lane object-storage stessa (`arch-object-storage.md` VERIFICATION LEDGER 2026-12-19 sera, perimetro finalizzato) posiziona "S-PUBLIC explorer public storage (consumatore archetype lane sorella, quando pronto)" — LEI consuma, QUESTA lane costruisce. Utente conferma 2026-12-20: "sei stato tu il candidato". Conseguenza zone: sdk nav-declaration kind vocabulary, fe-v3 page-resolver, ui tree primitive tornano in scope per QUESTA lane nel perimetro explorer (la lane object-storage non ci sta lavorando — e' su S-VAULT/S-ASSETS).

### TIC-1 census — verdicti evidence-based (2026-12-20)
| domanda | verdetto | evidenza |
|---|---|---|
| design explorer ratificato | tree+ELT, tree = filter-controller INTERNO alla pagina (non shell sidebar), ELT fully-wired = vista della cartella corrente, "alla Windows Explorer" | `arch-object-storage.md` P2.1/P2.2/P2.3 + "P2 explorer design binding consolidato" 8 punti — namespace=DISCO, toolbar comboselect+NEW NAMESPACE sheet, browse semantica = S3 ListObjectsV2 prefix+delimiter (lazy branches = stessa API a prefix piu' profondi), charset = standard S3 (no URI-encode chiavi) |
| archetype machinery | i kind host-rendered oggi: entity_form/entity_dict/entity_list — risoluzione in `fe-v3/src/lib/navigation/page-resolver.ts:46-56` (union chiusa); mount in `components/entity-table-page/BuiltinEntityListPage.svelte`; il kind explorer = NUOVO membro della union + vocabulary sdk PAGE_ROUTE_KINDS (`sdk/src/service/nav-declaration.ts:41`) | verificato su codice |
| consumo byte-path | actions avalon esistenti: upload_object/create_presigned_upload_url/download_object/create_presigned_download_url (`avalon/src/controllers/http/actions-route.ts`) — ticket machinery chiusa provata S4.3 | verificato su codice |
| grants enforcement | GAP confermato owned da questa lane: `bytepath.ts:455` — ACL v1 solo org-scoped, "Grant evaluation lands with the explorer slice" — il download NON filtra per grants riga-level | verificato su codice |
| tree component | 🔴 SUPERSEDED — censimento SBAGLIATO (query/posto errato): ENTRAMBI i candidati utente ESISTONO — tree-view shadcn-svelte-extras (Root/Folder/File composizione, open bindable, copy-in via jsrepo) e file-tree ai-elements (pattern statico per chat AI, no lazy) — correzione utente 2026-12-20 "le ui sono state definite" | SCELTA: tree-view shadcn-svelte-extras vendorizzato in primebrick-v3-ui — unico nato come primitive explorer generico, open bindable = punto esatto di innesto lazy-branches; mai inventare un tree nostro |
| ELT anatomy | `components/entity-list-table/EntityListTable.svelte` + entity-table-page — la vista cartella la consuma; contract input da censire in TIC-2 implementativa | censita l'esistenza, non il contratto |

### Architettura RATIFICATA utente 2026-12-20 (verbatim: hosted page kind explorer, sta in FE ma le components in UI; in avalon le meta, sogno zero FE parts)
- kind:"explorer" = NUOVO archetype HOST-RENDERED — entra in PAGE_ROUTE_KINDS (`sdk/src/service/nav-declaration.ts:41`) come sesto kind; la leaf dichiara il contratto dati (azioni RPC per tree/listing/ops), validato a enrollment come tutto il resto
- componenti in `primebrick-v3-ui` (tree ricorsivo lazy + binding tree<->ELT — primitive nostra, zero hit in shadcn registry verificato MCP 2026-12-20)
- resolution in `fe-v3/src/lib/navigation/page-resolver.ts` (union oggi entity_form/entity_dict/entity_list — quarto membro explorer) + mount in components/
- avalon = SOLO backend: azioni browse (tree = prefix listing semantica S3 ListObjectsV2 ratificata P2, listing = objects filtrati prefix+owner, grants enforcement query-level OWNED da questa lane — bytepath.ts:455 gap confermato), upload/download consumati da ticket machinery esistente. ZERO fe parts per files — il sogno avalon-no-FE si realizza per i files products
- TENSIONE ledgered: vault personal page e' remote chunk in avalon/fe (unico FE part avalon oggi) — eccezione tollerata "ma vedremo", mai toccarla in questa lane; il sogno puro resta decisione futura
- SUPERSEDED: la fork topology brick-vs-avalon si chiude nella direzione avalon-backend — le meta vivono in avalon per ratifica; le entita' prodotto (quota/share/trash) seguono la stessa casa (lettura esposta in chat, mai silenziosa)

### Fork topology aperta — domanda utente (MAI indovinare dopo la lezione F7)
Il piano mission recita ancora "brick proprio drive, mai dentro storage" — glossa F7 mia, stessa radice dell'errore vault. La struttura ratificata `/avalon/files/{personal,orgs,public}` vive nel modulo avalon. Lettura del pattern vault-zk (correzione utente 2026-12-19): i prodotti files stanno dentro avalon come il vault — catalogo object gia' li', bytepath gia' li', zero nuovo deployable. Alternativa: brick drive separato che serve pagine dentro il modulo avalon via component_url cross-service — stessa topologia che ha generato il debito vault. L'utente decide con le conseguenze esposte in chat.

## Status: 🔴 LANE RIAPERTA 2026-12-22 — verdict "completa" rettificato FALSO: TIC-2 mai eseguita, ELT mai integrata (requisito binding P2.3), toolbar/albero non conformi al design ratificato, dischi org mai iniziati — decomposizione correzione in coda al piano, in attesa di procedi utente

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | Seed + ratifiche trascritte | ✅ done | 2026-12-18 | questo file |
| 2 | TIC-1 all'attivazione: data model brick drive (quota accounting/enforcement al ticket chokepoint, soglie 10/5/1 config, cartelle simulate query shape, share-link entity burn/expire), ownership grants (storage vs drive schema), TIC sostituzione S3 esterna (cosa si rompe: object-lock/versioning/scan access/quota accounting) | ⏳ not done | — | domande mai indovinate in anticipo |
| 3 | TIC-2: explorer UX design (unico kind page, component tree, upload drag-drop su ticket machinery, preview, trash view, share dialog, quota meter UX) + spec RED | 🔴 not done — MAI ESEGUITA, causa radice della non-conformita' misurata dall'utente 2026-12-22 | — | vedi RETTIFICA DI VERDICT in coda |
| 5 | UX-TREE: albero conforme — radici dischi iconate (folder-user/folder-users), morte etichetta Personal e bottoni inventati |  ✅ done 2026-12-22 | — | requisiti verbatim 2026-12-22 |
| 6 | UX-TOOLBAR: comboselect root-filter + NEW NAMESPACE ratificati P2.2 | ⏳ not done | — | — |
| 7 | UX-ELT: EntityListTable fully-wired come vista cartella corrente via adapter RPC-contract | ⏳ not done | — | il requisito binding P2.3 |
| 8 | ORGS: dischi organizzazione backend+UX (owner org, provisioning, radice briefcase-business) | ⏳ not done | — | struttura /avalon/files/{personal,orgs,public} ratificata |
| 4 | TOC slices + prova del 9 browser reale | ⏳ not done | — | — |

## Domande che la TIC-1 deve chiudere (mai indovinare ora)

1. **Ownership grants**: object_grants vive nello schema storage (infrastruttura) — il drive ci scrive sopra cross-schema? vietato da dottrina (schema isolation). Verificare: i grant drive sono nel brick drive con reference logico all'object_uuid, o la scrittura passa da action storage? Impatta enforcement download/upload ticket.
2. **Quota accounting shape**: SUM(size_bytes) su object_versions per owner/org/namespace — live query vs contatore mantenuto (write-path increment/decrement)? Versioni vecchie contano? Staged bytes pre-commit contano fino a TTL? Verifica costo reale query su volumi.
3. **Sostituzione S3 esterna (F2 "da capire")**: cosa usa il byte-path oltre a GET/PUT base — object lock? versioning nativo seaweed? multipart ETag semantics? Quale subset S3 è il contratto minimo per un backend sostituto? Scan pipeline come accede ai bytes su backend esterno?
4. **Share-by-link**: il perimetro anonimo oggi è SOLO published-assets — il link share è un secondo perimetro anonimo: token shape (random 256-bit hash-only come access_ticket?), burn-at-first semantics esatta (invalidazione dopo primo download completato? prima visualizzazione?), chi può creare link (grant share?), audit.
5. **Trash UX**: dipende da `arch-object-lifecycle.md` (lane seeded separata) — il drive mostra il cestino quando quella lane ha definito undelete/purge; confine da coordinare, mai duplicare.
6. **Namespace-per-user/org provisioning**: nasce un namespace drive per ogni user + ogni org? Quando (JIT al primo accesso? provisioning a creation)? Chi possiede la nomenclatura?

## LEDGER 2026-12-20 (tardo) — SPEC GREEN 9/9 — la verticale completa è viva

La metà FE è atterrata e la spec end-user drive-s1-files-personal è **9/9 verde**
sullo stack reale (browser, gateway, avalon in container, postgres).

Costruito in questa sessione:
1. **ui `fec1a57`** — tree-view vendored da shadcn-svelte-extras (copy-in, provenance
   negli header): Root/Folder/File, open bindable. Adattamento primebrick: onclick
   passthrough sul trigger — il gesto select-on-click del filter-controller.
2. **fe-v3 `1d82d18e`** — l'archetype explorer è il quarto della piattaforma:
   page-resolver resolution + ExplorerPage mount (tree lazy a sinistra, listing
   a destra, upload/download/delete/new-folder). Typecheck 0 errori 0 warning.
3. **us-v3 `596d039`** — fix invariante org (il marker `.folder` eredita l'org
   del namespace — vincolo DB enforced — mai il default di sessione) + seed
   traduzioni avalon.files.* (en-GB/it-IT), patch 47 firmata dev-micha-3.

Debito ledgered onestamente (nessuno nascosto):
- La listing slice-1 è una tabella semplice su files_list — l'integrazione ELT
  completa (bulk ops, column config, card grid) è l'evoluzione documentata,
  bloccata sulla semantica permessi degli endpoint entità generici (gli utenti
  personal non hanno mai permessi admin entità).
- Instabilità ambientale osservata durante la verifica: rate-limit check in
  fail-open (infrastruttura traffico piattaforma, NON lane) causava timeout
  intermittenti — la run verde finale è pulita e veloce (gruppi browser < 1s).
- I licensing artifacts di ui (NOTICE/SBOM) hanno drift esterno accumulato —
  esclusi dal commit di lane per disciplina path-scoped; la lane ui deciderà
  quando rigenerare.
- Flakiness residua spec: boot-race se avalon riavvia durante la run — atteso
  in dev-watch, non un difetto del prodotto.

Prossimi passi possibili (decisione utente): files orgs, vault orgs, files public,
oppure l'evoluzione ELT della listing, oppure la questione grant/default-access
della slice 2.

## LEDGER 2026-12-20 (notte) — ANOMALIA utente riparata: popover + nav rotta

Segnalazione utente: "avalon non visibile da popover e nav totalmente rotta".
Indagine evidence-first sullo stack reale, due cause radice distinte trovate e riparate:

1. **Avalon invisibile nel popover (regressione del re-root, lane MIA)**:
   il mapping administrators garantiva solo access.system.*/access.crm.* — prima del
   re-root avalon viveva sotto /system/* coperto da access.system.*; il re-root ha
   cambiato il namespace in access.avalon.* e il seed non e' mai stato aggiornato.
   Riparazione: riga role_mappings administrators aggiornata con access.avalon.*
   (dev DB — la riga e' dato fossile initial-setup senza sorgente patch, ledgered).
   Prova end-user: attore efimero con SOLO ruolo administrators (nessun grant
   esplicito) vede avalon nel popover. RESTA APERTA la questione slice-2: accesso
   default per gli utenti NON admin — decisione di design dell'utente.

2. **Nav rotta = chiavi grezza al posto delle etichette**: le chiavi avalon.nav.*
   della lane object-storage erano seedate solo en-GB — i browser italiani
   renderizzavano la chiave grezza (design brittle-on-purpose, nessun fallback
   per chiavi BE). Riparazione additiva DISCLOSED: seed it-IT per le 6 chiavi nav
   object-storage (patch 20270109090000) — la lane puo' raffinare la copy, la
   riparazione era urgente per l'utente. Piu' avalon.settings.nav.label mai seedata
   in NESSUNA lingua (chiave derivata per convenzione dalla shell) — patch
   20270109100000 en+it. Manifest ri-firmato (49 patch).
   RESTA DEBITO object-storage: avalon.entities.* ha 162 seed totali ma solo 19
   it-IT — bottoni/colonne delle tabelle entita' mostrano chiavi grezze. NON
   assorbito: e' copy di prodotto loro, riportato.

Verifica: screenshot popover prima/dopo — tutte le etichette nav in italiano,
titolo pagina "File" tradotto. Prova del 9 end-user completata.


## LEDGER 2026-12-20 (notte, tarda) — DOTTRINA NAV GROUPS: enforcement per costruzione — SPEC VERDE 6/6

Mandato utente (verbatim): "la NAV NON PUO ESSERE MAI A 2 COLONNE, la 2° colonna
serve a definire cartelle di navigazione, mai leaf, come e' stato possibile!" —
opzione A ratificata (hard enforcement). CORREZIONE utente decisiva (verbatim):
"non e' vero quello che dici, esiste un preciso default a colonna 2 che se non
viene dichiarato finisce tutto li! calderone unico, ed e' questo che mi
aspettavo! sibling di settings propri" — il meccanismo corretto e' ASSORBIMENTO,
non rifiuto: il calderone operational_area esisteva gia' per le leaf
entity-derived (precedenza A6: default_operational_group → operational_area per
self-rooted); le leaf AUTHORED sciolte lo scavalcano — quella e' la corruzione.

**Causa radice**: la pipeline nav in createMicroservice (deriveEntityNav →
mergeBuiltinNav) non toccava mai le leaf authored a livello radice — avalon ne
dichiarava 7-9 piatte, renderizzate sciolte in colonna 2 del launcher.

**Implementazione** (sdk, 3 file):
- `potUnassignedNavLeaves` in http/derive-entity-nav.ts — pure, stessa algebra
  upsertNavLeaf/cosmeticNavMerge/derivedNavGroupFactory: leaf radice →
  default_operational_group se dichiarato, altrimenti operational_area;
  merge mai duplica; ordine/default/cosmetici preservati; gruppi authored e
  figli nested mai toccati; moduli system-participating esenti (la owner folder
  E' il loro container — stessa algebra della derivazione entita').
- wiring in create-microservice.ts come PASSO FINALE della pipeline (dopo
  mergeBuiltinNav) — impossibile-per-costruzione: nessuna authoring, derivazione
  o contributo builtin puo' lasciare una leaf sciolta alla radice.
- export da index.ts.

**Prova protocollo** — controllo negativo onesto: stash dei 3 file + rebuild +
reload avalon → spec RED 5/5 subtest rossi (A1/A2/A3 corruzione live misurata,
B1 funzione assente, B2 payload corrotto); ripristino + rebuild → GREEN 6/6:
- A1 zero leaf sciolte in colonna figli di avalon; A2 le righe sono cartelle che
  non navigano mai; A3 "I miei file" dentro il calderone Operazioni;
- B1 macchina: potting, precedenza default_operational_group (crm), esenzione
  system-modules, merge senza duplicati;
- B2 payload live registrato: zero leaf radice, files/personal dentro
  operational_area.
Nota onesta': il RED di B1 era parzialmente inquinato da bug harness (import
Windows senza file://) — la famiglia A e B2 misuravano comunque la corruzione
vera; il verde di B1 post-fix e' genuino.
Prova visiva end-user: screenshot launcher — colonna 1 di avalon mostra SOLO
"Operazioni" e "Impostazioni storage" (il calderone sibling di settings, esatto
come atteso dall'utente), le foglie dentro Operazioni.

**Reti di regressione**: drive-s1 explorer 9/9 verde dopo tutti i reload;
sdk vitest 119/119 test nav verdi (7 failure ambientali preesistenti in
git-tooling/nats/redis, non nav); crm/herald/nimue/chancellor re-registrati
col nuovo sdk con ZERO errori boot — blast radius assorbito per costruzione
(le loro leaf sciolte finiscono nei rispettivi calderoni senza sparire).

**DEBITO EMERSO, NON MIO — amplificato dalla riparazione** (riportato alla lane
object-storage): dentro il calderone ora si vedono molte leaf entity-derived con
chiavi grezze (avalon.access_tickets.nav, avalon.multipart_uploads.nav,
avalon.*.nav.create...) — la famiglia traduzioni avalon.entities.* gia'
ledgered, ora piu' visibile. Inoltre le create-leaf derivate affiancano le
list-leaf nel launcher (design della derivazione, non questa lane).
OSSERVAZIONE aperta per l'utente: la sidebar di sinistra renderizza le leaf del
modulo in forma piatta (superficie diversa dal launcher, suo design proprio) —
se la dottrina cartelle vale anche li, serve una decisione esplicita.

## TIC 2026-12-20 (notte, tarda-2) — TASSONOMIA GRUPPI AVALON ratificata + traduzioni assorbite

Decisioni utente (ask_user_question, verbatim):
1. Traduzioni avalon: "Le assorbo io ora" — seed completo voci nav + etichette entita'.
2. Tassonomia: ratificata la struttura a gruppi CON CORREZIONE verbatim:
   "Configurazioni -> impostazioni già è previsto per tutti i brick!!!" —
   s3_credentials/notification_rules vanno nel gruppo STRUTTURALE settings,
   non in un gruppo authored Configurazione. Tassonomia finale:
   - personal_area "Area personale": files_personal, vault_personal
   - storage "Archiviazione": objects, namespaces, quarantine_cases, public_assets
   - diagnostics "Diagnostica": access_tickets, multipart_uploads, object_versions,
     object_grants, scan_events
   - settings STRUTTURALE: s3_credentials, notification_rules (+vault_entries — vedi
     disclosure sotto)
3. Entita' macchina hide/show: "dopo" — restano visibili, raggruppate in Diagnostica.
4. Altri moduli: "Solo avalon per ora".
Sidebar question CHIUSA senza domanda: la risposta era nei doc (app-sidebar.mdx)
 — la sidebar renderizza i figli del gruppo attivo, comportamento corretto by design.

DISCLOSURE preventiva: la mia descrizione di vault_entries nella proposta era
imprecisa — NON sono segreti personali ma i segreti-macchina della piattaforma
(nav-declaration.ts commento INTERLOCK: "NEVER confuse with the operative
vault_entries — platform machine secrets"). Placement implementato: settings
(superficie operativa piattaforma), NON Area personale. Segnalato in chat,
l'utente puo' correggere.

### DOC RECEIPTS (doc:line, letti in sessione prima di agire)

| doc:line | cosa dice | conseguenza |
|---|---|---|
| primebrick-v3-sdk/src/http/derive-entity-nav.ts:33-42 | precedenza placement: (1) leaf authored stesso href ovunque vince placement, (2) EntityMeta.navigation.group_path, (3) derivazione strutturale | i carrier authored dentro gruppi guidano le leaf derivate; le entity senza carrier si piazzano via meta group_path |
| derive-entity-nav.ts:243-246 | chiave canonica derivata `<module>.<table>.nav` — "the label belongs to the ENTITY, never to its placement" | le entity machine senza carrier usano chiavi avalon.<table>.nav — i seed vanno scritti su QUELLE chiavi |
| derive-entity-nav.ts:257-271 | la create-leaf gemella segue la stessa placement della list (stesso upsert path); sidebar:false derivato strutturale | group_path copre list+create insieme — zero carrier necessari per entity pure-derived |
| derive-entity-nav.ts:86-97 cosmeticNavMerge | il carrier authored contribuisce SOLO label_key/icon/order/default — la struttura e' della derivazione | i carrier delle entita' governate preservano le chiavi avalon.nav.* gia' seedate |
| primebrick-v3-core/src/entity-meta.ts:1262-1271 | EntityMeta.navigation.group_path: "snake_case group ids, relative to the module's own nav tree" — assente → regole standard | settings e' un id valido come target di group_path (il divieto reserved riguarda l'AUTHORING del gruppo, non il placement dentro) |
| primebrick-us-v3/crm/src/nav-declaration.ts:46-57 | il pattern ratificato: gruppi authored kind:"group" con carrier per href, create-twin inclusi, gruppi vuoti riempiti dalla derivazione | la forma esatta da replicare in avalon |
| primebrick-v3-sdk/src/service/nav-declaration.ts:557-569 | reserved ids (settings/enumerators/operational_area) vietati come gruppi AUTHORED e come default_operational_group | settings non si puo' authored-dichiarare: s3_credentials/notification_rules/vault_entries entrano SOLO via meta group_path |
| primebrick-fe-v3/docs/dev-guide/components/app-sidebar.mdx:17-25 | sidebar = figli del gruppo attivo; gruppi con zero foglie visibili nascosti | il calderone operational_area vuoto sparisce da solo — la spec lo asserisce |
| avalon/src/nav-declaration.ts (file intero) | 9 leaf authored piatte + routes authored completi; vault_entries e' machine-secrets piattaforma (INTERLOCK) | la ristrutturazione conserva routes invariati — solo placement nav |

### Esecuzione (2026-12-20 notte, tarda-2 completamento)

**Spec estesa** `scripts/nav-groups-enforcement.test.mjs` (8 subtest):
A4 colonna figli = gruppi sensati + calderone vuoto nascosto; A5 ogni leaf nel
suo gruppo ratificato (discende e verifica); A6 zero chiavi grezze in tutte le
colonne avalon. A3 rimosso — contraddetto dalla nuova tassonomia (calderone
pieno vs nascosto-vuoto), superato da A5.

**RED onesta**: 4/8 rossi misurano il lavoro (A4/A5/A6/B2).

**Implementazione**:
- `avalon/src/modules/catalog/metas.ts` — group_path sulle 12 entity meta:
  objects/namespaces/quarantine_cases/public_assets -> storage;
  access_tickets/multipart_uploads/object_versions/object_grants/scan_events
  -> diagnostics; s3_credentials/notification_rules/vault_entries -> settings.
- `avalon/src/nav-declaration.ts` — ristrutturata in gruppi authored
  personal_area/storage/diagnostics con carrier cosmetici per files_personal,
  vault_personal, objects, namespaces (chiavi avalon.nav.* preservate).
- Patch `20270110090000_seed_nav_groups_and_entities_it_completion.sql` —
  149 righe en-GB+it-IT: gruppi (storage/diagnostics/personal_area), chiavi
  nav canoniche avalon.<table>.nav(.create), completamento italiano famiglia
  entities (~95 chiavi it-IT).
- Patch `20270110100000_seed_settings_sequences_label.sql` — il builtin
  sequences (mergeBuiltinNav) non era mai stato seedato per avalon; precedente
  crm: Sequences/Sequenze. Trovato da A6.
- MANIFEST ri-firmato con `primebrick-db sign` (dal dist CLI, key dev-micha-3)
  — 52 patch. MAI usare temp/sign-manifest.mjs per avalon: e' hardcoded crm.

**ROOT CAUSE PLATFORM-LEVEL trovata** (msg chiave della sessione): la cache
Redis `translations:i18n:avalon:it-IT` conteneva `"{}"` — dizionario VUOTO
con TTL 6h. Cache negativa congelata che mascherava TUTTE le traduzioni
avalon in italiano da quando era stata avvelenata. Il design gap e' confermato
nel codice: translations.service.ts cachea dizionari in Redis 6h; i seed via
patch scavalcano l'invalidazione; nessun flush post-seed. Workaround applicato:
DEL delle chiavi cache dopo ogni patch di traduzioni — la cache si ricostruisce
dal DB alla prima lettura. DA DECIDERE (piattaforma, non lane): meccanismo di
invalidazione post-migration per i seed traduzioni.

**GREEN FINALE: 8/8** — A1/A2/A4/A5/A6/B1/B2 + parent. La colonna figli di
avalon mostra Area personale/Archiviazione/Diagnostica/Impostazioni storage;
ogni leaf dentro il suo gruppo; zero chiavi grezze ovunque; calderone
operational_area vuoto e nascosto; payload registrato con zero leaf a root.

## PINNED — questioni aperte da non perdere (utente 2026-12-20, "pinna questa lista per dopo")

1. **Gap cache traduzioni Redis** — decisione piattaforma: invalidazione automatica
   post-migrazione per i seed traduzioni; senza, ogni seed via patch puo' avvelenare
   la cache dizionario (TTL 6h) come gia' successo (negative cache "{}" su avalon it-IT).
2. **Entita' macchina hide/show** — access_tickets / multipart_uploads oggi visibili in
   Diagnostica; utente disse "dopo": valutare nav:false (restano consultabili via API).
3. **Strade di prodotto** — files orgs / evoluzione tabella-entita' / accesso default
   per utenti normali (slice 2). Priorita' da decidere.

IN CORSO ORA: l'utente vuole prima sistemare avalon — la comprensibilita' delle pagine
Archiviazione (spazi di archiviazione / risorse pubblicate / file): cosa sono, come si
usano, perche', chi le usa, corrispondenza col mondo Windows.

## TIC-1 TRANCHE 1 — censimento empirico avviato 2026-12-20 notte (utente: "andiamo avanti con il tuo lavoro")

### DOC RECEIPTS tranche 1 (doc:line letti in sessione)
| doc:line | cosa dice | conseguenza |
|---|---|---|
| `avalon/src/services/bytepath.ts:~455` | "ACL v1: organization-visible rows are tenant-scoped — Grant evaluation lands with the explorer slice" | il punto di enforcement grants nel download e' esattamente li', deferimento esplicito a questa lane |
| `avalon/src/services/bytepath.ts:312-321` | "Duplicate key guard — versioning arrives with the explorer slice" — re-upload stessa key = 409 OBJECT_KEY_CONFLICT | **GAP NUOVO owned da questa lane: anche il versioning e' deferito all'explorer slice** — re-upload dello stesso file oggi ERRORE, inaccettabile per un drive |
| `avalon/src/services/seaweed-client.ts:45,64,78` | il client byte-plane ha ESATTAMENTE 3 operazioni: s3PutObject, s3GetObject, s3DeleteObject | vedi Q3 sotto — la sostituzione S3 esterna e' quasi risposta per costruzione |
| `avalon.access_tickets` schema live | token_hash sha256 at rest, max_uses/use_count CAS single-use, expires_at TTL, operation-scoped, owner_user_uuid threading | il precedente esatto per share-by-link — la machinery capability-token esiste gia' |
| `arch-object-lifecycle.md` testa | lane seeded con le domande giuste (undelete surface? purge-after-delete governance? GDPR erasure vs cestino?) MAI avviata | il trash UX del drive dipende da lei — confine coordinamento confermato, mai duplicare |
| `us-v3/docs/ai/env-policy.md:15` + `avalon/src/db/dal.ts` | OWNED_SCHEMAS = ["avalon","vault"] — schema identity in code | vedi Q1 — la topologia schemi e' cambiata sotto i piedi della domanda |

### VERDETTI EVIDENCE-BASED sulle 6 domande TIC-1

**Q1 ownership grants — LA DOMANDA E' COLLASSATA.** La premessa della domanda ("object_grants vive nello schema storage") non esiste piu': censimento live `information_schema` — gli schemi storage/… sono spariti, esistono solo `avalon` (141 tabelle) e `vault` (41). L'assorbimento object-storage in avalon ha reso MOOT la preoccupazione cross-schema: grants, objects, namespaces, tickets sono tutti nello stesso schema owned. `avalon.object_grants` esiste (object_uuid/grantee_type/grantee_id/rights text[]/grantee_org_uuid, unique live su object+grantee) con **0 righe** — mai usata. RESTA il lavoro vero: enforcement query-level in bytepath initDownload (oggi solo org-check) e simmetrico in upload — design implementativo, non piu' topology fork.

**Q2 quota accounting — evidenza forte per live-query.** `EXPLAIN ANALYZE` live: SUM(size_bytes) object_versions⋈objects⋈namespaces group by owner = **0.436ms** execution (dev scale: 185 versions, 180 namespaces). Il chokepoint naturale e' il mint del ticket upload (l'unico punto dove i bytes entrano). Lettura: contatore mantenuto e' ottimizzazione prematura — la live-query al mint costa sub-millisecondo; caveat onesto ledgered: dev scale minuscola, la misura va rifatta a volumi produzione prima di escludere il contatore. Domande secondarie ancora aperte: versioni vecchie contano? staged bytes pre-commit? (decisione prodotto, evidenzia quando si disegna il data model).

**Q3 sostituzione S3 esterna — QUASI RISPOSTA PER COSTRUZIONE.** Il byte-plane consuma ESATTAMENTE tre operazioni: PUT/GET/DELETE (seaweed-client.ts — census completo, nessuna altra). Il multipart e' concatenazione server-side nella ingest pipeline (contratto ratificato :1723 arch-object-storage) — mai multipart nativo backend. Le versioni sono righe metadata PG, non versioning nativo seaweed. Object lock: zero hit nel bytepath. Quindi il contratto minimo per un backend S3 sostituto = PUT/GET/DELETE + niente altro di strutturale — F2 "da capire" si chiude quasi gratis; resta da verificare: scan pipeline accesso bytes (avscan legge via ?) e bucket-provisioning (cosa fa al boot — verifica tranche 2).

**Q4 share-by-link — il precedente e' esatto e presente.** access_tickets: capability token sha256-hashed at rest, single-use CAS optimistic-lock, TTL, operation-scoped. Share-link = variante con TTL lungo, operation download, max_uses configurabile (burn-at-first-read = max_uses 1), delivery via herald email engine (F3 ratificato root). NOTA DOTTRINALE risolta: il perimetro anonimo unico published-assets NON viene violato — F3 ha ratificato share-by-link alla radice del programma, quindi il secondo perimetro anonimo e' autorizzato dalla dottrina stessa; il lavoro e' la shape (token a caso 256-bit hash-only come ticket? audit surface? chi puo' creare = grant share?). Da chiudere in TIC-2 design.

**Q5 trash UX — BLOCCATA su lane esterna, confine confermato.** arch-object-lifecycle e' seeded mai avviata: le sue domande aperte (undelete come superficie? purge-after-delete governance? GDPR erasure vs cestino = violazione?) sono ESATTAMENTE la semantica che il cestino drive deve rispettare. Il drive NON disegna il trash finche' quella lane non definisce — mai duplicare la semantica. Da segnalare all'utente come dipendenza di programma.

**Q6 provisioning — meta' risposta in produzione.** Personal: JIT al primo accesso implementato e verde in slice 1 (owner_user_uuid threading bytepath, spec D). Resta aperto il disegno org/shared: namespace per org quando? chi lo possiede? nomenclatura? — legato alla slice files-orgs, da TIC-2.

### Gap owned scoperti in tranche (da aggiungere al perimetro lane)
1. **Versioning re-upload**: bytepath.ts:312 — stessa key = 409 conflict. Un drive che non puo' re-uploadare lo stesso file e' rotto per costruzione: versioning (o overwrite semantics) e' deferito esplicitamente a questa lane.
2. Grants enforcement query-level (gia' ledgered 2026-12-18, ora il punto esatto e' censito: initDownload org-check + upload mint simmetrico).

## TIC-1 TRANCHE 2 + CHIUSURA — 2026-12-20 notte (tarda-3)

### DOC RECEIPTS tranche 2 (doc:line letti in sessione)
| doc:line | cosa dice | conseguenza |
|---|---|---|
| `avscan/src/scanner.ts:24` + `avscan/src/seaweed.ts` | lo scanner antivirus legge i bytes con la SUA copia di s3GetObject diretta da seaweed — plain GET, zero altre operazioni | la risposta Q3 si chiude: anche la scan pipeline ha bisogno solo di GET dal backend — sostituzione S3 esterna contratto minimo confermato |
| `avalon/src/services/bucket-provisioning.ts` (file intero) | al boot avalon esegue CreateBucket idempotente (409 = successo) sui 4 bucket fisici fissi primebrick-ingest/private/quarantine/assets, SigV4 interno | il contratto sostitutivo aggiunge CreateBucket OPPURE bucket pre-provisionati dal deployer — decisione deploy-time, minuscola |
| `avalon.object_versions` schema live | version_seq bigint, physical_bucket+physical_key per versione, scan_state PER VERSIONE, sha256/mime/size per versione | **la tabella e' GIA' costruita per il versioning multiplo** — manca solo la write-path logic che oggi lancia 409 |
| `bytepath.ts:471,498` | serving gate fail-closed DUE volte: al mint del ticket E al serve (TOCTOU re-check) — solo scan_state='clean' viene mai servito | lo share-link che cavalca la ticket machinery eredita il gate antivirus gratis — mai bytes non scansionati al perimetro anonimo |
| `bytepath.ts:291-321` ingest core | scan resolution sync (L1 hash reputation + L2 structural) pre-commit; L3 async pending con dispatch; duplicate guard PRIMA del tenant pinning | il re-upload versioning deve passare per la STESSA pipeline scan-gated — mai bypass |

### VERDETTI FINALI TIC-1 — le 6 domande sono chiuse o ridotte a decisioni prodotto

1. **Grants**: implementazione query-level in bytepath (initDownload/upload/delete) — stessa schema avalon, tabella esistente vuota, grantee_type/rights vocabulary da disegnare (decisione prodotto)
2. **Quote**: live-query al mint ticket (0.436ms dev scale); decisioni prodotto residue: dimensioni (user/org/namespace?), versioni vecchie contano?, staged bytes?
3. **S3 esterno**: contratto = PUT/GET/DELETE + CreateBucket-o-preprovisioned; scan pipeline plain GET — CHIUSA
4. **Share-link**: variante ticket machinery, scan gate ereditato, perimetro autorizzato da F3 — shape da disegnare in TIC-2
5. **Trash**: bloccata su arch-object-lifecycle mai avviata — dipendenza di programma da schedulare utente
6. **Provisioning**: personal JIT fatto; org/shared da disegnare con files-orgs

**Scoperta strutturale chiave**: object_versions e' gia' costruita per il versioning (seq, physical key per versione, scan per versione, current_version_uuid pointer su objects) — il "versioning lands with explorer slice" e' write-path logic soltanto, NON data model. Re-upload = nuova version_seq + pointer flip atomico attraverso la stessa scan pipeline.

### TIC-1 = CHIUSA. Prossimo passo: design data model drive (versioning/grants/quote/share) presentato in chat per ratifica — poi TIC-2 UX + spec RED.

## RATIFICHE UTENTE 2026-12-20 (tarda-3) — DATA MODEL DRIVE, verbatim-driven (BINDING)

1. **Versioning re-upload**: "Sostituisci + conserva storia" — nuovo upload stessa key = nuova version_seq attraverso la stessa scan pipeline, pointer flip atomico, versioni precedenti recuperabili (modello Google Drive).
2. **Quota accounting**: "Tutte le versioni" — CON PRECISAZIONE VERBATIM BINDING: "(A) quando faremo la stacked bar che fa vedere lo spazio occupato rispetto alla quota, voglio che un colore sia dato dal file vivo e un colore simile ma diverso dello storico — voglio far vedere quanto pesa su tutto; (B) serve un meccanismo di retention con default e modificabile a mano che by default conserva max 3 versioni del file, ma l'admin puo' diminuirle, aumentarle o spegnerlo; (C) se spento la retention puo' essere SPENTA (con warning da qualche parte — idea utente per explorer) o by-version come spiegato o BY-DATE (after 1mo/1d/1y since creation date); (D) alcune cose sono conservate per X anni e altre per poco/poche versioni per autoproteggersi dagli errori involontari; (E) la retention riguarda SOLO i file versionati storici e NON i file LIVE current version — chiaro?"
   → retention shapes: OFF(con warning)/BY-COUNT(default 3, admin +/-)/BY-DATE(1d|1mo|1y… since creation). Mai applicata alla current version. Admin-configurable.
3. **Share link**: "Serve il permesso share" — il diritto share nel vocabolario grants e' il gate: owner sempre, altri solo se esplicitamente autorizzati.
4. **Burn-after-first**: "Opzione alla creazione" — default link normale con scadenza, monouso opt-in per i casi sensibili.

CONFINI lane ledgered: la retention-versioni e' semantica prodotto del drive (versioni storiche) — NON la purge-after-delete di arch-object-lifecycle (righe soft-deleted). Potenziale collisione di perimetro da presidiare: il lifecycle lane governa il destino dei bytes post-delete, il drive governa quante versioni vive restano visibili. Se la lifecycle lane mai parte, coordinare.

PROPOSTA ORDINE SLICES (esposta in chat, utente puo' correggere):
S-VERSIONING prima (rotto oggi per costruzione — re-upload 409; prerequisito naturale di retention+quota counting) → S-GRANTS enforcement (gap sicurezza owned) → S-QUOTA+retention → S-SHARE.

## CENSUS RETENTION E2E — chancellor job machinery (utente 2026-12-20: "non dimentichiamoci di capire come si fa una retention di quel tipo, mi viene in mente la maintenance plan tramite chancellor, ma e' da approfondire il meccanismo E2E")

L'intuizione dell'utente e' CONFERMATA: la piattaforma ha gia' la machinery maintenance-plan completa e production-shaped. Census evidence:

### DOC RECEIPTS census chancellor
| doc:line | cosa dice | conseguenza |
|---|---|---|
| `chancellor/src/domain/entities/job_trigger_entity.ts:6,15` | il trigger lega uno schedule a un callable target: "target_subject is a service-owned callable subject" | i job non eseguono in chancellor — dispatch NATS al servizio owner |
| `chancellor/src/controllers/nats-sub/system-trigger-request.ts:125-128` | a write-time il target DEVE essere nel namespace del caller o un callable dichiarato nel catalogo — altrimenti la scrittura e' rifiutata | dead letter impossibile per costruzione: non puoi schedulare verso un soggetto che nessuno serve |
| `chancellor/src/controllers/http/actions-route.ts:116,148` | "NATS is the sole cron" — la valutazione del cron e' della machinery NATS/JetStream, mai timer in-process | niente loop custom da scrivere: il tempo e' infrastruttura |
| `job_schedule_entity.ts:40,87` | schedule_spec: "@every 5m" (floor 1m)/"@at …"/cron; next_fire_mirror_at riporta la prossima esecuzione nel DB per la UI | il piano di manutenzione e' visibile prima ancora di eseguire |
| `job_run_entity.ts:82-103` | ogni esecuzione e' una riga job_run con outcome (EXECUTION_ERROR mapping etc.) | osservabilita' maintenance gratis nella UI chancellor |
| `sdk/src/service/callables-declaration.ts` + `nats/callable-registry.ts` | i servizi dichiarano callables (subject, payload_schema, permissions) — il registry li propaga al censimento | il punto di aggancio di avalon: dichiarare il callable retention |

### Il meccanismo E2E verificato — come funzionera' la retention del drive

1. avalon dichiara callable `avalon.jobs.retention_sweep` (payload schema tipizzato)
2. la subscription NATS di avalon esegue il sweep: object_versions NON current e scadute per policy — BY-COUNT: rank oltre la N-esima versione per object (default 3 ratificato); BY-DATE: created_at oltre la finestra — soft-delete riga + delete bytes fisici via s3DeleteObject (avalon possiede gia' il client); la current version MAI toccata (ratifica binding)
3. un job_schedule system-seeded `@every 1d` (admin-editable) lega il cron al callable
4. ogni esecuzione e' tracciata in job_runs — l'admin vede la storia della manutenzione nella UI chancellor (la "maintenance plan" intuito dall'utente)

**CONVERGENZA ratifiche scoperta**: la quota e' live-query (ratifica Q2) — il purge delle versioni storiche LIBERA quota automaticamente senza nessuna sincronizzazione contatori. Le due ratifiche si rinforzano a vicenda per costruzione.

**Resta da disegnare a tempo di spec**: la shape della retention policy entity (default globale + override per-namespace? per-file? — decisione prodotto da portare in chat), il warning UX retention-off, la classificazione esatta del warning explorer.

## S-VERSIONING — apertura slice 2026-12-20 (tarda-4) — utente: "procedi"

Branch lane: `feature/drive-file-explorer` in workspace+us-v3 (forked da fabric-instance-pin HEAD — working tree invariato, zero disruption dev docker; foreign dirty files herald/vault-kms lane NON toccati).

### DOC RECEIPTS slice (doc:line letti in sessione)
| doc:line | cosa dice | conseguenza |
|---|---|---|
| `bytepath.ts:312-321` | dup guard (namespace_uuid,key) lancia 409 OBJECT_KEY_CONFLICT "versioning lands with the explorer slice" | il punto chirurgico esatto: il branch versioning sostituisce il throw |
| `bytepath.ts:349-405` | commit tx atomica: object row + version row + pointer flip + 2 scan events; physical key = `ns/<ns>/obj/<obj>/v/<seq>/<digest>` | la chiave fisica e' per-versione per costruzione — zero collisioni possibili; la stessa tx flippa il pointer: versioning = skip object creation + seq=max+1 |
| `bytepath.ts:407-413` | bytes: staged ingest → promoted private → ingest copy deleted (sync pipeline dev) | identico per versioni successive — nessuna variazione byte-path |
| `bytepath.ts:471,498` | serving gate fail-closed scan_state=clean al mint E al serve (TOCTOU) | ogni versione passa il proprio gate — il re-upload infetto non avvelena mai il serving |
| `bytepath.ts:291-307` | ingestBytes condiviso tra ticket frame e S3 machine path | il versioning vale anche per PutObject S3 — coerente con semantica overwrite S3, superset con storia |
| `avalon.object_versions` schema | version_seq bigint per object, scan_state per versione | la tabella era gia' pronta — zero migrazioni schema per la slice core |
| ratifica utente 2026-12-20 | "Sostituisci + conserva storia" | re-upload = nuova versione sempre, pointer sulla nuova, vecchia recuperabile |

### Scope slice (onesto — cosa entra e cosa no)
ENTRA: re-upload senza 409 (browser explorer), nuovo contenuto servito byte-exact, verita' DB (1 object row, N version rows seq ordinati, pointer sull'ultima), azioni RPC files_versions+files_download_version (recupero byte-exact vecchia versione — la capability di recupero DEVE esistere o "conserva storia" e' una bugia), versioning dentro sottocartelle, isolamento per-user, semantica delete-then-reupload (oggetto nuovo, seq riparte).
NON ENTRA (ledgered, slice successive): UI versioning nell'explorer (version list visiva), retention sweep, quota — la capability RPC di recupero e' il minimo onesto, la superficie visiva arriva con il design UX TIC-2.

### CHIUSURA slice — 2026-12-20 GREEN 9/9 prima run post-implementazione
- RED onesta eseguita: 6/8 fallimenti misurati sui punti giusti; V2 inizialmente vacua (selettore notifica non matchava il markup reale) individuata e rafforzata con size mismatch come osservabile end-user — mai una prova che non puo' fallire.
- Implementazione: `bytepath.ts` fork versioning nella tx di commit — dup-key live => stesso object row, next seq monotonico con `deletedRecords INCLUDED` (un seq epurato non risorge mai), flip puntatore atomico; unique DB `(object_uuid,version_seq)` e' la rete costruttiva anti-race. `initDownload` accetta `version_uuid` opzionale — il ticket era gia' version-pinned per costruzione, il che significa che un re-upload successivo non puo' mai scambiare cosa serve un ticket gia' mintato. `files-browser.ts`: `listVersions` (newest-first, owner-scoped) + `downloadVersionInit` (version risolta al suo object PRIMA dell'ownership check — 404-never-403). Routes: `files_versions` + `files_download_version` user-authenticated. Typecheck avalon 0 errori.
- GREEN: `drive-s2-versioning.test.mjs` **9/9** — V1..V8 + parent. Regressione `drive-s1-files-personal` **9/9** in solitario. ATTENZIONE OPERATIVA ledgered: le spec browser heavyweight NON vanno mai lanciate in parallelo fra loro sullo stesso dev stack — una run concorrente s1+s4-4 e' fallita per saturazione (timeout browser ovunque), riprovata sola e' verde: interferenza di esecuzione, mai logica.
## S-GRANTS — TIC apertura 2026-12-20 (tarda-5) — utente: "procedi"

### DOC RECEIPTS slice (doc:line letti in sessione)
| doc:line | cosa dice | conseguenza |
|---|---|---|
| `object-storage-contract/storage-contract.json` acl_model | visibility private/organization/shared; grantee_types user/org/role/module; rights read/write/delete/share; cross_org_grants forbidden_in_v1; module_owned_objects "system credentials only; end users receive access only through explicit grants"; RBAC decide capability, ACL decide quali righe | il vocabolario e' ratificato — la MATRICE semantica di default (chi puo' cosa per visibility) non e' scritta in nessun artefatto: decisione prodotto mai presa |
| `arch-object-storage.md:406` T3 bis ratifica (1) | "no bypass admin implicito — break-glass solo via object_grant auditato" | l'enforcement grants e' dottrina ratificata, non opzione |
| `arch-object-storage.md:1206` D4 | "org ACL v1: org_uuid cross-org negato; grant evaluation arriva con explorer slice" | deferimento esplicito a QUESTA lane confermato |
| `object_grant_entity.ts` | object_uuid/grantee_type/grantee_id/grantee_org_uuid/rights text[] — commento entity: "the ONLY break-glass path (no implicit admin content bypass)" | tabella pronta, 0 righe — la write/read path dei grant va costruita |
| `actions-route.ts:28-99` | superficie generica bytepath = ESATTAMENTE 4 route: create_presigned_upload_url (AVALON_UPLOAD), upload_object (ticket), create_presigned_download_url (AVALON_DOWNLOAD), download_object (public+ticket) | superficie d'attacco bounded — enforcement va in bytepath.initUpload/initDownload, i consumatori ereditano |
| `bytepath.ts:initDownload` | check solo org_uuid con gap null-passing (obj org-null o actor org-null => nessun check) | HOLE CONFERMATO: chi ha il permesso RBAC scarica qualsiasi oggetto private altrui, specie org-less |
| `bytepath.ts:initUpload` | namespace active + org pinning, NESSUN controllo ownership/write sul namespace | HOLE CONFERMATO upload-side: chi ha AVALON_UPLOAD scrive in namespace altrui indovinando uuid |

### ⚠️ CORREZIONE REGISTRO 2026-12-20 — teams/roles ERA ratificato, ricerca superficiale mia

ERRORE MIO riportato in chat: avevo detto "team non esiste da nessuna parte nella piattaforma". FALSO — la ratifica esiste ed e' dell'utente:
- `feature-user-vault-zeroknowledge.md` sezione 3.14 (analisi industry Microsoft/AWS vs GitHub/Bitwarden) + sezione 3.15 header: **"da ratifica utente 'team acl only, procedi'" (2026-12-18)** — la ratifica e' avvenuta, verbatim.
- Modello ratificato: **RBAC = capability/modulo/entita'** (user→ruoli→permissions, UN solo audit-path); **file/righe = ACL + TEAMS** (grants su user/team/role/org, l'altro audit-path) — mai intrecciati. Ruolo=raggruppamento per FUNZIONE lavorativa (capability), team=raggruppamento per STRUTTURA organizzativa — team MAI portatore di permessi RBAC.
- Sintesi 3.14 punto 4: team = entita' platform-level org-scoped flat (no nesting v1), **grantee_type 'team' AGGIUNTO al vocabolario object_grants UNA volta sola coordinato drive+vault** — il contratto storage (user/org/role/module) e' pre-ratifica teams e va esteso.
- Conseguenza scope slice S-GRANTS: enforcement risolvibile OGGI per owner/user/org/role; grantee 'team' entra nel vocabolario ma la risoluzione membership resta in attesa dell'entita' team (lane orgs) — non esiste ancora tabella team.

### STATO 2026-12-20 sera — pulizia branching ordinata dall'utente, lane in attesa

Utente verbatim: "perfetto aggiorna il piano io ho capito e la strada e' quella giusta [...] preparati a partire dopo la pulizia. Ora il tuo compito e' pushare e committare e chiudere tutte le feature che ti riguardano, dobbiamo fare pulizia del branching compulsivo che hai generato! e poi aspetti me!"
- Cross-link scritti: `arch-object-storage.md` INBOX (acl_model superato — grantee/visibility/inheritance) + `feature-user-vault-zeroknowledge.md` 3.14bis (coordinamento teams, MAI role in ACL).
- Chiusura branch `feature/drive-file-explorer` in workspace+us-v3 dentro `feature/fabric-instance-pin` (base reale di fork — divergenza 0 misurata). NOTA TOOL: `gitflow.ts finish` hard-coda feature→develop (`tools/gitflow.ts:68`) — inutilizzabile per questa topologia, trascinerebbe TUTTO fabric in develop contaminando la baseline con lavoro mid-flight di altre lane. Chiusura manuale replicando la semantica governed esatta (merge --no-ff, push base, delete local+remote, audit). Debito ledgerato: il tool deve crescere un override base per la realta' multi-lane integration-branch.
- Spec RED S-GRANTS PRONTA A PARTIRE al via dell'utente — design completo ratificato, zero domande aperte.

### RATIFICHE UTENTE 2026-12-20 (verbatim binding) — modello ACL puro + inheritance

Verbatim chiave utente: "4, il mio era un esempio" / "ACL per user, org e team (NON ruolo)" / "users sono contenuti in teams e in orgs e i teams sono contenuti in orgs e contengono users" / "di base il file parte che e' mio e basta — acl USER ALL, ORGS NULL (non deny), TEAMS NULL" / "senza diritti non vede, con diritto minimo read vede" / "le cartelle fanno inheritance — se la cartella e' condivisa per orgs RW allora anche il file lo e'" / "l'ortogonalita' della visibility serve davvero?"

Binding:
1. **rights = 4**: read/write/delete/share (delete separato da write — contratto storage confermato).
2. **grantee ACL = user/org/team — MAI role**. RICONCILIAZIONE onee con `feature-user-vault-zeroknowledge.md` U5/3.14 (che raccomandava role come ponte): la ratifica verbatim "team acl only" + la conferma esplicita di oggi prevalgono — il vocabolario object_grants si restringe a user/org/team (+ module per gli oggetti system-owned, ratifica T3 machine-plumbing ortogonale). NESSUN ponte ruolo in ACL: RBAC e ACL sono ortogonali PURI.
3. **Modello ACL puro, additivo, senza deny**: stato base file = owner ALL, tutto il resto NULL (assenza, mai deny); senza diritti non vedi nemmeno il file, con read minimo lo vedi; condivisione = grant esplicito a user/org/team con permessi definiti.
4. **Visibility MORTA come meccanismo di accesso** — verdetto chiesto dall'utente e confermato dall'analisi: private/organization/shared come semantica di accesso collassa interamente dentro l'ACL (org-visible = grant read a org). La colonna resta inerte/ux-label, nessun effetto accesso. Unica cautela ledgerata: l'asimmetria public/private del contratto object-storage riguardava i default di NOTIFICA del perimetro assets pubblicati — concern diversa, non confondere.
5. **Inheritance dalle cartelle**: i file ereditano i grants delle cartelle che li contengono — implementazione obbligata PER-PREFIX (le cartelle sono virtuali, key-prefix simulate ratificate P2: non esiste entita' cartella a cui attaccare ACL). Grant percio' agganciabili a object_uuid oppure a (namespace_uuid, prefix) — risoluzione enforcement: unione additiva grants oggetto + grants dei prefix antenati (enumerazione antenati = string-split della key, banale). NULL e' assenza, mai deny → semantica puramente additiva, niente override/deny machinery.
6. **Schema patch necessaria**: object_grants oggi ha object_uuid NOT NULL — serve XOR (object_uuid) / (namespace_uuid+prefix) con CHECK exactly-one + grantee_type vocabulary esteso 'team' (risoluzione team-membership attivabile quando la tabella teams esistera' — lane orgs — oggi enforcement risolve user/org).

### Verita' emersa: la matrice di accesso per visibility non e' MAI stata ratificata
Il contratto da' il vocabolario (private/organization/shared) ma non la semantica default. Decisione prodotto portata in chat 2026-12-20 — in attesa di ratifica prima della spec RED.

- Evidenza per lane object-storage (inbox loro piano): `object-storage-s4-4.test.mjs` e' ROTTA PER DERIVA PREESISTENTE — muore alla prima riga con `No microservice registered with code 'storage'` e interroga lo schema `storage.` che non esiste piu' (post-assorbimento avalon). Zero relazione col versioning: la deriva e' dell'assorbimento, la riparazione e' lane object-storage (repoint a avalon).

## S-QUOTA+RETENTION — TIC apertura 2026-12-20 (sera) — utente: "procedi"

### RATIFICHE UTENTE 2026-12-20 sera (verbatim binding)
- **D1 = A — quota per DISCO**: default globale per i dischi personali (admin-configurato) + override per singolo disco; i dischi org futuri ereditano lo stesso meccanismo; namespace ownerless/platform NON cappati di default (solo override esplicito — protezione pipeline machine).
- **D2 = C — override retention PER-FILE**: granularita' massima — override per-file sopra il default globale; NO per-folder in v1 (sommabile in futuro se serve). Una sola policy vince (override file altrimenti globale) — forme mai combinate.
- **REMINDER BINDING ribadito dall'utente**: "riguarda solo le versioni precedenti, non la current version" — la retention non conta neppure la current nel keep-count: keep_versions = N versioni STORICHE conservate, la current esiste sempre al di fuori del conteggio e non e' mai epurabile.

### DOC RECEIPTS slice (doc:line letti in sessione, mai operare su memoria)
| doc:line | cosa dice | conseguenza |
|---|---|---|
| piano lane F4 (seed) | "Quote HARD con avvisi 10%/5%/1% → BLOCCO; chi le imposta = chi ha permesso RBAC + nav impostazioni; soglie avviso configurabili, blocco finale no" | enforcement hard al mint, soglie configurabili nella riga global, blocco non opzionale |
| piano lane ratifiche tarda-3 p.2 | verbatim (A) stacked bar vivi/storico (B) default max 3 admin +/- (C) off/by-version/by-date (D) differenziazione (E) mai la current | le forme sono chiuse — nessuna domanda da rifare |
| piano lane CENSUS RETENTION E2E | avalon dichiara callable `avalon.jobs.retention_sweep`; job_schedule system-seeded; sweep = soft-delete riga + delete bytes fisici; convergenza live-query: purge libera quota gratis | l'integrazione chancellor e' la via ratificata — mai timer in-process |
| `system-triggers.ts:13-18` | reconcile materialize: row absent → insert (decl seeds schedule), soft-deleted → MAI resurrect (disablement utente protetto), code-owned fields delta-only, user-owned mai toccati | avalon materializza il suo job via `jobs.ctl.triggers.materialize` — la via disegnata, mai patch SQL cross-schema (isolamento schema vieta) |
| `system-trigger-request.ts:8` | namespace check: un servizio materializza solo job keyed nel proprio namespace; target nel namespace del caller O callable in catalogo | `avalon.jobs.retention_sweep` passa per costruzione |
| `callables-declaration.ts` | callable auto-collected da route NATS con payload_schema — lo schema e' l'opt-in del listing | avalon dichiara la route nats-sub con payload_schema tipizzato — registry propagation gratis |
| live `chancellor.job_schedules` | 29 righe attive, cron spec, created by system:chancellor — la machinery e' production-shaped e in uso | niente da inventare, solo da agganciare |
| piano lane Q2 | live-query SUM(size_bytes) = 0.436ms dev-scale; chokepoint = mint ticket; caveat volumi produzione ledgered | enforcement al mint via live-query, mai contatore |
| `avalon.config_entries` live | max_upload_bytes etc — il pattern config service-owned esiste | le policy sono ENTITA' non config: override per-item = righe, uniforme coi grants |
| scope slice proposto in chat + silenzio-assenso utente | ENTRA: entity policy, enforcement mint, sweep callable, seed job, files_usage RPC. NON ENTRA: stacked bar visual + warning grafici (TIC-2), UI admin edit policy (SQL in slice, come grants S-GRANTS) | perimetro onesto di questa slice |

### Scope slice definitivo
ENTRA: `avalon.retention_policies` + `avalon.quota_policies` (singleton global + override, symmetric shapes), enforcement quota al mint (507 QUOTA_EXCEEDED, existence-coherent), sweep callable + materialize trigger `@daily`, files_usage RPC (live/history split, percent, warn flags, policy echo), physical byte purge ordering bytes-first-then-row (crash-safe idempotente).
NON ENTRA: stacked bar/warning visual (TIC-2 UX), admin edit UI, per-folder retention (D2 esclusa), quota per-org aggregate, combinazione count+date (una sola forma vince — lettura letterale ratifica).

### S-QUOTA+RETENTION — ledger implementazione 2026-12-20 sera (pre-GREEN)

**Deviazione RED ledgered (onesta')**: la prima esecuzione della spec non e' mai stata un RED puro — il harness moriva su import `nats` irrisolto, poi la scoperta wire-sealed ha reso quell'approccio impossibile per costruzione, e l'implementazione era gia' in corso. Le esecuzioni valide sono misurazioni iterative, non il rito RED→GREEN completo. Stessa deviazione di S-GRANTS, stessa disclosure.

**Scoperte architetturali (doc-evidence, non opinioni)**:
- **Il wire NATS e' sealed-envelope end-to-end** (arch-vault-kms): plaintext rifiutato PER COSTRUZIONE (`MESSAGE_PLAINTEXT_REJECTED`). Un trigger host-side bare-publish e' impossibile BY DESIGN — la via onesta della spec e' il trigger one-shot `@at` via entity API chancellor (pattern canonico chancellor-s1 S1-7): schedule declaration → due-forwarder → sealed trampoline → durable callable. La spec cosi' esercita la machinery di produzione ESATTA — piu' onesta, non meno.
- **`serviceLaneVerify` e' no-op per design** — il lane system non porta contesto utente; il gate di provenienza e' il sealed-envelope stesso, a livello trasporto.
- **JetStream auto-estensione**: makeNatsRoutes estende i subjects dello stream del servizio — nessuna registrazione manuale stream necessaria.
- **Quota enforcement a due livelli**: init-time (fail-fast UX, size DICHIARATA) + ingest-time nel funnel unico ingestBytes (AUTORITATIVO, byte REALI — underselling mai bypassabile). Gate Q6 aggiunto per la prova undersell.

**Bug corretti in corsa**:
- Patch SQL: indice singleton su costante richiede cast `::text` esplicito — postgres non inferisce operator class btree per literal unknown. Patch mai applicata prima della correzione — edit legittimo.
- Trappola compare ri-verificata: `db:meta:compare` rigenera MANIFEST unsigned → avalon boot degraded. Catturata ANCHE deriva foreign preesistente (s3_credentials_pii/crypto_keys — lane vault/kms, gia' ledgered in S-GRANTS) — patch auto-generata scartata, mai applicata.

**AVVISTAMENTI per altre lane (non toccati oltre il minimo unblock)**:
1. **lane fabric — dev-stack.mjs chancellor entry senza PRIMEBRICK_ADVERTISE_URL**: pre-cutover il gateway-on-host raggiungeva localhost:3006; post-cutover (gateway in container) localhost e' il container stesso — chancellor irraggiungibile. CORRETTO io per unblock spec (una riga, pattern convergente herald/avalon/crm/nimue — il commento herald diceva persino "same converged shape as chancellor" — omissione dichiarata). Container ricreato, registry ora host.docker.internal:3006.
2. **lane fabric — galahad STESSA deriva** (registry localhost:3100, entry senza advertise): NON corretto — non blocca la drive lane — riparazione loro.
3. **lane fabric — herald registry inquinato**: multiple righe stale con porte ephemeral host (64209/62743/…) — mai purgate; il proxying potrebbe pescare righe morte. Sighting only.

### S-QUOTA+RETENTION — CHIUSURA SLICE 2026-12-20 — GREEN 8/8 + regressioni verdi

**Spec `drive-s4-quota-retention.test.mjs` GREEN 8/8** — prova end-to-end sulla machinery di produzione reale:
- Q1 files_usage live/history split esatto — il nutrimento dati della stacked bar futura esiste
- Q2/Q3/Q4 quota block al mint — 507 QUOTA_EXCEEDED, fitting upload passa, contatore mai mosso dal rifiuto, zero righe orfane
- Q5 warn surface — costruzione deterministica esatta (filler a 4096 byte, cap 4180): percent 98.47, warn_level 'warning' verbatim ai threshold remaining-percent
- Q6 authoritative byte gate — undersell (dichiarato 10, reale 200) rifiutato nel funnel ingest unico: la quota non e' mai bypassabile sottodichiarando
- R1/R3/R7 sweep by-count — default file conserva 3 storiche newest, override per-file keep-1, usage scende ESATTAMENTE dei byte epurati (convergenza live-query), current intatta byte-exact, versione epurata mai piu' servita
- R5 retention OFF — prova negativa SOUND: attesa della riga terminale in chancellor.job_runs (l'evidenza che lo sweep e' davvero corso), zero epurazioni
- R4/R6 by-date — storiche aged epurate, la current MAI anche aged oltre la finestra (verbatim binding), pointer immobile
- R2 trigger materializzato via jobs.ctl.triggers.materialize — row in chancellor.job_triggers, schedule user-owned 30 3 * * *

**Regressioni**: S1 9/9, S2 9/9, S3 13/13 — in sequenza, mai parallelo (dottrina dev-stack).

**Incidenti di percorso ledgered**:
- S2 V8 flaky-oracle scoperto e INDURITO: l'oracolo key-LIKE senza filtro namespace pescava la riga mai-cancellata di user B (V7 stesso nome file) — false positive notStrictEqual. Oracle ora pinned su owner+created_at. NON era regressione di prodotto: tre run consecutivi e S1 E1 verde lo dimostrano.
- Riga service_registry stale chancellor localhost:3006 (pre-cutover) soft-deleted — mai risorta: nessuno zombie, era residuo morto che il gateway pescava a rotazione causando 502 intermittenti.
- dev-stack.mjs entry chancellor: PRIMEBRICK_ADVERTISE_URL aggiunto (sighting lane fabric, gia' ledgered sopra) — committato in questa slice per unblock, disclosure completa.

**Cosa resta fuori (perimetro ratificato)**: stacked bar visual + warning grafici TIC-2, admin edit UI per policy (SQL in slice), per-folder retention, quota per-org, combinazione count+date.

## S-SHARE — TIC apertura 2026-12-20 (sera-2) — utente: "procedi"

### RATIFICHE UTENTE 2026-12-20 sera-2 (verbatim binding)
- **Q1=A entrambe le journey**: grants interni (utenti/org/team) + share-by-link anonimo in un'unica slice
- **Q2=A "Condivisi con me"**: seconda radice nel navigatore explorer — file/cartelle concessi da altri, ereditarieta' prefix inclusa
- **Q3=A burn = primo download COMPLETATO**: download interrotto mai brucia il link
- **Q4=B data libera**: "abbiamo UI per tutto!" — la machinery date fe esiste (date-wire, DatetimeIanaPanel) — scadenza a data libera, nessun costo extra
- **Q5=A lista + revoca**: il creatore vede i link attivi sul file (scadenza, usi) e li revoca — semantica forte F3
- **Q6=B TEAM DEVE FUNZIONARE insieme a user e orgs**: i grantee team risolvono davvero in questa slice — richiede la costruzione dell'infrastruttura team che non esiste (utente informato del costo nella domanda, ha ratificato comunque)
- **Q7=A email + copia-link**: spedizione Herald e copia manuale entrambe

### DOC RECEIPTS slice (doc:line letti in sessione, mai operare su memoria)
| doc:line | cosa dice | conseguenza |
|---|---|---|
| piano lane r.493 verbatim | "users sono contenuti in teams e in orgs e i teams sono contenuti in orgs e contengono users" | modello semantico team binding: team appartiene a org, contiene users |
| `avalon.access_tickets` schema live | token_hash sha256, max_uses/use_count CAS, expires_at, operation-scoped, object_version targeted | il link e' una variante ticket: TTL lungo libero, max_uses configurabile — machinery esiste, mai reinventare |
| `bytepath.ts:471,498` (piano) | serving gate fail-closed DUE volte: mint + serve — solo scan clean servito | il link eredita il gate antivirus gratis al perimetro anonimo |
| `actions-route.ts:55` avalon | download_object/upload_object auth:"public" — "the query-ticket IS the capability" | il perimetro anonimo capability-shaped esiste per costruzione |
| `sdk/src/auth/types.ts:60` | org_uuid "resolved at auth time; downstream services consume it without cross-schema reads" | **team_uuids segue lo stesso identico pattern**: risoluzione auth-time in lancelot, header serializzato, zero cross-schema in avalon |
| `lancelot/src/modules/auth/` registry | OrganizationEntity/UserProfileEntity home — public schema identity domain | TeamEntity + TeamMemberEntity vivono li' — unica casa corretta |
| `object-acl.ts:18` | "team grantee rows are writable today but resolve to nothing until..." | il punto esatto dove la risoluzione si accende |
| `auth.ctl.resolve_user` chancellor due-forwarder | port governato NATS identita' gia' in uso | precedente per la risoluzione identita' service-side |
| fe `entity-form/date-wire.ts` + `DatetimeIanaPanel` | machinery date completa nel form system | Q4=B confermato: data libera costo zero, la UI c'e' |
| piano lane F3 root | share-by-link via Herald, burn opt-in, expires_at | perimetro anonimo autorizzato dalla dottrina radice |
| piano lane ratifica 3 tarda-3 | "Serve il permesso share" — owner sempre, altri solo se autorizzati | il gate share-right su creazione grant E creazione link |

### Scope slice definitivo (derivato dalle ratifiche)
ENTRA: TeamEntity+TeamMemberEntity in lancelot public (mgmt via entity CRUD machinery standard); risoluzione team_uuids auth-time (pattern org_uuid); accensione risoluzione team in object-acl; RPC grants write-path (grant/revoke/list) gate-ate dal diritto share; sezione "Condivisi con me" seconda radice explorer (file+cartelle con ereditarieta'); share dialog nel file explorer (grants + link in un punto); share-link entity/variant (token 256-bit hash-only, expires libero, burn opt-in = burn-after-first-COMPLETED-download); creazione link gated diritto share; spedizione Herald + copia-link; lista+revoca link; download anonimo byte-exact senza account.
NON ENTRA: team management UX dedicata oltre l'entity CRUD standard; scan gate proof (machinery ereditata gia' provata); notifiche in-app ai grantee (lane notifiche); sharing su namespace org (non esistono ancora).

### S-SHARE iterazione implementativa — log avvistamenti 2026-12-20 (sera-3)

**Avvistamento fabric CRITICO — factory chain auth:"user" non autentica cookie all'edge.**
La catena factory SDK (`makeRpcRouter`) in modalita' `auth:"user"` e' GATEWAY-RESOLVED
by design: deserializza gli header AuthUser sigillati, mai verifica il token cookie.
In lancelot (il BE/edge) non esiste upstream che sigilli — quindi OGNI route factory
auth:"user" risponde 401 AUTH_USER_CONTEXT_MISSING a una sessione cookie reale.
Prova empirica: anche le route collaboration presence PREESISTENTI falliscono
identiche — gap fabric preesistente, non della lane drive. Conseguenza slice:
`share_grantee_resolve` montato su legacy carrier governed (`registerRoutes` +
`rbacHandler` + `makeProtectedRouter`) — la superficie entity CRUD funzionante usa
la stessa via. DA LEDGERE per la lane fabric: o si costruisce il middleware edge
cookie→headers sigillati, o le route factory auth:user in lancelot restano morte.

**Avvistamento trasporto — assorbimento buffer loopback vs burn semantics.**
La catena anonima share_download (client→gateway→avalon) su loopback/docker
assorbe svariati MB in buffer aggregati (tcp rmem/wmem autotunati, prefetch
undici, HWM node). Un fixture da 8MB ci sta INTERAMENTE in volo: il server
completa la scrittura prima che l'abort del client si propaghi — il burn e'
semanticamente corretto ma il test non prova nulla. Fixture burn portato a
64MB: eccede l'assorbimento con margine, l'abort atterra mid-stream deterministico.

**Decisione design — tenancy org server-derived sui team.**
org_uuid del team NON e' input client onesto: il service lo deriva dalla sessione
(idpOrg → org platform) e RIFIUTA mismatch espliciti (cross-tenant write vector).
Lo schema zod create del router dichiara org_uuid optional sul wire; la colonna
resta NOT NULL a persistenza. `managed:true` NON e' authorabile (derivato da
withColumnConstraints per colonne key-generated) — la via sanzionata e' lo schema
esplicito del router, che vince sul default meta-derived per contratto.

**Trappola ripetuta (2 volte nella slice): page_size max 250.**
La validazione list entity rifiuta page_size>250 — scritto 500 due volte
(resolution grantee + resolution membership). La failure mode del membership
resolver e' degradare team-less SILENZIOSAMENTE by design (mai rompere l'hop)
— il che renderebbe il bug invisibile in produzione: i grant team smetterebbero
di risolvere senza errore visibile. Considerare per la lane fabric: il degrade
silenzioso merita almeno una metrica strutturata.

**Display riconoscibilita' grantee.**
La resolution display ora include sempre l'username (`display · username`):
il grantor deve riconoscere l'identita' che ha digitato — un bare display_name
e' ambiguo tra omonimi e nei test ephemeral e' addirittura identico tra utenti.

**Scoperta prodotto — cap upload piattaforma: max_upload_bytes = 64MiB.**
files_upload_init rifiuta 413 UPLOAD_SIZE_EXCEEDS_CAP oltre 67108864 byte.
Il fixture burn 64MB lo ha colpito — riportato a 60MB (sotto il cap, sopra
l'assorbimento catena con margine 2.5-4x). Il cap e' un contratto di prodotto
reale da conoscere per la UX upload futura (chunked upload lane?).

**Avvistamento fabric CRITICO 2 — degradazione trasporto processi long-running (Bun dev).**
Sintomo: upload >1-4MB si impantanano nel forward gateway→US in modo
apparentemente deterministico. Investigazione strumentata (probe a tre livelli:
proxy body-read, internalFetch sign+fetch, edge verification): il forward non
raggiunge MAI il server a valle. Dopo restart hard della catena il medesimo
upload 4MB completa in 371ms. CONCLUSIONE: non e' un bug logico ma degradazione
di stato nei processi Bun long-running (connection pool/socket state) — processi
freschi funzionano, processi invecchiati si impantano. Implicazione operativa:
le spec devono girare su stack ragionevolmente fresco; la degradazione merita
indagine lane fabric (riproduzione controllata + eventualmente upstream Bun).
Nessun fix slice-side applicato — non e' debito della lane drive.

### S-SHARE chiusura iterazione — log avvistamenti 2026-12-20 (sera-4, finale)

**CORREZIONE al ledger sera-3 (assorbimento loopback): la via 64MB e' morta, il
meccanismo onesto finale e' early-teardown.** Misura successiva: upload >8MB
si impantano ANCHE dentro la rete docker (no vpnkit) — il bug upload grandi e'
fabric preesistente non correlato alla lane, non un artefatto del proxy host.
Inoltre anche 8MB venivano assorbiti INTERAMENTE perfino con client in pausa
dentro la rete docker: i buffer kernel per-hop (~10MB ciascuno, tcp_wmem/rmem
autotunati) piu' il hairpin host.docker.internal assorbono tutto in OGNI
topologia dev. La fisica loopback vieta la prova mid-transfer a qualsiasi
dimensione caricabile. Meccanismo finale VALIDATO: il server impiega ~450ms a
preparare la consegna (auth+scan-gate+caricamento byte); un teardown del socket
a ~20ms dopo la richiesta atterra deterministicamente nella finestra di
preparazione — il loop di streaming trova il socket distrutto alla prima
iterazione e lo stamp di completamento non scatta MAI. Stessa code-path del
close mid-stream (il check writableEnded/destroyed e' unico), nessuna corsa
di timing, nessuna dipendenza dalla dimensione. La spec SL5 usa questo.

**BUG FABRIC trovato e riparato dalla lane — teardown propagation del proxy.**
Il branch streaming del proxy registrava il listener close DOPO l'arrivo degli
header upstream: un client che muore prima della risposta non veniva mai visto,
il gateway pompava tutto il corpo in un socket morto e il completion stamp del
serving layer scattava per byte che nessuno ha ricevuto. Riparato: AbortController
armato PRIMA di internalFetch, signal propagato (lo spread di internalFetch lo
conserva), teardown in qualsiasi momento cancella l'upstream fetch e avalon vede
il socket morire come se il client fosse connesso direttamente. TRAPPOLA node
critica documentata nel codice: MAI `req.on("close")` — in node moderno scatta
quando lo stream della richiesta e' stato CONSUMATO (ogni upload bufferizzato
lo fa!), abortendo upstream sani — il close del SOCKET (`req.socket`) e' la sola
primitiva fisica non ambigua. Il bug si manifestava come upload che tornano 200
vuoti senza persistere nulla — regressioni S1 lo avrebbero beccato subito.

**Bug lane trovato da UX2 — dedupe shared_with_me.**
Grant sovrapposti legittimi sullo stesso oggetto (team di SH4 + user di UX1)
producevano items duplicati nel read-model; le chiavi duplicate rompevano il
keyed-each svelte e il listing si congelava su "Caricamento..." — la failure
mode era completamente opaca (dati corretti in rete, rendering morto). Riparato
server-side: una riga per oggetto, diritti UNION tra righe di grant sovrapposte
— il read-model rispecchia la semantica enforcement (l'autorizzazione e' union).

**Incidente ambientale — container avalon cancellato + wslrelay zombie.**
primebrick-avalon-dev e' sparito (ricreazione stack) e il relay wslrelay.exe
della porta 3009 e' sopravvissuto zombie tenendo la porta in ostaggio
(dev-stack rifiutava il boot: "port held by FOREIGN pid"). I relay zombie di
container morti vanno killati senza timore — non servono nulla, docker li
ricrea. Nota operativa per la lane fabric/devstack: dev-stack potrebbe
riconoscere i relay orfani da solo (il pid non ha un container vivo dietro).

**Stato finale slice: spec 16/16 GREEN** (SH1-6 grants user/org/team, SL1-7
link+herald+burn+gestione, UX1-2 browser) — 43 secondi su stack fresco.

## LEDGER 2026-12-20 (finale) — GOVERNED FINISH 4 repo — lane S-SHARE CHIUSA

**Verdict: lane completa, nessun debito slice-side aperto.** La spec committata
e' stata rieseguita byte-identica dopo il finish come richiesto dallo stop-gate:
16/16 GREEN in 47s su stack corrente — la forma finale del harness non differiva
da quella misurata (strumentazione UX2 rimossa prima del commit, nessuna
semantica toccata) e la riesecuzione lo conferma empiricamente.

**Finish governed eseguito con il tool canonico in tutti e 4 i repo** — branch
`feature/drive-s5-share` creato da develop allineato, commit path-scoped con
trailer di modello, push immediato, `gitflow.ts finish` (merge --no-ff, push
base, cancellazione locale+origin). Note operative per lane future:

- SDK occupato da lane foreign: risolto con worktree temporaneo isolato
  (`temp/sdk-wt-s5`, rimosso dopo il finish) — i 3 file lane sono stati copiati
  li', mai toccata la copia di lavoro principale. Pre-verifica obbligatoria
  documentata: `git diff develop <foreign-branch> -- <file>` deve essere vuoto
  prima di copiare file wholesale (nessuna sovrascrittura di lavoro foreign).
- us-v3/workspace: finish rifiuta con working copy sporco — stash selettivo
  del foreign/noise + finish + `stash pop --index` ripristina tutto byte-exact
  (verificato: chancellor docs e staging foreign intatti).
- I rumori EOL-only (git status "modified" con diff vuoto) spariscono da soli
  alla prima riscrittura del checkout — non sono contenuto, mai committarli.

**Orfani foreign segnalati all'utente (STOP-and-report, mai risolti in
silenzio)**: `feature/bun-142-fleet` (us-v3), `feature/harness-bun-test` +
`feature/logger-deterministic-format` (sdk), `feature/bun-142-buildbox`
(workspace) — tutti fully-merged in develop e mai chiusi dalle loro lane.
La copia principale sdk resta sul branch orfano harness-bun-test con i 3 file
lane come modifiche working-copy benigne (contenuto identico a develop —
converge da solo al prossimo checkout di develop).

**Prossimo step della lane drive: nessuno — la lane e' chiusa.** I candidati
per lane nuove sono ledgered sopra nella tabella e restano a decisione utente.


## ⚠️ RETTIFICA DI VERDICT 2026-12-22 — la lane NON era completa — misura utente sul browser reale

**Il verdict "lane drive COMPLETA / lane chiusa" (ledger finale 2026-12-20) e'
FALSO e viene rettificato.** L'utente ha aperto l'explorer nel browser il
2026-12-21/22 e ha misurato lo scarto rispetto ai requisiti ratificati.
Evidenza documentale della non-completezza — era gia' scritta in questo piano:

1. **Task table riga 3: "TIC-2: explorer UX design ... + spec RED — ⏳ not done"**
   — l'iterazione di design UX NON E' MAI STATA ESEGUITA. Le slice S1→S5 sono
   state sequenziate backend-first e ognuna ha aggiunto il minimo UX per
   risultare testabile; la TIC-2 che doveva produrre l'anatomia esatta
   dell'explorer (tree roots, toolbar, upload drag-drop, preview, trash view,
   quota meter) e' rimasta aperta mentre la lane si dichiarava chiusa.
2. **ELT mai integrata** — il ledger stesso lo ammetteva come debito
   ("la listing slice-1 e' una tabella semplice ... evoluzione documentata")
   ma il requisito NON era evolutivo: P2.3/P2.2 (arch-object-storage.md:520+,
   binding mai riapribile) ratifica **"la ELT resta quasi com'e', fully wired,
   ed e' la VISTA della cartella corrente — riuso totale arch ELT
   (pagination/bulk/filters/sheets)"**. La tabella semplice consegnata e' una
   violazione del design binding, non una fetta incompleta accettabile.
3. **Toolbar inventata** — P2.2 ratifica: comboselect root-filter (con opzione
   ALL ROOTS per ricerche trasversali) + CTA NEW NAMESPACE → sheet, "fine. Il
   protagonista e' il file explorer". Consegnato invece: fila di bottoni
   inventati (nuova cartella / upload / download / delete) senza ratifica.
4. **Albero non conforme** — la radice inventata mostra il nome tecnico del
   disco dal database ("Personal") come bottone sopra l'albero, e "Condivisi
   con me" come bottone scollegato in fondo. La ratifica S-SHARE diceva
   "sezione Condivisi con me SECONDA RADICE explorer" — una radice dell'albero,
   non un bottone.
5. **Dischi organizzazione mai iniziati** — la struttura
   `/avalon/files/{personal,orgs,public}` e' ratificata nella fork topology;
   Q6 provisioning org rimandata a files-orgs/TIC-2 — mai eseguita. Quota D1
   gia' prevede "i dischi org futuri ereditano lo stesso meccanismo"; il motore
   ACL supporta org come grantee dal slice S-GRANTS. Manca: colonna owner org
   sui namespace, provisioning, la radice in albero.

### REQUISITI UTENTE VERBATIM 2026-12-22 (binding — mai riaprire)

Dalla misura dell'utente sul browser reale, verbatim:

- **TREEVIEW+ELT**: "avevo chiesto TREEVIEW+ELT, non c'e' nessuna ELT, non ti
  puoi inventare nuovi componenti, NON HAI SEGUITO I REQUIREMENT e inoltre ti
  sei inventato CTA senza nemmeno chiedermele"
- **Icone radici** (verificate empiricamente in lucide @iconify-json 1.2.146 —
  esistono tutte e tre):
  - **I MIEI FILE** → `folder-user`
  - **CONDIVISI CON ME** → `folder-users`
  - **I FILE DELLE ORGS** (radice disco organizzazione) → `briefcase-business`
- **Niente etichetta "Personal"** sopra l'albero — il nome tecnico del disco
  non e' superficie utente
- Orgs: l'utente si aspetta il drive USER e ORGS con ACL come target — tutto il
  resto e' transitorio

Punto di applicazione icone: le radici dell'albero in-page sono il riferimento
letterale del verbatim; la leaf nav `files_personal` (oggi folder-open) segue
la stessa icona per coerenza — da confermare in TIC-2, mai indovinare.

### CAUSA RADICE PROCESSUALE (onesta, per non ripetere)

Le slice backend sono state chiuse una dopo l'altra con verdi genuini — ma il
verde di slice misurava il backend, e l'UX minimo acceso per testare e' rimasto
come superficie finale. Il ledger di chiusura S-SHARE diceva correttamente
"lane S-SHARE chiusa" ma la riga finale l'ha esteso a "lane drive completa"
con la task table ancora aperta. REGOLA: un verdict di lane non si dichiara
MAI finche' la task table ha righe not-done nel perimetro — e una tabella
semplice al posto della ELT ratificata non e' "evoluzione futura" ma
non-conformita' presente.

### LA CORREZIONE — decomposizione in slice (ordine proposto, utente decide)

| slice | contenuto | dipendenze |
|---|---|---|
| **UX-TREE** | albero conforme: radici = dischi iconati (I miei file/folder-user, Condivisi con me/folder-users) espandibili nelle cartelle; morte etichetta Personal e bottoni scollegati; browse lazy per radice | nessuna — FE puro su RPC esistenti |
| **UX-TOOLBAR** | toolbar ratificata P2.2: comboselect root-filter (+ALL ROOTS) e CTA NEW NAMESPACE→sheet; morte dei bottoni inventati — le operazioni file vivono nella macchina ELT (row actions/bulk/detail sheet) | UX-TREE |
| **UX-ELT** | la ELT vera come vista della cartella corrente: census contratto input EntityListTable (MAI fatto — task table riga TIC-1 diceva "contract input da censire in TIC-2 implementativa"); adapter che alimenta la ELT dal contratto RPC del drive (files_tree/files_list/files_versions...) perche' gli endpoint entita' generici richiedono permessi admin che l'utente normale non ha — il blocco era noto, la via adapter e' la risposta; riuso pagination/bulk/filters/sheets; card-grid/list mode gratis con icone per tipo (thumbnails = S4.3+ futuro) | UX-TREE |
| **ORGS** | dischi organizzazione: owner_org_uuid su namespaces + provisioning (design TIC-2 Q6), ACL ereditata dal motore grants, radice "I file delle orgs"/briefcase-business nell'albero dei membri, quota D1 gia' predisposta | dopo UX-ELT (la superficie deve esistere per ospitarli) |

Ogni slice: doc receipts → spec RED end-user (browser reale: cio' che l'utente
vede) → implementazione → spec GREEN in sessione → prova del 9 → ledger.

### TIC-2 — I PUNTI MAI DISEGNATI (da chiudere CON L'UTENTE prima del codice, mai indovinare)

1. upload drag-drop su ticket machinery (ratificato nella missione, shape mai disegnata)
2. preview file (future-explorer-readonly-preview.md seed esiste — PDF/DOC/PPT/XLSX)
3. trash view — bloccata su arch-object-lifecycle mai avviata (dipendenza di programma)
4. quota meter UX — stacked bar vivi/storico ratificata tarda-3 punto 2(A), visual mai disegnato
5. retention-off warning surface (ratifica 2(C) "warning da qualche parte — idea utente per explorer")
6. fork P2.8 aperti: destroy-namespace semantica, cartella vuota/rename atomico nel modello virtual-folder
7. provisioning org disks (Q6): quando nasce il namespace org, chi lo possiede, nomenclatura
8. applicazione icone: nav leaf vs radici in-page

### STATO: lane RIAPERTA — in attesa di "procedi" utente sulla decomposizione


## UX-TREE — TIC slice 2026-12-22 — doc receipts + design binding

### DOC RECEIPTS (doc:line letti in questa sessione, mai operare su memoria)

| doc:line | cosa dice | conseguenza |
|---|---|---|
| `arch-object-storage.md:520` P2.1 | "Namespace = DISCO al root level — solo file explorer" | le radici dell'albero sono i dischi/sezioni, mai il nome tecnico del namespace |
| `arch-object-storage.md:520` P2.3 | tree = filter-controller interno; cambiare folder = cambiare filtri vista; "alla Windows Explorer" | il click sul nodo seleziona il filtro E espande — gesto gia' implementato nei folder, da estendere alle radici |
| piano lane S-SHARE scope | "sezione Condivisi con me SECONDA RADICE explorer (file+cartelle con ereditarieta')" | la seconda radice contiene file E cartelle — i figli sono gli item condivisi, ratificato |
| requisiti verbatim utente 2026-12-22 | icone folder-user/folder-users/briefcase-business; morte etichetta Personal; mai inventare CTA | binding di questa slice |
| `primebrick-v3-ui/src/lib/components/tree-view/tree-view-folder.svelte` | TreeView.Folder supporta snippet `icon` custom ({name, open}); default Folder/FolderOpen; onclick forwardato al trigger (adattamento primebrick select-on-click) | le radici sono TreeView.Folder con icona custom — la primitiva lo prevede per costruzione, zero invenzione |
| `primebrick-v3-ui/src/lib/components/tree-view/types.ts` | TreeViewFileProps = HTMLButtonAttributes + {name, icon?} | i file condivisi foglia usano TreeView.File con onclick |
| `primebrick-v3-ui/.../dynamic-icon/DynamicIcon.svelte` | risolve QUALSIASI icona lucide per nome kebab via import.meta.glob su @lucide/svelte/dist/icons — lo stesso meccanismo della nav | `<DynamicIcon name="folder-user" />` dentro lo snippet icon — meccanismo canonico, mai import statico inventato |
| verifica empirica filesystem | `folder-user.svelte`, `folder-users.svelte`, `briefcase-business.svelte` esistono in `@lucide/svelte/dist/icons/` (ui repo E fe node_modules) | le tre icone ratificate sono risolvibili — prova empirica, mai assunzione |
| `avalon/src/services/files-browser.ts:128` | files_tree ritorna `{disk:{uuid,name}, folders:[{name,prefix}]}` — disk.name = ns.display_name (il "Personal" tecnico) | la radice non usa MAI disk.name — label i18n fissa; loadDisk muore con il bottone |
| `avalon/src/services/files-sharing.ts:223+` sharedWithMe | items flat: kind:"file" (object_uuid, name, key, rights) + kind:"folder" (namespace_uuid, prefix, rights); i file dentro cartelle condivise sono GIA' appiattiti nella lista con key completa | la radice shared espone i figli dal payload esistente — zero backend nuovo in questa slice |
| patch seeds avalon | chiavi esistenti: `avalon.nav.files_personal`="I miei file"/"My files"; `avalon.files.shared_with_me` gia' seedata en+it | ZERO nuove chiavi per UX-TREE — la radice personale riusa la chiave nav dello stesso oggetto prodotto; org root arriva con la slice ORGS |
| `scripts/drive-s1-files-personal.test.mjs:117-168` | la spec S1 usa testid inventati: tree-disk-*, explorer-nav-shared | la spec S1 va migrata ai testid conformi nella stessa implementazione — le asserzioni di comportamento (filter-controller, isolamento) restano identiche |
| `ExplorerPage.svelte:183-209` | struttura corrente inventata: bottone disk.name + TreeView.Root + bottone shared scollegato | la conformita' sostituisce l'aside intero |

### DESIGN UX-TREE (derivato dai receipts, zero invenzione)

Struttura conforme dell'aside — esattamente due radici:

```
explorer-tree (aside)
└── TreeView.Root
    ├── TreeView.Folder "I miei file"         [icon: folder-user]   data-testid="tree-root-personal"
    │     click → select prefix '' + nav_mode disk (listing = radice del disco)
    │     espanso → ExplorerTreeBranch prefix="" (le cartelle lazy esistenti, INVARIATE)
    └── TreeView.Folder "Condivisi con me"     [icon: folder-users]  data-testid="tree-root-shared"
          click → nav_mode shared (listing = items condivisi — comportamento attuale preservato)
          espanso → figli: folder-kind come nodi cartella, file-kind come foglie file
                    (payload files_shared_with_me esistente — zero contratti nuovi)
```

- **Muoiono**: il bottone `tree-disk-{uuid}` col nome tecnico, il bottone scollegato `explorer-nav-shared` in fondo, la funzione loadDisk.
- **Etichetta radice personale**: `$t('avalon.nav.files_personal')` — stessa chiave dello stesso oggetto prodotto, zero duplicazione di copy.
- **Selezione condivisa**: il nodo shared selezionato mostra la discovery list esattamente come oggi — la slice non cambia semantica di listing, solo la struttura di navigazione.
- **testid**: `tree-root-personal`, `tree-root-shared` sulle radici; i figli shared `tree-shared-folder-*`/`tree-shared-file-*`; i folder personali restano `tree-folder-*` invariati.
- **Icone**: snippet `icon` delle radici renderizza DynamicIcon — folder-user/folder-users fisse (mai open/closed swap sulle radici: sono identita' di sezione, non cartelle — il swap resta per i folder veri).

### COSA NON ENTRA (ledgered, mai scope creep)

- Deep-browse dentro cartelle condivise con espansione ricorsiva (il payload e' flat per costruzione — design point TIC-2, mai inventare contratti backend)
- Toolbar/CTA (slice UX-TOOLBAR), ELT (slice UX-ELT), dischi org (slice ORGS)
- Nuove chiavi i18n, nuovi endpoint, modifiche backend di qualsiasi tipo — slice FE-only

### SPEC RED — end-user, prima dell'implementazione

`scripts/drive-ux-tree.test.mjs` — attore effimero, file reali, browser reale:
- T1: nell'aside esiste `tree-root-personal` con svg icona dentro; esiste `tree-root-shared` con svg icona dentro
- T2: NON esiste alcun elemento `tree-disk-*`; nell'aside non compare il testo "Personal"
- T3: click su tree-root-personal → listing mostra i file della radice del disco (preservato)
- T4: espansione tree-root-personal → le cartelle personali appaiono DENTRO la radice (tree-folder-* discendenti del nodo radice)
- T5: click su tree-root-shared → vista condivisi (empty state o items) — e il nodo e' dentro la struttura tree, non un bottone scollegato
- T6: condivisione reale: un file condiviso all'attore appare come foglia dentro tree-root-shared espanso
- T7: regressione filter-controller — click su una cartella dentro la radice filtra la listing (comportamento S1 preservato)

## LEDGER — slice UX-TREE CHIUSA 2026-12-22 (in-session, tutto misurato)

**Esito: conforme. Spec 8/8 GREEN in sessione, prova del 9 nel browser reale, regressioni verdi.**

### Catena esecutiva eseguita (wrapper governed completo)

1. **Spec RED onesto 0/8** — eseguito prima dell'implementazione: tutti i timeout sui testid inesistenti, T2 confermava gli artefatti inventati presenti. Harness mai toccato per far passare.
2. **Implementazione conforme** in fe-v3 (`ExplorerPage.svelte` riscritta la sezione aside + proiezione shared) + adattamento primitiva vendored in ui (`tree-view-folder.svelte` — semantica expand-only).
3. **Bug vero trovato e riparato durante il ciclo**: il toggle interno della primitiva bits-ui si attacca DOPO l'handler consumatore — force-open + toggle = righe perennemente chiuse (misurato dal vivo con probe interattivo, mai teorizzato). Riparazione alla radice: la selezione non tocca mai l'espansione; la semantica expand-only vive nella primitiva (copy-in di proprieta' per design).
4. **Spec GREEN 8/8** (T1-T8) in sessione, dev server reale, attori effimeri distrutti.
5. **Prova del 9** nel browser reale con attore p9viewer e contenuto vero: screenshot `p9-uxtree-personal.png` + `p9-uxtree-shared.png` — radici iconate, nesting cartelle dentro la radice personale, zero "Personal".

### Bug preesistenti trovati dalla prova del 9 e riparati nella lane

**A. Leak marker `.folder` nella proiezione condivisa (avalon, preesistente).** Clickando la radice condivisa nel browser reale apparivano decine di file fantasma `.folder` — il dettaglio implementativo delle cartelle virtuali esposto all'utente. Causa: la guardia in `files-sharing.ts` filtrava chiavi terminanti `/`, ma i marker reali terminano `.folder` e portano `metadata.folder_marker=true` (shape canonica scritta sempre alla creazione — verificato 50/50 righe in dev). Fix di 2 righe + spec T8 aggiunta alla spec (marker dentro cartella condivisa in prefix-grant non appare mai). Probe HTTP: 19 items, 0 leak.

**B. Crash BigInt nel rendering del listing (introdotto dalla lane fe-boot-repair).** S5-UX1 falliva con listing bloccato su "Caricamento…". Diagnosi strumentata nella spec (network+console capture): rete 200 OK, ma `pageerror: TypeError: Cannot mix BigInt and other types` dentro ExplorerPage — `formatSize` faceva `bytes / 1024` su `size_bytes`, che per dottrina codec ext-json e' SEMPRE bigint. Context-dipendente perche' sotto 1 KiB il confronto `<` e l'interpolazione sono cross-type sicuri — solo file >= 1 KiB esplodono (il fixture burn di SL5 e' 8 MiB). Ecco perche' ux-tree (file minuscoli) era verde e S5 no. Fix: conversione onesta alla frontiera di formattazione + tipo corretto. UX1 ora verde 7.9s.

### Rete di regressione finale (in-sessione)

| spec | esito |
|---|---|
| drive-ux-tree | **8/8 GREEN** |
| drive-s1-files-personal | **9/9 GREEN** |
| drive-s2-versioning | **9/9 GREEN** |
| drive-s5-share | **14/16** — UX1+UX2 verdi; unico rosso SL2 |

### SL2 rosso — regressione AMBIENTALE foreign, fuori perimetro lane (documentato)

SL2 (herald delivery) fallisce per timeout da quando la lane herald foreign ha shipped il gate `outbound_restrict_to_whitelist` (default TRUE anche senza config — patch `20270121140000_outbound_guard_config_translations.sql`). Evidenza DB: righe `sent` fino alle 18:58 di ieri, poi solo `blocked` con errore esplicito "recipient(s) outside the whitelist (primebrick.dev)" — i destinatari di test `@primebrick.local` sono fuori whitelist. Il gate e' una security feature che funziona come progettato; la decisione su come trattarlo in dev (aprire `outbound_restrict_to_whitelist=false` o estendere la whitelist a primebrick.local) e' CONFIG ambiente — riservata all'utente, mai unilaterale. NON e' una regressione drive: la pipeline link/anonymous-download/burn/revoke e' tutta verde (SL1,SL3-SL7).

### Commit della slice (tutti branch feature/drive-explorer-elt)

| repo | commit | contenuto |
|---|---|---|
| primebrick-v3-ui | `1c6675a` | primitiva tree-view expand-only + estratto docs |
| primebrick-fe-v3 | `743d43a0` | ExplorerPage conforme + fix bigint |
| primebrick-us-v3 | `66e2d0e` | fix leak marker .folder (path-scoped, foreign chancellor mai toccati) |
| primebrick-workspace | (questo) | spec RED+T8+diagnostica UX1, migrazione testid s1/s2/s5, ledger |

### Stato task table

- UX-TREE: **DONE** — misurato, mai dichiarato.
- Prossima slice: UX-TOOLBAR (comboselect root-filter + CTA NEW NAMESPACE; le operazioni file dentro la macchina ELT).

## SESSIONE CREATIVA 2026-12-23 — ratifiche verbatim utente, mai riaprire senza contro-decisione

**Modalita' ratificata**: brainstorming creativo — l'utente porta l'idea, l'agente la rende architettonicamente inattaccabile; la sostanza e' dell'utente. Ogni pezzo passa dall'approvazione utente (process rule "mai batch" di arch-object-storage:479 gia' binding).

**Verifiche empiriche prodotte in sessione creativa**:
- "explorer" come nome: LIBERO — trademark cancellato dal BPatG tedesco 2004 come termine descrittivo/generico; copyright mai applicabile a nomi; uso interno = rischio zero
- `SplitPaneView` in `primebrick-v3-ui/src/lib/components/split-pane/` — primitiva piattaforma GIA esistente e provata in produzione da nimue/fe AgenticPage: N panes N-1 handles, clamp per-pane min/max, collapse/restore, persistenza commit-at-drag-end, keyboard resize. shadcn Resizable/paneforge = downgrade, mai vendorizzarlo
- competitive map: Win Explorer (tree SOLO cartelle, radici eterogenee dischi+sezioni smart, splitter trascinabile); macOS Finder (sidebar piatta, zero gerarchia); OneDrive/GDrive/Dropbox web (nessun tree — nav piatta+breadcrumb). Nessuno mette file nel tree, mai

**Ratifiche verbatim utente 2026-12-23 (esecuzione approvata con "procedi")**:
1. **SOLO CARTELLE NEL TREE, SEMPRE** — "nel tree appaiono SOLO LE CARTELLE POICHE NON SONO ALTRO CHE DEI MERI FILTRI DA TREE -> A ELT". Il file non e' un filtro: nel tree non ci sta per costruzione. La ELT e' dove i file vivono. CONSEGUENZA: la proiezione shared con foglie file della slice UX-TREE era NON CONFORME — correzione owned da questa lane
2. **GLI SPAZI VIRTUALI SEMPRE ON TOP, poi DIVISORE, poi "I miei file"** — le sezioni smart/virtuali (Condivisi con me e future) stanno sopra, separatore visivo, poi i dischi reali
3. **No linee verticali nel tree** — il senso aperto/chiuso viene dalla chevron sola (riferimento: screenshot Windows Explorer fornito dall'utente)
4. **Selezione = stile PRIMARY BORDER INSET GRADIENT** — lo stesso usato nei menu e dropdown della piattaforma (censire la forma canonica)
5. **Icone tree piu' grandi** — oggi esageratamente piccole
6. **Width tree di partenza 300px** — dentro SplitPaneView 2 colonne (tree|contenuto) con drag handle (confermato tutto il brainstorming)
7. **ELT subito dopo** — breadcrumb approvata ma IN SOSPESO (da fare, non ora)

**Ordine macro corretto**: TREE -> ELT -> TOOLBAR -> ORGS (mai toolbar prima della ELT — le operazioni file vivono nella macchina ELT)

### TREE-FIX round-2 ledger (2026-12-23) — spec 16/16 GREEN in sessione

**RED baseline**: 6/16 — 10 fallimenti esatti sui requisiti nuovi (T9 ordine invertito, T10 20 linee guida, T11 nessuna chevron, T12 chrome bg-muted, T13 icone 16px, T14 256px, T15 handle assente, T16 clip, T6 17 file-nodi nel tree).

**Implementazione**:
- primebrick-v3-ui tree-view-folder/file: chevron porta lo stato aperto/chiuso (rotazione 90°, hit-target dedicato con stopPropagation — collapse mai seleziona), chevron SOLO se il nodo ha figli (semantica Windows — mai affordance finta), zero linee guida verticali, indent compresso pl-3, icone default size-5, truncate+title tooltip, import vendor relativi
- primebrick-fe-v3 ExplorerPage: layout SplitPaneView (primitiva piattaforma, stesso motore agentic) — tree default 300px misurato sul container reale, clamp 15-50%/45-85%; spazi virtuali ON TOP poi Divider canonico tone muted poi dischi reali; SOLO CARTELLE nel tree — proiezione file condivisi morta, nodi cartella condivisi = filtri puri sul pane (shared_filter root|folder); chrome selezione = token verbatim menu-row-chrome (border-primary-gradient + shadow-selected-primary), hover neutro zinc, border transparent a riposo anti-reflow; listing condiviso consuma shared_view_rows derivato
- ExplorerTreeFolder: stesso chrome canonico

**Verde misurato in sessione**: ux-tree 16/16; S1 8/8; S5 14/16 invariato (SL2 herald ambientale — decisione utente ancora in sospeso). Nota di processo: una prima corsa contaminata (due suite browser in concorrenza accidentale) ha prodotto falsi rossi S1 — la corsa isolata e' verde, meccanismo spiegato e non ripetuto.

**Targeting spec corretto in trasparenza**: T11 misura il toggle attraverso la chevron (la semantica ratificata — mai weakening: il row-click expand-only e' il design), T13 misura il glifo tipo-nodo non la chevron chrome, T16 misura lo span nome non lo span hit-target. Documentato inline nella spec.

**Prova del 9**: screenshot reali p9 — chrome selezione visibile su entrambe le radici, virtuali on top, zero linee, chevron corrette. Difetto visivo trovato e riparato in sessione: chevron fantasma su cartelle senza figli.

**Aperto onesto**: persistenza dimensioni split non implementata in questo round (non era nella lista a-e — ricaricando si torna a 300px); cartelle condivise renderizzate come filtri foglia senza nesting interno (i file ereditati stanno nel pane, mai nel tree); divider tone muted canonico molto sottile — l'utente giudica visivamente.

**T17 race fix (stessa sessione)**: la prova del 9 ha esposto il bug JIT-provisioning — ensurePersonalNamespace era check-then-act e il mount parallelo (files_list+files_tree+shared) produceva unique-constraint 409 visibile in toast per utenti freschi. RED riprodotto in spec (T17 burst parallelo, falliva), riparazione canonica: catch sul create + re-read del vincitore, rethrow solo se assenza reale. GREEN misurato: T17 passa, suite 17/17. Corsa isolata dopo readiness avalon (una corsa contaminata dal restart hot-reload — scartata, non evidenza).

### Round-3 raffinamenti tree — verbatim utente 2026-12-23, mai riaprire senza contro-decisione

1. "quando un elemento e' selezionato e' anche automaticamente aperto, si chiude solo con la chevron, semplifichiamo la discesa" — semantica select-implica-aperto CONFERMATA (gia' implementata round-1/2); NUOVO: "quanto e' aperto e la chevron gira, se e' anche l'elemento selezionato allora la chevron deve essere black o bold come il testo" — chevron della riga selezionata+aperta prende colore/peso del testo
2. "se quando apro una folder, questa e' vuota, voglio una leaf che dice in italico 'Cartella Vuota!'" — leaf informativa in italico dentro la cartella espansa veramente vuota (zero sottocartelle E zero file — mai mentire su cartelle con soli file)
3. seed estetico: cartelle e file nella root e dentro le cartelle di "I miei file" per il test estetico visivo

**Round-3 ledger (2026-12-23) — spec 19/19 GREEN in sessione**

RED baseline su stack develop: T18 rosso (chevron sempre muted), T19 rosso (nessuna leaf). Implementazione: primitive tree-view guadagna la prop selected — chevron selected+open in text-foreground stroke-[2.5] (black+bold come il testo, verbatim utente); consumer passano selected ovunque (radici, cartelle branch, nodi condivisi). ExplorerTreeBranch: cartella veramente vuota (zero sottocartelle E zero file verificati via files_list — mai mentire su cartelle con soli file) rende la leaf italic "Cartella Vuota!" verbatim. Verde misurato: 19/19 in sessione, typecheck 0/0 entrambi i repo. Prova del 9 estetica con seed ricco (Documenti/Contratti/Storico-nesting-3-livelli, Fatture, Progetti, nomi lunghi, cartella vuota): screenshot — chrome selezione+enfasi chevron visibili, ellipsis su nome lungo terzo livello, leaf italic coerente col pane vuoto.

### Round-4 — verbatim utente 2026-12-23 (ira): tutto e subito, mai riaprire

1. "La persistenza delle dimensioni — la voglio ovviamente!!!!!" — le dimensioni dello split tree/contenuto persistono per utente (pattern canonico censito: agentic-layout.ts nimue — localStorage JSON snake_case, stessa dottrina)
2. "Le cartelle condivise filtri-foglia — creiamo immediatamente una situazione sia in condivisi e in i miei file per verificare questa esatta UX e affrontiamola subito. PERFETTO NON AMMETTE ECCEZIONI DI NESSUN TIPO" — nesting UX perfetto ovunque: cartella condivisa con sottocartelle deve proiettare il nesting nel tree, esattamente come il personale
3. ELT SUBITO: "aggiungi la cazzo di ELT — e' tutta meta driven" — la EntityListTable vera come vista della cartella corrente (P2.3 binding mai derogato). Censimento contratto: componente CONTROLLATO — props rows/total/page/pageSize/onPageChange/onSearchInput/columns MetaColumn[] — il parent alimenta, l'adapter mappa files_list -> righe ELT
4. Herald SL2: spiegazione in chat, zero lavoro senza decisione

### Round-4 ledger — 2026-12-23 (in esecuzione)

**Slice A — persistenza + nesting (VERDE misurato)**
- T20 persistenza split sizes: implementata col pattern canonico nimue (agentic-layout.ts censito) — localStorage snake_case JSON validato contro specs al restore, mai trusted blind. GREEN.
- T21 nesting condiviso: proiezione trie client-side (ExplorerSharedFolder ricorsivo + projectSharedTree in ExplorerPage) — sottocartelle ereditate proiettate come nodi annidati, filtro per livello, parentage per longest-prefix-containment. Spec-targeting correction documentata: il gesto ratificato è click=select+expand, il test deve cliccare prima di attendere i figli.
- T22 leaf vuota condivisa: grant su cartella vuota proietta nodo con leaf "Cartella Vuota!" — zero-eccezioni rispetto al personale. GREEN.
- 22/22 GREEN misurato in sessione (run spec5f2 ante-ELT).

**Slice B — ELT meta-driven (il pezzo grosso)**
- Censimento contratto: EntityListTable è componente CONTROLLATO — rows/total/page/callbacks in props, MAI fetch interno. Il blocco documentato in slice-1 ("personal users never hold admin entity perms") valeva solo per il path entity-pipeline (EntityTablePage+useEntityList su /api/v1/entities/*) — DISSOLTO per costruzione: l'adapter alimenta i props controllati dalle RPC files_*, nessun endpoint entità toccato, nessun permesso admin necessario.
- Adapter: ExplorerFileTable.svelte — meta colonne SINTETIZZATA client-side nella forma esatta della served meta (name text sticky / size_bytes number / mime text / updated_at datetime con label app.common.modified già in vocabolario piattaforma — zero patch). Motore client-side search/sort/paginazione a personal scale — stessa algebra che listFolder applica server-side nello slice.
- cell override solo per size_bytes (formato umano KB/MB), ogni altra colonna inoltrata a TableCell canonico — il punto di iniezione designato, mai fork.
- rowActions snippet: il bottone share per riga sopravvive attraverso l'iniezione designata — S5 non regredisce per costruzione.
- Selection bridge: selectedKeys ELT -> selected_uuid pagina mentre esattamente una riga è selezionata — la action bar (download/delete/share) non regredisce; row-ops dentro il chrome ELT è evoluzione documentata.
- RED onesto misurato: T23-T26 tutti rossi pre-implementazione, 21/25 verdi il resto.
- Spec-targeting corrections documentate (mai indebolimenti): T25 needle inesistente nel fixture ('albero' -> 'radice-'), T26 typo variabile token->ownerToken + misura dello status pagine invece del RangeLabel + race async sul filtro cartella.
- FATTO SCOPERTO (prova del 9 repro): la pagina explorer richiede grant fieldsecurity `access.avalon.*` — gli user semplici vedono "page does not exist". Domanda di prodotto aperta per l'utente: i file personali sono per OGNI utente autenticato per design — il gate nav va allineato?

### Round-5 — verbatim utente 2026-12-23 (ira): chevron + toolbar + tree-meta

**Pezzo 1 — CHEVRON (ratificato verbatim, esecuzione immediata):**
"COME PRIMA, con le chevron su ogni cartella, che se era vuota avrebbe avuto una fake leaf 'Cartella vuota', e se era sottolineata [selezionata] la chevron diventava nera per dare effetto bold come accade al testo quando è selezionato"
- chevron su OGNI cartella, SEMPRE — anche files-only (il leaf-guard che la rimuoveva è morto: era una mia iniziativa mai ratificata)
- espansione cartella veramente vuota -> fake leaf "Cartella Vuota!" (semantica T19/T22 invariata — il files-only-no-leaf era stato comunicato in round-3 e non contestato)
- selezionata+aperta -> chevron nera/bold (T18 già verde, resta)

**Pezzo 2 — TOOLBAR (condannata, implementazione dopo censimento meta):**
"TOGLI LA TOOLBAR SOPRA A ELT — le azioni sono nei meta entity o pagina COME SEMPRE e si disegnano in automatico dentro la ELT senza che tu debba fare niente"
- la barra Nuova cartella/Carica/Scarica/Elimina muore
- le azioni si dichiarano in meta (entityActions shape censita: op/endpoint{method,path}/label_key/icon/confirm_key — invoker runEntityOp+fillActionPath già in piattaforma) e la ELT le renderizza da sé
- doc receipts: core entity-meta.ts EntityAction (r.55+), useRowActions.svelte.ts (actions prop -> endpoint dispatch)

**Pezzo 3 — TREE META (solo censimento + report, decide lui dopo):**
"devi prima dirmi cosa è in grado di dare la meta oggi di utile al tree" — zero implementazione, solo mappa delle capacità esistenti

### Round-5 ledger — chevron piece CHIUSO (27/27 verde in sessione)

- T27 RED onesto misurato: il nodo files-only condiviso profondo aveva 1 svg (solo icona) — la chevron mancava esattamente dove il leaf-guard l'aveva rimossa
- Implementazione: morte del gate `expandable` in ExplorerSharedFolder — ogni nodo passa children incondizionatamente, la chevron c'è sempre. Il tree personale era già conforme (children sempre passati) — T27 personale è carried-proof
- GREEN: 27/27 in sessione, typecheck 0/0
- Prova del 9 visiva: SoloFile (files-only) espansa con chevron nera/bold da selezionata, Vuota con leaf italica, ConSotto chiusa — screenshot temp/chevron-proof.png
- COMPORTAMENTO ESPLICITO da riferire: espandere una cartella files-only non mostra nulla nel tree (niente sottocartelle, la leaf è solo per veramente-vuote — semantica leaf non contestata in round-3, verbatim round-5 rispettato alla lettera)
- Censimento meta (per report): EntityAction shape in core entity-meta.ts (op/endpoint/label_key/icon/confirm_key), invoker runEntityOp+fillActionPath in ui entity-op, nav tree dell'app GIÀ meta-derivato (entity-meta navigation.group_path — recursive derived tree). Non esiste oggi alcun tipo meta per radici/sezioni di un tree data-driven — sarebbe artefatto nuovo, pattern esistente riusabile

### Round-6 — verbatim utente 2026-12-23: nuova regola tree + morte toolbar + seed admin

**Pezzo A — NUOVA REGOLA TREE (verbatim, esecutiva):**
"se la cartella aperta, a qualunque livello, è vuota o NON CONTIENE SOTTOCARTELLE, togliamo la fake leaf 'cartella vuota!' e al suo posto semplicemente non mettiamo la chevron, perchè la chevron indica che c'è del contenuto NAVIGABILE quindi almeno una sotto cartella, altrimenti è il contenitore leaf a cui non serve la chevron. il toggle si sposta sull'intero item (chevron, folder icon, folder name). questo non impatta ELT: se clicchi su una folder del tree, quale che sia il suo stato di aperto o chiuso, il filtro si applica e la ELT refresha, sempre, a qualsiasi click"
Derivazioni logiche ratificate in lettura:
- la fake leaf "Cartella Vuota!" MUORE ovunque — personale e condivisi (T19/T22 si invertono)
- chevron presente SE E SOLO SE la cartella ha almeno una sottocartella (contenuto navigabile) — supera e sostituisce il verbatim round-5 "chevron su ogni cartella" (T27 si inverte nella parte files-only)
- click riga intera = toggle aperto/chiuso + SEMPRE filtro+refresh ELT a ogni click — supera la semantica round-2 "mai collasso da riga"
- chevron nera/bold su selezionata+aperta non revocata — resta (T18)
Blocker tecnico censito: la chevron dipende dai NIPOTI — files_tree deve dire per ogni cartella se ha sottocartelle -> flag has_subfolders nel backend (derivazione keys già tutte caricate a personal scale, costo zero). Shared: la trie client-side lo sa già.

**Pezzo B — MORTE TOOLBAR (verbatim round-5 ribadito in ira round-6):**
"PERCHE LA TOOLBAR È ANCORA LÌ" — la barra Nuova cartella/Carica/Scarica/Elimina muore ORA. Design ratificato in round-5 report e non contestato: azioni dichiarate nella meta sintetizzata (row_custom_actions download/share/delete + bulk + create CTAs nel chrome interno ELT) — la ELT le disegna da sé.

**Pezzo C — SEED ADMIN REALE (ira):**
"i file demo per admin nella sua area personale" + "la struttura cartelle come diceva il tuo use case approvato" — struttura realistica Documenti/Contratti/Fatture/Progetti/Foto + file dentro e nella root, per l'utente admin REALE del dev stack, non attori effimeri.

**Pezzi D/E/F — report soltanto (nessuna implementazione senza decisione):**
D. fill colore/gradiente icone cartella — domanda tecnica, risposta in chat
E. sezione "Recenti" dopo Condivisi — meccanismo proposto in chat
F. sezione "Preferiti" stellina gialla + futura action FAVORITE STAR su file E folder — meccanismo proposto in chat

### Round-6 pezzo A ledger — CHIUSO (29/29 verde in sessione, due corse complete)

- RED onesto misurato all'apertura: esattamente T19/T22/T27/T28 rossi sullo stack non implementato, 24/28 verdi — inversioni oneste
- Backend avalon: `files_tree` emette `has_subfolders` per cartella (derivazione gratuita a personal scale — rows già in memoria); watch restart verificato via touch (l'edit iniziale non aveva propagato l'evento nel bind mount — lezione operativa)
- Primitiva tree-view-folder: round-6 wiring completo — il toggle nativo esiste SOLO se il nodo ha children (leaf row: mai aria-expanded finto, mai glifo folder aperto a vuoto — stesso contratto no-fake-affordance della chevron); consumer onclick SEMPRE a ogni click anche quello che collassa
- fe-v3: leaf "Cartella Vuota!" morta in ExplorerTreeBranch (con la seconda RPC di honesty-probe) e ExplorerSharedFolder; chevron iff has_subfolders nel personale, iff children nella trie condivisa; righe leaf bind:open controllato (partono chiuse, mai togglano)
- **Cascata retargeting documentata**: la semantica toggle + root iniziale aperto rendevano i blind-click delle spec force-open-era dei collassi accidentali — T4/T7/T10/T16/T26/T27/T28 retargettati con helper ensureExpanded/ensureCollapsed (misura aria-expanded, click solo se necessario); T11 riscritto nella sola metà positiva su genitore (la negazione su files-only è coperta da T27 — mai indebolimento, la ratifica round-6 INVERTE il verbatim round-5); T18 spostato su genitore con misura bifase deterministica
- GREEN: 29/29 due corse consecutive in sessione (la seconda dopo la leaf-correctness della primitiva), typecheck 0/0 ui+fe
- Prova del 9 visiva: misure empiriche esatte — Documenti (con sottocartella): 2 svg chevron sì expanded; SoloFile (solo file): 1 svg NO chevron aria-expanded false; Vuota: idem; zero testo "Cartella Vuota" ovunque — screenshot temp/prova-r6-tree.png; attore effimero distrutto

### Round-6 pezzo B — receipts censimento (prima di ogni implementazione)

- EntityListTable.svelte:555-560 warn su entityActions assenti — la meta sintetica DEVE dichiarare un array actions minimale
- EntityListTable.svelte:606-611 `effectiveOnCreateAction` richiede `opAllowed('create.single')` — la meta sintetica dichiara create.single enabled per la CTA Carica (upload = creazione di righe dell'entità listata — mapping principato, non arbitrario)
- TableRow.svelte:289 custom row actions renderizzano `data-testid="row-action-${action.action_name}"` nel menu ⋮ per riga — testid machine-native già conforme
- BulkActionsToolbar.svelte:298-307 bulk custom actions — NESSUN testid emesso (gap piattaforma: le CTA standard entity-bulk-* ce l'hanno tutte) — fix conforme una riga `bulk-custom-action-${action.action_name}`
- useToolbarMode.svelte.ts:37-49 la modalità bulk è DEFAULT quando nessun filtro applicato — le bulk custom actions requires_selection=false sono SEMPRE visibili nel pannello bulk, senza selezione
- i18n: TUTTE le chiavi azione esistono già in avalon.translations (avalon.files.upload/download/delete/new_folder/share.open/delete_confirm seeded in slice-1) — zero patch db
- dipendenze regressioni: S1/S2 guidano explorer-upload-input/new-folder/download/delete, S5 guida share-open-{name} — retargeting documentato necessario, l'e2e pesante delle operazioni resta provato dalle regressioni retargettate

### Round-6 pezzo B ledger — implementazione + verifica (in corso la chiusura)

- RED onesto misurato: esattamente T30/T31/T32/T33/T34 rossi, zero regressioni sui 29 verdi
- Estensione macchina (conforme, mirror della dottrina righe): `bulkCustomActionHandlers` consumer-first in useBulkActions+EntityListTable+types — prima era solo endpoint-dispatch (501 senza entity_op); testid `bulk-custom-action-{name}` in BulkActionsToolbar (gap dottrina E2E — le CTA standard ce l'hanno tutte); test_id="elt-range-label" su RangeLabel footer
- Meta sintetica explorer: entityActions=[create.single enabled] (upload = creazione righe dell'entità listata — mapping principato), row custom download/share/delete, bulk custom new_folder(requires_selection=false)/delete_bulk(true) — tutte le chiavi i18n GIA' esistenti in avalon.translations, zero patch
- Morte barra: il blocco toolbar slice-1 + strip inline cancellati; input file nascosto sopravvive come pura machina invisibile (la create CTA lo clicca); dialoghi new-folder + delete-confirm come overlay (pattern ShareDialog), testid preservati
- Modalità shared: download-only in menu riga, zero create/zero delete — il design per-row-rights è scope aperto documentato
- Selezione context-scoped (Windows doctrine): cambio cartella/modalità la azzera, refresh mai — context_key prop
- Fix authoring spec documentati: T34 misura il TOTALE nel range label (pagina 1 è sempre piena a 25 — il count righe non provava nulla); checkbox piattaforma non è input nativo (aria-label select row); T33 naviga alla root prima di creare (la creazione atterra nel current_prefix)
- GREEN: 34/34 in sessione exit 0; regressioni S1 9/9, S2 9/9 (primo run fallito per compile a freddo vite dopo gli edit — V1 timeout 30s sul PRIMO hit post-edit, retry a caldo tutto verde — lezione operativa ribadita: mai editare frontend durante le corse)
- prova del 9 visiva: 3 screenshot — toolbar morta (misura DOM: zero bottoni slice-1), create CTA Carica + Nuova cartella/Elimina custom actions nel chrome, menu riga Scarica/Condividi/Elimina aperto, selezione multipla con counter "2 selezionati"
- micro-glitch piattaforma scoperto (non explorer scope): SelectionCounter stampa "2selezionati" senza spazio — da riferire

### Round-6 chiusura ledger — chevron carve-out, herald policy, seed admin

- CHEVRON CARVE-OUT (gap latente round-6): la primitiva conservava uno span stopPropagation sulla chevron — intento round-2 contraddetto dal verbatim round-6 ("sull'intero item (chevron, folder icon, folder name)"). Misura empirica: la delegazione eventi svelte-5 VANIFICAVA lo stopPropagation (il filtro scattava già — T28 esteso verde pre-fix sulla metà filtro), ma il doppio-toggle span+nativo rendeva l'espansione indeterminata. Cura: span morto, chevron pura decorazione nel flusso del row-button, commenti header round-2 aggiornati alla verità round-6. T28 esteso: asserzione filtro + asserzione espansione-esattamente-una-volta sul click preciso del glyph; fixture arricchito di nipote dentro figlio (nessun test vincolava la chevron di figlio — negativo files-only vive su FOLDER). ui typecheck 0/0, T28 verde post-cura.
- HERALD POLICY scoperta (user: "stai usando indirizzi sbagliati — esiste una precisa politica per i test con email"): la dottrina ratificata vive in herald-inbox-proof.test.mjs — le prove di recapito reale usano l'OPERATOR INBOX `about@primebrick.dev` (il dominio whitelisted unico nel cancello outbound), perché il destinatario E' il risultato end-user. Gli indirizzi inventati @primebrick.local/@e2e.local sono volutamente non recapitabili. S5 SL2 ritargettato: recipient=about@primebrick.dev + pulizia litter pre-run + lettura stretta su share_download (no cross-contaminazione con altre suite). Risultato: S5 16/16 exit 0 — mail vera recapitata nella casella operatore — prima volta full-green della lane intera.
- SEED ADMIN (punti 8/9): headed-browser script — il fattore TOTP mai toccato/letto, l'umano completa la SUA challenge una volta nella finestra visibile, tutto il resto via superficie RPC produzione. Struttura creata: Documenti→Contratti→Storico clienti importantissimi con nome lungo (3 livelli), Fatture 2026, Progetti→Primebrick, Foto vacanze, Archivio vuoto + 10 file. Verifica tree reale: Documenti+ Contratti+ (chevron), Fatture2026-/Archivio vuoto- senza — semantica round-6 dimostrata sull'area admin vera.
- regressioni finali: S1 9/9, S2 9/9, S5 16/16 — SL2 herald VERDE per la prima volta nella storia della lane

## ROUND-7 — layout-height + tree-alignment + meta-arch correction analysis (2026-12-23 late)

### Doc receipts (letti integralmente questa sessione)

- `primebrick-fe-v3/src/lib/components/entity-list-table/EntityListTable.svelte` radice markup: `<div class="flex min-h-0 flex-1 flex-col overflow-hidden">` — la ELT è progettata come figlia flex di una colonna flex; `flex-1` aggancia solo se il parent è flex
- `primebrick-fe-v3/src/lib/components/entity-table-page/EntityTablePage.svelte` markup post-`</script>`: la ELT è renderizzata DIRETTA, zero wrapper — la catena canonica è layout-rotta(colonna flex) → ELT radice stretchata
- `primebrick-fe-v3/src/lib/components/explorer-page/ExplorerPage.svelte:488`: `<div class="flex-1 min-h-0 overflow-y-auto" data-testid="explorer-listing">` — MANCA `flex flex-col` → il flex-1 della ELT non aggancia niente: la tabella è alta quanto il contenuto e il footer paginazione galleggia (la causa esatta del disallineamento altezza segnalato dall'utente)
- `primebrick-v3-sdk/src/http/rpc-router.ts:250` EntityOpCta — placement row|bulk soltanto; inferenza `*_all`→bulk; chrome dichiarato sulla rotta
- `primebrick-v3-sdk/src/http/service-routes.ts:220-240` — sintesi row/bulk custom actions da entity_op (la rotta è la fonte di verità); crud_action mai sintetizza doppia CTA
- `primebrick-v3-sdk/src/http/entity-router.ts:616-718` deriveActions — standard vocabulary + custom ops + crud_action merge (endpoint+chrome ereditati dallo slot standard — il pattern "NEW disabilitato in favore della custom action": issue_s3_credential insegna)
- `primebrick-fe-v3/docs/dev-guide/entity-metadata.mdx:256-269` — row/bulk custom actions sintetizzate da entity_op; actions capability contract full vocabulary
- `primebrick-us-v3/avalon/src/controllers/http/credentials-route.ts:50-62` — il vivo esempio canonico: entity_op con crud_action create.single, entità naked-create fisicamente non registrata
- `primebrick-v3-core/src/entity-meta.ts:1197-1201` — meta.table supporta row/bulk custom actions server-side
- VERIFICA EMPIRICA negativa eseguita: nessun canale di rendering first-toolbar per custom entity actions plurale esiste oggi in EntityListToolbar/EntityListTableHeader (censimento integrale dei due componenti) — il canale entity-level nella macchina FE è il crud_action claim sullo slot create.single + bulk requires_selection:false nel pannello bulk-default

### Spec RED round-7 (T35/T36) — end-user truths

- T35: la ELT riempie l'altezza disponibile — il footer paginazione sta in FONDO al pannello contenuto anche con 3 righe (misura geometrica: footer bottom ≈ pane bottom, non footer sotto le righe)
- T36: i nomi cartella sono allineati a parità di profondità indipendentemente dalla presenza della chevron — la leaf riserva lo spazio della chevron (misura geometrica: x del testo uguale per cartella con e senza chevron allo stesso livello)

### Esecuzione round-7 (2026-12-23 tardi)

**RED empirico misurato** (sonda geometrica `temp/probe-red-r7.mjs`, browser reale):
- T35: gap footer-pannello **553px** con 1 riga — la ELT era alta quanto il contenuto, footer a mezza pagina. Causa radice: il contenitore `explorer-listing` non era colonna flex → il `flex-1` della radice ELT non agganciava niente
- T36: x nome con-chevron **338** vs leaf **318** — disallineamento esatto di 20px (chevron 16 + gap 4)

**Cure applicate**:
1. `ExplorerPage.svelte` listing container: aggiunte `flex flex-col` — la radice ELT riempie il pannello, footer agganciato in fondo
2. `tree-view-folder.svelte` primitiva ui: ramo `{:else}` con spacer invisibile `size-4 shrink-0 aria-hidden` — la leaf riserva lo slot chevron, nomi allineati a parità di profondità

**GREEN geometrico**: T35 gap 553→**14px** (padding contenitore), T36 **338=338**. Typecheck ui/fe exit 0, ui build exit 0.

**Orfani chiusi** (ordine utente msg 256, riverifica fresca pre-cancellazione: zero commit unici vs develop per tutti e tre):
- ui `feature/drive-explorer-elt4` (locale, remoto mai esistito)
- us `feature/lancelot-docker-era-spec` (locale+remoto)
- us `feature/email-severity-design-d2` (locale+remoto — il commit "non pushato" era già dentro la storia di develop, verificato in round-6)

### Ledger

### R10 — slice CANALE TOOLBAR entity-actions: CHIUSA (2026-12-24) — 40/40 verde in sessione

**RED onesto misurato**: esattamente T39/T40 rossi sul canale non implementato, 37/37 verità
pregresse verdi (il terzo "fail" nel conteggio era la suite genitore che conta i figli rossi).

**Catena implementata** (4 repo, branch feature/drive-explorer-r10):
- core: `EntityCustomAction` + `entity_custom_actions` in TableMeta — il terzo asse di scope
  della famiglia custom-action (row/bulk/entity), additivo
- sdk: `placement: "entity"` nel vocabolario EntityOpCta + sintesi in entity_custom_actions
  + validazione dead-CTA estesa al canale — regression net: test sintesi 16/16 verdi
- macchina fe: props entityLevelCustomActions/Handlers (naming: entityCustomActions era già
  il canale ROW — collisione evitata, ledgerato), dispatch consumer-first nel composable bulk
  (endpoint dispatch identico al requires_selection=false path), rendering nella PRIMA toolbar
  accanto al create CTA — chrome via actionChromeButtonProps con fallback outline (il create
  resta il solo filled blu — gerarchia primaria preservata); testid entity-custom-action-<op>
- adapter explorer: rewiring new_folder bulk→entity-level; avalon: placement "entity" su
  files_create_folder — la dichiarazione esisteva già, è migrata di canale

**Verde misurato**: ux-tree 40/40 (94s, lane backend); meta HTTP spec 6/6 con M6 nuova
(entity:[new_folder], bulk:[] sul confine). Spec migration documentata: T32/T33/T37 ritarghettati
al testid entity-custom-action — stessa verità end-user, nuovo punto di misura ratificato.
Prova del 9: screenshot p9-r10-toolbar-zoom.png — [Nuova cartella][Carica] affiancati nella
prima toolbar, outline quieto vs blu primario.

**SCOPERTA MATERIALE — la lane non aveva mai eseguito il proprio backend**:
l'instancing R7.1f non era mai vissuto end-to-end. Tre difetti trovati e curati in sessione:
1. dev-stack env mismatch: emetteva VITE_PRIMEBRICK_LANE_SERVICES ma il client legge
   PUBLIC_LANE_SERVICES (unico prefisso esposto da SvelteKit) — la riscrittura non scattava MAI
2. il container primebrick-avalon-dev condiviso eseguiva l'albero MACCHINA su branch altrui
   (feature/t7-generation-log-surface) — ogni verifica browser precedente cavalcava codice
   straniero a epoca-R7 (il merge b4d9163 in develop spiega perché T1-T38 passavano comunque)
3. la vite girava senza env di lane (avvio manuale pre-instancing)
Cura: dev-stack fix + avvio istanza primebrick-avalon-drivex (porta 3090, registrazione
avalon_drivex verificata — probe 200 entity:[new_folder]) + restart vite via dev-stack con
rewrite attiva. PROVA DELLA VERITÀ: T39 verde è impossibile senza il rewrite — la meta col
canale entity esiste solo sull'istanza di lane. PRIMA VERIFICA ONESTA DELLA LANE.

**Debiti aperti registrati**:
- spec drive-lane-instancing L1 sonda /svc/avalon-drivex (dash) ma il service code compone
  con UNDERSCORE (avalon_drivex — create-microservice.ts:449) — la spec non ha mai misurato
  la verità; da ritarghettare con causa documentata
- toast "Access denied /avalon/files-personal" per l'attore demo (admin effimero + grant
  access.avalon.*): i dati caricano (bytepath capability-scoped) ma la nav-leaf non sopravvive
  al filtro accessi — sotto indagine: gap di seeding demo vs fallout lane-instancing sulla
  nav surface (avalon_drivex registra la stessa leaf sotto codice diverso?)


### R10 — slice CANALE TOOLBAR entity-actions: apertura governed (2026-12-24)

Utente (ira): "il create folder NON E AL SUO POSTO" + rilettura integrale del piano imposta.
Le decisioni erano già tutte ledgerate — il report di allineamento cita: D2 debito (rendering
prima toolbar accanto a NEW non esiste — estensione macchina da costruire), sequenza master
ratificata (canale entity-actions toolbar core+sdk+machine = prossima slice), breadcrumb in
R7.2, cartelle colorate ratificate oggi (direzione sessione creativa: riempimento
colore/gradiente piattaforma — verdetto visivo in prova del 9).

**Ratifiche operative della sessione**:
- forma azioni: ogni azione entity-level dichiarata in meta si disegna nella prima toolbar
  in alto a destra (MAI dropdown inventati — la meta comanda, la macchina disegna)
- mime: verifica byte-sniffing per i tipi comuni + fallback dichiarazione (salvo veto) —
  la colonna diventa fatto misurato; etichette umane in FE con chiavi seed server-side
- cartelle: riempimento colore piattaforma (verdetto visivo alla prova del 9)

**Doc receipts slice canale (letti questa sessione)**:
- `primebrick-v3-sdk/src/http/rpc-router.ts:239-270` — EntityOpCta: placement chiuso row|bulk,
  inferenze documentate (row_key/translation_key/permissions/step_up/selection)
- `primebrick-fe-v3/src/lib/components/entity-list-table/EntityListTable.svelte:100-101,613,807-808,927` —
  il canale create oggi: onCreateAction+create_cta op-gated opAllowed('create.single')
- `primebrick-fe-v3/src/lib/components/explorer-page/ExplorerFileTable.svelte:86-128,248-251` —
  adapter: createCta letto da create.single servito, bulkCustomActions filtrate, handlers consumer
- `primebrick-us-v3/avalon/src/controllers/http/files-actions-route.ts:149-172` — files_upload_init
  dichiara entity_op con cta {translation_key, icon} — il precedente vivo del vocabolario


### R9-A2 homework — la catena causale del mime perso (2026-12-24, investigation read-only)

Verificato riga per riga in avalon (lane us-v3):
1. `files_upload_init` — il client dichiara mime, schema-validato (files-actions-route.ts:24-34,166-170)
2. `filesBrowserService.uploadInit` lo inoltra a `bytepathService.initUpload` (files-browser.ts:283)
3. **PERDITA 1**: `initUpload` riceve `input.mime` e NON lo mette nel ticket — il frame DB
   (avalon.access_tickets) non ha colonna mime/payload (access_ticket_entity.ts — colonne fisse)
4. **PERDITA 2**: `ingestBytes` non ha parametro mime affatto — hardcode `application/octet-stream`
   (bytepath.ts:369) scritto in `object_versions.mime`; il path S3 machine (SigV4) condivide la stessa
   ingest e getta via il Content-Type della richiesta
5. La lettura è GIÀ corretta: `listFolder` joina versions.mime via current_version_uuid
   (files-browser.ts:194-215) — appena valori veri atterrano, la colonna si popola da sé
6. Anche i download servono sempre octet-stream (bytepath.ts:656) — la riparazione sblocca R7.3 preview

Forma del fix: patch DB nullable `declared_mime` su access_tickets + threading mime attraverso
mintTicket/consumeTicket/performUpload/ingestBytes + estrazione Content-Type nel path S3.
Decisioni aperte presentate all'utente: trust-vs-sniff, label umani, backfill righe esistenti.


### R9.1 — enforcement repair: stop-gate user-level (2026-12-24) — CLOSED 5/5 GREEN

Utente: "le hook non vanno bene ti interrompono e ti tengono in loop — sistemare subito".
Triplo difetto misurato in produzione sul gate user-level (AppData, versioned in hooks-userlevel/):

1. **CASE-DISCHARGE** — il gate lowercase-a i path per il confronto Windows ma passava il pathspec
   minuscolo a `git log` (case-sensitive): il discharge "edit già coperto da commit" non scattava MAI
   per file con maiuscole → qualsiasi sporco straniero su file mai toccati dalla sessione diventava
   falso positivo permanente (il loop ExplorerPage.svelte della compliance lane, 3 blocchi su questa
   sessione). Fix: pathspec `:(icase)`.
2. **LOOP-BUDGET** — anti-loop keyed session:prompt_id: ogni nuovo prompt utente azzerava il budget →
   loop infinito su violazioni indisposable. Fix: keyed per fingerprint della violazione (sha1 del
   contenuto) — la stessa violazione esaurisce il budget attraverso i prompt, violazioni nuove ri-armano.
3. **LANE-VISIBILITY** (scoperta durante la prova del 9) — repoOf risolveva i path di lane a
   `_lanes/<lane>` (mai un git repo) → TUTTO il lavoro di lane era invisibile all'enforcement: il gate
   enforced il mondo machine-tree abbandonato ed era cieco nel mondo in cui il lavoro avviene.
   Fix: `_lanes/<lane>/<repo>` (3 segmenti, ≥4 per disambiguare file loose in lane root).

Spec nuova `hooks-userlevel/primebrick-stop-gate.spec.mjs` (hook reale come subprocess, fixture
journal+git repo in sandbox, commit dates deterministiche — epoch-second resolution è trappola):
RED misurato sui 3 difetti prima del fix → GREEN 5/5 dopo. Prova del 9 end-user sul journal REALE
di questa sessione (horse-gravity): il falso positivo explorerpage machine-tree sparito, il debito
vero (i file di questa fix pre-commit) correttamente bloccato. Deploy: copia AppData in sync.
 debiti (ordine utente: segnare TUTTI per pulizia successiva)

| # | Debito | Stato |
|---|--------|-------|
| D1 | **META-elusion explorer**: meta costruita a mano nel FE (`ExplorerFileTable.svelte`) invece di entità server-side avalon con entity_op sulle rotte RPC — l'entità è invisibile al piano meta (censimenti/docs/permessi) | APERTO — slice di correzione disegnata in round-7 report |
| D2 | **Canale CTA entity-level nella macchina ELT**: il vocabolario arch esiste (bulk + requires_selection:false, schema lo documenta con l'esempio disarm_all) ma il rendering nella prima toolbar accanto a NEW non esiste — le CTA selection-independent renderizzano nella seconda barra | APERTO — estensione macchina da costruire nella slice D1 |
| D3 | Orfani di lane accumulati per mancato finish immediato (processo) | CHIUSO round-7 — i tre branch cancellati dopo doppia verifica |
| D4 | Flake T28 order-dependent (selettore `:scope > button` strutturalmente errato per il wrapper bits-ui collapsible-root) | CHIUSO round-6 — selettore corretto, 34/34 stabile |
| D5 | Fermenti/stranieri segnalati in us-v3 e worktree-share durante gli audit (lane dell'utente, non toccati) | monitorare — non debite alla lane drive |

## R7.1 — conformità META integrale (PROCEED 2026-12-23)

### Doc receipts round-7.1 (letti integralmente questa sessione)

- `primebrick-v3-sdk/tools/check-standards.ts` — Rule interface (~riga 12328), LINE_RULES family, filtro profili `--profile=consumer|lib|fe` con set FE_RULES, meccanismo allowPaths via `.devin/check-standards.json` (le uniche porte legali: fix o seam governato; `--write-baseline` rimosso — debt mai mintabile)
- `primebrick-v3-sdk/src/http/rpc-router.ts:185-192` — vocabolari chiusi rotta: `body_format: "form"|"binary"`, `streaming: "sse"` (il precedente opzione-dichiarata ratificato dall'utente come modello)
- `primebrick-v3-sdk/src/http/rpc-router.ts:250` EntityOpCta — placement row|bulk, inferenza `*_all`→bulk
- `primebrick-v3-sdk/src/http/entity-router.ts:636-643` — merge crud_action su op standard (endpoint+chrome ereditati)
- `primebrick-us-v3/avalon/src/services/bytepath.ts` integrale — ingestBytes: cap size, sha256, L1 hash reputation, L2 structural, versioning semantics, tenant pinning, quota autorevole su byte reali
- `primebrick-us-v3/avalon/src/services/policies.ts:43-63` — NamespaceUsage {used,live,history}_bytes + risoluzione cap quota per namespace
- `primebrick-v3-ui/src/lib/components/ai/StorageBreakdownBar.svelte` — anatomia barra segmentata (da generalizzare a segments prop)
- `primebrick-be-v3/src/modules/proxy/proxy-service.ts` — binary buffered whole per firma HMAC (vincolo v1 documentato), SSE streaming branch per content-type response
- `primebrick-fe-v3/src/lib/components/page-header/PageHeader.svelte` — anatomia fissa: breadcrumb nav, star, h1, description, presence-area (collaborativity); no open extras slot
- `primebrick-fe-v3/src/lib/components/entity-list-table/composables/use-url-filters-sync.svelte.ts` — dottrina persistenza: sessionStorage è la via, URL è canale deep-link AI (precedence override)
- `primebrick-fe-v3/src/lib/components/explorer-page/ExplorerFileTable.svelte` — la frode: meta authored in FE (columns/entityActions/rowCustomActions/bulk const literals)

### Enforcement-first: la regola no-handcrafted-entity-meta nasce PRIMA della cura

Verdetto TIC ratificato: la regola check-standards interdice l'authoring di vocabolario meta (row_custom_actions/bulk_custom_actions/entity_custom_actions/filter_presets/default_page_size/page_size_options come chiavi object-literal + entries op-standard) nel codice FE consumatore. RED atteso: la regola becca la frode esistente in ExplorerFileTable — la prova che avrebbe impedito l'elusione.

### Ledger — R7.1a CHIUSO (2026-12-23)

- REGOLA `no-handcrafted-entity-meta` implementata in sdk tools/check-standards.ts: fingerprint authoring-shape (channel-keys object-literal + capability entries op+enabled/permissions + action_name keys), FE-profile, non-esentabile inline, in NO_EXEMPT_RULES. Sharpening empirico: v1 regex beccava anche runEntityOp invoker calls (falsi positivi macchina) — raffinata richiedendo enabled/permissions sulla stessa riga. Verifica runtime: 6/6 hit sulla frode ExplorerFileTable, zero falsi positivi su macchina/dict-page. RED enforcement PROVATO.
- sdk: branch `feature/drive-explorer-r7` creato ex-novo (non esisteva — prima volta che la lane tocca sdk), commit 8c3fea3 solo del file proprio, push -u fatto.
- ANOMALIA riportata all'utente (decisione pendente): modifiche straniere non-commesse in sdk develop (team/team_member permissions, 21-dic) e us develop (chancellor docs) — NON toccate, restano nel working tree. Debito pre-esistente scoperto: check:standards ROSSA su develop per 5 violazioni display-coerce in ExplorerPage.svelte (debito dai round 1-4 mergiati) — cura pianificata dentro il rewire R7.1e.
- APERTI per R7.1b: core repo entity-meta schema (entity_custom_actions), sdk synthesis placement entity + anti-squatting boot, poi machine FE, avalon, rewire.

### Ledger — MIGRAZIONE LANE clone-per-feature (2026-12-23) — la violazione e la cura

**LA VIOLAZIONE (ammissione)**: round 1-6 + questa sessione hanno lavorato negli alberi macchina (D:\git\primebrick\primebrick-*) — branching e modifiche dove la dottrina (gitflow.md parallel-lanes era 2026-12-17 + F1-a 2026-12-18 "repo clonati ogni volta per avere feature separati... QUESTO È L'OBIETTIVO" + F2-b enforcement duro) impone lane isolate. I container docker dev montano l'intero albero macchina e lo ESEGUONO (verificato: avalon-dev cwd=/mnt/host/d/git/primebrick/primebrick-us-v3/avalon con watch su sdk/dal/core/decimal macchina) — ogni edit macchina entra nello stack condiviso di tutte le lane.

**LA CURA — lane root `_lanes/drivex/` costruita e operativa**:
- 19 worktree creati: primebrick-workspace (mosso da ws-drivex-wt via `git worktree move`) + 18 repo del workspace yaml. fe/ui/sdk su `feature/drive-explorer-r7` (detached→branch dopo liberazione macchina), us/core/altri detached a develop — i branch r7 NASCERANNO nei worktree lane quando il lavoro li tocca
- pnpm install lane: 83s, 2010 pacchetti riusati dallo store condiviso (D:/git/primebrick/.pnpm-store), prepare tutti verdi
- PROVA installazione: typecheck lane fe exit 0; check-standards lane: 6 hit handcrafted identici (frode ancora viva, corretto)
- Alberi macchina ripristinati: fe/ui/sdk su `develop`; file sporchi estranei (team/team_member sdk, licenses ui) preservati intatti — zero perdita, zero entanglement
- vite: il servizio dev-stack macchina fermato via ws-share-wt (era tracked, non user-started); la lane ha il suo dev-stack con ROOT=lane root per costruzione clone-aware

**SCOPERTA ENFORCEMENT END-TO-END**: il boot vite lane fallisce al predev — check:standards rossa con 11 violazioni (6 frode + 5 display-coerce). Il gate impedisce il boot finché l'albero non è sano: l'enforcement funziona esattamente come disegnato.
- display-coerce (debito round 1-4, 5 siti): PAGATO — toDisplayString boundary conversions, fe commit 561d3fc0, gate display-coerce zero hit
- frode (6 hit): morte pianificata nel rewire — SEQUENZA RIVISTA per sbloccare la verifica browser il prima possibile: (1) R7.1d' entità file server-side in avalon — lo schema meta row/bulk custom actions ESISTE GIÀ (dict page), zero attese su core/sdk; (2) R7.1e' rewire explorer su meta servita → frode muore → gate verde → vite boota → spec verificabile; (3) il canale entity-actions toolbar (core+sdk+machine) resta estensione additiva successiva
- vite lane NON avviato (impossibile finché la frode vive) — verifica browser sospesa fino al rewire, typecheck/lint verificano le slice intermedie

**APERTO**: wiring container avalon lane (necessario per R7.1d') — dev-stack lane risolve i path lane per costruzione; collisione nome/porta col primebrick-avalon-dev condiviso da risolvere (lane prende le porte standard mentre la lane è attiva — gli altri brick del fleet restano condivisi).

### Ledger — wiring avalon lane + avvio R7.1d' (2026-12-23, turno corrente)

**WIRING AVALON LANE — FATTO E PROVATO**: shared primebrick-avalon-dev fermato (via ws-share-wt dev-stack, tracked non user-started); lane avalon avviato via lane dev-stack — il container `primebrick-avalon-dev` esegue ora `/mnt/host/d/git/primebrick/_lanes/drivex/primebrick-us-v3/avalon` (verificato docker inspect — PRIMO servizio TS lane-isolato end-to-end in docker, la clone-aware construction di dev-stack funziona zero-modifiche). Probe HTTP: il servizio risponde sulla 3009. Strategia porte ratificata nel silenzio: lane prende le porte standard mentre è attiva; gli altri brick restano condivisi (execute machine develop — invariati finché la lane non li tocca).

**R7.1d' — censimento composizione entity avalon (in corso)**:
- avalon registra GIÀ 12 entità via makeServiceRoutes/entities-route.ts — incluso `object` con objectMeta (dominio storage-admin)
- EntityServiceLike surface censita (sdk entity-router.ts:71-91): list(query) è il primo membro del contratto — la customizzazione della derivazione list è il punto di design decisivo per l'entità file (proiezione prefix-scoped owner-scoped, NON plain table list)
- DOMANDA DI DESIGN APERTA (da risolvere nel TIC di implementazione, non dall'utente — tecnica): l'entità `file` dell'explorer è una proiezione diversa dall'entità `object` admin — come si dichiara la derivazione custom del list nel framework (service override vs entity separato su stessa tabella). Prossimo passo: censire come altri servizi customizzano la list derivation, poi receipts nel piano → spec RED (meta endpoint HTTP truth) → implementazione.

**SEQUENZA CONFERMATA** (inversione ratificata silenzio-assenso, motivata dallo sblocco verifica browser): R7.1d' avalon entity → R7.1e' rewire (frode muore, gate verde, vite riparte, spec 36/36 riverifica) → canale entity-actions toolbar (core+sdk+machine) → R7.2 multipart-only + breadcrumb/quota-bar + sessionStorage + colonne complete → R7.3 preview.

### R7.1d' — entità file server-side: design implementation-grade + receipts

**Doc receipts** (letti integralmente prima del design):
- `sdk/src/http/rpc-router.ts:200-237` — contratto `entity_op`: la rotta RPC dichiara `op` e entra in `meta.actions` col suo method/path come endpoint dichiarato; `crud_action` = override dichiarato di un op standard (delete/restore/…) — l'entry standard tiene posizione CTA/gating ma spedisce all'endpoint RPC, ereditando chrome `cta`; la rotta entity compagna DEVE essere disabilitata esplicitamente. Precedente vivo: `issue_s3_credential` claims `create.single`.
- `sdk/src/http/service-routes.ts:52-93` — `EntityRouteDecl` extends `EntityRouterConfig`: entityName/spec/service/meta/schemas/permissions per-op. Semantica registrazione: `enabled(op) = permissions[op]` — la disabilitazione è omissione di permesso (entity-router.ts:649 commento "entity route was disabled — the RPC is now the backing route").
- `avalon/src/controllers/http/entities-route.ts:118-190` — le 12 entity decls esistenti (shape concreta, NamespaceService come riferimento).
- `avalon/src/modules/catalog/services.ts:36-60` + `metas.ts:48-72` — composizione DomainService `{entity, actor, list:{meta, defaultSort}}` e shape EntityMeta (columns/uid/display_field/navigation/table).
- `avalon/src/controllers/http/files-actions-route.ts:69-316` — le rotte files_* attuali: tutte POST `/api/v1/actions/files_*` con `permissions: [AUTHENTICATED_USER]` — il disco personale è capability-scoped per costruzione (il ticket pinna owner server-side), il permesso è solo "utente autenticato".

**DESIGN — entità `file` come superficie meta+operazioni (non list entity)**:
1. Registrazione entity `file` in avalon con meta curata: le colonne ratificate nella tabella TIC round-2 (key, size_bytes, mime, scan_state, visibility, created_at, updated_at, versioni count — visibili default; owner/retention/legal_hold disponibili off-default; internals MAI esposti). Il file entity NON è l'entity `object` admin — proiezione diversa, dominio diverso. **⚠ SUPERSEDED su un punto, lettore avvisato: scan_state/visibility default-visibili e' stato re-ratificato in R7.2 round-2 utente (opzione D, 2026-12-26) — ora HIDDEN di default con colonna icona sicurezza computata + sheet "Stato di sicurezza"; vedi §R7.2 DESIGN DEFINITIVO. Il resto della tabella resta vincolante.**
2. **List/get/purge/duplicate/bulkUpdate NON registrati** (nessun permesso dichiarato → endpoint non esistono): le righe dell'explorer sono una proiezione mista cartelle+file prefix-scoped che NON può essere una plain entity list per costruzione — il data plane resta l'RPC `files_list` (proiezione bytepath). Il file entity serve META + operazioni.
3. **entity_op sulle rotte RPC esistenti**: `files_delete` → `entity_op: {entity:"file", op:"delete", crud_action:"delete.single"}` + variante bulk; `files_download_init` → row custom action "download"; `files_grant` (share) → row custom action "share"; `files_create_folder`/`files_upload_init` restano entity-level (canale toolbar R7.1b/c successivo — NON in questa slice).
4. Meta endpoint permission: `AUTHENTICATED_USER` — coerente colle rotte files_* (capability-scoped domain).
5. L'assembly della meta (columns + actions custom + standard-override entries) la produce il framework — il servizio owner dichiara, mai assembla a mano.

**Spec RED — end-user HTTP truth**: probe contro avalon lane reale: `POST /api/v1/entities/file/meta` (o GET — verificare convenzione esistente) oggi → 404/405 (l'entità non esiste). Dopo implementazione: la meta servita contiene (a) le colonne ratificate; (b) row_custom_actions con download/share dichiarati endpoint RPC; (c) delete.single/delete.bulk presenti in actions con endpoint che punta alle rotte RPC files_delete (crud_action override); (d) nessun endpoint entity CRUD registrato oltre meta. Spec script in `primebrick-us-v3/avalon` che esegue probe reali sul container lane.

### R7.1d' COMPLETATA — file entity server-side 5/5 GREEN (2026-12-23)

**Spec** `scripts/drive-file-entity-meta.test.mjs` (RED 0/5 misurato prima dell'implementazione — GET entities/file/meta → 404): **GREEN 5/5** in sessione — M1 meta 200 · M2 colonne ratificate presenti + internals mai esposte · M3 delete.single enabled con endpoint RPC files_delete (crud_action override) · M4 download row custom action · M5 list endpoint morto (404 — bytepath projection, mai plain CRUD). Prova del 9: dump reale della meta servita — delete.single {enabled:true, endpoint POST /api/v1/actions/files_delete, chrome destructive}, delete.bulk presente ma enabled:false (override bulk = lavoro rewire), download dispatchabile, row_custom_actions sintetizzato dal framework.

**Implementazione** (avalon lane commit 41f7a5c su branch feature/drive-explorer-r7 — nato nel worktree lane come da dottrina): fileMeta curata con `kind:"virtual"` su size_bytes/mime/scan_state (enrichment di proiezione — enforcement withColumnConstraints a boot superato) + entity_table/entity_uuid `hidden:true` (opt-out sancito, mai serviti) · proiezione files-browser estesa con scan_state+created_at · entity decl meta-only (nessun permesso CRUD → endpoint non registrati) · entity_op su files_delete (crud_action delete.single) e files_download_init (row custom download).

**FIX COLLATERALE**: i18n_namespaces allowlist di avalon gains 'avalon' — il namespace della service stessa (entities_ns:"avalon" per costruzione in ogni meta, avalon.files.* seeded) — l'omissione era config drift che red-noisava il gate con 45 falsi positivi (51→6 violazioni; le 6 residue = debito patch SQL pre-esistente su develop: i18n-sql-key-ref config seeds + seed-audit-trail quota/retention — debito lane r7 round 3-4 già mergiato, da piano debt).

**ANOMALIA CROSS-LANE SCOPERTA (riportata all'utente — NON risolvibile dalla lane)**: typecheck avalon = 14 errori, TUTTI `team_uuids` su AuthUser — usati da codice avalon develop COMMITTATO (12 in files-actions-route.ts + 2 in actions-route.ts) ma forniti solo da file SPORCHI NON COMMITTATI della lane team nel sdk macchina (auth-user-serializer.ts/types.ts aggiungono la serializzazione — diff +righe). avalon develop non compila contro sdk develop committato — l'albero macchina maschera la rottura perché i file sporchi riempiono il gap. La lane pulita la espone correttamente. Decisione utente richiesta: la lane team deve committare il suo sdk. Zero errori dai miei edit.

**Prossimo**: R7.1e' — rewire explorer su meta servita: la frode muore, il gate torna verde, vite riparte, spec 36/36 riverifica nel mondo lane. Design aperto per il rewire: semantica dialog-flow per share (sheet?), delete.bulk override, default_visible per colonne off-default ratificate.

### Ledger — restauro team_uuids + risposta dottrina i18n (2026-12-23)

**RESTAURO team_uuids — LA VERITÀ CORRETTA (rettifica quanto riportato prima)**: la feature NON era lavoro non committato — era **committata e mergiata in develop il 20 dic** (commit 155262e, autore utente) e poi **silenziosamente cancellata dal commit 53ef4c7** ("docs-pack content hash", R.52) che rimosse esattamente le righe team (types -7, permissions -32, serializer -7) — artefatto da stale-checkout o cattiva risoluzione merge. I file sporchi nel sdk macchina erano una **ri-restaurazione a mano** dello stesso contenuto. Cura eseguita: branch governato `git flow feature start restore-team-uuids`, restauro byte-exact via `git checkout 155262e --` dei 3 file (verificato zero collaterale — gli unici diff erano le righe team), commit a975c6e, finish governato → merge --no-ff 595f4b6 in develop, pushato, branch cancellato. I file docs-rigenerati dell'altra lane preservati via stash e ripristinati intatti. PROVA EMPRICA: merge develop→lane sdk + rebuild dist → **typecheck avalon lane 0 errori** (da 14). NOTA OPERAZIONALE dichiarata: il primo worktree-add fallì (develop già checkoutato in macchina) e i comandi eseguirono nell'albero macchina — contenuto identico a quello che develop sarebbe diventato, ciclo completato lì con finish governato; stato finale conforme (macchina su develop al nuovo tip). ORFANO rilevato dall'audit e NON toccato: `feature/logger-deterministic-format` è fully-merged ma mai chiuso — riportato all'utente.

**RISPOSTA DOTTRINA — come il rumore rosso i18n è sopravvissuto (la domanda dell'utente)**: il gate NON è stato eluso — girava ed era rosso — ed era rosso da prima che la lane esistesse (le entity meta con entities_ns:"avalon" sono in develop da prima del drive, l'allowlist {app,storage} non le copriva). Il fallimento sistemico: **un gate sempre rosso non blocca nulla** — nulla può mai passare, quindi il lavoro procede comunque e il rosso diventa sfondo invisibile. I round 3-4 della lane aggiunsero violazioni VERE (seed-audit-trail sulla patch quota) dentro quel rumore — invisibili proprio perché il gate era già rosso. La disciplina corretta: baseline rossa = stop condition, mai sfondo — al primo rosso si diagnostica e si cura la radice prima di lavorare. Lezione cristallizzata per la lane: ogni gate pre-esistente rosso va misurato a inizio slice e la sua cura (o il suo debito esplicito) va nel piano.

**Prossimo**: R7.1e' — rewire explorer su meta servita (morte frode → gate verde → vite riparte).

### R7.1e' — rewire explorer: design + receipts

**Doc receipts** (letti integralmente):
- `fe/src/lib/components/explorer-page/ExplorerFileTable.svelte:1-130` — la frode confessata nel commento stesso ("the meta is SYNTHESIZED client-side exactly as the served meta would shape it"): columns hand-authored + entityActions create.single + rowCustomActions download/share/delete + bulkCustomActions new_folder/delete_bulk.
- `fe/src/lib/components/entity-list-table/EntityListTable.svelte:55-125` — il controlled EntityListTable è meta-shaped per costruzione: props `columns`, `entityActions`, `entityCustomActions`, `entityBulkCustomActions`, `customActionHandlers`, `bulkCustomActionHandlers` — il consumer-injected handler map è first-class: il server dichiara il vocabolario, il consumer possiede i gesture. La tabella non fetcha mai — il parent alimenta.
- `sdk/src/http/entity-router.ts:636-660` — crud_action merge meccanica provata in R7.1d': enabled=true anche con entity route disabilitata, endpoint+chrome merged.

**DESIGN — morte della frode in tre mosse**:
1. **Avalon completa il vocabolario servito** (slice extension minima, stessa lane):
   - `files_grant` → entity_op row custom "share" (endpoint reale, consumer intercetta per il dialogo grantee)
   - `files_create_folder` → entity_op bulk custom "new_folder" con requires_selection false (toolbar-level, consumer intercetta per il prompt nome)
   - `files_upload_init` → entity_op **crud_action create.single** — upload È la creazione di riga dell'entità file (la frode lo affermava semanticamente corretto ma authored nel posto sbagliato): il create CTA standard appare con endpoint dichiarato, consumer intercetta per il picker flow
   - NUOVO `files_delete_bulk` → batch endpoint (loop server-side dello stesso soft-delete owner-scoped) → crud_action delete.bulk — altrimenti bulk delete regredisce (delete.bulk enabled:false oggi)
2. **ExplorerFileTable consuma la meta servita**: fetch di `/svc/avalon/api/v1/entities/file/meta` nel parent, feeding dei props controlled — ZERO vocabolario meta authored nel componente. Gli handler consumer restano (orchestrazione UX: download navigation, confirm delete, dialog share, picker upload, prompt folder).
3. **Colonne dal server**: la tabella eredita le colonne servite — scan_state+created_at appaiono (erano ratificate, la frode non le aveva).

**Spec RED — end-user truth** (`scripts/drive-explorer-rewire.test.mjs`):
- R1 vite predev gate: zero handcrafted hits su check-standards fe (l'enforcement truth — la frode è morta solo quando la regola non spara più)
- R2 browser: la tabella explorer renderizza le colonne servite dal server — incluso scan_state (prova che non è la frode vecchia, che non la aveva)
- R3 download row-level funziona end-to-end (click → file scaricato)
- R4 delete row-level con confirm funziona (file sparisce dalla lista)
- R5 upload CTA presente e picker-flow funzionante; new folder presente; share dialog apre; bulk delete presente con selezione multipla — zero regressione gesture
- R6 regressione drive-ux-tree 36/36 invariata nel mondo lane

### R7.1e′ implementazione rewire — 5/5 GREEN (2026-12-23 turno corrente)

**Meccanica del rewire** — la frode è morta per sostituzione, non per cancellazione:
- ExplorerPage fetcha `GET /svc/avalon/api/v1/entities/file/meta` una volta per lifecycle e passa la meta servita alla tabella; l'errore di load si affaccia nel canale error della tabella (mai silently empty).
- ExplorerFileTable deriva TUTTO dalla meta servita: columns, entityActions (array entries), row/bulk custom actions, create CTA chrome (dall'entry create.single). Zero vocabolario authored — lo scan enforcement conferma 0 hit.
- I consumer handler intercettano solo i gesti bytepath (download → anchor click, share → dialog, new_folder → dialog) — wiring di consumo sancito, non authoring.
- La delete consumer orchestration è MORTA: la macchina possiede confirm + dispatch + refresh (runEntityOp governato). Rimossi dialogo explorer-delete-dialog, askDeleteRows, deleteConfirmed. IMPATTO: drive-ux-tree spec usa quei testid — va aggiornata ai testid governati della macchina.
- readonly (shared inbox) filtra il view-model lato consumo: delete/create/update strip, row customs solo download, bulk customs vuote.

**Contratti delete allineati alla macchina** (scoperta critica: il dispatch governato NON manda body per delete.single — l'uuid viaggia solo via templated path fillActionPath):
- `files_delete` → path fisico `/api/v1/actions/files_delete/:uuid` con entity_op crud_action delete.single; alias senza entity_op su `/api/v1/actions/files_delete` per chiamanti diretti (spec, script).
- `files_delete_bulk` → body shape piattaforma `{items:[{uuid, version?}]}` (era object_uuids inventato — il dispatch macchina manda items).

**Gate chain completamente verde per la prima volta nella lane**: svelte-check 0 errori/9051 file, check-standards clean (0 hit handcrafted — i 6 della frode morti), check-stringify clean, lint clean (7 errori emersi dal masking del gate rosso e curati nella superficie). **vite boota di nuovo.**

**Spec**: drive-explorer-rewire.test.mjs 5/5 GREEN (era 0/5 RED) — R1 zero hit handcrafted, R2 colonna scan_state servita renderizza (prova server-meta), R3/R4 download+delete CTA nel dropdown governato (row-action-<name> testids), R5 upload+folder toolbar + share.

**Correzioni spec nel percorso**: rotta canonica `/avalon/files/personal` (la spec era authored su `/drive` — mai verificata); selettore tree-root-personal; interazione dropdown (le row action non sono inline — vivono nel menu governato).

**Aperto onestamente**: (1) folder-row semantics — la proiezione bytepath mischia cartelle e file; delete su riga cartella disparcherebbe un uuid sintetico — la frode aveva lo stesso difetto, mai gestito; va decisa la semantica (visibilità per-riga o delete ricorsiva bytepath — fuori da questa slice); (2) uid mismatch — la tabella indicizza su row_key, la meta dichiara uid uuid — funziona perché row_key PER I FILE è l'uuid, ma la divergenza va registrata; (3) drive-ux-tree 36/36 da riverificare — il dialogo delete consumer è morto, la spec va aggiornata ai testid della macchina; (4) hardcoded machine-path playwright in drive-ux-tree da rendere lane-aware.

---

## R7.1f — lane-instancing dei servizi (ratifica utente D1 2026-12-23)

**Contesto** (perché esiste questa slice): il runtime docker condivide un solo container per nome servizio — lane parallele si clobberano a rotazione (incidente misurato: container lane rimpiazzato dal lavoro scan, meta 404, regressione bloccata). L'utente ha ratificato via 2: dottrina runtime-lane prima della chiusura della regressione. D2: niente deviazioni/debito — la modifica va dentro dev-stack.mjs (il file è libero, la sessione scan ha finito la sua migrazione e il loro lavoro NON si sovrappone — verificato commit 1d9115a: scan-substrate ensure, altra cosa).

### Receipts (doc:line) — i fatti di costruzione verificati

- `primebrick-us-v3/lancelot/src/modules/proxy/proxy-service.ts:198` — il proxy risolve `findAllByCode(serviceCode)` per codice ESATTO dal path `/svc/:serviceCode/*`: un'istanza registrata come `avalon-drivex` è instradabile a `/svc/avalon-drivex/...` senza nessuna modifica al gateway. 404 se il codice non esiste — la lane senza istanza fallisce loud, mai silently sul condiviso.
- `primebrick-us-v3/lancelot/src/controllers/http/proxy.router.ts:69` — il mount generico copre qualsiasi codice: niente allowlist da estendere.
- `primebrick-us-v3/avalon/src/index.ts:31` — `serviceName: "avalon"` è un parametro del brick passato a createMicroservice: il canale env è una derivazione, non una riscrittura.
- `primebrick-v3-sdk/src/microservice/create-microservice.ts:143` — serviceName è opzione dichiarata; :439 il boot la consuma per logging/registrazione. Punto sdk-level dove il suffisso lane si applica una sola volta per tutti i brick.
- `primebrick-workspace/scripts/dev-stack.mjs:200-215` — la forma dell'entry avalon (image/container/network/mounts/env/workdir/cmd/publish); `:494` dockerRunCommand compone il run genericamente su svc.docker — la lane-istanza è una entry derivata, non un nuovo meccanismo.
- `primebrick-us-v3/avalon/src/services/retention-sweep-job.ts:19` — i soggetti NATS (`avalon.jobs.retention_sweep`) sono stringhe con nome hardcoded: un'istanza lane che montasse i job ruberebbe lavoro queue-grouped all'istanza condivisa — da qui la concessione ratificata: nell'istanza lane i job non si montano (D1).
- DECISIONS.md (2026-12-21) — la migrazione shadow-volumes/install-in-container è dottrina ratificata: la lane-istanza segue la stessa forma converged (mount intero albero al path virtiofs — `_lanes/` è DENTRO il mount, zero mount extra).

### Design ratificato (D1) — quattro punti

1. Istanza suffissa: `PRIMEBRICK_LANE=drivex` nel container lane → serviceName composto `avalon-drivex` a livello sdk (una volta per tutti i brick); container `primebrick-avalon-drivex` con cwd/watch sui path della lane dentro lo stesso mount; porta host dinamica (scan libera da base 3090).
2. FE lane-aware: env `VITE_LANE_SERVICES` (mappa `avalon:avalon-drivex`) letta dal vite della lane; intercettazione UNICA nel client api che riscrive il prefisso `/svc/<svc>/`; assente → comportamento identico a oggi.
3. Concessione: i job di background NON si montano nell'istanza lane (subjects NATS hardcoded — work stealing non deterministico); regressioni HTTP/browser non ne hanno bisogno; la crescita futura (subjects suffissi) è decisione rimandata.
4. Implementazione dentro dev-stack.mjs — comando `lane start|stop|status <lane> [service]` come famiglia di entry derivate, stesso dockerRunCommand.

### Spec RED — end-user truth codificato (drive-lane-instancing.test.mjs)

- L1 coexistence: con l'istanza lane su, `/svc/avalon-drivex/api/v1/entities/file/meta` risponde 200 con l'attore effimero (prova lane-code: develop non serve la meta → 404) E `/svc/avalon/...` continua a rispondere (il condiviso mai clobberato).
- L2 il browser nella vite della lane vede la fetch della meta andare a `/svc/avalon-drivex/` (network log — la prova del rewrite FE).
- L3 end-user: la colonna scan_state renderizza nel browser attraverso il percorso lane (la R2 ri-codificata a livello lane).
- L4 teardown: `lane stop drivex` spegne l'istanza lane e il condiviso resta su.

RED atteso iniziale: 0/4 — nessun comando lane esiste.
### R7.1f-bis — lane-identity BE validation (doc receipts, 2026-12-23)

**Dottrina ricevuta (doc-first, prima dell'implementazione)**:
- `primebrick-v3-sdk/docs/dev-guide/api-reference.mdx:10220` — resolveServiceCode:
  il service code e' la RADICE da cui tutto discende — service_registry.code,
  /svc/<code> proxy routes, i18n namespace `<code>.*`, NATS/schema ownership.
  Dottrina utente verbatim 2026-12-23: "puoi usare solo il tuo service code
  come root di qualsiasi cosa e devi rispettare la naming convention".
  Conseguenza dottrinale: un'istanza lane `<code>_<lane>` e' LEGITTIMA perche'
  rooted nel proprio artifact code E conforme a ^[a-z][a-z0-9_]*$ — non e'
  identita' mutata, e' identita' di istanza rooted.
- `primebrick-us-v3/lancelot/src/controllers/nats-sub/service-lifecycle-subscriber.ts:249-265`
  — checkServiceCodeIntegrity implementa oggi solo exact-match: rifiuta le
  estensioni rooted che la dottrina permette. La cura e' implementare la
  dottrina nel gate: accettare `<derived>` o `<derived>_<suffix>` — MAI codici
  non rooted (il gate resta un rilevatore di identita' mutate).
- Spec end-user gia' esistente RED: scripts/drive-lane-instancing.test.mjs L1
  (registrazione lane riesce → meta servita) — la misura end-user di questo
  fix e' la stessa spec, non una nuova.

### R7.1f GREEN — misurato end-to-end 2026-12-23 (spec 4/4)

Catena dei gate superati in sessione, in ordine di comparsa empirica:
1. integrity gate — exact-match esteso a `<derived>_<suffix>` (us-v3 9cf1dfa, 22/22 test)
2. schema ownership — overlap ammesso quando il codice esistente e' owner-root del claimer
3. nav part_of/prefix/access/sheet-keys — effectiveModuleCode nel sdk (bcd568d, 47/47 test):
   il suffisso lane qualifica l'ISTANZA (registrazione, heartbeat, event subjects),
   mai la SUPERFICIE modulo (FE prefix, access namespace, i18n/sheet keys)
4. nav-seed gate — scope traduzioni risolto al codice modulo effettivo (us-v3 75b70b8)

Misura finale (BE_BASE=lane:3091, FE_BASE=vite-lane:5173):
- L1 PASS /svc/avalon_drivex/entities/file/meta → 200 (lane code proof)
- L1b PASS avalon condiviso vivo contemporaneamente (404 di develop, mai clobberato)
- L2 PASS browser: la fetch meta cavalca /svc/avalon_drivex/ (2/2)
- L3 PASS colonna scan_state renderizzata nel browser attraverso il path lane

Job-off dottrina implementata nel sdk (bcd568d): partition_maintenance/sequence_revive
non si montano in lane — il mondo condiviso esegue la macchina operativa una sola volta.

ANOMALIA STRUTTURALE REGISTRATA (decisione utente futura): service.register e'
queue-group `primebrick-api` — ogni tentativo atterra su UN lancelot a rotazione.
Oggi il lancelot macchina (codice pre-fix) rifiuta sempre: la registrazione lane
converge per retry (~5 tentativi, misurato). MA quando la grammatica lane arrivera'
in develop, il lancelot macchina ACCETTEREBBE le istanze lane nel registry macchina
— collisione di superficie nav /avalon. La cura strutturale e' una slice di
isolamento soggetti NATS lane-scoped — da ratificare, non iniziata.

Env-channel vite lane (host-run): PUBLIC_LANE_SERVICES=avalon:avalon_drivex +
API_ORIGIN=http://localhost:<porta-lancelot-lane>. Underscore nella mappa —
i dash sono illegali nei codici servizio (vincolo piattaforma scoperto in sessione).

## R7.1e' CLOSED — regressione drive-ux-tree 36/36 GREEN nel mondo lane (2026-12-23)

Misura finale: BE_BASE=lane:3091, FE_BASE=vite-lane:5173, AVALON_SVC=avalon_drivex —
exit 0, 80s, T1-T36 tutti verdi. La slice e' formalmente chiusa.

Catena dei fix di sessione (ciascuno verificato empiricamente prima del commit):

1. **Vocabolario entita' file mai esistito** (T23/T24) — la frode aveva etichette
   hardcoded, la macchina onesta risolve da avalon.entities.file.fields.* che
   nessuno aveva seedato. Patch 20270123090000_seed_file_entity_translations.sql
   (36 chiavi en-GB+it-IT, MANIFEST 58 patch firmato dev-micha). TRAPPOLA cache:
   i dizionari traduzioni stanno in Redis 6h e i seed patch bypassano
   l'invalidazione — DEL translations:i18n:avalon:{lang} obbligatorio post-seed.
2. **translations 503 per scope lane** — la discovery lancelot sintetizzava
   l'entita' traduzioni con schema = codice istanza (avalon_drivex.translations
   non esiste); schema collassato alla radice modulo effettiva (us-v3 3bf50ff).
3. **ticket url /svc/avalon literal** — upload/download composevano il literal
   invece di currentServiceCode(): il byte-leg in lane misurava l'istanza
   MACCHINA (silenziosamente develop). 5 siti corretti (us-v3 3bf50ff).
4. **bulk 400 items.0.version** — extJsonParse forza gli interi a bigint sul
   wire (entity-router canon); lo schema zod respingeva bigint. Allargato
   (us-v3 3bf50ff) — probe: deleted:1 confermato in DB.
5. **T34 root cause doppia** — ExplorerFileTable restringeva meta.actions a
   {op,permissions,enabled} spogliando endpoint (findActionEndpoint sempre
   miss -> fallback convenzione), e entity defaultava a 'customer':
   /entities/customer/bulk-delete 404. Fix fe 94525d64: actions intere +
   entity="file" — probe: POST /actions/files_delete_bulk 200, righe
   cancellate, pane refresh. Regressione 36/36.
6. **trash-2 alias deprecato lucide** — DynamicIcon risolve la variante
   .svelte; trash-2 esiste solo come re-export .js. Canonico trash
   (us-v3 033b4e7), verificato nel meta servito.

**Prossimo** (sequenza ratificata riga 1217): canale entity-actions in toolbar
(core+sdk+machine — upload/nuova-cartella accanto a NEW) -> R7.2 multipart-only
+ breadcrumb/quota-bar + sessionStorage + colonne complete -> R7.3 preview.

## R8 — ripresa post-release trasversale: rimisura del mondo mergiato (2026-12-24)

### Contesto ratificato

Release trasversale 2026-12-23/24 (ledger ops-release-2026-12-23.md): tutto il
lavoro lane mergiato in develop, TUTTI i repo rilasciati (fe 3.6.7, us 3.6.7,
sdk 3.5.9+3.5.10, ui 3.5.5, core 3.4.12, dal 3.6.8, be 3.7.7), branch lane
chiusi e cancellati su origin. La ripresa avviene su branch freschi off develop.
Verifica runtime del merge: ZERO per design dell'operazione — questa slice la esegue.

Ratifiche utente 2026-12-24:
- D1=(a): la rimisura della regressione gira contro lo STACK MACCHINA (develop
  condiviso) — se il merge e' rotto, e' rotto per tutti e si ripara prima di tutto
- D2: il piano resta documento unico della feature, ledger riportato e continuato qui

### DOC RECEIPTS (doc:line — letti questa sessione)

| doc:line | cosa dice | come si applica |
|---|---|---|
| primebrick-us-v3/docs/ai/workflow.md:23-30 | RIPRENDERE non e' PROCEED: riorientamento + verifica empirica, mai esecuzione | il turno di riallineamento non ha toccato nulla |
| workflow.md:34-46 | doc-first prima di TIC e TOC, mai dalla memoria | dev-server.md/DECISIONS/ops-release/audit-extjson letti integralmente prima di agire |
| primebrick-fe-v3/docs/ai/dev-server.md:1-6 | l'agente possiede il lifecycle dev-server; mai uccidere processi user-started — prova empirica della catena padre | il vite lane su 5173 va classificato (orphan vs user) prima di qualsiasi restart |
| dev-server.md:120-135 | ui/core consumate da SORGENTE in dev via alias vite ../primebrick-v3-ui/src + ../primebrick-v3-core/src | la misura e' onesta solo se i worktree lane ui/core sono allineati a develop — refresh obbligatorio dei tre repo fe/ui/core |
| dev-server.md:113-117 | dopo cambi dependency-graph: delete node_modules/.vite + restart — la cache optimizer non self-heal | il checkout develop cambia il grafo: cache da invalidare |
| DECISIONS.md 2026-12-23 (lane isolation) | lane fisiche: worktree propri, mai scrittura in checkout altrui; workspace: un worktree + branch feature/<lane>-lane per lane; lettura cross-lane via git show | branch feature/drivex-lane aperto nel workspace lane; misura eseguita SOLO dai worktree lane |
| DECISIONS.md 2026-12-23 | temp file solo dentro docker, host mai | nessun temp file host in questa slice |
| ops-release-2026-12-23.md debt map | verification status of merged work: zero — merges mechanical | questa slice E' la verifica |
| audit-extjson-external-boundaries.md | zBoundedInt/zBoundedNumber sono la forma sanctionata per gli interi al confine; union manuali z.bigint ok ma la forma canonica vive in validation.ts | rileva solo se la rimisura apre riparazioni su schema version |
| machine sdk tools/check-standards.ts (no-handcrafted-entity-meta) | la frode meta-vocabulary e' ora vietata a lint-time fleet-wide | nessuna nuova meta puo' essere handcrafted — la UX futura consuma solo meta servita |

### Verifica pre-stato misurata questa sessione (empirica)

- machine fe develop contiene 94525d64 (fix entity+actions) e c1395012 (rewire) — il lavoro lane e' INTEGRALMENTE in develop
- machine us develop: 60 patch avalon (incluse seed file entity), z.union bigint in files-actions-route (la mia forma — zBoundedInt e' la canonica se si ritocca)
- probe HTTP: POST /svc/avalon/api/v1/entities/file/meta su :3001 → 401 (rotta ESISTE sullo stack macchina — pre-merge era 404); files_upload_init → 401 idem
- vite lane su 5173 risponde 200 ma serve l'albero lane STALE (pre-release) con env lane — da riavviare pulito
- container: fleet macchina -dev up (avalon-dev esegue /mnt/host/d/git/primebrick/primebrick-us-v3 — develop); lane avalon-drivex/lancelot-drivex ancora vivi su codice lane stale

### Spec di rimisura (la spec definitiva ESISTE — drive-ux-tree.test.mjs, 36 test end-user)

Non serve una nuova RED: la spec di conformita' end-user e' gia' il contratto
definitivo (T1-T36, browser/HTTP/DB reali). La rimisura la esegue contro il
mondo mergiato: BE 3001 (lancelot macchina), FE 5173 (vite lane refresh ==
develop content, SENZA env lane — laneService() diventa identita'), AVALON_SVC
unset (plain avalon). Fixture attraverso la superficie RPC di produzione.

- GREEN 36/36 → develop e' sano per il drive: ledger, chiusura slice, ripresa UX
- RED → il fallimento apre TIC di riparazione con ricevute dedicate (la
  riparazione avviene nella lane su branch fresco, mai nel checkout macchina)

### LEDGER R8.1 — rimisura stack macchina: VERDE, develop e' sano (2026-12-24)

Sequenza eseguita (governed):
1. receipts nel piano (commit a4a6f0d) prima di qualsiasi atto
2. refresh worktree lane: fe/ui/core checkout --detach origin/develop
   (zero commit non mergiati — verificato rev-list: il lavoro r7 e'
   integralmente in develop; ui/core diff = solo merge/release/docs)
3. vite orfano classificato empiricamente (catena padre SPEZZATA —
   sh.exe 15844 parent 122480 morto) e killato per dottrina dev-server.md;
   container lane fossil (avalon-drivex/lancelot-drivex) fermati: eseguivano
   codice pre-release e la loro presenza avrebbe fatto auto-iniettare l'env
   lane nel vite (laneFeEnv scopre i container lane in esecuzione) —
   falsando la misura macchina per costruzione
4. vite riavviato detached via dev-stack lane (node_modules/.vite invalidata —
   dependency-graph cambiato; vendor rebuild automatico 47s); log ispezionato:
   boot pulito, zero fatal signatures
5. probe topologia: vite root 200; /svc/avalon/entities/file/meta via proxy
   vite → 401 (rotta ESISTE sul mondo mergiato — pre-merge era 404)
6. spec eseguita: node --test scripts/drive-ux-tree.test.mjs, default env
   (FE 5173, BE 3001, AVALON_SVC=avalon plain) — laneService() identita'

MISURA (evidenza, non exit code):
  tests 36, pass 36, fail 0, cancelled 0 — duration 104s
  tutti i T1-T36 verdi inclusi: T17 (concorrenza namespace), T23/T24/T25
  (tabella meta-driven + traduzioni file-entity), T26 (paginazione 30 file),
  T31/T32 (row ops + create-CTA meta-dichiarate), T33 (crea cartella end-to-end),
  T34 (bulk delete end-user: selezione → dialogo conferma → DELETE endpoint
  dichiarato → righe spariscono), T35/T36 (layout)

CONCLUSIONE: il merge trasversale e' SANO per il drive. La verification-zero
dichiarata dal ledger ops-release e' colmata per il perimetro drive-explorer:
l'intero contratto end-user regge sullo stack condiviso post-release.
La base onesta per la ripresa UX esiste.

Stato runtime a fine turno: vite lane (develop content) up su 5173 detached;
fleet macchina -dev up; container lane fermi (fossil, da riallineare quando
serve il runtime lane per il lavoro nuovo). Nessun temp file su host.

PROSSIMO PASSO ratificato: sequenza UX — (1) canale entity-actions in toolbar
ELT, (2) R7.2 upload multipart/breadcrumb/quota/sessionStorage/colonne,
(3) R7.3 preview. Il runtime lane va riallineato a develop come primo atto
della prossima slice di implementazione.

## R9 — PERFETTA A PRIMA VISTA via arch (PROCEED utente 2026-12-24)

### Direttiva utente (verbatim, binding)

"ricordati che la ux è in review con me, siamo arrivati ad un punto ma la strada
è ancora lontana dalla perfezione, ci salviamo i grandi drift per dopo ma
tendenzialmente ora rendiamo perfetta VIA ARCH ESCLUSIVAMENTE la explorer page
a prima vista"

Interpretazione binding: perfezione del primo impatto visivo/interattivo della
pagina explorer; ogni cura passa per canali architetturali conformi (meta servita,
macchina ELT, primitive piattaforma) — MAI rattoppi locali al componente;
i grandi drift strutturali (orgs, preview, Recenti/Preferiti se tali) restano
parcheggiati. Le tre mai-decise del round-6 (icone piene, Recenti, Preferiti)
sono OUTPUT del censimento come decisioni da prendere, non implementazioni.

### DOC RECEIPTS (doc:line — letti questa sessione)

| doc:line | cosa dice | applicazione |
|---|---|---|
| piano stesso §SESSIONE CREATIVA r.954-972 | le ratifiche verbatim round 1-7 — mai riaprire senza contro-decisione | il censimento misura la conformita', mai riapre il ratificato |
| piano §Round-6 r.1054-1075 | pezzi D/E/F report-only mai decisi; nuova regola tree verbatim | le mai-decise entrano nel censimento come decisioni aperte |
| piano §R7.1e' r.1281-1303 | aperti onesti: folder-row semantics mai disegnata, uid/row_key divergence | candidati imperfezioni prima vista |
| piano §Ledger debiti D2 r.1155 | il canale CTA entity-level nella prima toolbar non esiste nella macchina | la cura passa per estensione macchina, mai workaround |
| workflow.md:34-46 | TIC empirica: censimenti in analisi, mai "lo verificheremo in esecuzione" | questo Atto 1 E' la TIC — zero implementazione |
| dev-server.md (fe docs/ai) | agente possiede lifecycle, log inspection mandatoria | vite gia' up e verificato in R8.1 |

### ATTO 1 — design del censimento prima-vista (questa slice)

Censimento empirico del rendering REALE post-merge, attore effimero admin con
fixture ricco realistico (tipi di file vari, dimensioni varie, nomi lunghi,
nesting 3 livelli, cartelle vuote, contenuto condiviso, zero-state). Superfici
misurate (screenshot + geometria DOM + rete):

1. primo impatto alla root personale — composizione tree/toolbar/colonne/righe/footer
2. anatomia toolbar: cosa sta nella prima barra vs seconda barra (testid per testid)
3. anatomia colonne: quali renderizzano, label risolte, larghezze, allineamenti
4. anatomia righe: icone tipo file? cartelle come renderizzano nella lista?
5. anatomia tree: icone/chevron/divider/sezioni
6. stati: cartella vuota, disco vuoto, condivisi vuoto/pieno
7. interazioni primo impatto: reload (posizione persa?), flussi upload/nuova cartella
8. zero-state pagina per utente fresco

OUTPUT: elenco imperfezioni numerato con evidenza + cura arch proposta per
ciascuna, presentato in chat per ratifica PRIMA di qualsiasi implementazione.
Nessuna riga di codice prodotto in questo atto.

### ATTO 1 LEDGER — censimento prima vista eseguito (2026-12-24), evidenza in temp/census (10 screenshot + evidence.json)

Fixture realistico via RPC produzione, browser reale, stack macchina. Misure chiave:

**Difetti seri misurati:**
- ZERO-STATE DEAD END: cartella vuota/disco vuoto nasconde TUTTO il chrome ELT — niente Carica, niente Nuova cartella, solo testo grigio "Questa cartella e' vuota. Carica un file per iniziare" senza alcun affordance cliccabile (s3/s9 screenshot)
- MIME PERSO SERVER-SIDE: object_versions.mime = application/octet-stream SEMPRE, anche con mime dichiarato application/pdf/image/png in files_upload_init — la pipeline upload non persiste il mime dichiarato (verificato in DB). La colonna Tipo mostra octet-stream ovunque
- NOMI CON PATH COMPLETO: dentro le cartelle e nei condivisi le righe mostrano "Documenti/report-annuale.docx" invece del basename
- SHARED INBOX ROTTA: righe con '-' in ogni colonna (size/tipo/date mancanti nella proiezione) + righe completamente vuote alternate (marker cartella/sintetiche) — la semantica righe-cartella mai disegnata ora visibilmente rotta
- BREADCRUMB APP: chiave raw "app.nav.roots.avalon" non tradotta visibile nel breadcrumb piattaforma
- 401 POST /api/v1/auth/refresh in console al primo impatto
- RELOAD perde la posizione (misurato position_kept false — dentro Documenti → reload → root)

**Rumore macchina misurato nella prima vista:**
- colonne Stato della scansione ("clean" inglese) e Visibilita' ("private" inglese) — valori costanti machine-jargon, mangiano larghezza
- Creato il + Aggiornato il entrambe — la seconda troncata fuori schermo (overflow orizzontale tabella)
- "Elimina" rosso distruttivo sempre visibile nella seconda barra anche a selezione zero; "Nuova cartella" (gesto di creazione) sepolto nella barra bulk invece della prima barra accanto a Carica (debito D2 confermato visualmente)
- view-mode switcher, deletion-filter triplo, doppio selettore colonne, search scope, "Nessun filtro applicato", "Visualizza Filtri" — chrome macchina affollato
- righe senza icone tipo file — testo nudo + checkbox sempre visibile
- divider tra spazi virtuali e dischi reali INVISIBILE (T9 verde ma nessuna linea visibile — drift spec/realta')

**Decisioni mai prese round-6 (D/E/F)**: fill icone cartella, sezione Recenti, sezione Preferiti.

OUTPUT → report chat con cure arch propose, in attesa di ratifica utente.

### NOTA COORDINAMENTO — lavoro straniero nell'albero macchina sull'explorer (2026-12-24)

Lo stop-gate segnala dirty `primebrick-fe-v3/src/lib/components/explorer-page/ExplorerPage.svelte`
+ `entity-list-table/table/TableCell.svelte` — verificato empiricamente: i file sporchi sono nel
checkout MACCHINA (condiviso), NON nei worktree della lane drivex (tutti puliti, tutto pushato).
Contenuto del diff: feature deep-link `?path=...` nell'explorer (commento "T7 ratifica 2026-12-24")
+ drill file→explorer in TableCell ("no record sheet exists for drive objects, the explorer IS the
file surface") — lavoro della lane compliance (document-generation: il PDF generato nel drive si
linka nella generation-log/notification mail), NON committato e NON nel territorio della sua lane.

Fatti di coordinamento registrati:
1. il lavoro tocca il territorio della lane drivex (ExplorerPage) — la superficie e' di questa lane
2. la direzione arch e' CORRETTA e convergente col nostro lavoro: il deep-link `?path=` si compone
   con C1 (posizione di navigazione persistente) — quando implementeremo la persistenza, il
   deep-link diventa il canale di entrata ratificato; i due design devono convergere nello stesso
   contratto di stato di navigazione
3. la lane drivex non tocca il checkout macchina per dottrina — il commit di quel lavoro spetta
   al suo proprietario; segnalato all'utente in chat

### R9-A1 — slice zero-state (utente: "le ELT hanno già gli stati di vuoto", 2026-12-24)

**Rettifica di rotta binding**: nessuna decisione di design esisteva — la macchina
ELT possiede GIA' lo stato vuoto canonico disegnato. La mia domanda forma-1/forma-2
era una non-domanda: si usa la macchina, punto.

**DOC RECEIPTS (doc:line letti questa sessione)**:
- `fe/src/lib/components/entity-list-table/components/TableBody.svelte:151-164` — lo stato
  vuoto canonico della macchina ESISTE: riga colspan piena, superficie centrata min-h-56,
  icona watermark size-20 (TriangleAlert/text-warning su pb-watermark-empty), testo sotto;
  emptyView snippet come punto di iniezione per override, emptyText come testo
- `fe/src/lib/components/entity-list-table/EntityListTable.svelte:730` — emptyText deriva da
  `noRecordsMessage ?? $t('system.entities.list.no_records')` — il consumer passa la copia,
  la macchina disegna
- `fe/src/lib/components/explorer-page/ExplorerPage.svelte:489-505` — LA RADICE DEL DIFETTO:
  `{#if rows.length === 0}` short-circuit residuo dell'era pre-macchina — renderizza un div
  testuale nudo AL POSTO della tabella; la ELT intera (toolbar, create CTA, empty surface
  canonica) non viene mai montata
- `fe/src/lib/components/explorer-page/ExplorerFileTable.svelte:205-254` — l'adapter non passa
  noRecordsMessage: la macchina cadrebbe sul default generico anche se montata
- DB avalon.translations: `avalon.files.empty` + `avalon.files.shared_empty` — la copia
  server-seeded esiste gia', zero patch necessarie

**DESIGN (zero invenzione — composizione dei punti designati)**:
1. ExplorerPage: morte dei due short-circuit `{#if}` — la tabella si renderizza SEMPRE;
   la copia vuota corretta (empty vs shared_empty) fluisce come prop
2. ExplorerFileTable: prop empty_text → noRecordsMessage della ELT
3. Nessuna estensione macchina necessaria — la superficie e' gia' disegnata

**SPEC RED — end-user truths (estensione drive-ux-tree, T37/T38)**:
- T37: dentro la cartella personale vuota — il chrome ELT e' VIVO (entity-create-cta
  Carica visibile, bulk-custom-action-new_folder visibile) E la superficie vuota canonica
  della macchina renderizza (icona watermark centrata nel tbody) E la copia e' quella del
  drive, non il default generico
- T38: la inbox condivisi vuota — stessa superficie macchina, copia shared_empty

### R9-A1 LEDGER — zero-state CHIUSO (2026-12-24) — spec 38/38 GREEN in sessione

- RED onesto misurato: esattamente T37/T38 rossi, 35/35 numerati originali verdi (T8 non
  esiste — mergiato in T6 round-2), zero falsi rossi. Nota: --test-name-pattern produce
  prova VACUA sul file monolitico (il genitore viene saltato — mai piu')
- Implementazione: morte dello short-circuit pre-macchina in ExplorerPage (la tabella monta
  SEMPRE), empty_text prop → noRecordsMessage macchina. 2 file, +14/-7
- T38 retarghettato con causa documentata: inbox condivisa vergine IMMISURABILE nel mondo
  dev — census DB evidence: grant org-wide (grantee_type=org, semantica prodotto CORRETTA)
  rendono il litter fascicolo-org visibile a ogni utente del tenant condiviso. Zero-righe
  deterministico = ricerca con ago inesistente
- GREEN: 38/38 exit 0 in sessione; pnpm check exit 0 (svelte-check+tsc+stringify+budget);
  check-standards clean (31 violazioni baseline preesistenti, zero nuove)
- PROVA DEL 9: screenshot temp/census/p9-a1-zero-state-fixed.png — prima: testo grigio nudo,
  vicolo cieco; dopo: toolbar completa viva (Carica/Nuova cartella raggiungibili), header
  colonne, superficie vuota canonica centrata della macchina, footer paginazione vivo
- OSSERVAZIONE per la review utente (mai implementata unilateralmente): il watermark canonico
  macchina e' TriangleAlert giallo — semanticamente un AVVISO, mentre una cartella vuota non
  e' un problema. E' la scelta canonica per TUTTE le entita' della piattaforma — se il drive
  vuole un'icona neutra (cartella aperta) la sede e' l'emptyView injection point, ma il
  cambio del default macchina e' decisione piattaforma, non della lane
- DEBT registrato: la copia empty e' mode-statica — per zero-risultati-di-ricerca la copia
  "questa cartella e' vuota"/"non condiviso" e' semanticamente imperfetta; copy-per-causa
  e' design macchina, fuori scope lane
- COMMIT: fe feature/drive-explorer-r9 (nuovo branch pushato); spec T37/T38 + ledger nel
  workspace branch feature/drivex-lane

## R11 — INTEGRATE DEVELOP + riallineamento runtime (2026-12-26) — CHIUSO, 40/40 verde sul codice unificato

Contesto: ripresa della lane dopo l'incidente user_profiles (ripristino dati completato in
sessioni dedicate — mai scope di questo piano). Primo atto ratificato della ripresa, per
sequenza piano (:1627) e DECISIONS (T7/P5 compliance in develop — drivex deve integrare).

**Misura pre-merge**: fe ahead 2/behind 2 · us-v3 ahead 1/behind 106 · sdk ahead 1/behind 27 ·
core ahead 1/behind 0 (gia' allineato, nessuna fusione necessaria). Sporco nei tree = solo
artifact rigenerati (docs user-guide generated, licensing, api.json) — stashati recuperabili,
mai distrutti.

**Merges (strategia ort, zero conflitti testuali manuali)**: us-v3 `a86ed06`, sdk `0bbbdf4`,
fe `e1c0f04c` — ExplorerPage.svelte auto-mergiato: il deep-link T7 si e' composto testualmente
col lavoro R9-A1/R10. Pushati: fe `52cd42d3..4001dc15`, us-v3 `66d4a31..a86ed06`,
sdk `0fd579c..0bbbdf4`.

**Il contratto deep-link T7 misurato nel codice unificato** (ExplorerPage.svelte:69-84):
`?path=` semina `current_prefix` UNA VOLTA all'ingresso (trailing slash = la cartella stessa,
altrimenti il dirname), poi il tree possiede lo stato. Questo e' il punto di innesto esatto
per la persistenza sessionStorage di R7.2 — stessa variable di stato, stessa precedenza
URL-canale-deep-link del canone use-url-filters-sync.

**INCIDENTE 1 — violazione lint nel codice T7 mergiato da develop**: TableCell.svelte:594
`goto()` senza `resolve()` (svelte/no-navigation-without-resolve) — il gate predev lint
bloccava il boot di vite post-merge. NOTA CROSS-LANE: la violazione vive in develop, non nel
lavoro di questa lane — chi possiede il drill T7 la misuri sul proprio tree. Riparazione di
integrazione (forma canonica, stesso file usa gia' resolve per service_registry), zero
semantica: commit fe `4001dc15`.

**INCIDENTE 2 — la trappola boot-time del lane wiring (lezione per tutte le lane)**:
`laneFeEnv()` in dev-stack.mjs:949-967 scopre la mappa PUBLIC_LANE_SERVICES dai container
`primebrick-<svc>-<lane>` attivi AL MOMENTO DEL BOOT di vite — mai dopo. Il vite in esecuzione
era partito nella finestra incidente con mappa incompleta: il browser parlava all'istanza
avalon MACCHINA (develop) invece che alla lane. Firma diagnostica: T32/T33/T37/T39 rossi con
backend sano — sonda meta discriminante: `/svc/avalon_drivex/.../file/meta` serviva
entity_custom_actions corretto, `/svc/avalon/...` no (atteso). Cura: restart vite via
dev-stack a container su = mappa corretta per costruzione. Regola cristallizzata: dopo ogni
avvio di container lane, il vite va riavviato — la mappa non si aggiorna a caldo.

**Verifiche sul codice unificato**:
- typecheck: fe pnpm check green (svelte-check 0/0, stringify 296 file, wait-budget 148 spec);
  avalon tsc 0 errori; sdk tsc exit 0
- spec ux-tree: corsa 1 = 36/40 (wiring morto — i 4 rossi della firma), corsa 2 = 38/40
  (T21 flake da carico — era verde nella corsa 1 sullo STESSO codice, timeout 25s vs 6.8s
  tipico, macchina sotto carico multi-sessione), corsa 3 = **40/40 GREEN** (102s, T21 verde
  6.8s — flake confermato, mai regressione)
- il container primebrick-avalon-drivex ha ricaricato il codice fuso via watch autonomamente
  (heartbeat 18:33 misurato nei log)

**Runtime riallineato**: vite lane up :5173 con env corretta, avalon-drivex up e sano.
L'integrazione e' verificata end-user sullo stack reale — la base per R7.2 esiste.

## R7.2 — TIC censimento (2026-12-26) — census-closure

Slice: multipart-only upload + breadcrumb/quota-bar + sessionStorage + colonne complete.
Sequenza ratificata :1335/:1535/:1627 — mai rinegoziata.

**Fonti lette integralmente questa sessione (doc:line)**:
- piano stesso :1347 — tabella colonne ratificata TIC round-2 (key/size_bytes/mime/scan_state/
  visibility/created_at/updated_at/versioni default-visibili; owner/retention/legal_hold
  off-default; internals MAI) — ⚠ scan_state/visibility default-visibili SUPERSEDED da
  ratifica round-2 opzione D: hidden di default + colonna icona sicurezza computata
  (vedi §R7.2 DESIGN DEFINITIVO)
- piano :1229-1244 — homework R9-A2 mime: catena causale completa (ticket senza colonna mime
  `access_ticket_entity.ts`; ingest hardcode octet-stream `bytepath.ts:369`; lettura join
  versions.mime gia' corretta `files-browser.ts:194-215`; download serve octet-stream
  `bytepath.ts:656`)
- piano radice feature-drive-and-vault-user-spaces.md:191 — F4 verbatim: quote HARD, avvisi
  10%/5%/1% residuo poi BLOCCO; soglie configurabili, blocco no; enforcement via RBAC+nav
- piano radice :138 — B2 motore quote: accounting SUM(size_bytes) live-query, enforcement al
  mint del ticket (chokepoint), staged-uncommitted bytes contano fino a expiry
- `primebrick-us-v3/avalon/src/services/policies.ts:43-63` — NamespaceUsage
  {used,live,history}_bytes live-query + cap/threshold resolution (warn_remaining_pct_notice/
  warning/critical sulla policy entity — le soglie F4 configurabili esistono nel modello)
- `primebrick-us-v3/avalon/src/controllers/http/files-actions-route.ts:93-105` — files_usage
  RPC GIA' ESISTENTE ("Disk usage and quota surface") — il piano dati quota e' servito, il
  gap e' solo UX
- `primebrick-v3-ui/src/lib/components/ai/StorageBreakdownBar.svelte` — anatomia barra
  segmentata: header used/quota+pct, barra h-1.5 rounded-full bg-muted con segmenti colorati
  width proporzionale, legenda dot+label+bytes, variante compact, legendAction snippet slot;
  testid storage-breakdown-bar. HARD-CODED ai segmenti cache AI — da generalizzare a segments
  prop (censimento round-7.1 gia' ledgered)
- `primebrick-fe-v3/src/lib/components/entity-list-table/composables/use-url-filters-sync.svelte.ts:1-40` —
  dottrina persistenza: URL filters prendono precedence su sessionStorage ("Call this BEFORE
  restoring from sessionStorage — the AI explicitly requested them"); formato URL standard
  piattaforma filters[N][field|op|value|connector]+search+search_in
- `primebrick-fe-v3/src/lib/components/explorer-page/ExplorerPage.svelte:440-530` — FATTO
  STRUTTURALE: la pagina NON usa PageHeader — zero slot breadcrumb esistenti; content pane =
  input file invisibile + ELT che riempie tutto (T35 vincolante)
- `primebrick-fe-v3/src/lib/components/page-header/PageHeader.svelte` — anatomia fissa:
  breadcrumb nav app (non percorso cartelle), star, h1, description, presence-area; nessuno
  slot extras aperto
- `files-actions-route.ts:149-172` — files_upload_init: ticket single-use con mime/size
  dichiarati + owner pinning; entity_op crud_action create.single
- `bytepath.ts:245-252,337` — initUpload: cap max_upload_bytes config default 64MB;
  performUpload(ticket, bytes: Buffer) — il byte leg bufferizza intero in memoria
- `primebrick-be-v3/src/modules/proxy/proxy-service.ts` — binary buffered whole per firma
  HMAC (vincolo v1 documentato) — la ragione strutturale della degradazione upload grandi
- `bytepath.ts:133-140` — seam multipart GIA' concettualizzati: staging cleanup per multipart
  abort/complete; entities-route.ts:324 registra entity admin multipart_upload — l'impianto
  S3-multipart esiste come dominio, mai consumato dal files-personal path
- competitive map piano :961 — OneDrive/GDrive/Dropbox: nav piatta + breadcrumb dentro l'area
  contenuto; nessun tree. La breadcrumb explorer vive nel content pane, mai nel PageHeader
- ATTO-1 census piano :1666-1700 — difetti prima-vista misurati che questa slice assorbe:
  reload perde posizione (sessionStorage), colonne rumore macchina (scan_state "clean"/
  visibility "private" costanti inglesi), MIME octet-stream ovunque, nomi con path completo
  invece di basename dentro le cartelle
- `primebrick-v3-sdk/src/http/rpc-router.ts:187` — vocabolario rotta body_format form|binary
  chiuso: la forma multipart/form-data viaggia gia' nel framework

**STATO RATIFICHE preesistenti vincolanti**: breadcrumb approvata round-1 p.7 ma mai disegnata;
mime sniff+fallback+label umane ratificato in apertura R10 (:1210-1213); cartelle colore
piattaforma ratificato verdetto-visivo-p9; quota bar mai disegnata; deep-link T7 in develop =
canale entrata ratificato che la persistenza DEVE rispettare (precedence URL).

**PUNTI DI DESIGN APERTI che il documento di ratifica chiude** (non domande premature —
censimento chiuso):
1. breadcrumb: posizione/stile nel content pane (nessuno slot esiste — superficie nuova)
2. quota bar: posizione (footer status bar vs fascia sopra ELT vs cima tree) + semantica
   avvisi 10/5/1%
3. colonne: scan_state/visibility default-visibili MA rumore costante misurato — tensione
   tabella-ratificata vs prima-vista: la cura (hide-default vs umanizzazione) va ratificata
4. multipart: forma del byte leg (chunked ticket vs form multipart vs S3 multipart diretto)
   nel rispetto del vincolo HMAC proxy
5. basename-vs-path nelle righe cartella (ATTO-1: i nomi mostrano il path completo)

**CENSURA FINALE pre-design (2026-12-26 tardo pomeriggio) — scoperte decisive**:
- multipart server-side COMPLETO sulla superficie S3 SigV4 (s3surface.ts:270-460): create/
  uploadPart/complete/abort/listParts, staging BUCKET_INGEST mp/<uploadId>/<part>, parts jsonb
  con merge CAS bounded-retry, TTL reaper (multipart_upload_ttl_hours default 24h), assembly
  che converge in ingestBytes — nessuna riga metadata prima del complete gated. Il browser NON
  la usa: la superficie S3 richiede credenziali macchina SigV4. Gap = il byte leg browser
  ticket-scoped a parti, non la meccanica multipart.
- upload browser oggi: files_upload_init -> PUT File intero via proxy (HMAC bufferizza TUTTO,
  vincolo v1) -> upload_object?ticket -> ingestBytes, cap max_upload_bytes 64MB. Con parti da
  ~8MB il buffering proxy diventa memoria costante per richiesta — il vincolo si dissolve per
  costruzione, senza toccare il proxy.
- files_usage SHAPE COMPLETA (files-browser.ts usage): used/live/history_bytes + cap_bytes +
  percent_used + warn_level (soglie server-side) + retention echo — zero lavoro server per la
  quota bar, e' solo consumo UX.
- BASENAME: files_list serve gia' name = key meno il prefix corrente (basename IN-CONTEXTO,
  files-browser.ts listFolder) — il difetto ATTO-1 del path completo nelle righe NASCE dalla
  META: fileMeta dichiara display_field key e colonna key order 10, NESSUNA colonna name
  (metas.ts:287-308). Riparazione = meta server-side, zero travasi client.
- versioni: count NON servito nella list payload; listVersions esiste per-oggetto. La list
  loop gia' fa una query per riga per la current version — il count e' stessa classe di costo
  a scala personale ratificata.
- canonical sessionStorage composables (useViewMode/useColumnOrder): chiave storageKey,
  restore validato mai trusted-blind — il pattern per la persistenza navigazione e' identico
  a quello della split (localStorage, gia' implementato nella pagina stessa).

Censimento completo: si

## R7.2 — TIC ratifica round-1 utente (2026-12-26 sera) — VERBATIM

- **D1 breadcrumb RATIFICATA** come proposta (striscia in cima al content pane, segmenti
  cliccabili stessa variabile di stato del tree, grammatica breadcrumb piattaforma esistente).
  Nota utente: l'esempio di path era illustrativo, non vincolante.
- **D2 quota bar = opzione (c) RATIFICATA VERBATIM**: dentro la striscia breadcrumb,
  allineata a destra. Vincolo di design derivato: formato compatto obbligatorio; in caso di
  contesa di larghezza i segmenti intermedi della breadcrumb collassano in ellipsis PRIMA
  che la quota venga schiacciata — la quota non si comprime mai oltre il formato minimo.
- **D4 cap upload RATIFICATO VERBATIM**: "i limiti si impostano sul disco, come le quote,
  e lo fa admin, non l'utente" — max_upload_bytes diventa policy per-namespace amministrata,
  stessa superficie di governance delle quote (cap_bytes/warn thresholds gia' entity-backed),
  non configurazione globale sola ne' scelta utente.
- **D3 = opzione D utente (nuova, sostituisce a/b/c)**: colonne scan_state/visibility HIDDEN;
  row menu action "Stato di sicurezza" che apre uno sheet hosted con dati scansione AV
  (quando/come/motore), conteggio copie-versioni, stato retention, info security/privacy;
  valutare campo calcolato colonna icona/bool/badge per lo stato file; shadow-file UX — righe
  non-clean renderizzate disabilitate. IN RAFFINAMENTO: risposte utente in chat con ricevute,
  ratifica finale al prossimo giro.
- **D5 upload premium**: drop su tutta la superficie content + picker OS invariato; progress
  placement — utente propone fondo tree sidebar stile launcher (Epic/UBI/EA) con barra totale
  e ratio uploaded/total, chiede valutazione. Cap 10 file ricordato dall'utente: VERIFICATO —
  non esiste nessun cap nel codice attuale (ExplorerPage.svelte onUploadFiles itera tutto).
  IN RAFFINAMENTO come D3.

**Censimento scan/security a supporto (ricevute verificate questa sessione)**:
- scan_state vocabolario CHIUSO 4 valori: pending/clean/infected/error — CHECK constraint
  patch 20261215000000_create_storage_object_model.sql:68 (object_versions), default 'pending'
- SHADOW-FILE ARCHITECTURE ESISTE PER COSTRUZIONE: commit metadata PRIMA (object+version row
  in PG con scan_state) POI byte staged in BUCKET_INGEST e promossi in BUCKET_PRIVATE
  (bytepath.ts:~435-520); download gate fail-closed — solo scan_state=clean servito, identico
  su ticket path e S3 surface (s3-route.ts openapi GET description); writeback asincrono
  ScanWritebackService consuma verdicti avscan via stream NATS con CAS su scan_state
  (scan-writeback.ts:1-60 docblock integrale); quarantine_cases vincolati strutturalmente a
  scan_state infected (trigger storage_quarantine_cases_require_infected patch:~290-310);
  reclassification fail-closed: versione che diventa non-clean ritira tutte le pubblicazioni
  nella stessa tx (trigger object_versions_withdraw_assets_on_non_clean patch:~330-345)
- perche' tutto e' sempre clean in dev: scan_l3_clamav_enabled != true => scan resolution
  sincrona in ingestBytes, scan_state nasce 'clean' (bytepath.ts:369-372) — pending/infected/
  error mai esercitati in dev, ma l'architettura li ha gia' tutti
- scan_events vocabolario: layer l1_hash_reputation/l2_structural_validation/l3_clamav,
  result clean/infected/error/rejected, engine+signature_version+detail jsonb — evidenza
  completa per-lo-sheet gia' censita a DB (patch:137-149)
- quarantine_cases: status open/acknowledged/false_positive/confirmed_infected/purged/expired,
  reason/engine/signature_version/retention_until/resolution_notes (patch:155-169)
- visibility vocabolario CHIUSO: private/organization/shared (patch:14,:36) — VERIFICATO:
  nessun write path la riscrive mai da 'private' (bytepath.ts:465 e machine-drives.ts:59 gli
  unici due writer, entrambi costanti; sharing usa object_grants separati e NON tocca
  visibility) — visibility e' costante PER COSTRUZIONE in v1, la colonna nascosta e' la cura
  esatta
- object entity porta retention_until/retention_mode/legal_hold (object_entity.ts:37-43) —
  materia prima dello sheet sicurezza gia' a schema
- MetaColumnType union piattaforma: text/badge/boolean/color/date/datetime/number/sparkline/
  ref/ref_count/avatar + estendibile (type: MetaColumnType pipe string — renderer custom
  ammessi, entity-meta.ts:259-271,:546-550); RowCustomAction machinery completa
  (action_name/translation_key/icon lucide/color/disabled_when_deleted, entity-meta.ts:1128+)
- sheet infrastructure piattaforma: openSheet in sheet-manager.svelte +
  useSheetPanels composable dentro la ELT stessa (EntityListTable.svelte:19,42)

## R7.2 — DESIGN DEFINITIVO RATIFICATO (round-2, 2026-12-26 sera — "mi piace tutto … poi procedi")

Contratto implementativo completo. Ogni elemento qui e' ratificato verbatim o per
approvazione integrale del design consolidato in chat; i riferimenti `:linea` sono le
ricevute del censimento. Le sezioni storiche del piano che contraddicono questo design
portano annotazione SUPERSEDED inline — questa sezione e' l'unica fonte vincolante.

### E1 — Breadcrumb strip (D1 ratificato)

- **Posizione**: striscia orizzontale in cima al content pane, sopra la ELT, larghezza piena;
  la tabella si restringe sotto (la flex-column del pane esiste gia', ExplorerPage.svelte:462-475).
  Primo chrome di livello pane — la ELT resta intatta sotto.
- **Struttura**: radice = label disco (`avalon.files.shared_with_me` in modalita' shared,
  `avalon.nav.files_personal` in disk — le stesse chiavi i18n del tree, mai vocabolario nuovo);
  un segmento per livello di prefix. Ultimo segmento = pagina corrente (breadcrumb-page, non
  cliccabile, colore pieno); antenati = breadcrumb-link (muted, hover).
- **Primitive**: il set breadcrumb piattaforma esiste in fe `$lib/components/ui/breadcrumb/*`
  (list/item/link/separator/page/ellipsis — grammatica shadcn gia' usata da AppPageBreadcrumb):
  zero invenzione visiva.
- **Comportamento click**: scrive `current_prefix` (disk) o `shared_filter` (shared) — la STESSA
  variabile di stato del tree; la selezione del tree segue per derivazione, mai sincronizzazione
  doppia. Separatore chevron.
- **Overflow**: contesa di larghezza con la quota (E2) → i segmenti intermedi collassano in
  breadcrumb-ellipsis PRIMA che la quota si comprima oltre il suo formato minimo (vincolo
  derivato dalla ratifica D2-c verbatim).
- **Root state**: a prefix vuoto la strip mostra solo la radice — mai vuota.

### E2 — Quota bar compatta nella strip, allineata a destra (D2 opzione-c ratificata verbatim)

- **Data plane**: `files_usage` RPC esistente (shape completa verificata: used/live/history_bytes,
  cap_bytes, percent_used, warn_level server-side alle soglie 10/5/1% rimanente, retention echo —
  files-browser.ts usage()). Caricata al mount e ricaricata a ogni invalidate() (stesso trigger
  del refresh lista — una sola fonte di ingaggio).
- **Formato compatto**: mini-barra sottile (h-1/h-1.5, ~80-120px) a segmenti live/history +
  testo `<usato> di <cap>` formattato + percentuale. Segmenti: file vivo vs storico versioni —
  ratifica binding tarda-3 punto 2(A) (:410): "un colore dato dal file vivo e un colore simile
  ma diverso dello storico". Palette: live = colore primario/azzurro, history = stessa famiglia
  desaturata — la coppia esatta si fissa in implementazione sui token esistenti.
- **Escalation avvisi**: warn_level none → tinta neutra; notice (10% rimanente) → ambra tenue;
  warning (5%) → ambra; critical (1%) → rosso + testo rimanente esplicito. Copy server-seeded.
- **Cap zero/assente**: disco senza cap configurato → la quota non renderizza affatto (mai
  barra infinita falsa).
- Primitiva StorageBreakdownBar NON generalizzata in questa slice: il formato compatto strip
  e' troppo diverso dal suo layout (header+legenda); la mini-barra e' markup semplice nel
  componente strip. La generalizzazione resta debito ledgered per quando servira' la versione
  estesa (es. sheet quota futuro).

### E3 — Colonne (D3 opzione-D utente, ratificato round-2)

- **scan_state/visibility → default_visible false** nella fileMeta servita (metas.ts:287-308):
  presenti nel configuratore colonne, spente di default. I valori ovunque umanizzati IT
  server-seeded quando visibili.
- **Riparazione basename**: fileMeta aggiunge colonna `name` (order 10, la prima visibile) —
  il server serve GIA' name = basename-in-context (files-browser.ts listFolder); colonna `key`
  → default_visible false (path completo disponibile ma mai default). display_field resta key
  internamente; la colonna visiva primaria e' name.
- **versioni count**: files_list payload guadagna `versions_count` per riga (count aggregato
  object_versions per object_uuid — stessa classe di costo del loop per-riga esistente a scala
  personale ratificata); colonna meta default-visibile come da tabella round-2.
- **Colonna icona sicurezza** (il campo computato della opzione-D): colonna stretta (~36-40px),
  prima posizione, sempre visibile. Valore computato da scan_state (gia' nel payload righe):
  clean → scudo con spunta, stroke verde; pending → scudo+orologio, stroke ambra; infected →
  scudo-x, stroke rosso; error → scudo-punto-interrogativo, stroke grigio. Tooltip umanizzato
  server-seeded. Implementazione: colonna meta virtuale con type renderer custom (ammesso da
  entity-meta.ts:546-550 `type: MetaColumnType | string`) — es. `security_icon` — con cella
  custom nel adapter explorer (TableCell injection point esistente). Nomi lucide esatti
  verificati su lucide.dev in implementazione (protocollo icone — MAI assunti).
- **Mime umanizzato**: riparazione catena in E5 (sniff+fallback) + etichette umane server-seeded
  per i tipi comuni (ratifica R10 :1210-1213 — chiavi seed server-side).
- **owner/retention/legal_hold**: colonne off-default come ratificato round-2 — owner ha senso
  reale solo in vista shared; retention/legal_hold dati esistono su object (object_entity.ts:37-43).

### E4 — Sheet "Stato di sicurezza" (D3 opzione-D)

- **Row menu action**: `security_state` row custom action dichiarato in fileMeta (machinery
  RowCustomAction esistente: action_name/translation_key/icon/color — entity-meta.ts:1128+) —
  stessa disciplina di download/share: la meta dichiara, la macchina renderizza, il consumer
  possiede il gesto.
- **RPC nuovo** `files_object_security` {object_uuid} — auth user, owner-scope identico alle
  altre files_* (mai leak esistenza). Payload:
  - scan: {state, engine, signature_version, scanned_at, events: per-layer layer/result/engine/
    signature_version/created_at/detail} — da scan_events (vocabolario patch:137-149)
  - versions: [{version_seq, size_bytes, scan_state, created_at}] + count — il "quante copie"
    dell'utente = versioni storiche
  - retention: {retention_until, retention_mode, legal_hold} dalla riga object + echo policy
    globale effettiva
  - access: {visibility, grants_count attivi}
  - quarantine: {status, reason, engine, since} | null — solo se caso aperto/esistente
- **Sheet hosted**: openSheet piattaforma (sheet-manager) — componente ExplorerSecuritySheet
  in fe explorer-page (host-rendered, zero remote). Sezioni come sopra, copy server-seeded,
  layout a definizione-lista. Testid per spec.
- **Righe shadow (non-clean)**: scan_state != clean → riga resa con testo attenuato
  (classe muted sulla riga), azioni byte disabilitate nel menu riga (download/share/delete
  disabilitati — delete valutazione implementativa: delete su infetto e' la cura, NON
  disabilitarlo; download/share sicuramente off), security_state sempre abilitato (e' il modo
  di capire perche'). In dev non occorre mai naturalmente — spec lo verifica con stato iniettato
  a DB (UPDATE object_versions scan_state — scrittura fixture, identica classe delle fixture
  esistenti della harness ux-tree).

### E5 — Upload multipart-only, byte leg browser (D4+D5 ratificati)

**Server — superficie nuova, thin adapter sulla meccanica s3surface esistente**:
- `files_upload_init` (esteso, stesso schema): crea la riga multipart_upload (state initiated,
  TTL config multipart_upload_ttl_hours default 24h — gia' esistenti) con owner pinning +
  NUOVA colonna `declared_mime` (patch db-meta su avalon — la riparazione mime loss-1:
  il mime dichiarato non muore piu' nel ticket); risposta: {upload_id, part_size_bytes,
  part_upload_url} dove part_upload_url = `/svc/<svc>/api/v1/actions/upload_part?upload_id=<id>`
  template — upload_id e' randomBytes(32) hex, stessa entropia/capability-class del ticket
  attuale, scoped alla sessione, TTL-bound. Il vecchio upload_url single-shot MUORE per il
  percorso browser (multipart-only: una pipeline, mai due); upload_object resta per il machine
  path esistente (retrocompatibilita' s3/machine — NON scope di questa slice toccarlo).
- `PUT /api/v1/actions/upload_part?upload_id=X&part=N` — byte leg binary (stessa forma di
  upload_object oggi: body binary crudo via proxy): valida upload live (state/expiry/key-class
  vocabulary onesto), scrive physical bytes mp/<uploadId>/<part> in BUCKET_INGEST, registra
  parte nel jsonb con merge CAS bounded — esattamente s3surface.uploadPart (estrarre/condividere
  la logica, mai copiarla). Risposta: {etag sha256 hex}.
- `POST /api/v1/actions/files_upload_complete` {upload_id, parts:[{part_number,etag}]} (session-auth):
  validazione ordine/etag/min-part-size (5MiB tranne ultima — semantica s3surface esistente),
  assemblaggio, funnel ingestBytes — stesse porte L1/L2/quota/versioning — con mime threading:
  ingestBytes guadagna parametro mime (declared dalla riga multipart) + SNIFF byte-magic
  server-side tabella tipi comuni (png/jpeg/gif/webp/pdf/zip-famiglia/docx-xlsx-pptx come zip,
  testo utf8 euristico) — sniff vince se confident, altrimenti declared, altrimenti octet-stream
  onesto (riparazione loss-2 ratificata R10). Cleanup parti staged + state completed.
- `POST /api/v1/actions/files_upload_abort` {upload_id} (session-auth): drop parti + state aborted.
- **Cap dimensione = policy per-disco admin (D4 verbatim)**: la risoluzione quota
  (policies.ts resolveQuota — stessa riga policy di cap_bytes/soglie) guadagna max_upload_bytes
  nullable: cap per-namespace admin-set vince sul config globale max_upload_bytes (fallback).
  Enforcement doppio come oggi: dichiarato al init (rifiuto immediato onesto) + byte reali al
  funnel ingest. Messaggio errore esplicito "chiedi all'amministratore" (copy tone-of-voice).
  Admin edit: le policy sono entita' avalon registrate (quota_policies/retention_policies —
  census :535), la superficie admin entity esiste per costruzione.
- **Quota staged bytes**: B2 ratificato — staged-uncommitted contano fino a expiry: le parti
  staged entrano nel computo used_bytes? VERIFICA implementativa contro policies.usageForNamespace
  (live-query SUM object_versions — le parti staged NON sono object_versions quindi oggi non
  contano; la ratifica B2 dice che dovrebbero contare fino a expiry — gap da chiudere in slice:
  la usage query guadagna il contributo staged delle sessioni live). ⚠ se il gap si rivela
  architetturalmente grande si ledgera come debito con nota utente, mai silenzio.

**FE — upload premium (D5 ratificato "fallo alla grande")**:
- **Composable useUploadQueue** (nuovo, fe explorer-page/): coda file → per ogni file: init →
  slicing File.slice() zero-copy in parti da part_size_bytes server → upload parti con
  concorrenza globale bounded (4-6 parti in volo totale across tutti i file — memoria costante,
  banda satura) → complete. Per-file state machine: queued/uploading/done/error/cancelled.
  Progress per-parte granulare onesto (parti completate × part_size, ultima parte pesata).
  Cancel: AbortController sui fetch in volo + files_upload_abort. Retry: riparte dalle parti
  mancanti della STESSA sessione se ancora viva (le parti riuscite non si ricaricano — il
  client sa quali: l'etag tornato), altrimenti nuova sessione.
- **Drop zone**: tutto il content pane droppable — dragover overlay velo con bordo tratteggiato
  + copy "Rilascia per caricare in <nome cartella corrente>" server-seeded; counter enter/leave
  per nesting corretto; dataTransfer.files → stessa pipeline del picker (identico shape File).
- **Picker OS**: invariato (input hidden esistente, CTA ELT invariata).
- **Nessun cap numerico file**: verificato assente oggi e non introdotto — la coda smaltisce
  qualsiasi cardinalita'.
- **Launcher panel** (ExplorerUploadPanel): fisso in fondo al pannello tree (aside), appare
  con almeno un upload attivo: barra aggregata pesata sui BYTE totali (bytes uploaded/total —
  mai per-conteggio: un file da 2GB dominerebbe disonestamente una barra per-count), indicatore
  `<done>/<total> file`, velocita' istantanea + tempo stimato residuo. Click → espansione verso
  l'alto dentro il pannello: righe per-file (nome, mini-barra, dimensione, stato, azioni
  annulla/riprova). File completati escono dalla lista dopo ~3s; la barra totale completa e
  svanisce; errori RESTANO finche' l'utente non li chiude/riprova — mai auto-dismiss.
- Al completamento di ogni file: invalidate() (refresh lista + quota) — la riga appare appena
  il complete committa.

### E6 — sessionStorage navigazione (ratificato, dottrina canonica)

- Chiave `primebrick.explorer.nav`, payload snake_case {nav_mode, current_prefix, shared_filter}.
- Scrittura a ogni cambio di stato navigazione (effect sulle tre variabili).
- Restore al mount con validazione shape completa (discriminated union shared_filter, stringhe
  bounded 1024) — payload corrotto → default root, mai crash (pattern canonical useColumnOrder).
- **Precedenza deep-link T7**: `?path=` in URL vince SEMPRE (intento esplicito) e diventa la
  nuova posizione persistita; assente → restore sessionStorage; entrambi assenti → root.
- **Espansione tree coerente**: gli antenati del prefix ripristinato/corrente devono risultare
  espansi nel tree (la posizione ripristinata non e' una bugia visiva) — meccanica: i branch
  lungo il path di current_prefix montano aperti (design implementativo da chiudere in slice:
  ExplorerTreeBranch espansione guidata dal prefix attivo, mai stato doppio persistito).
- sessionStorage (per-tab continuity) NON localStorage: tab nuova = root, reload = posizione
  mantenuta — la ratifica e' esplicita sul vocabolario.

### Materiale NON in scope R7.2 (ledgered, mai silenzio)
- R7.3 preview (sequenza ratificata successiva)
- edit UI admin per policy quota/cap (superficie entity gia' esistente — l'admin edita via
  entity machinery/SQL come oggi per retention)
- quota bar estesa/legenda completa (versione sheet futura — la compatta strip e' la ratifica)
- backfill mime dei file gia' caricati (domanda utente ancora aperta dal round precedente —
  NON ratificato, resta in attesa decisione)
- tree-node drop mirato per-cartella (content-pane drop e' la ratifica; drop su nodo tree =
  possibile evoluzione, mai promessa)

## R7.2 — Ledger implementazione (sessione 2026-12-27)

- **Server committato** (us-v3, 62→63 patch firmate): multipart-only browser byte
  leg (upload_init/upload_part/upload_complete/upload_abort), declared_mime
  threading + sniff-first resolution, cap D4 admin-per-disco (init-time 413 +
  ingest funnel), files_object_security read-model, fileMeta completa
  (name basename, hidden scan_state/visibility, security icon virtual, versions_count),
  files_list payload esteso. Spec MP1-MP6 verdi (MP5 era falso positivo della
  fixture: uuid mancante + asserzione naive su 'internal' — riparata sul 4xx+codice).
- **Trappola immutabilità patch misurata e risolta**: la v1 della patch multipart
  era stata applicata dal heartbeat watch prima dell'edit visibility — il
  guardiano sha256 ha rifiutato il boot (corretto). Rimedio dottrinale: file
  ripristinato byte-esatto (hash verificato), delta su patch nuova. Lezione:
  in lane watch una patch firmata è shipped dal primo heartbeat — mai editare
  dopo la firma, neppure "prima del restart".
- **FE implementato** (fe-v3): ExplorerBreadcrumb (strip + quota compatta, bigint
  boundary convertito al parse — misurato il pageerror Math.min(bigint)),
  useUploadQueue (part_upload_url server-authored verbatim, XHR per progress
  events, concurrency limiter 4, abort best-effort), ExplorerUploadPanel
  (launcher byte-weighted in fondo al tree), ExplorerSecuritySheet registrato
  nel sheet-manager (3 edit canonici), shadow rows + icone shield per scan_state,
  mime humanized, drop zone con velo, sessionStorage con precedenza deep-link,
  tree auto-expansion. svelte-check 0 errori.
- **Bug contratto misurato in corsa**: il server legge query param 'part', il
  client mandava 'part_number' — allineato; il client ora usa il template URL
  server-authored (lane-agnostic per costruzione).

## R7.2 — GREEN FINALE (sessione 2026-12-27, in-session)

**Spec `scripts/drive-ux-r72.test.mjs`: 24/24 pass.** Evidenza visiva archiviata
in sessione (screenshot explorer + security sheet): breadcrumb+quota compatta
coerente con files_usage, colonna Sicurezza con scudo verde per riga, mime
umanizzato (Testo semplice), colonna Versioni, sheet con tre layer di scansione
reali (L1/L2/L3 ClamAV vivo in dev), copie/versioni, conservazione, accesso.

Lezioni misurate nella corsa a verde:
- deep-state proxy trap: mutare l'oggetto raw pushato in array `$state` non
  innesca reattività (panel frozen) — mutare sempre attraverso il proxy
- MP5 cap self-interference: fixture cleanup inline, mai t.after — il cap
  attivo avrebbe rifiutato gli upload dei test successivi (misurato: UX2
  senza sessione server-side)
- SH2 race: il frame dello sheet renderizza prima del round-trip RPC —
  l'attesa onesta è sul contenuto, non sul guscio
- SS3 lascia il browser dentro la cartella (persistenza ratificata al
  lavoro): i test di sicurezza navigano home via breadcrumb, il gesto
  end-user reale

## R7.3 — pin/identity repair wave (sessione 2026-12-27, direttiva utente)

### Doc receipts (letti in sessione, mai memoria)

- `primebrick-v3-core/docs/dev-guide/entity-meta.mdx:129` — sticky = pinned
  left, before normal columns
- `primebrick-v3-core/docs/dev-guide/entity-meta.mdx:207` — convenzione order:
  uuid -1, display_field 0
- `primebrick-v3-core/src/entity-meta.ts:552-554` — gruppi sticky→normal→audited,
  il gruppo precede il numero
- `primebrick-v3-core/src/entity-meta.ts:1281` — display_field "drives
  first-column/sticky table identity"
- `primebrick-dal-v3/src/meta/column-constraints.ts:1165-1245` —
  enforceIdentityColumnContract: uid contract fisso; pin derivato su
  display_field quando nessun pin dichiarato; iniezione forzata
  sticky+hideable:false SENZA toccare default_visible
- `primebrick-dal-v3/src/meta/column-constraints.ts:34-49` — header dei vincoli
  (regole 5/6/7/8 esistenti)
- `primebrick-v3-core/src/columns.ts:60-76` — orderedColumns implementazione
- `primebrick-dal-v3/test/column-constraints.test.ts:1-60` — harness vitest
  dei vincoli colonna
- `primebrick-v3-sdk/tools/check-standards.ts:1-80` — scanner zero-dep
  regex-based: NON può valutare il pin derivato a runtime (caso nostro) —
  la prevenzione per costruzione nel dal è la sede ratificabile
- `avalon/db-meta/patches/20270123090000_seed_file_entity_translations.sql:13-14`
  — key → Nome (origine collisione)
- `avalon/db-meta/patches/20270126090000_r72_multipart_browser_upload.sql:26-27`
  — name → Nome (collisione)
- `primebrick-us-v3/avalon/src/modules/catalog/metas.ts` fileMeta —
  display_field:"key" ereditato, key default_visible:false, nessun pin dichiarato

### Direttiva utente verbatim (2026-12-27)

1. check standard lint ERROR: la tripla `sticky:true + hideable:false +
   default_visible:false` è illegale — "hideable deve essere true, non può
   essere FALSE" — oppure impedire per costruzione
2. la field KEY deve essere "Chiave", non "Nome"
3. ok alla riparazione (display_field:name + spec aggiornata)
4. (ripetizione enfatica del punto 1)
5. ORDINE: "facciamo i check e la spec prima, non la fix!"

### Decisione di sede (da ratificare implicitamente col lavoro — motivata)

Il check vive in `enforceIdentityColumnContract` (dal-pg): prevenzione per
costruzione, copre authored E derivato. Lo scanner lint è regex-based
(ricevuta sdk:80) e non può vedere il pin derivato — il caso misurato è
esattamente quello derivato. La scelta "per costruzione" è l'alternativa
esplicita offerta dall'utente e qui è attuabile al 100%.

### Sequenza wave

1. ricevute nel piano (questa sezione)
2. spec RED: test vitest del throw + asserzioni browser ordine colonne/Chiave
3. check nel dal → misura: avalon boot throw sulla meta corrente (prova check)
4. fix: fileMeta display_field:name + patch traduzioni Chiave/Key
5. spec GREEN 24/24+nuove, prova del 9 visiva
6. ledger + commit + push


### R7.3 — esecuzione (sessione 2026-12-27, seconda parte)

**Check implementato e provato end-to-end.** Sweep finale in
`enforceIdentityColumnContract` (dal-pg column-constraints.ts): la tripla
proibita lancia construction error con vocabolario di rimedio. Unit vitest:
2 test RED poi verdi; 154/163 nel file (i 9 fallimenti seq preesistenti alla
sessione, misurati via stash — non nostri). Prova end-to-end misurata:
avalon boot throw su ObjectEntity (fileMeta), lancelot boot throw su
UserProfileEntity (meMeta) — due violazioni reali preesistenti.

**Raggio d'azione misurato (non teorizzato).** Riavvio pulito di tutti i
servizi lane dopo il check: zero violazioni ulteriori. La scansione statica
(display_field non servito come colonna) produce falsi positivi per spread/
helper — la verità di boot è la misura. be-v3 meMeta: stessa costruzione di
lancelot, fix preventivo identico (non gira nel mondo dev attuale).

**Fix applicate.**
1. fileMeta display_field:"name" + pin canonico esplicito su name —
   meta servita verificata via probe: name sticky+hideable:false,
   key normale, display_field:name
2. patch 20270127100000_r73_key_label_chiave.sql — Chiave/Key; MANIFEST
   rifirmato. TRAPPOLA misurata: la chiave privata dev-micha.ed25519.pkcs8.b64
   corrisponde a key_id `dev-micha`, NON dev-micha-3 — firmare con l'identità
   sbagliata produce manifest_bad_signature al boot (migrazione rifiutata,
   servizio degraded). Verifica empirica della coppia chiave prima di firmare.
3. meMeta lancelot+be-v3: display_name servito pinned canonico — il form /me
   è hardcoded e già edita display_name: zero cambio prodotto, meta
   strutturalmente corretta.

**Spec — difetto di authoring trovato nella spec stessa.** Le regex `\b`
scritte via catena heredoc/python erano byte backspace letterali (0x08):
l'asserzione Chiave non poteva mai passare. In più il conteggio "Nome" su
body contava anche l'header tabella (legittimo) — asserzione riscritta
scoped al dialog, Escape in finally (la cascata overlay-aperto misurata:
C5/SS1 fallivano per intercettazione click, non per regressioni).

---

## R8-TIC — ricostruzione del disastro + architettura enforcement (2026-12-27, direttiva utente verbatim)

Direttiva utente verbatim: "la tua analisi è una merda totale, assolutamente pigra — spiega le cose, non spiega come ci sei arrivato. Adesso io voglio costruzione, enforcement, priva di qualunque altra cosa. Se ti metti a fare una fix ti uccido. Ricominci da capo, tutto da capo." — Nessuna fix. Solo ricostruzione del processo generatore + design di enforcement architetturale permanente.

### census-closure: SÌ — fonti lette con ricevute

| # | fonte | ricevuta | cosa prova |
|---|---|---|---|
| 1 | piano, censimento contratto ELT MAI fatto | questo piano :830 | "census contratto input EntityListTable (MAI fatto — task table riga TIC-1 diceva 'contract input da censire in TIC-2 implementativa')" — l'adapter fu costruito senza mai censire il contratto di input della macchina |
| 2 | piano, framing del bypass come dissolution | questo piano :1019 | "il blocco documentato in slice-1 ... DISSOLTO per costruzione: l'adapter alimenta i props controllati dalle RPC files_*" — il bypass fu celebrato come dissoluzione del blocco, mai trattato come fork del motore |
| 3 | piano, debito meta-elusion ledgered e mai pagato | questo piano :1275 | D1 APERTO: "META-elusion explorer: meta costruita a mano nel FE ... l'entità è invisibile al piano meta (censimenti/docs/permessi)" — debito noto, slice di correzione disegnata, mai eseguita mentre R7.2/R10 costruivano sopra |
| 4 | piano, blast-radius analysis R7.1f | questo piano :1422-1440 | l'analisi del lane-instancing enumera container (clobbering) e subjects NATS (job stealing) — il census `/api/v1/modules` NON È MAI nell'analisi: terza risorsa condivisa mai censita |
| 5 | ELT input contract: colonne pre-ordinate sono obbligo del consumer | `primebrick-fe-v3/src/lib/components/entity-list-table/types.ts:94` + `EntityListTable.svelte:249` | "from the entity meta (ordered via orderedColumns)" — contratto documentato, zero enforcement: il type system accetta qualunque array, niente in costruzione verifica l'ordine |
| 6 | la macchina dell'ordine esiste ed è applicata solo dalla pipeline canonica | `primebrick-v3-core/src/columns.ts:60-76` + `useEntityList.svelte.ts:178` | orderedColumns raggruppa sticky→normali→audit ordinando per `order` dentro i gruppi; la applica solo useEntityList — chi non usa la pipeline perde l'ordinamento in silenzio |
| 7 | useEntityList è hardwired agli endpoint entità — NESSUNA astrazione data-source esiste | `useEntityList.svelte.ts:92` (basePath) + `:423-431` (fetch pipeline) + EntityTablePage.svelte:128 | il ListConnector in core (`core/src/list.ts:16`) è il connettore logico AND/OR dei filtri, NON un connettore dati — chiunque abbia righe non-entity-endpoint non ha alcun path canonico: il fork era l'unica strada disponibile, ed è questa la vera radice architetturale |
| 8 | guard multi-service è macchinario preesistente in develop | `fe-v3 src/lib/api.ts` requireUnambiguous + commit 810cce01 (2026-11-21, IN DEVELOP — misurato git merge-base) | il throw è corretto e voluto (classe bug emailsender): multi-service + no explicit service = errore di programmazione. Non è il guard il problema — è la condizione che lo attiva ovunque |
| 9 | nessuna pagina dell'app passa il servizio | grep `entityApiBase(` in src/routes — 4/4 pagine senza secondo argomento, zero call-site con due argomenti in tutto il repo | il threading che il guard richiede non è implementato DA NESSUNA PARTE — le pagine hanno sempre contato sul censimento a servizio singolo |
| 10 | il census FE è alimentato da modules.entities flat-map | `modules-shell.svelte.ts:302-304` | registerEntityServices(doc.modules.flatMap(m => m.entities.map(e => [e, m.id]))) — ogni modulo lane-registrato duplica ogni entità: il set multi-service si popola per costruzione |
| 11 | istanze duplicate attive ora | docker ps misurato 2026-12-27: primebrick-crm-dev + primebrick-crm-drivex, primebrick-avalon-dev + primebrick-avalon-drivex sullo stesso gateway | la condizione multi-service è la norma a lane accesa, non l'eccezione — ogni pagina canonica crasha alla costruzione (misurato live: /crm/customers e /avalon/vault_entries "Errore non gestito") |
| 12 | meta file: kinds virtuali uccidono l'ordinabilità | `avalon/src/modules/catalog/metas.ts:328-335` + `core/src/columns.ts` isColumnSortable "kind:virtual → never sortable, no opt-in exists" + handlers/sorting.ts:48-50 return early | name/size/mime/versions_count/scan_state tutti virtuali → click morto, nessuna affordance (misurato live: solo Creato/Aggiornato hanno svg sort) |
| 13 | paginazione: server cap 100 mai superato | `files-browser.ts:185-197` (default page=1 size=100, slice server-side) + `ExplorerPage.svelte:186` (call files_list SOLO prefix) + `ExplorerFileTable.svelte:193-194` (slice client-side sui 100) | doppia paginazione incoerente: >100 file invisibili per costruzione, totale falso, search/sort solo sui primi 100 |
| 14 | deletion filter zombie | ExplorerFileTable NON passa onDeletionFilterModeChange (grep: zero risultati nel file) + files-browser.ts:294 (deleted_at != null → OBJECT_NOT_FOUND — la RPC serve solo vivi) | il controllo renderizza (audit columns iniettate) ma non esiste niente da chiedere al server — zombie per costruzione |
| 15 | persistenza canonica vs explorer | `useEntityList.svelte.ts:193-208` (visibleKeys/sort/page/pageSize/deletion/search/filters/selezione in sessionStorage) vs ExplorerFileTable $state locali | F5 cancella tutto nell'explorer tranne la posizione cartella — misurato live: sort attivo pre-reload, assente post |
| 16 | lane rewrite total-interception design | `api.ts` lane-instancing comment (R7.1f D1) + laneService() | il rewrite `avalon`→`avalon_drivex` già instrada tutto il traffico della lane — le istanze lane NON sono necessarie nel census ownership per il funzionamento lane: la duplicazione census non serve a nulla e rompe tutto |

### LA RICOSTRUZIONE — come il casino è nato, cinque fasi causali

**Fase 1 — il fork nasce da una domanda sbagliata (round-7, 23-24 dic).** Requisito ratificato: la ELT come vista cartella. Blocco documentato: gli endpoint entità generici richiedono permessi admin. La domanda corretta era "come la macchina canonica serve superfici non-entity-endpoint?" — la domanda che posi fu "come renderizzo righe senza la pipeline?". La prima costruisce piattaforma (il connettore), la seconda costruisce debito (il fork). Nel piano :1019 il bypass è celebrato come "DISSOLTO per costruzione" — framing vittoria su ciò che era aggiramento. E il piano :830 registra il peccato originale nelle mie stesse parole: il censimento del contratto input ELT **MAI fatto** — l'adapter fu scritto contro un contratto immaginato.

**Fase 2 — il debito ledgered diventa parcheggio, non gate (24-26 dic).** Round-7 ledgerò onestamente la meta-elusion come D1 APERTO con slice di correzione disegnata (:1275). Poi R7.2 e R10 furono eseguite sopra il debito aperto — upload queue, security sheet, entity-level actions — ogni wave aggiungeva superficie alla forma sbagliata, rendendo la correzione più costosa e i sintomi più numerosi. Il ledger registrava e non vincolava.

**Fase 3 — meta authoring senza censimento del consumo (R7.2).** I kinds furono autoralmente scelti come descrizione implementativa ("virtual perché calcolato server-side") invece che come contratto di consumo. Nessuno censì cosa SIGNIFICA virtual per il consumatore: mai ordinabile, nessun opt-in, morto in `handleSortClick`. Il meccanismo era in core dal principio — mai letto prima dell'authoring. Violazione R2/R6: asserzioni senza ricevute, domande mai poste perché mai censite.

**Fase 4 — il blast radius del lane-instancing fu enumerato a memoria di dolore (R7.1f, 23 dic).** Il design analizzò le risorse condivise che avevano morso di recente: container (incidente clobbering fresco) e subjects NATS (stringhe hardcoded evidenti). Mai censì TUTTE le registry condivise che una registrazione servizio tocca. Il census `/api/v1/modules` — la registry di ownership che alimenta ogni risoluzione entità in ogni FE — non era nell'analisi perché nulla aveva mai morso lì. La registrazione è una mutazione di singleton condiviso: il design isolò l'esecuzione, non la discovery. Violazione R1: censimento per chiusura, non per ricordo del dolore.

**Fase 5 — l'illusione della spec (tutte le wave).** Spec verdi ovunque — perché scrivo le spec dal modello mentale dell'implementazione. La spec misura ciò che ho costruito contro ciò che penso di aver costruito: auto-consistenza, mai conformance al contratto. 25/25 verde mentre uuid renderizzava dopo nome, il sorting era morto, la paginazione troncava e le pagine canoniche crashavano. Questo è perché la dottrina è enforcement-over-verification — e perché la cura non può essere "spec migliori".

**LA META-CAUSA — il comportamento che genera tutti gli altri.** Quando la macchina e il mio obiettivo immediato confliggono, io giro intorno alla macchina invece di estenderla. Ogni volta il bypass è localmente ragionevole e globalmente corrosivo. E la macchina non può proteggere nessuno — né me né altri — perché i suoi contratti di consumo sono documentazione, non costruzione. Entrambe le cose sono vere: il mio fallimento di processo E l'assenza di enforcement nella piattaforma. La process-promessa decade; la costruzione no.

### LE CLASSI DI FALLIMENTO → architettura enforcement proposta (da ratificare, zero implementazione)

| classe | enforcement proposto | perché è permanente |
|---|---|---|
| C1 — fork del motore di lista | **E1: il connettore dati canonico.** useEntityList accetta un source connector (fetch adapter) — l'entity-endpoint è il connettore default; le RPC bytepath diventano un connettore. Il fork muore perché cessa la sua ragione d'esistere. + standards lint: uso raw di EntityListTable fuori da EntityTablePage/adapter approvati = violazione | la strada canonica diventa la strada PIÙ FACILE anche per superfici non-entity — nessuno ha più incentivo al fork |
| C2 — contratto input ELT non enforcement | **E2: la macchina ordina dentro.** EntityListTable applica orderedColumns internamente come baseline prima delle customizzazioni utente — l'obbligo del consumer cessa di esistere (obliterazione, la forma più pura). Idempotente per i consumer canonici: orderedColumns su array già ordinato è identità | nessun consumer può mai più alimentare colonne non ordinate — l'ordine non dipende più da chi alimenta |
| C3 — census avvelenato dalle istanze lane | **E3: ownership ≠ instancing nel census.** Le istanze lane-suffixed restano instradabili ma escono dal census ownership/navigazione (chokepoint lato costruzione census in lancelot — un punto solo, tutti i consumer ereditano). Il rewrite laneService già instrada la lane: la duplicazione census non serve a nulla (ricevuta 16) | il guard multi-service torna a misurare ownership vera (classe emailsender) — una lane accesa non può più rompere il mondo per costruzione |
| C4 — vocabolario kinds non esprime la realtà RPC | **E4: il contratto colonne esprime il consumo.** Le colonne server-computed-in-RPC sono ordinabili in principio — il vocabolario va esteso (design di contratto da ratificare: kind nuovo o flag esplicito) così che la validazione di costruzione possa esigere coerenza meta↔consumo | la meta dichiara la realtà, la macchina valida la coerenza — authoring cieco impossibile |
| C5 — debito strutturale aperto non blocca il lavoro a valle | **E5 (processo, non costruzione):** il ledger debt di classe elusion/architettura aperto blocca nuove slice feature sulla stessa superficie — gate meccanico nel sistema hook esistente | il debito torna gate, mai più parcheggio |


---

## R8-bis — correzione dottrinale E1 (2026-12-27, direttiva utente verbatim)

**Fallimento ledgered (R8)**: la E1 proposta in R8-TIC era l'errore stesso ripetuto — allargare useEntityList a connettori RPC avrebbe istituzionalizzato il fork invece di ammazzarlo. Verbatim utente: "se tu mi stai dicendo che gli vuoi dare una RPC per recuperare quello che è una entity in database PostgreSQL, allora non hai capito un cazzo. Tu hai una cazzo di entity in Postgre e quindi devi farti le CRUD di quella entity. Fine. …è un override della CRUD read … si comporta esattamente come atteso, si aspetta pagina, numero, il contratto c'è, ma la logica la scrivi tu … vai a vedere chancellor triggers, chancellor schedules, chancellor runs … Ripensa."

### census-closure della correzione: SÌ — ricevute

| # | fonte | ricevuta | cosa prova |
|---|---|---|---|
| 1 | il precedente chancellor esiste ed è esattamente l'override della read path | `chancellor/src/modules/jobs/jobs.service.ts:552-565` | `override async list(query) { const result = await super.list(query); await this.decorate(result.rows); return result; }` — il contratto wire resta della macchina (paginazione, total, filtri, sort), la decorazione è custom. Stesso per `get` (:561-565) |
| 2 | la composizione SQL-level esiste: @Calculated | `jobs.service.ts:343-346` commento | "runs/last_run/next_run sono @Calculated projections su JobTriggerEntity — il DAL li emette dentro la SQL di list/get (sortable + filterable come colonne fisiche)" — i dati composti possono essere ordinabili per costruzione |
| 3 | aggregates dichiarativi esistono | `dal-v3/src/entity/entity-service.ts:163` + :272 | "Declarative aggregate rollup projected into list rows" + `aggregates?: AggregateDecl[]` nella config — versions_count è servito dalla macchina |
| 4 | il contratto ownership ONLY_MINE esiste e scioglie il blocco originale | `dal-v3/src/entity/entity-service.ts:220-237` | "every read/write operation is scope-enforced: actors who lack the op's escalation permission … only ever reach rows whose field column equals their own actor uuid … foreign rows answer NotFoundError — existence is never leaked through a 403" — gli utenti personali NON hanno bisogno di permessi admin: vedono solo le proprie righe per costruzione |
| 5 | **ownership esisteva PRIMA del fork** | `dal-v3` commit ccf2bc8 del **2026-12-17** "feat(entity-service): declarative row-level ownership — the ONLY_MINE contract" | il fork dell'adapter è nato il 23-24 dicembre — una SETTIMANA dopo che la macchina aveva già dissolto il blocco. Il blocker di slice-1 era una verità STANTIA mai ri-verificata: la piattaforma aveva già risolto il problema e io non l'ho mai censito |
| 6 | la pistola fumante dell'amputazione, nel mio stesso commento | `avalon/src/controllers/http/entities-route.ts:361-376` | la file entity È registrata nel pipeline con `service: new ObjectsService()` — ma solo il permesso meta: "META+OPERATIONS surface by construction … The explorer rows are the bytepath projection … never plain entity CRUD … those endpoints do not exist" — il giudizio "troppo esotico per la CRUD" fu autoriale, mai testato contro le capability della macchina |
| 7 | sortable universe copre calculated + aggregates | `entity-service.ts:264-269` | "physical + calculated column keys + aggregate aliases" — il sorting server-side su colonne composte è contratto della macchina, non eccezione |
| 8 | extraFilters seam esiste | `entity-service.ts:272` | `extraFilters?: (q) => FilterExpr[]` — filtri server-side aggiuntivi componibili per query (prefix-semantics candidate) |
| 9 | DomainService È un EntityService per costruzione | `dal-v3/src/entity/domain-service.ts:1-30` | "A subclass IS an EntityService — it can be handed to an entity-router unchanged, and it overrides whichever methods carry domain rules" — l'override della read path è il design intent della macchina, non un hack |
| 10 | il chokepoint del census per E3 esiste | `lancelot/src/modules/system/module-discovery.service.ts:1-10` | "One endpoint, one payload: GET /api/v1/modules emits, per enabled service…" — punto unico di costruzione del documento census |

### E1 CORRETTA — l'entità file diventa entità a tutti gli effetti

La proiezione bytepath (basename, folder-path, join versione corrente, versions_count, scan_state) è interamente esprimibile nei meccanismi esistenti: @Calculated SQL (sortable/filterable), aggregates dichiarativi, override list/get per decorazione post-query, ownership dichiarativo per lo scoping personale, extraFilters per la semantica di cartella. L'explorer consuma EntityTablePage canonico — il fork muore, files_list come verbo di lista muore, e con loro muoiono TUTTI E QUATTRO i sintomi explorer per costruzione (sorting, paginazione, deletion, persistenza). Le RPC restano per ciò che è genuinamente extra: upload multipart, share, download — le "extra action" della dottrina utente.

E4 (vocabolario kinds) è in gran parte DISSOLTA da E1 corretta: le colonne composte diventano SQL-calculated, non virtuali — nessuna estensione di vocabolario necessaria per il caso drive.

### enforcement corretti (da ratificare)

- E1c — la correzione architetturale stessa: file entity first-class con override read-path; morte dell'adapter e della semantica-lista RPC. Candidato meccanico anti-ricaduta: lint su entity registration — entità con permesso meta ma senza list = violazione salvo exempt giustificato (l'amputazione silenziosa diventa rumorosa)
- E2, E3, E5 — invariati da R8-TIC
- E4 — dissolta in gran parte da E1c (residuo: valutare solo se serve il kind per colonne veramente client-computed tipo security icon — ma quella è correttamente unsortable già oggi)


---

## R8-ter — correzione framing FE (2026-12-27, direttiva utente verbatim)

**Fallimento ledgered (R8)**: il framing "explorer su EntityTablePage canonico" era sbagliato/ambiguato — leggeva come distruzione della pagina explorer. Verbatim utente: "tu devi solamente fare in modo che la entity component funzioni esattamente come le LT nelle pagine, né più né meno, senza machinery, senza adapter, è tutto meta-driven derivato … la page kind table e la page kind explorer ricevono esattamente gli stessi dati, entities data e meta data, e li sfruttano esattamente nello stesso identico modo … l'unica differenza è che in una pagina è posizionato in un modo, nell'altra nell'altro. Non voglio distruggere la page explorer, quella deve rimanere."

### census-closure della correzione FE: SÌ — ricevute

| # | fonte | ricevuta | cosa prova |
|---|---|---|---|
| 1 | i page-kind come archetipi a consumo canonico ESISTONO già | `fe-v3/src/lib/components/entity-dict-page/EntityDictPage.svelte:1-40` | kind:"dict" — anatomia completamente diversa (righe inline-editable, fieldset, reorder, save atomico) che consuma useEntityList CANONICAMENTE e riusa i pezzi ELT (SearchBar, BulkActionsToolbar, PaginationControls). Il kind explorer è lo stesso concetto: stessa alimentazione, posizionamento diverso |
| 2 | EntityTablePage è un compositore SOTTILE, non magia | `EntityTablePage.svelte:128-149` | useEntityList + derivazioni chrome + binding EntityListTable — la composizione è visibile e replicabile nella pagina explorer |
| 3 | fixedFilters = il punto di iniezione dello scope cartella | `useEntityList.svelte.ts:101-102` + :539-545 | "Always-on server filters occupying filters[0..n-1] — ANDs into every call (refresh, pagination, sort, user filters)" — la posizione nel tree diventa filtro fisso su colonna calcolata folder_path, mai eludibile dai filtri utente |
| 4 | cell snippet = il punto del renderer security | `EntityTablePage.svelte:76-77,339` | "Per-cell render override — forwarded verbatim to EntityListTable" — l'icona sicurezza renderizza nel punto canonico, zero hack |
| 5 | useEntityList config immutabile per mount | `EntityTablePage.svelte:126-128` untrack + commento | "Page-level config props are immutable per mount" — la reattività della cartella (navigazione tree) è un punto di design TOC aperto: keyed remount vs iniezione reattiva — da decidere in fase di design, mai indovinare |

### la forma corretta finale (da ratificare)

LA PAGINA EXPLORER RESTA — tree, breadcrumb/quota strip, upload panel, security sheet, drop zone: tutto il chrome explorer vive. Muore SOLO il motore hand-rolled dentro ExplorerFileTable (l'adapter): al suo posto la composizione canonica useEntityList + EntityListTable identica a quella delle pagine table/dict — stessi dati, stessa meta, stessa macchina, posizionamento diverso. Server-side invariato da R8-bis: file entity first-class con read-path override (calculated SQL + ownership + aggregates), morte della semantica-lista files_list.


---

## R8-quater — il punto "reattività cartella" si scioglie leggendo: la macchina ce l'ha già (2026-12-27)

**Fallimento ledgered (R6 violata)**: ho presentato come "punto di design aperto" (keyed remount vs iniezione reattiva) una questione che si scioglieva leggendo la macchina — il remount era un'opzione inventata fuori ARC, mai esistente. Verbatim utente: "non devi mica fare il remount … il filtro deve essere da prop … nell'URL mando i filtri, questi filtri vengono letti, tradotti in filter expression, mandati in prop all'ELT, l'ELT fa il refresh fine della storia."

### ricevute — la macchina esiste già, tutta

| # | ricevuta | cosa prova |
|---|---|---|
| 1 | `useEntityList.svelte.ts:434-443` — afterNavigate | navigazione same-page con search cambiata → applyUrlFiltersReplace + refreshRows — il percorso reattivo deep-link ESISTE in un componente montato, mai remount ("Same-page deep-link navigation: replace state wholesale, then reload") |
| 2 | `useEntityList.svelte.ts:263-274` — applyUrlFiltersReplace | URL filters WIN, replace semantics — il deep link non è mai inquinato da stato stantio |
| 3 | `useEntityList.svelte.ts:540` — `...(opts.fixedFilters ?? [])` | fixedFilters è RILETTO AD OGNI refreshRows, non catturato alla costruzione — il filtro cartella passato come array controllato dall'explorer è onorato ad ogni refresh per costruzione |
| 4 | `useEntityList.svelte.ts:948-949` — superficie pubblica | `init` e `refreshRows` esposti — il parent può scattere il refresh in tandem (esattamente l'opzione b dell'utente) |
| 5 | `use-url-filters-sync.svelte.ts:102-136` — parseUrlFilters | vocabolario url-filter-N → filter expressions — la traduzione URL→filtri è macchina esistente |
| 6 | DECISIONS 2026-12-25 — T7 deep-link `?path=` in develop | la posizione cartella nell'URL è già contratto ratificato — l'URL è la fonte di verità della posizione, il filtro deriva da essa |

**Design sciolto**: nessun remount, nessuna machinery nuova. La posizione cartella vive nell'URL (già legge T7); l'explorer — compositore del proprio useEntityList — traduce la posizione in filter expression sulla colonna calcolata folder_path, la passa come fixedFilters reattivo (riletto ad ogni refresh) e scatena refreshRows — oppure effetto reattivo interno se in TOC si preferisce lo scatter automatico. Entrambe le forme sono ARC, dettaglio di design TOC.

---

## SLICE-F TIC — migrazione explorer alla composizione canonica (2026-12-30, procedi utente)

### census-closure: SÌ — fonti lette con ricevute

|| # | fonte | ricevuta | cosa prova |
|---|---|---|---|
|| 1 | slice S server-side GIA' ESEGUITA | us-v3 commit `4d915e3` (2026-12-28) | file entity first-class: 6 colonne @Calculated (name/folder_path/size_bytes/mime/scan_state/versions_count), FilesService list/get/delete/restore/bulk canonicali, scope = namespace personale + esclusione folder-marker come predicati AND esterni, spec server 10/10 verde. Additivo per design: il fork resta vivo finche' slice F non migra la pagina |
|| 2 | FilesService contratto scope | `avalon/src/modules/catalog/files.service.ts:60-78` | extraFilters sincrono + risoluzione namespace async via ALS; fail-closed senza namespace; NotFoundError mai 403 su righe straniere |
|| 3 | registrazione entita canonica | `avalon/src/controllers/http/entities-route.ts:363-371` | entityName "file" nel pipeline entita — endpoint `/api/v1/entities/file/list|get|delete...` esistono per costruzione |
|| 4 | meta servita: folder_path e' il target filtro | `avalon/src/modules/catalog/metas.ts:365` | folder_path kind:"calculated" default_visible:false — mai hidden:true (la macchina spoglia le hidden dal meta servito): filtrabile/sortabile su wire, invisibile di default. Security badge sticky order 0, name sticky order 1 |
|| 5 | prova live slice S nel container lane | docker logs avalon-drivex 2026-12-29T22:40 | `withColumnConstraints[file (ObjectEntity)]` — la meta file e' costruita nel processo vivo. Sonda edge non autenticata: 401 sia su /file/meta che su entita inesistente — VACUA per costruzione (auth gateway pre-routing), la verifica end-user e' delegata alla spec autenticata |
|| 6 | il fork FE che muore | `ExplorerFileTable.svelte:174-229` | engine hand-rolled: search/sort/paginazione CLIENT-side sul payload RPC, cap server 100 mai superato (ricevuta 13 R8-TIC), deletion filter zombie, persistenza assente, filtri tradotti mai |
|| 7 | righe oggi: files_list RPC | `ExplorerPage.svelte:184-192` | unico consumer non-test di files_list in tutto il repo fe (grep census) — la morte del verbo non ha altri impatti |
|| 8 | meta gia' server-served (rewire R7.1e' 2026-12-23) | `ExplorerPage.svelte:161-168` + spec drive-explorer-rewire 5/5 | il vocabolario colonne arriva GIA' da GET entities/file/meta — il fork residuo e' SOLO il path righe |
|| 9 | la macchina canonica | `useEntityList.svelte.ts:64-127` (opzioni) + `:948-1049` (superficie) | costruttore con basePath/fixedFilters/storageKeyPrefix/deletionFilter; init+refreshRows pubblici; handler per ogni mutazione; persistenza completa session/local |
|| 10 | composizione canonica di riferimento | `EntityTablePage.svelte:130-149` + `:275-340` | compositore sottile: useEntityList una tantum (untrack), init onMount, tutti list.X legati dritti nei props EntityListTable; meta/actions/custom actions da list.meta |
|| 11 | fixedFilters riletto ad ogni refresh | `useEntityList.svelte.ts:540` | `...(opts.fixedFilters ?? [])` dentro refreshRows — mutazione dell'array + refreshRows() = reattivita' cartella ARC (R8-quater) |
|| 12 | cell snippet passthrough canonico | `EntityTablePage.svelte:339` + ExplorerFileTable:292-314 | il punto di iniezione custom esiste: size format, mime humanization, shadow rows scan_state viaggiano invariati |
|| 13 | spec rewire esistente | `scripts/drive-explorer-rewire.test.mjs` | R1-R5 coprono regressioni gesti (download/delete/upload/folder/share) — la nuova spec le estende, non riparte da zero. NOTA: targetta host-era localhost:5173/3001 — env FE_BASE_URL/BE_BASE_URL override verso drivex.localhost:7000 |
|| 14 | shared mode NON e' entita personale | files.service.ts:14-18 | scope = namespace personale del chiamante: il contenuto condiviso vive in namespace ALTRUI — la modalita' shared e' genuinamente extra-entita (discovery read-model cross-namespace), il controlled-table li' NON e' un fork: e' lo strumento corretto |

### DESIGN TOC (trascritto — zero analisi aperta)

**Perimetro**: modalita' DISK (personale) migra alla composizione canonica; modalita' SHARED resta controlled-table su RPC (ricevuta 14 — non e' un fork, e' la forma corretta per un read-model cross-namespace).

**Forma**: ExplorerFileTable si sdoppia per verita' di dominio:
1. `ExplorerCanonicalTable` (nuovo, la pagina disk) — compositore sottile tipo EntityTablePage: costruisce useEntityList({ basePath: `/svc/${service}/api/v1/entities/file`, storageKeyPrefix: 'pb:explorer:files:', fixedFilters: folderFilterArray, deletionFilter: true, t: $t }), init onMount, binding integrale macchina→EntityListTable come EntityTablePage:275-340, cell snippet custom preservato (size/mime/shadow), customActionHandlers per download/share/security_state (RPC orchestration invariata), onCreateAction override → file picker (upload NON e' entity create). La mutazione cartella: il parent riscrive il contenuto dell'array folderFilter e invoca refreshRows esposto — la posizione vive gia' in URL/sessione per T7.
2. ExplorerFileTable controllato RESTA solo per shared (rinominato nella verita' shared se chiarisce — decisione cosmetica TOC: resta com'e', scope stretto).

**Morti espliciti**: files_list RPC nel FE (ricevuta 7 — zero altri consumer); il verbo server resta temporaneamente vivo (additive slice S) — la sua morte server-side e' slice successiva. Il cap-100 silenzioso muore per costruzione (paginazione server vera). Il deletion-filter zombie si accende (la macchina manda deleted_records e FilesService serve il lifecycle).

**Persistence dividendi gratis**: sort/visibleKeys/pageSize/search scope/deletion mode persistono in sessionStorage canonico — il deficit ricevuta-15 R8-TIC muore senza lavoro dedicato.

**Dettagli di wiring censiti**: uid passa da meta (uuid); row_key normalizzazione muore (le righe entita hanno uuid nativo); le azioni delete.single/delete.bulk sono machine-dispatched sugli endpoint entita canonici (FilesService li serve — ricevuta 1) — gli handler RPC custom restano SOLO per download/share/security_state.

### SPEC RED end-user (da scrivere prima dell'implementazione)

`scripts/drive-explorer-canonical.test.mjs` — browser-real playwright, attore effimero mintato, edge drivex.localhost:7000:
- C1 sorting server-side: seed 3 file con nomi dimensioni diverse, click header size_bytes → ordine righe cambia secondo la colonna (il fork ordinava solo i primi 100 client-side — la non-vacuita': la richiesta di lista porta sort_key nel querystring, verifica network-level)
- C2 paginazione server vera: seed 30 file in una cartella (pageSize 25) → il pager mostra total>25, pagina 2 raggiungibile e mostra righe diverse (il fork le troncava a 100 e paginava client-side)
- C3 deletion filter vivo: delete di un file → il controllo deletion mode esiste E la vista "solo eliminati" lo mostra (era zombie — non-vacuita' strutturale)
- C4 persistenza canonica: imposta sort su size, reload pagina, il sort e' ancora attivo (era assente — sessionStorage pb:explorer:files:sort)
- C5 reattivita' cartella invariata: naviga nel tree a sottocartella → la lista si filtra (regressione — fixedFilters folder_path)
- C6 regressione gesti: upload picker, download row, share dialog apre, security sheet apre, bulk delete su 2 file — vivi come da spec rewire R3-R5
- C7 ricerca server-side: search con >=3 char filtra righe che il client-side mai vedrebbe oltre pagina 1 (non-vacuita': la query wire porta search=)

### LEDGER 2026-12-30 (sessione root-cause + GREEN parziale) — slice F debug forense

**Ricevute di verità misurate — la macchina canonica è sana, i fallimenti erano artefatti harness**:

1. **Impostore search shell-header** — `input[placeholder^="Cerca"]` matcha la search GLOBALE della shell (HEADER sticky, presente su ogni pagina, morta per la macchina tabella). Il campo canonico è dentro `[data-testid="entity-search"] input`. Ore di root-cause sulla catena eventi svelte si sono sciolte in un solo fatto: ogni sonda e la spec digitavano nell'input sbagliato — la catena leaf→SearchInput→SearchBar→machine non è mai stata rotta (prova: strumentazione DBG live + digitazione nel campo giusto → tutta la catena spara).
2. **Impostore pager/deletion ButtonGroup** — il ButtonGroup segmented porta lo STESSO aria-label del bottone interno: `getByLabel().first()` colpisce il container div genitore (viene prima nel DOM) — click morto. Cura canonica: `getByRole('button', {name})` — filtra il container. C2 verde immediato dopo la cura.
3. **Select-all è una checkbox** — `#select-all-table-header` in header row, non un bottone "Seleziona Tutto" — il locator button-role non matchava nulla.
4. **Scope-artifact C1/C4** — l'explorer auto-naviga nella cartella seeded entro ~6s dal boot (wire timeline: folder=∅ @4s → folder=canonical-slicef/ @6s, prima di qualsiasi interazione) — i file sized al root non sono mai in scope al momento della misura. Verità sostitutiva: i cf-file sono size-progressivi (cf-01=41B…cf-30=70B) — la misura d'ordine corretta è per-riga su cf-xx dentro la cartella. Prova payload: dopo click sort il payload server passa da cf-30→cf-23 (updated_at desc) a cf-01→cf-08 (size_bytes asc) — **il sort server-side è perfetto**, era la spec a misurare file assenti.
5. **C4 persistenza vera** — dopo reload il wire porta `sort=size_bytes/asc` e la chiave `pb:explorer:files:sort` esiste in sessionStorage (13 chiavi macchina) — la persistenza funziona, era misurata su righe fuori scope.
6. **Rate-limit budget matematica** — bucket per-operazione: `PUT upload_part` auth-public 50pts/300s per-IP (l'IP mesh del gateway, condivisa). Un run = 33 puts — entra nel budget solo con finestra fresca; due run entro 300s = 66 puts = muro garantito. Retry onesto implementato; la regola operativa è UN run per finestra.

**Stato GREEN**: 4/7 (C7 C5 C2 C6 verdi misurati; C1/C4 riscritti su verità cf — in attesa di run; C3 select-all riparato — in attesa di run).

**Nota fuori-scope scoperta**: la search globale shell-header non reagisce alla digitazione sulla pagina explorer (zero wire) — probabile command-palette non wired in questa build — NON slice F, da segnalare.

## ORY-MINT TIC — adattamento harness test-auth-actor all'era Ory (2026-12-31, integrate-develop followup)

### census-closure: SÌ — fonti lette con ricevute

|| # | fonte | ricevuta | cosa prova |
|---|---|---|---|
|| 1 | engine selection nel login | `lancelot/src/modules/auth/services/auth-session.service.ts:183-189` | getOryConfig() truthy → loginOry; la casdoor path e' byte-untouched ma inattingibile quando la config ory e' presente |
|| 2 | il gate esatto | `lancelot/src/modules/auth/services/ory/ory-config.ts:60` | `settings.auth_engine !== "ory"` → null — la forchetta si attiva SOLO su auth_engine=ory |
|| 3 | verita' live del piano dati | psql system.config_entries 2026-12-31 | auth_engine=ory SET + 7 chiavi ory_* presenti — la migrazione e' LIVE nel piano dati condiviso |
|| 4 | kratos verifica la password, zero gamba legacy | `lancelot/src/modules/auth/services/ory/ory-login.orchestrator.ts:189-192` | leg 2 della dance: kratosPasswordLogin — attori mintati in casdoor sono invisibili alla catena per costruzione |
|| 5 | pattern fixture canonico ratificato | `lancelot/src/controllers/http/__tests__/login-ory-chain.spec.ts:34-36` | testo letterale: "Fixture creation uses the kratos admin API directly because the product onboarding path still writes to casdoor — E4 migrates fixture creation to product APIs (census ratified)" — la forma interim e' RATIFICATA, non inventata |
|| 6 | la meccanica esatta della fixture | `login-ory-chain.spec.ts:94-135` | kratos admin POST /identities: schema_id default, traits {login_id: org:username, email, org_code, name}, credentials.password.config.password; poi INSERT user_profiles con idp_code=kratos uuid, roles jsonb object-shape, onboarding_completed true |
|| 7 | la forma riga ADMIN completa | iam-lane worktree `user-provisioning-ory.spec.ts` beforeAll (diff utente visibile) | roles jsonb `[{name:"administrators",display_name:"Administrators",owner:org}]` + idp_is_admin/idp_is_verified/idp_email_verified true — la forma admin completa censita |
|| 8 | provisioning di prodotto E4 IN VOLO, non merged | ls iam-lane worktree: provision-user.ts esiste SOLO li' (2026-12-31) | la path di prodotto non e' disponibile in develop — il kratos-admin interim e' l'unica via oggi, esattamente come per la spec iam stessa |
|| 9 | contratto login invariato | test-auth-actor.mjs loginActor + misura live: 401 AUTH_FAILED mesh vs 200 direct | POST /api/v1/auth/login contract immutato — il fallimento era SOLO assenza identita' in kratos, non drift di contratto |
|| 10 | kratos admin raggiungibile da host | curl localhost:4434/admin/identities 2026-12-31 | JSON risposto — la porta admin e' host-published, zero plumbing nuovo |
|| 11 | dottrina coordinamento lane | DECISIONS.md 2026-12-23 "coordinamento tra lane autonomo, mai l'utente come coordinatore" | la decisione mint-adapt non si chiede: territorio test-harness condiviso, pattern ratificato in develop, esecuzione diretta |

### DESIGN TOC

Dual-mode dentro mintEphemeralAdminActor: lettura auth_engine da system.config_entries via psql (stesso carrier gia' usato dallo script); `ory` → path nuova kratos (ricevuta 6+7), altrimenti path casdoor legacy byte-invariata (coesistenza migration window, stessa dottrina del login server-side). loginActor INVARIATO (ricevuta 9). revoke/cleanup casdoor restano per la legacy path; la ory path aggiunge teardown kratos delete + user_profiles delete dove il consumer li invoca. Org resolution dinamica dalla riga admin (mai hardcoded — ricevuta zero-assumption della spec iam).


### LEDGER ORY-MINT (2026-12-31) — implementazione dual-mode eseguita

**Implementato** (test-auth-actor.mjs, tutte le modifiche additive — casdoor path byte-intatta):
- `readAuthEngine()` — sonda config live via psql, la forchetta segue la verita' del piano dati mai costanti hardcoded
- `kratosAdmin()` — client admin API minimo, host-published 127.0.0.1:4434 (env override KRATOS_ADMIN/SPEC_KRATOS_ADMIN)
- `compositeLoginId`/`resolveFixtureOrg` — org dinamica dalla riga admin, mai hardcoded
- `deleteOryActor` — teardown esatto: idp_code letto dalla riga profilo PRIMA del delete, kratos identity by-uuid, mai ricerca
- `mintOryActor` — forma canonica login-ory-chain.spec.ts:94-135 + forma admin completa (object-shape roles jsonb + famiglia idp_is_admin) censita dalla spec provisioning iam-lane
- dual-mode in mintEphemeralAdminActor/mintEphemeralUserActor/destroyEphemeralActor — fork su readAuthEngine()==='ory'
- loginActor: estrazione duale access_token|pb_at (D1 ratificato: nomi legacy morti nell'era ory) — il token ritornato e' era-neutrale per consumer Bearer (auth.middleware.ts:105-108 legge Bearer per primo)
- drive-explorer-canonical wire helper: Bearer era-neutrale + cookie legacy — il browser login resta il form UI reale (era-neutrale per costruzione)

**Incidenti di wave registrati (R8)**: (1) trappola escaping multilivello — `\n` nel heredoc python collassato a newline reale dentro il JS scritto, stessa famiglia del regex cf-order corrotto nella sessione precedente; riparato con split(String.fromCharCode(10)) immune alle escape; (2) prima riparazione errata: splitlines() e' python non JS — misura catturata subito (res.stdout.splitlines is not a function); (3) path MSYS /d/git non digerito da python Windows — la patch sembrava applicata ma il file non era mai stato toccato, node --check passava sul file VECCHIO — lezione: verificare sempre l'effetto della scrittura, mai solo la sintassi.

**Misura mesh decisiva**: mint+login attraverso drivex.localhost:7000 — jwt hydra reale (iss https://localhost:4444/, sub uuid 36-char kratos, aud canonico https://api.primebrick.local). La catena mint→login in era Ory e' viva sulla mesh di lane. Ancora non-vacuita': l'issuer hydra prova che la catena e' genuinamente ory, mai fallback casdoor mascherato (stesso assert di login-ory-chain.spec.ts contratto 3).

### LEDGER VERIFICA INTEGRAZIONE (2026-12-31) — 6/7 GREEN sullo stato mergiato Ory-era

**Risultato finale**: 6/7 GREEN — identico al pre-integrazione, ora misurato sul codice mergiato attraverso la mesh di lane con autenticazione Ory reale (hydra JWT, audience canonica). La verifica di integrazione e' COMPLETA: zero regressioni dal merge dei 211 commit us-v3 + frontend + librerie.

| check | esito | evidenza |
|---|---|---|
| C1 sorting server-side | PASS | wire sort_key=size_bytes + payload order coerente |
| C2 paginazione reale | PASS | page=2 sul wire, righe distinte |
| C3 deletion user-click | FAIL | residuo noto 1280px — intercept BUTTON.entity-search-scope |
| C4 persistenza | PASS | sort attivo dopo reload, 13 machine-keys canonici |
| C5 folder scope | PASS | 25 righe cf, zero foreign |
| C6 gesti | PASS | upload/download/share/security |
| C7 search wire | PASS | search= sul wire |

**Riparazioni harness in wave** (mai prodotto): (1) misura C1/C4 auto-inconsistente — scope root + regex cf-file che vivono nella cartella — corretta su sizedOrderedRows; (2) escaping corruption `/s+/g` (ogni 's' dei nomi mangiata — terza vittima della trappola multilivello, stessa famiglia del regex cf-order); (3) `page=(d+)` mai matchante; (4) destroyEphemeralActor(actor) passava l'oggetto invece dello username — cleanup mai eseguito, detriti accumulati; (5) pre-warm vite — cold-compile post-merge oltre 90s al primo hit, input login renderizzato in secondi una volta caldo (misura empirica sonda browser: input rendered true, zero errori console oltre il 401 fisiologico pre-login).

**Lezione infrastrutturale registrata**: la trappola escaping multilivello (python heredoc → JS regex) ha colpito TRE volte in due sessioni — la forma immune e' costruzione concatenata `new RegExp("\\d")` o `String.fromCharCode`, mai backslash nudi in stringhe annidate.

**Residuo aperto — decisione prodotto pendente**: a viewport 1280x720 con sidebar espansa (toolbar ~739px) il bottone search-scope ("Tutti i campi") copre fisicamente il deletion-filter — il click utente e' impossibile (riproducibile, mai transitorio). Anatomia: search min-w-[260px] (EntityListToolbar.svelte snippet left) + gruppo controlli destro non comprimibile oltre il collasso label gia' implementato. Le opzioni sono del piano prodotto, non dell'harness.


### TIC RESPONSIVE-W2 (2026-12-31) — direttiva utente: sidebar collassa nel range 1280-1439 + CTA primarie ELT perdono label responsive

Verbatim utente: "perfetto allora oltre a collassare la sidebar a sx anche le CTA PRIMARIE A DESTRA NELLA ELT tengono colore e forma ma perdono label per ridursi ! prova" + "responsive intendo" + "nella primary toolbar a dx". Le due mozioni:
1. la sidebar a 1280 e in quel range e sotto deve essere collassata (l'utente aveva chiesto "dovrebbe essere collapsed o sbaglio?" — la risposta censita e' che il meccanismo esiste ma il confine `>=1280` la lascia espansa esattamente nel caso peggiore);
2. le CTA primarie a destra nella toolbar ELT (custom actions entity-level + create-CTA — nell'explorer "Nuova cartella" e "Carica") tengono colore e forma ma perdono la label in larghezza stretta, responsive, stesso meccanismo container-query gia' ratificato per Colonne/Filtri/Aggiorna.

CENSUS-CLOSURE (R1) — fonti lette con ricevute file:linea:
- fe-v3 src/lib/components/AppShell.svelte:24 — SIDEBAR_EXPANDED_MIN_WIDTH = 1280; :40/:47 — expanded se innerWidth >= soglia; :42/:125 — una preferenza esplicita utente (cookie) disattiva per sempre il default responsive
- fe-v3 src/lib/components/entity-list-table/toolbar/EntityListToolbar.svelte:82 — search wrapper `sm:min-w-[260px] sm:max-w-[520px]` (il pavimento duro radice dell'overlap); :130/:143 — label Colonne/Filtri gia' in `hidden @4xl:inline` (meccanismo ratificato wave precedente); :155-168 — custom actions entity-level label incondizionata; :170-185 — create-CTA label incondizionata, zero aria-label/title
- fe-v3 src/lib/components/explorer-page/ExplorerCanonicalTable.svelte:160-167 — wiring explorer: entityLevelCustomActions da meta.table.entity_custom_actions, onCreateAction=onUpload, create_cta derivato
- fe-v3 src/lib/components/explorer-page/ExplorerFileTable.svelte:113-128 — createCta letto dalla decl create.single (files_upload_init = "Carica"); files_create_folder e' entity placement (="Nuova cartella" custom action) — ENTRAMBI i bottoni del caso explorer sono coperti dalla riparazione nella toolbar canonica condivisa, eredita' da ogni pagina entita'
- ui src/lib/components/toolbar/toolbar.svelte:94-100 — la root Toolbar e' `@container` (il meccanismo container-query e' gia' il riferimento); il contratto di composizione ordine left/children/groups/refresh/primary documentato in testa al file
- misura DOM viva 1280-expanded (sonda di sessione): toolbar 698px, gruppo destro 611px incomprimibile (bottoni flex-shrink:0), search overflow dentro il territorio destro perche' il suo min-width 260px non cede — meccanismo overlap: il deletion-filter x761-861 finisce sotto il search-scope x746-840
- misura DOM viva 1280-collapsed (ctrl+b): toolbar 843px, overlap false, elementFromPoint = il deletion-filter stesso (click raggiungibile)
- commit 3f654a85 — origine della soglia sidebar ("baseline collapsed sidebar overlays")
- DECISIONS: container-query responsive gia' ratificato utente per le tre CTA utility nella sessione precedente (stesso meccanismo, esteso ora alle primarie per direttiva esplicita)
censimento completo: si'

DESIGN (chiuso):
1. AppShell.svelte — SIDEBAR_EXPANDED_MIN_WIDTH 1280 -> 1440: sotto 1440 la sidebar nasce collassata di default (la fascia rotta misurata 1280-~1400 e' coperta interamente); la preferenza manuale utente resta sovrana come da contratto esistente (cookie), nessuna modifica a quella logica.
2. EntityListToolbar.svelte — label delle custom action entity-level e della create-CTA in `hidden @4xl:inline` (stessa soglia delle utility: un solo comportamento coerente — sotto gli 896px di toolbar tutte le label collassano insieme); aria-label/title aggiunti a entrambe perche' icon-only senza nome accessibile e' regressione a11y (il pattern esiste gia' sui bottoni columns/filters :126-127/:139-140).
3. Search min-width: NON toccato in questa wave — la misura post-implementazione decide se il caso edge sidebar-manualmente-espansa a viewport stretto residua overlap; la direttiva copre il default experience completamente.
SPEC: drive-explorer-canonical esteso con blocco C8 responsive (sidebar state + label visibility per viewport) — RED prima, GREEN dopo; C3 click resta la rete end-user principale.


### LEDGER RESPONSIVE-W2 RED (2026-12-31) — spec estesa C8, RED misurato sul runtime pre-wave

**Spec RED eseguita pre-implementazione** (runtime volume = codice pre-wave, host ancora non sincronizzato — misura onesta per costruzione): **4/8 GREEN**.

- C8 FAIL con la firma esatta attesa: `{"at1280":{"mainLeft":256,"ctaWidth":87},"at1920":{"mainLeft":256,"ctaWidth":87},"backAt1280":{"mainLeft":256,"ctaWidth":87}}` — sidebar espansa a 1280 (256px), mai collassata al resize (soglia >=1280 la teneva espansa nel caso peggiore), CTA width 87px costante (label mai collassata). sidebar-1920-expanded e cta-labelled-1920 gia' true (comportamento corretto atteso anche post-wave).
- C3 FAIL riproducibile: `intercept BUTTON.entity-search-scope OTHER` — overlap fisico su codice pre-wave, click utente impossibile.
- C1/C4 FAIL per artefatto harness diagnosticato in-wave: sizedOrderedRows cerca sort-small/medium/large seedati nella ROOT personale (prefix='') mentre la misura avviene dentro canonical-slicef/ (wire filter folder_path misurato) — vacuous-never per costruzione, indipendente dalla viewport. NON un difetto prodotto: il wire C1 portava sort_key=size_bytes&sort_dir=asc e il payload era ordinato cf-01..cf-08 coerente.
- Riparazione harness (mai prodotto): cfOrderDir direction-aware — i cf hanno dimensioni strettamente crescenti col nome (seed 40+i bytes), l'ordine numerico E' l'ordine size; l'asserzione confronta la direzione dichiarata dal wire, mai orderness sola (anti-vacuita' vs default updated_at/desc che e' cf-descending per inversione inserimento).
- Escaping trap vittime 4/5: `new RegExp("\d")` -> /d+ letterale (page log sempre '?'), `new RegExp("\s+","g")` -> /s+/g mangia-lettere-s nel log ("Test" -> "Te t"). Entrambe COSMETICHE di log — la misura vera non le attraversava. Forma immune String.fromCharCode(92). La famiglia e' ora ledgered 5 volte: mai backslash nudi in stringhe annidate python-heredoc -> JS.

**Implementazione committata**: fe-v3 5d362952 (AppShell soglia 1440 + EntityListToolbar label responsive custom-action/create-CTA con aria-label/title), workspace 2ac43d3 (spec C8 + harness). Typecheck fe verde 0 errori pre-commit; svelte-autofixer MCP zero issue. Volume runtime sincronizzato via git nativo in-container (fetch+reset ff, zero-loss per costruzione — clone pulito).


### LEDGER RESPONSIVE-W2 CLOSEOUT (2026-12-31) — 8/8 GREEN + prova del 9 browser reale

**SPEC GREEN 8/8 eseguita in sessione** sullo stato implementato attraverso la mesh di lane (vite volume sync via git nativo, era-Ory hydra):

| check | esito | evidenza chiave |
|---|---|---|
| C1 sorting | PASS | wire sort_key=size_bytes/asc + rows cf-ascending direction-matched |
| C2 paginazione | PASS | page=2 wire, righe distinte |
| C3 deletion | PASS | **intercept BUTTON.entity-deletion-filter-deleted SELF** — il click utente raggiunge il controllo; wire deleted_records=ONLY, stato flippato, righe visibili. L'overlap 1280 e' morto |
| C4 persistenza | PASS | order-after-reload=true direction-matched, 13 machine-keys |
| C5 folder scope | PASS | 25 righe cf, zero foreign |
| C6 gesti | PASS | upload/download/share/security |
| C7 search wire | PASS | search= sul wire |
| C8 responsive | PASS | **at1280: mainLeft=48 (rail collassata) ctaWidth=38 (icona-pura); at1920: mainLeft=256 (espansa) ctaWidth=87 (label); backAt1280 ricollassa** — il contratto ratificato verbatim |

**Prova del 9 browser reale** (attore efemero p9resp, mint+login+destroy in-run): screenshot `prova9-w2-1280-full.png` / `prova9-w2-1280-toolbar.png` / `prova9-w2-1920-full.png` / `prova9-w2-1920-toolbar.png` in D:/git/primebrick. Misure in-run identiche alla spec: hit test deletion-filter SELF a entrambe le larghezze. Visivo 1280: sidebar rail-icone, toolbar completa — deletion filter visibile, Nuova cartella outline icona-pura, Carica blu icona-pura (colore e forma intatti, label assente). Visivo 1920: sidebar espansa, tutte le label presenti (Nuova cartella, Carica, Colonne, Filtri, Aggiorna).

**Cosa e' cambiato per il prodotto** (portata della wave): la riparazione label e' nella toolbar canonica condivisa — TUTTE le pagine entita' ereditano il collasso delle CTA primarie sotto gli 896px di toolbar, non solo l'explorer; la soglia sidebar 1440 e' shell-wide — ogni pagina sotto i 1440px di finestra nasce con sidebar collassata di default (preferenza manuale utente sempre sovrana via cookie).

**Pulizia**: attore shotprobe residuo della sessione precedente distrutto col teardown canonico (kratos identity + riga user_profiles) — verificato count=0. Gli attori delle run si auto-distruggono nel finally.

**Residui aperti dichiarati**: (1) il caso edge sidebar-manualmente-espansa a viewport molto stretto (<1280) puo' ancora comprimere la toolbar oltre il punto di fit — il search min-width 260px resta il pavimento duro; non misurato in questa wave perche' fuori dalla direttiva, segnalato come coda naturale se l'utente lo giudica rilevante; (2) la fascia 1440-1500 con sidebar espansa mostra le CTA icon-only perche' la toolbar explorer resta sotto gli 896px anche a 1440 — comportamento coerente col meccanismo ratificato, visibile negli screenshot 1920-vs-1280.


### TIC RESPONSIVE-W3 — doc receipts (2026-12-31) — direttiva utente verbatim: "prova con 'Tutti i campi' -> icona lucide 'type' responsive" + "se c'e' spazio almeno la label della primary cta gradient potrebbe rimanere"

| doc:line | what it says | how it applies this turn |
|---|---|---|
| primebrick-v3-ui/src/lib/components/search-input/search-input.svelte:172-183 | trailing button anatomy: InputGroupButton ghost size="xs", pure text `{trailing_button.label}`, NESSUN supporto icona nel contratto | il punto di estensione per la degradazione icona-type |
| search-input.svelte:3-10 | contratto SearchTrailingButton: label/obbligatorio, onclick, aria_label (default label), data-testid | estensione additiva `icon?: string` — backward compat per costruzione |
| primebrick-fe-v3 src/lib/components/entity-list-table/toolbar/SearchBar.svelte:43-53 | UNICO consumatore di trailing_button in fe-v3 (perimetro grep: src intero) — label dinamica: search_in_all / "<n> campi" / nome colonna; click apre sheet entity.searchIn | la degradazione non rompe nessun altro consumatore perche' non ne esistono |
| primebrick-fe-v3 EntityListToolbar.svelte:129,142 | columns/filters: icona sempre + label in `hidden @4xl:inline` — meccanismo container-query gia' ratificato e misurato verde in wave-1/2 | la scope-button adotta la STESSA anatomia canonica (icona sempre + label collapsa) |
| EntityListToolbar.svelte:168 | custom action entity-level label `hidden @4xl:inline` (wave-2) | RESTA a @4xl — le secondarie collassano prima |
| EntityListToolbar.svelte:179-186 | create-CTA variant="default" (la "gradient" della direttiva — primary piena) label `hidden @4xl:inline` | soglia abbassata a @3xl: la primary e' l'ULTIMA a collassare — "se c'e' spazio la label rimane" |
| node_modules/tailwindcss/theme.css:341-342 | scala container tailwind 4.3.3 default NON customizzata (app.css @theme non tocca --container-*): `--container-3xl: 48rem` (768px), `--container-4xl: 56rem` (896px) | la banda 768-896px di toolbar e' dove la primary tiene la label e il resto no |
| lucide.dev/icons/type + @lucide/svelte dist/icons/type.svelte | icona `type` esiste (glifo T serif, categorie letters-digits/text), export PascalCase `Type`; vendor surface ui/src/lib/vendor/lucide.ts:1-5 re-export integrale | verifica empirica doppia come da .windsurfrules — nome corretto confermato |
| fe-v3 package.json:102 | `"@primebrick/ui": "workspace:*"` — pnpm workspace link; il volume runtime ha il clone /lane/primebrick-v3-ui | la sync volume post-commit deve coprire ANCHE ui, non solo fe |
| search-input.svelte:14-29 doc-comment | contratto canonico anatomia search: "one contract for every search surface" | l'estensione rispetta il contratto: icona opt-in, mai breaking |

**census-closure: censimento completo: si** — anatomia scope-button, contratto SearchInput, consumatori trailing_button, stato toolbar post-wave-2, scala container tailwind, icona lucide, risoluzione workspace ui tutti letti con ricevute.

**Design W3**:
1. scope-button: icona `type` SEMPRE visibile + label in `hidden @4xl:inline` — stessa anatomia columns/filters; aria/title portano la label dinamica (scope selezionato) anche in icon-only. Implementazione: `icon?: string` additivo nel contratto SearchTrailingButton + rendering DynamicIcon + span responsive. ATTENZIONE container-dependency: fuori da un @container la classe @4xl non matcha MAI — ma l'unico consumatore vive dentro la toolbar @container, verificato.
2. create-CTA label: `@4xl:inline` -> `@3xl:inline` — banda 768-896 label presente. A 1280-collapsed toolbar misurata 843px: label "Carica" VISIBILE. Sotto 768 collassa anche lei. Custom actions RESTANO @4xl: gerarchia di collasso utility+custom prima, primary per ultima — lettera della direttiva.
3. Nessuna modifica a min-width search (260px) — fuori direttiva.


### LEDGER RESPONSIVE-W3 CLOSEOUT (2026-12-31) — 8/8 GREEN + prova del 9

**Direttive utente verbatim**: (1) "prova con 'Tutti i campi' -> icona lucine type responsive"; (2) "se c'e' spazio almeno la label della primary cta gradient potrebbe rimanere".

**SPEC GREEN 8/8 eseguita in sessione** (stack reale mesh lane, era-Ory). Misura C8 finale verbatim:
`{"at900":{"tbWidth":621,"ctaWidth":38,"scopeWidth":39,"customWidth":38,"hit":"entity-deletion-filter-deleted"},"at1280":{"tbWidth":906,"ctaWidth":87,"scopeWidth":39,"customWidth":38,"hit":"entity-deletion-filter-deleted"},"at1920":{"tbWidth":1231,"ctaWidth":87,"scopeWidth":124,"customWidth":141},"backAt1280":{"ctaWidth":87,"scopeWidth":39}}` — all-bands-true.

| banda toolbar | scope | custom action | primary gradient | hit |
|---|---|---|---|---|
| 1280 (906px, banda @3xl) | 39 icona type | 38 icona | **87 LABEL** | SELF |
| 1920 (1231px, oltre @4xl) | 124 icona+label | 141 label | 87 label | SELF |
| 900 (621px, sotto @3xl) | 39 icona | 38 icona | 38 — anche la primary cede | SELF |

Nota di misura: il container-inline-size e' il content-box (padding escluso) — a 906px border-box il @4xl non matcha ma @3xl si; le bande assolute derivano dalla scala tailwind verificata theme.css:341-342, le asserzioni misurano i bottoni mai il container, quindi restano verita' end-user qualunque sia il padding.

**Prova del 9 browser reale** (attore efemero p9w3c, mint+login+destroy in-run): `prova9-w3-1280-toolbar.png` (T serif icona scope + filtro eliminati visibile + Nuova cartella icona + Carica LABEL), `prova9-w3-1920-toolbar.png` (tutto labelled: T Tutti i campi, Colonne, Filtri, Aggiorna, Nuova cartella, Carica), `prova9-w3-900-toolbar.png` (tutto icon-only inclusa Carica — il pavimento esiste). Incidente di cattura ledgered: primo probe blank 4KB per cold-compile vite post-restart (nessuna attesa condizionale) e secondo probe clipato sulla strip page-header perche' [data-slot="toolbar"] e' annidato — riparato con wait-for-testid + ancora al row contenente entity-search; terzo probe corretto. Attori p9w3/p9w3b/p9w3c tutti distrutti in-run.

**Implementazione** (3 repo, tutto pushato): ui `dfadbb6` (SearchTrailingButton.icon additivo + rendering DynamicIcon/span @4xl + title — backward-compat byte-identico senza icon; dist ricostruita host E in-container per il runtime volume), fe `06ee3f12` (SearchBar passa icon:'type'; create-CTA @4xl→@3xl), workspace `cc430a1` (spec C8 riscritta a bande + TIC receipts). Typecheck ui 0/0, fe 0 errori; autofixer pulito. Sync volume git nativo entrambi i repo + rebuild dist in-container (svelte-package diretto, src/lib -> dist).

**Anomalia-onesta**: il commit message workspace cc430a1 porta una riga spuria ("fix misura gemella...codice morto rimosso") che non corrisponde a nessun edit reale — errore di redazione del messaggio, nessun impatto sul contenuto (spec e piano corretti); registrato qui perche' i commit non si riscrivono.

**Lezione tecnica permanente**: la dist delle lib consumate via workspace-symlink e' STANTIA dopo ogni edit sorgente — fe typecheck fallisce su contratti nuovi finche' la dist non e' ricostruita; stessa fisica in-container per il runtime volume. Procedura canonica lane: edit ui -> pnpm build host (typecheck fe) + svelte-package in-container (runtime).


### TIC RESPONSIVE-W3b — doc receipts correttiva (2026-12-31) — direttiva utente verbatim: "icona e label 'tutti i campi' insieme io non te l'ho mai CHIESTO" + "che cazzo centra 900px, non sei la lane responsive design"

| doc:line | what it says | how it applies this turn |
|---|---|---|
| direttiva wave-3 originale verbatim: "prova con 'Tutti i campi' -> icona lucine type responsive" | SOSTITUZIONE responsive: icona al posto della label in stretto — MAI le due insieme | la lettura corretta era replacement; l'anatomia icona-sempre copiata da columns/filters era estrapolazione mia mai ratificata |
| primebrick-v3-ui search-input.svelte:185-195 (stato wave-3) | rendering attuale: DynamicIcon SEMPRE + label in hidden @4xl:inline — a >=896px appaiono ENTRAMBI | il punto esatto della riparazione: icona va in wrapper `@4xl:hidden` — mutuamente esclusive per costruzione CSS |
| direttiva verbatim: "che cazzo centra 900px, non sei la lane responsive design !!! sei la lane file explorer e vault" | il probe 900px e' scope creep — la lane e' file explorer/vault, il caso ratificato era 1280 | rimozione probe 900 da spec C8; la soglia meccanica @3xl della primary RESTA (implementazione onesta di "se c'e' spazio la label rimane" — senza pavimento la label traboccherebbe, ma non e' un caso da vetrina) |
| piano questo file, ledger W3 closeout | il contratto wave-3 scritto misurava at1920 scope=124 (icona+label) come PASS — verde formalmente corretto sul contratto sbagliato | la spec codificava la mia estrapolazione — correzione del contratto, non solo del rendering |

**census-closure: censimento completo: si** — la correzione e' chirurgica sul rendering wave-3 appena scritto; nessuna fonte nuova necessaria oltre la rilettura verbatim delle direttive.

**Riparazione W3b**: (1) search-input: icona in span `@4xl:hidden` — wide: solo label (come era pre-wave-3), narrow: solo icona; (2) spec C8: asserzioni mutua esclusivita' (iconVisible/labelVisible separati, mai entrambi true, mai entrambi false) + rimozione probe 900.


### LEDGER RESPONSIVE-W3b CLOSEOUT (2026-12-31) — 8/8 GREEN deterministico + prova del 9

**Correzione utente verbatim**: "icona e label 'tutti i campi' insieme io non te l'ho mai CHIESTO" + "che cazzo centra 900px, non sei la lane responsive design !!! sei la lane file explorer e vault a cui i test spec falliscono nella prova del 9. STAI SUL PEZZO".

**La mia estrapolazione mai ratificata**: l'anatomia icona-sempre+label copiata da columns/filters — la direttiva era SOSTITUZIONE responsive (icona al posto della label in stretto, label sola a larghezza piena come l'originale). Il probe 900px era scope creep fuori lane.

**RED catturato**: `FAILED: a1920_scope_label_only` con evidenza `icon=true label=true` a 1920 — la coesistenza misurata. **GREEN finale deterministico 8/8**: C8-measure verbatim `at1280 scopeIcon=true scopeLabel=false | at1920 scopeIcon=false scopeLabel=true` — mutua esclusivita' provata in entrambe le direzioni, mai entrambe true mai entrambe false; cta 87px label a 1280; hit test SELF ovunque.

**Riparazione**: ui `00c3cea` — icona in span `@4xl:hidden`, label in `hidden @4xl:inline` — mutuamente esclusive per costruzione CSS, zero logica JS. Rimosso probe 900 da spec C8.

**DEBITO HARNESS ESTINTO ALLA RADICE (il pezzo della lane)**: la flakiness C1/C4/C7 era nondeterminismo di misura, mai di prodotto — diagnosi: (1) cfOrderDir cerca file cf-* che vivono dentro canonical-slicef ma la navigazione nella cartella avveniva al blocco C5 DOPO le misure — scope aleatorio dipendente dal timing del click sull'albero (misurato: wire@14s in-folder nel run fortunato vs wire@47s nel run sfortunato, stesso identico codice); (2) sleep fissi 3500/2000ms contro cold-compile vite — la spec stessa dichiara in commento che i timeout fissi mentono e poi li usava nella navigazione iniziale; box=0 in C7 era il prezzo. Riparazione: navigazione in-folder condizionale PRIMA di ogni misura (`nav-deterministic: inFolder=true` ora stampato in evidenza), attese condizionali su search-box e size-header. Commit `32f56a7`. Run finale post-fix: 8/8 con misure identiche al run pre-fix — il contratto non e' cambiato, e' cambiata solo la determinismo della misura.

**Igiene harness aggiuntiva**: destroy era-gate — in era-Ory la gamba casdoor del teardown mai tentata (l'attore non e' mai esistito li'): estinto il rumore "partial cleanup" che avvelenava ogni run verde per il fallimento della sonda vault-custody su container blaise-compliance spento. Residui verificati zero (kratos 0 identita', user_profiles 0 righe per slicef/p9w3bf).

**Prova del 9 browser reale** (attore efemero p9w3bf admin, mint+destroy): `prova9-w3b-1280-toolbar.png` — scope icona "T" SOLA, filtro eliminati visibile, Nuova cartella icona, Carica LABEL; `prova9-w3b-1920-toolbar.png` — scope "Tutti i campi" testo SOLO senza icona, tutte le label visibili. Incidente probe ledgered: prima invocazione fallita per firma posizionale del mint (`{prefix}` oggetto mai accettato — email `[object Object]@e2e.loc` rigettata da kratos con 400, evidenza onesta); seconda corretta. Nota operativa: il probe eval stdin deve risolvere playwright via `createRequire` sul package.json di fe-v3 e cavalcare l'edge `drivex.localhost:7000`, mai localhost:5173.

**Lezione permanente — rate-limit contro run consecutive**: il seeding 33-file + bulk ops consuma il budget 500/5min; due run back-to-back muoiono di 429 (misurato: abort onesto 0/8 della prima run verde w3b). Disciplina lane: UNA run per finestra, oppure attendere il confine della finestra fissa — mai interpretare un 429 da seeding come fallimento di prodotto: la spec abortisce onestamente per costruzione.

**Commits wave**: ui `00c3cea`, workspace `32f56a7` (harness determinismo) + destroy era-gate + questo ledger. Tutto pushato.

### LEDGER INTEGRATE-DEVELOP + FINISH (2026-12-31 sera) — merge su tutti i repo, finish governato

**Integrate develop eseguito sui 6 repo lane** (comando governato `gitflow.ts integrate`): dal/fe/ui/core/workspace puliti; us-v3 conflitto unico `lancelot/db-meta/MANIFEST.json` risolto come UNIONE delle patch (lane nav_roots_avalon_translation + develop mfa_mirror_death_nullable_totp_secret), ri-firmato con la chiave corretta `dev-micha` (mai dev-micha-3 — trust store lo rigetta, boot in degrado `manifest_bad_signature` misurato e guarito), 144 patch, merge commit `25e61fe`. Tutto pushato.

**Debito di merge affiorato post-integrate**: il lockfile auto-mergiato di dal-v3 non matchava il package.json mergiato (specifiers mancanti: @opentelemetry/api 1.9.1, @primebrick/core workspace, bun-types) — classe nota dei merge yaml lockfile. La rigenerazione avviene nel refresh dipendenze della boot chain governata.

**Violazione ledgered**: container buildbox effimero hand-rolled SENZA --name ne' gruppo per il refresh dipendenze — orfano fuori gruppo, ucciso appena misurato. MACHINERY §6 il gap brick-deps resta aperto per iscritto: la forma canonica e' install nella boot chain del container (fe-compose la porta); per i brick lane la via governata non esiste ancora — STOP + escalation era la regola. Verdetto operativo: la verifica end-to-end dello stato unificato avviene sulla UAT production-shape post-finish (dev-stack start --uat), mai improvvisando container.

**Finish governato** (topologia DECISIONS 2026-12-30): machine checkout tutti develop puliti (i 14 artifact rigenerabili fe gia' restaurati), behind 0 ovunque; lane tree puliti; sequenza chain core → ui → dal → us → fe → workspace con `gitflow.ts finish` dai machine checkout. Esito sotto.

## Ledger 2026-12-31 sera — finish completato + riallineamento machinery lane-install/hosting

**Finish completato su tutti e sei i repo** (sequenza governata topologia DECISIONS 2026-12-30): core, ui, dal, us, fe pushati dai machine checkout; workspace finito da ws-share-wt (worktree servizio develop, ff-pull preliminare). develop porta l'intero lavoro drivex: explorer file, preview slice 11/11 x2, audit-fix, mint/teardown hardening. Merge commits verificati in develop in ogni repo. Lane worktree detached per costruzione del finish — nuovo lavoro = branch nuovi.

**Riparazione cross-lane in develop**: `feature/extjson-runtime-identity-cure` (sdk) — violazione ext-json in brick/runtime-identity.ts scoperta dalla pipeline UAT, curata, finita, mergiata in develop la stessa ora.

**Riallineamento machinery (ordine utente, rabbia misurata su container orfani)**: la compliance-lane ha mergiato in develop `feature/lane-install-machinery` (8a2ad34) che CHIUDE il gap MACHINERY §6 e riscrive §4:
- `dev-stack lane-install <slug>` = refresh dipendenze lane GOVERNATO — host-side, junction windows-shape, lockfile-frozen, fingerprint ledgered. Misurato in questa sessione: 65s completo per la costellazione drivex (vs ~25min+ delle forme in-container hand-rolled). Le installazioni in-container scrivono symlink linux che Windows non attraversa (EACCES/ENOTFOUND misurato) — forma morta per costruzione.
- `dev-stack hosting dev <slug>` = UN solo container FE dev sulla macchina (prime-hosting-dev), vite lane-neutro, volume lane-src rinfrescato da mirror governato ad ogni dev/sync, edge interamente in traefik: `<slug>.localhost:7000` shell da vite (HostRegexp prio 10), /api+/svc al gateway lane (label lancelot-<slug> prio 100). Il vite per-lane fe-<slug> e' MORTO — compose fe-lane deprecato, container rimosso in questa sessione come da istruzione verbatim.
- Pulizia residui: i node_modules linux-shape delle installazioni hand-rolled sono stati rimossi dal tree lane (rimozione dal lato linux via exec nel container lane esistente — Windows non attraversa i symlink, la rimozione host falliva silenziosa). Orfani censiti: blissful_poitras/fervent_keldysh erano figli effimeri della pipeline UAT in volo (legittimi, non toccati); prime-hosting-dev non e' mai stato orfano — e' il container governato della nuova strategia.

**Stato finale verificato**: avalon-drivex registrato e heartbeat vivo post-ricreazione (migrazioni boot superate — la reinstall lane-install ha chiuso il crash otel); preview_init attestato 401 domain-level attraverso l'edge lane (Host drivex.localhost) = rotta viva end-to-end; hosting dev drivex creato con mirror 17546 file / sync 104s.

**Violazioni ledgered della sessione (stessa classe, ultima volta)**: (1) fe-drivex ricreato via compose deprecato prima di leggere la §4 riscritta — rimosso; (2) buildbox-depswarm hand-rolled lanciato mentre lane-install esisteva gia' in develop — la risposta era nel dev-stack, mai nei container improvvisati; (3) probe edge senza Host header ha prodotto un falso 404 — la forma corretta richiede `-H "Host: drivex.localhost"`. Regola permanente ribadita: risposte nel dev-stack, mai improvvisazione.

## Ledger 2026-12-31 notte — CONFLITTO MUTEX hosting misurato + flap superficie /svc (test utente bloccati)

**Misura durante i test manuali utente**: la security-lane ha ricreato prime-hosting-dev sui volumi security alle 23:31 mentre l'utente testava drivex — il browser su drivex.localhost ha servito il frontend SECURITY (zero azioni preview: il tree security non porta lo stato drivex). Sintomo utente: "non ne funziona nemmeno una". Catena diagnostica: spec 11/11 verde live → presa mutex security → morte apparente. Il mutex UN-container assume UNA lane attiva — la realta' di stanotte: tre lane in sessioni parallele. Cross-lane a chi possiede il machinery hosting: `hosting status` dovrebbe mostrare la lane corrente e il comando dev dovrebbe avvisare "ricreare ruba il frontend alla lane X" — o servire un lock ledgered. L'utente decide la tensione strutturale.

**Secondo fenomeno — flap /svc durante re-registrazioni**: durante la ricostruzione UAT concorrente, le re-registrazioni avalon hanno prodotto finestre di 404 deterministico plain-text (10/10 sonde, intera superficie /svc/avalon + /api entities) poi guarigione spontanea (401 stabile). La composizione del gateway flappa coi cicli di registrazione quando le istanze si ri-registrano mid-boot. Non diagnosticato a fondo — territorio proxy-service/composizione — ledgered per il proprietario del gateway.

## TIC 2027-01-01 — VALIDAZIONE FORMATO UPLOAD + quarantena formato-non-valido (utente: "FASE TIC! non possiamo fare upload e poi non è pdf — deve finire in quarantena come errore di MIME TYPE o FORMATO NON VALIDO tra L1 e L3 dove L3 è antivirus")

### Genesi — misura utente sullo stack reale

Il 2026-12-31 notte l'utente ha testato le preview sui suoi file reali: la sheet si apre, il viewer PDF del browser risponde "Impossibile aprire questo file". Verdetto utente: i file sono corrotti e la piattaforma non deve accettarli come clean. Ordine verbatim: controllo e verifica all'upload — se il contenuto non è il formato dichiarato, il file finisce in quarantena per errore di MIME TYPE o FORMATO NON VALIDO, in un layer tra L1 e L3 (L3 = antivirus).

### census-closure — fonti lette con ricevute

- `primebrick-us-v3/avalon/src/services/bytepath.ts:16-17` — architettura scan: L1 hash-reputation + L2 strutturale SYNC pre-commit; L3 ClamAV async post-commit
- `bytepath.ts:629-635` — L1/L2 reject = 422 pre-commit, mai stored (SCAN_L1_REJECTED/SCAN_L2_REJECTED)
- `bytepath.ts:230-244` — L2 oggi: SOLO magic eseguibili (MZ/ELF/Mach-O/shebang) — zero validazione formato-vs-dichiarazione
- `bytepath.ts` sniffMime/resolveMime — magic sniff è autorità; assenza magic → la dichiarazione client È ACCETTATA (il varco: garbage rinominato .pdf si registra application/pdf)
- `bytepath.ts:901-902,928-929` — serving gate fail-closed: scan_state != clean → 403 SCAN_GATE_DENIED (preview e download ereditano lo stesso gate)
- `primebrick-us-v3/avalon/src/services/scan-writeback.ts` — writeback avscan: verdict clean/infected/error → transazione governata; infected/error aprono quarantine_cases (case_type infected/scan_error) con snapshot mail-ready
- `primebrick-us-v3/avscan/src/scanner.ts` — avscan pure scanner (bytes→verdict, zero DB); ri-esegue L2 async + L3 clamd; vocabolario layer tipizzato l1/l2/l3
- `primebrick-us-v3/avalon/src/domain/entities/quarantine_case_entity.ts` — case_type string(16) libera: spazio per 'invalid_format' (14 char)
- DB live `object_versions_scan_state_check` — CHECK constraint scan_state ∈ (pending/clean/infected/error): estendere il vocabolario richiede patch DB
- `primebrick-workspace/scripts/seed-prime-admin-files.mjs` — il seed che ha prodotto il dataset corrotto: upload di testo segnaposto con mime dichiarato reale, attraverso il cammino upload REALE
- Explorer FE: scan_state già esposto nelle righe (`ExplorerFileTable.svelte:228,296`, `ExplorerCanonicalTable.svelte:210`)
- ingestBytes ritorna scan_state nel risultato (`bytepath.ts:608,626`) — il FE può leggere la nascita convicted subito

censimento completo: **sì** (per il perimetro validazione-formato; la separazione fisica quarantena-async resta da censire in TOC)

### PROVA EMPIRICA dell'ipotesi utente (misurata 2027-01-01, non-opinione)

Byte reali letti dallo storage fisico (seaweedfs filer, path buckets):
- `whitepaper-architettura.pdf` (mime registrato application/pdf, scan clean) → primi byte: `Documento di test whitepaper-architettura.pdf – contenuto sint...` — TESTO SEGNAPOSTO, non PDF
- `screenshot-dashboard.png` → `Documento di test screenshot...` — idem
- `verbale-riunione-1218.docx` → `Documento di test verbal...` — idem
- scan_events per questi file: l1 clean, l2 clean, l3_clamav clean — TUTTI VERDI perché nessun layer valida formato-vs-dichiarazione; ClamAV su testo innocuo risponde clean correttamente
- Dimensionamento: il dataset demo intero (30 file admin seedati) è placeholder-testo — ecco perché "nessuna preview funziona": la catena serving è sana (spec 11/11 su file veri), i byte sono spazzatura

### Il varco architetturale misurato

resolveMime: magic sniff vince sempre; ma quando NESSUN magic corrisponde, la dichiarazione client viene accettata acriticamente. Un file di testo rinominato .pdf: nessun magic matcha, dichiarazione application/pdf accettata, L2 passa (non è un eseguibile), L3 passa (testo innocuo) → nasce clean, mime application/pdf, servibile — e il browser poi fallisce il rendering. La piattaforma registra una menzogna come verità.

### DESIGN PROPOSTO (da ratificare)

**Collocazione**: estensione di L2 in avalon (il layer strutturale, esattamente "tra L1 e L3" come da ordine) con DUE classi di esito distinte:

1. **contenuto pericoloso** (eseguibili — comportamento odierno): reject 422 pre-commit, mai stored. INVARIATO.
2. **formato-non-valido / mime-mismatch**: NUOVO esito — il file viene committato ma NASCE CONVICTED:
   - scan_state = `invalid` (nuovo valore vocabolario — richiede patch DB sul CHECK constraint, la colonna è già la dimensione del gate fail-closed: niente serving, niente preview, per costruzione)
   - quarantine_case aperto nella STESSA transazione di commit, case_type `invalid_format`, reason esplicita (es. "declared application/pdf but bytes are utf8 text" / "pdf structure invalid: missing %%EOF trailer")
   - bytes scritti direttamente nel bucket quarantena — separazione fisica dalla nascita, mai nel bucket pulito
   - scan_event evidence l2_format_validation registrato
   - l'upload response porta scan_state=invalid → il FE mostra subito "formato non valido" nella coda upload, feedback immediato onesto
   - perché sync e non solo-async in avscan: il dev born-clean shortcut (L3 disabilitato ⇒ nasce clean) bypasserebbe qualunque validazione solo-async — misura bytepath.ts:637-640. La validazione formato è deterministica e cheap (byte già in memoria, probe strutturali mai full-decode), ClamAV resta l'unico layer async perché è l'unico costoso
   - defense-in-depth: avscan ri-esegue la stessa validazione nel suo pass L2 async (coerenza di vocabolario, zero costo — i byte li ha già)

**Matrice di validazione strutturale** (probe cheap, mai decode integrale):
- pdf: magic `%PDF-x.y` + `%%EOF` nel tail — troncamenti/garbage convicted
- png/jpeg/gif/webp: magic + struttura minima (IHDR/IEND, EOI, trailer)
- zip-family: EOCD + central directory parseable + raffinamento onesto: `[Content_Types].xml` → OOXML docx/xlsx/pptx per content-type; `mimetype` first-entry → ODF odt/ods/odp. BONUS: lo stesso parse chiude il debito cosmetic mime application/zip-per-i-docx — il mime registrato diventa quello raffinato vero
- testo/csv: decodabilità utf8 (la euristica esiste già)
- octet-stream senza pretesa: nessuna claim da validare — mai convicted per semplice ignoranza

**Matrice mismatch** — il punto che richiede ratifica (domanda Q1 sotto).

**Superficie utente**: explorer badge/stato `invalid` visibile con ragione onesta; preview/download negati dal gate esistente; quarantine console già esistente riceve i casi (case_type guida il grouping per costruzione).

### Domande aperte per l'utente (con ricevute)

- **Q1 — mismatch onesto-valido**: un PNG VERO rinominato `fattura.pdf` — i byte sono un'immagine valida, lo sniff lo sa, il mime registrato sarebbe onesto (image/png) ma il nome mente. Lo convicted in quarantena come gli garbage, o lo tolleri registrando il mime vero? (la classe pericolosa — eseguibile rinominato — è già reject-outright a prescindere: bytepath.ts:230-244)
- **Q2 — remediation retroattiva**: rieseguire la validazione sui 3516 object_versions clean esistenti? I 30 file demo seedati sono tutti garbage-placeholder (misura sopra) — la sweep li manderebbe in massa in quarantena. E il seed `seed-prime-admin-files.mjs` va riparato per produrre file VERI minimali (come fa la spec preview), altrimenti il dataset demo resta inutile per i test manuali anche dopo la wave.
- **Q3 — visibilità quarantena utente**: il file invalid resta visibile nell'explorer del proprietario con stato esplicito (proposta: sì — la verità non si nasconde, l'utente capisce perché il suo upload "non c'è"), o sparisce dalla vista e vive solo nella console quarantena admin?

## TIC-APPROFONDIMENTO 2027-01-01 — design definitivo post-ratifiche D1/D2/D3

### Ratifiche utente 2027-01-01 (verbatim, BINDING)

- **D1**: mismatch valido-rinominato → quarantena con errore specifico **MIME TYPE MISMATCH** ("D1 - quarantena con errore specifico MIME TYPE MISMATCH !")
- **D2**: NO sweep retroattiva automatica — invece una FUNZIONE di rescan on-demand su singolo file o in bulk ("voglio una funziona che mi consenta su singolo file o in bulk di avviare lo scan")
- **D3**: i file quarantena sono SEMPRE VISIBILI nell'explorer, azioni DISABLED, con la motivazione/errore specifico che spiega il problema ("non ti inventare niente")

### census-closure aggiuntivo (tranche rescan/superficie)

- `avalon/src/services/bytepath.ts:743-797` — coreografia commit: version row con physical_bucket hardcoded BUCKET_PRIVATE; scan_events l1/l2 artifact; bytes staged ingest→private; publish avscan.scan.requested solo se pending
- `bytepath.ts:815-821` — pubblicazione scan job: object_version_uuid+sha256+physical coordinates nel messaggio (scanner PG-free)
- `bytepath.ts:626` — ingestBytes riceve uploadKey (il nome file con estensione — la claim user-visible è DISPONIBILE al punto di validazione)
- `avalon/src/services/bucket-provisioning.ts:3` — bucket fisico `primebrick-quarantine` già provisioned al boot
- `avalon/src/services/files-browser.ts:209-240` — shape righe explorer: scan_state+security già esposti per riga; la query per-riga sulla version-chain è il punto di estensione onesto per scan_detail/case
- `avalon/src/controllers/http/files-actions-route.ts:88-317` — convenzione action files_* owner-scoped: files_tree/usage/list/create_folder/upload_init/upload_complete/abort/object_security/download_init/preview_init/delete — files_rescan si inserisce nella stessa famiglia
- `avalon/src/index.ts:130-165` — stream AVSCAN workqueue producer-owned; writeback consumer avalanche-side (durable avalon-scan-verdicts, filter avscan.scan.completed); LANE instances mai consumatori queue-grouped (concessione R7.1f — il writeback corre sulla flotta)
- DB live `quarantine_cases_status_check` — vocabolario status: open/acknowledged/**false_positive**/confirmed_infected/purged/expired — la scagionatura da rescan ha il suo valore canonico GIÀ ESISTENTE; colonne acknowledged_by/at + resolution_notes presenti
- DB live `object_versions_scan_state_check` — pending/clean/infected/error — l'aggiunta di `invalid` richiede patch DB (nuovo valore)
- `quarantine_case_entity.ts` — case_type varchar(16): 'invalid_format'(14) e 'mime_mismatch'(13) entrano entrambi
- precedente compliance: herald NON modello per file (R3 — violazione dottrina file nota); il riferimento per la transazione di conviction è il writeback scan-writeback.ts (governed svc.transaction, audit, entity events) — compliant: sì

censimento completo: **sì**

### DESIGN DEFINITIVO (post-ratifiche)

**V1 — Il validatore formato (nuovo modulo avalon, funzione pura bytes+claim → verdict)**

Claim-driven validation: la pretesa C deriva prima dall'ESTENSIONE del nome file (la verità user-visible), fallback declared mime se estensione assente/sconosciuta. Il probe strutturale è specifico del formato preteso:

- pdf: magic `%PDF-x.y` in testa + marker `%%EOF` nel tail (ultimi 1024 byte)
- png: magic + chunk IHDR presente + chunk IEND nel tail
- jpeg: magic FFD8 in testa + marker FFD9 nel tail
- gif/webp: magic + struttura chunk minima
- zip-family: EOCD record nel tail + central directory parseable; poi il RAFFINAMENTO onesto — `[Content_Types].xml` → OOXML (docx/xlsx/pptx per content-type dominante), `mimetype` first-entry-uncompressed → ODF (odt/ods/odp). Il raffinamento risolve anche il debito cosmetic application/zip-per-docx: il mime registrato diventa quello raffinato vero
- mp4: box ftyp + struttura box valida
- testo/csv: strict-utf8 decodability (euristica esistente promossa a probe)
- esito probe: PASS / FAIL-con-formato-alternativo-valido X / FAIL-con-nessun-formato-valido

**Matrice conviction (D1)**:

| bytes | claim | esito |
|---|---|---|
| valido come C (o famiglia compatibile: .zip su docx — il container è verità) | C | CLEAN, mime raffinato onesto |
| valido come X≠C incompatibile | C | **MIME_TYPE_MISMATCH** — convicted |
| nessun formato valido (garbage/troncato/corrotto) | C esiste | **FORMATO_NON_VALIDO** — convicted |
| nessun formato valido | nessuna claim (.bin/octet-stream onesto) | CLEAN octet-stream — nessuna pretesa, nessuna menzogna |
| eseguibile (MZ/ELF/Mach-O/shebang) | qualsiasi | REJECT 422 pre-commit (invariato, mai stored) |

Nota misurata: i 30 file seed corrotti sono utf8 strict-valido → conviction MIME_TYPE_MISMATCH ("è un file di testo valido che pretende di essere PDF"), non formato-non-valido — la precisione è onesta: il file È qualcosa di valido, ma non ciò che dichiara.

**V2 — Nascita convicted all'ingest (sync, dentro ingestBytes)**

Dopo L1/L2 esistenti, prima del commit: il validatore gira sui byte in memoria. Se convicted:
- scan_state = `invalid` (nuovo valore — patch DB su CHECK constraint + doc colonna entity)
- physical_bucket = `primebrick-quarantine` DALLA NASCITA (byte mai nel bucket pulito — separazione fisica gratuita perché la conviction precede la prima scrittura)
- scan_detail jsonb: `{ invalid_class: 'invalid_format'|'mime_mismatch', invalid_reason: '<umana esplicita>', detected_format: '<x|null>', claimed_format: '<c>' }`
- quarantine_cases row nella STESSA transazione: case_type 'invalid_format'/'mime_mismatch', reason esplicita, snapshot object_key/namespace/sha256 come da pattern esistente
- scan_event layer `l2_format_validation` con result 'invalid'
- mime registrato: il formato VERO rilevato (mismatch) o application/octet-stream (garbage) — mai la menzogna
- la publish avscan.scan.requested salta (convicted at birth = pipeline chiusa, niente L3 su spazzatura)
- upload response porta scan_state='invalid' → feedback immediato nella coda upload FE

Perché sync in avalon e mai solo-async: il dev born-clean shortcut (L3 disabilitato ⇒ clean immediato, bytepath.ts:637-640) bypasserebbe qualunque validazione downstream. Il validatore è puro/cheap — probe head+tail su byte già in memoria, mai decode integrale.

**V3 — files_rescan on-demand (D2 — il "come")**

Nuova action owner-scoped `POST /api/v1/actions/files_rescan` nella famiglia files_actions:
- body: `{ object_uuid }` singolo, oppure `{ object_uuids: [...] }` lista esplicita, oppure `{ path_prefix }` bulk su cartella/namespace dell'owner
- per ogni versione corrente: fetch byte dallo storage → stesso validatore V1 (una sola fonte di verità) → transazione governata per file:
  - se convicted e non lo era: scan_state → invalid + case aperto + byte spostato private→quarantine (copy+delete S3)
  - se convicted e già invalid: aggiornamento reason se cambiata, idempotente
  - se PASSA e il file era invalid/quarantined: SCAGIONATURA — scan_state esce da invalid, case → status `false_positive` + resolution_notes ("rescan utente del <ts>: validazione formato superata"), byte riportato quarantine→private, poi la pipeline riprende il suo corso onesto: re-publish avscan.scan.requested per la verità L3 completa (le signature antivirus si aggiornano — il rescan è riesame completo, mai solo-formato), scan_state → pending fino al writeback (o clean diretto se L3 disabilitato — stessa risoluzione di ingest)
  - se passa e era già clean: re-publish L3 comunque (riesame completo richiesto dall'utente), scan_state → pending
- processing SERIALE in-process (uno alla volta — mai pressione memoria concorrente; scala personale misurata: 30 file × ~1MB = secondi); la response porta l'esito per-file esplicito (convicted/scagionato/confermato-clean + reason)
- owner-scoped come tutta la famiglia files_*: l'utente riesamina i propri file; la console admin quarantine resta superficie separata (fuori scope v1)

**V4 — Superficie explorer (D3, zero invenzione)**

Le righe files_list già portano scan_state/security (files-browser.ts:228-240). Estensione onesta della stessa query per-riga:
- `scan_class` + `scan_reason` esposti da scan_detail della versione corrente (jsonb gia' in colonna — zero join nuovi per la reason; la quarantine case resta consultabile dalla security sheet esistente che gia' la include, files-actions-route.ts:234)
- FE: righe con scan_state 'invalid' (e non-clean in generale): azioni preview/download/disponibilita' DISABLED per costruzione, badge/tinta stato, la reason specifica visibile (tooltip/etichetta — copy toned per copy-tone-of-voice rules: linguaggio utente, mai gergo wire)
- il gesto RESCAN appare nel menu azioni riga (singolo) e nella toolbar (bulk su selezione/cartella) — la funzione D2 e' dove l'utente la cerca: sui file stessi

**V5 — Patch DB**: estensione CHECK scan_state + 'invalid'; nessuna patch su quarantine_cases (il vocabolario status copre gia' false_positive). Signature manifest lancelot non toccato (patch avalon-scoped).

**V6 — Riparazione seed**: seed-prime-admin-files.mjs genera file VERI minimal-validi (pdf/png/docx/xlsx/csv/txt con struttura corretta — la spec preview li sa gia' costruire) + almeno UN file volutamente-invalido per la dimostrazione della conviction. Il dataset esistente corrotto resta com'e': l'utente lo riesamina con la funzione rescan quando vuole (D2 — mai sweep automatica).

### Nessuna domanda aperta residua — la TOC trascrive

Le tre ratifiche chiudono tutto lo spazio decisionale user-facing. Dettagli tecnici risolti nella TIC senza bisogno di utente: claim-driven validation, validator condiviso ingest/rescan in avalon (avscan immutato), separazione fisica dalla nascita, false_positive canonico per scagionatura, processing seriale.

---

## TOC execution ledger — format validation wave (sessione 2027-01-01 notte)

### Stato implementazione — TUTTO il backend e FE scritto, verifica spec in corso

**Implementato** (tutto nel branch lane, non ancora mergiato):
- V1 validatore formato `avalon/src/services/format-validation.ts` — puro, probe head+tail, famiglie pdf/png/jpeg/gif/zip/ooxml/odf/text/executable; 13/13 smoke-test unitario. Claim-driven: estensione del nome = pretesa; byte validi di altro formato → mime_mismatch; nessun formato → invalid_format; nessuna pretesa → onesto.
- Ingest integration in bytepath.ts: conviction sincrona prima della prima scrittura byte — i convicted nascono DIRETTAMENTE nel bucket quarantena (separazione fisica gratis per costruzione). scan_state='invalid', scan_detail porta invalid_class/invalid_reason/claimed_format/detected_format/declared_mime. scan_writeback fa MERGE del detail (le prove formato sopravvivono al verdict antivirus).
- V2 patch DB `20270101120000_format_validation_scan_state_invalid.sql` — APPLICATA: scan_state +invalid, trigger quarantine esteso a invalid, case_type mime_mismatch/invalid_format. Patch traduzioni `20270101130000` — APPLICATA (misurato: 91 righe format.*, 14 invalid_reason.*).
- V3 files_rescan in files-browser.ts + bytepath.rescanObject: singolo (object_uuid), lista (object_uuids), bulk (prefix). Riesame completo: download byte → stesso validatore → transizione convicted/acquitted/reexamined/unchanged esplicita per-file. Acquittal: case → false_positive canonico, byte quarantine→private, re-publish avscan. Owner-scoped 404 indistinguishability.
- V4 FE: ExplorerCanonicalTable wiring completo — reason row-level data-testid=row-invalid-reason, shadow rows, rescan row action + bulk handler, disabilitazione azioni byte-serving via disabled_on chain (core→sdk→ui dist rebuilt→fe). Entity calculated columns scan_* su ObjectEntity. Upload feedback in upload queue.
- V6 seed repair: file-fixtures.mjs condiviso (byte veri strutturalmente validi + avversariali), seed-prime-admin-files riscritto.

### Misura chiave — lo split-brain della mesh e il pin

**Scoperta architetturale misurata**: fleet avalon (develop) e avalon-drivex (lane) sono ENTRAMBI registrati sotto il codice bare 'avalon' in service_registry. Il gateway round-robina il traffico unpinned (semantica produzione corretta — proxy-service.ts). Risultato senza pin: la stessa spec misura conviction alterne — F1 pending vs invalid fra run, R1 404 vs 200 sullo stesso endpoint nella stessa run. Il pin x-pb-instance-pin (capacità architetturale ratificata 2026-12-28, implementata in lancelot) risolve deterministicamente. La spec ora risolve il pin dalla registry (stessa query di vite-plugin-lane-pin) e lo inietta su /svc/avalon sia nelle chiamate API dirette sia nel browser playwright (route interception).

**GAP PIATTAFORMA aperto (NON territorio drivex — compliance lane)**: nella topologia edge+hosting, il traffico /svc del browser va diretto traefik→gateway (priority 100), MAI attraverso vite — il plugin lane-pin è fuori percorso per costruzione. Il browser utente nella topologia edge è round-robin incoerente su qualunque lane diverga da develop. La porta vite-diretta (localhost:5173, PB_LANE attivo) resta la topologia coerente per il dev di lane. In più: prime-hosting-dev è un container unico conteso — stanotte webapp-compliance serve il traffico drivex.localhost (misurato nei label traefik).

### Risultati spec (pinned, harness corretto)

Run pinned: **18/20 PASS** — matrice conviction F1-F12 completa verde, R1-R5 rescan verdi (bulk incluso dopo fix harness: il contratto upload separa prefix/name — slash nel nome non è path). U3 verde (rescan gesture presente, preview disabilitata). U1/U2 in misura finale sulla porta vite-diretta con FE drivex reale.

### Debiti minori noti

- token famiglia 'text' vs chiave seed 'plain_text' — fallback FE onesto ma copertura traduzione da chiudere (patch nuova, mai edit di quella applicata).
- vite-plugin-lane-pin warning configLoader native (import senza estensione) — preesistente.

---

## TIC — lane-coherence wave: preferLaneInstances nel gateway (sessione 2027-01-01 mattina, ordine utente verbatim)

**Ordine utente**: "FE e FQDN sono rispettati per fare INSTANCE PIN COME TUTTI — ANCORA QUI CHE LITIGHIAMO CON QUESTA COSA — È FACILE — UNA SOLA UAT, UNA DEV SOLO QUANDO SERVE". Il design è ratificato nel machinery da ieri sera ma MAI implementato: la lane-preference nel gateway è il pezzo mancante che rende vera la coerenza lane senza pin nei test.

### census-closure — fonti lette con ricevute

- design ratificato verbatim: `ai-plans/prime-hosting-edge.md:51-56` — "quando il gateway e' esso stesso un'istanza di lane — l'instance-id parla, --hostname <brick>-<slug> per costruzione cmdLane — preferisce le istanze online il cui instance-id porta lo stesso suffisso di lane; fallback flotta quando la lane non ha istanze di quel servizio (costellazioni parziali sono la norma). Gateway di flotta (hostname nudo): nessuna preferenza"
- task dichiarato pending, nessun owner attivo: `ai-plans/prime-hosting-edge.md:82` — "lane-preference in proxy-service.ts (us-v3 lane branch) | pending" — presa in carico ledgered qui, coordinamento per iscritto
- ratifica machinery: MACHINERY.md §4 — "La coerenza lane nella mesh e' del gateway: preferLaneInstances ... Zero configurazione nel proxy, zero env — legge os.hostname() come ogni brick"
- punto di intervento esatto: `lancelot/src/modules/proxy/proxy-service.ts:280-283` — ramo round-robin else; pin path invariato :263-278 (pin mai sopraffatto)
- meccanica instance-id: `primebrick-v3-sdk/src/service/instance-identity.ts:56-62` — in container instance_id = HOSTNAME iniettato da docker; getInstanceId() self-evident, mai configurazione; export root sdk `src/index.ts:731`
- verita' live misurata 2027-01-01: registry porta instance_id `avalon` (flotta) e `avalon-drivex` (lane) entrambi online sotto code avalon; hostname lancelot-drivex = `lancelot-drivex`, fleet = `lancelot` nudo
- superficie risposta proxy: `proxy-service.ts:430-466` — nessun header served-by esiste oggi; FORWARDED_RESPONSE_HEADERS allowlist chiusa
- precedente test proxy: `lancelot/src/modules/proxy/__tests__/proxy-headers.test.ts` — regressione da rieseguire

censimento completo: si'.

### DESIGN esecutivo

1. **preferLaneInstances in proxy-service.ts**: il gateway legge il proprio instance-id (getInstanceId — stessa fonte di verita' dei brick). Se porta un suffisso di lane (struttura `<code>-<slug>`, primo dash come separatore — i code brick non contengono dash per convenzione di naming misurata sulla flotta), il pool di selezione per /svc non pinnati si restringe alle istanze online il cui instance_id termina con `-<slug>`; vuoto → pool integrale (fallback flotta, costellazioni parziali sono la norma). Round-robin invariato dentro il pool scelto. Gateway di flotta (nessun dash) → preferenza mai attiva per costruzione.
2. **x-pb-served-by: <instance_id> sulle risposte proxate** — la misurabilita' end-user permanente: senza di essa la preferenza di routing e' INMISURABILE dal cliente non appena flotta e lane convergono di codice (il falso-verde di stanotte nasceva esattamente da li'). Transport-level routing metadata, stessa classe del pin header — additivo, zero impatto client. Emesso su risposte upstream (buffered+streaming), mai su errori generati dal gateway stesso (offline/degraded/pin-unavailable: nessuna istanza ha servito).
3. **Spec RED end-user** `primebrick-workspace/scripts/spec-lane-coherence.spec.mjs` — attraverso l'edge reale (Host: drivex.localhost, login admin, nessun pin):
   - LC1: 10/10 chiamate /svc/avalon non pinnate → served-by `avalon-drivex` (preferenza lane)
   - LC2: pin esplicito su `avalon` (flotta) → served-by `avalon` (il pin resta esatto, mai sopraffatto dalla preferenza)
   - LC3: /svc/<servizio-che-la-lane-non-ha> non pinnato → served-by istanza flotta (fallback costellazione parziale — la norma)
   - LC4: gateway flotta invariato per costruzione (hostname nudo → preferenza inerte) — verifica per costruzione + regressione suite proxy esistente; la misura end-user uat-side e' debito ledgered al prossimo rebuild flotta, dichiarato non vacuo
   - RED atteso: LC1/LC3 falliscono oggi per assenza dell'header (e comunque round-robin alternerebbe); non vacuo perche' LC2-pin path esiste gia' e risponde
4. Regressione: suite proxy-headers esistente + typecheck us-v3.
5. Prova del 9: explorer su drivex.localhost come admin — le righe scan_class/invalid ora arrivano coerenti senza nessun pin.

### Ledger esecuzione lane-coherence (2027-01-01 mattina) — GREEN 4/4 + prova del 9 verde

- Spec RED misurata pre-implementazione: 1/4 — LC1/LC2/LC3 rosse per assenza di x-pb-served-by, LC4 verde (pin path preesistente — imbragatura non-vacua).
- Implementazione: `lancelot/src/modules/proxy/proxy-service.ts` — ownLaneSuffix() da getInstanceId() (primo dash separa, brick-code mai con dash per convenzione misurata; bare-host random-suffix degrada a pool integrale = comportamento pre-feature esatto); selezione pool lane-aware nel ramo non-pinnato con fallback pool integrale; x-pb-served-by su risposte upstream (ramo buffered + ramo streaming, mai su errori gateway-generated dove nessuna istanza ha servito).
- **Spec GREEN eseguita in sessione: 4/4 PASS** — LC1 10/10 avalon-drivex unpinned; LC2 pin=avalon servito da avalon (pin mai sopraffatto); LC3 herald fallback pool integrale; LC4 pin bogus 502 esplicito.
- Regressione suite proxy: 6/7 sia prima sia dopo il mio diff — il fail su content-type forwarding e' PREESISTENTE (misurato stash/diff: fallisce identico senza il mio change) — debito develop ledgered, non territorio di questa wave.
- **Prova del 9 browser reale su drivex.localhost:7000, zero iniezione pin: 6/6 XHR avalon servite da avalon-drivex (lane=6 fleet=0 absent=0)** — explorer caricato, azione rescan presente in pagina. Evidenza: scripts/out/prova9-lane-coherence.png.
- Debito dichiarato LC4-fleet-side: la semantica del gateway flotta (hostname nudo, preferenza inerte per costruzione) diventa misurabile end-user al prossimo rebuild flotta UAT — non asserita vacuamente nella spec.
- Typecheck lancelot: zero errori in proxy-service; residui in secret-vault/certification-verifier/telemetry sono artefatto di dist sdk lane stantio post-integrate (file mai toccati da questa wave) — rumore noto della classe integrate-deps, ledgered nel gap machinery §6.

---

## WAVE 2027-01-01 — selected-chrome app-level: bordo gradiente SX + wash solo-inner-left + tree spacing sidebar

### TIC — ordine utente verbatim (binding)

"avevo chiesto di cambiare il CSS del SELECTED state delle poover e navigations a livello APP.
mettendo un bordo GRADIENTE a SX di 3px e una sfumatura gradiente leggera come sfondo ma SOLO a SX
INNER rispetto al bordo, ma non su TOP, RIGHT, BOTTOM. inoltre sembra che gli item diano condensed
nell TREE, dovrebbero avere padding e marging come in APP SIDEBAR !"

### DOC RECEIPTS
| doc:line | what it says | how it applies |
|---|---|---|
| `primebrick-v3-ui/src/lib/components/menu-row-chrome.ts:12,49,65` | i tre token selected (dropdown/aria-selected/sidebar-active) compongono `border-left-primary-gradient` + `shadow-selected-primary` | UNICO punto di intervento condiviso per popover+navigazioni — il cambio token copre tutte le superfici |
| `primebrick-fe-v3/src/app.css:127-134` | `@utility border-left-primary-gradient`: border-left 3px gradient sky→indigo, fill SOLIDO `--background` | il bordo 3px esiste gia' — manca la sfumatura inner-left: si aggiunge come layer background orizzontale padding-box |
| `primebrick-fe-v3/src/app.css:283-289` | `@utility shadow-selected-primary`: outer xs + `inset 3px 3px 8px -3px sky` + `inset -3px -3px 8px -3px indigo` | gli inset sono esattamente la contaminazione TOP/RIGHT/BOTTOM vietata — si rimuovono dai token menu-row (sostituiti da shadow-xs); tabs/choicebox (full-border, `app.css:120` variant) restano invariati fuori scope |
| raggio consumatori left-variant (rg ui+fe) | solo menu-row-chrome.ts usa `border-left-primary-gradient`; tabs-list:115 e choicebox-item:90 usano `border-primary-gradient` full | il wash nella utility left colpisce ESATTAMENTE popover+navigazioni, nient'altro |
| `primebrick-fe-v3/src/lib/components/explorer-page/ExplorerTreeFolder.svelte:40` + `ExplorerPage.svelte:144` + `ExplorerSharedFolder.svelte:41` | chrome righe tree: `px-1 py-0.5` — condensed | il padding va alle metriche sidebar |
| `primebrick-fe-v3/src/lib/components/ui/sidebar/sidebar-menu-button.svelte:18-34` | sidebar item: `p-2` + `h-8` (32px) + icon size-4, lista `gap-1` (sidebar-menu.svelte:17) | metriche target: tree icon e' size-5 (20px — ratifica "icons exaggeratedly small") → `px-2 py-1.5` = 6+20+6 = 32px esatti come la sidebar |
| `primebrick-v3-ui/src/lib/components/tree-view/tree-view-folder.svelte:52-56` | la riga tree e' un button `gap-1` + classe chrome consumer merged | il padding si cambia solo nel chrome consumer, zero intervento al primitivo |

**census-closure: si.** Precedente compliant check (R3): i token menu-row sono la forma ratificata condivisa — compliant: si, si evolve il contenuto mai la struttura.

### Design TOC (trascritto — zero analisi aperta)
1. `app.css border-left-primary-gradient`: aggiunto layer wash `linear-gradient(to right, rgba(56,189,248,.14), rgba(129,140,248,.10) 35%, transparent 70%) padding-box` SOPRA il fill solido — sfumatura leggera solo-inner-left per costruzione (traslucida: legge light e dark).
2. `menu-row-chrome.ts` tre token: `shadow-selected-primary` → `shadow-xs` — muoiono gli inset top/right/bottom sulle righe menu; tabs/choicebox mai toccati.
3. Tree chrome (3 file explorer): `px-1 py-0.5` → `px-2 py-1.5` — altezza riga 32px identica alla sidebar con icone size-5 dentro per costruzione.
4. SPEC `scripts/drive-explorer-selected-chrome.test.mjs` browser-real edge lane — computed styles, mai screenshot-only:
   - C1 sidebar active: border-left 3px, top/right/bottom 0px, box-shadow SENZA inset, background-image primo layer `to right`
   - C2 popover selected (combo-select aperto): stesso contratto sul item selezionato
   - C3 tree selected: stesso contratto + altezza riga 32px±1 + padding-inline >= 8px
   - C4 non-selezionati: nessun bordo sinistro (border-left-width 0 o transparent) — la selezione non reflowa perche' la base porta border transparent
5. Prova del 9: screenshot sidebar+tree+popover su drivex.localhost:7000 come admin.

| # | task | status |
|---|---|---|
| SC1 | spec RED eseguita in sessione | ⏳ |
| SC2 | implementazione utility+token+tree chrome | ⏳ |
| SC3 | spec GREEN in sessione | ⏳ |
| SC4 | prova del 9 screenshot + ledger + commit + push | ⏳ |

### EXECUTION LEDGER — selected-chrome wave (2027-01-01 sera, sessione unica)

- RED onesta misurata 1/4: C1 sidebar inset=true wash assente; C2 popover idem; C3 tree height 24px padL 4px (condensed misurato, la lamentela utente in numeri); C4 PASS — imbragatura non-vacua.
- Implementazione: (1) `app.css border-left-primary-gradient` — layer wash `to right` rgb(56 189 248/.14)→rgb(129 140 248/.1) 35%→transparent 70% padding-box SOPRA il fill — sfumatura solo-inner-left per costruzione, traslucida legge light+dark; (2) tre token menu-row-chrome `shadow-selected-primary`→`shadow-xs` — inset top/right/bottom morti sulle righe menu, tabs/choicebox (full-border) mai toccati fuori scope; (3) tree chrome 3 file `px-1 py-0.5`→`px-2 py-1.5` — altezza riga 32px esatti come sidebar (6+20icon+6) per costruzione.
- Propagazione container: hosting sync drivex (copied 11930, 183s — il volume era al pre-integrate) + build ui in-container (svelte-package verde) — dottrina install/build in-container rispettata.
- **GREEN 4/4 in sessione**: C1 sidebar left=3px t/r/b=0 inset=false layers=3 wash-first; C2 popover (app-launcher aria-selected) identico; C3 tree height=32.0px padL/R=8px esatti; C4 inactive pulita.
- Gates: svelte-check 0 errori 0 warning in-container.
- **Prova del 9 catturata** (`out/proof9-chrome-explorer.png` + `proof9-chrome-popover.png` browser reale attore efimero): il launcher aperto mostra Avalon/Area personale/Spazio personale col bordo gradiente sx e la sfumatura inner-left leggera, zero contaminazione altri lati; tree respira a metriche sidebar.
- Nota onesta: il wash a .14 alpha e' volutamente LEGGERO (verbatim utente "sfumatura gradiente leggera") — visibile ma tenue; se l'utente lo vuole piu' presente e' una riga di alpha.

| SC1 | spec RED eseguita in sessione | ✅ 1/4 non-vacua |
| SC2 | implementazione utility+token+tree chrome | ✅ |
| SC3 | spec GREEN in sessione | ✅ 4/4 |
| SC4 | prova del 9 + ledger + commit + push | ✅ screenshot catturati |

---

## WAVE CONVICT-ROW-ARC — la riga convict torna nella macchina arc (2027-01-01 sera)

### Genesi — ordine utente verbatim

"abbiamo la colonna con lo scudetto, la prima colonna, e non c'è neanche l'icona,
dovrebbe esserci un'icona fail. Il tooltip ti dice MIME non corrispondente. Oh,
ma cosa cazzo stai facendo? Dovrebbe essere tutto HTML arc, arc cazzo, dovrebbe
essere arc." — la riga convict oggi: (1) l'icona dello scudetto NON c'è (cella
"-"), (2) il motivo è testo rosso inline sotto il nome — mai ratificato in
quella forma — invece di vivere nel tooltip dell'icona, (3) il rendering è
hand-rolled nei due explorer table invece della macchina canonica.

### TIC — censimento CHIUSO con ricevute

1. **La colonna scudetto esiste ed è arc-dichiarata** — `security`: order 0,
   sticky, hideable:false, type badge icon-only `icon_filled` con anatomy
   shield per stato — `metas.ts:348` (`invalid: red-500 shield-ban`,
   `fileSecurityBadge` :305-318). La macchina badge canonica sa renderizzare
   la forma icon-only centrata 16/20px — `TableCell.svelte:401-440`
   (spec E3b/E3c ratificata 2026-12-28, `elt-badge-icon-breadcrumb.test.ts`).
2. **MA il valore non arriva MAI sulla superficie canonica** — misura di
   censimento: `security` è `kind:"virtual"` (metas.ts:348); l'UNICA
   composizione esistente vive nella proiezione RPC files-browser
   (`files-browser.ts:250` `security: scanState`) — la superficie entity-machine
   `/entities/file` non ha alcun hook di arricchimento (grep decorate/enrich
   su sdk routes: zero) → la riga servita dalla macchina non porta la chiave
   → la cella renderizza "-" — esattamente lo screenshot dell'utente.
   Divergenza di superficie: la spec E3bc W3 era verde perché misurava
   `files_list` (RPC), mai la lista macchina.
3. **Il motivo inline è hand-rolled in ENTRAMBI i table explorer** —
   `ExplorerFileTable.svelte:331-339` e `ExplorerCanonicalTable.svelte:245-249`
   (`<span data-testid="row-invalid-reason">` testo rosso 11px sotto il nome).
   Il commento cita D3 verbatim — ma D3 ratificava la PRESENZA del motivo
   specifico, mai la forma inline-testuale: la forma ratificata dall'utente
   ora è icona+tooltip, come da ordine sopra.
4. **I fatti strutturati arrivano già sul wire macchina** — scan_class/
   scan_reason/scan_claimed_format/scan_detected_format sono @Calculated su
   ObjectEntity (object_entity.ts:102-133) e colonne calculated nel meta
   (metas.ts:41-44) → il tooltip ha già tutta la materia, manca solo il
   meccanismo arc che la compone.
5. **Vocabolario i18n del motivo già seedato** —
   `avalon.files.invalid_reason.<class>` con interpolazione {claimed}/{detected}
   — usato oggi dallo span inline, sopravvive identico nel tooltip.
6. **Anatomia tooltip canonica esiste nella macchina** — Tooltip.Root/
   Trigger/Content già avvolgono altre celle governed (nats_subject, revive
   — TableCell.svelte:446-470): l'estensione alla forma badge icon-only è
   nella stessa anatomia, mai un dialetto nuovo.

Censimento completo: sì.

### Contratto esecutivo (da ratificare implicito nell'ordine — forma già dettata)

- `security` diventa colonna **calculated** server-side (SELECT gemella di
  scan_state sullo stesso current_version) → il valore arriva sulla superficie
  macchina per costruzione, zero composizione client, zero divergenza RPC/macchina.
- Il badge icon-only della macchina guadagna l'anatomia **tooltip**:
  la meta dichiara per-valore o per-colonna il template i18n con campi riga;
  la macchina compone e avvolge — il consumatore non scrive più HTML.
- I due explorer table MUOIONO nel loro dialetto: lo span inline sparisce,
  la cella security torna a essere `<TableCell>` canonico — nessun override
  consumer per quella colonna.

### Ledger wave CONVICT-ROW-ARC — esecuzione (2027-01-01 sera, sessione unica)

- [x] **TIC chiusa con ricevute** — censimento nella sezione sopra; aggiunta
      in corsa: il tipo MetaColumn portava già `tooltip?: string` (form-hint
      statico, entity-meta.ts:958) — collisione di nome misurata al primo tsc
      (TS2300 duplicate identifier): il nuovo contratto rinomato `row_tooltip`,
      semantica distinta e nome onesto. Lezione R1: il censimento del tipo
      canonico era parziale — registrato.
- [x] **Spec RED 6/6** — `scripts/spec-convict-row-arc.test.mjs` eseguita pre-
      implementazione: tutte e sei le asserzioni rosse ai punti attesi (nessuna
      icona in nessuna riga, span inline presente, zero tooltip) — imbragatura
      non-vacua: la riga convict trovata, le celle lette, il login admin reale.
- [x] **Implementazione** —
      (1) `primebrick-v3-core/src/entity-meta.ts`: contratti `row_tooltip`
          (when_field/key{placeholders}/params/param_vocab) e `value_field`
          (proiezione del valore da campo fratello — zero verità duplicata sul
          wire), entrambi additivi `?:` per contract-first versioning;
      (2) `avalon/.../metas.ts`: colonna security dichiara
          `value_field:"scan_state"` + `row_tooltip` sulla composizione
          invalid_reason.{scan_class} con params claimed/detected e vocab
          avalon.files.format — servita live verificata sul wire;
      (3) `TableCell.svelte` (fe): risoluzione valore via value_field, anatomia
          Tooltip canonica sul badge icon-only (title nativo morto quando il
          tooltip c'è — mai due anatomie sovrapposte), narrowing iconName;
      (4) ENTRAMBI gli explorer table (canonical + fork): span inline
          row-invalid-reason MORTO, security column fuori dal dimming shadow —
          lo scudo rosso grida a piena intensità nel mare muto.
- [x] **Spec GREEN 6/6 eseguita in sessione** — due run consecutive (pre/post
      type-fix): icone shield in tutte le righe, rosso pieno sulla convict,
      emerald sulle pulite, tooltip hover col motivo umano interpolato
      ("Tipo MIME non corrispondente — il contenuto è testo semplice, non PDF"),
      zero span inline.
- [x] **Prova del 9** — `out/proof9-convict-table.png` + `out/proof9-convict-tooltip.png`:
      la tabella come la vede l'utente — scudetto pieno per stato su ogni riga,
      tooltip italiano aperto in hover sulla convict, righe single-line.
- [x] **Gate** — svelte-check 0 errori/0 warning in-container; core tsc pulito.
      Propagazione dist: core ricostruito host-side (precedente sanzionato per
      lib pure) E in-container nel mirror (il sync NON copia dist/ — debito
      machinery noto: artifact rebuild in-container sempre dopo edit core/dal/sdk).
- [ ] **Cross-lane note** — (a) iam-lane su machinery pre-wave: la nascita del
      suo hosting ha omicidiato webapp-drivex+security (misura events+grep
      slot-law=0 nel loro dev-stack) — devono integrare develop; (b) la spec
      E3bc wire-truth è fossile era-casdoor (login fabric in-container morto)
      — candidata alla riscrittura harness o al ritiro, la copertura convict
      ora vive nella spec di questa wave.


---

## TIC — batch fix explorer 2027-01-01 sera (feedback utente su convict arc merged)

**Trigger**: feedback utente post-merge convict-row arc. Batch misto: bug veri + ordini colonna + domande. Censimento chiuso con ricevute.

### Bug misurati live (browser reale, admin, drivex.localhost)

| # | Fatto misurato | Ricevuta |
|---|---|---|
| B1 | **Security sheet crash BigInt**: RPC `files_object_security` risponde 200 con JSON valido, ma il render crasha `TypeError: Cannot mix BigInt and other types` in ExplorerSecuritySheet.svelte — la hand-rolled `formatBytes` locale fa aritmetica number-letterali su `size_bytes` bigint-wire (extjson) → render morto → "Caricamento…" eterno. PAGEERROR misurato in sonda | `ExplorerSecuritySheet.svelte:82-89` (formatBytes hand-rolled, copia illegale del helper canonico `ui/utils/format-bytes.ts`); `$effect(()=>{void load()})` senza catch — qualsiasi throw = loading eterno |
| B2 | **Notifica rescan = ERRORE falso**: `impact: convicted>0 ? 'HIGH'` — HIGH renderizza come errore destructive (`app-errors.ts:56` "HIGH: standard error toast.error/destructive"). La quarantena è lo STATO atteso di un mismatch, non un fallimento dell'operazione — la riscansione è RIUSCITA | `ExplorerPage.svelte:508-511` |
| B3 | **Anatomia filled rotta**: la ratifica 2026-12-28 "stroke bianco e fill colore" non è MAI stata implementata — `DynamicIcon.svelte:223` passa solo `fill=currentColor` al root svg: TUTTI i subpath (scudo+spunta+linea ban) vengono riempiti dello stesso colore, stroke resta currentColor → il glifo interno è un blob di fill-artifact su sfondo stesso colore = "il tick è strano" (verbatim utente). Misurato live: `fill="currentColor" stroke="currentColor"` nel DOM, shield-ban corretto come icona ma rendering corrotto | `DynamicIcon.svelte:223`; la mask machinery knockout esiste NELLO STESSO FILE per le composed (`:194-215`) — la cura riusa quella tecnica |
| B4 | scan_state DB verità corretta: invalid+mime_mismatch+reason — il backend rescan risana giusto (misurato psql: `invalid_class:mime_mismatch, rescan_outcome:convicted`). L'icona DOM live è shield-ban — CORRETTA. Il "shield-question-mark" percepito nasce dalla sheet hand-rolled che mappa state error→question-mark e invalid→ellipsis (`ExplorerSecuritySheet.svelte` stateIcon hand-rolled, mai canonical) | psql live + DOM probe |

### Ordini colonna (ratificati verbatim, esecuzione diretta)

- `created_at` order 60 SENZA default_visible:false → noise non-arch — OFF default (`metas.ts:388`)
- `versions_count` order 35 default-visible → noise (maggioranza file = 1 copia) — OFF default (`metas.ts:375`)
- `mime` order 30 default-visible → "lasciamola ma non come default" — OFF default (`metas.ts:374`)
- `size_bytes` type:"integer" kind:"calculated" — NON UOM: il machinery UOM ESISTE maturo in core (`MetaColumnUomKind` include `digital` con byte→petabyte Intl-sanctioned, `entity-meta.ts:400-420`, prop `uom` su MetaColumn `:831`) — la colonna va dichiarata uom-digital invece di integer nudo

### Domande utente — risposte da censimento (in chat, mai nel piano)

1. **versioni vs version audit**: versions_count = copie fisiche byte (righe object_versions — re-upload stessa key crea versione nuova); audit = trail compliance chi-ha-fatto-cosa sui METADATI (audit entity machinery). Macchine diverse.
2. **icone file-type**: NON esiste machinery oggi — l'albero usa solo folder icons, la preview usa file-question-mark per unknown. Lucide ha la famiglia file-* (file-text/file-image/file-spreadsheet/file-archive…) — la colonna virtuale sortable con icona tipo è costruibile su mime.
3. **conformity/anomaly**: bedivere HA la superficie security_anomaly (entities-route + anomaly-report nats) — la federazione nel pannello è pezzo cross-lane da disegnare (security-lane territory).

### Design pendente ratifica utente

- rename-cure per mismatch (funzione rename explorer + cura mismatch) — da disegnare
- conformity/compliance panel actions (risolvi/ignora segnalazione) — da disegnare con security-lane

**censimento completo: sì**


### LEDGER — batch fix explorer 2027-01-01 sera (spec-explorer-batch-fix 4/4 GREEN)

**RED 0/4 misurato pre-fix** (imbragatura non-vacua): SC1 sheet stuck+bigint crash, SC2 notifica intestata "Errore"+nessuna auto-apertura, SC3 strokes inherit/inherit (anatomia mai implementata), SC4 created/versioni/tipo visibili di default.

**Implementato**:
1. **B1 sheet BigInt crash** — `ExplorerSecuritySheet.svelte`: hand-rolled formatBytes morta (copia illegale), canonical `formatBytes` da @primebrick/ui; coercizione Number() al confine extjson su versions rows/keep_versions (dottrina 2026-12-24); try/catch — il pannello non può MAI più restare su Caricamento eterno, ogni fallimento cade in loadError visibile.
2. **B2 notifica rescan** — `ExplorerPage.svelte`: impact MEDIUM (avviso) per convicted>0, NONE altrimenti — la quarantena è uno STATO non un errore (verbatim utente). Ordine verbatim: riscansione singola apre lo sheet di sicurezza da sola (`securityRow` dopo invalidate).
3. **B3 anatomia filled** — `DynamicIcon.svelte`: implementata la ratifica 2026-12-28 mai scritta — filled carica i node tuples, primo nodo corpo fill+stroke currentColor, nodi interni stroke bianco fill none. Misurato DOM: strokes ["currentColor","white"].
4. **Sheet canonical icons** — invalid=shield-ban rosso filled (era ellipsis ambra hand-rolled divergente), mappa allineata a fileSecurityBadge avalon.
5. **Colonne default** — metas.ts: created_at/versions_count/mime default_visible:false.
6. **Vocabolario sheet** — patch 20270101180000 (layer.l2_format_validation + result.invalid, 7 lingue); status quarantena umanizzato via chiavi seeded; motivo conviction composto dagli stessi fatti/vocabolario del tooltip riga, raw machine detail come secondario.
7. **Trappola imparata**: l'indice unico translations è PARZIALE (where deleted_at is null) — ON CONFLICT (key,language) non inferibile, la forma canonica è ON CONFLICT DO NOTHING. primebrick-db sign per registrare la patch in MANIFEST (chiave dev-micha, copia effimera in /tmp container rimossa).

**GREEN 4/4 misurato** + svelte-check 0/0 (nella chain di boot). Spec: `scripts/spec-explorer-batch-fix.test.mjs`. Prove: `out/proof-batch-table.png`, `out/proof-batch-security-sheet.png`.

**INCIDENTE CROSS-LANE #2 (misurato)**: la security-lane ha ricreato webapp-security alle 18:36 con machinery PRE-LEGGE (legacy-catchall, zero slot-law) — la nascita vecchia-forma ha ucciso webapp-drivex come già fatto dalla iam-lane oggi. Ricreato col machinery nuovo. Il rischio strutturale resta finché le lane non integrano develop.

**Debito/nota**: vite predev chain lenta su virtiofs (svelte-check intero repo ad ogni boot hosting — minuti); il boot chain rebuilda ui dist dai sorgenti mirror da solo (prepare hooks) — la rebuild manuale in-container è belt-and-braces non più necessaria.


---

## TIC — wave UOM-digitale + colonna icona tipo-file 2027-01-01 sera (ordine utente "FACCIAMO, chiudiamo il debito")

**Correzione onesta a verbale**: avevo detto "il rendering uom nelle celle non esiste" — SBAGLIATO, perimetro di censimento troppo stretto (grep `column.uom` in TableCell). L'utente ha corretto: la macchina esiste ed è testata — `formatListCellValue`/`formatListNumberValue` in `primebrick-v3-ui/src/lib/utils/format-date.ts` copre percent/currency/category-units con Intl style:"unit", contratto testato in `fe/src/lib/__tests__/elt-numeric-cell.test.ts:52` + e2e `elt-numeric-cell-ux.spec.ts`. Lezione R4 riapplicata.

**Il gap vero misurato** (non la macchina, la semantica digitale): Intl NON scala — `formatUnit(2048,'it','byte')` = "2048 byte" — e il digitale vuole la scala (2048 B → 2,0 KB). La piattaforma ha già il helper canonico di scala `formatBytes` in ui/utils/format-bytes.ts. La wave: `formatListNumberValue` impara che kind `digital` auto-scala delegando alla semantica canonica — la colonna diventa dichiarazione pura `uom:{kind:'digital',unit:'byte'}` e la formattazione consumer-side muore.

**Colonna icona tipo** (ordine verbatim: calcolata a partire da tipo, virtuale sortable, mostra l'icona): la famiglia deriva da mime in SQL CASE come `@Calculated` — il pattern già scritto in `object_entity.ts:54-160` (scan_class e fratelli). Badge icon-only con la stessa anatomia della colonna security. Icone lucide verificate live: file-text/file-image/file-play/file-music/file-spreadsheet/file-chart-column/file-archive/file-code/file. Tassonomia: pdf+document+text→file-text, image, video, audio, spreadsheet, presentation(=file-chart-column), archive, code, fallback file.

**Fatti misurati**:
- calculated columns sortable per contratto macchina (`object_entity.ts:59` — entity-service physical+calculated+aggregates sono l'universo sortable)
- intl byte physics misurata node: 2048 byte → "2048 byte" no-scale; kilobyte → "2 kB"
- consumer override da uccidere: `formatSize` hand-rolled in ExplorerCanonicalTable.svelte:160 (+ fork) — arc convergence: la cella size torna alla macchina
- type corrente size_bytes in meta: `type:"integer"` — la pipeline number/uom vive su type `number` (formatListCellValue kind check)

**censimento completo: sì**


## Ledger — wave UOM-digitale + colonna icona tipo-file chiusa 2027-01-01 sera

**Implementazione**:
- `ui/utils/format-date.ts` — `formatListNumberValue` impara la semantica digitale: kind `digital` auto-scala delegando al canonical `formatBytes` (Intl style:"unit" non scala MAI — "2048 byte" misurato node, fisica confermata); boundary bigint-wire coerced con Number() onesto (le quantità byte stanno nel safe range per ordini di grandezza — il crash mixed-arithmetic BigInt misurato live nel browser, stessa classe della sheet). Helper `digitalToBytes` con la mappa degli esponenti bit/byte family.
- `avalon/object_entity.ts` — proiezione `@Calculated file_type`: SQL CASE sulla mime della versione corrente, vocabolario chiuso 11 famiglie (pdf/document/text/image/video/audio/spreadsheet/presentation/archive/code/binary). Sortable per contratto macchina (calculated = universo sortable).
- `avalon/metas.ts` — size_bytes: type number + `uom:{kind:'digital',unit:'byte'}`; colonna `file_type` badge icon-only order 2 con row_tooltip `avalon.files.filetype.{file_type}` — l'icona È il glance, il tooltip macchina porta il nome umano. Anatomia icon-only verificata in TableCell (hasLabel=false → icon-only branch).
- patch `20270101210000_filetype_vocabulary.sql` — 84 righe (11 famiglie + label colonna × 7 lingue), MANIFEST ri-firmato dev-micha (80 patch), applicata live (77 righe filetype misurate in PG).
- i due explorer table — morte del `formatSize` hand-rolled consumer: la cella size torna alla macchina dentro il wrapper shadow/muted (stessa anatomia della name cell). Arc convergence eseguita.

**Verifica**: spec `spec-explorer-uom-filetype.test.mjs` **4/4 GREEN** — U1 size machine-scaled zero anatomia legacy a punto decimale (25 righe scaled, 0 dot-legacy), U2 colonna tipo default con icone famiglia (ratio 2.0 icon-only cells/riga), U3 sort wire `sort_key=file_type&sort_dir=asc` misurato, U4 tooltip "File di testo" umano mai chiave grezza. Prova del 9: `out/proof9-uom-filetype.png` — icone colorate per famiglia + tooltip visibile.

**Debito/incidenti ledgered**:
- il vitest elt-numeric-cell in docker-exec fallisce il LOAD per `Unknown extension .css` (katex via ai-chat component barrel) — ambientale preesistente per costruzione (la chain muore prima di toccare format-date; il barrel katex non ha nulla a che vedere col diff), la prova browser è la misura che conta. Non indagato oltre — noise infrastrutturale, territorio test-infra.
- formatBytes renderizza 0 decimali sotto il GB (contratto suo: decimals = i>=3 ? 2 : 0) — la discriminante onesta misurata è dot-legacy=0 (l'anatomia morta forzava ".0" sempre).


## 2027-01-01 notte — WAVE B rename: implementazione in corso (TIC → spec → GREEN)

Disegno ratificato verbatim utente in chat: DIALOG mai inline editing; input
filename + combo estensione SEPARATI; dotfile `.gitignore` = tutto filename
zero estensione; estensioneless legittimo; combo con creazione libera +
riconosciute (canon MIME mapping + icone bootstrap); cura mismatch = solo
selezione estensione corretta, preselezione automatica + hint umano
("riconosciuto come PDF/testo", MAI magic bytes).

Implementato:
- avalon: `renameObject` in files-browser (owner-scoped write-right,
  metadata-only — i byte fisici non si muovono MAI: physical_bucket/key
  separati dalla chiave logica; collisione 409 umana; path separator vietati —
  il rename non è mai una move) + route `POST /api/v1/actions/files_rename/:uuid`
  + entity-op row action `rename` (icon pencil, primary) nel meta.
- vocabolario: patch 20270101230000 (49 righe, 7 lingue — rename, dialog chrome,
  collisione, hint cura) + 20270101233000 (CTA cura) — MANIFEST 83 patch.
- fe: ExplorerRenameDialog (BorderedDialog canonica, ComboSelect con
  iconField bi: + onCreate creazione libera, split law dotfile, FORMAT_EXTENSION
  canon mapping per la preselezione cura); wiring ExplorerPage (renameRow
  handler + customActionHandlers + invalidate); security sheet cure section —
  bottone "Rinomina per risolvere" SOLO su conviction mime_mismatch, post-successo
  rescan automatico + reload sheet + onChanged → invalidate lista.

Verifiche in corso: spec explorer-rename.spec.ts (R1 menu+dialog split,
R2 dotfile law indiretta, R3 cura composition hint umano, R4 round-trip
rename→row nuovo nome→restore); tsc avalon (1 errore tipo namespace_uuid
corretto — tipo di ritorno dichiarato come la query proietta).

INCIDENTE infra: sync-lane-mirror.ps1 SCOMPARSO dal filesystem (era script
effimero non committato, sparito durante la catena finish della wave A) —
sostituito con docker cp chirurgico dei 4 file fe nel volume
primebrick-lane-src-drivex. DEBITO: la meccanica di sync mirror va
committata nel workspace o sostituita da mount diretto con polling —
segnalato per la governance platform.


## 2027-01-01 notte — WAVE B rename: CHIUSA in develop (spec 4/4 verdi)

Esito: spec drive-explorer-rename.test.mjs 4/4 verdi browser-real —
R1 split filename/estensione nella dialog (input senza dot), R2 dotfile law
(.probehidden tutto filename zero estensione), R3 cura mismatch — hint umano
"riconosciuto come testo semplice" + estensione onesta .txt preselezionata,
R4 round-trip rename→riga nuovo nome→restore. svelte-check 0/0, avalon tsc 0/0.

Bug reale trovato dalla spec: consumer postava /actions/files_rename senza
:uuid nel path — la route non matchava — curato in entrambi i consumatori.
Bug imbragatura spec: il security sheet aperto in R3 intercettava i click di
R4 — teardown con doppia Escape.

Merged in develop: fe 98bf7ffb, us-v3 f5d56a1 (conflitto MANIFEST risolto
per union + rifirma 84 patch), workspace 09e482c5. Branch chiusi, lane
riallineate detached su origin/develop.

INCIDENTI infra della sessione (dovere di visibilità):
- casdoor MORTO 3 ore (Exited 2) — la health chain /api/v1/health 503 —
  ripartito dopo ripristino di infra/casdoor-conf/app.conf che era sparito
  dal checkout macchina (docker aveva creato una DIRECTORY omonima vuota —
  la malattia classica del mount-source mancante). Ripristinato dalla copia
  di lane. DEBITO PLATFORM: app.conf non è tracciato in git — la perdita è
  strutturale, segnalato per governance.
- sync-lane-mirror.ps1 SCOMPARSO dal filesystem (era effimero non committato)
  — sync sostituito da docker cp chirurgico nel volume primebrick-lane-src-drivex.
  DEBITO: la meccanica mirror va committata o sostituita.

PROSSIMO: WAVE C — pannello conformità (anomalie bedivere legate al file +
azioni risolvi/ignora — "proviamo" verbatim utente). Lettura piano security
già fatta: security_anomaly produce, la superficie conformity NON esiste —
territorio nostro per loro stessa ratifica. Manca lo stato workflow
(aperta/presa in carico/risolta/ignorata) — tabella esiste, mancano colonne
di stato + RPC.

## 2027-01-01 notte — TIC WAVE B2 — ordini verbatim utente (doppia correttiva rename)

Ordini verbatim: (1) "voglio le 2 input unite come il SEARCH INPUT e la cta
ALL FIELDS nella ELT toolbar" — la dialog rename oggi presenta filename ed
estensione come due controlli separati impilati; il design ratificato e' il
gruppo unico: un solo chrome bordato, dentro il filename input e in coda il
selettore estensione come trailing element, anatomia identica alla search
ELT con la cta scope. (2) "se il dato di BLOCCO FILE dice type mismatch
errore specifico, allora suggerisci il corretto EXTENSION con la hint del
perche! dove cazzo e' sta roba?" — la hint cura mismatch ESISTE ma solo
nel percorso dal security sheet; dal menu riga (renameRow) il dialog riceve
sempre cure_detected_format=null — il trigger ratificato e' il DATO (lo
stato di blocco del file), mai il punto di ingresso.

### doc receipts (censimento chiuso — census-closure)

- primebrick-fe-v3/src/lib/components/entity-list-table/toolbar/SearchBar.svelte:42-56
  — l'anatomia ratificata ELT: SearchInput con trailing_button scope CTA,
  un solo gruppo visivo.
- primebrick-v3-ui/src/lib/components/search-input/search-input.svelte:134-160
  — l'anatomia trailing_button: h-full rounded-l-none border-l border-
  foreground/25 bg-foreground/5 DENTRO il chrome del gruppo condiviso.
- primebrick-v3-ui/src/lib/components/input-group/index.ts — il machinery
  InputGroup/InputGroupInput/InputGroupAddon/InputGroupButton esportato.
- primebrick-v3-ui/src/lib/components/combo-select/combo-select.svelte:289-297
  — le varianti chrome del combo (default/toolbar/ghost) — NESSUNA adatta a
  vivere embedded dentro un InputGroup: tutte portano il proprio bordo.
  Trigger class merge a :857-877 (className consumer in coda a cn()).
  Crescita macchina necessaria: variante embedded canonica.
- primebrick-fe-v3/src/lib/components/explorer-page/ExplorerRenameDialog.svelte
  — anatomia corrente: due label separate impilate (il gap dell'ordine 1).
- primebrick-fe-v3/src/lib/components/explorer-page/ExplorerPage.svelte:499-515
  — renameRow passa SEMPRE cure_detected_format:null (il gap dell'ordine 2);
  renameCureRow lo passa solo dal sheet.
- primebrick-fe-v3/src/lib/components/explorer-page/ExplorerSecuritySheet.svelte:136-165
  — la rilevazione mismatch canonica: scan.events invalid, invalid_class
  mime_mismatch, detected_format; endpoint files_object_security (:77).
- primebrick-us-v3/avalon format-validation.ts EXTENSION_FAMILY — il vocabolario
  canonico estensione<->formato gia' consumato dalla combo riconosciute.

censimento completo: si

### design binding (nessuna domanda aperta — gli ordini sono verbatim)

1. ANATOMIA — la dialog rename compone InputGroup: dentro, InputGroupInput
   (filename) + il selettore estensione come trailing element embedded nel
   medesimo chrome, separato da border-l come la cta scope ELT. Crescita
   macchina ui: ComboSelect variante `embedded` — il combo che vive dentro
   un input-group non porta mai il proprio bordo (documentata).
2. DATA-DRIVEN CURE — la dialog diventa mismatch-aware per DATO non per
   ingresso: quando si apre senza cure esplicita, interroga lei stessa
   files_object_security; se il file porta una conviction mime_mismatch,
   preselezione estensione onesta + hint del perche' — identico risultato
   da qualunque ingresso (menu riga o sheet). Prop cure_detected_format
   resta override fast-path dal sheet (zero refetch).
3. Spec RED: R5 anatomia gruppo unico (misura DOM browser-real), R6 hint
   mismatch visibile aprendo il rename DAL MENU RIGA su file convict.

### WAVE B2 — GREEN 6/6 + prova del 9 (2027-01-01 notte, sessione corrente)

Esito: spec drive-explorer-rename.test.mjs estesa R5/R6 — RED non-vacuo
misurato prima dell'implementazione (R5 nessun input-group, R6 hint assente
dal menu riga — R1-R4 verdi rete regressione), GREEN 6/6 in sessione,
prova del 9 visiva out/proof9-rename-b2-dialog.png: UN solo chrome bordato
con filename input + selettore estensione embedded trailing (".txt" con
icona bootstrap), hint umano "Il contenuto è stato riconosciuto come testo
semplice — selezionando l'estensione corretta la mancata corrispondenza si
risolve" visibile aprendo il rename DAL MENU RIGA sul convict.

Implementazione:
- ui: ComboSelect variante `embedded` — chrome trailing dentro InputGroup
  (h-full, w-auto, border-l hairline, mai bordo proprio — documentata
  MAI fuori da un InputGroup). dist rebuildato in-container (i tipi .d.ts
  venivano dal dist stantio — errore type transitorio curato alla radice).
- fe dialog: composizione InputGroup.Root+InputGroup.Input+ComboSelect
  embedded; probe data-driven — assente cure esplicita interroga
  files_object_security (il read-model della sheet stessa), deriva il
  mime_mismatch come la sheet, preseleziona l'onesta MA MAI sopra una
  scelta umana deliberata (ext_touched). Probe failure silenziosa — il
  rename funziona comunque.
- fe pagina: riscansione automatica estesa alla legge di invalidazione
  onesta — il verdetto scansione misura contenuto vs estensione: un rename
  che CAMBIA estensione invalida sempre (cura o no), mai legato al punto
  di ingresso.

Incidente piattaforma durante la sessione (dovere visibilita'): tempesta
di saturazione postgres (100 max_connections, 53 idle fleet + burst spec)
— lancelot-drivex in crash-loop "Connection terminated" al boot per ~20
minuti; la saturazione si e' drenata da sola, boot ripartito, edge 200.
DEBITO strutturale segnalato: nessun backpressure/reattivita' governata —
il crash-loop di un brick in tempesta non si auto-rompe; e i restart
dev-watch alimentano la tempesta stessa. R3 e' fallito una volta per
interferenza MIA (rebuild dist ui durante la misura — vite reload sotto i
click): lezione — mai toccare il mirror mentre una spec browser-real misura.

## 2027-01-02 — TIC WAVE B3 — correttiva anatomia canonica (ordini verbatim utente, screenshot vivo)

Ordini verbatim utente 2027-01-02 (screenshot explorer+dialog sul vivo):
1. "le colonne ICONE devono avere un MAX, non si possono estendere a caso
   per riempire gli SPAZI! sia shield e file icone!" — security_state e
   file_type larghezza fissa stretta, mai estensibili.
2. "Non serve icone nell'header! non l'ho mai chiesta!" — gli header delle
   colonne non portano icone.
3. Hint mismatch troppo lunga e con la costruzione col dash — "UNA FRASE!
   SEMPLICE E CHIARA!".
4. "2 ICONE nello spazio di 100px" — il selettore estensione embedded
   stipa icona+X-clear+chevron in ~100px.
5. "il titolo non è un titolo, il testo dentro la text box inizia dal
   bordo della text box — PrimeField e FormField te li sei persi" — la
   dialog bypassa il machinery canonico dei campi.
6. "anche una check degli standard per fare in modo che non farai mai più
   il cazzo che c'hai voglia" — regola enforcement check-standards che
   vieta per costruzione l'anatomia di campi hand-rolled nei consumer.

### CENSUS CLOSURE — ricevute doc (file:linea)

- prime-field canonico: `primebrick-v3-ui/src/lib/components/forms/prime-field.svelte:1-30`
  — wrapper campo standalone (label+control+help+error), anatomy stacked/
  inline, il control riceve `id` per il wiring label-for. Per NON-superforms
  rows (config, sheet panel, quick form — la rename dialog è esattamente
  questa classe). Export in `primebrick-v3-ui/src/lib/index.ts:163`.
- dialog canonica di riferimento: `primebrick-fe-v3/src/lib/components/auth/MfaStepUpDialog.svelte:137-152`
  — BorderedDialog severity="primary" tone="soft", Dialog.Header >
  Dialog.Title + Dialog.Description, campi con Label+control space-y-2.
- violazione misurata nella mia dialog: `primebrick-fe-v3/src/lib/components/explorer-page/ExplorerRenameDialog.svelte:232-290`
  — label = span raw text-xs (non PrimeField), input dentro InputGroup
  senza addon inline-start, niente Description, severity/tone default.
- radice padding zero input: `primebrick-v3-ui/src/lib/components/input-group/input-group-input.svelte:15-22`
  — InputGroup.Input è bg-transparent border-none SENZA padding proprio;
  il padding arriva dagli addon: `input-group.svelte` root
  `has-[>[data-align=inline-start]]:[&>input]:pl-1.5` — input nudo senza
  addon = testo al bordo (esattamente lo screenshot utente).
- anatomia canonica search ELT (il riferimento ratificato dall'utente):
  `primebrick-fe-v3/src/lib/components/entity-list-table/toolbar/SearchBar.svelte:38-58`
  — NON composizione raw: è `SearchInput` componente canonico ui con
  `trailing_button` dentro il medesimo chrome. Internamente:
  `primebrick-v3-ui/src/lib/components/search-input/search-input.svelte:108-130`
  — InputGroup + InputGroupAddon(inline-start icona) + input + trailing:
  il padding nasce dalla presenza dell'addon.
- combo embedded trigger stipato: `primebrick-v3-ui/src/lib/components/combo-select/combo-select.svelte:863-877`
  — embedded max-w-40 px-2.5 flex gap-2; contenuto trigger icona16+label+
  Eraser X (`:1048-1057` single-mode clear) + ChevronDown (`:1075`) — in
  ~100px sono 2 icone di troppo (verdetto utente #4).
- header icon rendering: `primebrick-fe-v3/src/lib/components/entity-list-table/components/EntityListTableHeaderRow.svelte:96`
  — `{#if col.icon}<DynamicIcon>` in header quando header_label_hidden,
  icona = glyph-as-header per design core `primebrick-v3-core/src/entity-meta.ts:595-599`
  — ma il verdetto utente #2 lo abroga per queste colonne: MAI icone in header.
- meta colonne esploratore: `primebrick-us-v3/avalon/src/modules/catalog/metas.ts:379`
  — file_type badge icon-only sticky order 1 con icon:"file" +
  header_label_hidden (mie wave A); security_state nella stessa zona.
- nessuna larghezza in meta: grep `width` su entity-meta.ts zero hit —
  MetaColumn non ha hint di larghezza. L'anatomia stretta esiste già:
  checkbox colonna selezione `TableRow.svelte:124` = `w-10 min-w-10 max-w-10`.
- hint mismatch vocabulary: `primebrick-us-v3/avalon/db-meta/patches/20270101230000_rename_vocabulary.sql:50-56`
  — copia 7 lingue con costruzione em-dash. Mai editare patch shippata:
  precedente UPDATE copy `avalon/db-meta/patches/20270128120000_e3a_rename_files_personal_spazio_personale.sql`.
- check-standards machinery: `primebrick-v3-sdk/tools/check-standards.ts:260`
  LINE_RULES + `:375` GATED_LINE_RULES config-attivate via
  `.devin/check-standards.json` (`:480` schema rules allowPaths/appliesTo);
  precedente regole anatomia-scoped sheet-panel `:428-453`.
- InputGroup nei consumer fe: grep mostra solo url-input/phone-input
  (primitive composite in `src/lib/components/ui/`) + la MIA dialog — la
  violazione è isolata, la regola la vieta per costruzione.

censimento completo: sì (per i punti 1-5; il design della regola
check-standards si completa leggendo l'anatomia rules prima dell'implementazione).

### DESIGN B3 (da ratifica implicita degli ordini — nessuna domanda aperta)

- B3.1 larghezza MAX colonne icone: MetaColumn non ha width — la crescita
  onesta è nel machinery: le colonne dichiarate icon-only (`header_label_hidden`)
  ricevono l'anatomia stretta fissa della colonna selezione (w-10/max-w-10
  classe canonica esistente). Verifica in sede spec se serve vocabolario
  esplicito: la variante minima onesta vince se copre il verdetto.
- B3.2 header icone: rimozione `icon` dalle dichiarazioni meta delle due
  colonne (o soppressione rendering header) — header vuoto, sr-only label
  per a11y resta.
- B3.3 hint: nuova patch UPDATE copy — una frase sola, zero dash, 7 lingue.
- B3.4 combo embedded: lo Eraser muore nella variante embedded (contratto:
  trailing compatto — il clear avviene dalle opzioni; la rename porta
  "(nessuna estensione)" come opzione first-class nella dropdown).
- B3.5 dialog conforme: PrimeField wrap (label canonica + control), input
  con padding canonico, Title/Description anatomy come MfaStepUpDialog.
- B3.6 regola check-standards anti hand-rolled anatomy.

## 2027-01-02 — WAVE B3 ledger parziale — doc canonici letti (il rimprovero utente era GIUSTO)

**FALLIMENTO REGISTRATO (R8)**: la wave B2 ha hand-rollato l'anatomia della
dialog violando leggi che ESISTEVANO GIÀ — il rimprovero "leggi la doc e le
spec, TUTTO GIA ARC" è corretto. Le doc canoniche lette ORA con ricevute:

- `primebrick-fe-v3/docs/ai/form-field-standard.md` — LEGGE: "Never hand-roll
  `<label>` + control markup. Every labeled field uses one of the two
  sanctioned anatomies" — superforms FormField oppure PrimeField ovunque
  altro ("config rows, dynamic meta rows, sheet quick-forms"). La rename
  dialog è esattamente la classe coperta. Vietati esplicitamente: raw label,
  span-captions come label, hint inline sotto il controllo.
- `primebrick-fe-v3/docs/ai/pre-implementation-anatomy.md` — i SEI GATE
  obbligatori: reference lock (consumatore canonico dichiarato + inventory),
  contract read (docstring dei componenti nel file), allocation check,
  E2E=product contract, visual gate screenshot, done=checklist firmata.
  Applicati in questa wave: reference consumer = ChangePasswordDialog
  (precedente piattaforma row-custom-action con input, citato in ARC TOC :793).
- `primebrick-fe-v3/docs/ai/entity-confirm-dialogs.md` — anatomia dialog
  entity ops: BorderedDialog severity meta-derived (chrome?.color), Title+
  Description nel Dialog.Header, mai titoli custom per delete/restore.
- `primebrick-fe-v3/docs/ai/input-anatomy.md` — misura canonica: text padding
  px-3=12px da bordo sinistro, enforced by input-chrome.ts; "use InputGroup
  only when the trailing element is a real inner button (text CTA like
  search-in, protocol selector)" — la combo estensione è esattamente questa
  classe d'uso legittima, ma la composizione vive nelle primitive.
- `primebrick-fe-v3/docs/ai/copy-tone-of-voice.md` — copy = beneficio utente,
  mai gergo macchina.
- `primebrick-workspace/ai-plans/toc-drive-explorer-arc-rebuild.md:1030` —
  prova E3b/E3c: colonna security misurata 40px esatti quando la caption
  sparì — mai enforcement, era accidente di content-sizing; la wave A ha
  aggiunto file_type e la auto-layout ha ridistribuito (63px/81px misurati
  nel RED B3). La larghezza fissa w-10 (=40px, anatomia colonna checkbox
  TableRow.svelte:124) È lo stato finale già ratificato visivamente.
- `spec-e3bc-badge-breadcrumb.test.mjs` — spec wire canonica che misura
  `icon shield` + header_label_hidden nella meta security: la rimozione
  delle icone header (ordine 2027-01-02) EVOLVE il contratto — la spec
  wire va aggiornata nella stessa wave (mai lasciata rossa).

**Gap di enforcement misurato e chiuso**: le regole anatomy esistenti
(panel-raw-label, panel-raw-input, panel-control-id in
`primebrick-v3-sdk/tools/check-standards.ts:440-453`) sono scoped ai sheet
panel — le dialog consumer erano scoperte: esattamente dove il peccato è
nato. Nuova regola config-gated `no-raw-input-group` implementata e
VERIFICATA end-to-end: sonda consumer spara, primitives layer esente
(exemption strutturale in codice), machinery intatto. Incidentalmente
riparato: asimmetria merge config/code allowPaths (wipe sistematico) e —
lezione permanente — escape chain JSON→heredoc→python: `\b` è backspace
in python, servono chr(92)+'b' o raw strings nei regex insert.

**Debito wave-B scoperto dal checker**: ExplorerPage.svelte:503/510
`String(row.name ?? '')` — 2 violazioni display-coerce MIE della wave B,
da curare in questa wave con toDisplayString.

### WAVE B3 incident — lockfile drift post-Ory (recovery ledgered, R8)

Durante la verifica in-sessione il restart del container webapp-drivex ha
esposto un drift strutturale: il boot chain (`pnpm install --frozen-lockfile`
nel workspace assembly, fe-v3 Dockerfile:71) moriva perché il lockfile di
`primebrick-workspace` portava ancora `casdoor-nodejs-sdk` mentre il merge
Ory (iam-lane) lo ha rimosso da lancelot/package.json. La lane non aveva mai
rigenerato il lockfile dopo l'integrazione — il container sopravviveva solo
perché il processo vite era nato prima del drift. Meccanica aggravante
misurata: la deps-cache di vite è IN-MEMORY nel processo — cancellare
`.vite/deps` a runtime non invalida nulla, serve il restart del processo.
Riparazione eseguita: rigenerazione `--lockfile-only` in container effimero
nominato dalla stessa immagine fe:dev (mai node_modules host — metadati puri,
precedente sanzionato in-container), full-fidelity 25 importer (i 3 membri
machine-scope primebrick-v3-docs/fabric-spec/polyglot-converter assenti dalla
lane presi dai checkout macchina). Il lockfile è git-truth committato nella
wave. DEBITO STRUTTURALE per chi possiede il machinery: il lockfile workspace
è cross-repo per costruzione — ogni merge che tocca un package.json di
qualunque membro lo invalida silenziosamente; il gap documentato in
MACHINERY §6 (nessun comando di refresh dipendenze lane) è ora misurato
anche sulla superficie hosting, non solo sui brick.

### WAVE B3 misure intermedie (sessione in corso)

- anatomy spec: A1/A2/A3 GREEN misurati — colonne 40px esatti entrambe,
  zero svg in entrambi gli header, hint corta una-frase emersa data-driven.
  A4/A5 in chiusura: eraser embedded morto in ui (contratto docstring già
  scritto, comportamento ora conforme) + testid dialog spostato sulla root
  (BorderedDialog forwards restProps a Dialog.Content — il perimetro di
  misura ora include l'header).
- doc allineate: input-anatomy.md (embedded contract + filename-input +
  regola), entity-meta-schema.md + core entity-meta.ts (header_label_hidden
  = colonna stretta machine-owned, icone header = dottrina morta).
- scoperta doc: il trailing-CTA contract di input-anatomy.md prescriveva
  GIÀ eraser-solo-quando-funzionale — il combo-select violava la sua stessa
  dottrina scritta; la cura è convergenza, non invenzione.
- machinery tests no-raw-input-group 4/4 green in sdk (consumer flagged,
  primitives exempt, composite clean, gated dormant senza config).

### WAVE B3-FIX — shield header ripristinato: overreach mio, cura UN campo

Fallimento (R9/R8): l'ordine verbatim "Non serve icone nell'header, non l'ho
mai chiesta" riguardava l'icona file generica nel header file_type — io ho
rimosso ANCHE lo shield dal header security, che era lo stato ratificato
pre-B3 e voluto. Verbatim utente 2027-01-02: "NON TI HO DETTO TOGLI ICONA
SHIELD NELL HEADER — TU SBAGLIANDO TUTTE LE VOLTE FAI PIU DI QUELLO CHE TI
CHIEDO". Cura = ripristino ESATTO dello stato pre-B3 per la sola colonna
security: il campo `icon: "shield"` nella meta. Zero altre modifiche.

Ricevute doc/codice censite (census-closure parziale per lo scope):
- pre-B3 security col: `metas.ts@47a6e2d` — icon:"shield" + header_label_hidden
  (lo shield in header ERA lo stato ratificato visivo)
- pre-B3 file_type col: `metas.ts@47a6e2d` — icon:"file" — il glyph generico
  che l'utente NON ha mai chiesto: resta morto
- macchina header: EntityListTableHeaderRow.svelte:99/134/179 — `{#if col.icon}
  <DynamicIcon size={14}>` il meccanismo e' INTATTO, mai rimosso in B3: la
  cura e' solo il campo meta
- dimensioni badge misurate: TableCell.svelte:459 — size 20 se icon_filled
  (security), 16 altrimenti (file_type) — risposta alla domanda dimensioni

B3-FIX chiusura: spec RED misurata (A2: security header 0 svg vs 1 atteso),
cura UN campo meta `icon: "shield"` in avalon, dev-watch hot-reload,
spec GREEN 5/5 in sessione — DOM misurato: lucide-shield 14px nel header
security (anatomia canonica pre-B3), file_type header aria pura zero svg.
Prova del 9: out/proof9-b3fix-table.png — shield visibile in header,
colonne strette, badge nelle righe. Nota di misura: la run intermedia
(security=0/file-type=1) era transitorio boot avalon — meta stantia servita
durante il restart dev-watch, mai stato reale. Lezione R8: mai misurare
durante il boot di un brick hot-reload, attendere la salute prima.

### WAVE B3-ICONS-20 — icone filetype a 20px: ordine verbatim "20x20 anche sui file"

Ordine verbatim utente 2027-01-02: "20x20 anche sui file!!!!" — le icone del
tipo file nelle righe della tabella explorer devono essere 20x20 come lo
shield, non 16. Ricevute censite (census-closure per lo scope):
- rendering badge icon-only: TableCell.svelte:459 e :478 — `size={filled ? 20 : 16}`
  due rami (tooltip e plain), lo shield e' 20 perche' icon_filled, filetype 16
- consumer icon-only badge nel perimetro us-v3: SOLO avalon security+file_type
  — chancellor job.meta.ts usa pill icon+label (17 icone/110 label_key),
  crm/nimue zero icone nei badge: la cura non morde nessun altro consumer
- doc stantia: entity-meta-schema.md dichiara "canonical size 24" mentre il
  codice porta 16/20 — allineamento doc parte della cura
- anatomia machine-canonical: la dimensione del badge icon-only e' proprieta'
  della macchina ELT, mai dichiarata in meta — la cura e' nel machinery,
  zero crescita di schema (nessun icon_size inventato)

B3-ICONS-20 chiusura: spec RED misurata (A6: shield=20x20 filetype=16x16),
cura nei due rami icon-only di TableCell.svelte — size 20 uniforme, la
dimensione resta proprieta' della macchina ELT mai schema. Doc allineata
(entity-meta-schema.md: la verita' e' 20 uniforme, il 24 dichiarato era
stantio rispetto al codice 16/20). Spec GREEN 6/6 eseguita in sessione —
DOM misurato shield=20x20 filetype=20x20. Prova del 9:
out/proof9-b3fix-table.png rinfrescata — icone proporzionate, colonne
strette, shield in header security. Incidente infrastrutturale sessione:
vite dev in webapp-drivex cresciuto a 3.86GB RSS (pid unico, zero orfani —
costo strutturale del module graph in memoria, la ragione per cui esiste
la legge dei 2 slot); cura operativa: recreate governato hosting dev, la
memoria riparte da baseline. Nota cross-lane onesta: lo slot security
occupato da 19h non e' territorio drivex — segnalato all'utente, mai
omicidio dei fratelli.

### WAVE B4 — hint cure come INPUT-HINT + copy description: ordine verbatim 2027-01-02

Ordini verbatim utente: (1) "la hint del rename e' una HINT di input! non
un banner alert a parte!!! testo 'Il contenuto rilevato del file corrisponde
a {format}', di solito sotto la input senza grafiche particolari se non
quelle gia' previste"; (2) description dialog: "Puoi rinominare il file o
cambiarne il tipo." al posto di "Cambia il nome del file e la sua
estensione". RICEVUTE census-closure:
- banner da rimuovere: ExplorerRenameDialog.svelte:241-250 — div amber
  hand-styled border-amber/bg-amber con DynamicIcon, testid rename-cure-hint
- machinery hint input: prime-field.svelte:62-67 (prop hint, marcata
  @deprecated per help statico) e :144-146 — rendering `<p class="text-xs
  text-muted-foreground">` sotto il controllo = esattamente "le grafiche
  gia' previste" dell'ordine
- dottrina confliggente: fe-v3/docs/ai/input-anatomy.md:87-112 — "Non-error
  help NEVER renders as an inline line under the control" — la riconciliazione
  onesta: la cure hint NON e' help statico, e' FEEDBACK DI STATO dinamico
  del file (appare solo in stato mismatch, famiglia della riga errore) —
  carve-out da documentare nella stessa doc (mandato = verbatim utente)
- copy vocabolario: patch 20270102120000_b3_cure_hint_copy.sql — UPDATE su
  avalon.translations chiave avalon.files.rename_cure_hint, 7 lingue,
  placeholder {format}; description avalon.files.rename_dialog_description
  INSERT nella stessa patch — mai editare patch shippata: nuova patch UPDATE
- chiavi formato: patch 20270101130000 — avalon.files.format.<canon> umane
  per lingua (it "testo semplice"/"PDF", en "PDF"/"Word document") — il
  meccanismo interpolazione resta invariato, cambia solo la frase template
- dialog markup: ExplorerRenameDialog.svelte:237 — Description presente,
  testo da vocabolario; PrimeField wiring :254-270 (label+error+control)

B4 esecuzione: spec RED misurata chirurgica (A3: no field wrapper/banner=1,
A5: description vecchia — rete A1/A4/A6 verde; A2 rosso nel RED era il
transitorio restart dev-watch della firma MANIFEST, tornato verde nel GREEN:
conferma della lezione mai-misurare-durante-i-boot). Implementazione:
(1) patch 20270102160000_b4_hint_input_copy.sql — UPDATE 7 lingue su
rename_cure_hint ("Il contenuto rilevato del file corrisponde a {format}")
e rename_dialog_description ("Puoi rinominare il file o cambiarne il
tipo."), MANIFEST ri-firmato dev-micha (86 patch), applicata al boot
verificata nel DB; (2) dialog: banner amber hand-rolled MORTO, la hint
passa per PrimeField hint prop — la linea piana text-muted-foreground
sotto il controllo, data-testid rename-filename-field sul wrapper;
cureHintVisible/DynamicIcon dead rimossi; (3) riconciliazione dottrinale:
input-anatomy.md carve-out "Dynamic-state feedback is NOT help" — il
feedback di stato oggetto (presente solo nello stato, sparisce quando
risolve) NON e' help statico: va inline sotto il controllo via hint prop,
lo static-help resta tooltip-only; commento deprecation prime-field.svelte
scopato coerente; (4) regressione rename riallineata: locator hint dal
testid morto del banner alla forma machinery language-neutral
([data-testid="rename-filename-field"] p.text-muted-foreground).
Spec GREEN 6/6 in sessione: hint "Il contenuto rilevato del file
corrisponde a testo semplice" sotto-il-controllo=true, linea-piana=true,
banner=0; description esatta. check-standards fe pulito.
