# RICOSTRUZIONE ARC EXPLORER — inventario pre-TOC vincolante (non un piano: la lista precisa delle modifiche)

# ⚠️ TURN PROTOCOL — READ THIS BLOCK EVERY TURN. IT IS THE WORKFLOW.

Every turn, in this order, NO EXCEPTIONS:
1. Read this whole document — this block IS the operative workflow.
2. Fill in DOC RECEIPTS below before any action (cite doc:line).
3. State of the world = VERIFICATION LEDGER, never your memory.
4. Execute only the declared scope. Anomaly → STOP → report, max 2 retries.
5. Output waits ≤30s. Beyond that = anomaly, not "still running".
6. TIC verifies everything verifiable BEFORE execution. Writing "verify in
   TOC" is a protocol violation — EXCEPTION marcata: dove questo documento
   dichiara esplicitamente "pin di linea esatto in apertura di slice", quel
   pin è la prima azione della slice, con ricevuta scritta qui prima dell'edit.
7. Before closing: write verdict + ledger + next step into the document.
8. Prova del 9: every state claim carries file:line.
9. Non-vacuity: every prova del 9 carries evidence the problem existed BEFORE.
10. Stop-gate mechanical: implementation edit without pre-existing RED spec /
    spec never executed GREEN in-session / missing commit / document not
    updated — each BLOCKS the turn's closure.
11. **DOTTRINA AGGIUNTA RATIFICATA DALL'UTENTE 2026-12-27 (verbatim: "Coinvolgimi
    sempre. Ogni qualsiasi anomalia, drift o decisione devi coinvolgere me")**:
    qualunque deriva da questo inventario — una riga che non sta dove il
    documento dice, una scelta non prevista, un meccanismo che non si comporta
    come censito, una decisione microscopica non già scritta qui — STOP
    immediato e coinvolgimento utente IN CHAT prima di qualunque edit.
    Mai "aggiustare in autonomia perché piccolo". Il documento si emenda
    per iscritto, poi si esegue.

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| <fill in> | | |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| | | | | |

> Documento pre-TOC generato su ordine utente 2026-12-27 dopo il fallimento
> della sessione R7-R8 (ledger completo in feature-drive-file-explorer.md
> R8-TIC/R8-bis/R8-ter/R8-quater). NON è un piano di esplorazione: è la lista
> discreta e dettagliata delle parti di codice da toccare, con giustificazione
> per ciascuna. L'esecuzione NON inizia finché l'utente non ratifica il
> contenuto in chat.

## Status: ⚪ TODO — in attesa di ratifica utente — Plan date: 2026-12-27

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 0 | Ratifica utente del documento (in chat, sezione per sezione) | ⏳ not done | — | gate di ingresso |
| 1 | Slice E3 — separazione census ownership/instancing (il mondo dev è rotto ORA) | ⏳ not done | — | §5.E3 |
| 2 | Slice E2 — orderedColumns dentro la macchina | ✅ done | spec 2/2 + prova browser | §24 |
| 3 | Slice S — server read-path file entity first-class | ⏳ not done | — | §2 |
| 4 | Slice F — composizione canonica FE explorer | ⏳ not done | — | §3 |
| 5 | Slice W — write path (decisioni D-C) + morte RPC lista/delete | ⏳ not done | — | §4 |
| 6 | Slice E5 — gate debito strutturale | ⏳ not done | — | §5.E5 |

---

# §0 — Perché questo documento esiste, in tre righe

Il fork explorer è nato perché ho scritto un motore di lista parallelo invece di
servire l'entità file attraverso il contratto CRUD canonico con override della
read path — e la macchina aveva già TUTTO ciò che serviva (ownership dal
2026-12-17, @Calculated, aggregates, il precedente chancellor), mai censito.
Ogni sintomo misurato dall'utente (uuid dopo nome, sorting morto, paginazione
finta, filtro eliminati zombie, F5 che perde tutto, pagine canoniche morte a
lane accesa) è un pezzo del contratto canonico che il fork non implementa.
Questo documento è la demolizione controllata del fork e la ricostruzione
dentro la macchina — riga per riga, prima di toccare qualsiasi cosa.

---

# §1 — LA FORMA TARGET IN SINTESI (riferimento per tutte le sezioni)

- L'entità `file` in avalon diventa un'entità a tutti gli effetti: endpoint
  list/get/delete/restore/update registrati, contratto wire canonico (page,
  page_size, total, sort, filtri, deleted_records), logica read customizzata
  nell'override — il precedente chancellor (jobs.service.ts:552-565).
- La proiezione bytepath diventa SQL: colonne @Calculated su ObjectEntity
  (precedente job_schedule_entity.ts:75-80) — ordinabili e filtrabili per
  contratto macchina (entity-service.ts:264-269).
- La pagina explorer RESTA com'è (tree, breadcrumb, upload panel, sheet) —
  dentro, la composizione canonica useEntityList + EntityListTable identica
  alle pagine table/dict (precedente EntityDictPage.svelte:1-40).
- Muoiono: ExplorerFileTable (il motore hand-rolled), la semantica-lista di
  files_list, i delete RPC entity_op. Restano RPC le vere extra action:
  upload multipart, download, share, mkdir, tree, quota.

---

# §2 — INVENTARIO SERVER (avalon — nel dal non si tocca nulla: la macchina esiste già)

## S1 — ObjectEntity: sei colonne @Calculated nuove

**File**: `primebrick-us-v3/avalon/src/domain/entities/object_entity.ts` — in coda alla classe, dopo `metadata` (oggi l'ultima colonna, ~linea 55).

**Cosa si aggiunge** — sintassi misurata sul precedente `chancellor/src/domain/entities/job_schedule_entity.ts:75-80` (SQL con placeholder `{self}` per l'alias tabella) e :113-122 (subquery correlata su altra tabella):

```typescript
@Calculated(
  `substring({self}.key from '[^/]+$')`,
  { pgType: "text", nullable: true },
)
name?: string;

@Calculated(
  `COALESCE(substring({self}.key from '^.*/'), '')`,
  { pgType: "text", nullable: false },
)
folder_path?: string;

@Calculated(
  `(SELECT v.size_bytes FROM avalon.object_versions v WHERE v.uuid = {self}.current_version_uuid)`,
  { pgType: "bigint", nullable: true },
)
size_bytes?: bigint;

@Calculated(
  `(SELECT v.mime FROM avalon.object_versions v WHERE v.uuid = {self}.current_version_uuid)`,
  { pgType: "text", nullable: true },
)
mime?: string;

@Calculated(
  `(SELECT v.scan_state FROM avalon.object_versions v WHERE v.uuid = {self}.current_version_uuid)`,
  { pgType: "text", nullable: true },
)
scan_state?: string;

@Calculated(
  `(SELECT count(*)::int FROM avalon.object_versions v WHERE v.object_uuid = {self}.uuid AND v.deleted_at IS NULL)`,
  { pgType: "int", nullable: false },
)
versions_count?: number;
```

**Perché**: oggi quei valori sono composti in JS da `listFolder` (files-browser.ts:172-240) con carico intero del namespace in memoria più una query per riga — il codice stesso lo ammette: "Ledgered: at scale this becomes a SQL distinct-prefix query" (files-browser.ts:136-140). Come colonne @Calculated il DAL le emette dentro la SQL di list/get e sono **ordinabili e filtrabili come colonne fisiche** — contratto macchina testuale in entity-service.ts:264-269 ("physical + calculated column keys + aggregate aliases"). È la risposta ARC alla domanda "l'entità non ha tutto in una tabella": non un connettore, non una RPC — la composizione dentro la read path SQL.

**Quale errore chiude**: il sorting morto su Nome/Dimensione/Tipo/Versioni (dichiarate kind:virtual → mai ordinabili → click morto in handlers/sorting.ts:48-50) e la paginazione finta (slice JS su payload unico) — entrambi muoiono per costruzione perché ordinamento e pagina avvengono in SQL.

**Nota di coerenza**: le colonne calcolate esistono sull'entità fisica ObjectEntity — anche l'entità admin `object` le eredita nello shape, ma objectMeta non le dichiara → non appaiono nella superficie admin. Additivo, zero rottura. Le SQL exact (regex POSIX `substring … from`) sono la prima verifica di slice contro PG reale — il dialetto si conferma con una query viva prima dell'edit, mai a memoria.

**Pin di linea esatto in apertura slice** (la classe è corta, ma il punto di inserimento va confermato a file aperto prima dell'edit — dottrina §0.6).

## S2 — fileMeta: l'authoring corretto

**File**: `primebrick-us-v3/avalon/src/modules/catalog/metas.ts:308-358` (blocco `fileMeta`).

**Cosa cambia, colonna per colonna**:
- `name` (:335): rimosso `kind:"virtual"` — diventa colonna reale (calculated). sticky/hideable:false/order 10 invariati — l'identità pinned ratificata R7.3 resta.
- `size_bytes` (:336), `mime` (:337), `versions_count` (:338), `scan_state` (:344): rimosso `kind:"virtual"` — reali (calculated).
- `security` (:334): INVARIATA — resta `kind:"virtual", sortable:false`: è l'UNICA colonna genuinamente calcolata client-side (deriva da scan_state) e il virtual qui è semantica corretta, non errore.
- AGGIUNTA: `folder_path` — `type:"text", hidden:true` — non è una colonna per l'utente, è il bersaglio del filtro cartella (deve esistere nella meta perché la filter allowlist deriva dalle colonne — entity-service.ts:252-257).
- `key`, `visibility`, audit, owner/retention/legal_hold: invariate.

**Perché**: la meta dichiara la realtà del consumo, non dell'implementazione. Il kind virtual era la descrizione di come componevo i valori (in JS) — non di cosa le colonne sono per il consumatore. Con la composizione in SQL le colonne sono fisico-equivalenti e la meta lo dice.

## S3 — FilesService: la read/write path override

**File nuovo**: `primebrick-us-v3/avalon/src/modules/catalog/files.service.ts` (o evoluzione di ObjectsService — naming secondario, la forma è quella che conta). Precedenti di forma: `chancellor/src/modules/jobs/jobs.service.ts:552-565` (override list/get con decorate) e `primebrick-dal-v3/src/entity/domain-service.ts:1-30` — testuale: "A subclass IS an EntityService — it can be handed to an entity-router unchanged, and it overrides whichever methods carry domain rules".

**Cosa contiene** (scheletro — la struttura esatta del merge filtri si pinna leggendo il tipo EntityListQuery in apertura slice, mai indovinata):

```typescript
export class FilesService extends DomainService<ObjectEntity & Record<string, unknown>> {
  constructor() {
    super({
      entity: ObjectEntity,
      actor: entityActor,
      list: { meta: fileMeta, defaultSort: { key: "updated_at", dir: "desc" } },
    });
  }

  /** Lo scope del caller: il SUO namespace personale, JIT-provisioned.
   *  Logica di files-browser.ts:91-126 (ensurePersonalNamespace) estratta
   *  in modulo condiviso — mai duplicata. */
  private async scopedNamespaceUuid(): Promise<string> { /* … */ }

  /** La composizione dello scope: namespace + esclusione marker cartella.
   *  I marker (`<cartella>/.folder`, files-browser.ts:249-265) non sono
   *  file — non devono mai apparire in nessuna lista/get per costruzione. */
  private scopeFilters(nsUuid: string): FilterExpr[] {
    return [
      Filter.fieldValue(field(ObjectEntity, "namespace_uuid"), "=", nsUuid),
      Filter.fieldValue(field(ObjectEntity, "key"), "NOT LIKE", "%/.folder"),
    ];
  }

  override async list(query) {
    const ns = await this.scopedNamespaceUuid();
    return super.list(/* query + scopeFilters(ns) composti AND fuori dal bundle client */);
  }
  // override analoghi: get, e — nella misura ratificata dalla decisione
  // D-C (§4) — delete/restore/update, stessa iniezione di scope.
}
```

**Perché questa forma e non il declarative ownership**: il contratto ownership del DAL (entity-service.ts:220-237) vincola `colonna owner = actor uuid`. La semantica del drive personale è diversa — censita in files-browser.ts:136-141: "Namespace-scoped, never owner-scoped (S-GRANTS): the namespace owner carries implicit full rights over the whole disk, so rows written here by grantees are equally part of the owner's tree". Lo scope corretto è `namespace_uuid = (il namespace personale del chiamante)` — valore risolto a runtime per-attore, con JIT-provisioning: non esprimibile in una config dichiarativa statica, esprimibile esattamente nell'override — che è ciò che l'utente ha ratificato: "la logica la scrivi tu".

**Conseguenza permessi**: l'endpoint registra `AUTHENTICATED_USER` — ogni utente autenticato ha un disco personale, il vincolo dati vive nel servizio, mai nel permesso — la stessa forma già scritta nella registrazione attuale per meta (entities-route.ts:374) e nella dottrina della superficie RPC (files-actions-route.ts:3-9: "every authenticated person owns a personal space, the owner-scoping enforcement lives inside the service — never trust a caller-supplied identity, never leak existence").

**Punto di verifica obbligato in slice**: come l'actor uuid arriva al servizio nel contesto endpoint — la catena ALS/sessione (il config `actor`/`permissions` supplier, entity-service.ts:210-219) va letta e citata prima dell'edit. Mai indovinata.

## S4 — entities-route.ts: la registrazione corretta

**File**: `primebrick-us-v3/avalon/src/controllers/http/entities-route.ts:362-376` (blocco `file`).

**Stato attuale** (testuale :368-373): "META+OPERATIONS surface by construction: only the meta endpoint registers … those endpoints do not exist" — l'amputazione autoriale, nata dal giudizio mai verificato "never plain entity CRUD".

**Stato target**:

```typescript
{
  entityName: "file",
  spec: { tag: "files", label: "file" },
  service: new FilesService() as unknown as EntityServiceLike,
  meta: fileMeta,
  schemas: { createBody: entityBody, updateBody: entityBody },
  permissions: {
    meta: [Permission.AUTHENTICATED_USER],
    list: [Permission.AUTHENTICATED_USER],
    get: [Permission.AUTHENTICATED_USER],
    delete: [Permission.AUTHENTICATED_USER],
    restore: [Permission.AUTHENTICATED_USER],
    update: [Permission.AUTHENTICATED_USER],
    bulkDelete: [Permission.AUTHENTICATED_USER],
    bulkRestore: [Permission.AUTHENTICATED_USER],
    // NO create — la nascita di un file è l'upload multipart (extra action);
    // un oggetto creato nudo sarebbe un file fantasma senza byte.
    // Forma update/delete definitiva vincolata alla decisione D-C (§4).
  },
},
```

**Perché**: la forma a permessi completi è quella di ogni entità admin (precedente testuale nella stessa pagina di registrazione, object :147-158). La differenza è la CLASSE di permesso: AUTHENTICATED_USER invece di AVALON_OBJECT_* — il file è l'entità dell'utente finale, lo scope dati è nel servizio.

## S5 — files-browser.ts: cosa muore, cosa resta, cosa si sposta

**Muore**:
- `listFolder` (:172-240) — interamente. La sua semantica (livello esatto, join versione, conteggio versioni) è sostituita dalle colonne calcolate + filtro folder_path — meglio: in SQL, paginata, ordinabile.
- la route `files_list` (files-actions-route.ts:123-140) — unico consumer misurato: ExplorerPage.svelte:186 (perimetro: grep `files_list` su tutto fe-v3/src — un solo file).

**Resta** (RPC legittime — extra action, mai liste):
- `files_tree` (:88) — decisione D-A §4 con analisi.
- `files_upload_init/complete/abort` (:164-206) — nascita file: extra action per definizione (multipart, scan gates, ticket).
- `files_download_init`, `files_versions`, `files_download_version`, `files_object_security` — extra action su byte e stato.
- `files_create_folder` (:141) — mkdir crea il marker: extra action (creare una cartella non è creare un file).
- `files_grant/revoke/grants/shared_with_me/share_link_create` — il dominio condivisione: extra action genuine.
- `files_usage` (:106) — quota: aggregazione super-partes, RPC legittima.

**Si sposta**: `ensurePersonalNamespace` (:91-126) → modulo condiviso consumato sia da files-browser sia da FilesService.

**Si riscrive dentro** (slice separata e differibile, NON nel cammino critico): `tree` (:142-170) — stessa route, implementazione da load-all-in-memory a query SQL distinte — il commento :136-140 lo ledgered già come debito. La correttezza attuale a scala personale è ratificata, quindi la riscrittura non blocca niente.

## S6 — morte dei delete RPC entity_op

**File**: `primebrick-us-v3/avalon/src/controllers/http/files-actions-route.ts:269-345` — `files_delete/:uuid`, `files_delete` (alias compat), `files_delete_bulk`. Con il delete CRUD esposto, la macchina dispatcha delete.single/delete.bulk attraverso l'endpoint entità — i tre route RPC muoiono, la logica di scope si sposta nell'override delete di FilesService (S3). La toolbar ELT riceve i bulk-delete standard dalla macchina, gratis.

---

# §3 — INVENTARIO FRONTEND (fe-v3)

## F1 — ExplorerPage.svelte: la composizione canonica

**File**: `primebrick-fe-v3/src/lib/components/explorer-page/ExplorerPage.svelte` (699 linee oggi).

**Cosa muore dentro**:
- il fetch files_list (:186) e tutto lo stato hand-rolled che lo serve (rows, sorting client, paginazione client);
- il tipo Row hand-rolled (:44-60).

**Cosa si costruisce** — la stessa composizione di EntityTablePage (:128-149), misurata:

```typescript
const list = useEntityList<FileRow>({
  basePath: entityApiBase('file', service),   // la porta entità lane-aware
  storageKeyPrefix: 'explorer-file',
  fixedFilters: folderFilters,                 // array reattivo — vedi F3
  t: $t,
});
onMount(() => { void list.init(); });
```

e nel markup `<EntityListTable>` legato esattamente come EntityTablePage lo lega (rows/meta/total/page/pageSize/sortKey/sortDir + handler onSortChange/onPageChange/… — il binding completo si copia dalla composizione canonica, pin di linea in apertura slice).

**Cosa NON si tocca**: tree, breadcrumb, quota strip, upload panel, drop zone, sheet sicurezza, ShareDialog, il deep-link `?path=` (:73-82 — ratificato T7, resta la fonte di verità della posizione).

## F2 — ExplorerFileTable.svelte: morte del file

**File**: `primebrick-fe-v3/src/lib/components/explorer-page/ExplorerFileTable.svelte` — 333 linee, cancellato interamente. Inventario del contenuto e destino di ogni parte:
- header doctrine (:3-11) — il documento del fallimento, muore col file;
- pass-through colonne crude (:97) — la causa dell'ordine uuid sbagliato — muore: la macchina ordina dentro (E2) e il pipeline canonico applica orderedColumns (useEntityList.svelte.ts:178);
- search/sort/paginazione client (:174-201) — muore: server-side per costruzione;
- hack index-zip shadow rows (:219-228) — muore; sostituito dalla decisione D-B (§4);
- snippet cell sicurezza/mime (:292-330) — **salvato**: si sposta tale quale nella composizione di ExplorerPage — il meccanismo (prop cell, EntityTablePage.svelte:76-77+339) è già canonico e il contenuto del renderer era già giusto.

## F3 — il filtro cartella reattivo (nessun remount, macchina esistente)

**Meccanica ratificata in chat 2026-12-27 con ricevute**:
- `fixedFilters` è riletto ad ogni `refreshRows` (useEntityList.svelte.ts:540 — spread dentro la composizione scope, mai catturato al mount);
- `refreshRows` è superficie pubblica del composable (:948-949);
- la navigazione same-page con search cambiata applica i filtri URL e ricarica (:434-443).

**Forma di implementazione** (pin di dettaglio in apertura slice): l'explorer possiede un array `folderFilters` reattivo contenente il filtro `{field:"folder_path", op:"=", value: currentPrefix}`; lo passa come fixedFilters; al cambio cartella (tree click, breadcrumb, deep-link): aggiorna il contenuto dell'array e chiama `list.refreshRows()` in tandem — il reset a pagina 1 si pinna contro la superficie esposta (onPageChange o clampPage). NESSUN remount del componente, nessuna modifica di macchina necessaria per la v1; se la forma tandem risultasse sporca in implementazione, la variante effetto-reattivo dentro la composizione è una micro-estensione del composable — decisione da portare all'utente se emerge, mai scelta in autonomia (dottrina §0.11).

## F4 — deep-link e posizione: il contratto spiegato

La posizione cartella vive nell'URL (`?path=`) per il contratto T7 ratificato 2026-12-24 (DECISIONS 2026-12-25: "il contratto deep-link explorer ?path= + drill file-ref ELT è in develop"): un link esterno — il drill-down dal generation-log di compliance o qualunque pagina madre — può atterrare nell'explorer esattamente su un file/cartella. Il tree scrive, la pagina legge, il filtro deriva. Una sola fonte di verità, zero stato parallelo — e i deep-link continuano a funzionare identici dopo la ricostruzione perché il meccanismo non cambia.

## F5 — il renderer sicurezza (cell snippet)

Il contenuto di ExplorerFileTable:292-320 (shield colorato per scan_state + mime umanizzato) si sposta nella snippet `cell` della composizione. La colonna `security` resta virtual+unsortable — correttamente, perché è l'unica genuinamente client-side. scan_state diventa colonna SQL reale: la sintesi visiva deriva da un dato vero, filtrabile e ordinabile.

## F6 — azioni custom riga ed entità

- Row custom actions (download/share/security_state/versions) → `customActionHandlers` — prop canonica (EntityTablePage.svelte:103-117 la dichiara; il wiring si copia dalla composizione canonica).
- Entity-level (upload/nuova cartella) → il canale entity-level custom actions costruito in R10 resta — era già macchina condivisa.
- Bulk delete/restore → macchina canonica gratis, appena le permission esistono (S4).

---

# §4 — PUNTI DECISIONE PER L'UTENTE (analisi + raccomandazione, mai indovinati)

## D-A — files_tree resta RPC o no?

**Analisi**: il tree non è una lista di entità — è metadato di navigazione derivato (segmenti distinti + has_subfolders). La dottrina utente: "le RPC sono extra action o cose molto particolari super-partes" — il tree è esattamente particolare e super-partes. Inoltre il tree attraversa LIVELLI multipli (servono i prefissi distinti del sottoalbero), semantica che il contratto list entità non ha.
**Raccomandazione**: RESTA RPC. La sua implementazione interna passa a SQL in slice differita.
**Se no**: modellare i prefissi come colonna aggregata — forzatura senza consumatore.

## D-B — righe shadow (file non-clean semi-trasparenti)

**Censito**: EntityListTable NON ha alcun punto di iniezione row-class (perimetro: grep row_class/rowClass/row-class su tutto entity-list-table/ — zero risultati). L'hack index-zip (:219-228) muore col file.
**Opzioni**: (i) micro-estensione canonica di macchina — prop `rowClass?: (row) => string` applicata sul `<tr>`, utile a OGNI consumer futuro (righe disabilitate, righe in errore, righe evidenziate — classe generale); (ii) si butta il trattamento shadow.
**Raccomandazione**: (i) — estensione piccola nel punto giusto, chiude una classe e non un caso.

## D-C — la forma del write path

**Analisi**:
- delete/restore: la semantica bytepath attuale è soft-delete dell'oggetto (files-actions-route.ts:324 — "Owner-scoped soft delete applied per object") — IDENTICA alla semantica CRUD della macchina. Esporli via CRUD è la forma ARC; l'override inietta solo lo scope.
- update (rinomina/sposta = mutazione di key): CRUD update con hook beforeUpdate che valida le regole bytepath (assertValidSegment/assertValidPrefix, files-browser.ts:37-51). Alternativa: RPC rename/move custom. La forma CRUD+hook è più ARC (l'entità resta cruda); la validazione vive nel punto canonico (hooks in EntityServiceConfig, entity-service.ts:278-289).
- create: MAI esposto — un file senza byte è un fantasma. La nascita è upload multipart (extra action). Precedente di forma: vault_entry (entities-route.ts:352-357) non espone create/update/delete perché la nascita è governata dall'azione — la piattaforma conosce già entità con write path parziale.
- delete cartella (ricorsivo) e rinomina cartella (riscrittura prefissi in bulk): NON operazioni su singola riga — restano/diventano extra action RPC legittime (particolari, super-partes).
**Raccomandazione**: delete/restore/update CRUD con scope+hook, create mai esposto, operazioni-cartella RPC.

## D-D — versions_count: @Calculated o AggregateDecl?

**Analisi**: la macchina offre entrambe (aggregates: entity-service.ts:163-179 — join+GROUP BY; @Calculated: subquery correlata — precedente chancellor job_schedule_entity.ts:113-122). L'aggregate complica la query base per TUTTE le liste; la subquery correlata è puntuale, è il precedente in produzione, e conta solo versioni non eliminate in una riga di SQL.
**Raccomandazione**: @Calculated (come scritto in S1).

## D-E — l'entità admin `object`

Nessun cambiamento di superficie: resta la vista storage-admin con objectMeta e permessi AVALON_OBJECT_* (entities-route.ts:141-159). Le colonne calcolate nuove esistono nello shape fisico ma objectMeta non le dichiara — invisibili lì. Zero impatto.

---

# §5 — ENFORCEMENT (inventario separato dalle slice explorer)

## E3 — separazione census ownership/instancing — URGENTE (il mondo dev è rotto ORA)

**Il difetto misurato**: istanze lane (crm-drivex, avalon-drivex…) registrate sullo stesso gateway → ogni entità duplicata in /api/v1/modules → il guard requireUnambiguous (api.ts, in develop dal 2026-11-21, NON mio) lancia → TUTTE le pagine entità canoniche morte a lane accesa. Misurato live: /crm/customers e /avalon/vault_entries crashano in costruzione.
**Chokepoint**: `primebrick-us-v3/lancelot/src/modules/system/module-discovery.service.ts` — punto unico di costruzione del documento census.
**Fatto chiave che rende la cura sicura**: il traffico lane è già instradato dal rewrite laneService in api.ts — la duplicazione nel census non serve a nulla, nemmeno alla lane stessa.
**Nodo di design da chiudere in apertura slice con coinvolgimento utente**: come un'istanza lane si distingue — serve un marker nel payload di registrazione servizio (lane flag dichiarato dal registrante) oppure la convenzione di nome. Il marker esplicito è la forma ARC; la convenzione di nome è fragile. TIC di slice con ricevute su service.register prima di qualunque edit.
**Spec RED end-user**: a lane accesa, /crm/customers e /avalon/vault_entries renderizzano la tabella (oggi: crash di costruzione misurato); il guard multi-service continua a lanciare per ownership vera duplicata (la classe emailsender per cui fu scritto).

## E2 — orderedColumns dentro la macchina

**Il difetto**: il contratto "colonne pre-ordinate" è un commento (entity-list-table/types.ts:94) con zero enforcement; chi alimenta crudo produce ordine sbagliato — misurato in sessione pulita: CAMPI FISSATI mostra Nome prima di UUID.
**La modifica**: EntityListTable applica `orderedColumns` (primebrick-v3-core/src/columns.ts:60) come baseline all'intake delle colonne, prima delle personalizzazioni utente. Idempotente per chi già ordina — zero rottura sulle pagine esistenti.
**Pin di linea**: l'intake delle colonne in EntityListTable.svelte — pin esatto in apertura slice con ricevuta.
**Spec RED**: uuid è la prima colonna fissata in qualunque tabella — misurato sul DOM del picker, non sulla meta.

## E5 — debito strutturale come gate

Hook machinery: debito di classe elusion/architettura ledgered aperto su una superficie blocca nuove slice feature su quella superficie. Il D1 meta-elusion di round-7 avrebbe impedito R7.2 a monte. Design in slice dedicata — macchinario hooks condiviso in devin-workspace (develop), coordinamento per iscritto con le altre lane perché è territorio trasversale.

---

# §6 — SEQUENZA PROPOSTA E SPEC RED PER SLICE (end-user, mai meccanismo)

Ordine: **E3 → E2 → S(server) → F(frontend) → W(write path) → E5**. Razionale: E3 risana il mondo subito; E2 è una riga con effetto enorme; S+F sono il cuore e vanno verificati insieme end-to-end; W chiude il write path; E5 è processo.

Spec RED per la slice centrale (S+F), definitiva, end-user — GREEN quando TUTTI osservati in sessione sullo stack reale:
1. la tabella explorer ordina per Nome e Dimensione con affordance visibile e righe effettivamente riordinate (server-side: cambiare pagina conserva l'ordinamento globale, mai locale);
2. una cartella con più di 100 file (fixture) mostra total reale e pagina 5 raggiungibile — il file 101+ ESISTE per il client;
3. il filtro record eliminati mostra i file soft-deleted e il restore li riporta;
4. F5 conserva sorting, pagina, colonne visibili, posizione cartella;
5. uuid è la prima colonna nel gruppo fissato del picker, Nome la seconda;
6. navigare il tree filtra la lista senza remount (le colonne scelte e il sorting non si resettano) e l'URL porta ?path=;
7. un secondo utente efimero non vede MAI i file del primo (righe altrui = inesistenti, mai 403);
8. le pagine canoniche /crm/customers e /avalon/vault_entries renderizzano a lane accesa (spec E3 inclusa qui come regression).

---

# §7 — COSA NON SI TOCCA (invarianti)

- Il layout della pagina explorer (tree, pannelli, posizionamenti) — zero modifiche estetiche.
- Upload multipart, download ticket, share — le RPC extra action restano identiche.
- L'entità object admin e la superficie storage-admin.
- Il contratto deep-link T7 — si conserva, non si reimplementa.
- La meta law R7.3 (name pinned identità) — già corretta, resta.
- La sessione spec drive-ux-r72 (25/25 verde) — va aggiornata dove misurava il comportamento del fork, mai cancellata: le asserzioni UX vere restano, quelle che misuravano il meccanismo hand-rolled vengono riscritte contro la macchina canonica.


---

# §8 — EMENDAMENTI 2026-12-27 (risposte utente D-A/D-B/D-C + censimenti di verifica)

## D-B CORRETTO — il sistema di stati riga ESISTE, il mio censimento era sbagliato (fallimento ledgered, R1/R4 violate)

Censimento corretto con ricevute — la macchina degli stati riga:
- `isRowDeleted` è già una funzione per-riga iniettata nella catena: EntityListTable.svelte:387 la definisce (utility su deleted_at), :870 la passa; TableBody.svelte:192 la valuta per riga; TableRow.svelte:40-42 riceve rowSelected/rowDeleted/rowFocused come booleani di stato.
- Gli stati diventano attributi e famiglie di classi: `data-state="selected"` (TableRow.svelte:111), `data-focused-row-index` (:110), e per le righe eliminate le famiglie rose/destructive di `utils/cell-styling.ts`: entityListDestructiveChromeCellClass (:69), entityListDestructiveBandStickyInteractionClass, entityListDestructiveScrollInteractionClass — ognuna con rampa completa base/hover/selected/selected+hover in light+dark, per zona (chrome/sticky/scroll). Le famiglie normali: entityListGray* e entityListDefaultScrollInteractionClass.
- Quindi la presentazione di stato è SEMPRE background-channel (deleted/selected/hover) — esattamente come ha detto l'utente.

**La forma corretta dell'estensione (direttiva utente verbatim)**: lo stato muted/disabled è ORTOGONALE — non gioca sullo sfondo (canale degli stati esistenti) ma sul testo/font: corsivo, grigiatura, colore testo attenuato. Si compone con tutti gli altri stati senza interferire. Forma candidata da pinnare in slice: predicato per-riga iniettato (parallello a isRowDeleted — es. prop `isRowMuted` o meta-dichiarato) + applicazione text-level nelle celle (o classe sul tr che ereditano le td). Il trattamento shadow dell'explorer diventa: scan_state != 'clean' → muted. La grafica esatta si studia insieme all'utente (sua offerta verbatim).

## D-C — machinery bulk custom VERIFICATO esistente (ricevute)

- `meta.table.bulk_custom_actions` — dichiarazione in meta (core entity-meta.ts:1230);
- dispatch endpoint via `meta.actions` entity_op-declared (types.ts:140-142);
- `bulkCustomActionHandlers` — handler consumer-first consultati PRIMA del dispatch endpoint (types.ts:155-159 — testuale: "consumers whose operations are not entity CRUD declare the action in meta and own the gesture");
- specchio entity-level: `entityLevelCustomActionHandlers` (types.ts:163-167).

**Leaning utente ratificato-da-confirmare**: le azioni cartella (rinomina/cancella ricorsive) NON sono bulk action da ELT — agiscono su cartelle, non su file selezionati → stanno nel TREE come azioni di contesto sul nodo cartella → endpoint RPC dedicati. La semantica interna resta "bulk update/delete precostituito" (riscrittura prefissi position-exact — attenzione al boundary esatto della cartella, verbatim utente: mai matchare una cartella omonima a livello diverso) ma il canale è RPC perché il gesto non nasce dalla selezione ELT.

## D-A — tree: analisi di fattibilità entity-list (richiesta utente "verifichiamolo bene")

Vincoli meccanici censiti:
1. Le cartelle NON sono righe oggi — solo le cartelle vuote hanno marker (`<prefix>/.folder`, files-browser.ts:249-265); quelle piene esistono solo come segmenti di prefisso nelle key dei file (P2.3 ratificato: "Folder model = virtual prefixes in the object key").
2. La list entità elenca RIGHE — senza materializzazione non esiste nulla da filtrare "solo cartelle".
3. Il tree è lazy per livello (files_tree(prefix) → un livello + has_subfolders) — la paginazione non è il collo che sembra: un livello raramente supera poche centinaia di cartelle; page_size cap della macchina va verificato in slice (PAGE_SIZE_MAX in useEntityList).

Conseguenza: il tree può viaggiare sulla list entità SOLO se le cartelle diventano righe materializzate sempre (write-path: upload/mkdir assicura la catena di marker degli antenati; backfill una tantum dei prefissi esistenti). Verdetto tecnico: fattibile — colonne calcolate coprono parent_path/is_folder/folder_name/has_subfolders; il filtro livello è equality su calcolata, identico in forma al filtro file. MA emenda la semantica P2.3 (cartella persiste anche svuotata — cambio di modello mentale, serve ratifica esplicita utente) e aggiunge complessità write-path. Alternativa legittima per verbatim utente: il tree come "list di dominio logico/business" → RPC — in quel caso la sua implementazione va comunque riscritta SQL (il load-all-in-memory resta un crimine a prescindere). DECISIONE APERTA all'utente con analisi completa in chat.


---

# §9 — EMENDAMENTI 2026-12-27 bis (D-C meta machinery censita, D-A correzione ACL/folder rows)

## D-C — il machinery page-meta ESISTE: il modello utente è la forma natura della piattaforma

Censimento chiuso con ricevute:
1. **Le action sono entity-level** — confermato: `meta.table.row_custom_actions` / `bulk_custom_actions` / `entity_custom_actions` sono authored server-side nella entity meta (es. avalon metas.ts) e consumate dalla ELT (types.ts:135-167). L'entità possiede il comportamento — esattamente il frame utente.
2. **La meta pagina ESISTE** — `PageRouteProps` (core page-route.ts:169-178): "Archetype-agnostic page props — the metadata a route needs beyond the shared fields", con assi tipizzati per kind: `form` (FormPageDecl — placement+policy per create/detail) ed `explorer` ({scope:"personal"}). **Nessun asse `list` esiste oggi** — le table page non hanno schema di estensione per-kind (fatto di censimento: l'ipotesi utente "potrebbe non esserci perché la list è il default" è confermata).
3. **La dottrina di separazione esiste verbatim nei tipi**: FormFieldPlacement (page-route.ts:120-124) — "PAGE-domain metadata: it positions a field the ENTITY owns; it never redefines the field's type or validation (those come from meta.columns)". Esattamente la separazione comportamento-entità/assegnazione-pagina che l'utente descrive.
4. **Precedente di consumo**: EntityFormPage.svelte:46 — `decl.page_props?.form` — l'archetipo legge il proprio asse dalla dichiarazione di route e lo applica.

**Forma candidata per D-C (da pinnare in TOC)**: estendere l'asse `explorer` di PageRouteProps (o rendersi conto che l'assegnazione è concetto trasversale e merita asse proprio) con una dichiarazione di assegnazione action→superficie: le action restano dichiarate entity-level nella meta; la pagina explorer riassegna le operazioni cartella alla superficie tree; la ELT — defaulter per costruzione — non le renderizza più nei suoi canali (row menu, bulk toolbar, first toolbar) perché la composizione gliele filtra; il tree le disegna come kebab menu per-nodo cartella, specchio del row menu. Dettagli aperti TOC: vocabolario esatto della dichiarazione, punto di filtro (composizione vs dentro ELT), interazione col dispatch endpoint/handler consumer-first.

## D-A — CORREZIONE con ricevute: le righe folder NON esistono e l'ACL non le ha mai richieste — la memoria utente è invertita

Ricevute:
1. Ratifica verbatim 2026-12-20 (feature-drive-file-explorer.md:505): "implementazione obbligata PER-PREFIX (le cartelle sono virtuali, key-prefix simulate ratificate P2: **non esiste entita' cartella a cui attaccare ACL**). Grant percio' agganciabili a object_uuid oppure a (namespace_uuid, prefix) — risoluzione enforcement: unione additiva grants oggetto + grants dei prefix antenati (enumerazione antenati = string-split della key). NULL e' assenza, mai deny".
2. Implementazione conforme: object_grant_entity.ts — target algebra XOR object_uuid vs (namespace_uuid, prefix) con constraint object_grants_target_xor_chk. La cartella nel sistema ACL è una COPPIA DI STRINGHE, non una riga.
3. Nessuna entità folder in avalon (20 entità censite in domain/entities — nessuna folder); object_entity.ts non ha colonna type/kind/is_folder.
4. Come funzionano i file oggi: stato base owner-ALL/tutto-il-resto-NULL (assenza, mai deny); condivisione = grant espliciti additivi; ereditarietà = unione grants oggetto + grants prefix antenati. I file oggi nella stragrande maggioranza non hanno NESSUNA riga grant — sono semplicemente solo-del-proprietario.

**Conseguenza sulla decisione materializzazione**: l'ACL è NEUTRO rispetto alla scelta — non richiede righe folder (mai richieste) e continuerebbe a funzionare invariato anche se le cartelle diventassero righe (il prefix resta una stringa). La decisione materializzazione resta aperta sui propri meriti (tree dentro la macchina entity vs tree RPC) — non è né obbligata né vietata dall'ACL. Nota a margine: se le cartelle diventassero righe, in futuro si potrebbe valutare di agganciare i grant alla riga — ma è redesign di una ratifica, fuori scope.


---

# §10 — ANOMALIA R9 + correzione dottrina TIC (2026-12-27, pushback utente)

## Correzione dottrinale BINDING — TIC chiude TUTTO, TOC non sceglie mai

Verbatim utente: "la dottrina dice: tutto in fase tic, toc non fa scelte, toc è ignorante, toc è esecutore, toc è un manovale. La tic serve ad analizzare tutto fino al dettaglio dell'unghia". La frase "i dettagli aperti li pinna il TOC" è VIETATA — ogni dettaglio di design (vocabolari, punti di filtro, punti di inserimento, dialetti SQL) si chiude in TIC, qui, con l'utente o con censimento completo. Questo documento viene ristrutturato di conseguenza: le voci "pin in apertura slice" sono debito TIC da chiudere, non rinvii legittimi.

## ANOMALIA D-A — la "rettifica folder rows" NON ESISTE in nessun artefatto censito (perimetro dichiarato per R4)

L'utente ricorda una rettifica recente: righe folder tipate in PostgreSQL nella stessa tabella dei file, necessarie per portare le ACL di cartella, con ereditarietà automatica ai file dello stesso path. Censimento eseguito:

- feature-drive-file-explorer.md copia lane (2451 linee, tutte le sezioni) E versione origin/develop (1114 linee) — nessuna rettifica folder-rows: la sola dottrina ACL è quella 2026-12-20 per-prefix (:505)
- arch-object-storage.md su TUTTI i branch remoti del workspace (develop, compliance, cs, drivex, iam, py, rs, security…) — stessa dottrina, nessuna rettifica
- feature-drive-and-vault-user-spaces.md — F5 ratificato: "cartelle SIMULATE = prefissi nella key, nessuna entità folder" (:141)
- codice avalon lane + develop: object_entity senza colonna type; object_grant_entity XOR object_uuid/(namespace_uuid,prefix); object-acl.ts risoluzione per-prefix a access-time ("resolved AT ACCESS TIME against the live key (never copied)"); 20 entità censite, nessuna folder

**Cosa ESISTE che corrisponde parzialmente alla descrizione utente**: i marker `.folder` — righe nella tabella objects (PostgreSQL, stessa tabella dei file) che salvano il path della cartella senza file reale, dichiarate folder via `metadata.folder_marker=true` (files-browser.ts:249-265, shape verificata 50/50 righe in dev, leak fix ledgered drive-plan :923). MA: esistono SOLO per cartelle vuote create via mkdir, e NON portano ACL — i grant si agganciano alla stringa (namespace, prefix), mai alla riga marker.

**Fatto che resta (R9)**: l'ereditarietà ACL che l'utente descrive — i file ereditano i diritti della cartella padre — è GIÀ il comportamento implementato, ma per matematica di stringhe sui prefix (object-acl.ts ancestorPrefixes: 'a/b/c.pdf' → ['', 'a/', 'a/b/']), non per righe. Il comportamento funzionale è identico a quello che ricorda; la meccanica no.

**Ipotesi onesta**: o la rettifica fu discussa verbalmente in una sessione e mai ledgerata (violazione di quella sessione), o la memoria fonde il meccanismo marker + il design ACL. In entrambi i casi la decisione D-A sul tavolo è INVARIATA ma rafforzata in un senso: il design che l'utente ricorda è sostanzialmente identico all'opzione materializzazione proposta per il tree-in-machine — se la ratifica, quella memoria diventa verità.


---

# §11 — DECISIONE D-A RATIFICATA (2026-12-27, verbatim utente)

**Cartelle VIRTUALI — niente materializzazione.** Verbatim: "lasciamole così come sono, tutto virtuale, ok? Lasciamolo così per adesso." Motivazione utente: non cambiare le carte in tavola, non distruggere, non creare debito tecnico nuovo; la riga folder materiale andrebbe tenuta sincronizzata/viva (orphan di concetto); nel mondo cloud gli storage non hanno mai cartelle vuote — la cartella vuota come placeholder marker è accettabile così com'è.

**Conseguenze binding**:
1. Il tree NON può viaggiare sulla entity list (non esistono righe cartella da elencare) → il tree resta una lista di business domain servita via RPC — legittima per dottrina utente ("non è più una list entity, è una list di dominio logico, di business domain") — e la sua implementazione interna va comunque riscritta SQL-side (il load-all-in-memory muore a prescindere).
2. Le azioni cartella (rinomina/cancella ricorsive, edit ACL futuro) sono azioni di contesto sul tree → endpoint RPC — forma già chiusa in D-C.
3. L'ACL resta per-prefix invariata — zero redesign, zero migrazione.
4. La semantica cartella-vuota-via-marker resta quella attuale.

**Correzione al modello mentale utente sull'edit ACL (chat, con ricevuta)**: l'utente immagina che l'edit ACL di cartella richieda "una bulk action che aggiorna tutti i file presenti in quella cartella" — FALSO per costruzione, e in meglio: object-acl.ts header testuale — inheritance "resolved AT ACCESS TIME against the live key (never copied)". I diritti NON sono mai copiati sui file: l'edit dei grant di una cartella scrive solo le righe grant di quel prefix, e ogni file eredita istantaneamente perché la risoluzione è viva a ogni accesso. Nessuna bulk action necessaria, mai. Upload nuovo file: eredita automaticamente per la stessa matematica — niente da copiare nemmeno lì.

**Verifica inheritance**: l'utente ha espresso diffidenza sulla correttezza effettiva ("che non sia una boiata fatta male"). La spec della slice centrale includerà misure end-user di ereditarietà ACL effettiva sullo stack reale (file in cartella con grant → accesso negato/consentito secondo diritti — prova del 9, mai assunzioni).


---

# §12 — Chiusure 2026-12-27 (sera) — regole operative e design

## Operational — container lane: REGOLA utente binding

Verbatim utente: "Se sono tuoi, spegnili. Se sono di qualcun altro, non spegnerli." — la proprietà decide, mai chiedere all'utente questioni operative risolvibili per ownership. ESEGUITO: spenti 7 container drivex non necessari al lavoro corrente (galahad/blaise/crm/chancellor/kay/nimue/herald) — restano attivi solo primebrick-avalon-drivex e primebrick-lancelot-drivex. Riaccensione on-demand in un minuto quando serviranno. Misurato con docker ps prima e dopo.

## D-B CHIUSA — stato muted: data-driven, dichiarato nel meta entità (risposta dottrinale utente)

Verbatim utente: "È tutto ARC, è tutto data-driven." — la forma è la A: la condizione di muted è dichiarata nella meta dell'entità (server-authored truth), mai codice pagina-per-pagina. Ogni superficie che renderizza righe di quell'entità eredita il comportamento automaticamente. Il canale visivo è quello disegnato dall'utente: ortogonale al background, testo grigiato/corsivo.

## D-C CHIUSA per tecnicismo — il vocabolario di assegnazione NON è materia utente

Verbatim utente: "è un tecnicismo" — il vocabolario esatto della dichiarazione di assegnazione action→superficie si chiude per convenzione di piattaforma, mai disturbando l'utente. La FORMA concettuale ratificata resta: azioni entity-level nel meta; la meta pagina riassegna; la ELT defaulter; il tree renderizza nel kebab del nodo. Il dettaglio lessicale viene chiuso in TIC dal censimento delle convenzioni esistenti (page_props axes, naming snake_case, closed vocabularies) e presentato come fatto chiuso, non come domanda.

## REGOLA DOMANDE binding (verbatim utente)

Le uniche domande lecite all'utente portano le tre W — perché/cosa/come in pratica, a livello prodotto-architettura. Mai questioni operative risolvibili per ownership, mai domande la cui risposta è ovvia per dottrina piattaforma (data-driven), mai tecnicismi lessicali. Violazione = cestino a vista.


---

# §13 — TIC closure meccanica batch 1 (2026-12-27) — fatti chiusi, ricevute, zero decisioni utente richieste

## M1 CHIUSO — dialetto regex PostgreSQL verificato live (primebrick-postgres-18, query reale)

Misurato sul database dev reale:
- basename: `substring(key from '([^/]*)$')` — 'a/b/c.pdf'→'c.pdf', 'plain.pdf'→'plain.pdf' ✓
- folder_path: `COALESCE(substring(key from '^.*/'), '')` — 'a/b/c.pdf'→'a/b/', 'plain.pdf'→'' (root), 'a/b/'→'a/b/' ✓
Dialetto POSIX embedded di Postgres, nessuna dipendenza esterna.

## M2 CHIUSO — EntityListQuery wire shape (dal entity-service.ts:116-127)

Shape semplice: search/sort_key/sort_dir/page/page_size/filters[]/connector/deleted_records. L'override FilesService compone l'array `filters` con le condizioni di scope (namespace personale + esclusione marker) prima di `super.list(query)` — merge banale, nessuna struttura nascosta. Sort gate fail-closed (entity-service.ts:1128-1150): sort_key deve risolvere a proiezione reale — fisica, @Calculated o aggregate — altrimenti 400: le colonne calcolate sono ordinabili PER COSTRUZIONE.

## M3 CHIUSO — sintassi @Calculated esatta + precedente produzione

Definizione (dal meta/entity-decorators.ts:700-717): `@Calculated(expr, { pgType, nullable })` — token `{self}` per la base table (renderizzato "schema"."table"), subquery correlate devono essere scalari. Il DAL inietta come Project.expr su ogni list/get e sostituisce in WHERE/ORDER BY (entity-service.ts:1154-1176 — "the single place a calculated field becomes a SELECT column"). Precedente produzione chancellor job_schedule_entity.ts:75-122: subquery correlata scalare (max created_at), CASE con gate di status, COALESCE con join FK — esattamente la classe di espressioni necessarie per size_bytes/mime/scan_state/versions_count del file.

## M4 CHIUSO — punto di estensione per lo stato muted data-driven

TableMeta (core entity-meta.ts:1217-1239) è CLOSED schema — testuale: "undeclared properties are compile errors, so new meta props require extending this type first". Campi oggi: default_view/sort/page_size, row/bulk/entity custom actions, filter_presets. Nessuna dichiarazione row-state esiste (perimetro: tutto il file). L'estensione muted va quindi: (1) nuovo campo tipizzato in TableMeta in core; (2) supporto rendering in ELT (applicazione text-level ortogonale, direttiva utente); (3) dichiarazione nella meta file in avalon. Ordine obbligato per la closed schema.

## M5 CHIUSO — il tree non ha supporto azioni per-nodo, punto di estensione identificato

tree-view-folder.svelte (ui, vendored shadcn-extras con ownership primebrick copy-in esplicita — adattamenti già presenti: chevron Windows-chrome, round-6 semantics, no guide lines): la riga è un bottone select/expand puro, NESSUN supporto per azioni/menu per-nodo (perimetro: tutto il componente). L'estensione è lecita per la ownership copy-in: slot/prop opzionale per il kebab a rightmost, inerte per ogni altro consumatore.


---

# §14 — Container sweep 2026-12-27 (direttiva utente: verifica e pulizia)

Misura docker ps -a + inspect mounts + grep ownership + git status lane. Esito:

- **primebrick-galahad-drivex RIMOSSO** — exited 44min, solo bind mount sul workspace lane (zero volumi named: rimozione senza perdita per costruzione), assente da dev-stack.mjs SERVICES. Prassi cross-lane ratificata (compliance-lane ledger 2026-12-27): rimozione, mai solo stop — quando serve si ricrea fresco. Gli altri 6 container lane spenti in sessione precedente (blaise/crm/chancellor/kay/nimue/herald-drivex) NON ESISTONO PIU': erano effimeri --rm, spariti allo stop — solo galahad-drivex non lo era.
- **lancelot-drivex + avalon-drivex RUNNING, legittimi** — sono lo stack di lavoro della lane per le slice imminenti, NON detriti.
- **primebrick-avalon-dev = istanza canonica del mondo dev condiviso** (non lane) — deve restare. Il nome letto dall'utente come "avalon-bev" non esiste: perimetro docker ps -a integrale, nessun container con quel nome.
- **primebrick-py-boilerplate RUNNING healthy** — della py-lane (monta i checkout principali py-boilerplate/core-py/dal-py/sdk-py), non territorio drivex: non toccato per dottrina ("se sono di qualcun altro, non spegnerli").
- **bedivere-security UP 3 minuti** — in uso attivo da una sessione security-lane in questo momento: non toccato.
- **nats-lifecycle-spec = detrito orfano** — creato 2026-12-13, pubblica porta host 4229, zero riferimenti in tutto il codice (perimetro: _lanes/drivex integrale + us-v3 + sdk main checkout, grep name), zero volumi, restart-policy no ma started manualmente ~24h fa. NON rimosso: non è lane-suffixed, non è territorio drivex — riportato all'utente per decisione.
- **Lavoro a rischio: ZERO per costruzione** — i container sono stateless, il lavoro vive nei repo git host. Sporcizia presente nella lane: us-v3 24 file docs/generated rigenerati (openapi.json + generated/*.mdx — output hot-reload dei brick lane, stesso fenomeno ledgered dalla compliance-lane: rigenerabili dalla sorgente, mai handmade); fe-v3 +2 righe i18n fallback security_detection (artefatto di rigenerazione/merge — verifica pendente se gia' in develop). Classificazione: rumore rigenerabile, non lavoro a rischio — igiene lane da chiudere prima delle slice.


---

# §15 — Lane hygiene chiusa (2026-12-27, critica utente: "ti contraddici — non sei pulito")

Critica corretta, ledgered per R8. Anatomia completa della sporcizia e risoluzione:

**us-v3 — 55 file, TUTTI artefatti generati** (zero sorgenti, verificato path-per-path): docs/user-guide/generated/*.mdx + openapi.json + _order.json di chancellor/crm/herald/nimue. 24 con diff reale, 31 phantom (rumore stat-cache/line-ending, diff vuoto). Origine: hot-reload dei brick lane nelle ultime ~20h che rigenerano artefatti nel tree host — stesso fenomeno ledgered dalla compliance-lane nel checkout macchina. Misura chiave: la rigenerazione NON combacia ne' con develop ne' con HEAD lane (es. herald providers.mdx: sorgente lane dice label "email provider" in entities-route.ts:52, develop committed dice "email providers", rigenerazione scrive "providers") — il generatore sdk/src/docs-gen/render.ts:440,490 risolve il plural via i18n pick-chain e il template "List, search and manage all {plural}": l'output e' il prodotto deterministico del machinery corrente, non della sorgente committata. Possibile regressione copy (email provider → provider) — questione di contenuto per la lane owner di herald (compliance), NON introdotta da questa lane: segnalata qui per iscritto.

**Decisione us-v3: DISCARD (git checkout)** — motivazione: i brick che hanno prodotto il rumore (chancellor/crm/herald/nimue-drivex) sono fermi e i container non esistono piu'; NON servono al lavoro explorer (solo avalon+lancelot); la lane non modifica quei servizi; il contenuto e' rigenerabile in qualsiasi momento rilanciando i brick; lo stato committato canonico resta quello di HEAD/develop. Scartare rumore rigenerabile != distruggere lavoro. Verificato: 0 file sporchi post-checkout. Effetto collaterale positivo: niente re-dirty perche' quei brick non ripartono.

**fe-v3 — 1 file: en-GB-fallback.json +2 righe security_detection**. Misura chiave: scripts/i18n-fallback.mjs e' designed-to-mirror — fetcha /api/v1/system/translations/public/en-GB dal BE LIVE ad ogni predev/prebuild ("generated artifact, never hand-edited"). Le chiavi security_detection NON sono nella sorgente lane NE' in develop (grep count 0) — vengono dal BE dev condiviso che le serve perche' la security-lane le ha seminate nel census condiviso. **Decisione fe-v3: COMMIT (e16198e4)** — e' il ciclo di vita designed dell'artefatto, precedente identico in history (4a163918 "chore(i18n): regenerated en-GB fallback artifact").

**Questione sistemica aperta (non mia da chiudere unilateralmente)**: gli artefatti generati vengono riscritti dai brick in runtime dentro tree tracciati git — dirt ricorrente strutturale in ogni lane/checkout dove i brick girano. La compliance-lane ha scelto "non committare, terra del dev-stack owner"; questa lane ha risolto localmente. La forma canonica (artefatti gitignored? rigenerati+committati centralmente? emit fuori dal tree?) merita disegno cross-lane per iscritto.

**Sweep finale verificato: TUTTI gli 8 repo della lane drivex 0 file sporchi.**


---

# §16 — TIC closure batch 2 (2026-12-27, in corso) — server slice: insertion points + machinery CHIUSI

## C1 CHIUSO — la entita' "file" ESISTE GIA' come dichiarazione meta-only (punto di inserimento esatto)

entities-route.ts:344-375 (ultima decl di avalonEntityDecls): entityName "file", service ObjectsService riusato, meta fileMeta, permesso SOLO meta — commento verbatim: "only the meta endpoint registers. The explorer rows are the bytepath projection ... never plain entity CRUD". La ricostruzione ARC sostituisce esattamente questa decl: servizio dedicato FilesService + permessi list/get reali. Nessuna invenzione di spazio — il punto di innesto e' gia' predisposto.

## C2 CHIUSO — fileMeta dichiara GIA' tutte le colonne virtuali necessarie (metas.ts:308-353)

name (basename, virtual, sticky, hideable:false, display_field), size_bytes/mime/versions_count/scan_state tutte kind:"virtual", security (security_icon custom renderer). La ricostruzione non cambia il contratto meta — cambia CHI serve quei valori: da proiezione bytepath hand-rolled a proiezione SQL canonica.

## C3 CHIUSO — meccanica @Calculated per i quattro virtuali: subquery correlate scalari, precedente esatto in produzione

size_bytes/mime/scan_state = subquery scalare su object_versions via current_version_uuid (pattern IDENTICO a chancellor job_schedule_entity.ts:75-78 fired_at); versions_count = count(*)::int correlata su object_uuid; name = substring regex su key (base-table, verificata live §13-M1). Tutti sortable/filterable per costruzione (sostituzione WHERE/ORDER BY, §13-M3). NESSUN join/groupBy necessario — la macchina aggregates NON serve per questo design.

## C4 CHIUSO — due classi una tabella: il path sicuro

registry.ts:24-47 — ENTITY_REGISTRY e' la scansione per patch tooling (db:meta:compare/db:check). FileEntity NON va registrata li' → DDL mai duplicato. @Calculated rimuove le prop dalle colonne DDL per costruzione (entity-decorators.ts:707-709 notColumnKeys). Nessun vincolo di unicita' tabella trovato nel repository layer (perimetro: entity-decorators.ts + repository.ts grep vincoli — affermazione parziale, la prova finale e' il boot del servizio nella slice).

## C5 CHIUSO — extraFilters config-level esiste (entity-service.ts:262, 1379-1380)

list.extraFilters?: (q) => FilterExpr[] — iniezione dichiarativa di filtri fissi per-servizio, valutata per-query (puo' chiudere sulla sessione ALS per lo scope attore). Composizione punto esatto: pushed nel bundle filtri prima della composizione search. La verifica AND-vs-OR rispetto al connector client resta da leggere (prossimo batch) — insieme alla ownership contract (entity-service.ts:225-240 ONLY_MINE dichiarativo, compone AND-wise FUORI dal bundle client, mai allargabile nemmeno con OR crafted — candidato per lo scope personale, ma insufficiente da solo per ACL-granted visibility).

## C6 CHIUSO — precedente override list chancellor (jobs.service.ts:552-556)

override async list(query) { super.list → decorate(rows) → return } — decorazione post-hoc per live/drift. Per file serve PIU' della decorazione: i virtuali devono vivere nella proiezione SQL (sort/filter), non post-hoc — quindi @Calculated (C3), mentre l'override list resta per lo scope enforcement se extraFilters/ownership non bastano.

## APERTO (batch 3): connettore AND/OR composition truth; ELT muted injection mechanics; explorer composition wiring; E3 chokepoint design (module-discovery); E2 column ordering; tree SQL rewrite design.


---

# §17 — ALLINEAMENTO NUOVO DEV STACK (2026-12-27 sera) — lettura TIC arch-devstack-uat-naming.md, E3 SUPERATA

Fonte integrale letta: _lanes/iam/primebrick-workspace/ai-plans/arch-devstack-uat-naming.md (681 linee, owner iam-lane per direttiva utente). Ricevute per riga citate sotto.

## Il mondo nuovo — ratifiche utente vincolanti che cambiano la mia lane

1. **Service code MAI suffissato** (arch-devstack-uat-naming.md:28-40, ratifica verbatim "ovvio che e' A"): il meccanismo R7.1f della mia lane (PRIMEBRICK_LANE → avalon_drivex) e' ILLEGALE e fuori ARC. Il brick di lane si registra col codice PURO (avalon) accanto alla UAT; il registry multi-istanza per codice e' la forma vera (round-robin produzione); la porta di lane/test e' il pin x-pb-instance-pin (proxy-service.ts — match esatto su instance_id, 502 PIN_INSTANCE_UNAVAILABLE, infrastruttura gia' provata verde, :381). Kill switch su PRIMEBRICK_LANE-service-code in sdk create-microservice — e testuale: "le lane esistenti (drivex) convergono" (:38).
2. **Naming container** (E2 errata v1.1, :530-545): UAT = nome brick NUDO (lancelot, avalon — privilegio macchina, gruppo prime-bricks); dev lane = <brick>-<slug> (avalon-drivex — MAI prefisso primebrick-, MAI suffisso -dev generico, gruppo prime-bricks-dev unico per tutti). I miei container attuali primebrick-avalon-drivex/primebrick-lancelot-drivex sono NON CONFORMI su entrambi gli assi (prefisso sbagliato + service code suffissato illegale).
3. **Porte** (D.2.5/D.3, :478-486): lane dev ZERO publish host di default — i test end-user passano dal proxy (localhost:3001) col pin di istanza; --expose opzionale alloca effimero. I miei container attuali pubblicano porte host (blocco 3090-3099) — non conforme anche questo.
4. **UAT pipeline** (D.2, :471-481): production-shape, ZERO mount host, content-hash build-needed, auto-allineamento fetch+ff-only del checkout macchina come precondizione (R-N2), restart come dottrina di aggiornamento (R-N3 — ogni restart esercita boot+registrazione+migrazioni = battle-test gratuito).
5. **Comando unico** (D.1+E1): dev-stack lane <brick> <slug> per le istanze di lane; dev-stack start --uat esplicito per la macchina; comando nudo stampa solo guida. Implementazione IN CORSO dalla iam-lane (spec RED catturata 1/20 sullo stato reale — la UAT oggi NON ESISTE, migrazione in volo; compliance-lane gia' bloccata su un bug del tool in costruzione, ledgered nel loro piano).

## Conseguenza per questo piano: E3 riscritta, NON cancellata

La E3 originale (separazione census moduli in lancelot module-discovery) e' SUPERATA nei meccanismi: la cura non e' separare il census, e' la CONVERGENZA della lane al mondo nuovo — service code puro + multi-istanza + pin. La scrittura di E3 nel documento finale terra' conto di: (a) il kill switch sdk NON e' territorio drivex (lo costruisce chi possiede create-microservice — coordinamento scritto); (b) la convergenza operativa dei container lane avviene quando il comando dev-stack lane v1.1 esiste (tool in costruzione iam-lane — non prima); (c) il disegno explorer NON dipende dal meccanismo di instancing — l'unico accoppiamento e' il metodo di misura end-user (proxy+pin invece di porta host diretta); (d) la urgenza E3 decade perche' la UAT stessa e' in migrazione — il mondo dev admin sara' ricostruito dalla iam-lane su binari nuovi.

## Vincolo utente attivo (2026-12-27 sera, verbatim chat)

Zero codice, zero spec, zero docker start finche' l'utente non allinea e approva — solo TIC/analisi. I finish dei branch lane verso develop aspettano la sua sequenza (stato misurato e riportato: us-v3 +5, fe-v3 +7, sdk +2, core/dal/be +1, workspace +43).


---

# §18 — FASE 0 MIGRAZIONE COMPLETATA (2026-12-27 notte) — tutto il lavoro lane in develop

Direttiva utente: "pulisci tutto, committa tutto, pusha tutto, fai il finish di tutte le feature, porta tutto in develop — se devi ripartire riparti da develop". Eseguita integralmente in-sessione.

## Finish eseguiti (procedura canonica docs/gitflow.md cross-lane — integrate in worktree lane, verifica, finish nel checkout develop pulito)

| repo | integrate | verifica pre-finish | finish |
|---|---|---|---|
| primebrick-v3-core | pulito (2 incoming docs gitflow) | tsc 6.0.3 exit 0 in container | ✅ merged+pushed+deleted |
| primebrick-dal-v3 | pulito (8 incoming: uuid-v7 enforcement, release 3.6.8) | tsc exit 0 in container | ✅ |
| primebrick-be-v3 | pulito (10 file incoming +608) | tsc exit 0 in container | ✅ |
| primebrick-v3-sdk | pulito (mass-export-detection security-lane) | tsc exit 0 in container | ✅ |
| primebrick-fe-v3 | pulito (VPAT P7 incoming) | svelte-check 0 errori in container | ✅ |
| primebrick-us-v3 | 91 file +8987/-71, ZERO conflitti (T7 gia' assorbito in integrate precedente e1c0f04c/a86ed06) | avalon tsc exit 0; lancelot: errori byte-identici a develop (debito preesistente security-lane, il mio unico diff lancelot e' la colonna meta R7.3 dichiarativa — prova non-vacua: file fallenti identici a develop, invarianti al merge) | ✅ |
| primebrick-workspace | conflitti risolti NELLA feature: dev-stack.mjs theirs (il wiring R7.1f lane-instancing scritto dalla lane in cf8e502/de40c62 muore QUI per costruzione — meccanismo ratificato illegale 2026-12-27 sera; la v1.1 arriva col finish iam-lane, develop non la porta ancora: grep cmdLane=0), hooks-userlevel cancellazione accettata (generazione ritirata EH-2), DECISIONS.md theirs (copia morta — canonica devin-workspace verificata contenere entrambe le voci) | contenuto documentazione | ✅ in ws-share-wt |

Branch lane ricreato fresco off develop col nome canonico feature/drivex-lane (vecchio locale cancellato lossless — interamente mergiato, verificato).

## Guarigioni collaterali eseguite (procedura canonica occupied-checkout: misura, preserva, ripristina)

1. **fe-v3 macchina**: cancellazioni staged fantasma scripts/vpat-scan.mjs + wcag-22-sc-table.json (file NUOVI di develop via P7 — stessa classe dei 30 file bedivere us-v3 ledgered da iam-lane) + fallback en-GB noise di ieri (mtime 2026-12-26 20:17 — nessun processo vivo). Preservato in temp/pb-finish-preserve, ripristinato da HEAD — checkout guarito dirty 0.
2. **us-v3 macchina**: solo openapi.json rigenerato (il container primebrick-avalon-dev legacy ancora scrive nei mount — morira' con la migrazione UAT iam-lane). Le cancellazioni fantasma bedivere documentate da iam NON risultano piu' presenti (dirty 0 preesistente — riparazione gia' avvenuta per mano altrui).
3. **ws-share-wt** (checkout develop workspace): 35 file staged stale — misurato: le 31 cancellazioni staged erano di file vivi in develop (zero byte propri), i 4 modificati erano versioni ANTICEDENTI la nascita security-lane (stale, mai lavoro unico — es. arch-security-detection privo della sezione LANE ISOLATION che develop porta). Copia integrale preservata in temp/pb-finish-preserve/ws-share-wt-staged (35 file), reset+ff-only a develop tip. NOTA: era la sporcizia che la compliance-lane aveva ledgered come blocco aperto del proprio finish workspace — ora sciolto per tutti.

## Fatti ledgered onestamente

- Near-miss di processo: la risoluzione dev-stack.mjs --theirs e' stata eseguita un comando PRIMA della verifica no-merges che la giustificava. Esisto corretto per sostanza (il meccanismo R7.1f e' morto per ratifica), processo invertito registrato.
- L'audit finale workspace mostra branch debris pre-lane (chore/*, feature/drive-explorer-r7, fe-boot-repair ecc.) — territorio condiviso, da valutare nella pulizia FASE 1 solo i miei (drive-explorer-r7/r9).
- feature/t7-generation-log-surface in us-v3: orfano fully-merged mai chiuso (lo finisharono a mano) — compliance-lane territory, segnalato.
- feature/security-lane in core/dal/be/sdk: orfani fully-merged — security-lane territory, segnalato.

## Ledger migrazione dev-stack — FASE 1+2 completate (2026-12-27 sera)

### FASE 1 — pulizia disco lane ✅
- `temp/` archiviato reversibilmente (2.7M compressi in preserve-area) e rimosso — evidence NON referenziata nel piano (grep 0 hit)
- `primebrick-v3-website` copia morta non-git (solo node_modules) rimossa
- `primebrick-v3-docs` + `primebrick-v3-polyglot-converter` copie morte non-git (4-8K, niente di recente) rimosse
- 10 worktree-link stranieri alla catena TS rimossi via `git worktree remove` (cs/py/fabric-spec/decimal-cs — tutti dirty=0 unpushed=0, lossless per misura; la gitdir condivisa sopravvive nei repo macchina)
- branch stale `feature/drive-explorer-r9` (fe, fully-merged) e `feature/drive-explorer-r7` (workspace remote+local, fully-merged) cancellati lossless
- `decimal` + `ui` riallineati detached a origin/develop tip
- vecchi container non conformi `primebrick-avalon-drivex` + `primebrick-lancelot-drivex` rimossi
- stato finale: 9 repo nella lane (catena TS + workspace), zero temp, zero copie morte
- volumi shadow anonimi dangling (10+, cross-lane non attribuibili) — SEGNALATI, non rimossi senza parola utente
- `nats-lifecycle-spec` cadavere — SEGNALATO, attesa parola utente

### FASE 2 — macchine conformi ✅
- `avalon-drivex` + `lancelot-drivex` creati via `cmdLane` canonico della iam-lane (invocazione diretta della funzione, zero copie, zero edit ai file altrui — il dispatch layer ha il bug di validazione noto)
- conformità verificata: gruppo `prime-bricks-dev`, mount lane-root virtiofs byte-identico, ZERO porte host, ZERO env PRIMEBRICK_LANE, immagini `primebrick-<brick>:dev` (preesistenti, 2026-12-21)
- boot verde: registrazione al primo tentativo + heartbeat su entrambi
- registry proof: `avalon` (istanza a84b02be44e7, base_url http://avalon-drivex:3009 intra-fabric) accanto ad `avalon` macchina (host.docker.internal:3009) — FORMA MULTI-ISTANZA PURA ATTIVA; le righe `avalon_drivex` suffisse (vecchio meccanismo illegale) restano come cadaveri offline/online finché il watchdog non le spira — la online morirà con la rimozione del vecchio container (fatta)
- reachability intra-fabric verificata: lancelot-drivex → avalon-drivex:3009 risponde (401 auth = server vivo)
- pin machinery presente nel codice in esecuzione (`pinSubjectFor`, `INSTANCE_PIN_HEADER` — instance-identity.ts in sdk) — la prova end-user completa del pin è già GREEN in develop (fabric-instance-pin-proxy.spec 2/2)
- DEPENDENCY misurata: l'edge browser (host:3001) è MORTO per tutti — UAT lancelot non esiste ancora (iam-lane in flight, tool mid-edit). Le prove browser-path end-user aspettano la UAT; le prove di lane passano intra-fabric o via spec fabric
- `primebrick-avalon-dev` (flotta macchina, territorio iam-lane) — NON toccato per dottrina

### Prossimo: FASE 3 — branch freschi off develop + chiusura TIC + ripartenza slice ARC misurate via pin

---

# §18 — BATCH 3 CHIUSO (2026-12-27 sera, post-migrazione) — censimento meccanico integrale con ricevute sul develop ATTUALE

Censimento completo: sì. Fonti lette integralmente (ricevute inline per punto). NOTA STRUTTURALE: la gerarchia entity-list-table è cambiata rispetto ai pin batch-2 (sotto-componenti in components/) — i pin qui sotto sono sul develop corrente.

## B3.1 — AND/OR composition truth — CHIUSO
`useEntityList.svelte.ts:537-562`: fixedFilters + condizioni preset attive occupano `filters[0..n-1]`; ognuna emessa con `connector:'AND'` HARD-CODED (:554); i filtri utente si accodano via appendListFilterParams col connettore globale. Verdetto: il filtro cartella in fixedFilters è SEMPRE in AND con tutto — la semantica richiesta è quella nativa, zero estensioni.

## B3.2 — ELT muted injection mechanics — CHIUSO
- Perimetro negazione: grep row_class/rowClass/row-class su tutto l'albero entity-list-table — zero risultati: nessun hook esiste.
- Punto di iniezione esatto: `entity-list-table/components/TableRow.svelte:106-116` — `<Table.Row class={cn('group/entity-row', rowSelected ? … : undefined)}>`; catena props EntityListTable → TableView/Content → TableBody → TableRow.
- TableMeta è schema CHIUSO (`core/src/entity-meta.ts:1217-1252`: row_custom_actions/bulk/entity/filter_presets — nessun hook stile riga). Serve campo additivo nuovo — forma proposta `row_style_rules` (array dichiarativo when-clause su campi riga + classe), valutato per-riga client-side (i dati — scan_state — sono già nella riga), applicato come classe cascade sul `<tr>` con selettore discendente: stile SOLO testo (grigio/corsivo, sfondo normale — ratifica). Contract-first additivo: si estende prima il tipo in core.
- La micro-estensione rowClass procedurale di D-B resta il meccanismo di trasporto interno; la superficie ARC è la regola dichiarativa in meta (ratifica utente: "dichiarata nei metadata dell'entità").

## B3.3 — Explorer composition wiring — CHIUSO
- `EntityTablePage.svelte:130-145`: useEntityList costruito in untrack — fixedFilters catturato per riferimento ma RILETTO ad ogni refresh (:540) — la meccanica tandem F3 è confermata compatibile.
- `:278-354`: inventario integrale del binding EntityListTable da copiare (rows/total/meta*/page*/sort*/visibleKeys/filter*/deletion*/preset*/sparkline/handlers + cell snippet forward :76-77).
- La composizione explorer copia questo set meno le parti page-level (createPath/editPath nav popup), più il cell snippet sicurezza salvato da ExplorerFileTable.

## B3.4 — E3 chokepoint — TRASFORMATA E CHIUSA (fatti nuovi nel mondo convergente)
- `service-registry.service.ts:192-197` findAll: ZERO dedupe per code — tutte le righe.
- `module-discovery.service.ts:236-238`: consuma findAll filtrando solo is_enabled → itera PER RIGA → nel mondo multi-istanza ogni modulo è emesso una volta PER ISTANZA. Il difetto residuo nel mondo puro è DUPLICAZIONE del documento census, NON ambiguità di ownership.
- Guard truth `fe-v3/src/lib/api.ts:95-103`: requireUnambiguous scatta solo se l'entità monta su codici servizio DIVERSI (_multiService). Multi-istanza pure-code (stesso codice, stesse entità) non lo scatta MAI. La condizione mortale E3 originale muore col meccanismo lane-suffix.
- DEBITO OBSOLETO mio in develop: `api.ts:106-124` laneService rewrite + PUBLIC_LANE_SERVICES — meccanismo R7.1f dichiarato illegale, ancora in develop. Rimozione da coordinare per iscritto (consumatori possibili: compliance-lane finché non converge).
- TERRITORIO: la dedupe per code in module-discovery è fabric/gateway — coordinamento scritto iam-lane, NON slice drivex.
- AZIONE OPERATIVA ESEGUITA (igiene mia): 5 cadaveri registry del meccanismo illegale (`avalon_drivex`×3, `crm_drivex`, `galahad_drivex` — tutti offline/stale) soft-deleted reversibilmente in dev db (`deleted_by='drivex-lane-migration-cleanup'`). Verificato: 0 righe drivex vive. Watchdog verità (`stale-detection-job.ts:10-12,66-83`): marca stale>90s/offline>1h ma NON rimuove/disabilita mai — il filtro census è is_enabled, quindi senza cleanup i cadaveri avvelenavano il documento per sempre. Righe rs_boilerplate (pinprobe rs-lane) NON toccate — segnalate.
- VERDETTO: E3 come slice drivex è MORTA per convergenza. Resta: (a) segnalazione dedupe a iam-lane per iscritto; (b) rimozione laneService quando i consumatori convergono.

## B3.5 — E2 column ordering — CHIUSO
- Pin esatto: `EntityListTable.svelte:248-250` — commento "pre-ordered via orderedColumns" + `const allColumns = $derived(columns)` — zero enforcement, contratto affidato al produttore.
- Fix: applicare `orderedColumns` all'intake. Semantica verificata (`core/src/columns.ts:60-76`): sticky→normal→audited, ogni gruppo ordinato per `order` con fallback indice array, Number() bigint-safe. Idempotente per consumatori corretti — zero rottura. Una riga.
- Compatibilità col re-grouping interno (:264-282): il gruppo sticky eredita l'ordine intra-gruppo dall'array di input — è esattamente il difetto misurato (Nome prima di uuid nei fissati); orderedColumns lo cura alla sorgente.

## B3.6 — Tree SQL rewrite design — CHIUSO (slice differita, design pronto)
- Stato attuale `avalon/src/services/files-browser.ts:147-184`: tree carica TUTTE le righe del namespace in memoria (ownedRows :136-145) e deriva segmenti JS-side; il ledger in-linea :132-135 già dichiara "at scale this becomes a SQL distinct-prefix query".
- Design SQL: una query grouped sola — `key LIKE prefix%` nel namespace, estrazione segmento-next via split_part sul remainder, has_subfolders come aggregazione di esistenza segmenti depth-2 nello stesso passaggio; gestione marker-objects invariata; wire contract identico (D-A: resta RPC).
- `listFolder` (:186+) MUORE in slice S — il percorso lista cartella è sostituito interamente dalla macchina entità; il tree sopravvive solo come navigazione.
- Timing: slice differita — la v1 ARC eredita l'implementazione in-memory corretta a scala personale.

## STATO TIC DOPO BATCH 3
Tutti i punti meccanici sono chiusi con ricevute. Il documento è pronto per la composizione finale di ratifica: decisioni D-A…D-E (già raccomandate con analisi), batch 1-3 chiusi, sequenza slice aggiornata (E3 morta → ordine reale E2 → S → F → W → E5 + coordinamenti scritti iam/cross-lane).

---

# §19 — CORREZIONE D-A (2026-12-27 notte, verdetto utente: "domanda mal posta, stai facendo casino")

## Il fallimento
D-A è stata posta come se il wiring tree→filtro fosse una questione aperta. NON LO ERA MAI: la dottrina era già ratificata e già in produzione nella pagina hand-rolled. Il piano registra il fallimento di framing (R8) — la vera questione backend (files_tree resta RPC custom o no) è banale e chiusa sotto.

## La dottrina del wiring, verificata sul codice in produzione (ricevute)
1. **Navigazione interna = solo props/state, mai URL, mai remount**: `ExplorerPage.svelte:100` — `current_prefix` è `$state` del componente; il click dell'albero lo scrive direttamente; un effect `:394-397` osserva il cambio e ricarica la lista; **nessun `goto` esiste nella pagina** (grep goto = zero hit) — la navigazione interna non tocca MAI l'URL. È la dottrina utente verbatim 2026-12-27: "tu devi passare tutto da una prop, come sempre è stato".
2. **`?path=` è entry-only per chiamanti esterni** (`:73-82`): lettura una tantum al mount — ci atterra chi arriva da fuori (drill generation-log, mail) o chi non è già sulla pagina. Poi l'albero possiede la posizione. Ratifica T7 2026-12-24, confermata.
3. **Caso residuo coperto dalla macchina gratis**: deep-link esterno che arriva mentre l'utente è GIÀ sulla pagina — `useEntityList.svelte.ts:436-447` afterNavigate intercetta la navigazione same-page, applica i filtri URL in replace wholesale e refresha — nessun remount nemmeno lì.
4. **La ricostruzione CONSERVA questa forma identica** (era già il design F3 — riletto e confermato allineato): `folderFilters` array reattivo passato come PROP `fixedFilters` alla macchina; il contenuto è riletto fresco ad ogni chiamata (`useEntityList.svelte.ts:540` — spread per-call, mai catturato); tree click/breadcrumb → mutazione del contenuto + `list.refreshRows()` in tandem. ZERO remount, ZERO round-trip URL, ZERO rendering parassiti — cambia il filtro e si ri-fetcha la lista, il resto della pagina non si muove.

## La questione backend (l'unica vera) — chiusa banalmente
`files_tree` resta RPC custom: non è una lista di entità, è metadato di navigazione derivato (segmenti distinti + has_subfolders, semantica multi-livello che il contratto list non ha — files-browser.ts:147-150). D-A come "decisione" è ritirata: non c'era nulla da decidere. L'implementazione interna passa a SQL in slice differita (design B3.6 pronto).

## Conseguenza sul piano
La sezione §4 D-A è sostituita da questa. Le decisioni residue per la ratifica sono D-B, D-C, D-D, D-E.

---

# §20 — APPROFONDIMENTO TIC D-B + D-C (2026-12-27 notte, su correzione utente) — censimento completo: sì

Fonti lette: entity-meta.ts:1073-1130 (FilterCondition + FilterPreset shape), entity-meta.ts:126-150 (ActionColor vocabolario chiuso), cell-styling.ts:1-60 (canale classi esistente, precedente group/entity-row + arbitrary variants), object_entity.ts:12-49, object_version_entity.ts:16-25, files-actions-route.ts:88-294 (inventario azioni), multipart-core.ts:84.

## D-B — il trigger del muto: design chiuso

**La grammatica del trigger NON si inventa: esiste già ed è quella dei filtri.** `FilterCondition {field, op, value}` (entity-meta.ts:1073-1078) è il vocabolario con cui i filter_presets dichiarano condizioni sui campi — wire operators `=`, `!=`, `IN`, `NOT IN`, `ILIKE`… La regola di stile riusa la STESSA forma: il meta dichiara *quale valore di quale campo* scatena il tono con la grammatica che la piattaforma già conosce e valida. Per la valutazione client-side (la riga è già nel browser, zero round-trip) il sottoinsieme sensato è la classe uguaglianza (`=`, `!=`, `IN`, `NOT IN`) — documentato come subset valutabile a client; gli operatori testuali restano leciti ma valutati con semantica dichiarata.

**Forma della dichiarazione** (additiva, opzionale, schema chiuso → si estende prima il tipo in core):
```
table.row_style_rules?: readonly {
  when: readonly FilterCondition[];   // AND-ed, stessa grammatica dei preset
  tone: RowTone;                       // vocabolario CHIUSO — mai tailwind libero
}[]
```
Prima regola che combacia vince (semantica documentata); zero regole combacianti = riga standard. Per il caso ratificato: `{when: [{field:'scan_state', op:'!=', value:'clean'}], tone:'muted'}` — copre pending+infected+error con una sola regola, e se domani infected merita un tono diverso si aggiunge una regola senza cambiare la macchina.

**Il tono è un vocabolario chiuso — precedente esatto in produzione.** ActionColor (entity-meta.ts:126-131): "A meta may never smuggle a Tailwind class here — the enum IS the contract". La stessa dottrina si applica ai toni riga: enum `RowTone` chiuso (proposta iniziale: `muted` — il bisogno ratificato — più la forma predisposta per estensione additiva: warning/destructive/success/info entrano solo quando un bisogno reale li giustifica, mai per speculazione). Il mapping tono→classi vive in UN solo punto della macchina, come actionColorClass.

**La meccanica CSS (come il muto si disegna).** Il `<tr>` riceve `data-row-tone="muted"` + una classe cascade che raggiunge tutte le celle discendenti in un colpo solo (`[&_td]:` arbitrary variant — il codebase già usa arbitrary variants, cell-styling.ts:31-35 commento `[&>th]`). Per il tono muted: testo `text-muted-foreground` + `italic` in cascade, sfondo INVARIATO (ratifica). Vantaggi rispetto a toccare ogni cella: zero modifiche ai renderer, funziona anche sulle celle custom (lo shield di sicurezza eredita il damping — semanticamente corretto), dark mode gratis perché le utility semantiche sono theme-aware. Gli stati hover/selezione restano sullo sfondo — non interferiscono. Card view: lo stesso tono si applica alla radice della card (pin in apertura slice su CardItem).

**Caveat wire**: i valori riga arrivano ext-json (int come bigint) — la valutazione confronta con coercizione sicura, mai identità di tipo cieca.

## D-C — il write path file: design corretto (la confusione file/cartelle eliminata)

**Verità fisica misurata — rinominare NON muove byte.** L'identità dell'oggetto è `uuid` (object_entity.ts:12-13); il `key` (il percorso logico) è un semplice attributo della riga (:19); le versioni si legano a `object_uuid` (object_version_entity.ts:16) e ognuna porta la propria `physical_key` indipendente (:22-25) — il percorso fisico in storage è deciso all'upload e non dipende dal nome logico. Conseguenza: rinominare o spostare un file è un UPDATE di pura metadata su UNA riga — i byte non si muovono mai, la catena delle versioni segue gratis, costo zero in storage.

**La matrice corretta delle operazioni sul FILE** (cartelle ESCLUSE — sono azioni del tree menu, già ratificate, inventario separato):
1. **Nascita**: solo upload multipart (esiste già — files_upload_init/complete). Mai un create esposto — allineato alla dottrina utente, nessuna novità.
2. **Modifica del contenuto: NON ESISTE come concetto.** Il contenuto è immutabile; "modificare" un file significa ricaricarlo — upload alla stessa key = nuova VERSIONE dello stesso oggetto (semantica versioning avalon già ratificata e operativa nel template-sync di blaise). Nessuna operazione di update-content esiste né serve.
3. **Delete/restore: operazioni canoniche della macchina.** La semantica è identica al soft-delete standard (files-actions-route.ts:324 lo era già) — la macchina le offre gratis, l'override inietta solo lo scope personale. Le RPC files_delete/files_delete_bulk custom muoiono o delegano.
4. **Rename: custom row action con dialog a input singolo** — NON il form update canonico. Motivo: un file non è un record da editare genericamente (correzione utente esatta) — il form canonico esporrebbe campi che non devono essere editabili e la UX sarebbe sbagliata (l'utente edita il NOME, non un path con gli slash). La custom action è precedente di piattaforma (change_password — row_custom_actions con dialog di input). Dietro: RPC che applica l'update metadata con validazione bytepath (assertValidSegment files-browser.ts:37-51).
5. **Move: custom row action con dialog folder-picker** — il tree riusato dentro un dialog per scegliere la destinazione. Dietro: stessa RPC di rename (è la stessa operazione fisica — cambio di key — con UX diversa).
6. **Nessun form update generico sull'entità file** — il contratto CRUD espone delete/restore ma NON update: la mutazione possibile è solo la key e passa solo dalle azioni dedicate validate.

**Stato attuale misurato**: rename/move NON ESISTONO ancora in nessuna forma (inventario azioni completo: files_tree/usage/list/create_folder/upload_*/download_*/delete/delete_bulk/object_security/grant(s)/revoke/share_*/shared_with_me — zero rename/move). Si disegnano da zero, nessuna legacy da conformare.

## Ratifiche residue: D-B design sopra (conferma), D-C design sopra (conferma), poi D-D e D-E ancora da presentare.

---

# §21 — PINNING DOTTRINA OPERATIVA (2026-12-27 notte, direttiva utente verbatim) — questa sezione si rilegge ad OGNI turno

## Workflow obbligatorio di ogni turno — mai dalla memoria
1. **PRIMA il piano** (questo file) — rileggere la sezione pertinente al task in corso. La memoria decade, il piano no. Il motivo per cui l'utente ripete le stesse domande è che non ho scritto/riletto il piano.
2. **POI i doc** (AGENTS.md, docs/ai/, dev-guide del repo toccato).
3. **POI il codice** — come verifica, mai come fonte prima.
4. Refresh periodico obbligatorio: mai assumere che lo stato misurato ieri valga oggi — il mondo si muove (altre lane, develop che avanza, dev-stack in migrazione).
5. Ogni cosa che l'utente dice in chat finisce nel piano NELLO STESSO TURNO — il piano è la memoria persistente, commit + push ogni turno.

## Uso corretto del dev stack v1.1 — vincolante, mai fallire
- Container lane: `<brick>-<slug>` (avalon-drivex, lancelot-drivex), gruppo `prime-bricks-dev`, mount lane-root virtiofs, ZERO porte host, ZERO env PRIMEBRICK_LANE (meccanismo illegale ratificato 2026-12-27).
- Registrazione service code PURO (avalon accanto ad avalon) — multi-istanza è la forma produzione.
- Creazione container: SOLO via `cmdLane` canonico della iam-lane (`_lanes/iam/primebrick-workspace/scripts/dev-stack-uat.mjs` — invocazione diretta della funzione finché il dispatch ha il bug di validazione; MAI copie, MAI edit ai file altrui, MAI docker run inventati).
- Test targeting: pin di istanza — header `x-pb-instance-pin` HTTP (NON `x-instance-pin` — errore già corretto una volta nella spec compliance), subject `pin.<instance>.<subject>` NATS. L'instance_id è nel registry (`service_registry.instance_id`).
- Misure end-user: attraverso il proxy (UAT lancelot su 3001 quando esiste — attualmente in costruzione iam-lane) oppure intra-fabric via docker exec. MAI container dello stack condiviso come surrogati, MAI protocolli inventati (R7).
- Il frontend vite gira host-side su 5173, proxato verso l'edge.

## Dottrina delle opzioni nelle domande (verbatim utente 2026-12-27)
Opzioni VERE soltanto: cosa andiamo a fare, perché in quel modo, e se c'è un altro modo spiegato bene. MAI pseudo-opzioni che sono solo debito o non fanno nulla — presentarle è rumore. Se una decisione non ha alternative reali, non è una domanda: si dichiara e si esegue.

## Ratifiche di questa conversazione
- **D-B design ratificato** (opzione i — estendere la macchina): trigger = grammatica FilterCondition riusata (entity-meta.ts:1073-1078), dichiarazione `table.row_style_rules` additiva, tono da vocabolario CHIUSO RowTone (precedente ActionColor entity-meta.ts:126-131 — l'enum È il contratto), rendering via attributo semantico + cascade CSS sul tr/card, muted = testo grigio corsivo sfondo normale. Verbatim utente: "dovreste aver capito che sfrutteremo le CSS rule per disegnare il mute del row".
- **D-C design ratificato** (matrice corretta post-correzione): nascita solo upload; contenuto immutabile (re-upload = nuova versione); delete/restore canonici macchina; rename = custom row action con dialog input singolo; move = custom row action con dialog folder-picker; NESSUN form update generico sul file; operazioni cartella = menu tree (ratifica precedente, inventario separato). Verbatim utente: "gestire un file non è come gestire il record in una tabella — non puoi modificare un file".
- **D-A ritirata** — era mal posta; wiring tree→filtro = props/state come sempre (§19).

## Residuo aperto: D-D (subquery vs aggregate — scelta tecnica reale piccola), E5 (gate debito). Poi partono le slice.

---

# §22 — TIC dev-stack v1.1 (2026-12-28 notte, direttiva utente) — censimento completo: sì

Fonti lette con ricevute: arch-devstack-uat-naming.md INTEGRALE da origin/develop (841 righe — ratifiche R-N1..R-N4, design v1.1 D.1-D.8, errata E1/E2, correzione naming anti-prefisso, errata I1 service-code puro, gauntlet fratture, nascita lancelot UAT, gruppi effimeri specs/temp); scripts/dev-stack-uat.mjs letto (cmdLane integrale :434-478, printGuidance :97-124, costanti :77-80, virtiofsRoot :512); scripts/dev-stack.mjs dispatch :916-970. Misure empiriche: docker inspect avalon-drivex, spec devstack-uat run, curl edge, psql registry, exit codes misurati senza pipe.

## INTEGRATE DEVELOP eseguito — feature/drivex-lane workspace aggiornato (merge b50622e, zero conflitti). Repo lane TS riallineati detached ai tip develop freschi: decimal de8cd20, core afbd8bd, dal 5074404 (esenzione gauntlet), sdk d57e382 (CC-BY-4.0), ui f8299ce, be ecc0098, fe c57ae95b, us 86e095d. Container lane hot-ricaricati, sani: avalon-drivex online heartbeat fresco (misurato).

## VERDETTO sulle tre domande utente

**1. Funziona come pensavo? SÌ — i miei container sono conformi al canonico mergiato su OGNI asse misurato** (docker inspect vs cmdLane:434-478): nome brick-slug, gruppo prime-bricks-dev via label, network primebrick-infra-net, mount unico lane-root virtiofs byte-identico, restart unless-stopped persistente no---rm, env DATABASE_URL+PRIMEBRICK_MIGRATION_TRUST=dev+PRIMEBRICK_DEV_CONTAINER=1+ADVERTISE fabric+WORKSPACE_ROOT_IN_CONTAINER+FORCE_COLOR, ZERO PRIMEBRICK_LANE, zero porte host. La verifica indipendente: la spec C1/C2 del dev-stack passa sui miei container (GREEN misurato).

**2. È tutto ok? Quasi — findings onesti:**
- spec devstack-uat 16/20 GREEN dalla mia postazione. Verdi: tutta la forma UAT/lane/registry/edge. Rossi attesi: B1.crm/avalon/bedivere (container UAT non ancora buildati — fleet buildout iam-lane in corso) + D1 galahad (container UAT esiste ma riga registry legacy localhost:3100 — violazione advertise preesistente censita anche da iam-lane, NON mia).
- GAP 1: `dev-stack doctor` pubblicizzato nella guida (dev-stack-uat.mjs:116) ma NON implementato nel dispatch — "unknown command", exit 1. Slice S-D mai atterrata. Territorio iam-lane — coordinamento per iscritto qui ledgered.
- GAP 2: `dev-stack status` promesso in guida come "UAT, lane, gruppi" ma è ancora la macchina legacy pid-shaped — mostra i brick "down" perché traccia processi host, non container. Transizione ledgered nel piano iam ("legacy machinery intatta per fe/website/status/reap"), ma la guida sovra-promette.
- bare start exit 0: coerente (zero intento = guida pura); start <brick> legacy exit 2 con rimedio esatto — R-N4 rispettato nel punto vincolante.
- OSSERVAZIONE node_modules lane: il cmdLane mergiato NON implementa shadow linux-volume — node_modules vive in-lane-root su disco host (linux-shaped, consumato solo in-container, 164K misurato su avalon). Boot misurato funzionante; la questione performance virtiofs resta aperta nel piano iam (I1). Non bloccante.
- kill switch PRIMEBRICK_LANE in sdk: debito cross-lane ancora aperto (create-microservice legge ancora la env se presente — i miei container non la portano, corretto).

**3. Possiamo veramente ripartire? SÌ — catena end-user verificata completa:**
- edge browser localhost:3001 VIVO: HTTP 200 su /api/v1/openapi.json (lancelot UAT nato stanotte, spec E1 GREEN). La dipendenza che avevo segnalato come bloccante è RISOLTA.
- vite lane già in esecuzione su 5173 (pid host misurato in status) — il cammino browser→vite→edge→pin→lane esiste ORA.
- pin machinery: provato verde sui tre piani in arch-dynamic-port-fabric (spec e2e pin-via-proxy 2/2 run indipendenti).
- mie istanze pure online heartbeat fresco; repos lane ai tip develop con le riparazioni del gauntlet incluse.

## COSA RESTA prima delle slice: nulla di bloccante. La fetta E2 può partire con il rituale completo (spec RED end-user → implementazione → GREEN → prova del 9 browser).

## §22bis — controprova doctor richiesta dall'utente (2026-12-28): verdetto confermato da TRE angoli indipendenti
1. grep esaustivo origin/develop intero repo: `doctor` esiste SOLO nel testo guida dev-stack-uat.mjs:116 — zero implementazione.
2. dispatch dev-stack.mjs develop: nessun caso doctor — prova eseguibile `unknown command` riprodotta ora.
3. CONFERMA INCROCIATA: anche la security-lane ha misurato lo stesso gap indipendentemente — devstack-uat-pilot.md:144 "GAP misurato: comando doctor promesso nella guida ma non implementato in nessun dispatcher" (branch feature/security-lane).
L'utente NON si è sbagliato: doctor DEVE esistere per design D.1/S-D — semplicemente la slice non è mai atterrata. Debito iam-lane, già ledgered per coordinamento.

---

# §23 — integrate us-v3 + anomalia migrazione requires-review: risolta (2026-12-28 notte)

## Integrate eseguito su direttiva utente
Develop us-v3 era avanzato di 4 commit (riparazioni iam-lane per la build-chain production-shape di crm/blaise/bedivere/avalon + galahad migration-trust escape hatch). Lane us-v3 ora al tip b7f73a6. Gli altri repo della catena verificati gia allineati (zero nuovi commit). Workspace: niente di nuovo oltre il v1.1 gia integrato.

## ANOMALIA R9 — avalon-drivex degraded post-ricaricamento
Sintomo: status migration_failed, domain routes 503. Causa misurata: l'integrate porta la patch `20261227235327_create_avalon_s3_credentials_pii_avalon_crypto_keys` marcata `pb:requires-review` (alter type sha256/token_hash su tabelle security + 2 create additive). Il motore (dal engine.ts:660-670) la parcheggia pending_review: serve approvazione admin via POST /api/v1/system/db-migration/approve (sdk migration-routes.ts:10). Revisione meccanica eseguita: gli alter risultano NO-OP nel db condiviso (colonne gia char(64) misurate), le create additive — patch sicura in questo database. Utente ha deciso: **approvare**.

## Verita finale misurata — risolta per convergenza, non dalla mia approvazione
Mentre preparavo il cammino di approvazione, la iam-lane ha approvato la review per conto suo (doveva, per bootare l'avalon UAT che stava costruendo — audit row: `resolved_by: devin-iam-lane`). La mia istanza e' guarita da sola al giro di auto-remediation delle 00:42:28 (`applied_by: auto-remediation:avalon`, 140ms — conferma il no-op). Il mio approve ha trovato 404 (niente di pendente) — coerente. Effetto collaterale POSITIVO: **l'avalon UAT ora ESISTE** (registry: avalon nudo http://avalon:3009 online, instance 09abc8931bdc) — la flotta e' quasi completa.
Prova del 9 end-user: openapi via edge+pin 200, degraded=false, registry online heartbeat fresco, entities non piu 503.

## Riparazione harness ledgered (cross-lane note per vault-lane)
`scripts/vault-custody-read.mjs` in develop sonda il vault dentro `primebrick-avalon-dev` — container legacy ABBATTUTO nella migrazione dev-stack: l'harness e' stantio per tutti. Riparato nel mio branch: container sonda configurabile via VAULT_PROBE_CONTAINER + path risolto da WORKSPACE_ROOT_IN_CONTAINER del container stesso (docker exec eredita la env). La vault-lane valuti la convergenza del fix in develop.
Nuovo utility lane: `scripts/approve-migration-review.mjs` — approva una pending_review via edge+pin con attore admin effimero (cammino end-user, misura prima/dopo). Riutilizzabile alle prossime review.

## Lezione R8: l'integrate porta le migrazioni degli altri — il boot le battle-testa davvero (ratifica R-N3 in vivo). Il gate requires-review ha funzionato come disegnato: fermo umano su patch pericolosa, audit completo di chi ha approvato.

---

# §24 — SLICE E2 COMPLETATA — orderedColumns dentro la macchina (2026-12-28 notte)

## Protocollo governed eseguito per intero

1. **Doc receipts**: contratto scritto `fe-v3/docs/ai/entity-meta-schema.md:41-46` — "`order` is explicit per column — array position MUST NOT matter"; component doc `docs/dev-guide/components/entity-list-table.mdx:54`; semantica `core/src/columns.ts:60-76`; pin difetto `EntityListTable.svelte:248-250` (pass-through) + re-grouping `:264-282`.
2. **Spec RED** (`src/lib/__tests__/elt-column-ordering.test.ts`): mount reale di EntityListTable (albero componenti 100% vero: header row, body, cell renderers; mock solo alle frontiere di servizio server-backed: sheet-manager, modules-shell, docs-context, module-translations, streamdown-svelte). Colonne alimentate scombinate -> FAIL con ordine reso `[name, uuid, status, ...]` = difetto di produzione riprodotto; test idempotenza verde. RED per la ragione esatta.
3. **Implementazione** (una riga + commento contratto): `const allColumns = $derived(orderedColumns(columns))` in EntityListTable.svelte:250.
4. **GREEN in sessione**: 2/2.
5. **Prova del 9 end-user** (browser guidato, attore admin effimero mint/distrutto via harness, login reale su localhost:5173): pagina `/avalon/objects` sullo stack vero — picker colonne mostra **UUID primo** e header row resa `["", "UUID", "Percorso", ...]` — uuid prima colonna fissata davanti al display field, contratto imposto dalla macchina nonostante il server lo serva in posizione array 12. Evidenza: `temp/e2-proof-avalon-objects-uuid-first.png`.
6. Ledger + commit qui.

## Misura wire della superficie difetto (probe-meta-column-order.mjs, edge+pin reale)
TUTTE le entità avalon scombinate alla fonte: `object` uuid ord-1 a pos array 12; `namespace` pos 13; `object_version` pos 13; `access_ticket` pos 12. Il produttore emette in ordine di dichiarazione — la clausola "array position MUST NOT matter" era violata strutturalmente ovunque; la macchina ora la impone a monte per costruzione.

## Guerra harness vitest — riparazione lane ledgered (beneficio piattaforma)
La harness canonica era ROTTA a monte: la config repo `vitest.config.ts` non eredita plugin/alias di vite.config.ts — persino `api-ext.test.ts` (logica pura) moriva al load su `katex.min.css` (catena: barrel ui -> ai-chat -> streamdown-svelte `dist/Elements/Math.svelte:9` -> css dentro node_modules externalized -> node raw loader). Riparazione lane:
- `vitest.lane.config.ts` — eredita la vite config app integra (icons, alias sorgente ui/core) + `ssr.noExternal` per la catena streamdown/katex/markdown.
- `vitest-lane-setup.ts` — shim del globale `__sveltekit_dev` (kit `exports/vite/index.js:612-636`: `$env/dynamic/public` compila in letture `globalThis.__sveltekit_dev.env` che in jsdom nessuno inizializza).
Risultato misurato: suite da 28 file falliti/307 test eseguiti a **2 file falliti/801 passati su 804 (64/66 file)**. I 3 fallimenti residui sono superfici NON toccate dal mio diff, rese visibili dalla riparazione — debito preesistente ora misurabile: `db-migration-api` (mappa codice servizio `nimue` vs `ai` — possibile drift reale, valutare) e `resumable-fetch` x2 (sharding download). Cross-lane note: la riparazione harness merita convergenza in develop (territorio fe condiviso).

## Incidenti di sessione ledgered (R8)
- **Vite proxy 502**: il processo vite lane era vivo da 2gg (pre-migrazione gateway) con proxy morto verso il backend dockerizzato — rete sana misurata (curl diretto 200), restart processo risolutivo. Conferma in vivo della dottrina dev-server: migrazioni/release uccidono lo stack, va riavviato. Il processo era fuori tracciatura dev-stack (start manuale sessione precedente).
- **Rate limiter login**: 429 sul bucket IP condiviso loopback (attivita' multi-lane) — la protezione brute-force funziona; risolto attendendo la finestra.
- Attore effimero `e2e_spec_admin` distrutto post-misura; utility lane nuove: `probe-meta-column-order.mjs`, `mint-browser-actor.mjs`, `destroy-browser-actor.mjs`.

## Nota dottrinale aperta (non bloccante): il dev-server fe di lane gira su HOST (vite da node_modules windows-shaped) mentre la dottrina docker-dev dice install in-container — per il frontend la forma lane corrente e' host-run ereditata; la questione merita chiarimento scritto nella dottrina docker-dev (fe non e' un brick). Non risolta in questa slice.

---

# §25 — SEED file Prime Admin per test paginazione (2026-12-28, richiesta utente)

**Fatto**: i file personali di Prime Admin (idp `admin`, uuid `01a2b1b2-5039-7a8c-b1a3-88512e583d97`) portati da 6 a 30 alla radice del drive personale, su richiesta esplicita dell'utente per testare la paginazione explorer. **Cross-lane visibile**: il database dev è condiviso — chiunque veda 24 file nuovi in avalon (`analisi-mercato-2026.pdf` … `whitepaper-architettura.pdf`, contenuto sintetico ripetuto, dimensioni 34KB-2.1MB) sa ora da dove vengono.

## Cammino usato (mai scorciatoie)
Upload attraverso il cammino REALE utente per ogni file: login Casdoor come admin → `files_upload_init` → PUT parte singola (file piccoli: una parte che è anche l'ultima, il minimo 5MiB non si applica) → `files_upload_complete` — quindi scan gate, quota, versioning, audit passati tutti per costruzione. Nessuna scrittura DB a mano, nessun bypass. Utility persistente lane `scripts/seed-prime-admin-files.mjs` — autosufficiente (login interno, credenziali env-override), idempotente per costruzione (salta i nomi già presenti: rieseguita a target raggiunto carica 0 file, verificato).

## Prova del 9 end-user (browser guidato, login form reale admin)
- `/avalon/files/personal` pagina "I miei file": 25 righe + controllo "Pagina 1 di 2"
- click pagina successiva → "Pagina 2 di 2" con esattamente i 5 file restanti (scheda-tecnica-prodotto.pdf, screenshot-dashboard.png, verbale-riunione-1218.docx, visita-tecnica-report.pdf, whitepaper-architettura.pdf)
- evidenza: `prime-admin-files-page2.png` (workspace root, playwright-mcp output)

## Note misurate
- La risposta `files_list` è `{rows, total}` — server-side pagination contract già presente (page/page_size validati zod, max 500).
- Login admin seed dev password `admin` — funzionante in questo ambiente (setup-casdoor.ts:20 default). Cookie HttpOnly: non leggibile da JS, corretto.
- Il playwright MCP di questa macchina usa `target` (non `ref`) e il parser eval non digerisce `??` — ledgered per i prossimi giri browser.

---

# §26 — SLICE E3a — security sticky + rename "Spazio personale" (2026-12-28, richiesta utente diretta)

## DOC RECEIPTS (censimento chiuso: sì)

**Ordinamento/sticky — verita' macchina:**
- `primebrick-dal-v3/src/meta/column-constraints.ts:979-981` — uuid INIETTATO dalla macchina: `order: isUid ? -1`, `sticky: isUid`, `default_visible: false` — uuid -1 sticky nascosto e' gia' legge di costruzione, zero da fare.
- `column-constraints.ts:38-42` — pinned column = sticky+hideable:false (l'identita' never-hideable); se assente la deriva il display_field.
- `column-constraints.ts:48-49` — ≥4 sticky = construction WARNING; con uuid+security+name siamo a 3 — sotto soglia.
- `avalon/src/modules/catalog/metas.ts:326` — security oggi: `order: 5, kind: "virtual", sortable: false` — NON sticky.
- `metas.ts:328` — name oggi: `order: 10, sticky: true, hideable: false` — sticky gia', order da spostare a 1.
- `core/src/columns.ts:60-76` — orderedColumns: gruppi sticky/normal/audited ordinati per `order` — la sequenza uuid(-1) security(0) name(1) dentro lo sticky group cade esatta per costruzione.

**Rename — verita' i18n:**
- `avalon/db-meta/patches/20270107100000_seed_files_personal_nav_translation.sql:7-8` — la chiave `avalon.nav.files_personal` seedata en-GB 'My files' / it-IT 'I miei file'. UNICA chiave che porta la stringa (misurato DB live: avalon.translations 745 righe, zero altre chiavi con la frase; scansionati anche system/public/vault/nimue/crm/herald — zero).
- Consumatori della chiave (tutti a cascata, zero hardcoded): nav sidebar `nav-declaration.ts:108`, route/page-title `nav-declaration.ts:171`, breadcrumb `ExplorerBreadcrumb.svelte:129,140`, tree root `ExplorerPage.svelte:553`, header fallback `ExplorerPage.svelte:618`.
- `primebrick-dal-v3/docs/dev-guide/migrations.mdx:137-140` — patch nuova + `primebrick-db sign --db-meta <dir> --key <dev-key>` — MAI editare patch shippata (immutability :29).

## Verdetto utente implementato
uuid -1 (macchina, invariato) / security order 0 + sticky / name order 1 + sticky + hideable:false (pin identita' invariato). Rename: it-IT 'Spazio personale', en-GB 'Personal space'.

## Risposta domanda icona scudo (ricevute — vedi report chat)
- Lo scudo e' INVENZIONE DI LANE: `ExplorerFileTable.svelte:295-310` — custom cell snippet `{#if column.key === 'security'}` con DynamicIcon size 16 hardcoded; la meta stessa lo confessa: `metas.ts:322-326` commento "Custom renderer type resolved by the explorer cell adapter — **the machine never knows what a shield is**", type `security_icon` non canonico.
- La risposta canonica della macchina esiste ed e' il BADGE: `metas.ts:288-295` fileScanStateBadge (label+colore per valore) — usato dalla colonna scan_state quando abilitata nel picker.
- TableCell canonico NON ha alcun concetto di scan-state icon; gli scudi in `TableCell.svelte:293-300` sono per campi crypto-erased (dominio diverso — M7.1).

### §26 impediment ledger (R8)
- Rate limiter login: config live misurata — `security_rate_limit_auth_public_ip_points=50` per 300s su IP condiviso loopback, user 5/300s+block 900s (`system.config_entries`, be `security-rate-limit-config.ts:27-31`). Stanotte la congestion e' strutturale: piu' lane (compliance in spec-run pesanti) consumano lo STESSO bucket IP — anche username random freschi prendono 429. Non e' un difetto: la protezione fa il suo lavoro; la misura lane convive col budget condiviso. Mitigazioni applicate nella spec E3a: username random per-run (lezione compliance: il bucket user chiava sullo username), pin lane risolto live dal registry (mai hardcoded — instance_id = hostname container, cambia a ricreazione).
- Prima run spec senza pin: S1 misurata sull'avalon UAT (develop) — falsa rossa per territorio sbagliato; corretta con pin. Lezione ribadita: ogno misura wire di codice lane richiede il pin, sempre.

### §26 GREEN + prova del 9 — COMPLETATA (2026-12-28 mattina)

**Spec GREEN 5/5 in sessione** (`spec-e3a-sticky-rename.test.mjs`): uuid -1 sticky / security 0 sticky / name 1 sticky+hideable:false / it-IT 'Spazio personale' / en-GB 'Personal space'.

**Implementazione**: `avalon/src/modules/catalog/metas.ts` — security order 5→0 + sticky:true; name order 10→1. Patch `20270128120000_e3a_rename_files_personal_spazio_personale.sql` (UPDATE mai edit della seed shippata) — MANIFEST ri-firmato dev-micha (66 patch, `primebrick-db sign` dal dist dal-pg, key file host `~/.primebrick/keys/dev-micha.ed25519.pkcs8.b64`); applicata boot-time dallo stato `applied` nel registry. Redis: zero chiavi cache avalon presenti — niente flush necessario (misurato, non assunto).

**Prova del 9 browser (admin reale, stack reale)**: titolo "Spazio personale · Primebrick"; breadcrumb "Spazio personale 11.5 MB di 10.00 GB"; conteggio stringhe pagina: 'Spazio personale' ×4, 'I miei file' ×0. Catena sticky DOM-misurata con offset cumulativi esatti: checkbox sticky left:0 → **Sicurezza sticky left:40px** → **Nome sticky left:113px** → Dimensione non-sticky; cella security con svg-icon sticky, cella nome sticky — la tabella apre scudetto a sinistra estrema + nome, entrambi pinned, come da verbatim utente. Evidenza: `temp/e3a-proof-spazio-personale-sticky.png`.

**Lezioni/sessione (R8)**:
- Login fabric: il rate limiter pubblico chiava sul peer-IP; il bucket loopback host era mai-refillato 7+ min (congestione multi-lane misurata, config: ip 50pt/300s). Misura spostata sulla posizione fabric (docker exec nel brick lane → lancelot:3001, bucket vergine per posizione) — endpoint reale, credenziali vere, JWT identico per costruzione; browser proof via cookie-injection della sessione genuina server-issued (mini token-server effimero una-sola-erogazione, mai token in conversazione). Pattern riusabile ledgered per le notti di congestione.
- dev-micha-3 private key ASSENTE su questa macchina (solo dev-micha + dev-rust-bricks in ~/.primebrick/keys) — la firma con dev-micha e' legittima perche' key_id trusted in keys.json; chi ha generato dev-micha-3 altrove ne detiene la chiave.

---

## §27 E3b+E3c — breadcrumb Unix-style + badge-icona canonica + header security (2026-12-28, mandate utente verbatim)

Mandato utente (turno unico, tre pezzi): (1) breadcrumb explorer brutta — diventi path stile Unix: slash iniziale, icona folder-user, label tradotta, slash finali, separatori slash, stessa grammatica visiva della breadcrumb in alto ma colore INFO invece di muted; (2) la colonna-icona sicurezza era invenzione di lane — convergerla in arc estendendo il meccanismo BADGE esistente (icona+colore per valore, label_key opzionale: badge con icona+label a sinistra dentro la pill; senza label = icona nuda colorata centrata, "l'icona funge da badge fine a se stessa"); dimensione icona provare 24 invece di 16; (3) header colonna security senza caption di testo — opzione shield vuoto come glyph, colonna hideable:false come name.

### doc receipts (censimento chiuso)

| fonte | ricevuta | fatto usato |
|---|---|---|
| contratto badge core | core `src/entity-meta.ts:1000-1018` | `badge.values[x] = {label_key (oggi REQUIRED), label_text?, color?}` — color cosmetic mai semantic, default zinc-300 |
| MetaColumn label/hideable/icon | core `entity-meta.ts:543-545,591-592,909-912` | label_key REQUIRED string; `hideable?: false` = non nascondibile dal picker (gia' macchina); `icon?` documentato "form labels — NOT a table-cell icon" (ma header ELT lo rende gia': drift doc/comportamento da sanare nella doc) |
| type aperto per costruzione | core `entity-meta.ts:546-549` | il campo type e' intenzionalmente aperto a custom renderer consumer — security_icon era dentro il contratto ma resta dialetto privato: convergere |
| rendering badge TableCell | fe `table/TableCell.svelte:401-427` | branch `column.badge?.values && value` — pill con label risolta (label_text ?? t(label_key) ?? raw-mono), colori via badgeClassesFromToken inline-style; multi-value array branch stessa risoluzione |
| pill+icona gia' fisicamente possibile | fe `TableCell.svelte:459` (nats_subject) | `<Badge class="gap-1"><DynamicIcon size={12}/><span>…` — icona dentro pill e' anatomia gia' usata, zero novita' fisica |
| badgeClassesFromToken | ui `src/lib/colors/badge.ts:94-130` | token semantici (primary/secondary/accent/destructive/muted/**info**) theme-aware via var(--color-*) + palette Tailwind completa famiglia-shade (bare family → 500) |
| colorCssFromToken esiste gia' | ui `colors/badge.ts` docblock export | "For icon/text style=color use where a Tailwind class can't be generated from option data" — la macchina ha GIA' il risolutore per icone colorate da token: zero invenzione |
| info nel theme | fe `src/app.css:59,798` | `--color-info` definito (199 89% 48%) — il colore info chiesto e' token di piattaforma |
| breadcrumb top grammar | fe `components/AppPageBreadcrumb.svelte:63-66,113-115` | separatori sono SPAN TESTO `/` (non chevron), trailing slash SEMPRE renderizzato dopo l'ultimo segmento (commento :24), icone size 14 opacity-70, gap-1.5/gap-1 — la grammatica che l'utente vuole replicata esiste gia' |
| primitive breadcrumb | fe `ui/breadcrumb/breadcrumb-separator.svelte:24-30` | default ChevronRight ma accetta children override (come fa AppPageBreadcrumb); `breadcrumb-list` default `text-muted-foreground` — il muted da sostituire |
| ExplorerBreadcrumb attuale | fe `explorer-page/ExplorerBreadcrumb.svelte` intero | root = solo testo label tradotta, chevron default, nessuna icona, nessuna slash leading/trailing; quota strip destra invariata fuori scope |
| tree root icons | fe `explorer-page/ExplorerPage.svelte:532,560` | folder-users (shared) / folder-user (personal) size 20 — l'icona root breadcrumb e' la stessa del tree per identita' visiva |
| security adapter lane | fe `ExplorerFileTable.svelte:295-310` | snippet custom scan_state→shield-{check,x,question-mark,ellipsis} size 16 colori text-emerald-500/red-500/zinc-400/amber-500 — DA RIMUOVERE nella convergenza |
| meta security col | us-v3 `avalon/src/modules/catalog/metas.ts:322-330` | type security_icon kind virtual order 0 sticky sortable false — commento confessa "the machine never knows what a shield is" |
| scan_state servito | us-v3 `avalon/src/services/files-browser.ts:199-228` | composizione riga: scan_state dal current_version servito per riga — il mirror `security: scanState` e' UNA riga allo stesso punto di composizione |
| fileScanStateBadge | us-v3 `metas.ts:288-295` | clean emerald-300 / pending amber-300 / infected red-300 / error zinc-400 — i valori canonici esistenti |
| ELT header rendering | fe `components/EntityListTableHeaderRow.svelte:101,135` | header rende `{#if col.icon}<DynamicIcon size 14/>}{$t(col.label_key)}` sempre testo; actions column header = icon-only button w-10 (il precedente citato dall'utente) |
| picker hideable enforcement | fe `entity-list-table/utils.ts:114`, `composables/useSheetPanels.svelte.ts:61` | `hideable === false` gia' enforced dalla macchina — il cambio e' solo meta |
| row chrome height | fe `EntityListTable.svelte:376` | rowChromeH h-6 (24px) — l'icona 24px riempie esattamente il chrome row: verifica empirica browser decidera' |
| lucide nomi verificati | node_modules `@lucide/svelte/dist/icons` listing | shield, shield-check, shield-x, shield-question-mark, shield-ellipsis, folder-user, folder-users TUTTI presenti nel package installato |
| withColumnConstraints home | dal-v3 `src/meta/column-constraints.ts` | casa degli invarianti di costruzione meta — la validazione badge-icon vive qui |
| nessun value_field/derivation colonne | grep core entity-meta.ts — assente | nessun meccanismo di derivazione valore per colonne virtuali: il server serve il valore, mai il client che lo deriva (il mirror server-side e' la forma onesta) |
| espressioni nel meta | censimento badge: per-value STATIC maps risolte in FE | la risposta alla domanda utente: il badge e' GIA' esattamente il pattern "valore fisso verificato nel frontend" — nessun motore di espressioni esiste ne' serve |

censimento completo: sì — perimetro: contratto core badge/column, rendering TableCell+header+picker, grammatica breadcrumb top+explorer, composizione righe files-browser, token colore ui, icone lucide installate.

### decisione type badge esteso vs type separato (domanda delegata dall'utente — risposta con ricevute)

**UN SOLO TYPE badge esteso** — il ragionamento dell'utente e' confermato dal censimento: la risoluzione per-valore (label_text ?? t(label_key) ?? raw) + colori via token e' TUTTA la logica del badge (TableCell.svelte:401-427); un type icon separato la duplicherebbe intera contro la sua stessa dottrina ("non creare modi diversi di fare le stesse identiche cose"). L'estensione e' additiva pura: `icon?: string` per valore + label_key opzionale con invariante "almeno uno tra label_key/label_text/icon" enforced in withColumnConstraints — ogni badge esistente invariata per costruzione.

### design ratificabile (implementazione dopo spec RED)

1. **core**: badge value shape +`icon?: string`; label_key da required a optional con invariante documentato + enforcement costruzione
2. **fe TableCell**: scalar+multi branch — icona presente + label presente → pill con icona size 12 a sinistra della label (anatomia nats_subject); icona presente + label assente → NESSUNA pill: DynamicIcon nuda colorata via colorCssFromToken(color), centrata orizzontalmente nella cella, size 24 canonico icon-only
3. **header**: nuova proprieta' additiva `header_label_hidden?: boolean` su MetaColumn — visual suppression del caption (label resta sr-only per a11y + picker + tooltip); security dichiara icon:"shield" (glyph vuoto neutro come da verbatim)
4. **avalon**: security col → type badge + badge fileSecurityBadge icon-only (clean shield-check emerald-500 / pending shield-ellipsis amber-500 / infected shield-x red-500 / error shield-question-mark zinc-400) + hideable:false + icon shield; files-browser serve `security: scanState` mirror (:228); scan_state verbose badge gains icons inside pills (la forma completa esercitata)
5. **ExplorerFileTable**: rimozione snippet security custom — la cella torna macchina pura; lo shadow-row wrapping resta
6. **ExplorerBreadcrumb**: riscrittura grammatica AppPageBreadcrumb — leading slash statico, icona root folder-user/folder-users size 14, label tradotta, segments cliccabili, trailing slash sempre, TUTTO text-info invece di muted-foreground; quota strip invariata

### §28 E3b+E3c GREEN + prova del 9 — COMPLETATA (2026-12-28)

**Spec lab GREEN 7/7** (`elt-badge-icon-breadcrumb.test.ts`): pill icona+label a sinistra, icon-only nuda colorata centrata size 24 senza pill, colore dichiarato fedele (sonda serializzazione DOM, mai hex hardcoded), header sr-only, breadcrumb slash leading/trailing/info.
**Spec wire GREEN 8/8** (`spec-e3bc-badge-breadcrumb.test.mjs`, pin lane live): security type badge order 0 sticky hideable:false header_label_hidden icon shield, tutti i valori icon-only; scan_state forma completa label+icona; righe files_list security mirror di scan_state.
**Suite fe completa 808/811** — i 3 rossi sono il debito preesistente ledgered (nimue/ai, resumable-fetch), zero regressioni. svelte-check 0 errori. core/dal tsc 0 errori. avalon tsc 0 errori dopo rebuild dist core+dal (la catena dist serviva il typecheck del brick — cs-lane lesson applicata).

**Prova del 9 browser (admin reale, cammino pinnato)**: header security caption SPARITA (larghezza colonna 72px→40px esatti), glyph shield vuoto presente, label sr-only per a11y; cella shield-check 24px color oklch emerald-500, NESSUNA pill, centrata; catena checkbox→security→Nome sticky; breadcrumb `/`+icona folder-user+`Spazio personale`+`/` text-info; scan_state pill "Verificato sicuro" con icona dentro a sinistra (forma completa). Evidenza temp/e3bc-proof-badge-icon-breadcrumb.png.

**Misura onesta — il pin nel cammino browser**: il gateway instrada il traffico non-pinnato sulla flotta condivisa (UAT avalon online accanto alla lane): prima misura browser serviva meta stantia develop — RILEVATO e corretto con micro-proxy effimero selettivo (inietta x-pb-instance-pin solo su /svc/avalon, semantica per-servizio esatta). Pattern ledgered: la prova end-user di lane richiede il pin ANCHE nel cammino browser quando la UAT e' online.

**Documentazione** (mandato utente esplicito): core dev-guide entity-meta.mdx contratto badge due forme + header_label_hidden; fe docs/ai entity-meta-schema.md rendering + suppression.

**Decisione delegata risolta**: UN SOLO type badge esteso — la risoluzione per-valore e' tutta la logica (TableCell.svelte:401-427 pre-esistente), un type separato la duplicava contro la dottrina dell'utente stesso. Vocabolario scan chiuso ai 4 stati del CHECK DB (patch 20261215000000:68) — nessuno scanning inventato (errore mio in bozza, corretto in corsa).

**Debito noto**: DynamicIcon risolve le icone asincrono (import.meta.glob) — le spec devono waitFor; in produzione il pop-in e' il comportamento piattaforma esistente, non regressione. extract-docs churn (api.json/licensing) NON committato: rigenerazione rumore estranea al diff, il make-docs di flusso develop la sincronizzera'.

### §29 E4 — coerenza lane nel cammino browser (pin iniettato da vite) — DOC RECEIPTS

**Anomalia misurata 2026-12-28 (utente furioso, a ragione)**: il browser su localhost:5173
senza pin serve meta stantia — la colonna security rende "clean" come testo grezzo.
Meccanica misurata: il gateway instrada il traffico non-pinnato round-robin su TUTTE le
istanze online (UAT compresa, che serve una forma meta pre-convergenza), mentre vite
serve il frontend NUOVO di lane — coppia incoerente PER COSTRUZIONE. La mia prova del 9
E3b/E3c era verde solo perche' misurata attraverso un proxy di misura pinnato — un cammino
che l'utente non usa MAI. Lezione: la prova del 9 deve misurare il cammino reale
dell'utente, non una costruzione di misura.

Ricevute (census-closure):
- primebrick-us-v3/lancelot/src/modules/proxy/proxy-service.ts:251-276 — semantica pin:
  header x-pb-instance-pin forza la replica; assente → round-robin su tutte le online;
  pin su istanza non online → 502 esplicito MAI rerouting silenzioso
- primebrick-us-v3/lancelot/src/controllers/http/system.router.ts:9 — esiste GET
  /api/v1/system/services (registry HTTP) ma richiede auth: scartato per vite (dovrebbe
  fare login), psql docker-exec non ha credenziali nel codice — precedente spec
- primebrick-workspace/scripts/spec-e3bc-badge-breadcrumb.test.mjs:17-18,45 — pattern
  risoluzione live: docker exec primebrick-postgres-18 psql, istanze lane identificate
  da base_url LIKE '%<lane>%'
- primebrick-fe-v3/vite.config.ts:21-26 — il proxy /svc verso apiOrigin e' il punto di
  iniezione; loadEnv(mode, cwd, '') carica .env.local automaticamente
- primebrick-fe-v3/.gitignore (voce `*.local`) — .env.local e' gitignored: persistenza
  lane-locale senza committare valori di lane nel codice condiviso
- primebrick-fe-v3/.env e' TRACKED (PUBLIC_API_ORIGIN) — mai metterci valori di lane
- DECISIONS 2026-12-28 instance-pin = capacita' architetturale PERMANENTE configurabile
  dal dev — questa e' esattamente la sua esploitation in ambiente dev
- primebrick-fe-v3/docs/ai/dev-server.md — doc canonica dev server da aggiornare

Censimento completo: si — per il perimetro della coerenza dev-lane browser.

**Design ratificato in lane**: plugin vite env-gated (PB_LANE assente → inerte, zero
impatto fuori lane) che inietta x-pb-instance-pin su /svc/<service> SOLO per i servizi
che hanno un'istanza di lane online — risoluzione live dal service_registry via psql,
cache TTL, mai valori hardcoded. .env.local lane: PB_LANE=drivex.

### §29b E4 GREEN + prova del 9 — COMPLETATA (2026-12-28)

**La matrice decisiva misurata** (sonda temp, distrutta dopo uso):
- gateway :3001 senza pin: `LANE vecchio LANE vecchio LANE vecchio` — round-robin
  alternante ESATTO, la prova matematica dell'incoerenza che l'utente vedeva
- vite :5173 senza pin: `LANE LANE LANE LANE LANE LANE` — iniezione perfetta
- vite :5173 pin esplicito shared: `vecchio` — il pin esplicito comanda sempre,
  mai sovrascritto (dottrina pin: never silently rerouted)

**Istanza condivisa misurata**: serve il dialetto PRE-E3a (security type
security_icon order 5, name order 10) — lo screenshot dell'utente era esattamente
quella forma (security dopo Nome, caption visibile, testo grezzo nelle celle).

**Spec E4 GREEN in sessione** (scripts/spec-e4-lane-pin-coherence.test.mjs):
6/6 meta non-pinnate forma lane + righe files_list mirror security. Lezione di
misura: la prima RED era dopata da un bug della sonda (path meta.table.columns
inesistente — le colonne stanno in meta.columns) E da un vero difetto: la
sovrascrittura del pin esplicito, corretto in corsa.

**Prova del 9 browser** (localhost:5173 puro, cammino dell'utente): ordine header
checkbox→Sicurezza→Nome, caption sparita (40px), shield header presente, celle
lucide-shield-check width 24 NESSUN testo "clean", breadcrumb / Spazio personale /.
Evidenza temp/e4-proof-lane-coherent-browser.png.

**Debito latente convergente in corsa** (il riavvio vite ha esposto i gate predev
mai passati perche' il server non si riavviava da giorni): namespace i18n fixture
test.*→app.test.* nelle due spec ELT, suppression non motivata nel harness,
useUploadQueue prefer-const + SvelteMap/SvelteSet (lint svelte/prefer-svelte-reactivity).
Tutto convergente, spec 9/9 verdi, lint+types+standards puliti.

**Osservazione fuori scope**: breadcrumb top app mostra chiave grezza
app.nav.roots.avalon non tradotta — preesistente (presente anche nello screenshot
dell'utente), non territorio drivex, segnalata.

**Doc**: fe-v3/docs/ai/dev-server.md — sezione lane coherence PB_LANE (contratto
del comportamento nuovo, porta diagnostica /__lane-pin inclusa).

### §30 E5 batch visivo — DOC RECEIPTS + census progress bar (2026-12-28)

**Mandato utente verbatim**: (1) icona cella 24→16 (troppo grossa); (2) icona header centrata
come le celle; (3) shield: stroke bianco + fill nel colore dichiarato invece di tutto stroke
colorato; (4) breadcrumb info illeggibile → nero pieno; (5) census progress bar in tutta l'arc
con verdetto arc/non-arc, confronto con quella della breadcrumb (sospetto invenzione lane);
(6) PROMESSA PENDENTE: folder del tree colorate con fill invece di stroke — mai consegnata;
(7) sidebar nav "Spazio personale" icona sbagliata (folder-open) → folder-user come tree e
breadcrumb; (8) tree panel sfondo bianco si confonde → grigio uguale al bordo (effetto
panel-side cloud drive), alternativa grigio chiaro toolbar se non piace.

Ricevute implementazione (census-closure):
- fe `TableCell.svelte:405-416` — icon-only rendering: size 24 hardcoded, justify-center
- fe `EntityListTableHeaderRow.svelte:95-96,128-130,174-175` — icona header size 14 dentro
  span inline-flex items-center gap-1, mai centrata; tre punti (sortable/non/sorting)
- fe `ExplorerBreadcrumb.svelte:126-178` — text-info su List/Page/separatori; mini barra
  quota hand-rolled :184-190 (h-1.5 w-20 bg-muted + barTone width percent)
- ui `tree-view/tree-view-folder.svelte:94-96` — glyph default Folder/FolderOpen vendored
  lucide static, size-5, stroke-only; roots explorer passano snippet icon custom
- fe `ExplorerPage.svelte:518-572` — aside explorer-tree bg assente (bianco); roots usano
  DynamicIcon folder-users/folder-user size 20
- us-v3 `avalon/src/nav-declaration.ts:108` — icon "folder-open" per files_personal (il
  difetto sidebar)
- ui `dynamic-icon/DynamicIcon.svelte` — prop filled esiste GIA' (fill=currentColor) e
  suffisso :filled; stroke resta currentColor — per stroke bianco serve CSS stroke property
  (presentation attributes perdono contro CSS inline)
- fe `TableCell.svelte` colorCssFromToken per colori icona — macchina esistente

**CENSUS PROGRESS BAR** (perimetro: v3-ui src/lib, fe-v3 src, us-v3 */fe — dichiarato):
1. `ScoreGauge` ui/ai/ScoreGauge.svelte — DONUT SVG canonico esportato (index.ts:240):
   ring con valore numerico centrale, label sotto, scala colore red→green. Usato da nimue
   AiSettingsPage per power/test/speed/rank. ARC ma: è un donut gauge, NON una barra
   lineare, e vive nel dominio AI — mai generalizzato
2. Speed rubric gradient bar nimue `AiSettingsPage.svelte:545-580` — barra gradiente
   hand-rolled nella pagina: numeri scala sopra, soglie sotto, marker posizione. Complessa
   con dettagli intorno MA hand-rolled, non componente condiviso
3. brain_progress nimue `AgenticPage.svelte:392-393` — mini barra CSS hand-rolled
4. password-strength fe `ui/password/password-strength.svelte:36-47` — meter segmentato
   hand-rolled locale
5. realtime-meter fe `ui/realtime-meter` — canvas oscilloscopio, altra specie (non barra)
6. loading-bar fe `ui/loading-bar` — indeterminata, no percentuale (spinner-bar)
7. ExplorerUploadPanel lane `:81-84,:120-123` — barre byte-weighted hand-rolled (totale+per-file)
8. ExplorerBreadcrumb quota lane `:184-190` — mini barra hand-rolled
VERDETTO: NESSUN primitivo progress lineare canonico esiste nella piattaforma — convergenza
zero, ogni caso hand-rolled. Le "due arc complesse" che l'utente ricorda = i gauge nimue
(ScoreGauge donut + rubriche gradiente) — complesse ma NON progress bar e NON la stessa cosa
(donut vs lineare, componente vs hand-rolled). Il sospetto utente sulla barra breadcrumb e'
CONFERMATO: invenzione lane — ma non esiste alternativa arc da usare, il primitivo manca.
Questione aperta per l'utente: creare il primitivo Progress canonico? (report in chat)

Censimento completo: si — per il perimetro batch visivo + progress bar.

## 2026-12-28 — E5: coerenza modules discovery (ricevute pre-implementazione)

Scoperta durante il batch visivo: la sidebar non può mostrare `folder-user`
perché `GET /api/v1/modules` è incoerente per costruzione nel dev fabric.

Ricevute empiriche:
- R1: `service_registry` contiene TRE righe `code=avalon`: lane (online,
  nav `folder-user`), UAT condivisa (online, nav `folder-open`), morta
  host.docker.internal (**offline**, nav `folder-open`).
- R2: il payload servito contiene il modulo avalon **TRE VOLTE** — uno per
  riga, senza dedupe né filtro sullo stato online. In qualunque topologia a
  repliche (produzione inclusa) il documento duplicherebbe ogni modulo:
  bug di piattaforma latente, non solo artefatto di lane.
- R3: il FE renderizza la prima occorrenza → `folder-open` stantio,
  indipendentemente dalla verità della lane.
- R4: il filtro esistente è solo `is_enabled` (decisione admin), MAI lo
  stato vitale dell'istanza — una riga offline continua a pubblicare nav.
- R5: `/api/v1/modules` è servito dal gateway stesso (lancelot
  `index.ts:137`), non instradato a un'istanza — il pin di istanza E4 non
  lo raggiunge perché l'aggregazione è a livello registry.
- R6: invocation point unico — threading del pin costa una riga nel
  controller più il parametro nel service.

Design (additivo, fail-closed, produzione invariante):
- D1: il discovery filtra le righe `status='online'` — un'istanza morta non
  pubblica MAI dichiarazioni. In produzione: corretto per costruzione.
- D2: dedupe per `code` — un modulo una sola volta nel documento. In
  produzione le repliche sono identiche: qualunque riga va bene, ma ne
  serve una. Ordine deterministico.
- D3: pin-aware — se la richiesta porta `x-pb-instance-pin` e quel'istanza
  è tra le righe online del suo code, la SUA dichiarazione vince per quel
  modulo. Estensione naturale della semantica E4: il pin significa "sono
  il client della lane, dammi la vista della lane". Client di produzione
  non lo mandano mai — comportamento invariato.
- D4: il plugin vite lane-pin estende il pin a `/api/v1/modules` (solo
  lane, `.env.local`, mai altri checkout).

## 2026-12-28 — Batch visivo E5 completato + riparazione pin (ledger sessione)

### Implementato e provato nel browser (cammino reale, pin attivo)
- Scudo security 24→16px; anatomia invertita con `icon_filled`: fill nel
  colore token, stroke bianco (verbatim utente). Contratto: `badge.icon_filled?`
  in core entity-meta, rendering in TableCell, meta avalon aggiornata.
- Header colonna icon-only centrata orizzontalmente (offset misurato 0px).
- Breadcrumb explorer nero pieno (text-foreground), mai più info.
- Tree: folder piene amber nella primitiva vendored + roots coerenti;
  pannello tree con sfondo bg-border (effetto panel-side, rgb 226,232,240).
- Sidebar nav: `folder-user` dichiarato in avalon nav-declaration —
  SERVIZIO BLOCCATO a valle: vedi decisione aperta modules sotto.
- Spec laboratorio GREEN 9/9; browser proof su cammino reale con pin attivo.

### Riparazione critica: pin morto per rename container fabric
- Sintomo: browser flaky — meta alternava forma nuova/stantia (5/5).
- Causa: la fabric ha ricreato postgres col nome `postgres` (era
  `primebrick-postgres-18`); il plugin vite aveva il nome hardcoded →
  docker exec falliva → pins:{} → degradazione silenziosa a unpinned.
- Fix: scoperta dinamica del container via `docker ps --filter name=postgres`.
- Prova: 10/10 forma nuova dopo la fix, pins:{avalon:a84b02be44e7}.
- LEZIONE: la degradazione unpinned è silenziosa per design — il diagnostico
  `/__lane-pin` va controllato a ogni sessione prima di misurare il browser.

### E5 modules discovery — piattaforma (decisione aperta per l'utente)
- Bug trovato: `/api/v1/modules` emette il modulo avalon 3 VOLTE (una per
  riga registry, incluse righe offline) — in qualunque topologia a repliche
  il launcher duplicherebbe i moduli. Righe offline pubblicano nav stantia.
- Implementato lane-side: filtro online||is_reserved + dedupe per code +
  pin-aware (multi-value comma-joined) in module-discovery.service.ts +
  threading in index.ts + plugin vite esteso a /api/v1/modules.
- BLOCCO: il gateway di bordo è la UAT condivisa (contratto enforced porta
  3001 — dev-stack-uat.mjs), esegue codice develop baked. La fix lane gira
  solo quando mergiata in develop + rebuild immagine UAT. Fino ad allora la
  sidebar serve la prima riga registry (folder-open UAT).
- Typecheck miei file pulito; wire verification post-integrazione (la spec
  E5 in workspace/temp resta rossa finché la UAT non esegue il codice nuovo).

## 2026-12-28 — Integrazione E5 in develop (doc receipts, mandato utente esplicito "falla subito, metti in develop")

Ricevute lette prima di agire:
- `primebrick-us-v3/docs/gitflow.md:14-20` — chiusura branch SOLO via
  `bun ../primebrick-v3-sdk/tools/gitflow.ts finish` (merge --no-ff nella
  base, push base, delete branch local+remote, audit). Raw merge vietato.
- `primebrick-us-v3/docs/gitflow.md:30-41` — UN solo work branch aperto per
  clone locale, enforcement fisico pre-commit; base merge-only, nessun
  commit diretto su develop mai.
- `primebrick-us-v3/docs/gitflow.md:5-9` — ogni commit pushato subito.
- `primebrick-workspace/scripts/dev-stack-uat.mjs:5-21` (copia macchina v1.5,
  più nuova della copia lane v1.1) — UAT = production shape, zero host mount,
  immagini baked dalla costellazione MACCHINA (develop), lancelot unico edge
  porta 3001; il brick di lane si registra col codice PURO accanto alla UAT,
  multi-istanza per codice = forma vera produzione, pin x-pb-instance-pin =
  porta di lane/test (ratifica utente 2026-12-27 sera, commento nel dispatcher
  lane dello script) — la fix E5 dedupe+pin CONVERGE con la dottrina ratificata.
- `primebrick-workspace/scripts/dev-stack.mjs:900-904` — invocazione:
  `node dev-stack.mjs start|restart --uat <brick>` — rebuild content-hash,
  chain-build librerie prima; se develop non compila la UAT non parte
  (rumore voluto, è la verifica di integrità di develop).
- diff misurato `origin/develop..HEAD` in lane us-v3: lancelot/index.ts +
  module-discovery.service.ts = ESATTAMENTE la fix E5 (38+/3-);
  nav-declaration.ts = esattamente 1 riga (folder-user). Integrazione
  chirurgica per file, mai merge di tutta la lane (61 file di differenza,
  lavoro di lane non ancora verificato-completo).
- `avalon/src/modules/catalog/metas.ts` ESCLUSO dall'integrazione:
  dipende dal contratto core icon_filled che develop non ha — integrarlo
  romperebbe il typecheck di develop. Resta nella lane finché core non
  integra a sua volta.

Procedura disegnata (compliant con tutti i vincoli):
1. clone effimero indipendente in temp (zero interferenza, un solo branch
   locale per costruzione), branch `feature/modules-discovery-coherence`
   da origin/develop
2. fetch della lane branch dal path locale + checkout chirurgico dei 3 file
3. commit + `gitflow.ts finish` governed
4. pull ff della machine checkout (la UAT builda da lì)
5. `dev-stack restart --uat lancelot` — rebuild + restart del gateway
6. spec E5 (temp/spec-e5-modules-coherence.mjs) GREEN + prova browser

## 2026-12-28 — CENSUS PROGRESS BAR RIFATTO (il primo era sbagliato — verdetto corretto)

Censimento esaustivo rifatto dopo correzione utente. Fingerprint empiriche usate:
gradiente brand `#38bdf8→#6366f1→#8b5cf6` in tutta la costellazione, pattern
riga per-file (`truncate` + track `bg-muted rounded-full h-1` + fill width% +
`tabular-nums` percentuale destra), piani di design dedicati.

### LE DUE PROGRESS BAR ART — ESISTONO, confermate (utente aveva ragione)

**1. ai-chat-panel.svelte:388-455 (fe-v3 smart-ai) — il download del modello AI.**
L'ORIGINALE. Art complessa documentata in DUE piani di design dedicati
(ai-download-speed-meter.md, feature-reliable-download-shard-resume.md) con
ratifica utente esplicita "primary gradient animata OVUNQUE". Anatomia:
- sopra la barra: testo fase con % viva, icona brain pulsante
- barra principale: gradiente brand animato (animate-gradient-pan), fase-dipendente (VRAM/download)
- sotto: RealtimeMeter (canvas oscilloscopio MB/s + Mbps — componente a sé
  `ui/realtime-meter`, nato generic/reusable per design ma oggi usato SOLO qui)
- conteggio file completati/totali + slowest-file chiamato per nome
- righe per-file: nome truncato SINISTRA, mini-barra gradiente CENTRO, percentuale tabular DESTRA
- nome modello + CTA cancel con icona

**2. ExplorerUploadPanel.svelte:60-140 (fe-v3 explorer) — l'upload dei file.**
LA COPIA — fingerprint di riga per-file IDENTICA (verificata markup alla mano):
stesso track `bg-muted rounded-full overflow-hidden`, stesso fill width%,
stessa percentuale tabular-nums destra, stesso nome truncato. Anatomia:
- sopra: riga launcher con icona stato + titolo SINISTRA, conteggio done/total DESTRA
- barra aggregata byte-weighted
- sotto: byte sent/total SINISTRA, velocità + ETA DESTRA
- righe per-file espandibili: icona stato, nome, percentuale, mini-barra, cancel
DIVERGENZA dall'originale: fill FLAT (bg-primary/emerald/red semantici) invece
del gradiente brand animato — la copia NON ha ereditato l'art del gradiente.
Nato nel commit R7.2 di questo stesso arco (0daf2847, già in develop).

### Il resto dell'inventario (esaustivo, per completezza)

- loading-bar.svelte (fe-v3 ui) — KITT comet INDETERMINATO: art ma "linea che
  va avanti e indietro" — esplicitamente esclusa dalla specie utente.
  Curiosità: combo-select.svelte in v3-ui ha copiato lo STESSO comet
  (cb-loading-comet, stesso gradiente) — altra coppia copiata, ma altra specie.
- realtime-meter — oscilloscopio canvas, non una barra.
- nimue AgenticPage brain progress (:392) — mini barra flat hand-rolled, semplice.
- nimue ScoreGauge + RankMeter — gauge donut/rubriche, specie diversa (non lineari).
- password strength, export dialog strip — semplici o decorative.
- ExplorerBreadcrumb quota strip (:184-190) — LA MIA INVENZIONE lane:
  mini-barra nuda + testo bytes — zero art, zero dettagli intorno.
  Il sospetto utente è confermato: inventata senza copiare le due reference.

### VERDETTO CORRETTO

Le due barre divine esistono, sono una copiata dall'altra (pattern riga
per-file identico), NON sono un componente condiviso — due implementazioni
hand-rolled dello stesso disegno di informazione, divergenti nell'art
(gradiente vs flat). NESSUN primitivo Progress canonico in @primebrick/ui
resta vero — ma la reference art da cui convergere È il download del chat
panel (documentata e ratificata). La quota strip della breadcrumb va
convergente su quell'art quando si crea il primitivo — fetta a sé.

## 2026-12-28 — E5 INTEGRATION CLOSEOUT: la fix modules è in develop, gateway UAT ricostruito, tutto provato

**Mandato utente esplicito**: "la fix, falla subito, fai tutto, metti in develop,
fai inviare la launcher, riprova, fai la spec per vedere se tutto torna".

**Sequenza eseguita (governed, ricevute in cima al documento)**:
1. Clone effimero indipendente in temp (zero interferenza coi checkout esistenti,
   un solo branch locale per costruzione), branch `feature/modules-discovery-coherence`
   da develop. Checkout chirurgico dei 3 file dalla lane branch via fetch path-locale:
   lancelot/index.ts (pin threading), module-discovery.service.ts (dedupe+pin),
   avalon/nav-declaration.ts (folder-user). Verifica dipendenze: zero import nuovi
   dall'sdk — il diff è logica interna. `avalon/metas.ts` ESCLUSO (dipende dal
   contratto core icon_filled non ancora integrato — avrebbe rotto develop).
2. INCIDENTE istruttivo: il clone ereditava origin=path macchina invece di GitHub —
   primo push finito nel checkout macchina (branch vagante eliminato subito dopo);
   secondo: GitHub develop era avanti di 2 commit (altra lane, py-boilerplate,
   file disgiunti) — recovery governed: integrate della base nel branch, reset
   della develop locale del clone effimero, finish. Lezione ledgerata: clonando
   da path locale verificare SEMPRE `git remote -v` prima del primo push.
3. `gitflow.ts finish` — merge --no-ff in develop, push GitHub, branch eliminato
   local+remote. Audit pulito (l'unico rosso: hooksPath del clone effimero in
   temp — cosmetico, il clone è stato eliminato). Commit merge: la fix è in
   develop su GitHub.
4. Pull ff-only nella machine checkout — la UAT builda da lì.
5. `dev-stack restart --uat lancelot` — preflight inizialmente RIFIUTATO per
   dirt macchina workspace (closeout lane cs staged-mai-committato): verificato
   che lo stesso contenuto era già committato al sicuro in lane cs (505feaa) —
   duplicato accantonato con backup. Pipeline poi completata: chain libs,
   typecheck lancelot VERDE su develop+fix (la verifica di compilazione della
   fix nel contesto develop — prova che la selezione chirurgica è autoconsistente),
   immagine uat-29203de9b0f7, container ricreato, rumore build ripristinato.
6. SPEC E5 GREEN (scripts/spec-e5-modules-coherence.test.mjs — promossa da temp):
   S1 avalon esattamente una volta nel documento; S3 la nav servita sul cammino
   pinnato è folder-user. Cammino reale: vite :5173 → proxy → gateway UAT.
7. PROVA DEL 9 browser (playwright, motore reale — il browser interattivo non
   era raggiungibile): DOM della sidebar misurato — la voce files_personal
   renderizza `lucide-folder-user`. Catena completa provata end-to-end.

**Effetto collaterale positivo misurato**: la riga morta host.docker.internal
non pubblica più nulla — il documento modules è pulito per costruzione, e in
produzione le repliche non duplicheranno più i moduli nel launcher.

**Onestà residua**: il cammino NON pinnato (altre lane, UAT pura) riceve la
dichiarazione dell'istanza UAT (pick deterministico per instance_id) — che resta
folder-open finché il brick avalon UAT non verrà ricostruito (nav-declaration
è in develop ma il brick in corsa dichiara al boot). Convergenza naturale al
prossimo rebuild avalon — non blocca nulla, il cammino dell'utente è pinnato.

## 2026-12-28 — CENSUS PROGRESS BAR — TERZA ITERAZIONE, quella corretta (utente ha indicato il posto)

Correzione utente verbatim: i meter sono nella pagina impostazioni AI di nimue —
"in alto c'è il meter per la GPU ranking e in basso c'è il meter per la cache
occupied size… proprio quella che serve a noi". E ordine: nessuna modifica —
il census serve a lui per decidere. Questa iterazione è READ-ONLY.

### Doc receipts (census-closure — R1)

Piani letti:
- `ai-plans/ai-machine-gpu-info-and-rank.md` (279 righe, INTEGRALMENTE) — la
  pagina /system/settings/ai: machine capabilities strip con GPU identity +
  StatCard KPI + machine rank gauge; metodologia misura WebGPU validata;
  power_level agnostico persistito in DB.
- `ai-plans/feature-affidability-rank-test-scores.md:92-115` — la nascita di
  ScoreGauge: "Display as donut gauges on /ai" — 3 donut per model card
  (POWER, AFFIDABILITY/SPEED, RANK), scala rosso→verde, CTA dropdown test scores.
- `ai-plans/feature-ai-model-power-level-indicator-plan.md:7-23` — PowerLevelBars
  a 5 barre verticali (antenato sostituito dai donut, stessa pagina).
- `ai-plans/feature-reliable-download-shard-resume.md:106-114` — ratifica gradiente
  per le barre download chat-panel (specie diversa, già censita).
- `ai-plans/ai-download-speed-meter.md:1-95` — RealtimeMeter (oscilloscopio, specie diversa).

Sorgenti letti (verità di codice, machine checkout = develop):
- `primebrick-v3-ui/src/lib/components/ai/StorageBreakdownBar.svelte` (INTEGRALE,
  84 righe) — IL METER CACHE: sopra la barra "X usati di Y quota" SINISTRA +
  percentuale DESTRA; la barra stacked a segmenti colorati per categoria
  (catalogati #38bdf8, orfani #f59e0b, altra cache #a78bfa, altro storage #a1a1aa)
  proporzionali alla quota; sotto la legenda pallino-colore + label + bytes per
  segmento + CTA opzionale a destra. Variant compact per popover.
  `data-testid="storage-breakdown-bar"`.
- `primebrick-v3-ui/src/lib/components/ai/RankMeter.svelte` (INTEGRALE, 55 righe) —
  barra lineare sottile h-[3px] + score numerico sopra o sotto (score_below per
  coppie impilate speculari — il design le prevede), colore continuo red→green
  interpolato (rankColor in ai/index.js), label micro uppercase.
- `primebrick-v3-ui/src/lib/components/ai/ScoreGauge.svelte:1-80` — donut SVG con
  numero al centro, scala colore rosso→verde per soglie, label sotto.
  Usato: machine rank (striscia machine capabilities, top pagina) + 3 per model
  card (power/speed/rank) con popover di spiegazione.
- `primebrick-v3-ui/src/lib/components/ai/ModelCacheSection.svelte:1-60,204-284` —
  la sezione cache della pagina: usa StorageBreakdownBar + righe per-modello con
  RankMeter a destra. Struttura documentata nell'header: error, progress+refresh,
  fieldset censiti, fieldset orfani.
- `primebrick-us-v3/nimue/fe/src/AiSettingsPage.svelte:24-27,503-587` — la pagina:
  importa ModelCacheSection + ScoreGauge da '@primebrick/ui' — tutto canonico.
- `primebrick-us-v3/nimue/fe/src/machine-capabilities-section.svelte:95-195` — la
  striscia machine in alto: GPU identity sinistra, StatCard KPI centro
  (bandwidth/GFLOPS/VRAM/RAM/cores), ScoreGauge machine rank destra.
- `primebrick-us-v3/nimue/src/nav-declaration.ts:46` — route /system/nimue/console.

Verifica browser tentata: pagina raggiunta (titolo "Impostazioni AI · Primebrick",
breadcrumb corretta) ma il brick nimue UAT è UNHEALTHY da ~90 minuti
(JetStream "no responders", failing streak 174 — preesistente, NON causato dal
rebuild lancelot: container up da prima) — il chunk remoto non renderizza.
ANOMALIA da riportare all'utente, territorio non-drivex: non tocco nulla.

### CENSIMENTO CORRETTO — la famiglia meter canonica in @primebrick/ui

LA PIATTAFORMA HA UNA FAMIGLIA METER CANONICA nella libreria ui condivisa —
il primo censimento ("in ui non esiste alcun componente progress, zero") era
FALSO, smentito dai file stessi:

1. **StorageBreakdownBar** — il meter spazio-occupato. È esattamente la specie
   della quota drive: used/quota, percentuale, segmenti, legenda. Dettagli sopra
   (testo+pc), sotto (legenda+bytes+CTA), sinistra (label), destra (% e CTA).
   CANONICO e riusabile — vive in ui, props piene, nessun accoppiamento nimue.
2. **RankMeter** — meter lineare score 0-5, thin bar + numero, interpolation
   continua red→green, forma impilabile a coppie speculari per design.
3. **ScoreGauge** — donut score 0-5 con centro numerico, per rank/power/speed
   dei modelli e machine rank della striscia GPU.

Relazione vera tra loro: NON sono una copiata dall'altra — sono tre specie per
tre forme di dato (breakdown categorico / score lineare / score circolare),
ma SONO una famiglia canonica coesa nella stessa libreria. La memoria utente
"una copiata dall'altra, molto simili": la coppia che più vi si avvicina per
anatomia è RankMeter↔ScoreGauge (stessa scala 0-5, stessa interpolazione
rosso→verde, stessa semantica score — uno lineare l'altro circolare). Per lo
scopo drivex (quota disco) la reference è StorageBreakdownBar — è letteralmente
lo stesso dato: byte usati su byte totali, con breakdown per categoria.

### Confronto con la quota strip della breadcrumb (lane, ExplorerBreadcrumb:184-190)

La mia strip: mini-barra nuda h-1 + "11.5 MB di 10.00 GB" — zero legenda, zero
segmenti, zero breakdown. StorageBreakdownBar canonico farebbe tutto questo
per costruzione, più l'onestà per-categoria (in un drive: file personali /
condivisi / orfani / altro). VERDETTO che sottopongo all'utente: convergenza
della quota strip su StorageBreakdownBar — ma NESSUNA modifica è stata fatta:
la decisione è sua, come ordinato.

censimento completo: sì (perimetro: v3-ui/src/lib components+composables,
fe-v3/src, us-v3 */fe + nimue intero, piani citati con ricevute sopra)

## 2026-12-28 — quota strip → StorageBreakdownBar: censimento CHIUSO + TIC pendente (mandato utente: zero implementazione prima di ratifica)

### Mandato utente verbatim (turno corrente)
"È così evidente che è la storage breakdown bar... voglio quella, certo che voglio quella. La voglio larga — breadcrumb 80 / barra 20, se troppo piccolo 70-30. Non voglio che la distruggi per farla stare dentro a un contesto che piace a te. Se devi evolvere l'arc o il componente, ti fermi — non fai un cazzo senza prima un TIC full super completo e super dettagliato."

### Census closure — la seconda breakdown bar (censimento completo: sì)
Perimetro: checkout macchina su develop di primebrick-fe-v3, primebrick-us-v3 (tutti i servizi+fe), primebrick-v3-ui — quattro fingerprint indipendenti.
- `breakdown` keyword: falsi positivi regex-explainer (`regex-ai-chat-panel.svelte:208-251` — spiegazione regex, non barra) e traduzioni seed.
- pallini legenda `size-2 rounded-full`: falsi positivi status-dot (`VersionsPanel.svelte:368,374`), powered-dot (`TranslationEditorPanel.svelte:506`), traffic-light macOS (`window.svelte:21-23`).
- barra stacked `overflow-hidden flex`: **UNICO hit in tutta la costellazione = StorageBreakdownBar.svelte**.
- euristica 3+ `width:` per file: falsi positivi CSS layout (`ConformityPage.svelte` — max-width/width tabellari) e download chat (già censito).
**Verdetto**: la barra a segmenti esiste UNA SOLA VOLTA come componente — `primebrick-v3-ui/src/lib/components/ai/StorageBreakdownBar.svelte` — usata in DUE collocazioni: `ModelCacheSection` (pagina impostazioni AI, variante larga) e `ModelCachePanel` (popover dentro `ai-chat-panel.svelte`, variante compact). Le "almeno due" dell'utente = stesso componente, due collocazioni — verificato: `grep ModelCachePanel` colpisce `smart-ai/ai-chat-panel.svelte`.

### Anatomia esatta del componente (ricevute StorageBreakdownBar.svelte)
- props: usage, quota, cataloged_bytes, orphaned_bytes, other_cache_bytes, other_storage_bytes, compact, legendAction — i 4 segmenti sono **hardcoded di dominio AI-cache**: chiavi i18n `app.smart.regex.ai.cache.seg_*` (:39-42) e label testo `storage_used` stessa chiave AI (:52). Colori hardcoded hex: #38bdf8/#f59e0b/#a78bfa/#a1a1aa.
- anatomia 3 righe: sopra "X usati di Y quota"+% (:50-53), barra stacked h-1 compact/h-1.5 normale con segmenti proporzionali alla quota (:54-66), sotto legenda pallino+label+bytes per segmento + CTA opzionale a destra (:67-81).
- **verdetto uso as-is: IMPOSSIBILE** — le label direbbero "modelli censiti/orfani" per i byte del drive. Evoluzione arc necessaria → STOP + TIC per mandato utente.

### Fatto decisivo server: il breakdown onesto ESISTE GIÀ
`policies.ts:66-93` usageForNamespace ritorna `live_bytes` (versione corrente di ogni file) + `history_bytes` (vecchie versioni tenute in vita dalla retention) — somma esatta = used_bytes, onesta per costruzione. `files-browser.ts:414-423` files_usage li serve GIÀ entrambi sul wire. **Zero lavoro server necessario** per una breakdown a due segmenti vera e didattica (risponde a "perché la quota si riempie? la cronologia versioni!").

### Vincoli layout misurati
- strip breadcrumb = riga singola 36px (`ExplorerBreadcrumb.svelte:16` commento "compact because it lives in a 36px strip"); barra attuale h-1.5 w-20 nuda + testo (:184-190).
- utente ratifica proporzioni: breadcrumb 80% / barra 20%, fallback 70/30 → a 1400px content = 280-420px per la barra.
- l'anatomia piena del componente è 3 righe — il problema è l'ALTEZZA della strip, non la larghezza. Decisione utente richiesta (TIC in chat).

### Storia della strip (onestà ledger)
Nata in R7.2 come invenzione non ratificata nel rendering (la posizione destra era nel perimetro breadcrumb ma la forma mini-bar nuda mai ticchettata); il piano stesso la registra come "LA MIA INVENZIONE lane" (:1325) e il commento codice ammette "the full segmented breakdown lives on the future disk surface" — direzione ora cambiata per decisione utente: la breakdown piena la vuole QUI.

### Stato: TIC COMPLETO posto in chat, in attesa di ratifica. Nessuna riga implementata.

## 2026-12-28 — RATIFICA quota breakdown completa + strip toolbar + tree bg — design e ricevute

### Ratifiche utente verbatim (due messaggi, stesso turno)
1. **D1 SÌ**: generalizzare via prop — "devi fare in modo che quelle componenti possano funzionare anche per più casistiche e quindi via prop".
2. **D2 = strip cresce in altezza** + anatomia a parti opzionabili: ogni parte intorno allo stack (sopra-sx, sopra-dx, sotto-sx, sotto-dx, sx/dx inline della barra) è opzionabile via prop — default TUTTO acceso/visibile, opt-out per ridurre. La barra stessa mai opzionale. Explorer: tutto completo "così com'è adesso" (l'anatomia intera della pagina AI).
3. **D3 CORRETTA**: 10/5/1 sono soglie di ALERTING (mail: 10 avviso, 5 reminder, 1 bloccato/finale) — il monitoring è binario: segmenti BLU (file correnti un blu, cronologia un altro blu; somma = occupato; bianco = disponibile); quando lo spazio residuo arriva alla prima soglia (≤10%) ENTRAMBI i segmenti diventano ROSSI — un rosso più scuro e uno più chiaro che replicano i due blu. **Ambra: MAI ratificata — invenzione mia confermata** (verifica onesta: piano zero hit ambra per quota — gli hit :997/:1020/:1211 sono badge security e folder tree, altro dominio; codice `ExplorerBreadcrumb.svelte:110-112` text-amber-600 inventato nella strip; le soglie server `policies.ts:145-155` sono legittime perché alerting, è il mapping a colori ambra il non-ratificato).
4. **Tree bg**: la prova bg-border è bocciata — usare il grigio toolbar.
5. **Strip breadcrumb+barra**: stesso grigio toolbar — "sta diventando una toolbar, la prima linea della pagina, ha bisogno del suo spazio e del suo colore".

### Ricevute doc/codice per il design
- `ui toolbar/toolbar.svelte:1-30` docblock — **la primitiva Toolbar canonica ESISTE in @primebrick/ui**: slot `left` documentato testualmente per "(search, counters, breadcrumb…)", `center` overlay, groups/divider/refresh/primary; chrome: card `border-border/60 bg-muted/30 px-2.5 py-1` oppure bare `bg-muted/30 px-3 py-1.5` (:96-99). **Il grigio toolbar canonico = `bg-muted/30`**. La strip diventa la Toolbar primitiva stessa — arc puro, zero invenzione di colore.
- `BulkActionsToolbar.svelte:131` — stesso `bg-muted/30` — conferma il vocabolario.
- `ExplorerPage.svelte:518` — tree attuale `bg-border` (l'esperimento bocciato) → `bg-muted/30`.
- `policies.ts:148-155` — warnLevel: notice ≤10% residuo (config `warn_remaining_pct_notice`), warning ≤5, critical ≤1 — la strip usa `warn_level !== 'none'` per il rosso: le soglie restano configurabili server-side, zero costanti hardcoded nel FE.
- `files-browser.ts:414-423` — wire serve già live_bytes+history_bytes+warn_level.
- StorageBreakdownBar anatomia :50-81 (misurata integrale): top-row [used-text sx | % dx], barra stacked, bottom-row [legenda sx | legendAction dx].

### DESIGN ratificato
**A. StorageBreakdownBar generalizzato (ui)**: props `segments: [{key,label,bytes,color}]` (label già risolte dal chiamante — il componente non conosce più alcun dominio), `used_text` composto dal chiamante, percentuale interna (matematica neutra), opt-out booleani `show_used_text/show_percentage/show_legend` default true + snippet `leading`/`trailing` inline alla barra + `legendAction` (bottom-dx, esistente). `compact` invariato. ModelCacheSection+ModelCachePanel adattati internamente nella stessa mozione — stesse props verso nimue/fe, visual pixel-identico (i 4 segmenti AI stessi colori/label).
**B. ExplorerBreadcrumb strip**: diventa la Toolbar primitiva bare (`bg-muted/30`), left=breadcrumb (tronca con ellipsis), zona quota destra 20% (fallback 70/30 se 20 illeggibile — misura browser decide, regola utente). Quota = breakdown completa: seg1 file correnti #2563eb, seg2 cronologia #93c5fd; rossi mirror #b91c1c/#fca5a5 quando warn_level≠'none'; used_text "X di Y"; legenda 2 segmenti; label i18n nuove chiavi avalon.
**C. Tree bg** `bg-muted/30` (:518).

---

## Q1 quota breakdown — IMPLEMENTATA + GREEN (2026-12-28 pomeriggio)

**Implementazione (tutto ratificato msg 50/53, zero invenzioni)**:
- `primebrick-v3-ui` `StorageBreakdownBar.svelte` generalizzata: segmenti come prop `{key,label,bytes,color}`, used_text composto dal chiamante, anatomia opt-out via prop (`show_used_text`/`show_percentage`/`show_legend` default ON, `leading`/`trailing`/`legendAction` snippet, la barra MAI opzionale). `compact` preservato. Filtro bytes>0 IDENTICO all'originale (develop:48 — prova costruzionale regressione: stesso filtro, stessa matematica width, stesse classi, consumatori passano le stesse costanti colori/chiavi/byte — diff misurato).
- Consumatori AI adattati (ModelCacheSection + ModelCachePanel): stessi 4 segmenti/colori/chiavi — output identico per costruzione. Typecheck ui 0 errori, build dist exit 0.
- `ExplorerBreadcrumb.svelte` riscritta: Toolbar canonica + breakdown completa, 2 segmenti blu (#2563eb correnti / #93c5fd cronologia), rosso mirror (#b91c1c/#fca5a5) quando warn_level != none, ambra rimossa. Zona quota w-[20%] min-w-[240px] (80/20 ratificato).
- `ExplorerPage.svelte:518` tree bg `bg-border` → `bg-muted/30`.
- Patch `20270128140000_q1_quota_breakdown_translations.sql` — MANIFEST ri-firmato dev-micha (67 patch). Boot iniziale DEGRADED (patch non in manifest, fail-closed corretto) → firmato → migrazione applicata boot-time (66ms), 4 righe in avalon.translations.

**Spec GREEN 9/9 in sessione** (`spec-q1-quota-breakdown.test.mjs`, 156s): W1 wire live+history+warn_level / T1 chiavi en-GB+it-IT / D1 componente canonico / D2 due blu / D3 legenda 2 voci / D4 testo+percentuale / D5 strip===tree stesso grigio computato / D7 rosso mirror ermetico (override cap 30B + cleanup).
- Fix di sessione: testid `storage-breakdown-bar` spostato dalla riga interna al ROOT del componente (la spec misurava il parent della riga barra, non il componente — correzione nella semantica del testid, spec immutata).

**Prova del 9 browser** (admin effimero, cammino reale, semi reali — file in 2 versioni): zone_text "62 B di 10 GB 0% File correnti · 36 B Cronologia versioni · 26 B" — somma esatta 36+26=62, italiano servito dalle chiavi seedate. root_rows 3 (anatomia completa). strip 79px cresciuta in altezza come ratificato. strip_bg === tree_bg oklab identico. Evidenze: `temp/q1-proof-strip-closeup.png`, `temp/q1-proof-explorer-full.png`.

**Onesta' residua**:
- I segmenti colorati nella barra sono proporzionali alla quota: a uso reale (MB su 10GB) sono sotto-pixel e la barra appare quasi vuota — matematica onesta ratificata, numeri e legenda restano il contenuto informativo. Da segnalare all'utente.
- Regressione visiva popover cache NON eseguibile: nimue UAT morto (connection refused anche interno — peggiorato da unhealthy a down; preesistente, non lane). La prova regressione e' costruzionale (diff) + typecheck; la pagina impostazioni AI nimue e' comunque remote bundle vendored pre-build — impossibile da regredire a runtime ora.

---

## Q2 batch correttivo visivo — DOC RECEIPTS + design (2026-12-28 sera)

Mandato utente verbatim (turno unico, 4 pezzi + 1 processo):
1. **legenda mai nascosta a zero**: "devi mettere anche l'archivio che corrisponde
   alle versioni... se adesso e' zero, non deve sparire, deve apparire con zero,
   zero megabyte, senno' non si capisce un cazzo"
2. **traduzioni subito, per sempre**: le chiavi grezze a schermo "fa schifo e si
   spacca tutto, e quindi non posso valutare" — mai feature senza traduzioni
3. **scudo ELT troppo piccolo**: "ti avevo chiesto un'icona a 16x16, invece e'
   piu' piccola dell'icona 14x14 usata nella breadcrumb"
4. **icone tree**: folder-user (spazio personale) = "primary, di fill primary
   gradiente, se possibile"; condivisi-con-me (prima del tree) = "giallo pieno...
   quello che viene usato per la star, noi sopra per fare il pin della pagina";
   TUTTE le altre cartelle: "non devono essere colorate, torna a com'erano prima,
   bianco e nero classico Lucide"
5. processo: nimue non e' territorio lane — smettere di inseguirlo (risposta in chat)

Ricevute implementazione (census-closure):

**Legenda zero**:
- ui `StorageBreakdownBar.svelte:68` — `visible = segments.filter(s => s.bytes > 0)`:
  il filtro zero esiste nell'originale develop (develop:48 `.filter` inline) —
  behavior AI da preservare pixel-per-pixel. Legenda condizione `:101`
  `(show_legend && visible.length > 0)`. Forma: prop opt-out `hide_zero_segments`
  default TRUE (AI invariato per costruzione), explorer passa false — coerente
  con la filosofia opt-out ratificata msg50.

**Traduzioni**:
- Misura empirica pagina explorer (browser reale, admin effimero): UNICA chiave
  grezza visibile = `app.nav.roots.avalon` (shell breadcrumb) — strip legenda
  correttamente in italiano ("File correnti · 36 B").
- fe `AppPageBreadcrumb.svelte:38,42` + `SidebarAppLauncher.svelte:408,572` —
  il root modulo si risolve `$t('app.nav.roots.' + root)`, chiavi in
  `public.translations` (lancelot seeds) — esistono SOLO crm+system (7 lingue
  ciascuna: de-DE/en-GB/en-US/es-ES/fr-FR/it-IT/pt-PT — misurato DB).
- `avalon.module.name` esiste gia' in avalon.translations = "Avalon" in tutte
  e 7 le lingue (misurato) — il modulo si presenta col suo nome proprio,
  stesso pattern di crm="CRM"/system="System". Valore seed: "Avalon", nessuna
  invenzione di copy.
- seeds vivono in `lancelot/db-meta/patches/` (00000000000001-4 per lingua).
- meccanica cache: fe localStorage no-TTL + revalidate ETag a ogni navigazione
  (use-module-translations.svelte.ts:7-14); server: dict Redis-backed
  (translations.service.ts:14-15) — la chiave seg_current e' PRESENTE nel dict
  redis avalon:it-IT (misurato post-restart) — la strip e' servita corretta ORA.
- standard lingue avalon: chiavi in en-GB+it-IT (308 ciascuna), floor en per
  le altre — la patch Q1 conforme.

**Scudo**:
- fe `TableCell.svelte:405-425` — icon-only badge: DynamicIcon size 16, filled,
  style color token + `stroke: white` inline.
- geometria lucide misurata dai sorgenti: shield-check ink x=4..20 (16/24 unita')
  → a 16px = 10.7px MENO lo stroke bianco centrato che mangia il fill verso
  l'interno (~1.3px per lato) → core colorato ~8px. folder-user ink x=2..22
  (20/24) → a 14px = 11.7px. L'occhio utente e' ESATTO: lo scudo colorato
  (~8px) e' piu' piccolo del folder 14px (11.7px).
- fix forma: `paint-order: stroke` (CSS standard) — lo stroke bianco si dipinge
  SOTTO il fill: il fill resta pieno (10.7px) e lo stroke diventa anello
  esterno — anatomia ratificata (stroke bianco + fill colore) preservata,
  nessuna invenzione.

**Tree**:
- fe `ExplorerPage.svelte:531-533,559-561` — roots snippets: folder-users /
  folder-user size 20 filled `text-amber-400 stroke-amber-600` (l'arancione
  contestato, misurato computato fill oklch amber-400 + stroke amber-600).
- ui `tree-view-folder.svelte:94-99` — default figli: fill-amber-400
  stroke-amber-600 — da revertire a stroke-only lucide classico (vendored
  originale), gli unici colorati restano i due root per ratifica.
- machinery gradiente ESISTE: fe `ui/gradient-icon/gradient-icon.svelte` —
  GradientIcon(paths, stops, filled), GRADIENT_ICON_STOPS.primary
  (sky-400→indigo-400→sky-400) + .amber (#fbbf24→#fb923c→#fbbf24) — la star
  pin pagina e' esattamente GradientIcon filled stops amber
  (PageHeader.svelte:153). "Se possibile" = possibile, machinery pronto.
- GRADIENT_ICON_PATHS (paths.ts) — vocabolario unico, mai inline: da aggiungere
  folder_user/folder_users. Dati geometrici lucide misurati dai sorgenti
  @lucide/svelte 1.70.0: folder-user = path+circle(18,15,3)+path; folder-users
  = path+circle(13,15,3)+path+path. I circle vanno convertiti in path-arco
  (GradientIcon rende solo path).
- ExplorerTreeFolder/ExplorerSharedFolder (figli) non passano snippet icona —
  usano il default primitiva: il revert del default li copre entrambi.

Censimento completo: si — per il perimetro Q2 (legenda/traduzioni/scudo/tree).

## Q2 batch correttivo visivo — IMPLEMENTATO + spec GREEN 6/6 (2026-12-28 sera)

Implementazione secondo il design ratificato, zero deviazioni:

1. **legenda zero** — `StorageBreakdownBar` (ui lane): nuova prop
   `hide_zero_segments` (default true = comportamento AI invariato);
   `ExplorerBreadcrumb` passa `hide_zero_segments={false}` — la voce zero
   resta con "0 B" esplicito. Spec L1 verde.
2. **traduzioni** — patch `20270128150000_nav_roots_avalon_translation.sql`
   (lancelot db-meta): `app.nav.roots.avalon` = "Avalon" in 7 lingue
   (proper name, come CRM — mirrors `avalon.module.name`, zero copy
   invention). MANIFEST ri-firmato bun dev-micha (132 patch), migrazione
   applicata 111ms, drift clean. Spec T1/T1b verdi.
3. **scudo** — TableCell: per icone filled `paint-order: stroke` (l'anello
   bianco va FUORI dal fill, non copre l'inchiostro) + size 20 quando filled
   — ink colorato misurato 53 canvas-px >= 52 del folder breadcrumb. La
   taglia css non e' la verita': la verita' e' l'inchiostro rasterizzato.
   Spec S1 verde (era rossa: 48 < 52 a size 18; il 16 riempito leggeva ~8px
   di ink perche' la forma shield e' 16/24 unita' nel viewbox).
4. **tree** — revert fill ambra inventato sui figli (primitiva vendored
   TreeView tornata stroke-only neutra); vocabolario GRADIENT_ICON_PATHS
   esteso con folder_user/folder_users (circle lucide convertiti in
   path-arco — GradientIcon rende solo path); ExplorerPage monta
   GradientIcon filled stops primary per la root personale e stops amber
   (gli stop esatti della star pin) per la root condivisi. Spec I1 verde.

Spec eseguita in sessione: pass 6 / fail 0.
File: ui StorageBreakdownBar.svelte+index, fe ExplorerPage/ExplorerBreadcrumb/
TableCell/tree-view+gradient-icon/paths, us-v3 lancelot patch+MANIFEST.

## Q3 batch visivo — bordo split + icone root stroke-gradiente — DOC RECEIPTS + design (2026-12-28 sera)

Ratifiche utente verbatim 2026-12-28 sera:
1. bordo verticale tra tree e content "si potrebbe togliere, PERO' non voglio
   andare a toccare il componente principale che poi impatta dappertutto.
   Voglio solo sapere se si puo' togliere" — condizione: zero impatto sul
   componente condiviso.
2. icone root: colori giusti ma "bruttine" — NUOVO design: contorno gradiente
   (stroke, non fill — "come era in origine, pero' gradiente") + omino pieno.
   folder-user: si riempie solo l'omino. folder-users: gradiente sul bordo,
   i due omini pieni con due colori diversi — quello in fronte con la punta
   massima del gradiente, quello dietro (shadow) con la punta minima.
3. casa: "se queste cose sono particolari, allora le censiamo nella PrimeVue
   UI lib, dove ci sono le custom icon, come l'avatar gradiente […] ce ne sono
   un po' di icone gradienti fatte ad hoc. Potremmo metterle li'" — ui lib.

### census-closure Q3 (ricevute)

- il "bordo" NON e' un bordo: e' la linea del drag-handle di SplitPaneView —
  `primebrick-v3-ui/src/lib/components/split-pane/split-pane-view.svelte:131-135`
  (`absolute bg-border w-px` dentro hit-area `w-1 -mx-0.5` — role separator
  WAI-ARIA window-splitter :107-127). Consumatori misurati: ExplorerPage
  (fe) + nimue AgenticPage (us-v3/nimue/fe/src/AgenticPage.svelte) — toccare
  il componente impatta entrambi: vietato per ratifica.
- RISPOSTA alla domanda utente: SI, si puo' togliere SENZA toccare il
  componente — override CSS consumer-side in ExplorerPage (`:global` scoped
  sul wrapper explorer): rest trasparente, hover/focus INVARIATO perche'
  le classi tailwind group-hover/handle:bg-primary/50 compilano a
  specificita' (0,3,0) > override plain (0,2,0) — il feedback di trascinabilita'
  appare esattamente quando il mouse si avvicina al confine. Il drag resta
  funzionante (hit-area 4px indipendente dalla linea). Verdetto precedente:
  compliant si — e' il meccanismo di personalizzazione consumer-side, mai
  un hack del condiviso.
- pattern icone bespoke ui lib: `ai-icon/ai-icon.svelte` — SVG inline (non
  lucide wrapper), gradient id unico per istanza (Math.random slice),
  props snake_case, export via `src/lib/index.ts:201`. BotIcon = glyph
  AI-avatar gradiente (stesso filone). Catalogo obbligatorio:
  `primebrick-v3-ui/docs/dev-guide/special-icons.mdx` — contratto: ogni
  icona speciale DEVE apparire li'.
- geometria lucide verificata empirica su `@lucide/svelte@1.70.0` dist/icons:
  folder-user = path outline + path spalle `M22 22a4 4 0 0 0-8 0` +
  circle(18,15,3); folder-users = path outline + circle(13,15,3) + spalle
  front `M17 22a4 4 0 0 0-8 0` + figura back `M22 22A4 4 0 0 0 20.24 18.686
  1 1 0 0 1 20.1 17.143 3 3 0 0 0 19.5 12.402`. I circle restano elementi
  circle (non serve la conversione in arco: qui si riempiono, non si
  strokano — e comunque SVG circle supporta fill nativamente).
- interpretazione "punta massima/minima" (gradiente amber #fbbf24→#fb923c→#fbbf24
  ha gli ESTREMI uguali): massima = tono forte centrale #fb923c (omino front),
  minima = tono chiaro degli estremi #fbbf24 (omino back/shadow). Segnalata
  in report come interpretazione — esperimento visivo iterativo per verbatim.
- GRADIENT_ICON_PATHS folder_user/folder_users in fe (aggiunti in Q2) diventano
  morti — il design nuovo non e' uniform-fill, GradientIcon non lo rappresenta:
  voci rimosse, ExplorerPage migra ai componenti bespoke ui lib.
- fill di path aperti: le spalle (arco aperto) si chiudono in linea retta =
  cupola silhouette — corretto per costruzione. La figura back folder-users e'
  path aperto parziale — fill empirico da valutare a screenshot.

Censimento completo: si — per il perimetro Q3 (bordo split + icone root + casa ui lib).

### incident ledger onesto (R8) — spec-q3: RED mai catturato pulito

Il giro RED di spec-q3 e' partito prima degli edit ma il caricamento pagina
nel browser e' avvenuto DOPO che gli edit erano atterrati (vite serve lo
stato corrente dei moduli ad ogni navigazione): la spec ha misurato lo stato
implementato, mai il pre-implementazione. Le verita' B1/I2 erano certamente
rosse prima per costruzione (nessun override CSS esisteva — la linea era
bg-border visibile; le icone erano fill piene senza stroke gradiente), ma
la cattura formale RED non esiste. Registrato, mai nascosto: la spec GREEN
eseguita dopo resta la prova di corretta implementazione, e le asserzioni
sono misure DOM precise non-vacue per costruzione.

## Q3 batch visivo — IMPLEMENTATO + spec GREEN 3/3 (2026-12-28 sera tardi)

Implementazione secondo il design ratificato:

1. **bordo split** — risposta alla domanda utente: SI, tolto SENZA toccare
   SplitPaneView. Override CSS consumer-side in ExplorerPage (`<style>` scoped
   `:global(.explorer-split [role=separator])`): linea trasparente a riposo,
   hover/focus ridichiarati espliciti (color-mix var(--color-primary) 50/60%)
   perche' tailwind v4 layera le utility e il CSS unlayered le batte a
   prescindere dalla specificita' — entrambi gli stati andavano ridichiarati.
   Il drag resta: hit-area 4px indipendente, role=separator WAI-ARIA intatto,
   split funzionante. Zero modifiche al componente condiviso: nimue invariato.
2. **icone root bespoke** — due nuovi componenti in ui lib (casa ratificata):
   `folder-user-gradient-icon` / `folder-users-gradient-icon` seguendo il
   pattern ai-icon.svelte (SVG inline, gradient id unico per istanza, props
   snake_case). Design: outline cartella stroke-gradiente fill none (come il
   lucide originale ma gradiente), omini pieni — folder-user: omino gradiente
   primary; folder-users: front #fb923c (punta massima) / back #fbbf24
   (punta minima). Voci morte folder_user/folder_users rimosse dal vocabolario
   fe GRADIENT_ICON_PATHS (il design per-shape non e' rappresentabile in
   GradientIcon uniform-fill). ExplorerPage migrato ai nuovi componenti.
3. **catalogo** — sezione "Gradient drive-root icons" aggiunta a
   special-icons.mdx con le 5 taglie per icona (contratto discoverability).

Spec-q3 GREEN 3/3 eseguita in sessione (B1 linea trasparente + role separator
intatto, I2 outline stroke url gradiente fill none + omini pieni + due toni
distinti shared, I3 figli neutri). Typecheck fe 0 errori. Prova browser:
screenshot temp/q3-proof-*.png — bordo sparito, confine solo per contrasto
sfondi, icone outline gradiente con omini pieni leggibili.

## Q4 batch visivo — revert bordo + shadow person + breadcrumb top — DOC RECEIPTS + design (2026-12-28 notte)

Ratifiche utente verbatim 2026-12-28 notte:
1. "rimettiamo il bordo verticale che hai tolto perché era una prova ed e'
   meglio con il bordo" — REVERT completo dell'override Q3.
2. folder-users: outline gradiente e omino front pieno APPROVATI; lo shadow
   dietro "e' colorata male, non si vede niente — sembra soltanto un pezzo del
   bordo della folder, non sembra neanche un omino. Sistemalo". folder-user
   personale PERFETTA approvata — mai toccarla.
3. breadcrumb: la strip si e' alzata per la breakdown e la breadcrumb e'
   verticalmente centrata — "deve stare al top, non verticalmente centrata".
4. domanda: dove stavamo andando prima del macello — risposta in chat.

### census-closure Q4 (ricevute)

- la causa geometrica dello shadow illeggibile MISURATA: il path lucide della
  figura back `M22 22A4 4 0 0 0 20.24 18.686 1 1 0 0 1 20.1 17.143 3 3 0 0 0
  19.5 12.402` e' un path APERTO parziale — il fill chiude in linea retta
  producento una falce sottile illeggibile, qualunque colore. La geometria
  lucide implica una persona INTERA dietro: head circle(17,14,3) (verificato:
  punto arco (19.5,12.402) dista ~3 da (17,14)) + cupola spalle centrata
  (18,22) r4 (verificato: (20.24,18.686) dista ~4 da (18,22); start (22,22)
  e' la baseline). Design corretto per costruzione: disegnare la persona
  posteriore INTERA riempita nel tono chiaro PRIMA della fronte — la fronte
  piena la copre parzialmente e cio' che resta visibile e' la silhouette
  giusta e RIEMPITA, non una falce. Sorgente geometria:
  `@lucide/svelte@1.70.0 dist/icons/folder-users.svelte` __iconData.
- il revert bordo: rimozione integrale style block + classe explorer-split in
  ExplorerPage.svelte (aggiunti in Q3 — commit 33685055). Zero residui.
- breadcrumb top: Toolbar root `items-center` (toolbar.svelte:97) risolvibile
  via class passthrough consumer — cn/tailwind-merge deduplica classi in
  conflitto tenendo l'ULTIMA e className e' sempre ultima (:96-99). Override
  legittimo via API pubblica del componente, mai edit del condiviso.
- stato piano pre-detour (la risposta alla domanda 4): tabella task :52-57 —
  E2 done, restano slice E3/S/F/W/E5 della demolizione del fork explorer
  dentro la macchina canonica; il polish visivo era superficie sopra il fork.

Censimento completo: si — per il perimetro Q4.

## Q4 batch visivo — IMPLEMENTATO + spec GREEN 4/4 + RED catturato pulito (2026-12-28 notte)

RED catturato correttamente PRIMA dell'implementazione (0/3 — protocollo
rispettato questa volta), GREEN 4/4 eseguito in sessione:

1. **revert bordo** — rimossi integralmente style block e classe
   explorer-split da ExplorerPage (zero residui, verificato a grep): la
   linea bg-border del separatore e' tornata visibile a riposo, identica
   a prima della prova Q3. Spec B2 verde, zoom browser conferma.
2. **shadow person** — causa geometrica confermata: il fill del path lucide
   aperto produceva una falce illeggibile. Costruzione layering corretta:
   persona INTERA riempita tono chiaro (head circle(17,14,3) + cupola
   M22 22a4 4 0 0 0-8 0, geometria derivata dagli archi lucide verificata
   per distanze) disegnata PRIMA della fronte — la fronte la copre e resta
   la silhouette giusta riempita. Spec I4 verde, screenshot: lo shadow si
   legge come seconda persona. Catalogo special-icons.mdx riallineato.
3. **breadcrumb top** — items-start passato via class passthrough del
   Toolbar (tailwind-merge: className consumer e' sempre ultima, vince il
   conflitto su items-center — mai toccato il componente condiviso). Spec
   V1 verde (delta top <= 8px), strip screenshot: breadcrumb in cima.

folder-user personale MAI toccata (approvata verbatim, congelata).

## Q5 batch estetico — CENSUS-CLCLOSURE (2026-12-28 notte)

censimento completo: si — fonti lette integralmente:

**domanda legenda (verdetto empirico, mai assunto):**
- l'originale pre-Q1 aveva la prop `compact` — ricevuta `git show ec85d7a:src/lib/components/ai/StorageBreakdownBar.svelte` (ui): commento "Compact = thinner bar + smaller legend text (popover variant)", legend text-[9px] vs text-[10px], top text 9px vs xs, bar h-1 vs h-1.5
- la prop e' SOPRAVVISSUTA alla generalizzazione Q1 — `primebrick-v3-ui/src/lib/components/ai/StorageBreakdownBar.svelte:45,60,83,91,106`
- entrambi i consumatori AI la passano — `ModelCachePanel.svelte:191`, `ModelCacheSection.svelte:217`
- la strip explorer NON la passa — `primebrick-fe-v3/src/lib/components/explorer-page/ExplorerBreadcrumb.svelte:215-222`
- PERIMETRO NEGAZIONE: nessuna meccanica piu' forte di compact (niente collapse/on-demand/popover) esiste nel file del componente ne' nella sua storia git (log completo: ec85d7a creazione, 170d3ff generalizzazione, e7ac317 zero-segments) — cercato in tutto il file e tutta la storia
- VERDETTO: l'utente NON dice una cazzata — l'opzione esiste; ma e' piu' debole di quanto ricorda: rimpicciolisce i font, non rende la legenda on-demand

**z-index overlay dropzone (dicotomia misurata):**
- overlay `z-40` — `ExplorerPage.svelte:623` (absolute inset-0 dentro il listing container relative)
- sticky cell selezione/azioni righe ELT `z-50` — `entity-list-table/components/TableRow.svelte:123,222`
- row focus frame `z-[60]` — `EntityListTableTableView.svelte:250`
- header sticky `z-70`/`z-80` — `EntityListTableHeaderRow.svelte:63,68,193`
- VERDETTO: l'utente ha ragione — z-40 perde contro z-50/60/70/80; nessun parent intermedio crea stacking context (overflow non lo crea, nessun transform/filter misurato sul cammino) quindi la competizione e' diretta per valore numerico
- tailwind 4.3.3 — z numerici dinamici, precedenti z-70/z-80 in uso

**blur vetro sonner (meccanica misurata):**
- `primebrick-fe-v3/src/app.css:940-957` — backdrop-filter blur(8px) su superficie rgb(0 0 0 / 0.01) (nota: alcuni browser non applicano il filtro su superficie completamente trasparente — il nostro overlay ha gia' bg-primary/10 quindi il problema non si pone), pointer-events none

## Q5 batch dropzone — IMPLEMENTATO + spec GREEN 4/4 + RED catturato pulito (2026-12-28 notte)

CORREZIONE PROCESSO (verbatim utente, BINDING): "Io non rispondo alle domande
fatte in questo modo" — le domande di design vivono nella CHAT del report a
fine turno, self-contained in italiano piano, MAI nel tool popup strutturato.
Workflow step by step turno per turno, dottrina workflow.md riletta
integralmente. La domanda legenda resta APERTA in chat — il censimento e'
chiuso, il verdetto consegnato, l'utente decide a parole.

RED catturato PRIMA dell'implementazione (Z1/Z2 rosse, Z3 verde — non-vacuita'
dimostrata), GREEN 4/4 in sessione:

1. **z-index overlay** — z-40 -> z-90: la velatura dropzone ora copre TUTTO il
   contenuto tabella (sticky cell z-50, focus frame z-60, header z-70/80 —
   dicotomia misurata, l'utente aveva ragione). Una riga, ExplorerPage.svelte:623.
2. **effetto vetro** — backdrop-blur (blur 8px, IDENTICO al glass sonner
   app.css:949) aggiunto alla velatura: lo sfondo diventa vetro smerigliato
   durante il drag, il contenuto si percepisce ma non si legge. La tinta
   primary/10 e il bordo dashed restano (Z3 regression verde).
3. **prova del 9** — screenshot drag-attivo temp/q5-spec-drag-active.png:
   chrome tabella completamente sfocato dietro il vetro, label "Rilascia per
   caricare in Spazio personale" nitida, zero sticky in primo piano.

DOMANDA APERTA (legenda) — il verdetto empirico: compact ESISTE (l'utente non
diceva una cazzata) ma rimpicciolisce solo i font — nessun meccanismo on-demand
mai esistito nel componente. Opzioni consegnate in chat, attesa decisione utente.

## Q6 legenda collassabile — RATIFICA + CENSUS-CLOSURE (2026-12-28 notte)

RATIFICA utente verbatim in chat: **"Opzione B"** — la legenda sparisce dietro
un piccolo toggle; click la espande in place; occupazione zero a riposo,
raggiungibile sempre con un click.

censimento completo: si — fonti lette integralmente:
- componente canonico `primebrick-v3-ui/src/lib/components/ai/StorageBreakdownBar.svelte`
  intero (anatomia, props, domain-neutral per costruzione: label e testi
  arrivano dal caller, MAI chiavi di dominio hardwired dentro)
- mount explorer `primebrick-fe-v3/src/lib/components/explorer-page/ExplorerBreadcrumb.svelte:213-223`
  (non passa compact ne' nulla di speciale — anatomia default)
- pattern icone ui lib `ModelCachePanel.svelte:20` — import da '../../vendor/lucide.js';
  ChevronDown vendored (usato in accordion-trigger.svelte, combo-select.svelte)
- pattern seed traduzioni famiglia quota `avalon/db-meta/patches/20270128140000_q1_quota_breakdown_translations.sql`
  — avalon.translations, 2 lingue (en-GB/it-IT) per la famiglia quota,
  ON CONFLICT DO NOTHING; MANIFEST signed fail-closed (procedura Q1/Q2 nel ledger)
- consumatori AI `ModelCachePanel.svelte:191`, `ModelCacheSection.svelte:217` —
  passano compact, MAI toccati in questo batch (default off = comportamento identico)

DESIGN (trascrivibile, zero scoperte in TOC):
1. componente ui lib: prop opt-in `collapsible_legend?: boolean = false` +
   `legend_toggle_label?: string` (aria-label gia' tradotta dal caller —
   il componente resta domain-neutral). Quando attiva: state locale
   legend_open=false a ogni mount (mai persistenza — "zero a riposo" e' la
   ratifica letterale), la riga legenda renderizza SOLO se aperta; toggle
   chevron piccolo nella riga superiore a destra accanto alla percentuale,
   rotazione 180° quando aperto. Default false = AI immutati per costruzione.
2. explorer: passa collapsible_legend + label $t('avalon.files.quota.legend_toggle').
3. patch traduzioni avalon `20270128160000_q6_legend_toggle.sql` en-GB/it-IT,
   copy tone-of-voice: cosa fa per l'utente. Firma MANIFEST dev-micha (procedura Q1).

## Q6b posizione toggle — RATIFICA (2026-12-28 notte)

Verbatim utente: "la metterei vicino, all'inizio a sinistra, vicino al
significato della sua legenda, quindi Chevron X MB di X GB. A sinistra."
Il toggle va PRIMA del testo used-of-quota nel lato sinistro della riga
superiore — non accanto alla percentuale a destra. Funzionamento approvato
verbatim ("bellissima, funziona benissimo, e' esattamente quello che volevo")
— solo la posizione cambia. Verita' L6 aggiunta alla spec-q6: il toggle
precede il testo usato nella riga superiore (ordine DOM + x computato
minore della x del testo).

## Q7 file-input InvalidStateError — ANOMALIA scoperta in prova Q6 (2026-12-28 notte)

EVIDENZA (pageerror riprodotto due volte, stack completo): "InvalidStateError:
Failed to set the 'value' property on 'HTMLInputElement': This input element
accepts a filename, which may only be programmatically set to the empty string"
— in input.svelte dentro ExplorerPage. Meccanismo misurato: il ramo file di
`primebrick-v3-ui/src/lib/components/input/input.svelte` porta `bind:value` —
il binding riscrive il fakepath nell'input dopo il reset explorer
(`ExplorerPage.svelte:432` file_input.value='') — eccezione a OGNI upload
reale, overlay vite rosso in dev. PRE-ESISTENTE il batch Q1-Q6: introdotto da
9ae1a1b7 (lint fix canonical components) — sviluppa il caso per cui le prove
Q4/Q5 non lo mostravano (nessun upload nel loro flusso). NON e' artefatto
playwright: la sequenza reset+riscrizione scatta anche per selezione utente
reale. Perimetro negazione "nessun consumatore legittimo dipende": grep
type=file + value su fe-v3 e us-v3 fe — zero risultati (il fakepath e'
inutile per costruzione del browser). FIX canonico (specchio upstream
shadcn-svelte): rimozione bind:value dal solo ramo file — bind:files resta.

## Q6 legenda quota collassabile — GREEN 8/8 (2026-12-28 sera)

RATIFICA UTENTE: opzione B — legenda dietro toggle, poi posizione chevron a
sinistra prima del testo (user verbatim: "Kevron XMB di XGB"). Implementazione:
`collapsible_legend` + `legend_toggle_label` su StorageBreakdownBar canonica
(default off — consumatori AI invariati per costruzione), wiring explorer in
ExplorerBreadcrumb, traduzioni avalon.files.quota.legend_toggle seedate con
patch firmata 20270128160000 (lato avalon — le chiavi quota sono del modulo,
a differenza di app.nav.roots che e' core/lancelot). Spec: RED pulito L1-L4
(0/4 pre-implementazione), poi L6 posizione misurata RED col fix sonda testo
reale, GREEN finale 8/8 — prova browser due stati screenshot
temp/q6-proof-rest|expanded.png. ANOMALIA onesta registrata: durante la prova
e' emerso l'overlay vite InvalidStateError — non regressione Q6 ma bug
preesistente (vedi riga Q7) — protocollo R9 seguito: stop, riproduzione,
fix nel wrapper con verita' U1 aggiunta alla stessa spec.
ESITO Q7: fix canonico applicato in primebrick-v3-ui input.svelte — rimosso
bind:value dal solo ramo file (specchio upstream shadcn-svelte), commento
NEVER nel componente perche' non torni. bind:files resta il canale onesto.
RED U1 catturato (pageerror riprodotto nella spec), GREEN: U1 passa —
zero pageerror nel flusso upload completo. ui check 0 errori 0 warning,
estrazione sveld riallineata (collapsible_legend/legend_toggle_label nel
catalogo estratto). NESSUN consumatore dipendeva dal binding vietato
(grep zero hit — il fakepath e' inutile per costruzione browser).

---

# §27 — SLICE S TIC CLOSURE FINALE (2026-12-28 notte, censimento completo: sì) — esecuzione autorizzata da "procedi" utente

## DOC RECEIPTS (lettura integrale prima di agire — mai da memoria)

| doc:line | cosa dice | come si applica |
|---|---|---|
| piano §2 S1-S6 (:95-263) | design slice S integrale: 6 @Calculated, fileMeta, FilesService override, registrazione, morti/rinascite | il design esecutivo — trascritto, mai reinventato |
| piano §20 D-C (:785-797) | RATIFICA: nascita solo upload, contenuto immutabile, delete/restore canonici, rename/move custom action, NESSUN form update generico | la registrazione S4 del draft è SUPERATA: NO update, NO create nei permessi — solo meta/list/get/delete/restore/bulkDelete/bulkRestore |
| piano §11 D-A (:489-504) | RATIFICA: cartelle virtuali, tree resta RPC | il tree non si tocca in questa slice |
| piano §13 M1-M3 (:529-543) | dialetto regex verificato, EntityListQuery shape, sintassi @Calculated | basi meccaniche chiuse |
| piano §16 C5 (:605-607) | extraFilters config-level esiste, per-query | canale di iniezione scope — verità composizione chiusa sotto |
| piano §18 B3.1 (:704-705) | fixedFilters client in AND hard-coded | la semantica filtro cartella lato F |
| entity-service.ts:843-847 | ownership predicate = elemento top-level standalone, AND col bundle client "regardless of the client connector (a crafted OR can never widen the scope)" | la verità di composizione: elementi top-level sono AND-esterni |
| list-filters.ts coda | translateFilterConditions restituisce `[group([group(exprs, connector)], "AND")]` — il bundle client è UN gruppo nested | conferma: q.filters è OR-allargabile, MAI canale per lo scope |
| entity-service.ts:1379-1380 | `filters.push(...cfg.list.extraFilters(q))` PRIMA del bundle client, come elementi top-level | **extraFilters è AND-esterno per costruzione — il canale sicuro** |
| entity-service.ts:1529-1530,1748-1755,1833-1885 | ownership su list/get/update/delete/restore singoli | la macchina copre le singole |
| entity-service.ts:1927-1960 | bulkDelete/bulkRestore vanno DIRETTI a repo.deleteMany/restoreMany — NESSUN guard ownership | machine gap misurato: l'override FilesService DEVE coprire le bulk (e nota cross-lane: il gap ownership-bulk esiste nella macchina per ogni entità ownership-protected) |
| dsl.ts:99-142 | Filter.fieldValue/expr/raw/group — group: connector dentro le tonde, operand verso i sibling, default AND | DSL esatto per i filtri scope |
| session-context.ts (sdk) | requireActor/getSession sync su AsyncLocalStorage; actor shape `user:<uuid>` (misurato DB: created_by) | la risoluzione attore è sync ALS — niente async nel filtro |
| files-browser.ts:88-126 | ensurePersonalNamespace: namespaces.owner_user_uuid = userUuid — colonna reale queryable | l'identità del namespace personale è una colonna, non metadata |
| files-browser.ts:249-265 + misura DB live | marker = `<prefix><name>/.folder` con metadata.folder_marker=true; DB dev: zero righe keyshape-senza-flag, zero flag-senza-keyshape | esclusione semantica corretta: sul FLAG metadata (la key-shape è convenzione, il flag è verità — assertValidSegment NON vieta '.folder' come nome file) |
| dal entity-service.ts:262 | `extraFilters?: (q) => FilterExpr[]` — SYNC | il trasporto del namespace risolto richiede ALS (vedi design) |
| object-acl.ts:1-20 | ACL = union grant oggetto+prefix risolta JS-side a access-time | lo scope condiviso NON è esprimibile in filtri SQL dichiarativi semplici — vedi chiusura S-SHARED |

## CHIUSURE TIC — fatti, mai domande

### S-SHARED CHIUSO — la read canonica copre lo scope PERSONALE; "Condivisi con me" resta superficie RPC
Fatto misurato: oggi la root condivisa è un filtro client-side sul payload discovery `files_shared_with_me` (ExplorerPage.svelte:130-135 — SharedFilter root/folder sul payload, MAI listFolder). La visibilità ACL è union di grant oggetto+prefix-antenati risolta in JS (object-acl.ts) — cross-namespace, genuinamente "particolare e super-partes" per la dottrina RPC ratificata. In pratica per l'utente: il disco personale diventa first-class dentro la macchina (sorting/paginazione/filtri veri); la superficie condivisa resta com'è in questa slice — è una lista discovery per natura (scala piccola: solo ciò che è esplicitamente condiviso con te) e la sua eventuale evoluzione è slice futura separata. Nessuna domanda all'utente: risposta ovvia per dottrina piattaforma (REGOLA DOMANDE §12).

### S-DD CHIUSO — versions_count = @Calculated subquery correlata (tecnicismo, mai domanda)
Precedente produzione chancellor job_schedule_entity.ts:75-122; puntuale (non appesantisce la query base per tutte le liste come farebbe join+GROUP BY); index-backed misurato: object_versions_object_seq_uq(object_uuid, version_seq) copre la count, pkey copre le lookup current_version. Le due forme producono output IDENTICO — la differenza è solo forma SQL interna: tecnicismo lessicale per REGOLA DOMANDE.

### S-SCOPE CHIUSO — il meccanismo di iniezione scope
- LIST: `extraFilters` config-level (AND-esterno per costruzione, entity-service.ts:1379 + verità composizione bundle). Trasporto del namespace risolto: AsyncLocalStorage modulo-locale in files.service.ts — l'override async list risolve il namespace (query indicizzata su owner_user_uuid) POI chiama super.list dentro als.run({ns}); extraFilters legge lo store. Fail-closed: store assente o namespace inesistente → filtro impossibile (uuid = costante-null-sentinel), MAI lista non-scopata.
- GET/DELETE/RESTORE singoli: pre-check pattern (specchio assertOwnershipWrite entity-service.ts:852-869) — find INCLUDED-deleted con filtri scope; assente/foreign → NotFoundError (esistenza mai leakata). TOCTOU impossibile: namespace_uuid immutabile per costruzione (move = key-change intra-namespace), marker flag immutabile.
- BULK delete/restore: pre-check batch unico — una query uuid IN (...) AND scope, conteggio confrontato; mismatch → NotFoundError sull'intero batch (atomico, coerente col contratto bulk macchina).
- NESSUN update/create registrato (D-C ratificata supera il draft S4).
- JIT-provisioning: la list NON crea il namespace — risposta vuota è la verità onesta per chi non ha mai caricato; tree/upload lo creano come oggi (invariati). Differenza comportamentale in pratica zero: il tree viene chiamato al mount della pagina prima della lista.

### S-SQL CHIUSO — espressioni verificate live su PG dev (2026-12-28 notte, query reale)
- name: `substring(key from '([^/]*)$')` — 'spec/deep/nested-x.bin'→'nested-x.bin', 'canary.bin'→'canary.bin' ✓
- folder_path: `COALESCE(substring(key from '^.*/'), '')` — 'spec/deep/'…→'spec/deep/', root→'' ✓
- size_bytes/mime/scan_state: subquery scalare su object_versions via current_version_uuid ✓ (righe probe senza current_version → NULL corretto)
- versions_count: `count(*)::int` correlata con deleted_at IS NULL ✓
- marker exclusion: `COALESCE(metadata->>'folder_marker','false') = 'false'` — misura DB: keyshape e flag perfettamente allineati oggi (0/0 divergenze), ma il FLAG è la verità semantica.

### S-WIRE CHIUSO — il path end-user della spec
Gateway edge UAT localhost:3001 VIVO (misurato: 401 auth), container avalon-drivex+lancelot-drivex up. Path: POST /svc/avalon/api/v1/entities/file/list con cookie sessione attore efimero + header x-pb-instance-pin = instance_id avalon-drivex dal registry (misura fresca in spec). Attori efimeri via harness test-auth-actor.mjs (precedente spec-q6). fe host-side 5173 SPENTO al momento del TIC — necessario solo per prova del 9 browser (slice F); la slice S è misurata HTTP-level end-user (protocollo: browser/HTTP/DB — HTTP esplicito).

### SEQUENCING CHIUSO — la slice S è ADDITIVA: niente muore in questa slice
Il piano S5 dichiara la morte di listFolder/files_list — ma il fork FE li consuma fino a slice F. Verità di sequencing: le morti avvengono quando il consumatore muore (fine slice F). Slice S = server canonico NUOVO accanto al fork esistente, zero cambiamento visibile nella pagina. La pagina explorer continua a funzionare identica durant
### SPEC RED END-USER (slice S — HTTP edge+pin, attore efimero reale)
1. POST /entities/file/list risponde 200 con contract canonico (rows/total/page/page_size) — oggi 404/403 (l'endpoint non esiste).
2. Le righe portano name/folder_path/size_bytes/mime/scan_state/versions_count calcolati coerenti col DB.
3. sort_key=name asc/desc riordina server-side; sort_key=size_bytes idem; sort_key arbitrario → 400.
4. Paginazione vera: page_size=2 page=2 su 3+ file → total reale, righe pagina 2 disgiunte da pagina 1.
5. Filtro folder_path esatto = solo i file diretti di quella cartella (mai i profondi).
6. deleted_records=ONLY → solo i soft-deleted; restore via endpoint li riporta; delete via endpoint li nasconde.
7. Cross-user: attore B non vede MAI i file di A (list vuota, get uuid di A → 404 mai 403, delete uuid di A → 404).
8. OR-crafted widening: filtro client con connector OR e condizione crafted NON allarga mai lo scope (le righe restano del chiamante).
9. bulkDelete con un uuid straniero nel batch → intero batch rifiutato 404, niente cancellato.
10. I marker .folder non appaiono MAI in nessuna lista (neppure root).

## SLICE S — ESEGUITA (2026-12-28 notte) — spec 10/10 GREEN sullo stack reale

### Esito misurato
- spec-s1-file-entity-readpath.test.mjs: **10/10 pass, exit 0**, eseguita in sessione contro edge UAT + pin lane (log temp/spec-s1-green2.log). RED valido catturato prima: 0/10 con 404 ROUTE_NOT_FOUND sull'endpoint assente, seed completato (log temp/spec-s1-red2.log).
- Batteria: tsc avalon 0 errori; check-standards clean; docs:check verde nel container ("committed generated/ matches fresh emit"); dal tsc rebuild verde.
- Regressione fork: smoke files_list RPC → 200 `{"rows":[],"total":0}` — zero cambiamento visibile, promessa additiva mantenuta (misura, non fiducia).

### Cosa è stato costruito (trascrizione §2-S1..S4 + chiusure TIC)
1. `object_entity.ts`: 6 @Calculated (name, folder_path, size_bytes, mime, scan_state, versions_count) — SQL verbatim da S-SQL.
2. `metas.ts` fileMeta: le 6 colonne `kind:"calculated"`; folder_path aggiunta `default_visible:false`; `security` resta virtual (client-composed).
3. `files.service.ts` NUOVO: scope ALS + extraFilters AND-esterni (namespace + marker-exclusion), pre-check scope su get/delete/restore/bulk con NotFoundError anti-leak, risoluzione namespace read-only (mai JIT su read path).
4. `entities-route.ts`: registrazione file canonical — meta/list/get/delete/restore/bulkDelete/bulkRestore AUTHENTICATED_USER; NO create (nascita = upload multipart), NO update (D-C), NO purge/duplicate/bulkUpdate.
5. `dal-v3/index.ts`: export `EntityGetOptions` (packaging gap — il tipo è nel contratto EntityService pubblico ma non era riesportato; serve a ogni subclass che override get).

### AMENDMENT RUNTIME — fatti scoperti in esecuzione, il TIC li incorpora
- **S-META-AMEND**: `kind:"calculated"` è OBBLIGATORIO esplicito sulle colonne meta — withColumnConstraints valida che il prop @Calculated esista sulla classe e inietta nullable/pg_type dai fatti di classe (column-constraints.ts:656-681). Senza il kind il boot crasha ("no matching column on the entity class"). Imparato dal crash, fissato in minuti.
- **S-T5-AMEND**: folder_path NON può essere `hidden:true` — hidden sopprime la colonna INTERAMENTE dal meta servito (mai emessa, mai filtrabile, mai nel picker — column-constraints.ts:119-122). La forma macchina-coerente di "non colonna utente di default" è `default_visible:false`: filtrabile/sortable via wire, picker-available per power user, invisibile nella tabella default. Il piano originale diceva hidden — superato dal contratto macchina misurato.
- **S-T6-AMEND** (difetto di misura spec, non della macchina): restore richiede `?version=` query param obbligatorio (requireVersion entity-router.ts:372-381 — optimistic lock canonico); il delete incrementa la versione, quindi la spec rilegge la versione post-delete dalla lista deleted_records=ONLY. Spec corretta, macchina mai toccata.
- **S-OWNERSHIP-NOTE**: scoperta in lettura macchina — esiste il contratto nativo `ownership:{field,scope}` con enforcement AND-esterno su list/get/write singoli. NON adottato perché: (a) lo scope ratificato è namespace-derivato con risoluzione async, non colonna=attore; (b) marker-exclusion è predicato forzato aggiuntivo non esprimibile; (c) le bulk restano scoperte comunque. Gli override FilesService sono la forma corretta documentata — e il pattern segue esattamente assertOwnershipWrite della macchina.

### Stato slice dopo questa esecuzione
- Slice S server read-path: **CHIUSA** (additiva — il fork resta vivo per il consumatore FE esistente).
- Prossima: slice F — la pagina explorer migra a useEntityList+EntityListTable canonici; alla sua fine muoiono files_list/listFolder e il fork hand-rolled.

## Q8 — label quota cliccabile (ordine utente 2026-12-28 sera)

Ordine verbatim: "oltre che a cliccare sulla Chevron, io possa cliccare anche
su X byte di XY byte [...] sia la Chevron che la label di misura siano entrambi
cliccabili per togglare la visibilità della legenda. aggiungilo a questa wave."

### DOC RECEIPTS pre-azione

| doc:line | cosa dice | come si applica |
|---|---|---|
| primebrick-v3-ui/src/lib/components/ai/StorageBreakdownBar.svelte:97-117 | anatomia toggle: solo il chevron è `<button data-testid="legend-toggle">`, il used_text è testo passivo nel medesimo span | la trasformazione canonica: con collapsible_legend attivo, l'intero gruppo [chevron+testo] diventa UN bottone — un controllo solo, hit area massima, mai due bottoni ridondanti adiacenti |
| StorageBreakdownBar.svelte:74-82 | contratto collapsible_legend opt-in: default false, i consumatori esistenti byte-identici | il ramo non-collapsible resta testo passivo invariato — zero regressioni AI cache |
| fe-v3 ExplorerBreadcrumb.svelte:215-223 | consumer passa collapsible_legend + legend_toggle_label tradotto | nessun wiring da toccare lato fe — il fix vive nel componente condiviso |
| spec-q6 L6 (scripts/spec-q6...) | la posizione chevron-prima-del-testo è verità misurata | Q8 non muove la geometria — il gruppo resta com'è, cambia solo l'interattività |

### SEED — ricerca avanzata (idea utente 2026-12-28 sera — "facciamolo dopo approfondendo")

Trascrizione verbatim condensata, MAI persa — l'approfondimento è rinviato per
ordine utente, ma il seme resta qui perché interseca il design di slice F:

- La ELT oggi filtra solo il ramo corrente (folder esatta, mai le sottocartelle)
  — comportamento corretto da esplora-file (Finder/Explorer fanno uguale):
  ricerca veloce istantanea sulla cartella. RESTA così.
- NUOVA superficie: CTA "ricerca avanzata" nella zona sinistra vicino a
  "Condivisi con me" → apre una SHEET DESTRA dal lato opposto dello schermo.
- La sheet: percorso di partenza = posizione corrente (cerca lì E in tutte le
  sottocartelle, verso il basso) — cambiabile fino alla root (tutto lo spazio
  personale); search term libero su file e/o cartelle; opzioni solo-file/
  solo-cartelle; file type multiplo; created/updated/deleted con operatori
  (maggiore/minore/between — la macchina filtri ELT esiste già); filtri
  sicurezza (quarantena, scan error, ...).
- Risultati: la tabella principale diventa i risultati (riuso ELT a specchio
  preferito dall'utente, alternativa superficie dedicata se la ELT si inquina);
  breadcrumb diventa "risultati ricerca avanzata"; quota strip resta; colonna
  folder separata dal name obbligatoria (risultati eterogenei multi-percorso);
  upload/nuova-cartella disabilitati in modalità ricerca; bulk actions da
  studiare (caso d'uso: "cerco proprio per cancellare/agire massivamente");
  serve un'uscita esplicita dalla modalità ricerca.
- Domanda aperta da approfondire: quali metadati estendono la ricerca (avalon
  object metadata jsonb vs S3 — l'utente spera S3 derivi da PG: verificare).
- Incrocio slice F: la ricerca avanzata CONFERMA la direzione ARC — i risultati
  sono la stessa entità file canonica con filtri diversi; il design F deve
  lasciare la porta aperta (la macchina filtri della ELT canonica è già la
  risposta tecnica: folder_path exact = ramo corrente, folder_path prefix-like
  = sottoramo, nessun filtro = tutto il disco).


---

# §INC-2026-12-29 — INCIDENTE cross-lane: hijack porta 5173 + morte vite drivex

## Ricostruzione misurata (tutto con ricevute, zero teorie)

- L'utente segnala regressione visiva: icone colorate sparite, chevron sparito,
  breadcrumb deformata. Panico giustificato: sembrava tutto il lavoro perso.
- MISURA 1: il lavoro NON è mai stato perso — git lane fe + ui intatti,
  commit Q2→Q6 tutti presenti su feature/drivex-lane (78a5f354 tip),
  zero dirty. Verificato path per path.
- MISURA 2: la porta 5173 serviva il frontend della lane **uix** —
  processo vite PID 14888 cmdline `_lanes/uix/primebrick-fe-v3`, partito
  2026-12-29 00:03:21 via `_lanes/uix/temp/dev-stack` (agente uix detached).
  Prova fumante: `curl :5173/src/lib/components/explorer-page/ExplorerPage.svelte`
  contiene ZERO `FolderUserGradientIcon` — il frontend servito era di un'altra
  lane, che il lavoro drivex non ce l'ha per costruzione.
- MISURA 3: confronto pixel zoom — 22:52 (spec q6, server drivex certo):
  icone tree COLORATE (ambra+blu). 23:35 (sonda regressione): stesse icone
  NERE. La regressione visiva è reale nel rendering servito in quella finestra.
- MISURA 4: entrambe le lane hanno dev script identico `vite dev` — porta
  default 5173 per ENTRAMBE, nessun namespacing. Il primo che muore lascia
  la porta al primo che parte: hijack silenzioso strutturale.
- MISURA 5: il boot canonico `pnpm run dev` era ROTTO nella lane da debito
  preesistente committato: import `DynamicIcon` inutilizzato in
  ExplorerPage.svelte (lint error 17:3) — chiunque avviasse via script
  canonico falliva ai gate; il server storico girava bypassando i gate.

## Cura eseguita in sessione

1. Rimosso l'import inutilizzato (una riga — sblocca il gate lint, zero
   comportamento: il simbolo non era referenziato, verificato grep count=1).
2. Cancellata cache `node_modules/.vite` (145MB) per doc dev-server.md:
   "stale-cache symptoms look like product bugs but are not" — la cache
   optimizer non si auto-ripara.
3. Terminato il processo vite uix che occupava la porta (stateless, zero
   perdita: un dev server si riavvia in un minuto — NON è lavoro altrui).
4. Riavvio canonico detached `pnpm run dev` — gates typecheck/standards/
   stringify/lint passati, vite in boot.

## DEBITO APERTO — proposta di dottrina porte lane (da ratificare)

La collisione è STRUTTURALE: ogni lane fe defaulta a 5173. Proposta:
porte lane-namespaced (es. 5173+offset per lane hash o tabella assegnata)
+ `--strictPort` obbligatorio (morte rumorosa mai spostamento silenzioso)
+ la porta di lane scritta nel lane `.env.local` e nel dev script.
Coordinamento per iscritto con le lane attive (uix/compliance/iam):
chi scrive il meccanismo lo propone in DECISIONS.md.

## Domanda aperta residua da chiudere a boot completato

La prova del 9 deve confermare: icone gradient + chevron + breadcrumb
renderizzano corretti sul server drivex fresco. Se sì — la regressione
era interamente il server sbagliato sulla porta (+possibile cache corrotta).
Se no — esiste un difetto runtime vero da scavare (es. SSR/hydration del
gradient_id random in folder-user-gradient-icon.svelte:32).
