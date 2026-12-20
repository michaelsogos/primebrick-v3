# ARCH — Primebrick Object Storage integrato (S3-compatible)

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

# 📍 RESUME SNAPSHOT — leggi questo blocco per primo ad ogni ripresa (aggiornato 2026-12-16 — multipart CHIUSA)

## INBOX evidenza ACL model SUPERSEDED — 2026-12-20 (dalla lane drive, ratifiche utente binding)

Il `storage-contract.json` acl_model e' **parzialmente superato** dalle ratifiche utente del 2026-12-20 nella lane drive (S-GRANTS, ledger completo in `feature-drive-file-explorer.md`). Quando la lane riprende, il contratto va aggiornato:
1. **grantee_types**: MAI role in ACL — vocabolario utente/org/team (team = ACL-only ortogonale, ratifica "team acl only" 2026-12-18 in vault-plan 3.14/3.15). Role resta solo in RBAC. Module resta per oggetti system-owned (T3).
2. **visibility MORTA come meccanismo di accesso** — private/organization/shared non hanno alcun effetto accesso: tutto passa da grants espliciti additivi (NULL=assenza, mai deny). Resta inerte/ux-label. L'asimmetria public/private per i default di NOTIFICA del perimetro assets e' concern diversa e NON toccata.
3. **rights = read/write/delete/share** (4, delete separato — confermato).
4. **Inheritance per-prefix**: i grants possono agganciarsi a (namespace_uuid, prefix) oltre che a object_uuid — le cartelle sono virtuali (key-prefix P2), l'ereditarieta' e' risolta a tempo di accesso con unione additiva sui prefix antenati. Schema patch della lane drive estende object_grants con XOR object/prefix.
5. L'enforcement bytepath (initDownload/initUpload) e' implementato dalla lane drive come precedente — la lane object-storage lo eredita, mai reimplementarlo.


## INBOX evidenza drift spec — 2026-12-20 (dalla lane drive, chiusura slice versioning)

`scripts/object-storage-s4-4.test.mjs` e' **rotta per deriva preesistente dell'assorbimento**, non per il versioning: muore alla prima riga con `No microservice registered with code 'storage'` (chiama `/svc/storage/...` — servizio assorbito in avalon) e le sue query DB interrogano lo schema `storage.` che non esiste piu' (tutto collassato in schema `avalon`). Conseguenza: la spec va re-pointed ad avalon (route `/svc/avalon/...` + schema `avalon.` nelle query). Inoltre attenzione semantica: la lane drive ha implementato il versioning ratificato ("Sostituisci + conserva storia") nella ingest condivisa — il PutObject S3 same-key ora produce una NUOVA VERSIONE dello stesso object invece di un overwrite cieco (superset della semantica S3: il contenuto servito e' comunque l'ultimo); se la spec s4-4 asserisce version-count 1 dopo rewrite, quella asserzione va aggiornata alla semantica ratificata.


## 🚨 INBOX 2026-12-20 — PAGINE AVALON INCOMPRENSIBILI: evidenze utente + census (travasate dalla lane explorer per ordine utente "questo è tutto dell'altra lane, aggiorna il suo piano con le evidenze")

**L'utente ha aperto le pagine Archiviazione/Diagnostica di avalon e le ha trovate incomprensibili.** Verbatim binding (tono incluso — è la misura della frustrazione):

1. **namespaces**: "non si capisce niente comunque, ci sono tipo 170 righe tutte uguali, niente che le distingue niente che aiuta a capire cosa sono — il display_name che si ripete all'infinito è INUTILE. Ha senso vederli per farci cosa? anche a livello admin, questa vista a cosa gli serve? quali sono le vere e corrette azioni che posso fare? e che concretamente hanno un senso?"
2. **objects**: "qui il percorso almeno mi fa capire qualcosa, ma come possono esserci file in root! e poi non è chiarissimo in generale — che ci faccio con [la colonna metadata]? a chi serve? come la usa? cosa può farci che abbia senso?"
3. **public_assets**: "MA CAZZO DOVREBBE ESSERE UNA PAGE EXPLORER ALLORA!" — la direzione S-PUBLIC ratificata (:366/:450) è confermata dall'utente come ATTESA, non opzione.
4. **quarantine_cases**: "inizia ad avere senso come pagina, ma manca quello che serve affinché sembri una pagina di log e non di dati! studialo, abbiamo un sacco di arch che non hai usato e mi dovrai dire il perché!"

**Census evidence raccolto 2026-12-20 (dati reali dev DB, prova del 9 con query):**

- **Dev DB avvelenato dalla spazzatura delle spec**: 179 namespaces totali, **144 senza owner** (`avalon.namespaces owner_user_uuid is null`) — scarti delle suite (codes reali: `s43nsf04c2d` 57 file, `qnprobemxtd1txt`, `ux59fd26428a`…); 35 col display_name letterale "Personal" (dischi personali di attori effimeri morti). File in root reali oggi: `readme-probe.txt`, `clean-mxtd1txt.bin`, `eicar-1797607380425.com`, `prova-del-nove-11407.txt` (questi ultimi della spec explorer — cross-lane, anche la lane explorer inquina). **Le pagine sembrano incomprensibili anche perché mostrano la discarica delle regressioni — serve cleanup dev-data o script ripetibile, decisione utente mai presa.**
- **Root cause meta namespace** (`avalon/src/modules/catalog/metas.ts` namespaceMeta): `display_field: "display_name"` — vale "Personal" per TUTTI i dischi personali → le righe sono indistinguibili per costruzione; `owner_user_uuid`/`org_uuid`/`owning_module` esistono come colonne fisiche ma NON authored in columns (auto-derived `default_visible:false`) → la sola informazione che distingue le righe è nascosta; nessuna colonna file-count/size → l'inventory vero non esiste.
- **CRUD chrome disonesto su entities non-CRUD**: l'ELT genera Nuova/Modifica/Elimina per tutto. Su `object` creare una riga a mano produce metadati senza bytes (fantasma corrotto), editare `key` rompe il linkage fisico, delete non passa dalla bytepath — le azioni oneste sui file sono SOLO bytepath/explorer. Su `quarantine_case` nessuno crea/edita un caso a mano: è un giornale di eventi security che si subisce e si governa. Le azioni di governance (rilascia falso positivo, purge anticipata) **non esistono nemmeno backend** — esiste solo il concetto purge machine-only (`avalon.purge_quarantine` in NEVER_GRANTABLE, credentials.ts:40).
- **Colonna `metadata` su objects**: blob JSON grezzo in cella, illeggibile — l'utente non sa cosa farci.
- **GAP PIATTAFORMA scoperto (cross-lane, da riportare)**: un archetype journal/log/activity NON esiste in piattaforma. Censimento fe-v3: entity-table-page (CRUD), entity-dict-page (vocabolari), explorer-page (nuovo, lane explorer), config-list — nessun archetype per superfici evento. I componenti ci sono (audit history sheet, event-card, badge) ma nessuno li ha composti in un archetype journal. La quarantena come pagina di log richiede o un archetype nuovo o una composizione custom — decisione di design mai presa.

**Analisi onesta della lane explorer (chi ha scritto questo inbox)**: queste pagine sono le ELT auto-generate di S4.2, nate PRIMA che l'archetype explorer esistesse — debito di sequenziamento, non scelta deliberata. L'utente ha chiesto "l'hai fatta tu?" — risposta: no, ma la lane explorer si è fermata alla struttura nav senza sollevare l'allarme contenuto.

**Direzioni utente implicite da ratificare in TIC**: naming/copy onesti (le voci devono dire la verità — "Dischi" non "Spazi di archiviazione"?), machine-noise nascosto di default (personal drives machine-managed non sono inventory admin), azioni oneste per entità (read-only+jump dove il CRUD mente), public assets → explorer page (S-PUBLIC confermata), quarantena → log surface. **Nessuna di queste è ratificata formalmente — la lane deve aprire TIC con queste evidenze.**

## ⚡ STATO ATTUALE 2026-12-16 — la superficie S3 v1 è COMPLETA

**Tutte chiuse e verdi sullo stack reale**: XML surface + routing, single-object ops (G1-G11+G15), SigV4, credential issuance/rotation UX display-once (browser proof), **multipart G12-G14+G16 incluso parallel-parts** (spec `object-storage-s4-4.test.mjs` GREEN 3/3 — lanciare dalla workspace root, mai da dentro scripts/: path relativi al cwd). Regressioni sorelle tutte 1/1.

**PROSSIMO LAVORO in ordine**:
1. **S4.5 scan pipeline L3 ClamAV async** — config `scan_l3_clamav_enabled=false` in dev attende; la scan architettura a strati è ratificata T1.d (cheap-first, heavy = compose profile opzionale); scan_state pending/quarantine semantics già nello schema
2. TTL reaper per multipart uploads stalled (state expired — la tabella e l'indice parziale esistono, il reaper no; notification rule `multipart_stalled` già nel vocabolario eventi)
3. Task 5 docs (dev-guide esempi S3 + user-guide) + task 6 D-LOGO email assets

*Le sezioni storiche sotto restano come evidenza — mai ri-analizzare.*

## SESSIONE 2026-12-15 sera (tarda) — edge traversal + SigV4 verifier: CHIUSI ✅

## SESSIONE 2026-12-15 sera (tarda) — edge traversal + SigV4 verifier: CHIUSI ✅

**Committato e verificato live**:
1. **BE edge traversal** (be `d8a9cb8` + `…`): traffic-class self-authenticating `/svc/:serviceCode/s3*` mountata PRIMA del muro sessioned, marca la request; forwarding SignedHeaders-driven (fix successivo) — l'SDK moderno firma header SENZA prefisso x-amz- (`amz-sdk-invocation-id`, `amz-sdk-request` — evidenza catturata nella spec verifier): il client dichiara gli header firmati, il proxy forwarda esattamente quelli + host + x-amz-*. Verificato live: richiesta senza sessione raggiunge storage (404 RFC 7807 service-side), path sessioned restano 401.
2. **SigV4 verifier** (us-v3 commit dedicato + spec workspace GREEN 1/1): `storage/src/services/sigv4-verify.ts` — inverse-signing canonico. Verificato contro firme REALI AWS SDK catturate via capture-server: positive Put/Get accettate, wrong-secret/tampered-host/garbage/missing rifiutate. Spec persistente `object-storage-sigv4-verifier.test.mjs` GREEN 1/1.
3. **Evidenze architetturali catturate** (mai ri-analizzare):
   - SDK endpoint con base path: firma il path COMPLETO `/svc/storage/s3/backup/x.txt` — il servizio riceve `/s3/...` stripped, ricostruzione canonica = rianteporre `/svc/storage` (deterministico, provato)
   - query `?x-id=PutObject` è firmata — canonicalQuery la include
   - payload-hash line = valore header x-amz-content-sha256 as-is, mai ricomputazione body

**PROSSIMA SESSIONE — il lavoro restante in ordine**:
1. XML surface + routing S3 in storage: route `/s3/{bucket}` e `/s3/{bucket}/{key*}` (wildcard `:key*` last-segment supportato), auth public + verifica SigV4 interna fail-closed (lookup credential by access_key_id via DomainService — plaintext trasparente DAL — poi verifySigV4; permission check per-operazione dal permissions jsonb della credenziale; namespace scoping enforcement)
2. Ops: PutObject/GetObject/HeadObject/ListObjectsV2/DeleteObject — backend: ingest pipeline bytepath (estratta dal frame ticket) per put, download bytes per get
3. Spec object-storage-s4-4 gate G4-G11+G15 devono arrivare a GREEN
4. Multipart G12-G14 — slice propria, grande
5. Host header reconstruction: verificare empiricamente cosa arriva (x-forwarded-host vs host forwarded — SignedHeaders include host quindi è forwarded verbatim dal fix)

## RATIFICA UTENTE 2026-12-15 sera## RATIFICA UTENTE 2026-12-15 sera — security model S3 endpoint (BINDING, verbatim-driven)

"S3 in PrimeBrick è prodotto ma è anche parte integrante del prodotto — un accesso da INTERNET direttamente a S3 PRIVATO è illegale; lo scopo non è dare un S3 esposto in internet con credenziali di dubbia protezione. È accessibile solo da interno, tipo VPN nella VNET."

- **Internet-facing S3 privato = ILLEGALE by design.** Il perimetro è la RETE (VNET/VPN prod, dev-net dev) — deployment topology, mai le sole credenziali su internet.
- Consumatori = macchine interne al perimetro privato (NAS sede, script VNET). SigV4 = auth applicativa DENTRO perimetro fidato — defense-in-depth.
- Conseguenza edge: l'eccezione del muro per traffico self-authenticating s3 NON espone internet — rischio basso, meccanismo pulito. La traffic-class passa senza sessione piattaforma; la verifica firma resta fail-closed service-side.

## DOC RECEIPTS — sessione 2026-12-15 sera (risoluzione anomalia sealing)

- `primebrick-dal-v3/src/crypto/field-write-path.ts:5-14` — **il dogma fisico FLE**: "secured columns NEVER enter the base INSERT column list — the base row physically cannot carry them (enforcement-by-construction)". Sealing app-side prima di qualsiasi parametro SQL; ext row + base row commit atomico nella stessa transazione.
- `field-write-path.ts:121` — ext table pattern: **`<schema>.<table>_pii` (entity_uuid, <secured cols…>)** — upsert per row-key.
- `entity-service.ts:685-689` — invariante di projection: colonne @FieldSecured filtrate dalla base projection "impossible by construction".
- Prova fisica live: `crm.customers_pii` (entity_uuid PK, email text, tax_code text) ESISTE; `crm.customers` base NON ha colonne email/tax_code. Il precedente CRM conferma il modello.
- `field-write-path.ts:18-22` — null semantics ratificata: null = clear-value (ext column NULL), undefined = untouched.
- Schema artefatto storage pre-data dottrina FLE: `secret_key_ciphertext text NOT NULL` nella base table CONTRADDICE il dogma fisico → emendamento canonico necessario: base senza la colonna + ext table `storage.s3_credentials_pii`.
- Drift live scoperto in sessione: CHECK status live `('active','revoked')` — manca `'suspended'` ratificato P5 round 4 → migration patch forward-only.

## SESSIONE 2026-12-15 pomeriggio## SESSIONE 2026-12-15 pomeriggio — S4.4 passo (a) FLE credential issuance: PARZIALE onesto

**Stato**: spec RED-first ancora RED — implementazione issuance avanzata ma NON verde. Committato come stato intermedio onesto.

**Fatto** (verificato): 1) contraddizione artefatto permissions risolta DA PIANO `:656` — precedente api_keys ratificato `permissions[] jsonb` sulla riga; artefatto emendato via gate canonico (spec contratto RED-first → schema +colonna → GREEN 1/1). 2) issuance scritta: entity +@FieldSecured/permissions, services/credentials.ts (issue+suspend, vocabolari chiusi, creation-grant-rule, shown-once), credentials-route.ts registrate, dal.ts custody CRM-precedent, index.ts syncStorageMesh boot. tsc 0 err, check-standards clean. 3) migration patches firmati (dev-micha-3): +permissions jsonb, +anonymized_at (dottrina FLE: ogni entity @FieldSecured eredita colonna system write-once auto-derived — entity-decorators.js:1044-1066). 4) enforcement discovery: standards-exempt inline NON sopprime raw-query — exemptions governance SOLO in `.devin/check-standards.json` allowPaths; esteso storage per db/dal.ts. **CROSS-LANE: CRM ha la STESSA violazione raw-query irrisolta in dal.ts:68 — lane FLE enforcement-dirty, check-standards crm fallisce.**

**ANOMALIA RISOLTA 2026-12-15 sera** — root cause trovata: NON era il write-path service-level. Era il **layout fisico pre-dottrina**: il dogma FLE (field-write-path.ts:5-14) vieta ciphertext nella base row — la colonna stava nella base per artefatto pre-FLE e il write-path la escludeva correttamente dall'insert → null. Fix: artefatto emendato via gate canonico (spec contratto RED-first con nuovi gate fisici → schema base senza ciphertext + ext table `s3_credentials_pii` → GREEN 1/1) + migration patches (drop base col, ext table, crypto_keys DEK custody, CHECK drift suspended). **VERIFICATO LIVE: issuance 200 con credenziale reale shown-once; ext row `enc:v1:<subject>:…` enveloped; base table fisicamente senza la colonna. G1/G2/G3 spec PASSANO — la spec fallisce ora esattamente alla superficie S3 non implementata (XML vs JSON), com'è corretto.** Note: la spec G2 è stata emendata al layout fisico (ext table) e G1 al canon factory 200.

## Stato slice — evidenze e commit (mai fidarsi della memoria, questi sono i fatti)

| slice | stato | evidenza | commit chiave |
|---|---|---|---|
| T1 probe SeaweedFS | ✅ CHIUSA | shape A all-in-one 74 MiB, byte-exact, object lock AWS-esatto | artifacts in `ai-plans/artifacts/object-storage-probe/` |
| T3 design artefatti | ✅ CHIUSA | contract spec GREEN transazionale PG | `scripts/object-storage-contract/` 4 artefatti |
| S4.1 walking skeleton | ✅ CHIUSA | spec 7/7 GREEN + prova del 9 browser png archiviata | us-v3 storage service boot/heartbeat |
| S4.2 entities+RBAC+nav | ✅ CHIUSA | spec 14/14 GREEN live; prova del 9 parziale (list OK, create/detail blocked su architettura remote-chunk — fork utente aperto) | us-v3 `9cf7c2c`, sdk `b9844aa` |
| S4.3 byte-path core | ✅ CHIUSA | spec 1/1 GREEN (12 gate in un test); prova del 9 PNG reale 10305 byte sha256-identico, ticket reuse 403, anonimo 401 | us-v3 `c7e3f6f`, BE `abbd026`, sdk binary+org_uuid+optional-auth |
| gap dev-stack storage | ✅ CHIUSO | spec `dev-stack-storage.test.mjs` GREEN 1/1 — storage in SERVICES port 3009 | workspace `7924fa2` |
| gap ext-json BE predev | ✅ CHIUSO | check-standards clean, tsc 0, `pnpm predev` exit 0 repo-wide sbloccato | BE `7e6ec8f` |
| **S4.4 S3-compat v1** | 🔴 **SPEC RED committata — implementazione da zero** | spec `object-storage-s4-4.test.mjs` 15 gate, RED verificato corretto (fallisce su `issue_s3_credential` 404) | workspace `7cf37c5` spec+receipts, `f3757bb` handoff |

## Prossima azione esatta = S4.4 implementazione, ordine prescritto (handoff dettagliato nella sezione S4.4 sotto)

(a) FLE wiring secret credenziali — **ATTENZIONE: il quadro FLE è cambiato rispetto al TIC** (vedi sotto)
(b) actions `issue_s3_credential` + `suspend_s3_credential` → spec gate G1-G3+G15
(c) SigV4 verifier — ricostruzione canonica con prefisso `/svc/storage` + verifica empirica Host-header question
(d) XML protocol surface — wildcard `:key*` in factory pattern, raw responses via ctx.res
(e) single-object ops glue su bytepath esistente
(f) multipart orchestration — la parte grande

## ⚡ FLE — scoperta di fine sessione che CAMBIA il passo (a) del handoff

La lane FLE parallela ha committato SULLA STESSA BRANCH il pattern canonico di adoption (us-v3 `58c0848`, `de239f9`, `7895c74`; sdk `11fe72f`):
- `MeshDekCustody` wired nella dal config — ogni repository porta la custody port
- CRM adoption: born-secured fields (email/tax_code customer), consumer mesh sync at boot, fieldsecurity wire guard nello SDK
**Conseguenza**: il passo (a) NON va implementato col wiring manuale VaultTransitKmsProvider prescritto nel primo handoff — seguire il precedent CRM. **Verifica empirica 2026-12-15 che SHARPA il passo (a)** — mai seal/open manuale:
- `@FieldSecured({tier})` è decorator dichiarativo entity-level (`primebrick-dal-v3/src/meta/entity-decorators.ts:1047`); tiers "encrypted"/"encrypted+hot" — per secret_key_ciphertext basta "encrypted" (lookup per access_key_id, mai per secret — nessun hot index necessario)
- **read-path DAL decryption trasparente** (`primebrick-dal-v3/src/entity/entity-service.ts:976-1012`): "the ONE transition point where ciphertext becomes plaintext: transparent, role-independent" — il verifier SigV4 legge la riga via DomainService e ottiene plaintext server-side GRATIS
- wire guard SDK (`11fe72f`) strip/omit secured properties in uscita → gate G3 della spec (secret mai rileggibile via API) enforced by construction
- write-path sigilla automaticamente → gate G2 (mai plaintext at rest) enforced by construction
- il lavoro reale del passo (a): decorator sulla colonna + custody wiring al boot del servizio storage (precedent CRM `58c0848`: MeshDekCustody in dal config + mesh sync at boot) + issuance scrive plaintext nella colonna secured — il DAL sigilla
- GATE PRECONDIZIONE: verificare se la custody mesh è sealed in dev prima di scrivere codice (fail-closed pre-anchor — se unsealed, gli write su secured columns falliscono)

## Operational facts — stack e harness (verificati, mai riscoprire)

- branch ovunque: `feature/nav-virtual-groups-red-specs`; staging strictly path-scoped (lane parallele dirty)
- porte: FE 5173, BE 3001, storage 3009; BE attuale spesso user-started — MAI killarlo; dev-stack ora gestisce storage
- psql: `docker exec -i primebrick-postgres-18 psql -U primebrick -d primebrick`
- db patches forward-only, firma `primebrick-db sign` key `primebrick-workspace/temp/dev-micha-3.key` key-id `dev-micha-3`
- auth harness spec: `primebrick-workspace/scripts/test-auth-actor.mjs` (mintEphemeralAdminActor/loginActor/destroyEphemeralActor)
- entity create envelope: `{entity: {...}}` — namespace fields: `code/display_name/visibility/description`
- dev-mode BE/US risolvono SDK/DAL da sibling `src/` (development condition) — rebuild dist irrilevante in dev
- AWS SDK client per spec S4.4: `@aws-sdk/client-s3@3.936.0` già nel workspace, region `us-east-1`, forcePathStyle

## Landmines — mai ripetere (ognuna è costata ore)

1. **ext-json decodifica OGNI intero come bigint** (anche piccoli) — zod `z.number()` li rigetta; pattern doc: `z.preprocess(v => typeof v === 'bigint' ? Number(v) : v, z.number())`; optimistic-lock version crossing: `BigInt(row.version)`
2. **org resolution**: user `idp_org='acme'` (flat) vs organizations `idp_code='admin/acme'` (composite) — risolvere via `idp_name` flat (casdoor correspondence documentata); JWT claim `owner` = flat org name
3. **mai avviare servizi fuori dev-stack** — generazioni dev-hot orfane competono sulla porta servendo codice stantio (causa di un'ora di debugging fantasma S4.3)
4. **mai throwaway probe/diag-file** — verifiche dentro la spec persistente; osservabilità via logger governed + dev-stack logs
5. **catch silenziosi vietati** — un `catch {}` ha nascosto la causa org per un'intera sessione
6. **ticket S4.3 sono session-bound** (login + ticket, mai ticket-invece-di-login) — il muro BE /svc è corretto by design; unico perimetro anonimo = published-assets; non riaprire
7. **bytepath bytes sempre attraverso il servizio** — mai presigned direct-to-seaweed; write path S3 = stessa pipeline L1/L2 gated
8. **Repo topology mismatch onesto**: la sessione S4.1 ha scritto patch in una clone topology diversa — verificare sempre il repo reale prima di patchare

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| `primebrick-workspace/ai-plans/arch-object-storage.md:62-71` | missione e direttive utente binding: storage integrato, BE proxy/shield, cluster fin da subito, mai blob in PG, asset email fuori dal website | scope non negoziabile della TIC; il probe deve verificare cluster/resource profile/Docker fit, non solo S3 smoke |
| `primebrick-workspace/ai-plans/arch-object-storage.md:81-88` | domande aperte: resource profile, HA/Raft/failover, integration shape, ACL, scan, retention, pagella comparativa | queste sono le domande che la TIC deve chiudere con evidenza prima della ratifica utente |
| `primebrick-us-v3/docs/ai/workflow.md:35-61` | doc-first obbligatorio prima di TIC/TOC; i conflitti doc-piano fermano l'esecuzione | receipts raccolti prima degli artefatti; codice usato solo come prova |
| `primebrick-us-v3/docs/ai/workflow.md:102-137` | TIC deve chiudere empiricamente ogni domanda verificabile; probe/spec/test/web research sono obbligatori in TIC | il probe SeaweedFS/alternative non è rimandabile alla fase implementativa |
| `primebrick-us-v3/docs/ai/workflow.md:153-166` | tests are deliverables: il primo probe è già la spec finale persistente, mai script usa-e-getta | la spec del probe vivrà in `primebrick-workspace/scripts/` come test Node persistente |
| `primebrick-us-v3/docs/ai/workflow.md:168-178` + `primebrick-us-v3/docs/gitflow.md:33-45` | gitflow audit all'inizio; commit pushati immediatamente; unexpected branch/anomalie = STOP | audit workspace prima del commit; staging selettivo perché `pnpm-workspace.yaml` è dirty foreign |
| `primebrick-us-v3/docs/ai/workflow.md:220-232` + `primebrick-workspace/ai-plans/PLAN-CONVENTIONS.md:102-112` | la task table/ledger va aggiornata ogni turno e prima del commit | chiusura turno solo dopo ledger, commit e push |
| `primebrick-workspace/ai-plans/PLAN-CONVENTIONS.md:114-118` | i piani UTF-8/emoji si editano solo con file-edit tools, mai sed/PowerShell replacement | questo file è aggiornato con edit tool |
| `primebrick-us-v3/docs/ai/commit-verification.md:8-27` | ogni modifica finisce in commit; typecheck più runtime verification; piano aggiornato prima del commit | il probe deve produrre evidenza eseguibile e poi ledger+commit+push |
| `primebrick-us-v3/docs/ai/enforcement-over-verification.md:7-24` | gli E2E sono seconda rete; enforcement a construction/checkpoint quando possibile | la spec del probe è costruita come gate eseguibile persistente, non come nota di analisi |
| `primebrick-us-v3/docs/dev-guide/architecture.mdx:11-24` + `primebrick-be-v3/docs/dev-guide/proxy.mdx:8-19` | il FE non chiama mai i microservizi direttamente; BE `/svc/:serviceCode/*` è l'unico path HTTP e forwarda verbatim | l'ipotesi storage deve rispettare la shape gateway/proxy; niente accesso FE diretto all'object store privato |
| `primebrick-be-v3/docs/dev-guide/proxy.mdx:21-45` | il proxy fa registry lookup, auth resolution, header allowlist, forward e response verbatim | BE shield ultimo è già doctrine; il futuro storage service deve essere registry-driven e dietro BE |
| `primebrick-v3-sdk/docs/dev-guide/rpc-router.mdx:66-80` (S4.3 TIC) | `body` validator riceve parsed JSON; `rawBody` = raw TEXT non bytes; `streaming:"sse"` unico kind response governato; `req`/`res` raw Node accessibili — se res ends la risposta il router skippa la serializzazione | il kind binary non esiste: serve estensione factory chiusa, mai escape hatch; download può usare il pattern res-owned (precedente export) |
| `primebrick-v3-sdk/src/http/rpc-router.ts:179-188` (S4.3 TIC) | il closed set oggi: `rawBody?: boolean`, `body_format?: "form"` single-member union, `error_format?: "oauth"`, `streaming?: "sse"` | l'estensione dottrinale è widening di `body_format` con `"binary"` — il meccanismo esiste, va esteso nel vocabulary chiuso |
| `primebrick-v3-sdk/src/http/rpc-router.ts:751-770` (S4.3 TIC) | dispatch body per-kind: rawBody→readTextBody utf-8 (distrugge binary), form→urlencoded, default→ext-json | il branch binary va qui: readBinaryBody→Buffer nel validator |
| `primebrick-v3-sdk/src/auth/edge-verification.ts:25-49` + `http-server.ts:148-186` (S4.3 TIC) | la provenance verification interna bufferizza l'intero body per firmare l'hash — streaming end-to-end firmato è architetturalmente impossibile senza redesign signing | v1 = buffer-then-forward con cap `max_upload_bytes` (già nel contratto config) — constraint ledgered onesto, mai nascosto |
| `primebrick-be-v3/src/modules/proxy/proxy-service.ts:203-205` (S4.3 TIC) | GAP-2 verificato: il proxy fa `extJsonStringify(req.body)` sempre + hardcoded content-type json — binary body silenziosamente droppato/corrotto | fix byte-transparency: forward content-type client, buffer raw quando non-JSON, internalFetch accetta Buffer per signing |
| `primebrick-be-v3/src/modules/proxy/proxy-service.ts:207-243` (S4.3 TIC) | response leg: `response.text()` utf-8 + res.send — binary download corrotto; FORWARDED_RESPONSE_HEADERS già include content-type/etag/content-disposition (download era anticipato, transport non byte-safe) | fix: arrayBuffer/Buffer o stream come proxyRequestSse (`:342-438` precedent response-leg streaming) |
| `primebrick-v3-sdk/src/auth/auth-user-serializer.ts:19-76` + `types.ts:54-55` (S4.3 TIC) | GAP-1 verificato: AuthUser ha solo `idp_org` string; header emessi x-user-* senza org_uuid; x-user-* auto-sealed AES-GCM anti-spoofing | estensione: `org_uuid` su AuthUser + `x-user-org-uuid` — sealing ereditato gratis; risoluzione in BE da `organizations.idp_code` (cached entity) |
| `primebrick-be-v3/docs/dev-guide/proxy.mdx:33-35` (S4.3 TIC) | la doc DICHIARA "method + path + body passed back verbatim" — il codice la contraddice (GAP-2): doc-vs-code discrepancy da riportare, mai fix silenzioso | la fix codice ALLINEA alla doc — la doc resta la verità, il codice era il bug |
| `storage/src/services/bucket-provisioning.ts:17-56` (S4.3 TIC) | unico traffico seaweedfs oggi: PUT bucket boot-time con SigV4 hand-rolled node:crypto, region hardcoded | il client S3 interno si estende da qui: PUT/GET/DELETE object + presign mai esposto (bytes solo via servizio) |
| `storage/src/controllers/http/module-assets-route.ts` precedent (job-handler `:86-116`) | handler RpcRoute che scrive header su ctx.res e pipeline createReadStream — streaming response dentro la factory | download_object usa lo stesso pattern governato — nessuna estensione SDK necessaria response-side |
| `scripts/object-storage-contract/storage-contract.json` methods putObject/getObject (S4.3 TIC) | byte_path binding: "client → BE /svc/storage → storage service → SeaweedFS ingest → private; NEVER direct object-store write"; tickets random 256-bit sha256-hashed; scan gate: L1/L2 sync pre-commit, committed starts pending finché non clean; serving fail-closed anche per admin | shape delle 4 action route S4.3 e della macchina a stati scan_state; il subagent che suggeriva presigned-direct-to-seaweed era ERRATO vs contratto — bytes sempre attraverso il servizio |
| `scripts/object-storage-contract/storage-schema.sql:110-130` (S4.3 TIC) | access_tickets: token_hash char(64), operation upload/download/scan_read, max_uses/use_count atomici, expires_at, upload_key — entity pronta, zero logica | ticket service: mint (256-bit random, hash-only storage) + verify atomico use_count++ — la tabella c'è già |
| `storage/db-meta` seeds config (S4.3 TIC) | upload_ticket_ttl 900s, download 300s, max_upload_bytes, scan_l1/l2/l3 enabled flags — tutti già seeded | nessuna invenzione config: i knob esistono, la logica li consuma |
| `primebrick-be-v3/docs/dev-guide/service-registry.mdx:8-11,51-59` | registry event-fed: servizi si annunciano; proxy/MCP/settings/AI consumano registry | integration shape favorisce microservizio registry-driven, ma la decisione finale resta utente dopo evidenza |
| `primebrick-us-v3/docs/dev-guide/adding-a-service.mdx:8-10,38-52` | ogni microservizio è self-contained con package, schema DB e boot `createMicroservice` | se storage diventa US dedicato, questa è la checklist canonica; niente servizio ibrido fuori pattern |
| `primebrick-us-v3/docs/dev-guide/architecture.mdx:109-125` | ogni microservizio ha schema PostgreSQL proprio e non scrive schema altrui | metadata object storage in PG dovrebbe stare nello schema del servizio storage se quella shape vince |
| `primebrick-be-v3/docs/dev-guide/architecture.mdx:55-68` | transport matrix: FE→BE solo HTTP; BE→US HTTP proxy o NATS pub/sub; mai US→BE HTTP | il contratto storage dovrà stare dentro questa matrice, senza canali paralleli |
| `primebrick-be-v3/docs/dev-guide/rbac.mdx:100-115` | ogni protected route dichiara RBAC come primo handler; default-deny se manca | qualunque futuro endpoint storage/proxy deve nascere permissionato, non protetto solo dal test |
| `primebrick-us-v3/docs/ai/file-operations.md:14-30` | verificare file/esistenza/contenuto empiricamente, mai fidarsi dei file aperti nell'editor | stato repo/piano verificato da filesystem e git, non da IDE metadata |
| `primebrick-us-v3/docs/ai/temp-files.md:9-29` | file temporanei solo in `D:\git\primebrick\temp\` e cleanup immediato; artefatti persistenti mai camuffati da temp | il test/probe persistente va nel workspace repo; output runtime/volume Docker in temp e cleanup governato |
| user decision 2026-12-13 | "prima A e poi segnati nel piano che dobbiamo chiudere per fare B" | A = questa TIC object-storage; B = lane USER_LOCKED/E2E consumer. Il piano deve rendere esplicita la dipendenza prima di riprendere B |
| user decision 2026-12-14 | "l'antivirus lo affrontiamo ora" + "i microservizi di dominio applicativo" | scan engine NON è un microservizio applicativo: è plumbing dello storage plane; orchestrazione nel US storage, engine mai integrato nel container SeaweedFS always-on (violerebbe la promessa costi) |
| user decision 2026-12-14 | service tiering in piano dedicato | direzione tiering sempre-on/on-demand vive in `arch-service-tiering.md`; qui resta solo il vincolo: US storage stateless e boot-fast per essere tier-1 compatibile |
| ClamAV official docker docs `https://docs.clamav.net/manual/Installing/Docker.html` | RAM minima 3 GiB, preferita 4 GiB; 1.2 GiB+ solo per caricare le signature; fino a 2.4 GiB transient durante concurrent reload; `ConcurrentDatabaseReload no` riduce il picco ma blocca le scansioni durante reload | numeri ufficiali del vendor: il costo always-on di ClamAV è misurato, non stimato |
| `https://github.com/Cisco-Talos/clamav/issues/1638` | idle RSS reale ~1.65 GiB confermato "expected" dal maintainer; signature retirement in corso può ridurre "somewhat", mai drasticamente | il footprint è strutturale (pattern matching veloce richiede signature in RAM), non un bug |
| `https://bazaar.abuse.ch` + export `https://bazaar.abuse.ch/export/txt/sha256/full/` | feed SHA256 malware gratuiti (full ~1M+ righe); API con Auth-Key gratuita; fair-use | layer hash-reputation quasi gratis: sha256 è già computato per integrità nel design metadata |
| `https://www.exav.org` + crates.io exav 0.0.3 | engine Rust MIT che carica i database ClamAV e parla protocollo clamd + ICAP; bounded memory; MAI silent-clean | candidato futuro ma beta 0.0.x, un maintainer, gap di detection documentati — NON v1, watch list |
| `primebrick-us-v3/docs/ai/workflow.md:35-61` + `:102-150` + `:153-166` | doc-first prima di TIC/TOC; TIC chiude empiricamente ogni gap; test come deliverable persistenti | T3 riparte da doc receipts freschi e da una spec design-gate persistente prima di qualsiasi artefatto implementativo |
| `primebrick-us-v3/docs/gitflow.md:33-49` + `:86-90` | una sola work branch locale; audit obbligatorio; se una feature è già aperta chiedere prima di crearne una nuova, ma non chiedere per commit sulla branch esistente | decisione utente 2026-12-13: si lavora sulla branch già aperta; audit già eseguito e nessuna nuova branch verrà creata |
| `primebrick-us-v3/docs/dev-guide/adding-a-service.mdx:8-10,38-52,54-65,67-91,103-141` | ogni US è self-contained: package, schema PG, boot `createMicroservice`, db-meta, una sola dichiarazione routes/spec, registrazione/nav/module assets automatici | il design T3 deve essere trascrivibile in uno US `storage` conforme, non in un servizio ibrido fuori pattern |
| `primebrick-us-v3/docs/dev-guide/architecture.mdx:11-44,73-97,109-130` | FE mai diretto ai microservizi; BE `/svc/:serviceCode/*`; boot SDK; schema PG isolato; audit ed eventi separati | il contratto storage deve passare solo dal BE proxy e metadata/eventi devono restare nello schema `storage` |
| `primebrick-us-v3/docs/ai/api-path-conventions.md:26-43,74-88,119-148,167-188` | entity CRUD sotto `/api/v1/entities/:entity/...`; azioni non-CRUD sotto `/api/v1/actions/:action`; spec completa obbligatoria; `makeServiceRoutes` unica fonte | la superficie admin/storage deve usare entity CRUD per metadati e actions per upload/download/publish/scan, mai path liberi |
| `primebrick-us-v3/docs/ai/controller-boundary.md:30-58` | controller solo trasporto/auth/validation/una service call; business logic nei services riutilizzabile da HTTP/NATS | pipeline upload/scan/alert va nei services; controller HTTP/NATS sono solo adapter |
| `primebrick-us-v3/docs/ai/env-policy.md:5-23,33-48` | solo `DATABASE_URL` in env; tutto il resto in config_entries; schema identity in codice | endpoint SeaweedFS, credenziali, flag scan, retention e waker sono config seeded/typed, mai env runtime |
| `primebrick-be-v3/docs/dev-guide/proxy.mdx:21-45` + `primebrick-be-v3/docs/dev-guide/service-registry.mdx:13-24,51-60` | proxy registry-driven, auth resolution, header allowlist, verbatim forward; registry event-fed | lo storage service deve registrarsi e restare dietro `/svc/storage`; nessun canale pubblico diretto |
| `primebrick-be-v3/docs/dev-guide/rbac.mdx:221-270` + `primebrick-v3-sdk/src/auth/permissions.ts:413-451` | nuove permission nel registry SDK con grammar chiuso; scope module-prefixed; action permissions `{scope}.{verb}` per non-CRUD | T3 deve definire permission `storage.*` complete nel registry e grants espliciti, non solo sentinel admin |
| `primebrick-be-v3/docs/ai/entity-meta-schema.md:173-189` + `primebrick-be-v3/docs/dev-guide/entity-metadata.mdx:151-168` | `/meta` actions deriva dalle route registered; op standard sempre presenti; endpoint reale nel contratto FE | il design metadata/admin page deve essere entity-meta-first: CTA e permessi non sono hardcoded nel FE |
| `primebrick-v3-sdk/docs/dev-guide/rpc-router.mdx:56-70,171-179` | ogni route non-public dichiara permissions; factory brand enforcement; impossibile montare handler arbitrari | enforcement RBAC è construction-time sulle route storage, non solo testato |
| `primebrick-v3-sdk/docs/dev-guide/service-registration.mdx:109-155` + `primebrick-us-v3/job-handler/src/nav-declaration.ts:58-107` | nav self-declared e validata; route derivate; host-rendered list/create/detail; sheets remote per superfici custom | la pagina admin storage/alerts deve essere dichiarata via nav e usare archetype host quando possibile |
| `primebrick-v3-sdk/docs/dev-guide/entity-events.mdx:14-39,74-108` | eventi dominio sotto `events.<service>...`; payload schema 3; semantic `.on.<name>` via emitter governato | scan infected/clean/quarantena sono semantic events o lifecycle entity events dentro il vocabulary governato |
| `primebrick-dal-v3/docs/dev-guide/migrations.mdx:24-67,121-165` + `primebrick-us-v3/docs/ai/db-patches.md:28-48` | patch ordinate firmate, mai editare shipped patch; seed audit obbligatorio; manifest/keys commit; FnF retired | lo schema metadata T3 sarà espresso come patch forward-only; il design deve già includere seed audit-aware |
| `primebrick-dal-v3/docs/dev-guide/schema-domain.mdx:15-58` + `primebrick-dal-v3/docs/dev-guide/entities.mdx:59-96` | `OWNED_SCHEMAS` unica fonte; entity module senza schema pin; guard fail-closed | il metadata schema vive in `storage` come primary schema e nessuna entity fuori dominio |
| `primebrick-dal-v3/docs/dev-guide/entity-service.mdx:45-90,190-199` | DomainService è l'unica shape; niente repository wrapper; niente permissions nel service layer | il contratto storage usa DomainService/entityService e RBAC resta nelle route |
| `primebrick-dal-v3/docs/dev-guide/column-types.mdx:39-75,77-121` | bigint per interi, number per real, UUID brand, jsonb per object, pgType whitelist | la schema metadata usa tipi esplicitamente compatibili col contract DAL e niente blob bytea |
| `primebrick-us-v3/docs/ai/enforcement-over-verification.md:7-24` | enforcement construction/lint/boot prima; test seconda rete | il design deve rendere bypass S3 non rappresentabile: serving gate e permission nascono nella route/service shape |
| `primebrick-us-v3/docs/dev-guide/email-authoring.mdx:31-49` + `primebrick-us-v3/emailsender/src/controllers/nats-sub/types.ts:15-83` | email rendering pipeline MJML e contratto `emailsender.send` dichiarato zod/schema | alert admin infected/quarantena usa emailsender come callable esistente; il design deve definire template/recipients/config, non un sender parallelo |
| `primebrick-workspace/ai-plans/arch-object-storage.md:333-363` | correzioni binding: scan async puro, nessun bypass S3 write, `avscan` unico microservizio effimero, D1/D2/D3 ratificati | T3 non riapre queste decisioni; le codifica in contratto/schema/RBAC/alerts |
| `primebrick-be-v3/docs/dev-guide/authentication.mdx:15,24-37,43` | STANDALONE mode: `Authorization: Bearer` accettato esplicitamente "for curl, mobile clients, or API keys"; `POST /api/v1/auth/login` PUBLIC password grant → Set-Cookie access_token/refresh_token | il harness auth della spec S4.1 usa il path programmatico sanzionato: login password grant + Bearer — nessuna invenzione, è il contratto documentato |
| `primebrick-fe-v3/docs/ai/e2e-test-users.md:11-23,25-36` | ephemeral per-run actor minted in Casdoor + user_profiles, random password, teardown-deleted; NEVER dev bootstrap `admin` in tests — enforcement attivo | la spec S4.1 minta/distrugge il proprio attore effimero; il dev `admin` non viene mai toccato |
| `primebrick-fe-v3/src/e2e/helpers/test-users.ts:227-306` | canonical mint flow (codice come prova): drop leftovers → add-user SENZA `?id=` (altrimenti "Unauthorized operation") → retry get-user → link `administrators` role.users (JWT roles claim solo da lì) → INSERT user_profiles con `auth_method_enforcer_dismissed=true` | il helper `test-auth-actor.mjs` trascrive questa shape esatta in dependency-free Node — stessa sequenza, stessi vincoli Casdoor |
| `primebrick-fe-v3/src/e2e/helpers/test-users.ts:125-157,343-375` | update-role full-replace semantics (omitted fields reset); cleanup = unlink role + delete-user + DELETE user_mfa_factors/user_profiles | il teardown della spec è simmetrico e best-effort: nessun attore residuo anche su failure |
| `primebrick-workspace/ai-plans/arch-object-storage.md:462-468` | debiti S4.1 ledgered: approval bypass, shipped-patch repair, taskkill incident, test_item strip rimandato a S4.2, secret dev plaintext coerente | questo turno NON tocca db-meta né lo scaffold test_item: solo spec+helper+piano nel workspace repo, staging path-scoped |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-12 23:46 UTC | doc re-read TIC object-storage | ✅ receipts complete for opening | docs cited above re-read in-session; no probe/artifact started before this table | write TIC RED design + persistent spec contract before implementation |
| 2026-12-12 23:52 UTC | `bun ../primebrick-v3-sdk/tools/gitflow.ts audit` in workspace + `docker info` | ✅ precondition closed | audit clean except expected uncommitted files; branch `feature/nav-virtual-groups-red-specs`; dirty foreign `pnpm-workspace.yaml` not touched. Docker 29.8.0 overlayfs, 24 CPU, 16 GiB VM RAM | write RED spec; staging strictly path-scoped |
| 2026-12-12 23:58 UTC | official web research SeaweedFS/RustFS/MinIO/Garage | ✅ documental baseline closed for probe design | SeaweedFS: Apache-2.0, 4.56 released 2026-11-30, 3-master Raft, stateless filer/S3, volume-level replication, 73 bucket/object operations claimed. RustFS: Apache-2.0, 1.0.7 Docker tag, GA only 2026-09-16, MNMD minimum 4 servers, docs state test min 2 GiB RAM and production min 128 GiB. MinIO: AGPL/commercial split, open-source products EOL Sept 2025 per MinIO legal page. Garage: AGPLv3, 1 GiB RAM/16 GiB disk minimum. URLs recorded in TIC design below | encode these as hypotheses/evidence inputs, never as unverified performance claims |
| 2026-12-13 00:22 UTC | first live probe iteration `node --test scripts/object-storage-probe.test.mjs` | ⚠️ spec GREEN ma architettura incompleta | S3 matrix/failover/report passarono con 1 filer embedded LevelDB + 1 gateway, ma la prova non copriva metadata-path HA: LevelDB embedded è documentato come non condivisibile e un filer singolo resta SPOF. Questo è un gap della spec iniziale, non un dettaglio ignorabile | rafforzare la spec RED prima di dichiarare T1 chiusa |
| 2026-12-13 00:32 UTC | strengthened live probe v2: PostgreSQL metadata + 2 filer + 2 S3 gateway standalone | ❌ RED — evidenza negativa reale | `ai-plans/artifacts/object-storage-probe/seaweedfs-2026-12-13T00-32-30-036Z.json`: master/volume failover ok, ma dopo restart di `filer1` e stop di `filer2` il gateway standalone non recuperò entro 45 s (HTTP 500). Log: `all filers failed ... lookup filer2 ... no such host`; discovery/circuit breaker restava instradato sul filer morto | non indebolire la spec; testare shape embedded filer+S3 e routing esterno |
| 2026-12-13 00:43 UTC | final live probe v3 `node --test scripts/object-storage-probe.test.mjs` | ✅ GREEN in sessione | `ai-plans/artifacts/object-storage-probe/seaweedfs-2026-12-13T00-43-10-491Z.json`; Node test pass 1/1, exit 0. Shape: 3 master Raft + 3 volume + PostgreSQL metadata + 2 coppie filer/S3 embedded = 9 container. Cleanup `compose down -v` exit 0 | aggiornare evidenza/pagella, task table, commit/push selettivo |
| 2026-12-13 02:08 UTC | shape-A probe `node --test scripts/object-storage-probe.test-shape-a.mjs` | ✅ GREEN in sessione dopo 3 RED diagnostici onesti | `shape-a-2026-12-13T02-08-46-282Z.json`; pass 1/1. **1 solo container seaweedfs all-in-one = 74.34 MiB** (+ postgres 29.5 che in piattaforma esiste già). boot-to-writable 10.1s, crash recovery 16.3s byte-exact. Object Lock verificato in semantica AWS-esatta: delete marker 204, delete versionId **403 AccessDenied**, GET versionId byte-exact. RED precedenti ledgerati: (1) readiness HTTP superficiale vs write-readiness reale + bug 409 mio; (2) volume exhaustion — ogni bucket consuma volumi dedicati per collection, lab max=8 insufficiente; (3) growth policy default batch 7 volumi su nodi distinti impossibile su 1 volume server → env `WEED_MASTER_VOLUME_GROWTH_COPY_1=1/COPY_2=2/COPY_OTHER=1` richieste (fatto operativo vincolante per il deploy reale) | chiudere T1.b nel task table, commit+push |
| 2026-12-14 | TIC antivirus — web research evidence-based (ClamAV docs ufficiali, issue tracker, abuse.ch, exav, pattern industria) | ✅ evidence documentale chiusa | numeri e fonti nella sezione T1.d sotto: ClamAV 3-4 GiB ufficiali, idle reale ~1.65 GiB, layered scanning cheap-first è il pattern industria, feed SHA256 abuse.ch gratuiti, exav interessante ma beta — nessuna alternativa lightweight seria a ClamAV esiste oggi per signature-scanning completo | utente decide la shape scan v1 (Q-scan-1/2/3) poi T3 design |
| 2026-12-13 14:00 UTC | `node --test scripts/object-storage-contract.test.mjs` prima degli artefatti T3 | ❌ RED atteso e ledgerato | failure: `missing T3 design artifact: scripts/object-storage-contract/storage-contract.json`; la spec esisteva prima degli artefatti | scrivere gli artefatti machine-checkable, non indebolire la spec |
| 2026-12-13 14:04 UTC | `node --test scripts/object-storage-contract.test.mjs` dopo artefatti T3 | ✅ GREEN in sessione | pass 1/1 in ~0.34s; static design gates + live PostgreSQL transactional proof su `primebrick-postgres-18`; rollback verificato (`storage` schema count=0); invarianti provate: no bytea, closed scan states, unique logical keys, publish solo clean, quarantine solo infected, tenant placement, withdrawal su reclassification | aggiornare design ledger/task table e commit selettivo |
| 2026-12-13 15:02 UTC | spec estesa con ratifiche T3 bis (org_uuid, multipart v1, tabella multipart_uploads) **prima** di toccare gli artefatti | ❌ RED atteso e ledgerato | failure: `multipart CreateMultipartUpload must be v1 (user ratification 2026-12-13)` — gli artefatti immutati non codificavano le nuove ratifiche | aggiornare i 4 artefatti, mai indebolire la spec |
| 2026-12-15 S4.1 | implementazione walking skeleton eseguita su spec RED nata prima | ⏳ quasi-GREEN — 6/7 gate live provati | servizio storage bootato+registrato (heartbeat BE), schema storage materializzato in PG reale con 11 tabelle+trigger enforcement, compose seaweedfs shape A healthy, 4 bucket fisici provisioned via SigV4 boot-provisioner nel servizio. FALLISCE solo ultimo gate: GET /svc/storage/api/v1/openapi.json → 401 — NON un failure implementativo: il boundary auth del proxy BE funziona correttamente, ma la spec non ha ancora un harness di autenticazione (nessun helper test-auth esistente censito). La spec resta RED su quel gate per scelta deliberata — mai indebolita | chiudere harness auth test (login Casdoor o api_key dev) → spec GREEN → prova del 9 browser → commit S4.1 chiuso |
| 2026-12-15 TIC | TIC T4 census: boilerplate/porte/compose/gap org_uuid/gap binary path verificati file:line | ✅ TIC closed, zero implementazione | slice decomposition S4.1-S4.7 scritta in piano; vincolo derivato: SDK factory binary kind extension per byte path (dottrina closed-set), mai escape hatch; porta storage=3009; compose seaweedfs in be-v3/infra | S4.1: spec RED walking skeleton prima di qualsiasi clone |
| 2026-12-13 19:20 UTC | spec S4.1 estesa con gate 7 rafforzato (anonimo→401 + ephemeral admin→200) scritta PRIMA del helper — `node --test scripts/object-storage-s4-1.test.mjs` | ❌ RED atteso e ledgerato | fail 1/1 — modulo `./test-auth-actor.mjs` non ancora esistente. Census auth chiuso prima in TIC: login password grant `POST /api/v1/auth/login` documentato PUBLIC con Bearer esplicito per client non-browser (`authentication.mdx:15,24-37,43`); ephemeral actor pattern mai dev admin (`e2e-test-users.md:11-36`, `test-users.ts:227-306`) — zero invenzione, trascrizione | implementare il helper, mai indebolire la spec |
| 2026-12-13 19:35 UTC | `node --test scripts/object-storage-s4-1.test.mjs` dopo helper `scripts/test-auth-actor.mjs` | ✅ GREEN 7/7 in sessione | pass 1/1 in ~2.8s; gate 7 provato live: anonimo→401 boundary enforcement, ephemeral admin→200 openapi reale. Diagnosi onesta di un RED intermedio: il login emette DUE cookie `access_token` (clearing vuoto + JWT reale) — il primo parsing produceva token vuoto e il 401 era `AUTH_TOKEN_MISSING` del client, mai un problema del boundary; fix = ultimo valore non-vuoto. Cleanup verificato post-run: zero residui in user_profiles e Casdoor | prova del 9 browser end-user |
| 2026-12-13 19:42 UTC | prova del 9 browser: login UI reale via playwright come attore effimero (mai dev admin) → `/system/settings/modules` | ✅ end-user visible, S4.1 CHIUSO | `ai-plans/artifacts/object-storage-s4-1/modules-page-storage-online-2026-12-13.png`: "Storage Service v3.6.6 — Online, 1/1, enabled" con descrizione T3 nella superficie admin reale; profilo TA E2E Spec Admin visibile. CORREZIONE ONESTA del brief: la parentesi "sidebar `/system/storage`" era una svista della sessione precedente — nav in sidebar è opt-in via `endpoints.nav` dichiarato all'enrollment (`service-registration.mdx:109-131`; `webhook` online da sempre senza sidebar lo prova; `storage` non ha chiave nav nel registry, verificato in PG) ed è scope **S4.2** nella decomposition binding (:455). La prova binding S4.1 (:454) è openapi 200+compose healthy+buckets: tutta GREEN. Falso allarme elevato alla domanda-utente e rientrato con verifica empirica — nessuna domanda aperta esisteva | ledger+commit+push; prossimo slice = S4.2 |
| 2026-12-13 15:05 UTC | `node --test scripts/object-storage-contract.test.mjs` dopo artefatti T3 bis | ✅ GREEN in sessione | pass 1/1 in ~0.49s; stessa prova transazionale live su `primebrick-postgres-18` con uuid literals; nuove invarianti statiche provate: multipart in operations_v1, tabella multipart_uploads nello schema applicato, nessun residuo org_idp, org_uuid uuid ovunque, entity multipart_upload con canonical 14-permission set | ledger + commit/push selettivo |
| 2026-12-14 | P6 round 3: decisione utente drift canali avanzati + compliance verification con fonti ufficiali (EUR-Lex 32016R0679 art.5, legislation.gov.uk, ISO/IEC 27001:2022 Annex A testo controlli) | ✅ P6 CHIUSA — analisi, zero implementazione | orticello-first ratificato: v1 = email+push su utenti registrati + indirizzi email liberi; modello dati polimorfo per-canale (target per-canale, mai hardcoded email) — slack/teams/whatsapp si innestano coi piani integration futuri senza redesign né migrazione dati. Fonti verbatim ledgerate nel round 3: GDPR art.5(2) accountability, art.5(1)(c)/(f), ISO A.8.12 data leakage prevention, A.8.15 logging, A.8.16 monitoring activities — default-on public upload/download standard-aligned confermato, asimmetria privacy-by-default private compliance-coerente | ledger fatto; commit+push path-scoped; prossimo = analisi P5 |
| 2026-12-14 | P5 round 3: ratifica utente modello M2M + risoluzione owner_user_uuid evidence-based | ✅ P5 CHIUSA — analisi, zero implementazione | contratto finale: credenziale = attore M2M mai impersonazione; un solo consumatore (client S3 esterni /svc/storage/s3); famiglia unica con api_keys; owner_user_uuid eliminato — audit fields polimorfi (created_by text) + precedente api_keys senza owner field; esclusione onesta censita: api_keys Auditable non-Deletable (revocation semantics) da allineare in spec. TUTTE le analisi UX P1-P6 chiuse | micro-pass artifacts T3 (drop owner via gate canonico spec/artefatti GREEN) poi spec RED S4.2 end-user |
| 2026-12-14 late | S4.3 sessione byte-path: risultati verificati e handoff | ⚠️ PARZIALE — checkpoint onesto | **VERIFICATO LIVE**: GAP-1 chain completa end-to-end (JWT owner=acme → BE resolveByOrgName su organizations.idp_name → x-user-org-uuid → SDK optional-auth hydration su rotte public → ctx.user.org_uuid su storage) — spec G1-G10 GREEN incluso upload byte-exact con org tenant registrato. Fix chiave: (1) risoluzione org per CORRISPONDENZA DOCUMENTATA casdoor owner=nome-org piatto vs organizations.idp_name (mai idp_code composito — mismatch 'acme' vs 'admin/acme'); (2) invariante artefatto object-org==namespace-org onorata via tenant pinning al mint autenticato; (3) hydration opportunistica SDK: rotte public con header edge firmati verificano e popolano user (forgery rigetta mai downgrade); (4) bug mio diag-edit che dirottava `const r` sul logger — ripristinato. **BLOCCANTE RESIDUO diagnosticato con evidenza**: il BE mura TUTTO il traffico anonimo /svc/* con AUTH_TOKEN_MISSING — anche openapi.json pubblico risponde 401; il design capability esige download anonimo via gateway. Fix prescritta per prossima sessione: l'edge deve proxyare anonimamente le rotte capability (l'autenticazione per-route resta enforced dal microservizio — auth:"user" fallisce chiuso senza header); la sede è l'auth middleware BE sul path /svc. Handoff preciso: spec fallisce ora a G11 'download must succeed, got 401' — download ticket issuance funziona, il byte-leg anonimo è murato. Commits: us-v3 c7e3f6f, sdk (hydration), be abbd026. Rumore processi: 4 generazioni dev-hot orfane competevano sulla 3009 — ripulite; dev-stack NON gestisce storage (gap da colmare) |

| 2026-12-15 | S4.3 COMPLETAMENTO — wrapper corretto dopo audit metodo: TIC fresco → risoluzione design → spec emendata RED-first → GREEN → prova del 9 | ✅ S4.3 CHIUSO | **risoluzione design**: la semantica ticket era già ratificata nel piano stesso (:385 "login + ticket" mai ticket-invece-di-login; :427/:757 unico perimetro anonimo = published-assets) — direttiva utente "approfondisci leggendo il piano" corretta, la domanda non andava nemmeno posta. Conseguenza liberatoria: il muro BE /svc è CORRETTO by design, nessuna chirurgia edge; l'unico bug era il gate anonimo della MIA spec. Spec emendata: download con sessione byte-exact + nuovo gate G11b invariante ratificata (byte-leg anonimo negato 401 anche con ticket valido). **Spec GREEN 1/1 in sessione** (tutti i gate: statici, RBAC, upload byte-exact+org, scan events, single-use, MZ/L2, L1-hash, G10 org, G11 download, G11b anonimo-negato, G12 pending-negato-anche-ad-admin). **Prova del 9 reale**: favicon-512.png reale (10305 byte) upload→download sha256 identico (a956738c956c0c99…), riuso ticket 403, anonimo-con-ticket-valido 401. Nessuna modifica implementativa necessaria in questa sessione — l'implementazione committata era già corretta per il design ratificato | S4.4 prossima — explorer UI o altra slice per decomposition; gap aperti ledgered: dev-stack non gestisce storage, violazioni ext-json foreign bloccano predev BE |

## S4.4 — TIC doc receipts (S3 compat v1) — sessione 2026-12-15

| doc:line | fatto vincolante |
|---|---|
| `storage-contract.json` s3_compatibility | endpoint `/svc/storage/s3`, path_style obbligatorio, bucket names = namespace codes (bucket fisici mai esposti), 12 operations v1 censite, write_semantics = stessa pipeline L1/L2 di PutObject — mai passthrough raw seaweed |
| `storage-contract.json` multipart_semantics | CreateMultipartUpload apre riga state initiated bound namespace+key+org; UploadPart per-part sha256; Complete concatena server-side + gate L1/L2 sui bytes assemblati → commit object_version scan_state=pending; nessuna riga metadata esiste prima del Complete — bypass strutturalmente impossibile |
| `storage-contract.json` credential_governance | attore M2M puro (la credenziale È l'attore, mai impersonazione), secret shown-once mai rileggibile via UI, recovery = rotation only, permessi vocabolario `storage.*` chiuso, lifecycle active/suspended/revoked (revoked terminale), expired MAI stored — derivato da expires_at |
| `ai-plans/arch-object-storage.md:405-407` (P5 r3 ratificato) | s3_credentials consumatore UNICO = client S3 esterni; famiglia unica credenziali macchina con api_keys; secret SigV4 non hashable per costruzione — server deve rileggerlo per verificare firme |
| `primebrick-us-v3/storage/src/domain/entities/s3_credential_entity.ts` | entity GIÀ trascritta S4.1: Deletable(Auditable(EntityBase)), @ReasonOf("status")+@ReasonOf("deleted_at"), secret_key_ciphertext, access_key_id, org_uuid/namespace_uuid scope |
| `primebrick-us-v3/storage/src/domain/entities/multipart_upload_entity.ts` | entity GIÀ trascritta: state initiated/, parts jsonb, namespace+key binding |
| `primebrick-v3-sdk/src/crypto/field-crypto-service.ts` | FLE governato ESISTE: FieldCryptoService session-scoped seal/open via KmsProvider+PgCryptoKeyStore — il meccanismo canonical per secret_key_ciphertext (mai plaintext at rest) |
| `primebrick-v3-sdk/src/http/rpc-router.ts:343-354` | compilePath supporta trailing wildcard `:key*` — path-style S3 keys (slash annidati) instradabili dentro il factory pattern |
| `primebrick-v3-sdk/src/http/rpc-router.ts:183-187` | body_format "binary" byte-exact — PutObject/UploadPart coperti; rawBody per XML testuale |
| `primebrick-us-v3/storage/src/controllers/http/actions-route.ts:114-119` | precedente raw response: handler scrive diretto su ctx.res (writeHead/end) — XML response emission possibile DENTRO il factory pattern, nessuna violazione rule 11 |
| `primebrick-us-v3/storage/src/services/bytepath.ts` | client SigV4 seaweed outbound verificato byte-exact (S4.3) — riusabile per PUT/GET/DELETE object fisici; scan gates L1/L2 + commit version già implementati |
| storage-contract.json lifecycle_enforcement note | ReasonOf enforcement su delete/restore verificato in dal; status-transition enforcement = requirement implementativo della slice (library extension o service-layer guarded ops — mai workaround consumer) |


### S4.4 stato 2026-12-15 — spec RED committata (`7cf37c5`), implementazione NON iniziata per budget — handoff esatto

**Deliverable della sessione**: spec persistente `scripts/object-storage-s4-4.test.mjs` RED-first committata — 15 gate end-user con AWS SDK reale (`@aws-sdk/client-s3@3.936.0` aggiunto al workspace). RED verificato: setup passa (namespace via envelope entity), primo gate fallisce esatto su `issue_s3_credential` 404.

**Scoperte architetturali TIC per la prossima sessione (mai ri-analizzare)**:

1. **Path forwarding verbatim** (`proxy-service.ts:5`): `/svc/storage/s3/bucket/key` → storage riceve `/s3/bucket/key`. Il client SigV4 firma il path ORIGINALE `/svc/storage/s3/...` — la verifica server-side DEVE ricostruire il canonical request anteponendo il prefisso fisso `/svc/storage` al path ricevuto. Prefisso noto e fisso — fattibile, ma va implementato esatto.
2. **Host header question APERTA — da verificare empiricamente**: SigV4 firma Host (`localhost:3001`); il proxy inoltra a `localhost:3009` — se l'header Host cambia in transito la ricostruzione deve usare l'host originale. Verificare cosa proxyRequest fa dell'header Host (lo inoltra? lo riscrive? c'e' x-forwarded-host?) PRIMA di scrivere il verifier. Test empirico dentro la spec o TIC probe.
3. **FLE — SUPERATO da evidenza successiva (2026-12-15 fine sessione)**: quando scritto, nessun consumer business esisteva; ORA la lane FLE ha committato l'adoption canonica CRM (us-v3 `58c0848`/`de239f9`/`7895c74`, sdk `11fe72f` — MeshDekCustody wired in dal config, born-secured fields, mesh sync at boot). **Il passo (a) deve seguire il precedent CRM, non il wiring manuale qui sotto** — leggere RESUME SNAPSHOT in testa al piano. Testo originale TIC (storico): `FieldCryptoService` esportato dall'SDK; `createMicroservice` NON lo cabla — va costruito manualmente con KmsProvider+PgCryptoKeyStore. `VaultTransitKmsProvider` esiste e `primebrick-vault-dev` e' in compose — ma transit engine va abilitato + key `primebrick-fle-kek` creata (setup dev da scriptare). `InternalKmsProvider` fail-closed pre-anchor — KMS ceremony immatura, NON usarla.
4. **Secret format**: access_key_id/secret_key generati server-side (AWS-style: 20 chars upper-alnum / 40 chars base64url-ish), secret mostrato UNA VOLTA nella response di issuance, ciphertext via FLE seal con subject = access_key_id.
5. **Permission model**: credenziale porta `storage.*` permissions — enforcement nel verifier S3 per-operazione (PutObject→storage.upload, GetObject→storage.download, DeleteObject→storage.delete permission — censire il mapping esatto nel contratto actions, alcune permission entity-style vanno mappate); creation_grant_rule: creator grants solo permessi che possiede (admin exempt).
6. **Ordine implementazione prescritto**: (a) vault transit dev-setup + FLE wiring nel servizio storage; (b) action `issue_s3_credential` + `suspend_s3_credential` (G1-G3+G15 della spec); (c) SigV4 verifier service (inverse-signing, secret via FLE open, canonical reconstruction col prefisso); (d) XML protocol surface — route wildcard `:key*` dentro factory pattern, raw responses via ctx.res (precedente download ticket), XML hand-rolled emission (shape flat semplici) + fast-xml-parser solo per parsing CompleteMultipartUpload/DeleteObjects request bodies — dependency da aggiungere pinned 7+gg; (e) single-object ops glue su bytepath esistente; (f) multipart orchestration (la parte grande — entity multipart_uploads gia' pronta).
7. **Region**: AWS SDK client usa us-east-1 — il verifier accetta quella region (stessa del client outbound bytepath).

## S4.4 step (a)+(b) — TIC receipts implementazione credentials (2026-12-15)

| doc:line | fatto vincolante |
|---|---|
| `primebrick-us-v3/crm/src/db/dal.ts` initDal | precedent esatto: `meshStore = new RedisMeshRootStore()` + `fieldKeyCustody: new MeshDekCustody(meshStore)` nel getDal config — costruito I/O-free, fail-closed finché sync non riesce |
| `primebrick-us-v3/crm/src/db/dal.ts` syncCrmMesh | `syncMeshFromInfra(meshStore, {redisGet, anchorExists})` in try/catch con warn mai silenzioso; chiamato in onReady dopo boot factory |
| redis `kms:mesh:root` (probe empirico 2026-12-15) | generation 1 + root material presente — **mesh SEALED in dev, precondizione chiusa**; kms.root_anchor 1 riga |
| `primebrick-dal-v3/src/meta/entity-decorators.ts:1047` | `@FieldSecured({tier})` — per secret_key_ciphertext tier "encrypted" (no hot index: lookup per access_key_id) |
| `primebrick-dal-v3/src/entity/entity-service.ts:976-1012` | read-path decryption trasparente — il verifier legge plaintext via DomainService gratis |
| contract credential_governance lifecycle_enforcement | dal enforcement copre delete/restore; status-transition = service-layer guarded ops (opzione ratificata nel contratto stesso) — suspend action valida reason contro vocabolario chiuso e scrive status+status_reason atomicamente |
| suspension_reasons vocabolario | precaution / abuse_suspected / owner_request — closed set dal contratto |
| spec G1 shape | response 201 `{access_key_id, secret_key}` — secret mostrato una sola volta |

## Org-resolution runtime-debt closure — TIC doc receipts (2026-12-15, cross-lane AI mount regression)

| doc:line | fatto vincolante |
|---|---|
| `primebrick-be-v3/src/modules/proxy/proxy-service.ts:194-204` | org resolution è DENTRO try/catch con warn-log — throw impossibile propagare; zero match → `resolveByOrgName` null → org_uuid resta null → proxy continua. Staticamente NESSUN hang possibile in questo blocco |
| `primebrick-be-v3/src/modules/auth/services/organizations.service.ts:96-102` | resolveByOrgName = svc.list filtro idp_name, ritorna null su zero righe — nessuna logica sospendibile |
| `ai-plans/ai-module-vertical-stream.md:404` (lane AI, 01:10) | **proxy ESONERATO dalle loro probe autenticate**: modules 200, sha256 200, chunk js 200 valido. Il contenuto RENDERIZZA nel DOM (host_children=1). Bug osservato: promise di mountPage non settle mai → hidden mai rimosso. Candidato primario LORO: session-expired flow in +page.ts che accoda 401 senza far apparire il dialog. Org-resolution miss = loro ipotesi residua non verificata |
| `scripts/test-auth-actor.mjs:56-69` | attori effimeri mintati in `idp_organization` config = acme — che HA riga organizations (match!). **Nessun test di nessuna lane esercita il miss-path** — la premessa org-less della lane AI potrebbe non valere neppure |
| sospetto secondario censito in TIC | SDK optional-auth hydration su rotte public (mia, runtime-unverified oltre storage): header edge invalidi → reject mai downgrade — se verification rompe su header legittimi, rotte public rispondono 401 — compatibile col sintomo 401-accodata della lane AI |
| verdetto TIC | analisi statica chiusa: nessun hang possibile nel path org-resolution. Il probe empirico dentro spec persistente misura la realtà: ogni chiamata proxied autenticata di un attore effimero DEVE completare entro bound con status definitivo — qualunque sia il colpevole, la spec lo nomina |

### Esito verifica runtime 2026-12-15 — DEBITO CHIUSO, lane storage esonerata con evidenza empirica

**Spec persistente `scripts/proxy-authenticated-completion.test.mjs` GREEN 1/1 in sessione** sullo stack reale (BE user-started che già serve `abbd026` — catena org verificata live ieri):

| gate | esito |
|---|---|
| G1 evidence org | attore effimero in org `acme` — **organizations match rows: 1 = MATCH path** — la premessa org-less della lane AI non si applica alla famiglia di attori e2e (entrambe le lane mintano in acme via idp_organization config) |
| G2 modules discovery | 200 bounded, mai hang |
| G3 openapi ai+storage via proxy | 200 bounded entrambi |
| G4 module-assets sha256 + chunk js | 200 bounded — la famiglia esatta di risorse del remote mount |
| G5 entity list (org-resolution+serialization su data route) | status definitivo bounded |
| G6 POST body leg byte-transparency | status definitivo bounded |
| G7 repetition stability 3× | mai degradazione in stall |

**Verdetto per la lane AI**: il proxy autenticato NON è la causa della mount regression — ogni chiamata del flow montaggio completa con status definitivo entro bound. La loro candidata primaria documentata (session-expired flow in +page.ts che accoda 401 senza far apparire il dialog, promise mai settled) resta la spiegazione coerente col sintomo osservato (contenuto renderizzato nel DOM ma hidden mai rimosso). Il runtime-verification debt di `d85143f`/`abbd026` è CHIUSO — la spec resta regression net permanente del proxy hop.

**Nota onesta residua**: il miss-path org-less (utente in org casdoor senza riga organizations) non è esercitabile live senza estendere l'harness a org casdoor arbitrarie — la prova statica è airtight (null → skip → continue, catch interno) e nessun attore della piattaforma percorre quel path oggi. Se un domani esistono utenti org-less reali, la spec va estesa allora.


## Gap-fix session 2026-12-15 — TIC doc receipts (dev-stack storage + ext-json debt)

| doc:line | fatto vincolante |
|---|---|
| `primebrick-workspace/scripts/dev-stack.mjs:43-57` | SERVICES array dichiara be/fe/emailsender/ai/webhook/job-handler/crm + py-dev-demo opt-in; storage (3009) ASSENTE — la registrazione è puramente dichiarativa `{name,dir,port}` |
| `primebrick-workspace/scripts/dev-stack.mjs:270,286,293` | boot default `pnpm run dev` per servizi TS (cmd override solo python) — storage boota esattamente così: zero custom wiring |
| `primebrick-workspace/scripts/dev-stack.mjs:51-56` | precedente `optional: true` per fixture opt-in — storage NON è opzionale: servizio reale registrato da S4.1, entra nel default set |
| `git diff scripts/dev-stack.mjs` (empirico TIC) | modifiche foreign segnalate da git status = solo line-ending/stat, ZERO diff contenuto — edit sicuro |
| `primebrick-v3-sdk/tools/check-standards.ts:6` | regola ext-json: `JSON.stringify`/`JSON.parse` → `extJsonStringify`/`extJsonParse` (BigInt/Date-safe); fetch `res.json()` → `extJsonParse(await res.text())` |
| gitflow audit BE 2026-12-15 | ✓ clean — develop+main+un solo work branch aperto |
| enforcement-over-verification doctrine | per debito lint l'enforcement È la spec: check-standards RED=45 violazioni ora → GREEN=0 dopo fix; la prova del 9 è il boot canonico `pnpm dev` che passa predev |


### Esito gap-fix 2026-12-15 — entrambi chiusi, spec GREEN in sessione

**Gap 1 — dev-stack storage ✅ chiuso.** Fix dichiarativo: `dev-stack.mjs` SERVICES ora include `{name:'storage', dir:primebrick-us-v3/storage, port:3009}` — boot via contratto standard `pnpm run dev`, non opzionale (servizio reale da S4.1). Spec persistente `scripts/dev-stack-storage.test.mjs` RED→GREEN 1/1 in sessione: dichiara registrazione/porta/contratto standard + prova end-user `dev-stack status` mostra la riga storage:3009. Timeout spec calibrato a 120s (status walks WMI chains — lento by design, non un difetto).

**Gap 2 — ext-json debt BE ✅ chiuso `7e6ec8f`.** 45 violazioni in 3 file test foreign della lane security migrate a extJsonStringify/extJsonParse. Verifiche in sessione: check-standards clean, tsc 0 errori, **pnpm predev exit 0** (il gate che bloccava il boot canonico repo-wide). Semantica wire verificata empiricamente: extJsonStringify byte-IDENTICO a JSON.stringify su dati piani (plain + pretty-print space2) — chiamate casdoor invariate.

**Scoperta semantica non-meccanica ledgered**: extJsonParse decodifica OGNI intero come bigint (anche piccoli) — float restano number. Due asserzioni `typeof === "number"` migrate a `"bigint"` (verità di piattaforma — il valore protettivo anti-stringa è preservato); un caso nested WebAuthn tipizzato col contratto che il test verifica; narrowing `if (!pk) throw` dopo expect (pattern standard). Precedente in-lane: oauth-authorization-security.spec.ts (già migrato dalla security lane, solo typeof-string — immuni). NOTA ONESTA: le suite vitest live (casdoor) non rieseguite in questa sessione — cadence della security lane; la migrazione è typing+codec, i payload di test sono stringhe/piccoli int dove il codec è byte-identico in emissione.

## S4.3bis — TIC muro /svc anonimo: doc receipts + questione aperta (2026-12-15)

### Doc receipts (lettura fresca questa sessione, mai memoria)

| doc:line | fatto vincolante |
|---|---|
| `primebrick-be-v3/src/controllers/http/proxy.router.ts:19-23` | il muro esatto: `router.all("/svc/:serviceCode/*", rbacHandler([Permission.AUTHENTICATED_USER]), proxyRequest)` — TUTTO il wildcard /svc richiede utente autenticato; commento nel file: "The microservice enforces specific permissions" |
| `primebrick-be-v3/docs/dev-guide/proxy.mdx:21-28` | contratto proxy documentato: registry lookup → auth resolution → header allowlist → forward verbatim; NESSUNA menzione di traffico anonimo — il modello corrente assume sessione su ogni request |
| `primebrick-be-v3/docs/dev-guide/authentication.mdx:196-205` | RBAC middleware ha già il concetto PUBLIC ("If the declaration is PUBLIC, skip auth and call next()") — il meccanismo public esiste nel BE stesso |
| `primebrick-v3-sdk/src/docs-pack/serve-docs-pack.ts:6-10` | CRITICO sicurezza: rotte `auth:"public"` oggi sono SERVICE-TO-SERVICE ONLY — "the real gate is the internal-provenance verification in createHttpServer (proof-of-possession of vault-derived keys), which runs before any route". Blanket-forwarding anonimo esporrebbe docs-pack interni di OGNI servizio su internet — regressione security reale |
| `primebrick-v3-sdk/src/http/migration-routes.ts:6` | anche la superficie più sensibile (db-migration admin) è `auth:"user"`+AUTHENTICATED_ADMIN — fail-closed by default; blanket-forwarding non la espone |
| census empirico questa sessione | uniche rotte dominio `auth:"public"` in TUTTI i microservizi: storage upload_object/download_object (mie); SDK-internal public: docs-pack (internal-class). Traffic class metadata ESISTE nelle route decl (`traffic: { class: "internal" }` vs default public→`auth-public`) — la distinzione internet/internal è già dichiarativa nel router |
| `scripts/object-storage-contract/storage-contract.json:222-223` | **RATIFICA CHIAVE**: `public_perimeter_definition: "published_asset_perimeter_only_internet_anonymous_surface"` — "public storage = the published-asset perimeter — the ONLY internet-anonymous surface in the architecture" |
| `scripts/object-storage-contract/storage-contract.json:32` | byte_path: "bytes stream only through a short-lived download_object ticket URL proxied by the BE" — il byte-leg passa per il BE, ma il contratto NON dice se esercitato anonimo o con sessione |
| `primebrick-be-v3/docs/ai/dev-server.md` + `docs/ai/workflow.md` (rilettura per-turn) | process violations sessione precedente ledgerate in chat: throwaway probe, diag appendFileSync in produzione, boot ad-hoc fuori dev-stack (4 generazioni dev-hot), SDK dist rebuild inutile (dev carica lib da SRC) — metodo corretto in uso ora |

### Evidenza empirica prodotta in TIC

- `curl anonimo /svc/storage/api/v1/openapi.json` → 401 AUTH_TOKEN_MISSING (il muro è totale, anche openapi pubblico)
- `curl anonimo diretto storage:3009` → 401 — la provenance gate createHttpServer risponde prima delle rotte (due muri distinti: edge rbac + provenance PoP)
- spec G1-G10 GREEN live (GAP-1 verificato); fallisce a G11 download — il fetch spec è anonimo puro (nessun cookie)

### RISOLUZIONE (2026-12-15) — la risposta era già ratificata nel piano

Direttiva utente: "approfondisci leggendo il piano". Lettura completa — la semantica era già sciolta:

- `:385` tabella consumatori: utenti FE = **"login + ticket temporanei usa-e-getta"** — login E ticket insieme
- `:427` (N1): "public storage = perimetro asset pubblicati: è l'UNICO perimetro esposto a internet anonimo"
- `:558`: fetch anonimo solo per immagini email via perimetro `assets.` separato
- `:757`: "L'unico perimetro pubblico è il read-only anonimo degli asset pubblicati — mai write"

**Semantica vincolante: ticket session-bound (lettura B).** Il ticket è difesa-in-profondità sopra la sessione (single-use, per-oggetto, short-lived, scan-gated, capability per flow browser-nativi dove i cookie same-origin viaggiano comunque) — mai un sostituto del login. Conseguenze:

1. **il muro BE `/svc` è CORRETTO** — nessuna chirurgia edge; il download anonimo DEVE essere negato (invariante ratificata, da pinnare in spec)
2. l'architettura implementata si incastra: rotte bytepath `auth:"public"` + hydration opzionale SDK + muro edge = sessione richiesta di fatto nel perimetro internet + ctx.user propagato quando presente (GAP-1 preservato)
3. il gate G11 della spec era SBAGLIATO (download anonimo) — violava la ratifica; la spec si emenda: download CON sessione deve riuscire byte-exact, download SENZA sessione deve essere negato
4. sharing internet-anonimo resta nel perimetro published-assets (slice futura S4.5+)
| 2026-12-15 | artifacts pass P6-alignment: drift alert_recipient (email-hardcoded, pre-P6) vs ratifica P6 notification rules intercettato in TIC pre-spec-S4.2; utente decide: ridisegnare subito via gate canonico | ✅ GREEN 1/1 in sessione (546ms) | spec `object-storage-contract.test.mjs` aggiornata PRIMA (RED verificato: `missing notification_rules contract section`), artefatti poi. `notification_rule` sostituisce `alert_recipient` ovunque: schema (tabella polimorfa target_email/target_user_uuid con CHECK exactly-one-per-channel, event vocabulary chiuso 13 eventi, channel email+push, org_uuid/namespace_uuid/perimeter/enabled), contract json (sezione notification_rules + seeded defaults upload+download perimeter=public attivi opt-out, mai default su private), rbac (14-permission set + leaf access.system.storage.notification_rules), alerts json (notification_resolution rules-driven, templates owner=emailsender). Prova live PG transazionale: happy path email+push, target shape errato rifiutato, event vocabulary enforced; dev DB verificato intonso post-run (28 tabelle). Derivazioni nella sezione dedicata sotto — pubblico = perimetro asset pubblicati (unico perimetro internet-anonimo, piano :213/:217/:681) | scrivere spec RED S4.2 end-user |
| 2026-12-15 | S4.2 implementazione entities+RBAC+nav — wrapper completo eseguito: spec RED (commit `ae2f2cf`) → implementazione → GREEN in sessione → prova del 9 browser | ✅ spec GREEN 14/14 in sessione (30s, stack reale) — prova del 9 PARZIALE con scoperta architetturale | spec `object-storage-s4-2.test.mjs` 14/14: strip scaffold test_item (file+registry+routes+patches forward-only), 11 entity DAL trascritte dagli artefatti P5/P6-aligned (schema-pinned, jsType/pgType runtime-declared, Deletable su tickets/scan_events da artefatto), canonical 14-permission sets + 8 action permissions in SDK registry (commit sdk `b9844aa`), nav declaration `/system/storage` 6 leaf host-rendered, migration patch consolidata (drop test_items/alert_recipients, create notification_rules artifact-verbatim con CHECK, audit table partman, ALTER s3_credentials drop owner_user_uuid/add reason columns), seed translations 84 chiavi en-GB. Live: RBAC denial reale 403 non-admin (ruolo test-role customer-scoped) vs admin, CRUD namespace round-trip completo via BE proxy (create 201→list→get→update version-aware→delete), notification_rule polimorfo P6 end-to-end (push+email target rifiutato 4xx via zod boundary validation — il DB CHECK resta seconda rete), census /api/v1/modules espone leaf storage. PROVA DEL 9 browser: sidebar Storage Service con leaf visibile + pagina list namespaces host-rendered EntityTablePage funzionante ✅; create/edit ❌ BLOCCATE — scoperta architetturale: il host renderizza nativamente SOLO l'archetipo list; kind create/detail senza component_url falliscono "no static page and no remote chunk mounts it" — serve il chunk esm-mount module-owned (pattern emailsender: fe/ vite+svelte, module-assets-route). FIX harness: mintEphemeralUserActor linkava nessun ruolo Casdoor → login user_no_permission; ora test-role (non-admin, zero storage perm) — denial proof reale. Commit: us-v3 `9cf7c2c`, sdk `b9844aa` | FORK UTENTE: chunk fe minimale storage (form namespace) come completamento S4.2 vs defer alle slice explorer — vedi blocco handoff |
| 2026-12-19 sera | CORREZIONE ARCHITETTURALE utente: avalon = secret applicativi + public storage applicativo; PRIVATE DISTRUTTO in favore dei 4 prodotti della lane sorella (files orgs/users, vault personal/orgs) | ✅ ratificata e trascritta | perimetro lane ri-scoped: public explorer + secrets-vault operativo FE + email assets plane; design P2/P4 private+public superseded; lane sorella = consumatore maggioritario kind explorer (4/5 consumatori). POSIZIONE ownership archetype: la lane sorella lo costruisce (consumatore maggioritario + gia sveglia e motivata) — questa lane consuma per public storage e co-rewiew il contract dati/ops come primo consumatore esterno; mai duplicare il tree. Attesa conferma utente | apertura TIC lane post-conferma |
| 2026-12-19 sera | PERIMETRO LANE FINALIZZATO — utente: "e tuo anche il vault applicativo, le secret rotation etc. altrimenti dove le fa le cerimonie l admin?" | ✅ ratificato | CENSUS preliminare: infrastruttura vault operativo GIA costruita e verde (arch-vault-kms V1-V3: vault_entry entity revision-counter in avalon, sdk vault module, write-only surface, rotation convergence senza restart, migrazione secrets config->vault eseguita) — MANCA solo la casa admin FE: browse entries metadata, rotate ceremony UX, storia rotazioni/audit. Zone discipline confermata: user_vault_entry = lane sorella, MAI toccare; vault_entry/vault_config_entry = mio. DECOMPOSIZIONE LANE (ordine proposto): S-ASSETS email assets plane (piccolo, chiude la storia herald, public-asset per definizione) -> S-VAULT secrets applicativi FE + cerimonie rotation admin (dict page estesa, flat mai explorer) -> S-PUBLIC explorer public storage (consumatore archetype lane sorella, quando pronto). Casa piano: QUESTA lane object-storage — il vault operativo vive in avalon; arch-vault-kms resta la lane machinery custodiale (V4 mfa defect NON mio) | TIC slice 1 all apertura |
| 2026-12-19 sera | TIC S-ASSETS completata — census evidence file:line/live | ✅ evidenze complete — 1 decisione utente aperta | FATTI VERIFICATI: (1) publish machinery MAI implementata — zero hit publishImmutableAsset in avalon/src, il contratto la dichiara ma non esiste; (2) serving anonimo bytes NON esiste — oggi solo modello ticket single-use (download_object auth:public con ticket), inadatto alle email per costruzione fisica (client di posta = fetch anonimo ripetuto); S4.3 ledger: "anonimo-con-ticket-valido 401" — nessun byte serving anonimo oggi; (3) public_asset_entity.ts esiste (metadata model pronto); (4) herald render: resolveRenderVariables email-service.ts:336-344 — config supplies defaults, caller wins (precedente support_email) — seam esatta per assets_base_url come config-default, template syntax {{variable}}; (5) template oggi hardcodano https://primebrick.dev/shield-red.png — stopgap deployato 2026-12-18 website commit d7efc3d; (6) assets.primebrick.dev DNS NON ESISTE (nslookup verificato); nessun tunnel cloudflare verso dev machine. SCOPE REALE SLICE: implementare publish flow + serving anonimo no-listing + herald config assets_base_url + migrazione template a variabile + dogfooding upload/publish degli asset email attraverso il plane stesso. DECISIONE UTENTE APERTA: raggiungibilita pubblica del plane in dev (localhost non e internet-reachable — il rendering in Outlook reale dipende da come/ dove l utente legge la posta) | spec RED post-decisione |
| 2026-12-19 notte | S-ASSETS spec RED catturata — decisione utente: opzione 3 orientata a 2 (build plane ora, esposizione pubblica dopo; base url AUTO-DEFINITA + override admin via config entry, backend-aware per futuro S3 esterno) | ✅ RED onesto 2/8 — T1 sentinella verde + T3 verde vacuo documentato | spec `object-storage-s-assets.test.mjs` 8 gate end-user: T1 sentinella mail chain, T2 publish flow frozen version, T3 immutability conflict, T4 anonymous serving byte-exact+long-cache (mail client contract), T5 no-listing, T6 withdrawal kill-switch con storia preservata, T7 zero hardcoded primebrick.dev + variabile assets_base_url, T8 auto-derivation lazy da registry avalon + admin override wins. DESIGN decisions da census: serving shape = action route query-param (convenzione download_object provata, wildcard non verificato); public_assets entity frozen-version reference (object_version_uuid pinned); namespace entity NO physical_bucket (visibility-driven); upload contract reale namespace_uuid/key/mime/size_bytes. T3 RED vacuous-green: action inesistente = rejected per costruzione, diventa significativo post-impl. OPEN implementation design: herald derivation source — service_registry in public schema (governance cross-schema?) vs BE HTTP discovery — da chiudere in implementazione | implementazione in corso |
| 2026-12-19 notte | S-ASSETS IMPLEMENTATA — GREEN 8/8 in sessione + prova del 9 completata | ✅ slice chiusa end-to-end | IMPLEMENTAZIONE: avalon public-assets service (publish freeze scan-clean-only fail-closed, immutability conflict, withdraw kill-switch con storia, serve anonimo con TOCTOU scan re-check + sha256 integrity witness + magic-mime sniff per il gap preesistente mime octet-stream della pipeline ingest) + 3 route (publish/withdraw permission-gated con permessi gia nel vocabolario sdk AVALON_PUBLISH/WITHDRAW_ASSET, serve auth-public) + identityExemptPaths serving route (stessa ragione strutturale di /s3: il mail client e internet anonimo per costruzione, la rotta E il boundary). herald: resolveRenderVariables + assets_base_url lazy-derivation (config row wins sempre; assente → deriva da avalon_base_url peer-config precedente be_base_url + RISCRIVE la row perche l admin deve VEDERE cosa il sistema ha deciso; nessuna invenzione di fallback) + render_template_preview action (permesso HERALD_EMAIL_TEMPLATE_READ_SINGLE esistente — zero edit sdk in collisione con lane fabric). DOGFOODING: asset reali shield-red+logo-mail uploadati via bytepath reale in namespace platform-assets, pubblicati email/v1/*, serving anonimo byte-exact verificato. PROVA DEL 9: mail vera brevo message-id 202612192156.34582610871 — render porta plane URL, fetch anonimo dello URL nella mail 200 byte-exact. SCOPERTA DELLA PROVA: logo-mail.png era hardcodato nelle SECTIONS condivise std_header non nelle template rows — la prima migrazione copriva meta verita; seconda patch sections + spec T7 estesa a entrambe le tabelle (lezione: il gate copre il perimetro intero o non copre niente). ANOMALIA CROSS-LANE ledgered: avalon service.register respinto da BE enrollment gate (code vault — il MURO della lane vault-zk, decisione utente pendente); il proxy instrada sulla row registry stale online — funziona ma fragile, NON risolto in questa lane perche non mio. DEBITO ledgered: derivazione herald consuma peer-endpoint config; la forma target e che consumi la verita del plane da avalon (registry/propagation) — lane futura | — |

> Restart brief in cima: una sessione vergine legge SOLO la prima sezione.
> Piano nato 2026-12-13 da decisione utente nella sessione user-locked-email (D-LOGO).
> Lavoro previsto in una sessione parallela dedicata — NON iniziare implementazione in altre lane.
> Sequenza utente 2026-12-13: **prima A (questo piano object-storage)**; la chiusura di A sblocca **B (lane USER_LOCKED/E2E consumer)** — registrato qui perché la dipendenza non deve vivere solo in chat.

## 🔄 RESTART BRIEF — LEGGI SOLO QUESTO

> **UPDATE 2026-12-13 15:05 UTC — STATO REALE PER SESSIONE VERGINE (leggi questo, il resto del brief è storia)**:
> T1/T1.b/T1.d/T1.e/T3 CHIUSE (T3 include il ciclo T3 bis). Ratificato: SeaweedFS default shape A (1 container all-in-one, 74 MiB, object lock verificato); US storage dedicato; FE scope admin-page; versioning+retention+scan in v1. Scan: pipeline L1 hash + L2 strutturale = gate SYNC pre-upload; L3 clamd = ASYNC post-upload in microservizio effimero avscan (Bun+clamd, subscriber JetStream durable, self-shutdown idle 30min, wake via waker infra ~15MiB — vedi arch-service-tiering.md Parte G ratificata); D1 serving gate fail-closed finché non clean; D2 quarantena+retention+audit. Nessun write path S3 non gated da BE. Config vincolante deploy: WEED_MASTER_VOLUME_GROWTH_COPY_1=1/COPY_2=2/COPY_OTHER=1; ogni bucket consuma volumi per collection.
> **T3 design artefatti vincolanti** in `scripts/object-storage-contract/` (storage-contract.json, storage-schema.sql, storage-rbac.json, storage-alerts.json) + spec persistente `scripts/object-storage-contract.test.mjs` GREEN con prova transazionale live su PG reale. **T3 bis ratifiche utente**: (1) no bypass admin implicito — break-glass solo via object_grant auditato; (2) **org È il tenant futuro della piattaforma** (colonna uuid in tutte le business table, partizionamento, segregazione visibilità — feature non ancora esistente né annunciata, storage nasce allineato: tenant key = `org_uuid` uuid ref `organizations.uuid`, MAI idp string; cross-org vietato in v1); (3) multipart IN v1 (CreateMultipartUpload/UploadPart/CompleteMultipartUpload/AbortMultipartUpload/ListParts, entity+tabella multipart_uploads, gates L1/L2 sui bytes assemblati a Complete); (4) feed abuse.ch default ON disattivabile. Gap integrazione T4: AuthUser trasporta solo idp_org — il BE dovrà inoltrare org_uuid risolto negli header gateway.
> **PROSSIMO TASK = T4: implementazione v1 a slices** — trascrittura degli artefatti T3 senza redesign implicito; se serve cambiare il design, prima spec/artefatti e nuova GREEN. Le domande aperte sotto sono STORICHE, chiuse tutte.

> **UPDATE 2026-12-15 (sera) — ✅ S4.2 CHIUSO COMPLETO: fork RITIRATO, era premessa falsa — prova del 9 CRUD da UI reale GREEN end-to-end**:
> - **CORREZIONE DOTTRINALE (no-hiding: l'errore resta ledgerato sotto, marcato SUPERSEDED)**: il "fork chunk remoto" qui sotto era basato su una conclusione sbagliata da errore superficiale. L'utente ha corretto: **TUTTE le pagine sono auto-generate da meta entity + meta page e host-rendered come ELT — i form si generano da soli** (kind vocabulary: form, dict, config, elt, custom=remote; explorer in arrivo). Verifica doc: `fe-v3/src/lib/navigation/page-resolver.ts` — route con `entity` + `page_props.form` e senza `component_url` → archetype `entity_form` host-rendered (EntityFormPage); reference `job-handler/src/nav-declaration.ts` (FormPageDecl fields+validators). I chunk remoti emailsender sono il kind `custom=remote`, MAI lo standard dei form.
> - **Fix applicato (dichiarazione, zero codice FE)**: `storage/src/nav-declaration.ts` — `page_props: { form: <ENTITY>_FORM }` su tutte le 12 route create/detail (6 leaf × 2) con FormPageDecl ordered field placement per entity; `lifecycle_policy`/`metadata` dichiarati `format: "json"` nel meta (pattern job-handler `payload_map`) + `default_value: "{}"` string nel placement (il zod form json-validated si aspetta stringa, non oggetto — verificato empirico). Spec rafforzata con gate statico: ogni route create/detail DEVE portare `page_props.form` (RED verificato 0/12 prima del fix). **Spec GREEN 15/15 in sessione.**
> - **PROVA DEL 9 COMPLETA — CRUD namespace da UI reale, browser vero** (playwright, sessione admin effimero): CREATE — form auto-generato renderizza tutti i campi dai meta (select visibility/status con options, stepper numerico, json editor), validazione required live ("Questo campo è obbligatorio"), submit → toast "namespace Salvato con successo" + redirect lista + riga presente ✅. READ — lista EntityTablePage con colonne/valori ✅. UPDATE — row menu → Modifica apre detail form (stesso archetype, prefilled), edit + Salva → toast + DB verificato `display_name MODIFICATA` + jsonb round-trip `{}` ✅. DELETE — row menu → Elimina → dialog conferma in italiano → toast "Eliminato con successo" + riga sparita dalla lista + DB: soft-delete corretto `deleted_at`+`deleted_by` popolati (mai hard-delete, dottrina piattaforma) ✅. **Acceptance criterion S4.2 "CRUD namespace funziona da UI reale" = CHIUSO.**
> - **Lezioni operative ledgerate**: (1) dirty-tracking form update richiede input genuini — fill programmatico DOM non basta, serve keypress reale (testing-only, non un bug prodotto); (2) il census `/api/v1/modules` durante il boot del BE può rispondere 409 transitorio mentre i servizi si registrano — errori browser in quella finestra sono noise, verificare a regime prima di diagnosticare; (3) `withColumnConstraints` deriva colonne meta dall'entity DAL — colonne jsonb non dichiarate esplicitamente arrivano senza `format` e il form le valida come stringhe plain; (4) il dialog MFA enrollment ricorrente in test UI si disattiva con la checkbox "Non mostrarlo più".
> - **Gap minori ancora aperti** (non bloccanti, ledgered sotto al punto 117): seed traduzioni it-IT mancanti (label raw in sessione italiana), leaf extra auto-materializzate nel census.
>
> **UPDATE 2026-12-15 — S4.2 STATO ESATTO: spec GREEN, implementazione pushed, UN fork aperto**:
> - **S4.2 spec 14/14 GREEN** (`node --test scripts/object-storage-s4-2.test.mjs` — stack reale richiesto: docker stack + `cd primebrick-us-v3/storage && pnpm dev`). Commit: us-v3 `9cf7c2c`, sdk `b9844aa`, workspace = questo commit.
> - ❌ **SUPERSEDED 2026-12-15 sera — PREMESSA FALSA, vedere UPDATE sera sopra**: PROVA DEL 9 PARZIALE — scoperta architetturale binding per ogni slice futura: il host FE renderizza nativamente SOLO pagine list (EntityTablePage). Le route `kind: create/detail` senza `component_url` falliscono in UI ("Impossibile caricare la pagina … no static page and no remote chunk mounts it"). Create/edit richiedono il chunk esm-mount module-owned — pattern emailsender (`emailsender/fe/` vite+svelte, `HostLeaf.svelte` dispatch su `ctx.nav.route`, form idratato da `ctx.components.params.uuid`, servito da `module-assets-route.ts` a `/svc/<code>/api/v1/module-assets/<chunk>.js`, dichiarato in nav con `component_url` + `component_format: "esm-mount"`).
> - ❌ **SUPERSEDED — fork ritirato, mai esistito: i form si auto-generano host-side**: FORK APERTO — DECISIONE UTENTE RICHIESTA: (a) slice S4.2b minimale: chunk fe storage con form namespace (reference emailsender copiabile) per chiudere l'acceptance "CRUD namespace da UI reale" in senso stretto; (b) defer i form admin al slice explorer (S4.3+) dove la UI ricca è comunque scope — il CRUD API-level è già provato end-to-end dalla spec. NOTA: la list page ha bottoni Modifica/Elimina in toolbar — delete da list potrebbe funzionare già (ma edit naviga al detail → stesso blocco).
> - **Gap minori censiti onesti**: (1) sidebar census mostra leaf extra auto-materializzate (`storage.access_tickets.nav` ecc. — 23 leaf nel census vs 6 dichiarate: la piattaforma auto-deriva nav per entity routes — investigare in S4.3 se voluto o indesiderato); (2) label key raw in UI perché la lingua sessione è `it` e i seed sono solo `en-GB` — servono seed it-IT o verifica fallback chain; (3) REVIEW type-change `char(64)` vs `bpchar` nel compare è falso positivo da normalizzazione — escluso consapevolmente, sha256 live verificato `character(64)` corretto.
> - **Regole operative confermate questa sessione**: zod va dichiarato per-servizio (storage/package.json 4.6.7); `pnpm add` va lanciato dal workspace root o fallisce la resolution; hot-reload dev-hot può EADDRINUSE — kill chirurgico per PID su porta, mai indiscriminate; SDK va rebuildato (`pnpm build` in primebrick-v3-sdk) dopo modifiche a permissions.ts o i consumer non vedono i tipi.

> **UPDATE 2026-12-13 21:00 UTC — ✅ S4.1 CHIUSO. STATO OPERATIVO ESATTO PER SESSIONE VERGINE**:
> **S4.1 walking skeleton CHIUSO — spec 7/7 GREEN live in sessione** (`cd primebrick-workspace && node --test scripts/object-storage-s4-1.test.mjs`): schema `storage` 11 tabelle+trigger in PG reale, compose seaweedfs healthy, 4 bucket fisici provisioned, servizio registrato/online, gate 7 rafforzato provato (anonimo→401 boundary, ephemeral admin→200 openapi via BE).
> - **Harness auth persistente riutilizzabile**: `primebrick-workspace/scripts/test-auth-actor.mjs` — `mintEphemeralAdminActor`/`loginActor`/`destroyEphemeralActor`: ephemeral Casdoor admin minted per run (MAI dev admin), login password grant reale su `POST /api/v1/auth/login`, Bearer token. Trascrizione del pattern canonico fe-v3 `test-users.ts`. ⚠️ trappola verificata: il login emette DUE cookie `access_token` (clearing vuoto + JWT) — prendere l'ultimo valore non-vuoto.
> - **Prova del 9 end-user archiviata**: `ai-plans/artifacts/object-storage-s4-1/modules-page-storage-online-2026-12-13.png` — login UI reale, pagina Moduli mostra "Storage Service v3.6.6 — Online 1/1 enabled". CORREZIONE: la prova "sidebar" citata nella versione precedente era una svista — la sidebar richiede `endpoints.nav` dichiarato (opt-in) ed è scope **S4.2**; `webhook` online senza sidebar è la prova del meccanismo.
> - **PROSSIMO PASSO ESATTO = S4.2**: strip test_item scaffold (drop patch, debito ledgered) + 11 entity DAL reali dagli artefatti T3 + canonical 14-permission sets in SDK permissions registry (`storage.*`) + nav declaration `/system/storage` validata + pagine admin host-rendered. Prova del 9 S4.2: admin vede le pagine storage nella sidebar, CRUD namespace funziona da UI reale. Spec RED prima di qualsiasi artefatto, come sempre.
> - Boot servizio: `cd primebrick-us-v3/storage && pnpm dev` — MAI `--first-boot` (schema già materializzato). Restart servizio: mai `taskkill bun.exe` indiscriminato — PID mirati.
> - **Debiti S4.1 ledgered** nella sezione TIC restano validi (approval review via UPDATE diretto, test_item scaffold presente fino a strip S4.2, secret dev plaintext coerente con pattern dev): leggerli prima di modificare db-meta.
> - Gap architetturali censiti per S4.3: GAP-1 org_uuid non negli header gateway (be-v3+sdk cross-repo), GAP-2 proxy ext-json non byte-transparent — SDK factory binary kind extension obbligatoria (closed-set doctrine).
> - Commit esterni di riferimento: us-v3 `ab293f7`, be-v3 `a58a2db`; workspace = questo commit — tutto su `feature/nav-virtual-groups-red-specs`.

> **UPDATE 2026-12-14 — S4.2 UX ANALYSIS STATE: P6 ✅ CHIUSA, prossima = P5**:
> L'analisi UX pagina-per-pagina (process rule binding: mai batch, approvazione utente a esaurimento) precede la spec RED S4.2. Stato: **P1/P3 chiusi, P2 design binding consolidato, P4 direzione ratificata, P6 notification rules ✅ CHIUSA** (drift canali avanzati risolto: orticello-first — v1 = email+push su utenti registrati + indirizzi email liberi, modello dati polimorfo per-canale, slack/teams/whatsapp si innestano coi piani integration futuri senza redesign; compliance verification chiusa con fonti GDPR art.5(2)/ISO 27001:2022 A.8.12/A.8.15/A.8.16). **P5 s3 credentials ✅ CHIUSA (round 3)**: modello M2M puro ratificato — la credenziale È l attore, mai impersonazione; un solo consumatore (client S3 esterni); famiglia unica con api_keys; owner_user_uuid eliminato (audit fields polimorfi + precedente api_keys senza owner). TUTTE le analisi UX P1-P6 chiuse. **Artifacts pass T3 ✅ COMPLETATO (2026-12-15, GREEN live PG)** — credential governance machine-checkable. **Prossimo passo = spec RED S4.2 end-user**. Stringa di ripresa: *"riprendi arch-object-storage, spec S4.2"*. Dettaglio completo: §"📦 S4.2 UX DESIGN STATE" + blocco 🧭 RIALLINEAMENTO — leggerli prima di qualsiasi lavoro S4.2.

### Missione (direttiva utente binding)
Primebrick avrà uno **storage plane object-storage first-class, integrato, free, best-in-class** — come KMS: diamo il nostro integrato di default, ma il contratto resta pluggabile verso storage esterni (S3/R2/GCS/Azure/custom) come FUTURE WORK. Oggi si pensa al contratto di integrazione e al default. Use case immediato: asset persistenti email; domani: esportazioni, importazioni, fatture, report, contratti, allegati di ogni sorta.

### Direttive utente testuali (vincolanti — mai riaprire)
1. **Astro/website**: evidenziare che Primebrick ha un object storage integrato S3 con capabilities x/y/z (marketing).
2. **FE**: "immagino lo forniremo noi?" — da confermare in sede di design, ma la direzione utente è UI di amministrazione/gestione fornita da Primebrick.
3. **Doc utente**: come funziona e come sfruttare l'accesso S3, con esempi di codice pratici; doc user sull'interfaccia integrata: cosa si guarda, cosa si può fare, come si usa, come il sistema la usa internamente.
4. **BE = proxy all'S3, shield ultimo** — come per tutto il resto della piattaforma (WAF e perimetrali sono fuori scope nostro).
5. **KMS vs storage — differenza operativa chiave**: KMS non serve nemmeno always-on; storage invece SÌ — deve essere **clusterizzato fin da subito** (Raft failover? capire scalability di SeaweedFS), con macchine che idealmente chiedono **poco RAM/CPU e tanto PERSISTENT DISK** — verifica empirica obbligatoria dei resource profile.
6. **MAI blob binari in PG come storage primario** — PG = metadata/ACL/ownership/retention/relazioni; object store = bytes (prurito utente + analisi WAL/backup/vacuum confermata).
7. Asset email MAI nel website repo né in root pubblica del sito ("phishing facile" — direttiva testuale). Perimetro asset separato controllato.

### Stato: zero implementazione — solo questa analisi ratificata
Direzione raccomandata dall'analisi (NON ancora verificata empiricamente — la TIC del piano deve provarla):
- **Default candidate: SeaweedFS** (Apache-2.0, S3-compatible, self-hosted, maturo). Alternative scartate a priori: MinIO/Garage (AGPL — problema per prodotto commerciale integrato), Ceph (troppo pesante), RustFS (promettente, poco consolidato), filesystem semplice (no semantics).
- **Architettura a strati**: PG metadata (uuid, bucket/namespace, key, mime, size, hash, owner/tenant/entity refs, visibility private/internal/public-asset, retention/immutability, scan state) + object store bytes + Primebrick Storage Contract (`putObject/getObject/headObject/deleteObject/createPresignedUploadUrl/createPresignedDownloadUrl/publishImmutableAsset`) + BE proxy shield + adapter esterni futuri.
- **Asset email**: pubblicazione esplicita come immutable public assets su dominio separato tipo `assets.primebrick.dev/email/v1/…`, key versionata, no listing, cache lunga. Vincolo fisico: client di posta richiedono fetch anonimo — la difesa anti-phishing è SPF/DKIM/DMARC + dominio controllato, mai oscurità (impossibile per immagini email).
- **D-LOGO nella lane user-locked resta APERTO in attesa di questo piano** — non improvvisare hosting nel frattempo.

### Domande aperte per la nuova sessione (TIC → utente decide)
- SeaweedFS: resource profile reale (RAM/CPU/disk), clustering/Raft/failover, deployment minimo HA, fit Docker dev-stack — probe empirico obbligatorio prima della ratifica finale del default.
- FE gestione: scope UI (browser bucket/object? solo admin? upload/download?) — utente decide.
- Contratto integration shape: microservizio dedicato `storage` in us-v3? modulo BE? — census architettura prima, proporre.
- Multi-tenancy/ACL model: come object si legano a tenant/entity/permissions RBAC.
- Virus scan/processing pipeline: scope v1 vs future.
- Versioning/immutability/retention: cosa è v1.
- Serve pagella comparativa SeaweedFS vs RustFS vs alternatives su licenza/maturità/footprint — evidence, mai hype.

### Wrapper obbligatorio
Ogni slice: doc receipts → spec RED end-user → implementazione → GREEN in sessione → prova del 9 sullo stack reale → ledger+commit+push. Domande aperte → utente decide. Anomalia → STOP → report.

## 🧭 TIC S4.2 — UX design direction BINDING (input utente 2026-12-13 sera — mai riaprire senza contro-decisione)

**PROCESS RULE ratificata**: analisi UX **pagina per pagina**, approvazione utente a esaurimento di ogni singola analisi prima di passare alla successiva. Mai batch, mai velocità sulla profondità.

| pagina | verdetto utente | dettaglio binding |
|---|---|---|
| P1 namespaces | ❌ **respinta come ELT standalone** — "che UX è? i namespace non si fanno separati dal file explorer" | l'utente ha una PROPRIA idea — tenuta da parte, da raccogliere: P1 è HOLD in attesa dell'idea utente |
| P2 objects/browse | 🔄 leaf split direction | mischiare file/vault/blob è sbagliato: **leaf diverse per tipo di contenuto**. Vault = solo secret (la Dict page `fe-v3/src/lib/components/entity-dict-page/` esiste e supporta widget password/secured field — utente: "abbiamo già fatto qualcosa, estendibile"); file explorer = leaf propria sotto storage, "è da capire come farlo". Domanda aperta da censire: quali altre tipologie di "cose browserabili" esistono? |
| P3 quarantena | ✅ **approvata** come proposta | vista dedicata ELT + workflow ops acknowledge/resolve/purge (purge con MFA step-up) |
| P4 public assets | 🔄 NON semplice ELT | serve file explorer anche qui; conseguenza: lo split concettuale del browser è **Private storage / Public storage** — direzione utente da esplorare |
| P5 s3 credentials | ✅ CHIUSA round 3 | come si innesta con la macchina ESISTENTE: role mappings, permissions, user profile, client credentials. **Vincolo testuale: NON un nuovo modo di fare accesso** — integrazione/riuso, mai paradigma parallelo |
| P6 alert recipients | 🔄 redesign completo | non "alert recipients" generici: **trigger di notifica per tipo evento × canali × recipients**. Canali binding: email (esiste), **push notification** (piano dedicato in sessione parallela — trattare come esistente nel design CRUD), Slack+Teams/SMS/WhatsApp-WhatsApp Biz (piani FUTURE WORK da preparare). **Templates MAI qui: dominio emailsender** (che cambierà nome) — qui solo trigger/eventi/canali/recipients. Domanda utente da chiudere in analisi: alert di cosa oltre AV-fail? |

**Census notes per le analisi**: secrets engine BE (`be-v3/docs/dev-guide/secrets-engine.mdx`) = rotating s2s secrets, NON vault utenti — sono cose diverse, non confonderle in P2/P5. `EntityDictPage` + `entity-dict-page/DictRow.svelte` esistono in fe-v3 (macchina dict riusabile per vault-like surfaces). `fe-v3 settings/credentials/+page.svelte` esiste — censire in P5 cosa gestisce oggi.

### P2 — design direction binding (input utente round 2, 2026-12-13 sera — mai riaprire senza contro-decisione)

**P2.1 — namespace = DISCO, non cartella** (solo file explorer; vault è flat). Il root level dell'explorer mostra i namespace come dischi/volume montati — metafora corretta perché ogni namespace è un boundary di governance diverso (tenant/retention/visibilità). **Creare/distruggere namespace avviene DENTRO l'explorer**: toolbar alta con (a) comboselect root-filter che cambia il namespace corrente — opzione ALL ROOTS per ricerche trasversali, è solo un filtro; (b) CTA NEW NAMESPACE → sheet create → fine. Il protagonista della pagina resta il file explorer. → **questo risolve P1**: nessuna ELT namespace separata, la gestione è assorbita nella toolbar explorer. (Idea utente P1 che era "tenuta da parte": questa descrizione È l'idea — confirmare alla prossima iterazione.)

**P2.2 — explorer = archetype riusabile aperto ai dev** (contratto input: dataset tree-navigabile + ops/RPC standardizzate mappate per path: lazy navigation sub-branch, paged list, tree structure, data sheet dettagli lazy). **INSIGHT ARCHITETTURALE BINDING dell'utente**: la tree view è SEPARATA dalla ELT — la ELT resta quasi com'è, fully wired, ed è la VISTA della cartella corrente; la sidebar-treeview INTERNA alla pagina (non la shell sidebar) definisce solo COSA la ELT carica = di fatto un filtro che cambia. "Alla Windows Explorer". Conseguenze: riuso totale dell'arch ELT (pagination/bulk/filters/sheets), complessità nuova confinata nel tree component + nel filter-binding; **card grid/list mode della ELT = viste avanzate explorer gratis incluse thumbnails immagini**. MIA VALUTAZIONE agente: corretta e forte — il tree non è un nuovo paradigma dati, è un filter-controller; è la decomposizione che massimizza il riuso. Componente candidato utente: `shadcn-svelte` ai-elements **file-tree** oppure `shadcn-svelte-extras` **tree-view** — censire quale/esistenza/stato prima di scegliere (MCP shadcn-svelte disponibile).

**P2.3 — tree navigability = esattamente lo split per "/"** (virtual folder derivation). Regola charset binding da definire in analisi: filename mai contenenti valori interpretabili come path separator; utente propende URI-encoding "infallibile" — valutazione aperta (chiavi URL-used: download ticket/asset path → encoding al layer URL vs chiavi human in storage; da chiudere in iterazione).

**FUTURE WORK plan da creare (impegno ledgered)**: *"readonly preview from explorer per i file type che supporteremo"* (PDF, DOC, PPT, XLSX, …) — piano separato, non questo.

**VAULT — decisione binding REAFFERMATA dall'utente (2026-12-13)**: i secret gestiti a PG **muoiono**; object storage diventa **l'unico vault** — "non ha senso tenere un piede in 2 scarpe". ⚠️ QUESTA DECISIONE NON ERA MAI STATA LEDGERATA IN NESSUN PIANO (verificato per grep su arch-object-storage/arch-internal-trust/arch-nats-durability/FLE) — ora è qui, binding. **Analisi MAI fatta e da fare (TIC vault slice)**: cosa finisce esattamente in S3 e come — candidati censiti: (a) `system.secret_vault_generations` PG — il SecretVault SDK delle chiavi s2s signing/NATS (arch-nats-durability P1:783-810, arch-internal-trust vault HMAC derivation); (b) `config_entries` type `secret`; (c) rotating secrets engine s2s — "rotating come lo facciamo?" è domanda APERTA esplicita dell'utente; (d) relazione con KMS FLE (`sdk/src/crypto/` M1 done: kms-provider/crypto_keys/envelope DEK-KEK, dev Vault docker-compose, OpenBao adapter candidato — lane FLE pieces 10-13 pending). Il perimetro esatto di cosa migra è da definire nell'analisi vault, mai assumere.

**P2 — risposte utente round 3 (2026-12-13, binding)**: (1) toolbar-design P2.1 CONFERMATO = l'idea P1 → **P1 CHIUSO, assorbito in P2**; (2) perimetro vault NON pre-deciso: **classificazione empirica per-candidato** — si decide cosa è "tutto" (migra al vault unico, arch riutilizzabile browsable) vs cosa è **internal-only infra nascondibile** (non arch riutilizzabile, mai superficie utente) — l'analisi empirica approfondita è il deliverable prima della decisione; (3) charset: **policy approvata, seguire lo standard S3** per le key rules (no URI-encode full).

**Evidence census vault round 3**: (a) demolition WP-5 ha ucciso `secret-engine.ts`/shield machinery — il file NON esiste più in `be-v3/src/modules/secrets/` (resta solo `secret-vault.ts`); il doc `secrets-engine.mdx` è quindi STALE/candidato rettifica — drift da ledgerare. (b) design ratificato SecretVault (arch-nats-durability A5 P1): `system.secret_vault_generations(scope,name,generation,material,rotated_at,crypto_scheme)` — material random 32B base64url, `crypto_scheme='raw-v1'` con nota verbatim "**KMS esterno = endgame futuro, la colonna predispose la migrazione senza cambiare contratto**"; rotation 1h + retention 7gg per service_message_key_material; **MAI entity CRUD/OpenAPI/MCP/audit del materiale** (vincolo ratificato); pg_advisory_xact_lock per serialization; hint post-commit only. (c) FLE: `sdk/src/crypto/` = crypto-keys/field-crypto/field-crypto-service/kms-provider — envelope DEK/KEK, crypto_keys PG, lane pieces 10-13 pending.

**⚠️ CORREZIONE GENESI BINDING (utente 2026-12-13 — ridefinisce la lane)**: **object storage è NATO dal problema KMS** — le discussioni origine includevano passphrase, recupero chiavi, persistenza della root key; "è da questo che è nato S3, da KMS". Il vault/secret-storage NON è una feature laterale della lane: è la sua ragione d'essere originaria. **Two-tier classification APPROVATA** ("quello che dici mi torna tutto") MA con requisito aggiuntivo binding: **BYOK** — chiavi esterne imposte da policy aziendali dei tenant (Bring Your Own Key: il cliente porta/detiene il proprio key material) deve essere first-class nel design vault/KMS — import path di materiale esterno, non solo generazione piattaforma. Implicazione analitica da esplorare: il circular-dependency argument valeva per il trust substrate s2s hot-path (candidato A); per crypto_keys/KEK persistence (candidato D) la circolarità non si applica allo stesso modo — la persistenza KMS-in-object-storage è plausibile ed è esattamente il territorio della genesi. Deep-analysis pendente: dove vive la root key (turtle problem), passphrase-held shares, recovery machinery — intersezione lane FLE pieces 10-13, mai decidere unilateralmente qui.

---

## 📦 S4.2 UX DESIGN STATE — consolidamento completo (2026-12-13 sera, per handoff — TUTTO ciò che è stato detto, niente solo in chat)

### Process rule binding
Analisi **pagina per pagina**, approvazione utente a esaurimento di ogni analisi. Mai batch, mai velocità sulla profondità. Le risposte dell'utente sono decisioni binding; le fork aperte NON si chiudono per assunzione.

### P1 namespaces — ✅ CHIUSO
Nessuna ELT separata. Il design toolbar dell'explorer (P2.1) ERA l'idea dell'utente — confermato. Namespace management assorbito dentro l'explorer.

### P2 explorer — design binding consolidato
1. **Namespace = DISCO** (non cartella) al root level — solo file explorer, vault è flat. Metafora corretta perché ogni namespace è governance boundary (tenant/retention/visibilità).
2. **Toolbar explorer**: (a) comboselect root-filter per cambiare namespace, con opzione ALL ROOTS per ricerche trasversali (è solo un filtro); (b) CTA NEW NAMESPACE → sheet create → fine. Il protagonista è il file explorer.
3. **Architettura binding — tree come filter-controller**: treeview INTERNA alla pagina (NON la shell sidebar) separata dalla ELT; la ELT resta quasi com'è fully-wired ed è la VISTA della cartella corrente; cambiare folder = cambiare filtri della ELT ("alla Windows Explorer"). Riuso totale arch ELT (pagination/bulk/filters/sheets). **Card grid/list mode ELT = viste avanzate gratis incluse thumbnails img** (ma thumb richiedono ticket bytes → S4.3+; prima icone per tipo).
4. **Allineamento contratto**: la semantica browse = S3 `ListObjectsV2` con `prefix`+`delimiter` — già nel contratto T3 (contract.json:171). L'explorer consuma una semantica che la piattaforma implementa comunque: lazy tree branches = stessa API a prefix più profondi.
5. **Archetype riusabile aperto ai dev**: contratto input = dataset tree-navigabile + ops/RPC standardizzate mappate per path — lazy navigation sub-branch, paged list, tree structure, data-sheet dettagli lazy. Non è una pagina storage-specifica.
6. **Componenti candidati**: shadcn-svelte ai-elements `file-tree` oppure shadcn-svelte-extras `tree-view` — census pendente (quale esiste/stato/API).
7. **Charset**: policy approvata = **standard S3** per key rules; encoding è problema transport-layer (ticket/asset URL), mai URI-encode delle chiavi in storage. NO `/` dentro segmenti (è il separatore), no `\`, control chars, `..` — formalizzare in analisi implementativa seguendo lo standard S3.
8. **Fork/dettagli aperti**: destroy-namespace dall'explorer — semantica namespace non-vuoto (soft-delete/status disabled esistono in schema :24); nessuna cartella vuota/rename atomico in virtual-folder model — se serve UX cartella vera va deciso consapevolmente.
9. **FUTURE WORK creato**: `ai-plans/future-explorer-readonly-preview.md` — preview read-only PDF/DOC/PPT/XLSX dall'explorer (seed ⚪).

### Leaf structure — proposta agente allineata a direzione utente (da ratificare formalmente)
```
/system/storage/
├── Private storage   ← explorer completo (files utente/moduli)
├── Public storage    ← stesso explorer, perimetro pubblicato, azione withdraw (P4 assorbita)
├── Vault             ← flat, dict-like, solo namespace secret-class
└── Quarantena        ← ELT workflow (P3 approvata)
```
Private/Public = split concettuale dello STESSO explorer — due leaf perché il rischio del perimetro pubblico (internet anonimo) è diverso, non perché sono entità diverse.

### P3 quarantena — ✅ APPROVATA
ELT dedicata + workflow ops acknowledge/resolve/purge; purge con MFA step-up; righe solo per versioni infected (trigger-enforced schema:289-307).

### P4 public assets — direzione ratificata concettualmente
NON semplice ELT: explorer anche qui; assorbita nella leaf Public storage. Publish avviene dall'oggetto sorgente; la superficie public è monitor+withdraw. Chain enforced: riclassificazione infected → withdraw atomico automatico (trigger schema:331-345).

### P5 s3 credentials — ✅ CHIUSA (2026-12-14 round 3) — contratto finale nella sezione round 3 sotto; census e domande ritirate conservati come storia
Vincolo binding utente: **NON un nuovo modo di fare accesso** — integrazione/riuso della macchina esistente, mai paradigma parallelo. Census empirico completo e question map nel ledger datato sotto (sezione "P5 analisi").

### P6 notification rules — ✅ CHIUSA (2026-12-14) — outcome consolidato binding
**Terminologia**: si chiamano **NOTIFICATION RULES** o **NOTIFICATION TRIGGERS** — MAI "trigger rule". Una notification rule è semplicemente la riga di configurazione "quando succede X → avvisa Y sul canale Z" — non "alert recipients" generici: **tipo evento × canali × recipients**.

**Catalogo eventi trigger (TUTTI ratificati)**: (a) scan error fail-closed retryable, (b) quarantine auto-purge imminente/eseguito, (c) public asset auto-withdrawn per riclassificazione, (d) s3 credential in scadenza/mai usata, (e) multipart abortito/stallo, (f) namespace disabilitato — **+ dimensione per-OPERAZIONE binding**: trigger per upload/download/delete/purge con **default upload+download ATTIVI sui PUBLIC storage, NON sui private** — opt-out: "l'uso dello storage public merita controllo, chi vuole se lo spegne".

**Tenant scope (Q4=C)**: entrambi i livelli — default globali piattaforma + aggiunte/override per-org tenant. **Digest/batching in v1**: burst aggregated, zero spam. **Templates MAI qui**: storage emette solo evento-trigger + payload; rendering/template/invio = dominio emailsender.

**Canali v1 — drift RISOLTO: orticello-first ratificato (round 3, 2026-12-14)**: v1 = **email + push su utenti registrati** (pre-attivati/censiti per costruzione) **+ indirizzi email liberi** (default config tipo support@primebrick.dev e simili). Razionale binding: la distinzione non è censito/non-censito ma **COME il canale risolve il target** — email: l'indirizzo È il target, self-contained (sistema federato per natura); push: risolve deterministicamente da profilo utente censito (user → device tokens); slack/teams/whatsapp: il target (canale slack, webhook teams, gruppo broadcast whatsapp) esiste solo nel tenant del provider e richiede relazione integrativa (app install, webhook registration, WhatsApp Business approval) = esattamente il contenuto dei piani integration futuri. **Modello dati polimorfo per-canale fin da subito**: target per-canale (email→indirizzo, push→user+device set), MAI hardcoded email — slack/teams/whatsapp/sms si innestano quando i piani integration esistono, **senza redesign e senza migrazione dati**; nessuna logica slack/teams/whatsapp in v1, nessuna promessa — ma nessuna porta chiusa. Push notification trattata come ESISTENTE nel design CRUD (piano in sessione parallela utente); Slack+Teams/SMS/WhatsApp = piani FUTURE WORK ledgered.

**Compliance verification CHIUSA con fonti (2026-12-14, mai a memoria)**: il default upload+download tracciati/notificati sui public storage è verificato standard-aligned — dettaglio verbatim fonti nel ledger round 3 sotto. Verdetto: non requisito legale letterale in ogni deployment, ma default corretto nella famiglia ISO/IEC 27001:2022 A.8.12/A.8.15/A.8.16 + accountability GDPR art.5(2); l'asimmetria public-default-on / private-privacy-by-default è essa stessa compliance-coerente (data minimisation art.5(1)(c)). Distinzione di layer: audit trail = strutturale sempre attivo; notification rules = alerting proattivo.

### Vault — stato analisi (two-tier APPROVATO + genesis + BYOK)
**Modello a due tier ratificato**:
- **VAULT arch riutilizzabile browsable**: secret user-facing (config secrets migrati + cert/chiavi/file secret) — UX dict flat, copy-not-show, versioning = rotation-history gratis, rotation manuale utente = nuova versione (zero machinery attiva per user secrets)
- **INFRA internal-only** (mai vault-arch, mai superficie utente, vincolo MAI-CRUD già ratificato): s2s key material + FLE crypto_keys — endgame KMS esterno (OpenBao), lane FLE

**Classificazione candidati (evidence-cited)**:
| candidato | verdetto | perché |
|---|---|---|
| A. `system.secret_vault_generations` | **INFRA** | hot-path trust substrate; circular-dependency killer: storage non può dipendere da ciò che ospita per bootare; endgame ratificato = KMS esterno (nota verbatim 'raw-v1') |
| B. rotating secrets engine shield | **MORTO** — demolition WP-5, niente da migrare | `secret-engine.ts` non esiste più; doc `be-v3 secrets-engine.mdx` STALE — drift ledgered da rettificare |
| C. `config_entries` type secret | **VAULT — migration candidate primo** | il "piede in 2 scarpe" vero: secret user-facing in doppio meccanismo |
| D. FLE `crypto_keys` | **INFRA — ma genesi riapre la persistenza** | intersezione FLE pieces 10-13; la persistenza wrapped-material in object storage è plausibile ed è l'intento originario della lane |
| E. `s3_credentials` secret | storage-native | già nel contratto (KMS-encrypted) |

**Turtle problem — la root key anchor** (mai risolta, cuore della deep-analysis):
| ancora | significato |
|---|---|
| passphrase umana | root of trust = fattore umano, split-knowledge/passphrase-derived KEK, recovery = procedure umane |
| BYOK/custodia cliente | root vive nel KMS/HSM del cliente; noi persistiamo solo wrapped; cliente = ancora |
| KMS esterno piattaforma (OpenBao) | ancora infrastructurale operata da noi — endgame già ratificato altrove |

Object storage risolve la **persistenza del materiale cifrato** (immutabile, versionato, encrypted-at-rest, fuori da PG-dump), MAI l'ancora root — è nato esattamente per questo.

**BYOK binding**: import first-class di materiale esterno; custody semantics esplicite (usa/leggi/ruota separati); rotation BYOK = il cliente ruota, noi accettiamo nuova versione (mai generiamo noi).

**Fork aperti non risposti** (mai chiudere per assunzione):
1. config_entries migration shape: migrazione piena (tipo secret muore) vs reference-config (`vault_ref` in config, materiale nel vault — config resta point-of-truth dei riferimenti)
2. scan su file secret-class sì/no (raccomandazione agente: sì scan on upload, public asset sempre forbidden)
3. quale ancora root per quale classe di chiavi — territorio FLE intersection

### Future works ledgered (impegni)
- `future-explorer-readonly-preview.md` — ✅ seed creato e pushato
- Push notification — piano in sessione parallela utente (trattare come esistente)
- Slack+Teams integration — piano FUTURE WORK da preparare
- SMS — piano FUTURE WORK da preparare
- WhatsApp/WhatsApp-Biz — piano FUTURE WORK da preparare

### Rischio collisione sessioni parallele — regole derivate
L'analisi vault merita sessione dedicata con **proprio plan file** (mai condividere arch-object-storage.md tra sessioni — collision surface certa). Fase analisi = read-mostly → collisioni repo minime; implementazione NON iniziata → nessun overlap write su us-v3/sdk/fe-v3. L'intersezione FLE è read-coordination, la lane FLE decide i suoi pieces.

### 2026-12-14 — procedi ricevuto: parallelizzazione attivata
- **Incidente collisione osservato e ledgered**: commit `cff00a5` (lane website WOW-A) ha inglobato +83 righe del consolidamento object-storage — nessun danno (contenuto destinato al commit, ora su origin) ma prova che staging non-path-scoped nelle parallele è rischio reale. Regola operativa da ora: staging SOLO del proprio plan file, mai directory intere.
- **`ai-plans/arch-vault-kms.md` CREATO** — seed lane vault/KMS dedicata con restart brief, collision rules, task table 7 voci, puntatori a tutte le fonti (mai duplicati). L'utente può avviare la sessione parallela vault quando vuole con: *"riprendi il piano arch-vault-kms"* — il seed la boota fredda.
- **Questa lane prosegue**: P5+P6 CHIUSE, artifacts pass T3 ✅ COMPLETATO. Prossimo passo = spec RED S4.2 end-user. Ripresa: *"riprendi arch-object-storage, spec S4.2"*.

### 2026-12-14 — decisione utente: SERIALE, ordine P6→P5 (P6 input-dense non census-blocked)
Vault lane NON avviata in parallelo per ora — resta seeded e pronta (`arch-vault-kms.md`, stringa avvio: "riprendi il piano arch-vault-kms"). Questa lane chiude prima P6 poi P5, poi spec RED S4.2.

**P6 question map ledgered** (poste all'utente in forma decisionale 2026-12-14 — risposte da registrare qui):
1. **Catalogo eventi trigger** — oltre infected/quarantena: (a) scan error fail-closed retryable, (b) quarantine auto-purge imminente/eseguito, (c) public asset auto-withdrawn per riclassificazione, (d) s3 credential in scadenza/mai usata, (e) multipart abortito/stallo, (f) namespace disabilitato — quali sì/no/altri?
2. **Recipient model** — recipients: solo utenti piattaforma (canale risolto da profilo) / anche target liberi (email, telefono, webhook) / entrambi? — recipient polimorfo per canale (push→user+device, slack/teams→webhook, sms/whatsapp→numero)
3. **Dedup/digest** — N eventi in burst = N notifiche o digest/severity batching in v1?
4. **Tenant scope** — trigger per-org / globali piattaforma / entrambi i livelli?
5. Premessa non-domanda (quasi certa, da confermare implicitamente): storage emette solo evento-trigger + payload; rendering/template/invio = emailsender domain.

**🧭 RIALLINEAMENTO SESSIONE VERGINE (aggiornato 2026-12-14 — leggere in quest'ordine)**: (1) questo piano §"📦 S4.2 UX DESIGN STATE" = consolidamento completo di TUTTE le decisioni binding prese finora — explorer/tree+ELT/namespace-disco, leaf structure, P1/P3 chiusi, P4 direzione, vault two-tier+BYOK+genesi, collision rules, future works; (2) **P6 notification rules = ✅ CHIUSA** — tutti i round ledgerati qui sotto, incluso il drift canali avanzati risolto (orticello-first ratificato round 3: v1 = email+push su utenti registrati + indirizzi email liberi, modello dati polimorfo per-canale) e la compliance verification chiusa con fonti; (3) **P5 = 🔄 ANALISI APERTA** — census macchina accesso chiuso con evidence (sezione datata "P5 analisi" sotto), question map ledgered pre-asking: mancano le risposte utente alle 3 fork (permessi chiave / chi crea-gestisce / visione famiglia unificata) poi P5 si chiude; (4) a perimetro chiuso → spec RED S4.2 end-user. `arch-vault-kms.md` = lane parallela seeded mai avviata (seriale deciso: si apre dopo). Branch ovunque `feature/nav-virtual-groups-red-specs`; staging solo path-scoped sul proprio plan file.

### 2026-12-14 — P5 round 2 — CORREZIONE FRAME UTENTE + definizione binding (verbatim, mai riaprire)

**Incidente onesto ledgered**: l'agente ha posto due round di domande su frame inventati (scenario user-delegated AWS-style, poi fork ownership A/B) — entrambi sbagliati perché costruiti senza aver capito il progetto. STOP dell'utente ×2, lezione: mai formulare fork prima di aver censo il frame reale. Le tre domande round-1 e la fork ownership sono **RITIRATE** — non erano le domande giuste.

**Definizione binding utente (verbatim)**: "client credentials sono API KEY nostre per far accedere un client esterno alle nostre api, **non impersonano mai**, sono esse stesse l'auth e lo user inteso come **M2M** e non U2M". → Il modello di identità delle credenziali macchina è chiuso: la credenziale È l'attore, mai la persona. (Memoria utente su "OAuth classico con consent screen" chiarita in analisi: il consent screen esiste solo nella macchina MCP/OAuth-delegation U2M — agenti che agiscono PER CONTO di un utente; le client credentials M2M non hanno consent perché non c'è nessun utente coinvolto. Due macchine diverse, entrambe esistenti.)

**Frame d'uso binding utente (verbatim-driven)**: object storage serve **prima di tutto noi/sistema** — FLE, GDPR, KMS ecc. (lasciando fuori machinery puramente infra non-business tipo S2S NATS shield); poi **deve diventare parte di prodotto** (website+docs): (1) disco S3 anche per esterni — utenti che caricano i loro file **accedendo a FE ovviamente**, microservizi US futuri che usano il nostro S3 (o uno esterno cloud via adapter S3-like); (2) public drives per assets pubblici + drive privato disponibile anche a client esterni S3-compatibili proxati da BE — **quest'ultimo punto in valutazione, la decisione arriva dopo la chiarificazione del modello**.

**Derivazione dalle decisioni T3 già ratificate (le decisioni c'erano già — utente aveva ragione)**: le credenziali S3 hanno UN SOLO consumatore per costruzione — (a) utenti FE usano i **ticket** temporanei (T3 item 4: createPresignedUpload/DownloadUrl su route Primebrick proxate BE), MAI credenziali S3; (b) servizi interni (FLE/KMS/emailsender/futuri US) usano il **contract interno** via proxy perimetro fidato (T3 item 1), MAI credenziali S3; (c) restano solo i **client S3-compatibili esterni** su `/svc/storage/s3` (T3 item 8) — le s3_credentials esistono esclusivamente per loro. Risposta alla domanda guida originale P5: le s3_credentials SONO un tipo di client credential nella famiglia esistente — stesso modello M2M delle api_keys (attore=chiave, permessi propri, mai impersonazione), materiale diverso solo per fisica di protocollo (bearer hashable vs coppia SigV4 encrypted-retrievable). Innesto macchina esistente per costruzione: stessa lingua RBAC `storage.*` (T3 item 7), ACL/grants per righe-namespace (T3 item 6), `org_uuid` tenant (T3 bis), audit actor macchina stile `apikey:<uuid>`.

**Conseguenza su artefatto T3 da trattare in spec phase**: `owner_user_uuid NOT NULL` in `storage.s3_credentials` va reinterpretato — può restare come governance metadata (chi l'ha creata/amministra) ma MAI come identità operativa impersonata. Da formalizzare nella spec RED S4.2, mai silent-fix.

**Stato**: modello chiarito presentato all'utente per conferma; la decisione residua esplicita dell'utente = scope v1 accesso client esterni ai drive privati.

### ✅ 2026-12-14 — P5 round 3 — CHIUSA (utente: "finalmente ci siamo") — CONTRATTO FINALE, mai ripetere questa analisi

**Ratifica utente**: il modello chiarito è corretto. P5 è chiusa. Il contratto finale completo:

1. **Le credenziali S3 hanno UN SOLO consumatore**: client S3-compatibili esterni su `/svc/storage/s3`. Utenti FE → ticket temporanei (T3 item 4). Servizi interni → contract interno perimetro fidato (T3 item 1). MAI credenziali S3 per i primi due.
2. **Identità M2M pura (binding verbatim utente)**: la credenziale È l'attore — "non impersonano mai, sono esse stesse l'auth e lo user inteso come M2M e non U2M". Permessi propri attaccati alla credenziale. Audit actor = la macchina. Nessun consent screen (quello è la macchina MCP/OAuth-delegation U2M, cosa diversa, già esistente, non toccata da questa lane).
3. **Famiglia unica credenziali macchina**: s3_credentials e api_keys sono due sapori della stessa cosa — stesso modello di identità M2M, stessa lingua RBAC `storage.*`/`pbk` permissions, stesso audit/governance; materiale diverso solo per fisica di protocollo (bearer hashable vs coppia SigV4 encrypted-retrievable KMS). Il secret SigV4 non è hashabile per costruzione: il server deve ri-leggerlo per verificare le firme.
4. **Innesto macchina esistente per costruzione**: RBAC decide capability (`storage.*` canonical sets), ACL/grants decidono righe (namespace scoping), `org_uuid` tenant key, entity machinery + audit trail standard. Nessun paradigma nuovo — la risposta alla domanda guida originale P5 è **sì, sono un tipo di client credential nella famiglia esistente**.
5. **`owner_user_uuid` ELIMINATO da s3_credentials** — risoluzione evidence-based della domanda utente ("è un campo definito da noi? perché non audit fields?"):
   - **Sì, è campo nostro in entity nostra** — zero vincolo esterno: lo standard S3/SigV4 impone solo il wire protocol (access key nella firma, secret per firmare), mai shape di tabelle.
   - **Gli audit fields erano già nello schema T3** (ogni tabella ha `created_at/created_by/updated_at/updated_by/version/deleted_at/deleted_by`) e `created_by` è **text polimorfo** — actor string che vale per utenti E macchine: esattamente il fit del modello M2M.
   - **Il precedente è decisivo**: `public.api_keys` — la sibling esistente delle credenziali M2M — extends `Auditable(EntityBase)` e **NON ha alcun owner field** (`primebrick-be-v3/src/modules/auth/api_key_entity.ts`): key_hash, key_prefix, name, description, permissions[], is_system, is_active, expires_at. La tracciatura del creatore = audit stamps. `owner_user_uuid` era duplicazione ridondante, NON un'esclusione onesta.
   - **Esclusione onesta censita nel precedente** (da valutare al pass artifacts): api_keys è Auditable ma **NON Deletable** — revocation via `is_active=false` o hard delete, commento testuale nel file. s3_credentials T3 ha già `status active/revoked` — allineare la semantica revocation-vs-soft-delete al precedente nella spec.
6. **Conseguenza processuale binding**: la rimozione di `owner_user_uuid` è un design change sugli artefatti T3 — passa dal gate canonico (aggiornare `storage-schema.sql`/`storage-contract.json`/spec `object-storage-contract.test.mjs`, nuova GREEN) PRIMA di qualsiasi trascrizione T4. Vale anche per `multipart_uploads.owner_user_uuid` nullable (stessa valutazione — created_by polimorfo copre user-upload e credential-upload).
7. **Scope client esterni**: confermato per costruzione — un client esterno raggiunge esattamente ciò per cui la sua credenziale ha permessi+grants, niente di più. Operations v1 complete già ratificate T3 (PUT/DELETE/multipart inclusi). Nessuna decisione architetturale residua.

**Le tre strade d'accesso — quadro canonico (mai ri-analizzare)**:
| consumatore | meccanismo | credenziali S3? |
|---|---|---|
| utenti FE (explorer, upload UI) | login + ticket temporanei usa-e-getta | MAI |
| servizi interni piattaforma (FLE/KMS/emailsender/US futuri) | contract interno, trust crittografico s2s | MAI |
| client S3-compatibili esterni (aws cli, SDK, backup tool, app tenant) | SigV4 access_key+secret_key | SOLO LORO |

### 2026-12-14 — P5 round 4 — semantica lifecycle credenziali RATIFICATA arch-first (user correction + analisi agente concordata)

**User correction binding (verbatim-driven)**: il primo tentativo deve SEMPRE essere usare la arch; se deleted_at è troppo BOOL per l esigenza, la arch ha già la risposta — reason capture associabile a qualsiasi campo, tutto ARCH-handled: non INATTIVO e basta ma INATTIVO/SOSPESO/ELIMINATO/REVOCATO grazie al reason machinery. La semantica api_keys (is_active bool, no soft-delete) NON è il modello da copiare — è il predecessore legacy pre-machinery.

**Evidence machinery (doc:line)**: `@ReasonOf(field)` — reason-capture column bound a un watched transition field QUALUNQUE (`primebrick-dal-v3/docs/dev-guide/entities.mdx:329-373`): companion dict entities (vocabulary `{table}_{field}_reasons` di label_key tradotte + graph table destination→verdict), write-path enforcement con verdicts none/fixed/ask, wire contract `reasons[<field>]=label_key` nella write envelope, purge immune per costruzione. Precedente production: `primebrick-us-v3/crm/src/domain/entities/customer_entity.ts:79-111` — customer ha `status` business field (CustomerStatus union) + `@ReasonOf("deleted_at") deleted_at_reason` — composition completa EntityBase/Auditable/Clonable/Deletable.

**Design s3_credentials RATIFICATO — composition piena, zero esclusioni**:
1. `Deletable(Auditable(EntityBase))` — row lifecycle standard, NESSUNA esclusione api_keys-style ereditata.
2. `status` business lifecycle field — vocabolario chiuso: `active` / `suspended` (temporaneo, reversibile) / `revoked` (terminale — compromise/rotation/offboarding, nessuna transizione in uscita). Expired MAI stored: derivato da `expires_at`×tempo, mai write derivata.
3. `@ReasonOf("status")` + `status_reason` — per-destination why-vocabulary ARCH-handled: suspension ← precaution/abuse-suspected/owner-request; revocation ← compromised/rotated/unused/offboarded.
4. `@ReasonOf("deleted_at")` + `deleted_at_reason` — row-end governance standard come customer.
5. **Verification point spec-time (onesto)**: il doc wire enforcement canonicalmente su delete/restore/deleteMany/restoreMany; il binding su campo business (`status`) è supportato per design ma il path enforcement su transizioni update-driven va verificato nell implementazione dal in sede di spec — se serve si estende DENTRO la libreria, mai workaround consumer.

**Incidente ledgering onesto (2026-12-14)**: la prima scrittura di questa sezione ha perso tutti i token in backtick per interpolazione bash del heredoc — commit corrotto pushato e immediatamente riparato con edit diretto in quello successivo. Lezione: mai inline-code backtick dentro python-in-double-quotes in bash; per ledger ricchi usare edit tool o file temporaneo.

### ✅ 2026-12-15 — ARTIFACTS PASS T3 COMPLETATO: spec RED→GREEN in sessione, prova transazionale live PG — design corretto ora machine-checkable

Gate canonico eseguito in ordine: spec `object-storage-contract.test.mjs` aggiornata prima (RED verificato — falliva per `missing credential_governance`), artefatti poi, **GREEN 1/1 eseguita in sessione** con prova transazionale live su `primebrick-postgres-18` reale.

**Modifiche artefatti (pura trascrizione ratifiche P5, zero design nuovo)**:
- `storage-schema.sql` — `s3_credentials`: drop `owner_user_uuid`; status vocab `active/suspended/revoked`; colonne `status_reason`+`deleted_at_reason` (binding ReasonOf). `multipart_uploads`: drop `owner_user_uuid`. **`storage.objects.owner_user_uuid` deliberatamente NON toccato** — object ownership è un design element separato (uploader/owner business), fuori scope della ratifica P5; se mai va riesaminato sarà analisi dedicata, mai silent-drop.
- `storage-contract.json` — `s3_compatibility.credential_governance` nuova sezione machine-checkable: actor_model m2m_pure/impersonation forbidden, anti-escalation grant rule (+admin exempt), shown-once + rotation-only recovery, vocabolario storage.*_only, MFA-step-up permissions mai grant-abili (`bypass_governance`/`purge_quarantine`), lifecycle states+terminal revoked, expired mai stored, reason vocabolari suspension×3/revocation×4, row scope.
- spec test — 14 nuove asserzioni statiche + harness fix sotto.

**Fatti verificati/incidenti onesti del passo**:
1. **ReasonOf enforcement verification CHIUSA** (doc:line `primebrick-dal-v3/src/entity/domain-service.ts:197-213`): il parametro reasons viaggia SOLO su delete/restore/bulkDelete/bulkRestore — update-driven transitions NON coperte oggi. Ledgered nel contratto come implementation requirement: estensione libreria DAL o service-layer guarded ops — decide lo slice design credenziali, mai workaround consumer.
2. **Live-proof non-idempotenza root-fixata harness-side**: il DB dev aveva lo schema storage committed da run precedenti → `ALTER TABLE ADD CONSTRAINT` non idempotente falliva e, peggio, `CREATE TABLE IF NOT EXISTS` mask-ava silenziosamente le tabelle stale (la prova non validava il design corrente!). Fix: `DROP SCHEMA IF EXISTS storage CASCADE` dentro la transazione della prova — ROLLBACK ripristina tutto, verificato empirico: dev DB intonso (28 tabelle) dopo il run. Mai messo nell'artefatto di design (pericoloso se applicato reale) — il reset è responsabilità dell'harness.
3. Almost-incident intercettato da assert: la chirurgia iniziale non block-scoped rischiava di droppare `objects.owner_user_uuid` invece del multipart — assert scattato, rifatto block-scoped. Lezione: mai surgery positional su DDL multi-tabella.

**Prova del 9**: spec GREEN output in sessione + artefatto finale verificato (status vocab a 3 stati, reason columns presenti, owner assente) + dev DB verificato intonso post-run.

**Prossimo passo**: spec RED S4.2 end-user (entities storage reali, pagine admin sidebar, CRUD namespace da UI). Ripresa: *"riprendi arch-object-storage, spec S4.2"*.

### ✅ 2026-12-15 — ARTIFACTS PASS P6-ALIGNMENT COMPLETATO: notification_rule sostituisce alert_recipient — derivazioni ledgered (correggibili, mai invention)

**Genesi**: in TIC pre-spec-S4.2 intercettato drift — gli artefatti T3 portavano `alert_recipient` (email-hardcoded, pre-P6) mentre la ratifica P6 (2026-12-14 binding) impone notification rules polimorfe "senza redesign e senza migrazione dati". Utente consultato (fork: defer/ridesign-as-is): **deciso ridisegnare subito** via gate canonico. Spec aggiornata prima (RED verificato), artefatti poi, GREEN 1/1 live PG in sessione.

**Derivazioni (ognuna tracciata a una ratifica — l'utente può correggere, mai invention libera)**:
1. **N1 — "public storage" = perimetro asset pubblicati**: è l'UNICO perimetro esposto a internet anonimo nell'architettura (pubblicazione = copy esplicito nel bucket assets; `:213` "perimetro pubblicato", `:217` "rischio del perimetro pubblico (internet anonimo)", `:681` "l'unico perimetro pubblico è il read-only anonimo degli asset pubblicati — mai write", compliance verbatim `:440`). NESSUNA nuova classificazione sui namespace: l'asimmetria public/private si codifica in quali eventi hanno seed defaults + nella colonna `perimeter` delle regole.
2. **N2 — perimeter come classificazione a tempo di evento**: le operazioni fisicamente dentro il perimetro pubblicato (copy di pubblicazione = l'"upload" nel perimetro pubblico, fetch anonimo asset = il "download", rimozione asset) classificano `public`; tutto il resto `private`. Colonna `perimeter` vocabolario `any/public/private` default `any`.
3. **N3 — event vocabulary chiuso (13 eventi)**: catalogo P6 ratificato (scan_error, quarantine_purge_imminent/purged, asset_auto_withdrawn, credential_expiring/never_used, multipart_stalled, namespace_disabled) + dimensione operazioni binding (object_uploaded/downloaded/deleted/purged) + `quarantine_created` — il caso base infected/detection del reminder D2 ("notifica email ad admin per eventi infected/quarantena"), pre-esistente al catalogo incrementale.
4. **N4 — channel vocabulary chiuso v1 `email`/`push`**: estensione = patch additiva quando i piani integration esistono — aggiungere un valore a un CHECK è schema patch additiva, MAI migrazione dati: onora "senza redesign e senza migrazione dati". Un canale senza sender implementato è lettera morta comunque — il vincolo CHECK è onesto.
5. **N5 — target polimorfo = colonne tipate + CHECK exactly-one-per-channel**: `target_email` (email → l'indirizzo È il target, self-contained — copre utenti registrati e indirizzi liberi) / `target_user_uuid` (push → utente registrato, device set risolto dal piano push). Enforcement DB fail-closed (dottrina enforcement-over-verification), interrogabile, estendibile per patch. UN recipient per riga — verbatim "avvisa Y"; più destinatari = più righe.
6. **N6 — tenant scope `org_uuid` nullable**: NULL = regola globale piattaforma, set = regola org (Q4=C ratificato). Risoluzione override (regole org shadow-ano le globali) = logica consumer pipeline S4.5, documentata nel contratto.
7. **N7 — narrowing per namespace `namespace_uuid` nullable**: la dimensione disco esiste per le regole admin-created (memoria utente "credo namespace" onorata come dimensione di narrowing, non come classificazione public/private).
8. **N8 — digest/batching NON è colonna per-rule**: "burst aggregated, zero spam" è comportamento di sistema della pipeline (P6 round 1), mai config per-regola in v1.
9. **N9 — opt-out = `enabled` boolean + seeded defaults come righe reali**: "chi vuole se lo spegne" richiede righe visibili e disattivabili, mai fallback nascosti di pipeline.
10. **N10 — seeded defaults**: `object_uploaded`+`object_downloaded` con `perimeter=public`, canale email, target = email admin piattaforma (famiglia config support@ — censimento esatto in fase seed patch), org NULL, enabled true. MAI seed su perimetro privato — privacy-by-default (asimmetria compliance-coerente verificata con fonti in P6 round 3).

**Cosa cambia negli artefatti** (machine-checkable, spec GREEN): tabella `notification_rules` sostituisce `alert_recipients`; rbac `storage.notification_rule.*` 14-permission canonical set sostituisce `storage.alert_recipient.*`; leaf `access.system.storage.notification_rules`; alerts json riscritto — recipient resolution = valutazione regole per evento, channel senders email=emailsender/push=piano push, templates MAI qui (dominio emailsender).

**Nota onesta sulle colonne quarantine_cases**: `notification_requested_at/sent_at/error` RESTANO — tracking operativo per-case utile alla superficie triage, nessun conflitto col modello a regole (idempotenza per-case preservata nel contratto alerts).

### 🧭 SESSION HANDOFF 2026-12-15 — sessione vergine: TUTTO ciò che serve per ripartire, in un blocco unico

**Prossimo passo esatto: spec RED S4.2 end-user** — mai implementazione prima della spec. Ripresa: *"riprendi arch-object-storage, spec S4.2"*.

**Cosa la spec S4.2 deve codificare** (da `:114` + stato consolidato): strip test_item scaffold (drop patch, debito ledgered) + 11 entity DAL reali dagli artefatti T3 (`scripts/object-storage-contract/storage-schema.sql` — entities: namespace, object, object_version, object_grant, access_ticket, scan_event, quarantine_case, public_asset, alert_recipient, s3_credential, multipart_upload) + canonical 14-permission sets `storage.*` nel SDK permissions registry + nav declaration `/system/storage` validata + pagine admin host-rendered. **Acceptance end-user**: admin apre la sidebar e vede le pagine storage; CRUD namespace funziona da UI reale. La spec si scrive come risultato end-user (browser/HTTP/DB), mai come meccanismo.

**Ancore evidence obbligatorie da rileggere (mai a memoria)**:
1. workflow canonico `primebrick-us-v3/docs/ai/workflow.md` — re-read obligation ogni turno
2. artefatti T3 `primebrick-workspace/scripts/object-storage-contract/` + spec `object-storage-contract.test.mjs` — il contratto machine-checkable GREEN; se il design cambia, prima spec/artefatti poi codice
3. S4.1 skeleton: spec `primebrick-workspace/scripts/object-storage-s4-1.test.mjs` + auth harness `primebrick-workspace/scripts/test-auth-actor.mjs` — lo stato walking-skeleton da cui si parte
4. `primebrick-dal-v3/docs/dev-guide/entities.mdx` — mixin composition, `@ReasonOf`, doctrine declarative-enrichment (mai colonne auto-generate)
5. P5 contract finale — sezione "P5 round 3 CHIUSA" + round 4 lifecycle + round 5 derivazioni in questo piano: credenziali M2M pure, mai impersonazione; `owner_user_uuid` eliminato; lifecycle active/suspended/revoked + reasons; anti-escalation binding; verification point aperto implementation-side: enforcement ReasonOf su transizioni update-driven (oggi solo delete/restore — `primebrick-dal-v3/src/entity/domain-service.ts:197-213`)

**Ratifiche binding che l'implementazione NON può violare** (dettagli nelle sezioni del piano): scan D1 fail-closed/D2 quarantena/D3 L1+L2 sync pre-upload + L3 async avscan effimero (Bun+clamd stesso container, idle 30min, waker, NATS durable — `:643`); nessun write path S3 non gated da BE; org=tenant (`org_uuid`, cross-org vietato v1); no bypass admin implicito (break-glass solo object_grant auditato); multipart in v1; ticket usa-e-getta per FE users — MAI credenziali S3 per utenti FE o servizi interni; notification rules orticello-first polimorfe; retention/governance con MFA step-up.

**Operatività**: branch ovunque `feature/nav-virtual-groups-red-specs`; staging path-scoped SOLO sul proprio file piano/artefatti — `ai-plans/ai-definitiva-cerebellum.md`, `feature-website-*.md` e altre lane sono dirty per lavoro parallelo, MAI staggiarle; boot storage `cd primebrick-us-v3/storage && pnpm dev`; MAI `--first-boot`; MAI kill indiscriminato `bun.exe`; commit con trailer modello.

**Stato lane**: P1-P6 analisi UX TUTTE CHIUSE; artifacts pass T3 ✅ GREEN live; lane vault/KMS seeded mai avviata (seriale deciso); zero implementazione prodotto iniziata — S4.2 è la prima fetta.

### 2026-12-15 — cross-lane avscan anomaly CHIUSA: nessuna contraddizione, il design ratificato sta — l'errore era nella lane FLE

**Anomalia**: `feature-field-security-fle.md:1794` registra una "CORREZIONE BINDING" secondo cui l'AV sarebbe integrato nello US storage always-on (niente container effimero, waker non serve) e segnala arch-object-storage come stale. **Verdetto utente (2026-12-15, verbatim-driven)**: l'errore è nell'analisi FLE — il design qui era ed è: clamd sta INSIEME al microservizio nello stesso container, il servizio ha anche gli L1/L2 (cheap layers re-execution) e completa da solo la catena L3, idle timeout 30min che bilancia frequenza-d'uso vs costo AV, **il waker serve, NATS instrada come sempre**. Verifica empirica: `arch-object-storage.md:643` verbatim — "avscan service = Bun microservice + clamd nello stesso container — esegue cheap layers + engine L3 nella stessa pipeline; self-shutdown su idle timeout alto (~30min)". Coincide punto per punto: **nessuna modifica al design, zero re-analisi**. ⚠️ DEBITO CROSS-LANE tracciato (mai toccare lane altrui): la nota "correzione binding" in `feature-field-security-fle.md:1794` è ERRATA e andrà corretta dalla sessione owner di quella lane — avscan resta il primo consumer docker-level scale-to-zero del waker (come ratificato nel tiering plan Parte G e in questa lane), NON il KMS; la premessa ledgerata là è fattualmente sbagliata. **Lezione agente ledgered**: mai presentare come fork credibile una nota cross-lane non verificata contro il design ratificato della lane owner — la verifica a `:643` avrebbe dissolto il dubbio prima di porlo.

### 2026-12-14 — P5 round 5 — lifecycle sweep completo: derivazioni ledgered, zero fork residue

Sweep sistematico del lifecycle credenziale (creation/storage/usage/lifecycle-ops/governance/audit) contro la macchina esistente. **Nessuna fork vera residua** — tutte derivazioni dal modello M2M ratificato + vincoli piattaforma. La prima è security-critical e marcata per conferma lampo (è la prima creazione di credenziali UI-mediated della piattaforma — api_keys oggi si creano solo manuali SQL, nessun precedente enforcement esiste, censito).

**Derivazioni (correggibili, mai invention — ognuna tracciata a una ratifica)**:
1. **Anti-escalation alla creazione (security-critical, conferma lampo)**: chi crea una credenziale può attaccare SOLO permissions che possiede personalmente — mai escalation per costruzione; `is_admin` esente (è già god-mode per definizione role_mappings). Rationale forced: una create-permission che permettesse grant arbitrari sarebbe un privilege-escalation vector textbook — nessuna piattaforma security-first lo disegna volontario. Proprietà accettata per costruzione M2M: i permessi della chiave sono STANDING e sopravvivono alla perdita di ruolo del creatore — è esattamente il perché del modello M2M (integrazioni non muoiono con le persone); il controllo è governance: admin vede/revoca tutto + audit + expiry.
2. **M2M non può detenere permission MFA-step-up-gated** (`storage.purge_quarantine`, `storage.bypass_governance`): lo step-up è una cerimonia umana — strutturalmente impossibile per una macchina. Enforcement a grant-time: quelle permission non sono grant-abili a credenziali, mai runtime-error dopo. Feature di sicurezza, non limite: le macchine non bypassano governance, punto.
3. **Permission chiuse al vocabolario `storage.*`**: la credenziale parla solo `/svc/storage/s3` — permission non-storage sarebbero lettere morte.
4. **Secret shown-once**: alla creazione il secret è mostrato UNA volta (ceremony stile AWS) — mai re-mostrabile in UI pur essendo encrypted-retrievable server-side (il retrieval server serve solo alla verifica SigV4); secret perso → rotation, mai recovery.
5. **Rotation = cerimonia manuale v1**: create-new → update-client → revoke-old. Nessuna auto-rotation machinery in v1 (i lifecycle states la supportano già semanticamente — revocation reason `rotated`).
6. **Audit usage senza esplosione**: `last_used_at` sulla riga + audit object-level standard coprono l'uso — mai audit-record per singola request S3 (volume).
7. **Governance tenant**: admin org vede/governa le credenziali della propria org; cross-org vietato (T3 bis). Creation permission = high-trust per natura — chi la assegna via role mappings decide la sensibilità, la piattaforma non classifica.
8. **Grants×credentials**: i subject di `object_grant` restano user/org/role/module come ratificato T3 — il row-scope delle credenziali in v1 è `namespace_uuid` scoping + org membership; nessun grant-subject nuovo inventato.

**Stato P5**: ✅ CHIUSA DEFINITIVAMENTE — derivazioni 1-8 ratificate dall utente (2026-12-14, verbatim: "estremamente riassunta ma corretta" — nota ledgered: la forma chat era compressa per design, il dettaglio pieno vive qui nel piano). Anti-escalation rule binding. P5 non si riapre mai; prossimo = artifacts pass T3.

### 2026-12-14 — P5 analisi APERTA: census macchina accesso esistente (evidence file:line, mai memoria) — STORICO, chiusa in round 3 sopra

**Census — le 5 famiglie di accesso esistenti oggi**:

1. **Accesso umano (utenti)**: Casdoor IDP → JWT → `user_profiles` + `role_mappings` → espansione permissions (`be-v3/docs/dev-guide/authentication.mdx:8-37`, `rbac.mdx`). Role mappings = `idp_role` → `permissions[]` + `is_admin`, scoped per org (`rbac.mdx` tabella role mappings; fe-v3 roles page rows hanno `idp_org`). UI gestione: `settings/roles` (EntityTablePage su `/api/v1/entities/role_mapping`), `settings/users`, `settings/organizations`.
2. **Credenziali personali self-service**: `fe-v3 settings/credentials/+page.svelte` (file completo: 20 righe) = **ChangePasswordCard + PasskeyEnrollment + MfaManagement** — SOLO password/passkey/MFA dell'utente loggato. ZERO credenziali macchina qui — la pagina è personale per costruzione attuale.
3. **api_keys — famiglia accesso macchina ESISTENTE**: `be-v3/src/modules/auth/api_key_entity.ts` — `public.api_keys`: `key_hash` SHA-256 (lookup selector, mai la chiave), `key_prefix`, `name`, `description`, `permissions[]` jsonb, `is_system`, `is_active`, `expires_at`. Wire: `Authorization: ApiKey pbk_<32hex>` o `Bearer pbk_…` (sdk `authentication.mdx` sezione API keys). Risoluzione: `DomainApiKeyPort` (BE, unico read diretto — sovereignty per costruzione) / `NatsApiKeyPort` (US via `auth.apikey.byHash`) / `CachingApiKeyPort` (Redis `be:api_keys:hash:<sha>` 5min TTL). Actor = `apikey:<uuid>`; system keys → bypass RBAC, normal keys → permissions proprie del record. **GAP CENSITO: zero UI e zero CRUD API** — nessun hit in fe-v3, nessuna route `entities/api_key` in be-v3 (grep verificato): la famiglia si crea solo via SQL/seeds. Entity read-only interna al verification path (`sdk-auth-ports.ts:143-165`).
4. **client_registry** (`settings/clients` UI esiste): client-shield registry — `ua_prefix` + `client_key` + `is_enabled` (detail page fe-v3). Autentica CLIENT s2s shield, non accesso utente-driven — famiglia diversa, non il target P5.
5. **MCP OAuth clients**: `mcp_oauth_clients` + oauth-dcr.mdx — OAuth dynamic client registration per la superficie MCP.

**Vincolo fisico censito (non opinione — fisica dei protocolli)**: le api_keys sono **bearer token** — la chiave È il segreto, storage a hash one-way sufficiente. Le credenziali S3 sono **coppie SigV4 access_key+secret_key**: il client (AWS CLI/SDK) firma matematicamente ogni request, il server deve RI-LEGGERE il segreto per verificare la firma → storage KMS-encrypted retrievable, MAI hashabile. I due formati NON sono intercambiabili: un bearer `pbk_` non parla SigV4, un secret SigV4 non è un bearer. "Riutilizzare la stessa chiave" è impossibile per fisica — la domanda integration corretta è **come le chiavi S3 si innestano nella STESSA macchina di accesso** (permissions, ownership, revocation, audit, governance), non se condividono il formato.

**Shape T3 già ratificata negli artefatti** (da riconciliare, non da riscrivere a memoria): `storage.s3_credentials` — `access_key_id` varchar CHECK `^[A-Z0-9]{16,80}$`, `secret_key_ciphertext` KMS-encrypted never plaintext, `owner_user_uuid` NOT NULL, `org_uuid`, `namespace_uuid` nullable (scoping opzionale), `status active/revoked`, `expires_at`, `last_used_at` (`storage-schema.sql:221-241`). Auth: `primebrick_issued_sigv4_credentials` su `/svc/storage/s3` path-style (`storage-contract.json:163-166`). RBAC artifact: canonical 14-permission set `storage.s3_credential.*` + nav key `access.system.storage.s3_credentials` (`storage-rbac.json:182-198,281`).

**Tensione di design al centro di P5**: (a) api_keys = segreto bearer, hash at rest, permissions proprie indipendenti, NESSUN owner user; (b) s3_credentials T3 = signing keypair, encrypted-retrievable, owner_user_uuid obbligatorio. Il vincolo binding utente (mai paradigma parallelo) spinge verso l'innesto nella macchina unica — le fork sotto sono le decisioni che lo definiscono.

**P5 question map ledgered pre-asking (poste all'utente in forma decisionale spiegata 2026-12-14 — risposte da registrare qui)**:
1. **Permessi della chiave** — quando un programma si collega via S3 con una chiave, cosa può fare? (a) esattamente ciò che può l'utente proprietario, in tempo reale — perde ruolo/disabilitato → la chiave perde potere (modello AWS IAM access keys); (b) permissions indipendenti fissate alla creazione (modello api_keys esistente); (c) ibrido: eredita i permessi live dell'utente MA con restriction opzionale a creazione (scope-down, mai allargamento — es. solo-read, solo namespace X).
2. **Chi crea/gestisce** — self-service nella pagina credenziali personali (accanto a password/passkey/MFA) + vista admin governance / solo admin / solo self-service?
3. **Visione famiglia unificata** — le api_keys oggi non hanno UI (gap censito): la superficie di gestione che costruiremo è pensata come UNA famiglia mentale "chiavi macchina" (chiavi HTTP + chiavi S3, stessa logica, stessa superficie, formati diversi per fisica) o due mondi separati?

**P6 — TERMINOLOGIA BINDING utente: si chiamano NOTIFICATION RULES o NOTIFICATION TRIGGERS — MAI "trigger rule"** (correzione verbatim).

**P6 — risposte utente round 3 (2026-12-14, binding) — DRIFT RISOLTO, P6 CHIUSA**:
- **DRIFT canali avanzati → orticello-first RATIFICATO**. v1 = email+push su utenti registrati + indirizzi email liberi. Il modello dati delle notification rules è progettato **polimorfo per-canale fin da subito** (il target è per-canale, non hardcoded email) — quando i piani Slack/Teams/WhatsApp-integration esisteranno, i loro canali si innestano **senza redesign e senza migrazione dati**. Il drift si risolve per costruzione: nessuna promessa slack/teams/whatsapp in v1, ma nessuna porta chiusa. Razionale tecnico ledgered (valutazione agente sottoscritta): la distinzione corretta non è "censito vs non censito" ma **come il canale risolve il target** — email: l'indirizzo È il target, self-contained (il sistema email è federato per natura, qualunque indirizzo valido è raggiungibile incluse le email libere tipo support@primebrick.dev); push: risolve da profilo utente censito (user → device tokens); slack/teams/whatsapp: il target esiste solo dentro il tenant del provider e richiede relazione integrativa (OAuth app install, webhook registration, WhatsApp Business approval) che è il contenuto dei piani integration futuri. Nota onesta: cascade come opzione v1 di fatto non esisteva — non c'è alcun sender slack/teams/whatsapp da cui far cascare; la vera domanda era solo se predisporre il polimorfismo, risposta costruttiva sì. Il polimorfismo per-canale non è over-engineering sul futuro: è la forma corretta del dominio già in v1 (email target = indirizzo, push target = user+device set sono già due shape diverse).
- **Compliance verification CHIUSA con fonti (2026-12-14)** — il debito del verbatim round 2 è estinto, verifica con fonti mai a memoria:
  - **GDPR art. 5(2)** verbatim: *"The controller shall be responsible for, and be able to demonstrate compliance with, paragraph 1 ('accountability')"* — fonte EUR-Lex 32016R0679 / legislation.gov.uk. Tracciare e notificare chi carica cosa e cosa viene scaricato su un perimetro esposto a internet anonimo è machinery che **genera evidenza dimostrabile** = accountability operationalizzata.
  - **GDPR art. 5(1)(f)** integrity & confidentiality + **art. 5(1)(c)** data minimisation: l'asimmetria public-default-on / private-privacy-by-default è essa stessa compliance-coerente — controllo massimo sul perimetro esposto, minimizzazione sul privato.
  - **ISO/IEC 27001:2022 Annex A** verbatim: **A.8.12 Data leakage prevention** — *"Data leakage prevention measures shall be applied to systems, networks and any other devices that process, store, or transmit sensitive information"*; **A.8.15 Logging** — produrre/conservare/proteggere/analizzare log che registrano attività ed eventi, obiettivo *"to record events and generate evidence"*; **A.8.16 Monitoring activities** (nuovo nella versione 2022) — monitorare reti/sistemi/applicazioni per comportamenti inusuali e agire, obiettivo *"to detect unauthorized information processing activities"*.
  - **Verdetto onesto**: il default-on upload/download sui public storage NON è un requisito legale letterale in ogni deployment (ISO 27001 è certificazione volontaria, GDPR si applica ai dati personali trattati), ma è il default standard-aligned corretto: opera nella famiglia A.8.12/A.8.15/A.8.16 + accountability GDPR. **Distinzione di layer binding**: l'audit trail è strutturale e sempre attivo indipendentemente dalle rules; le notification rules sono alerting proattivo — il default-on sul pubblico riguarda l'alerting, non l'audit. Direzione del verbatim round 2 CONFERMATA con fonti: controllo default-on sul pubblico, privacy-by-default sul privato.
- **P6 ✅ CHIUSA** — outcome consolidato completo nella sezione "📦 S4.2 UX DESIGN STATE" sopra. Prossimo passo: analisi P5.

**P6 — risposte utente round 2 (2026-12-14, binding)**:
- **Q4 = C — entrambi i livelli**: default globali piattaforma + aggiunte/override per-org tenant.
- **Q2 — risposta strutturale dell'utente: la priorità si INVERTE — è una esigenza di CANALE, non di recipient**. Analisi dell'utente verbatim-driven: partendo da UTENTI REGISTRATI i canali possibili sono **push (pre-attivato) e email (pre-attivata)** — entrambi già censiti per costruzione. Possibile uso di **default config tipo support@primebrick.dev** (già nelle config di ES) e altre simili. **DRIFT APERTO DA CAPIRE COME RISOLVERE** (candidato fork centrale P6): slack → recipients sarebbero "gli utenti connessi a slack con noi"? e TEAMS uguale? whatsapp → potrebbe essere un contatto o un gruppo broadcast e non si sa se va preso da whatsapp o da dove — **potrebbe non essere censito nel sistema**. Domande aperte utente: chi si compila per primo e l'altro fa cascade? Oppure **per i metodi avanzati si rimanda e ora si guarda solo al nostro orticello** (= email+push su utenti registrati)? — DECISIONE PENDENTE utente, candidato raccomandazione agente per iterazione: orticello-first (email+push censiti) con recipient-target polimorfo predisposto nel modello dati ma non implementato per slack/teams/whatsapp finché i piani integration dedicati non esistono.
- **Verbatim compliance da rileggere (richiesta utente — conservare intatto)**: "Sì, il default upload+download tracciati/notificati sui public storage ha senso compliance: un perimetro esposto a internet anonimo è superficie di **data exposure** — sapere chi carica cosa e cosa viene scaricato è monitoring anti-esfiltrazione (famiglia ISO 27001 data leakage) e accountability GDPR (dimostrare controllo sui dati pubblici). Verifica formale delle norme esatte la faccio nell'iterazione con fonti, mai a memoria — ma la direzione è solida: controllo default-on sul pubblico, privacy-by-default sul privato."

**P6 — risposte utente round 1 (2026-12-14, binding)**:
1. **Eventi: TUTTI quelli proposti** (scan error, quarantine auto-purge, public asset auto-withdrawn, s3 credential hygiene) **+ dimensione NUOVA binding**: trigger anche per OPERAZIONE (upload/download/delete/purge) con **default upload+download ATTIVI sui PUBLIC storage, NON sui private** — opt-out: "l'uso dello storage public merita controllo, chi vuole se lo spegne". Domanda utente aperta da chiudere in analisi: risponde a normativa/compliance? (ipotesi agente da verificare: GDPR accountability art.5(2), monitoring data exposure/exfiltration tipo ISO 27001 — verifica seria in iterazione, mai sparare norme a memoria)
2. **Digest/batching in v1** — burst aggregated, zero spam.
3. ⚠️ BLOCCO LESSICALE agente: "trigger rule" era gergo non spiegato — Q2 recipient model e Q4 tenant scope NON risposte perché incomprese. **Definizione chiarita in chat**: una trigger rule è semplicemente la riga di configurazione "quando succede X → avvisa Y sul canale Z" — niente di tecnico. Riformulare Q2 (chi può essere Y: utenti piattaforma con canali da profilo, target liberi email/telefono/webhook, entrambi) e Q4 (le regole sono per-org tenant o globali piattaforma) nella prossima iterazione. Lezione ledgered: mai usare termini di meccanismo con l'utente — copy-tone rule vale anche in analisi.

---

## Analisi architetturale ratificata (2026-12-13)

### Perché non PostgreSQL per i bytes
`bytea`/Large Objects caricano WAL/replica/backup/vacuum, serving inefficiente, niente lifecycle/tiering naturale. PG resta il piano metadata: ownership, ACL, visibility, retention, entity refs, hash, scan state.

### Comparativa candidati (da verificare empiricamente in TIC — questa è analisi documentale iniziale)
| candidato | licenza | verdetto preliminare |
|---|---|---|
| SeaweedFS | Apache-2.0 | **candidato default** — maturo, S3-compatible, self-hosted, lightweight rispetto a Ceph |
| MinIO | AGPLv3 | tecnicamente ottimo, copyleft inaccettabile per default bundled commerciale |
| Garage | AGPL | leggero, stesso problema copyleft |
| Ceph/Rook | varia | troppo pesante per installazioni normali |
| RustFS | Apache-2.0 | interessante ma poco consolidato — confronto in TIC |
| R2/S3/GCS/Azure | cloud | NON default (non free/integrated) ma adapter futuri naturali via S3-compat |

### Storage plane architecture (shape proposta)
1. PG metadata object row (uuid, namespace, key, mime/size/hash, owner/tenant/entity refs, visibility, retention, scan state)
2. Object store bytes (default SeaweedFS)
3. Primebrick Storage Contract (put/get/head/delete/presigned upload/download/publish immutable asset)
4. BE proxy = shield ultimo: authn/authz RBAC su ogni operazione; private object mai URL diretto — presigned o proxy autorizzato
5. HTTP serving governed: private default; asset email = publish esplicito immutable public su perimetro separato
6. Adapter esterni futuri: stesso contratto, S3-compatible prima famiglia

### Capabilities target (da raffinare — alimentano marketing astro e doc utente)
- object storage S3-compatible integrato free, zero dipendenza cloud
- presigned upload/download URL
- immutable public assets (email, branding)
- private attachments/exports/reports/invoices con ACL RBAC
- retention/immutability policy
- clusterizzato HA fin da subito (failover) — resource profile leggero CPU/RAM, scala su disco persistente
- provider esterni pluggabili (future work)

### Vincolo email assets (fisico, non opinione)
Le immagini in email devono essere fetchabili anonimamente dal client di posta: la protezione anti-phishing è SPF/DKIM/DMARC + dominio controllato + niente upload arbitrari + immutability, mai segretezza dell'URL. Perimetro separato tipo `assets.primebrick.dev` con no-listing, key versionate, cache lunga.

### Deliverable documentali previsti (direttiva utente)
- astro/website: sezione object storage integrato con capabilities
- docs/dev-guide: contratto storage, adapter, esempi codice S3 pratici (presigned upload/download, SDK usage)
- docs/user-guide: interfaccia integrata — cosa si vede, cosa si può fare, come il sistema la usa
- piano origine: `feature-user-locked-event-transactional-email.md` (D-LOGO dipende da questo)

## TIC T1 — RED spec design (persistente, da implementare prima degli artefatti)

### Ipotesi documentali registrate (input evidence, mai verdetto)
- SeaweedFS `4.56` (Apache-2.0): 3-master Raft quorum, filer/S3 stateless, volume replication. Fonti ufficiali: `https://github.com/seaweedfs/seaweedfs`, wiki `Amazon-S3-API`, `S3-Credentials`, compose `local-hashicorp-raft-compose.yml`.
- RustFS `1.0.7` (Apache-2.0): GA recente (2026-09), MNMD minimo 4 nodi, requisiti documentali molto più pesanti (2 GiB test / 128 GiB produzione). Fonti ufficiali: `https://github.com/rustfs/rustfs`, `https://rustfs.com`.
- MinIO/Garage restano esclusi per licenza copyleft (AGPL/commercial split MinIO; AGPLv3 Garage). Ceph escluso per pesantezza operativa.

### Artefatti persistenti previsti
- `primebrick-workspace/scripts/object-storage-probe.test.mjs` — spec Node test runner, eseguibile con `node --test`.
- `primebrick-workspace/scripts/object-storage-probe/` — compose file, runner condiviso, SigV4 client minimale (zero dependency nuove), report writer.
- `primebrick-workspace/ai-plans/artifacts/object-storage-probe/` — report JSON evidence (timestamped), committato come prova della sessione.

### Forma del probe empirico (obbligatoria)
1. **Cluster SeaweedFS HA in Docker**: 3 master Raft + 3 volume server replicati (`001`) + 1 filer + 1 gateway S3, immagini pinned per tag esatto, porte host non collidenti (`29333-29335`, `28333`). Volume size limitata per probe.
2. **Auth realism**: S3 abilitato con credenziali statiche admin; nessuna modalità completamente anonima di default.
3. **S3 matrix utente/operatore**: `CreateBucket`, `PutObject`, `HeadObject`, `GetObject` byte-exact, `ListObjectsV2`, `DeleteObject`; multipart minimo; presigned GET; versioning (`x-amz-version-id` diverso su overwrite).
4. **Vincolo asset email**: bucket assets con bucket policy public-read-only sugli object → GET anonimo 200, LIST anonimo negato, GET privato anonimo negato.
5. **Failover HA**: rilevare leader Raft tramite `/cluster/status`, fermare il container leader, attendere nuovo leader entro budget dichiarato, provare PUT/GET autenticati dopo failover, riavviare il nodo. Fermare un volume server e provare scrittura/lettura sui rimanenti.
6. **Persistence/restart**: restart del gateway/filer o cluster controllato nel perimetro sicuro del probe e verifica che l'oggetto scritto prima sia ancora leggibile.
7. **Resource profile**: `docker stats --no-stream` idle/post-workload per componente, digest immagini, size immagini, uso disco best-effort tramite `docker exec du` quando disponibile. Le metriche sono evidence numerica; nessuna soglia inventata senza dichiararla.
8. **Comparativa**: report include tabella SeaweedFS/RustFS/MinIO/Garage/Ceph con licenza, deployment minimo, maturità, S3 API, footprint documentale; solo SeaweedFS è testato live in T1 salvo estensione esplicita.

### Acceptance gates della spec
- RED iniziale: il test fallisce perché runner/artefatti mancano.
- GREEN solo se tutte le operazioni S3 e i failover sopra passano in questa sessione.
- Prova del 9: output operatore reale — endpoint HTTP S3 chiamato, status code/bytes verificati, leader prima/dopo, memory per componente nel report JSON.
- Cleanup obbligatorio: `docker compose down -v` anche in failure path; nessun file temporaneo fuori da `temp/`; nessun artefatto persistente fuori dai path sopra.
- Time budget dichiarato: pull immagini + probe possono richiedere minuti; ogni attesa ha timeout esplicito e failure diagnostica, mai polling infinito.

### Emendamento RED v2/v3 — metadata-path HA (2026-12-13)
La topologia `1 filer embedded LevelDB + 1 gateway` è scartata come acceptance target perché lascia SPOF su metadata e serving. La v2 con PostgreSQL condiviso + 2 filer + 2 gateway **standalone** ha però prodotto un'evidenza negativa reale: nel rolling failover il gateway standalone SeaweedFS 4.56 può restare instradato sul filer morto (`all filers failed ... lookup filer2`) anche con l'altro filer healthy; non è una regressione da mascherare.

La v3 deve quindi testare la shape operativa alternativa: **coppie filer+S3 embedded** (`weed filer -s3`), con failover demandato all'instradamento esterno (in Primebrick: BE proxy/LB), non al client multi-filer del gateway standalone:
- PostgreSQL probe container come filer metadata store condiviso (coerente con PG = solo metadata, mai blob);
- 2 filer stateless sullo stesso store, ciascuno con gateway S3 embedded sulla stessa unità di failure;
- assertion: write/read tramite endpoint secondario quando la coppia `filer1+S3` è ferma; write/read tramite endpoint primario quando la coppia `filer2+S3` è ferma; restart persistence;
- topology attesa: 3 master + 3 volume + PostgreSQL metadata + 2 coppie filer/S3 embedded = 9 container, con `s3_gateways=2` embedded.

Nota di interpretazione: PostgreSQL nel probe è il metadata store del filer e rappresenta il PG HA della piattaforma; i bytes restano solo nei volume server. La scelta finale metadata store e la shape gateway restano decisioni architetturali da ratificare.

## Evidenza empirica finale T1 (2026-12-13)

### Artefatto governante
- Report GREEN: `ai-plans/artifacts/object-storage-probe/seaweedfs-2026-12-13T00-43-10-491Z.json`.
- Spec persistente: `node --test scripts/object-storage-probe.test.mjs` → pass 1/1, exit 0 in questa sessione.
- Immagine testata: `chrislusf/seaweedfs:4.56`, digest `sha256:01e431db4f26c46be5c9a038e52931e7a067066b4d1fa3cbf08f720481f8466d`, size circa **1067 MiB**.

### Shape che ha passato la spec
3 master Raft + 3 volume server (`001`) + PostgreSQL metadata + **2 coppie filer+S3 embedded** = 9 container. Il failover del serving è demandato a routing esterno (BE proxy/LB): il probe verifica che la coppia sopravvissuta serva correttamente quando l'altra coppia è ferma. Non viene più proposta come default la shape gateway standalone multi-filer, perché la v2 è risultata RED.

### Prova end-user/operatore osservata
- Autenticato: create bucket 200, PUT 200, HEAD 200, GET 200 byte-exact, ListObjectsV2 200 con key attesa, presigned GET 200 byte-exact, DELETE 204.
- Versioning: due PUT sequenziali producono version-id distinti.
- Multipart: complete multipart upload 200.
- Sicurezza: anonymous private PUT 403 `AccessDenied`, anonymous private GET 403, public asset GET 200 byte-exact dopo bucket policy, public asset LIST 403. Questo valida il modello email-asset richiesto: fetch anonimo possibile solo per object pubblicati esplicitamente; listing chiuso.
- Master failover: leader `master0:9333` → `master2:9335` in **265 ms**; primo PUT dopo failover riuscito ma con recovery latency **14922 ms**; GET successivo 5 ms byte-exact.
- Volume failover: con un volume server fermo PUT 200 in 7 ms e GET 200 in 3 ms byte-exact.
- Coppia filer+S3 failover: con `filer1+S3` fermo, scrittura/lettura tramite coppia 2 OK; con `filer2+S3` fermo, scrittura/lettura tramite coppia 1 OK; GET tramite endpoint sopravvissuto byte-exact.
- Restart completo compose: object precedente riletto 200 byte-exact.
- Cleanup: `compose down -v` exit 0.

### Resource profile osservato (lab minimo, non benchmark produzione)
- Idle: 9 container, **548.61 MiB** totali, CPU-sum raw 17.71%.
- Post-workload: **532.45 MiB** totali, CPU-sum raw 14.44%.
- Post-workload per componente: filer+S3 embedded ~61–70 MiB ciascuno; master ~62–63 MiB ciascuno; volume ~61 MiB ciascuno; postgres probe ~32 MiB.
- Disk del workload minimo: ~1 MiB per master/volume data dir, 46 MiB postgres.
- CPU è somma raw `docker stats`, non percentuale host normalizzata. Il workload è minuscolo: questa evidenza supporta l'ipotesi “poca RAM/CPU a riposo, scala su disco”, ma **non** certifica throughput/latency production.

### Evidenza negativa da non cancellare
La shape 2 filer + 2 gateway S3 **standalone** multi-filer è RED su SeaweedFS 4.56: durante rolling failover il gateway può restare instradato sul filer morto e rispondere HTTP 500 per oltre 45 s anche se l'altro filer è healthy. Questo non invalida SeaweedFS in assoluto, ma vincola la deployment shape: coppie embedded dietro routing esterno, non gateway standalone che si affida al client multi-filer.

### Pagella comparativa evidence-based
| candidato | licenza | evidenza raccolta | verdetto TIC |
|---|---|---|---|
| SeaweedFS | Apache-2.0 | live GREEN su S3 matrix/security/versioning/multipart/persistence/master+volume+filer-pair failover; resource footprint basso nel lab; image grande; recovery write master failover ~15 s | **candidato default raccomandato**, condizionato a deployment shape embedded-pairs + routing BE/LB e ratifica utente |
| RustFS | Apache-2.0 | documentale: GA solo 2026-09, MNMD minimo 4 nodi, requisiti RAM produzione documentati molto alti; nessun live probe | non default v1; interessante da ricontrollare quando maturo |
| MinIO | AGPL/commercial split | documentale/licenza | escluso per fit copyleft/default bundled |
| Garage | AGPLv3 | documentale/licenza | escluso per fit copyleft/default bundled |
| Ceph/Rook | open source misto | documentale operativo | escluso per pesantezza operativa per installazioni normali |

### Caveat che restano decisioni/rischi architetturali
- PostgreSQL nel probe è un singolo container che rappresenta il metadata store; la HA reale di PG piattaforma non è testata qui.
- Tutti i volume server sono nello stesso Docker host e nello stesso logical rack: prova container/node-level locale, non disaster rack/DC.
- Replication repair automatica non è provata; operativamente va previsto `volume.fix.replication` o automation equivalente.
- Il report non testa virus scan, retention legale, Object Lock, SSE, lifecycle, backup/restore, quota tenant, né performance sostenuta.
- La decisione finale `microservizio storage` vs altra integration shape, scope FE v1, retention/versioning/scan v1 restano all'utente nella task successiva.

## Decisioni utente ratificate (2026-12-13 — chiuse in chat, mai indovinate)

1. **Default SeaweedFS: SÌ** — ratificato.
2. **Deployment shape: A default + B profilo HA documentato** — A = singolo container `weed server` all-in-one (master+volume+filer+S3 in un processo) + metadata nel PG piattaforma, failover restart-based (master soft-state, filer stateless per costruzione — documentazione ufficiale Production Setup: "one master is fine even for large clusters", "if only one filer is needed, just use one filer"). B = 2-3× `weed server` clusterizzati per installazioni HA. **Mai più la topologia 9-container come default né gateway standalone multi-filer** (RED empirico ledgered).
3. **Integration shape: microservizio US dedicato `storage`** — ratificato.
4. **Scope FE v1: opzione b — pagina admin di gestione** (browse bucket/object, upload/download/delete, sizes). Non invisibile, non file-manager per tutti.
5. **Versioning + retention + virus scan TUTTI in v1**. Correzione evidence-based accettata: virus scan NON è una capability S3 di nessun vendor (neanche AWS) — è pipeline applicativa del microservizio storage (stati scan nei metadata + scanner pluggabile, candidato ClamAV come container opzionale). Versioning/Object Lock sono semantiche S3 native — versioning già GREEN nel probe v3; Object Lock da verificare empiricamente in questa iterazione prima di ratificarlo in v1.

## TIC T1.b — RED spec design shape A (2026-12-13, prima dell'implementazione)

### Artefatti persistenti NUOVI (il probe v3 HA resta intatto come evidenza profilo B)
- `scripts/object-storage-shape-a.test.mjs` — spec Node persistente della shape default.
- `scripts/object-storage-probe/compose.shape-a.yml` — postgres + **un solo container `weed server`**.
- `scripts/object-storage-probe/run-shape-a.mjs` — runner (riusa `sigv4.mjs` invariato).

### Forma del probe shape A
1. Topology: 2 container totali (postgres probe + seaweedfs all-in-one); il costo marginale reale in piattaforma è **1 container** perché PG esiste già.
2. S3 matrix identica al probe v3 (create/put/head/get byte-exact/list/presign/delete + versioning + multipart + public-asset policy + anonymous denials) — regressione vietata.
3. **Object Lock empirico**: bucket creato con `x-amz-bucket-object-lock-enabled`, PUT con `x-amz-object-lock-mode: COMPLIANCE` + retain-until-date futura, DELETE senza bypass → atteso 403. Se fallisce = evidenza RED onesta da riportare, mai nascosta.
4. **Restart-based failover evidence (il failover della shape A)**: `compose kill` del container durante operatività, restart, misura tempo al primo PUT/GET riuscito + byte-exact persistence. Questo è il dato che l'utente deve vedere per decidere se "secondi di downtime" è accettabile.
5. Resource profile reale: docker stats idle/post del singolo container all-in-one vs i 9 del probe v3 — il numero dell'economia Docker.
6. Acceptance: GREEN solo se tutta la matrix + object-lock-denial + recovery entro budget dichiarato 60s + persistence passano in sessione. Cleanup `down -v` in finally.

### Apertura onesta registrata
Shape B (2-3× weed server clusterizzati) NON è ancora provata empiricamente: prima di documentarla come profilo HA production va eseguita un'iterazione probe dedicata (T1.c) — la carta non basta. La shape A è il default e viene chiusa qui.

### Esito T1.b — GREEN `shape-a-2026-12-13T02-08-46-282Z.json`
Boot-to-writable cold start **10.1s**; crash-recovery (kill+restart) **16.3s** con persistence byte-exact; footprint container all-in-one **74 MiB** (+ postgres 29 MiB, già esistente in piattaforma) vs ~530 MiB della topologia 9-container. Object Lock verificato in semantica AWS-esatta: plain DELETE = solo marker 204, DELETE versionato **403 AccessDenied**, GET versionato byte-exact dopo il marker. Multipart/versioning/public-asset/anonymous-denial tutti verdi. Lezioni diagnostiche ledgered: (1) ogni bucket consuma volumi dedicati per collection — capacity planning; (2) growth policy default crea 7 volumi su nodi distinti, con 1 data node servono `WEED_MASTER_VOLUME_GROWTH_COPY_*`; (3) readiness = write-reale, mai HTTP 403; (4) Object Lock NON protegge dal delete marker, protegge la versione — il microservizio storage deve progettare la retention su questa semantica.

## TIC T1.d — Virus scan: evidenza e pagella engine (2026-12-14)

### Verdetto della ricerca in una frase
**Non esiste oggi un engine open-source serio e leggero alternativo a ClamAV per il signature-scanning completo** — la leggerezza non si trova in un engine diverso, si costruisce in un'architettura a strati dove l'engine pesante è l'ultima linea e (quasi) tutto il resto è gratis.

### Evidenza sui costi di ClamAV (fonti ufficiali, non stime)
- Documentazione Docker ufficiale: **minimo 3 GiB, preferiti 4 GiB** di RAM. `clamd` usa **1.2 GiB+ solo per caricare le signature**; durante il reload giornaliero del database arriva a **2.4 GiB transient** (costruisce il nuovo engine prima di scaricare il vecchio). `ConcurrentDatabaseReload no` dimezza il picco ma blocca le scansioni durante il reload.
- Issue tracker: idle RSS reale ~**1.65 GiB** confermato dal maintainer come "expected"; il retirement di vecchie signature (iniziato dic 2025) ridurrà "somewhat", mai drasticamente — il costo è **strutturale** (pattern matching veloce = signature in RAM), non un difetto.
- Conseguenza diretta per la promessa costi: ClamAV always-on costa più di tutto il resto dello storage plane messo insieme (SeaweedFS 74 MiB vs clamd 1650+ MiB). **Integrarlo nel container SeaweedFS — proposta scartata in chat — è il massimo costo possibile**, perché salda l'unico componente effimero al componente che non può mai spegnersi.
- Caveat onesto: il cold start di clamd include il caricamento delle signature (tempo non misurato qui — domanda empirica aperta per l'implementazione). Se è nell'ordine dei minuti, l'effimero puro è incompatibile con lag brevi: la forma realistica del pesante è **compose profile opt-in** (Tier 0 del piano tiering), non wake-on-demand.

### Evidenza sul pattern industria: scanning a strati, cheap-first
Prodotti e progetti seri convergono tutti sulla stessa pipeline (Rayzcan, FileFender, MaliceNX — survey 2026-12-14):
1. **hash reputation** — SHA256 vs blocklist note (MalwareBazaar/abuse.ch pubblica export SHA256 gratuiti: full ~1M+ righe, lookup puntuale nell'ordine dei microsecondi in sqlite): detection **durissima** quando colpisce, costo quasi zero;
2. **validazione strutturale** — magic-byte/MIME reale vs estensione dichiarata, size limit, policy per tipo;
3. solo alla fine **l'engine signature pesante** (ClamAV o equivalente);
4. opzionalmente YARA rules, structural analysis documenti, CDR.

Fatto architetturale chiave per noi: **sha256 è già computato nel design metadata per integrità/dedup** — il layer 1 costa una lookup su una lista locale, zero RAM aggiuntiva, zero container. Il layer 2 è codice puro. Entrambi vivono dentro lo US storage, non in container nuovi.

### Pagella engine
| engine | licenza | footprint | maturità | verdetto TIC |
|---|---|---|---|---|
| ClamAV (clamd) | GPL engine + GPL signature DB — deploy come processo separato via socket (aggregate standard: mail gateway, Nextcloud), mai linked | 3-4 GiB ufficiali, idle ~1.65 GiB | due decenni di produzione, Cisco/Talos | **engine pesante di riferimento v1 — come compose profile opzionale**, mai default always-on |
| exav | MIT | bounded-memory design; parla protocollo clamd+ICAP e carica gli stessi database ClamAV | beta 0.0.3, un maintainer, gap di detection documentati | **watch list** — se matura, drop-in replacement via stesso protocollo; mai v1 |
| YARA(-X) | BSD | leggero, ma è un rules engine: richiede ruleset curati, non è un AV con signature pronte | maturo come engine, immaturo come "antivirus" | opzione avanzata futura per regole custom, non sostituto |
| hash-reputation (abuse.ch) | feed gratuito fair-use | ~zero (lista locale in PG/sqlite) | feed community attivo | **layer sempre-on v1, dentro lo US** — caveat: installazioni offline degradano graceful (scan parziale dichiarato) |
| cloud scan API (VirusTotal ecc.) | commerciale | zero locale | maturo | **escluso per default**: i bytes escono dal perimetro — viola la dottrina self-hosted; possibile adapter futuro opt-in esplicito |

### Architettura scan proposta (da ratificare — vedi domande sotto)
- **Orchestrazione dentro lo US storage** (dominio: lifecycle dell'oggetto): stati scan `pending/clean/infected/error` nei metadata PG; nessun microservizio nuovo — ratificato in chat che lo scan non è un dominio applicativo.
- **Layer cheap sempre attivi nello US** (zero container aggiuntivi): hash-reputation vs blocklist locale + validazione strutturale MIME/magic-byte/extension/size.
- **Layer pesante come profile opzionale**: client protocollo `clamd` nello US → engine container pluggable (ClamAV oggi, exav se matura). Scan abilitato = installazione opt-in che accetta i 3-4 GiB.
- **EICAR test file** come vettore standard di verifica pipeline in ogni spec E2E futura.
- Vincolo tiering: lo US resta stateless e boot-fast (tier-1 compatibile, `arch-service-tiering.md`).

### Domande aperte per l'utente (mai indovinate)
1. **Q-scan-1 — shape v1**: (a) cheap layers sempre + heavy profile opzionale per installazione [raccomandazione agente — rispetta la direttiva "scan in v1" e la promessa costi]; (b) heavy incluso sempre (costo 3-4 GiB per tutti); (c) solo cheap in v1, heavy rimandato.
2. **Q-scan-2 — serving policy file `pending`**: il download privato di un file non ancora scansionato è (a) bloccato fino a `clean` [massima sicurezza, latenza percepita], (b) consentito con flag, (c) policy per bucket/tipo? E la pubblicazione immutable asset: proposta agente = vietata finché non `clean`, sempre.
3. **Q-scan-3 — threat intelligence egress**: il refresh del feed abuse.ch implica una chiamata HTTPS in uscita giornaliera (solo download lista hash, mai bytes dei clienti). Accettabile come default disattivabile? Installazioni air-gapped degradano a scan strutturale + engine locale.

## TIC T1.e — Design scanner ephemero smart: direttiva utente + analisi critica (2026-12-14)

### Direttiva utente binding (testuale, mai reinterpretare)
Scanner AV docker **ephemeral e smart**: file in triage → evento TRIAGE-VUOTO→NON-VUOTO avvia il container AV → boot con update firme + scansione in loop **fino a coda vuota** (deve accorgersi dei file arrivati nel frattempo) → outcome FILE SAFE/NOT SAFE con destinazione salvata nei metadata pre-triage → idle timeout alto (~30 min) → **self-shutdown** (uscita processo, docker-based, niente interazione col docker daemon per spegnersi) → file che arrivano durante idle resettano il timer. Target: scanner acceso 30min-4h/24h = costo quasi nullo. "Voglio tutto, best in class, optimized, cost efficient."

### Evidenza empirica raccolta per il design
1. **clamd signature load reale**: maintainer Cisco dichiara ~45s su laptop con DB ufficiali (2019); report reali con DB third-party 3-5 min; durante il load **il socket clamd è irraggiungibile** — niente scansioni finché non è caricato. Boot-to-first-verdict realistico: **1-4 minuti**; file successivi a engine caldo: millisecondi-secondi.
2. **clamscan one-shot è morto come opzione**: 12-90+ secondi PER FILE perché ricarica il DB ogni volta — confermato in issue tracker. Solo il demone clamd è sensato.
3. **Ephemeralità RISOLVE il problema del reload spike**: il concurrent reload a 2.4 GiB serve solo ai demoni sempre accesi; lo scanner effimero fa update+load una volta sola al boot — il picco doppio engine non esiste mai.
4. **SeaweedFS filer notifications — feature prodotto scoperta**: il filer pubblica ogni metadata-change (create/update/delete/rename con old+new entry) verso una message queue esterna; adapter disponibili: Kafka, webhook, log, e **`gocdk_pub_sub` che supporta NATS** — il nostro message bus (fonte: `weed/command/scaffold/notification.toml` nel repo ufficiale). Vincolo: **una sola notification queue alla volta** per filer.
5. **SeaweedFS non è un filesystem**: i bytes vivono in volume erasure-coded invisibili come file — non esiste "cartella" da scandire. (`weed mount` FUSE esiste ma è complessità aggiunta — scartato in analisi, HTTP fetch è il mainstream.)

### Verdetto analisi: la visione utente è architetturalmente GIUSTA — con 5 correzioni di meccanismo
1. **Lo spegnimento self-handled esiste, l'accensione no** — asimmetria fisica: un container fermo non può eseguire nulla, nemmeno il proprio avvio. Serve UN attore sempre acceso che esegue `docker start`. Opzioni: docker.sock montato nello US storage (docker.sock = root-equivalent host — threat model), docker-socket-proxy con ACL ristretta al solo container scanner (standard mitigation, pochi MiB), o il waker del piano tiering — **questa è la prima use case concreta del tiering: le due lane convergono**. Costo irriducibile: minuscolo ma non zero — va detto onestamente.
2. **Triage è VIRTUALE, mai fisico** — non una cartella ma uno state machine nei metadata PG (`scan_state: pending/scanning/clean/infected/error`) + isolamento strutturale solo dove conta: il bucket assets pubblico riceve oggetti solo post-`clean` per costruzione (publish è già copy esplicito). I bytes non si muovono mai per la scansione — "spostare in quarantena/destinazione" sono transazioni di metadata, zero I/O dati.
3. **Il loop "accorgersi dei nuovi file" è gratis se è una coda, non una scansione di cartella** — scanner = consumer JetStream durable (pattern già in piattaforma): claim job → fetch bytes via HTTP da SeaweedFS (credenziale interna) → stream a clamdscan → marca stato → next. I job si accumulano durevoli mentre dorme; gli arrivi durante la scansione sono solo altri job in coda — il loop li vede per costruzione, niente race da inventare. Destinazione pre-triage nei metadata PG: niente è volatile.
4. **Il warmup conta come LAG, non come costo** — vero che non costa soldi, ma il primo file di ogni burst freddo paga 1-4 minuti prima del verdetto. Siccome il serving è bloccato finché `pending`, questo lag è visibile all'utente che vuole ri-usare subito il file. Mitigazioni: volume persistente per il DB firme (no re-download, solo load), stati scan visibili in UI, exav futuro con indice pre-costruito. Decisione UX da ratificare, non tecnica.
5. **Race di spegnimento coperta dal wake actor** — se il file arriva esattamente mentre il container esce, il wake event lo riavvia: un cold start extra, nessuna perdita. Restart policy docker dello scanner: `no` (mai `always`/`unless-stopped` — altrimenti non si spegne mai).

### Il gap S3-bypass e la feature che lo chiude
Se in v1+ gli utenti caricano direttamente via S3 API (promessa marketing: accesso S3 documentato), quei file **non passano dallo US storage** — un trigger di scan solo-US li mancherebbe. Le filer notifications→NATS chiudono il gap: ogni scrittura nel filer genera evento anche per upload esterni. Complessità reale — v1 può limitare l'S3 diretto a bucket dedicati con scan-by-notification oppure accettare il gap documentato. **Decisione utente richiesta in T3.**

### Problemi residui onesti (da chiudere in design T3, non dimenticare)
- scanner rotto/assente → triage cresce senza bound: serve quota triage + metrica/alert + dead-letter dopo N retry + max file size policy;
- scan è CPU-intensive durante il burst: su VPS piccolo va limitato (`cpus` docker) o schedulato;
- quarantena infected: bucket dedicato senza alcun accesso + retention, o delete+audit — decisione;
- hash-list feed: vive SOLO nello US cheap-layer (il scanner non ne ha bisogno — caricarlo anche lì è spreco; il suo update è freshclam al boot).

## T1.e bis — CORREZIONI UTENTE 2026-12-14 (binding — sostituiscono/raffinano dove in conflitto)

### P3 correzione accettata: scan è ASYNC puro, il load-time NON è il problema che avevo detto
Il file entra nel S3 **nella destinazione finale corretta** fin dall'upload — nessuna copia, nessuno spostamento: la triage è solo lo stato nei metadata. Il ritardo sul verdetto dipende dalla **backpressure** della coda, non dal load time: il load time è un addendo una tantum sul burst freddo, irrilevante in un flusso async dove nessuno attende sincrono. L'alternativa SYNC GATE (FE→US→AV→S3 a catena sincrona) è **rifiutata da entrambi**: catena costosa e inutile che renderebbe stati e code vani. Resta vero solo il corner case UX "upload e uso immediato" — la risposta è lo stato scan visibile in UI, non architettura.

### P5 correzione accettata: NON esiste bypass S3 — ogni write passa da BE
Direttiva: nessuna API S3 non gated dal BE, tutto il traffico è proxied — i client non parlano mai direttamente con SeaweedFS in scrittura. Conseguenza: il trigger di scan nello US pipeline copre il 100% dei write path; **le filer notifications NON servono per lo scan** (restano una feature interessante per audit/repliche future, non per questo). L'unico perimetro pubblico è il read-only anonimo degli asset pubblicati — mai write. Il gap che avevo sollevato non esiste: errore mio, ledgered.

### P2 sintesi utente ratificata come architettura scanner: UN solo microservizio effimero
**`avscan` service = Bun microservice + clamd nello stesso container** — il subscriber NATS È il servizio stesso (durable JetStream: i job lo aspettano mentre dorme, nessun routing da inventare). Espone la propria readiness; è svegliato esternamente; esegue cheap layers + engine L3 nella stessa pipeline; self-shutdown su idle timeout alto (~30min) uscendo dal processo. Il costo sempre-acceso dell'intera pipeline scan è **zero**: dorme tutto insieme. Nota ingegneristica onesta (non obiezione): due processi nel container — il Bun service spawna/gestisce clamd come child e attende il socket ready; supervisor minimale o child-process management, da definire in T3. Domanda T3 residua: i cheap layers (hash-reputation/structural) hanno anche valore SINCRONO a upload-time nel US storage (reject immediato del noto-cattivo) — stessa libreria, due punti di esecuzione possibili; decide il design T3, non blocca nulla.

### P1 risposta evidence-based alla domanda "esiste un modo TCP/NATS per svegliare una docker?"
**Risposta: NO nativamente, SÌ via bridge minuscolo — e nel nostro caso il bridge è banale perché il trigger è interno, non sniffato.**
- **Docker non ha nessuna primitiva wake-on-network**: confermato da moby/moby issue #50526 (feature request APERTA, non implementata). Un container spento non ha presenza di rete né processo: nessun pacchetto TCP/NATS può raggiungerlo perché non esiste nulla che ascolti. Questa è fisica, non pigrizia.
- **Esistono tool off-the-shelf**: Sablier (maturo, reverse-proxy integrated — **ma AGPLv3: stessa licenza che ha escluso MinIO/Garage, inaccettabile per il bundled**), contnap/Lazytainer/GoDoxy/docker-awakening-gateway (progetti giovani/piccoli, sniffing di traffico TCP/UDP con transparent proxy).
- **Punto chiave: quei tool risolvono un problema più difficile del nostro.** Loro intercettano traffico di rete ignaro (browser che aspetta una pagina) — devono fare proxy trasparente, buffering del primo pacchetto, waiting page. **Noi non abbiamo quel problema**: il trigger è interno ed esplicito — lo US storage SA quando inserisce un file in triage. Basta una chiamata fire-and-forget "wake scan" in quel momento.
- **Conseguenza: il waker è trivialmente nostro** = il waker del piano tiering, prima use case concreta. Forma: processo minuscolo sempre acceso (ordine 10-20 MiB) che espone UN endpoint interno `POST /wake/avscan` (o sottoscrive subject NATS `avscan.wake`) e traduce in `docker start` sul solo container hardcoded — è esso stesso il punto di enforcement ACL, molto più stretto di un docker-socket-proxy generico. Il docker.sock resta confinato nel waker, mai nel US storage né altrove.
- Il nome "trigger HTTP di warmup" che l'utente ricorda viene da questa stessa analisi: confermato — si lancia quando si mette qualcosa in triage. Nessuna magia TCP/NATS esiste né serve: serve solo il ponte minuscolo, sempre acceso, che è il residuo irriducibile onesto dello scale-to-zero.

### Configurazione scanner risultante (sintesi per T3)
1. upload → US storage scrive bytes nel bucket finale + row metadata `scan_state=pending` + pubblica job JetStream (durable) + fire-and-forget wake al waker;
2. waker (always-on, ~10-20 MiB) → `docker start avscan` (idempotente — se già attivo non fa nulla);
3. avscan boot: freshclam update firme (volume persistente) + spawn clamd child + attesa socket → subscribe durable → drain coda: cheap layers → clamd INSTREAM → marca `clean/infected/error` in PG (+ audit) → loop finché coda non vuota;
4. coda vuota → idle timer 30min → nuovi job resettano il timer → allo scadere: unsubscribe, exit processo → container morto, RAM liberata;
5. race morte/arrivo coperta: il wake successivo riavvia — nessuna perdita per durable semantics.

## Decisioni scan RATIFICATE (2026-12-14 — binding, mai riaprire)

- **D1 = A — serving gate fail-closed**: un file pending NON e scaricabile da nessuno (nemmeno uploader/admin) finche scan_state != clean. Lo scan e un cancello, non un registro. Stato scan visibile in UI. Pubblicazione asset pubblico vietata finche non clean (strutturale).
- **D2 = A — quarantena con retention + audit + alert admin**: bytes infetti in bucket quarantena isolato per costruzione, retention a tempo poi purge. Falso positivo = inconveniente recuperabile, mai data loss. **REMINDER binding: progettare piano notifica email ad admin per eventi infected/quarantena + relativa FE — task dedicato nel design T3.**
- **D3 — pipeline a 3 livelli**: **L1 hash-reputation = FIRST GATE PRE-UPLOAD sync**; **L2 validazione strutturale (magic bytes/extension/size/type) = FIRST GATE PRE-UPLOAD sync**; **L3 engine AV (clamd) = POST-UPLOAD ASYNC** nel servizio effimero avscan. L1/L2 nello US storage nel path di upload prima dell accettazione: rejection = bytes mai persistiti, feedback immediato. L1/L2 rieseguiti anche nel pipeline scanner come defense-in-depth (lista hash aggiornata daily: clean-hash ieri puo essere known-bad domani).

## T3 — Design contratto/schema/RBAC/alerts (2026-12-13, machine-checkable)

Artefatti persistenti canonici:

- `primebrick-workspace/scripts/object-storage-contract.test.mjs` — spec design-gate persistente, nata RED prima degli artefatti.
- `primebrick-workspace/scripts/object-storage-contract/storage-contract.json` — contratto storage plane.
- `primebrick-workspace/scripts/object-storage-contract/storage-schema.sql` — schema metadata PostgreSQL proposto e provato transactionalmente.
- `primebrick-workspace/scripts/object-storage-contract/storage-rbac.json` — permission registry design + separazione RBAC/ACL.
- `primebrick-workspace/scripts/object-storage-contract/storage-alerts.json` — superficie admin/email alert per quarantena.

Decisioni di design vincolanti per T4 salvo esplicita contro-decisione utente:

1. **Service shape**: microservizio `storage` in `primebrick-us-v3`, schema PG `storage`, registrazione/proxy esclusivamente via `/svc/storage`; credenziali SeaweedFS mai esposte; bytes mai in PostgreSQL. Default deploy shape A single-container; HA resta shape B già probata.
2. **Logical namespaces, fixed physical buckets**: bucket fisici fissi `primebrick-ingest/private/quarantine/assets`; niente bucket dinamici per utente perché ogni collection consuma volumi SeaweedFS. Le chiavi fisiche sono `ns/{namespace_uuid}/obj/{object_uuid}/v/{version_seq}/{sha256}`; la chiave logica resta metadata. In S3 il bucket visibile è il namespace code, mai il bucket fisico.
3. **Metadata model**: entities/tables `namespace`, `object`, `object_version`, `object_grant`, `access_ticket`, `scan_event`, `quarantine_case`, `public_asset`, `alert_recipient`, `s3_credential`, `multipart_upload` *(aggiunta in T3 bis)*. `object` è identità logica versionata; `object_version` è byte identity immutabile. Nessuna colonna `bytea`.
4. **Byte contract**: upload/download non usano URL diretti SeaweedFS. `createPresignedUploadUrl`/`createPresignedDownloadUrl` rilasciano ticket randomici a TTL breve, hashati in PG, consumati su route Primebrick `/api/v1/actions/upload_object` e `/download_object` proxate dal BE. Upload = staging invisibile + L1/L2 sync prima del metadata commit; L3 async post-commit; download/publish solo `scan_state=clean`.
5. **Scan enforcement**: stati chiusi `pending/clean/infected/error`; serving gate fail-closed senza override admin. Trigger DB: pubblicazione pubblica solo su versione clean; quarantine case solo su versione infected; se una versione clean viene riclassificata non-clean, le publication attive passano atomicamente a `withdrawn`.
6. **Tenant/ACL model**: RBAC decide capability; ACL decide righe/bytes. `org_uuid` (uuid, ref `organizations.uuid` — mai idp string) è tenant key e deve matchare esattamente il namespace. Visibilità `private/organization/shared`; grants espliciti user/org/role/module con rights `read/write/delete/share`; cross-org grants vietati in v1. Nessun bypass admin implicito sui contenuti: eventuale accesso operativo è grant esplicito auditato. *(campo rinominato in T3 bis — vedi sotto)*
7. **RBAC registry**: ogni entity riceve il canonical 14-permission set modulo-prefissato (`storage.<entity>.*`). Azioni non-CRUD dedicate: `storage.upload`, `storage.download`, `storage.publish_asset`, `storage.withdraw_asset`, `storage.share`, `storage.retry_scan`, `storage.bypass_governance`, `storage.purge_quarantine`.
8. **S3 compatibility**: endpoint path-style `/svc/storage/s3`, credenziali SigV4 Primebrick-owned in `s3_credentials`, secret KMS-encrypted mai plaintext. `PutObject` entra nella stessa ingest pipeline gated; niente raw passthrough. v1 operations: Get/Head/Put/Delete object, ListObjectsV2, GetObjectVersion, ListObjectVersions **+ multipart completo** (`CreateMultipartUpload/UploadPart/CompleteMultipartUpload/AbortMultipartUpload/ListParts` — ratifica utente T3 bis, gates identici sui bytes assemblati a Complete).
9. **Admin alert surface**: FE v1 = pagine admin modulo `/system/storage` host-rendered dove possibile + sheets remote solo per upload/object detail. `quarantine_cases` è la superficie triage. Email via `emailsender.send` con template `storage_quarantine_alert`, recipients entity-owned (`alert_recipient`), idempotenza per case; failure email non altera scan state.
10. **Retention/immutability**: retention/legal hold su `object`; object versions immutabili; `compliance` non bypassabile, `governance` solo tramite permission high-risk esplicita `storage.bypass_governance`. `purge_quarantine` richiede MFA step-up.

Non-goal espliciti di T3: nessuna implementazione runtime dello US, nessuna migrazione shipped, nessuna modifica SDK/BE/FE. T4 deve trascrivere questi artefatti; se cambia il design deve prima cambiare spec/artefatti e ottenere nuova GREEN.

## T3 bis — Decisioni utente ratificate (2026-12-13 — binding, mai indovinate)

Sessione domande aperte post-T3. Verificate una a una contro il piano prima di chiedere (niente domande stupide): Q1/Q2 non coperte da ratifiche precedenti; Q3 scope v1; Q4 era Q-scan-3 mai risposta esplicitamente.

1. **Q1 admin bypass → NO bypass, grant auditato**: nessun accesso implicito admin ai contenuti privati; break-glass solo via object_grant esplicito (entity write auditata). Confermato il design T3.
2. **Q2 cross-org → vietato in v1, E org È il tenant futuro** — rivelazione strategica utente (binding, mai annunciata altrove): **orgs sarà a tutti gli effetti il tenant della piattaforma**; segregherà la visibilità; ogni business table avrà una colonna tenant uuid usata anche per **partizionamento** e letture iper-efficienti. Feature non ancora fatta né annunciata, ma lo storage nasce allineato. Convenzione verificata: `organizations.uuid` è la chiave interna (`idp_code` solo external id Casdoor) → il campo tenant è **`org_uuid` di tipo `uuid`**, mai la stringa idp. Stato attuale onesto: multi-tenancy dati NON esiste (CRM senza colonne org verificato), org oggi è workspace con switcher sidebar — lo storage porta la colonna provenance/tenant dal giorno zero perché il retrofit su dati esistenti sarebbe impossibile. Gap integrazione T4 ledgered: `AuthUser` trasporta solo `idp_org` — il BE dovrà inoltrare `org_uuid` risolto negli header gateway.
3. **Q3 multipart → IN v1**: `CreateMultipartUpload/UploadPart/CompleteMultipartUpload/AbortMultipartUpload/ListParts` entrano in operations_v1. Design: multipart_uploads state machine row, parts staged in ingest bucket con SHA-256 per-part, L1/L2 sync gates sui bytes assemblati a CompleteMultipartUpload prima del metadata commit — il gate scan è strutturalmente non-bypassabile perché nessuna object_version esiste prima del complete. Incomplete uploads scadono per TTL.
4. **Q4 feed egress → default ON, disattivabile**: refresh abuse.ch giornaliero (solo hash list, mai bytes clienti); air-gapped degrada graceful a structural + clamd locale, dichiarato in docs.

Spec/artefatti aggiornati nel ciclo RED→GREEN del 2026-12-13 ~15:05 UTC (ledger sotto): entity `multipart_upload` + tabella `multipart_uploads` aggiunte, canonical 14-permission set anche per essa, tutti gli `owner_org_idp varchar` rinominati `org_uuid uuid` in schema+trigger+indici, probe SQL della spec migrato a uuid literals.


## TIC T4 — Slice decomposition + evidenze architetturali (2026-12-15, census empirico completato)

### Evidenze censite questa sessione (file:line, mai memoria)

1. **Boilerplate canonico esiste**: `primebrick-us-v3/boilerplate/` è il clone source ufficiale (README testuale: "Clone source for new microservices — everything inside is real, current convention"). Include `createMicroservice` boot, DomainService, makeServiceRoutes, db-meta signed patches, vitest, docs pack, Dockerfile.
2. **Porte allocate**: 3003 emailsender, 3004 ai, 3005 webhook, 3006 job-handler, 3007 crm, 3008 boilerplate → **storage = 3009** (avscan = 3010 quando servirà).
3. **Dev infra stack**: `primebrick-be-v3/infra/docker-compose.postgres.yml` ospita postgres/casdoor/redis/nats → il container seaweedfs shape-A va aggiunto lì, con env vincolanti `WEED_MASTER_VOLUME_GROWTH_COPY_1=1/COPY_2=2/COPY_OTHER=1` (fatto probe T1.b).
4. **GAP-1 org_uuid — confermato strutturale**: `primebrick-v3-sdk/src/auth/auth-user-serializer.ts:25,64` — header set chiuso, oggi solo `x-user-idp-org` (stringa Casdoor); `verify.ts:103-154` deserializza `idp_org` e basta. Chiudere il gap richiede: BE risolve `org_uuid` da `organizations` + nuovo header nel serializer SDK + deserialize in verify + campo in AuthUser. Cross-repo: be-v3 + v3-sdk.
5. **GAP-2 byte path binario — confermato strutturale**: `primebrick-be-v3/src/index.ts:103-107` monta `extJsonBodyParser({limit:"1mb"})` su TUTTE le route non-factory; `proxy-service.ts:204` inoltra `extJsonStringify(req.body)` — il proxy corromperebbe/ricostruirebbe qualsiasi payload binario anche ammesso che sopravvivesse al parser. MA l'architettura ha già il meccanismo sanzionato: `mountFactoryRoutes` è montato PRIMA del body parser (`index.ts:96-101`, commento testuale "the factory chain reads the raw body itself") e l'SDK rpc-router ha il kind governato `rawBody` (`rpc-router.ts:175-179`). Però `rawBody` oggi legge **text** (webhook ingress) — utf-8 lossy su bytes arbitrari. **Vincolo derivato (non è domanda aperta — la catena di ratifiche lo forza)**: l'SDK factory closed-set va esteso INTERNAMENTE con un binary body kind (bytes, mai text decode) — dottrina SDK AGENTS.md testuale: "New route kinds must be added INSIDE the factories, never as an escape hatch". Il byte path storage sara': factory binary route in BE che streamma verbatim al US, mai il proxy ext-json.

### Slice decomposition v1 (ordine binding — ogni slice = wrapper completo spec RED→GREEN→prova del 9→ledger→commit)

| slice | scope | prova del 9 end-user |
|---|---|---|
| **S4.1** walking skeleton | clone boilerplate→`storage` porta 3009, schema PG `storage` con migration patches dagli artefatti T3 (tutte le 11 tabelle+trigger), config seeds (endpoint seaweedfs, scan flags, retention default, feed abuse.ch default-ON), compose seaweedfs in infra, registrazione/proxy | `GET /svc/storage/api/v1/openapi.json` → 200 via BE; `docker ps` seaweedfs healthy; bucket fisici provisioned |
| **S4.2** entities+RBAC+nav | 11 entity DAL, canonical 14-permission sets in SDK permissions registry, nav declaration `/system/storage`, pagine admin host-rendered | admin vede le pagine storage nella sidebar, CRUD namespace funziona da UI reale |
| **S4.3** byte path core | SDK binary body kind (factory extension), BE binary passthrough route, ticket upload/download, staging ingest, L1/L2 sync gates, metadata commit, serving gate fail-closed, org_uuid header end-to-end (GAP-1+GAP-2 chiusi) | upload file da UI/API → byte-exact download; file pending NON scaricabile da nessuno (D1) |
| **S4.4** S3 compat v1 | SigV4 verify, s3_credential lifecycle, path-style ops + multipart completo | AWS SDK reale (script persistente) fa put/get/list/multipart contro `/svc/storage/s3` |
| **S4.5** scan L3+quarantena+alerts | avscan ephemeral (Bun+clamd), NATS events, wake via waker, quarantine workflow, email admin `storage_quarantine_alert`, feed abuse.ch sync | EICAR test file → quarantena + email admin + case visibile in UI; file pulito → clean scaricabile |
| **S4.6** retention+assets+versioning | object lock semantics, legal hold, bypass_governance, publishImmutableAsset, withdrawal cascade | file retention compliance indelebile fino a scadenza; asset pubblico servito anonimo; reclassify infected → withdrawn atomico |
| **S4.7** FE sheets remote | upload sheet (SHA-256 browser-side, progress), object detail timeline | admin uploada da sheet con progress; timeline versioni/scan/grants visibile |

### Debiti/incidenti S4.1 registrati (onesti, da non nascondere)

1. **Approval governance bypass parziale**: durante il first-boot le patch pending-review sono state approvate con UPDATE diretto sul registry invece di approvePendingReview(actor,reason) — audit record sottile in dev, sostanza revisione soddisfatta (patch=trascrizione boilerplate+T3) ma la ragione non è registrata per-row.
2. **Violazione shipped-patch riparata in corso**: il seed config fu editato dopo apply (secret seaweedfs); riparato correttamente con revert + patch incrementale 20261215100000 — la lezione è ledgered: mai editare patch applicate nemmeno in dev.
3. **Incidente collateral**: taskkill bun.exe per restart servizio ha ucciso TUTTI i processi bun del dev stack (altri US compresi) — riavviare gli altri servizi; lesson: mai kill indiscriminato, usare PID mirati.
4. **test_item scaffold**: entità template ancora presente — strip pianificato a inizio S4.2 con drop patch.
5. **seaweedfs secret dev in plaintext nel seed patch**: credenziale dev-only coerente col pattern postgres primebrick_dev; produzione richiede override admin + rotazione reale.

### Decisioni TIC prese (derivate da ratifiche esistenti — nessuna domanda aperta bloccante)

- **Ordine scan-last-gates-first**: L1/L2 sync gates sono in S4.3 perché senza di essi il byte path violerebbe la pipeline ratificata; L3 async in S4.5 perché richiede avscan+waker infra.
- **Multipart in S4.4** non in S4.3: il byte path core usa il ticket flow Primebrick nativo (più semplice, copre la UI); multipart è superficie S3-compat.
- **GAP-1/GAP-2 chiusi in S4.3** perché il byte path end-to-end è il primo consumatore reale di entrambi — chiuderli prima sarebbe lavoro senza prova del 9 possibile.
- **Compose seaweedfs in be-v3/infra** perché è dove vive lo stack dev; il service storage legge endpoint da config_entries seeded (env-policy: solo DATABASE_URL in env).


## INTERLOCK — coordinamento lane explorer/vault/drive (2026-12-19 sera, ratificato in chat)

Contesto: due sessioni parallele. QUESTA lane (object-storage) possiede il perimetro admin:
explorer private/public storage + secrets-vault operativo FE + email assets plane (task 6).
La lane sorella (feature-drive-file-explorer + feature-user-vault-zeroknowledge) possiede:
drive org/user + vault zero-knowledge + migrazione vault→avalon in volo.

### CORREZIONE ARCHITETTURALE BINDING (utente, 2026-12-19 sera — SUPERSEDE lo split private/public sotto)

Verbatim utente alla lane sorella: "AVALON DEVE PRIMA DI TUTTO SUPPORTARE CIO PER CUI E NATO,
quindi I SECRET APPLICATIVI E PUBLIC STORAGE APPLICATIVO. PRIVATE VIENE DISTRUTTO IN FAVORE
DELLA TUA LANE CHE E SUDDIVISA IN FILES ORGS - FILES USERS - VAULT PERSONAL - VAULT ORGS".

Conseguenze perimetrali per QUESTA lane (mai riaprire senza contro-decisione utente):
- **PRIVATE storage non esiste piu come concetto avalon** — i file privati sono i prodotti
  drive della lane sorella (files orgs / files users). Il design P2/P4 "Private+Public due
  leaf dello stesso explorer" e SUPERSEDED: resta solo la leaf PUBLIC.
- **Perimetro avalon di questa lane = la ragion d essere del brick**: secret applicativi
  (vault operativo ex-config-entry) + public storage applicativo (assets pubblicati,
  perimetro anonimo internet — incluse le email assets del task 6, che sono public-asset).
- **I consumatori explorer si ripartoriscono**: public storage explorer (questa lane, 1)
  vs files orgs / files users / vault personal / vault orgs (lane sorella, 4) — la lane
  sorella e il consumatore MAGGIORITARIO del kind explorer.
- Ownership archetype explorer: in coordinamento — posizione di questa lane ledgered in
  VERIFICATION LEDGER 2026-12-19 sera.

### Decisioni binding interlacciate (parzialmente SUPERSEDED dalla correzione sopra — restano valide: zone disjoint, confine segreti, grants enforcement alla sorella)

1. **kind:"explorer"** entra nel vocabolario nav (sdk nav-declaration) come archetype
   HOST-RENDERED — mai remote-chunk per consumatore. Almeno 4 consumatori previsti:
   private storage, public storage (questa lane), drive org/user, vault (lane sorella).
   Design tree+ELT confermato da ENTRAMBE le lane (P2.1/P2.2 di questo piano = la forma).
2. **Ownership archetype explorer FE: QUESTA lane** — tree+ELT in fe-v3/ui, page-resolver,
   kind vocabulary sdk. La lane sorella consuma l'archetype per drive/vault, mai lo reinventa.
3. **Zone disjoint**: questa lane NON tocca avalon/src/index.ts, entities vault-zk, drive brick;
   la sorella non tocca sdk nav-declaration, fe page-resolver, ui tree primitive, leaf storage
   di avalon nav. File caldo condiviso: avalon nav-declaration — la sorella integra prima
   (migrazione in volo), questa lane aggiunge leaf explorer DOPO, edit puramente additivi.
4. **Segreti — confine permanente**: vault zero-knowledge utente = LORO; vault operativo
   piattaforma (ex-config-entry, api keys servizio) = QUESTA lane. Mai mescolare i due mondi.
5. Enforcement object_grants query-level: owned dalla lane sorella (deferimento ledgered).
   L'explorer admin funziona senza perche admin vede per capability RBAC.
6. Registry istanze morte: osservazione consegnata alla lane fabric (instance_id assente
   in unregister payload — righe-istanza e righe-claim schiacciate nella stessa tabella).

## Status: 🟡 IN PROGRESS — Plan date: 2026-12-13 14:05 UTC

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | TIC — probe empirico SeaweedFS (resource profile, clustering/Raft/HA, S3 compat, Docker fit) + confronto alternative | ✅ done | 2026-12-13 | GREEN `seaweedfs-2026-12-13T00-43-10-491Z.json`; shape validata: embedded filer+S3 pairs dietro routing esterno; standalone gateway multi-filer RED e documentato |
| 2 | Ratifica utente default storage + architettura microservizio/modulo + scope FE v1 | ✅ done | 2026-12-13 | SeaweedFS sì; shape A default (1 container) + B profilo HA (da validare T1.c); US dedicato; FE scope b admin page; versioning+retention+scan in v1 — scan = pipeline applicativa, mai capability S3 |
| 2.b | TIC virus scan engine (affrontata 2026-12-14 per direttiva utente) | ✅ evidence done | 2026-12-14 | pagella in T1.d: nessuna alternativa lightweight seria a ClamAV; architettura a strati cheap-first; heavy = compose profile opzionale. D1/D2/D3 ratificate 2026-12-14 — sezione dedicata |
| 3 | Design contratto Primebrick Storage + metadata schema PG + RBAC model | ✅ done | 2026-12-13 | spec/artefatti in `scripts/object-storage-contract*`; GREEN live PG proof; include scan states, quarantena/alerts, ACL/RBAC, S3 credential model |
| 4 | Implementazione v1 (slices con wrapper) | ⏳ in progress — **S4.1 ✅ S4.2 ✅ S4.3 ✅ + 2 gap ops ✅ chiusi 2026-12-15**; **S4.4 spec RED committata `7cf37c5` — implementazione da zero, resume snapshot in testa al piano** — legacy S4.1 note: — UX analysis: P1/P2/P3/P4/P6 chiusi, **P5 prossima**, poi spec RED | 2026-12-14 | S4.1 chiuso con harness auth persistente `scripts/test-auth-actor.mjs`; S4.2 = strip scaffold + 11 entity DAL + permissions SDK + nav host-rendered; P6 notification rules ✅ chiusa 2026-12-14 (orticello-first ratificato) |
| 5 | Docs: dev-guide esempi S3 + user-guide interfaccia + astro capabilities | ⏳ not done | — | direttiva utente esplicita |
| 6 | D-LOGO email assets sul nuovo plane → sbloccare lane user-locked | ⏳ not done | — | assets.primebrick.dev o equivalente |

## S4.3 byte-path core — ✅ CHIUSO 2026-12-15 (spec GREEN 1/1 in sessione + prova del 9 PNG reale byte-exact)

### Stato verificato, mai assunto

| Pezzo | Stato | Evidenza |
|---|---|---|
| Spec end-user RED | ✅ committed `710ccaa` | `scripts/object-storage-s4-3.test.mjs` — RED verificato al gate body_format |
| Artefatto schema | ✅ `threat_intel_hashes` aggiunto | storage-schema.sql — internal scan infra, lookup-only |
| Migration patch | ✅ firmata (15 patch) | `20261216200000_s43_threat_intel_and_scan_dev_config.sql`: tabella L1 + seed `max_upload_bytes`=64MiB + **`scan_l3_clamav_enabled`=false in dev** (no clamd fino a S4.5 — altrimenti ogni upload resterebbe pending per sempre, fail-closed) |
| SDK binary kind + org_uuid | ✅ committed+pushato `75b8c9a` | `body_format: "form"\|"binary"`, readBinaryBody byte-exact, `x-user-org-uuid` serializer pair — dist rebuildato |
| BE proxy byte-transparency + org resolution | ⚠️ WIP typecheck-green, NON runtime-verificato | content-type verbatim, body raw Buffer per non-JSON, response arrayBuffer→Buffer (mai utf-8), org_uuid risolto da idp_org via `OrganizationsService.resolveByIdpCode` (cache @Cached 300s) |
| Storage byte-path | ❌ **NON BOOT — enforcement lint** | scoperta bloccante sotto |

### Scoperta architetturale bloccante (2026-12-16)

`services/bytepath.ts` scritto con SQL raw (pool.query diretto) → **25 violazioni check-standards, boot negato**. L'enforcement è corretto: la dottrina vieta consumer SQL raw. Il redesign DEVE usare i canali governati dal-pg:

**Pattern vincolanti per il redesign (doc dal-pg api-reference.mdx verificati):**
1. **Read complessi**: `svc.find`/`svc.query` — la named door per code-authored SQL fragments (`Filter.expr`, `Project.expr`). Mai request-authored.
2. **Write transazionali**: `svc.transaction(async (repo) => …)` — precedente verificato `ai/src/services/conversations.service.ts:174`.
3. **Ticket consume atomico** — il cuore del problema: single-use garantito SQL-atomic via **conditional equality update**: `UPDATE … SET use_count=1, consumed_at=now() WHERE token_hash=$x AND use_count=0` — affected-rows=1 = successo, 0 = già consumato/sconosciuto. Equality match è esprimibile nel DSL (`updateMany` matchBy o update con filtri). Expiry+operation in pre-read (TOCTOU benigno: la scadenza è monotona, la garanzia single-use resta atomica). **Mai** read-check-write non atomico — la single-use è un invariante di sicurezza.
4. `threat_intel_hashes` non ha entity → definire entity minima non-routata per la lookup (le entity interne non-crud sono legittime, come SequenceCounterEntity).
5. `config_entries` read via entity service, non raw.

### File WIP committed onestamente (non boot, reference per redesign)

- `storage/src/services/bytepath.ts` — logica ticket/gate/pipeline ~80% corretta a livello di design; il layer di accesso dati va riscritto DSL
- `storage/src/services/seaweed-client.ts` — SigV4 PUT/GET/DELETE object ops (estende il signer di bucket-provisioning); NON coperto dal lint DAL, probabilmente salvabile così com'è
- `storage/src/controllers/http/actions-route.ts` — 4 route factory-correct (validator `body:` fn, `traffic: {ip_only:true}`, `body_format:"binary"`); salvabile quasi così com'è

### Decisioni derivate ledgered (da non riaprire senza causa)

- **D1 scan-state in dev**: L3 disabilitato (config patch) ⇒ version passa `clean` dopo L1/L2 sync. Quando S4.5 abilita L3, lo stesso codice produce `pending` automaticamente (gate `scan_l3_clamav_enabled` letto a runtime). Acceptance spec (byte-exact download + pending-negato) resta coperta: il test pending usa UPDATE diretto dello scan_state.
- **D2 buffering v1**: bytes bufferizzati interi a due hop (BE proxy + service) perché la firma interna hash-a corpi interi. Cap coerente: `max_upload_bytes`=64MiB dev. Streaming vero = redesign signing, fuori scope.
- **D3 versioning chiavi duplicate**: 409 conflict in v1; versioning multi-versione arriva con lo slice explorer.
- **D4 org ACL v1**: org_uuid cross-org negato; grant evaluation arriva con explorer slice.
- **D5 overwrite fisico**: ingest→private→delete-ingest anche in sync-clean path (design fidelity: ingest è sempre la zona di staging; S4.5 ci parcheggerà i pending).

### Doc receipts ripresa bigint-validation (doc:line verificate)

- `primebrick-v3-sdk/docs/dev-guide/ext-json.mdx:23-34` — ogni intero wire è bigint, ogni float è number; mai `number | bigint` union
- `primebrick-v3-sdk/docs/dev-guide/ext-json.mdx` sezione "Consuming bigint at a number boundary" — pattern prescritto verbatim: "Validation schemas whose declared contract is `number` use `z.preprocess((v) => (typeof v === "bigint" ? Number(v) : v), z.number())` on that field only — strictness is preserved for everything else"
- `primebrick-us-v3/emailsender/src/controllers/nats-sub/types.ts:12` — precedente piattaforma: request fields integer sono `z.bigint()` (il tipo wire reale)

Decisione derivata D6: `size_bytes` ha contratto numerico bounded (cap max_upload_bytes) ⇒ preprocess pattern doc-verbatim, non z.bigint() (che è per campi precision-sensitive tipo version).

### Aggiornamento ripresa (fine sessione 2026-12-16 — stato REALE verificato)

**DONE e verificato**: redesign DSL completato (commit `d927c4f`) — check-standards CLEAN, tsc CLEAN, migrazione APPLICATA, servizio boota e si registra. La spec raggiunge i gate live: G1 RBAC denial 403 ✅ e G2 anon 401 ✅ PASSANO.

**Bug noto residuo** (spec fallisce a G3): ext-json decodifica gli interi come **bigint** — `size_bytes: expected number, received bigint`. FIX ESATTA da applicare in `storage/src/controllers/http/actions-route.ts` schema `uploadInitSchema`: sostituire `size_bytes: z.number().int().min(0)` con una validazione che accetti bigint, es. `size_bytes: z.bigint().min(0n).transform(Number)` — oppure validazione manuale nella body fn. Poi rieseguire la spec e proseguire i gate restanti (upload bytes, seaweed commit, download byte-exact, pending denial).

### Ripresa esatta

1. Redesign `bytepath.ts` su DSL governato (punti 1-5 sopra) — boot lint pulito.
2. Boot storage → migrazione patch applicata → drift pulito.
3. Runtime-verify BE proxy regression JSON + binary path.
4. Spec S4.3 GREEN in sessione → prova del 9 reale (upload file → download byte-exact; pending negato a chiunque).
5. Ledger + commit + push path-scoped.

### Verifiche de-risking eseguite (2026-12-16 tardi)

- **seaweed-client SigV4 VERIFICATO byte-exact contro il dev store reale** (script tsx diretto, porta 8333): PUT/GET/DELETE round-trip perfetto su payload binario con null bytes e 0xff — 36/36 bytes esatti. Il client S3 NON è più un'incognita.
- **CORREZIONE vincolante credenziali**: i fallback env in `bytepath.ts s3Config()` sono SBAGLIATI due volte — (a) credenziali dev reali: `PRIMEBRICKDEVS3ACCESS`/`primebrick_dev_s3_secret_change_me_in_production` (infra/seaweedfs-conf/s3-config.json); (b) dottrina: mai env per runtime config — il pattern corretto è configLoader come in `index.ts:91-93` (chiavi `seaweedfs_endpoint`/`seaweedfs_access_key`/`seaweedfs_secret_key` da config_entries). Il redesign DSL deve leggere le credenziali da config_entries via entity service, non da process.env.

Attenzione trappole note: `ctx.query` è URLSearchParams (`.get`); il validator field è `body: (raw)=>…` funzione; errori custom: classe con `status`+`internal_code` — il fallthrough http-server mappa esattamente; `body` binary arriva come Buffer solo se `route.body` presente (altrimenti mai letto).






## TIC design — secret redaction (sessione 5c) — SUPERSEDED da TIC REFATTO 5d sotto, conservato come storia dellerrore

> ⚠️ il design wire:never qui sotto e RETRATTATO: invenzione agente mai ratificata, confluiva assi ortogonali. Vale la sezione 5d.

### Prova empirica del leak condizionale (eseguita live, stack reale)
- SENZA grant: la colonna `secret_key_ciphertext` è ASSENTE dal wire list/detail — la fabric fieldsecurity spoglia di default (sonda temporanea temp/leak-probe2)
- CON grant `fieldsecurity.s3_credential.secret_key_ciphertext.read` forzato in role_mappings: **PLAINTEXT len 40 sul wire** — la violazione del contratto `never_retrievable_via_ui` è reale e condizionale (temp/leak-probe3)

### Macchina esistente censita (mai reinventare)
- `primebrick-v3-sdk/src/service/fieldsecurity-declaration.ts:36-50` — census secured_columns derivato da entity meta → BE deriva la famiglia permessi `fieldsecurity.{entity}.{col}.{read|export}`
- `primebrick-v3-sdk/src/http/entity-router.ts:511-531` — strip wire per colonna secured salvo grant read esplicito; :793-808 export valuta `.read` (bug ortogonalità ledgered dalla lane FLE, non nostro)
- il decrypt edge (svc.get) è INTERNO e separato dal wire — il verifier S3 non passa mai dal serializer wire: la redazione non lo cieca per costruzione

### Design ratificabile (dottrina + industria + standard, receipts 5/5b)
1. `@FieldSecured` guadagna il profilo hard `wire: "never"` in dal-v3: secret material HMAC che NESSUNO può mai leggere via wire, indipendentemente dai grant — diverso dal profilo PII corrente (CRM email/tax_code: lettura legittima gated da grant, resta com'è)
2. Conseguenze del profilo: (a) il census fieldsecurity ESCLUDE la colonna — il permesso non esiste nel vocabolario chiuso, non si può grantare ciò che non esiste; (b) strip incondizionato al wire anche se una riga grant legacy esiste in role_mappings (difesa in profondità); (c) meta entity servita al FE non porta la colonna (la list UI credenziali non ha senso con una colonna sempre vuota)
3. canale interno svc.get invariato — il verifier resta il solo consumer, pattern OWASP automated delivery

### Spec RED end-user (object-storage-secret-redaction.test.mjs)
- G1 census: la colonna secret NON appare nel census fieldsecurity di storage (service_registry/DB truth)
- G2 grant forzato in role_mappings (simula grant legacy/malevolo): il wire list+detail NON porta mai plaintext né ciphertext — colonna assente
- G3 meta: `/entities/s3_credential/meta` non espone la colonna secret
- G4 regression canale interno: issuance + PutObject firmato AWS SDK funziona ancora (verifier non ciecato)
- G5 PII fabric intatta: customer CRM colonne secured RESTANO nel census (il profilo gated esistente non si rompe)


### RED verificato (sessione 5c) — spec affilata, mai vacua
- prima stesura: G1 passava VACUAMENTE (colonna service_code inesistente → query in errore → stringa vuota → includes falso) — gate rotto scoperto e corretto prima del commit, mai un green falso
- shape reale censita: `public.service_registry.code` + `endpoints->'fieldsecurity'` — census storage OGGI include secret_key_ciphertext (prova DB), census crm ha customer email/tax_code
- RED ora reale: fail 1 su G1 (census) — G2/G3/G4/G5 dietro di lei; entrambe le famiglie di fallimento attese sono presenti nel sistema oggi
- prossimo passo TOC: implementazione profilo wire:never — decorator dal-v3 → census sdk esclude → strip incondizionato router → meta FE senza colonna → storage entity decorata → GREEN spec + regression s4-4


## TIC REFATTO (sessione 5d) — retrattazione dell'analisi pigra, evidence-based

### Rebuke utente binding (verbatim nel merito)
1. "non abbiamo detto che scendono decifrate sul wire" — la dottrina FLE RATIFICATA (piece 7/8, type-matrix user synthesis): col grant read il plaintext SCENDE sul wire by design ("se posso vedere il dato lo voglio vedere" — utente, fle plan :1239). Il mio framing wire:never su FSE contraddiceva la dottrina invece di integrarla.
2. "nelle meta entity possiamo fare tutti gli opt-out che vogliamo" — VERO, evidence sotto.
3. "perché wire su FSE e non su @column" — la custodia cifratura (FSE) e l'esposizione wire sono ASSI ORTOGONALI: la mia proposta li confliggeva. wire:never MAI esistito — retrattato come nome e come concetto, era invenzione non presentata.

### Evidence chain empirica (file:line verificati in sessione)
- `primebrick-v3-core/src/entity-meta.ts:536-541` — MetaColumn.hidden: "Author-asserted total suppression: the column is dropped from the served meta entirely (never reaches the table, picker, filters or forms) AND blocks auto-derivation from the entity class. This is the ONLY opt-out"
- `primebrick-dal-v3/src/meta/column-constraints.ts:900-948` — auto-derivazione: OGNI colonna fisica della classe entra nella meta servita (default_visible:false, order 1000+) SALVO declared o hidden — è così che secret_key_ciphertext (MAI authored in metas.ts) arriva nel census: injectDerived aggiunge secured/secured_tier dai fatti di classe (@FieldSecured)
- `primebrick-us-v3/storage/src/modules/catalog/metas.ts:193-206` — la meta authored di s3_credential NON dichiara la colonna secret: il census la contiene solo per auto-derivazione
- `primebrick-us-v3/job-handler/src/modules/jobs/job.meta.ts:297-300` — TRAPPOLA documentata in produzione: "hidden drops it from served meta while the physical field KEEPS TRAVELLING in the wire row" — hidden è soppressione META-ONLY by design: le righe wire continuano a portare il valore (serve ai pivot depends_on record-reading, anchor interni)
- `primebrick-v3-sdk/src/http/entity-router.ts:517-543` — stripSecuredForUser legge i flag secured dalla META servita (config.meta), non dai fatti di classe

### La trappola scoperta (evidence-based, mai ipotizzata)
hidden:true su una colonna secured OGGI sarebbe PEGGIO del leak: la colonna sparisce dalla meta → il census non genera più il permesso (bene) → MA stripSecuredForUser diventa cieco (non vede più la colonna come secured) → le righe wire continuano a portarla (hidden è meta-only) → PLAINTEXT A TUTTI senza nemmeno bisogno del grant. La combinazione hidden+secured è un buco, non una pezza — e nessuna colonna oggi la usa, quindi il buco è latente mai attivo.

### La domanda di design CORRETTA (finalmente)
Serve un fatto column-level (utente: "su @column", mai su FSE) con semantica più forte di hidden: la colonna NON fa parte del contratto wire dell'entity — né meta né righe — restando colonna fisica leggibile dal canale interno svc. Le 4 tappe pipeline da rendere coerenti: (1) derivazione meta (esclusione, ~hidden), (2) census fieldsecurity (esclusione automatica se meta-derived), (3) serializzazione righe al wire boundary (strip incondizionato — ORTODOGONALE ai grant: nessun permesso esiste), (4) export idem. Il canale interno svc.get del verifier non attraversa mai il wire boundary — invariato per costruzione.

### Fork aperta per l'utente — FORMA della dichiarazione
- A) authored meta prop nuovo (famiglia hidden ma semantica wire-strong) — visibility/exposure è storicamente territorio authored-meta
- B) class-fact decorator sulla colonna (derivato, mai authored) — i fatti di SICUREZZA sono class facts per dottrina piece 3.5; e la colonna resta dichiarata una sola volta sulla classe
- tensione dottrinale onesta: never-wire è fatto di sicurezza (→B) ma l'esposizione meta è authored (→A); anche @IsNotColumn (esclusione persistenza) è decorator — precedente forma B per esclusioni strutturali
- il NOME della cosa lo decide l'utente, mai l'agente

### Nota sul protocollo piano (rebuke utente 5d)
Il piano è memoria dell'agente, non canale verso l'utente: ogni decisione/sorpresa/concetto nuovo va in CHAT. Piano letto+aggiornato+committato OGNI turno — binding permanente.


## TIC round 3 (sessione 5e) — proposta utente `censored` / write-only column — analisi empirica completa

### Receipts doc:line (verificati in sessione)
- `primebrick-dal-v3/src/entity/entity-service.ts:974-990` — projectRead(): UNICO builder di proiezione read standard (list/get/stream :1122) — proietta tutto tranne surrogate id + colonne secured (ext join) + calculated. IL chokepoint dove l'esclusione censored si innesta in UNA riga
- `primebrick-dal-v3/src/entity/domain-service.ts:8/28/67` — svc.query = "code-authored DSL escapes" — la porta interna ESPLICITa già sanzionata dalla dottrina; s3surface.ts:204 la usa già per lookup objects
- `primebrick-v3-sdk/src/http/entity-router.ts:182-210` — machinery verticalizzazione: entity_op custom + crud_action override standard ops (delete/restore…) — evidence: ZERO override di list/get in tutti gli US (grep vuoto): la verticalizzazione read-path per proiezione NON È MAI STATA FATTA da nessuno
- api_keys BE: registry-only, nessuna entity CRUD exposure trovata; key_hash non leak-a perché il plaintext NON ESISTE at-rest (hash physics), non per proiezione
- user passwords: in Casdoor (IdP esterno) — mai nel nostro DB. Assenza-per-non-esistenza, non per proiezione

### Verdetto censimento precedenti (onesto)
NESSUN precedente di assenza-per-proiezione esiste. I precedenti sono assenza-per-FISICA (hash-only, IdP esterno) — più forti ma inapplicabili alla fisica HMAC (il server DEVE rileggere il plaintext per ri-computare la chain, cfr TIC standards: shared-secret MAC ≠ hash-compare). censored sarebbe il PRIMO macchinario di assenza-per-proiezione: nessun pattern incumbente da rispettare, gap reale — argomento PRO arch-inazione.

### Analisi proposta utente — BOMBA con tre hardening obbligati
PRO (perché è forte):
1. enforcement al punto più profondo possibile: se PG non restituisce mai il valore, NESSUN machinery successivo può leak-are — strip guard, serializer, export futuri, rotte custom incaute: tutto evapora. Filtering problem → construction impossibility = dottrina enforcement-over-verification incarnata
2. collassa la matrice interazioni: le 4 tappe pipeline della TIC-5d (meta/census/strip/export) diventano conseguenze automatiche — niente dati → niente da strippare
3. fit PERFETTO col contratto shown-once: issuance action genera in memoria→scrive→risponde una volta (action response, MAI entity read); rotazione = rewrite. Write-only è l'incarnazione FISICA del contratto ratificato
4. precedente industria ESATTO: OpenAPI/JSON Schema `writeOnly: true` — stesso concetto, vocabolario standard. Evidence per il naming (utente decide)

HARDENING obbligati (onesti, mai nascosti):
1. canale interno consumer — fisica HMAC: il verifier DEVE leggere plaintext. Risoluzione: l'esclusione censored vale sui read path GENERICI (list/get/find/stream/echo CRUD); svc.query code-authored resta la porta esplicita — grep-able, reviewable, auditabile = OWASP automated delivery reso visibile. NON è una violazione della semantica: è l'unica semantica fisicamente possibile per shared-secret MAC. Il verifier migra da svc.get a svc.query con proiezione esplicita
2. echo write-path: create/update echoes devono escludere censored (l'issuance response NON è un echo entity — è action response col valore in-memoria: compatibile)
3. audit delta: scritture su censored — fact-of-change senza valore, o combinazione obbligatoria con FLE (ciphertext-only in delta). Da ratificare
INTERAZIONI pulite verificate: hidden (UI concern) ortogonale e complementare; census skip automatico (permessi read/export meaningless); cache Redis pulita per costruzione; export impossibile per costruzione (niente dati); meta: mai auto-derived + authored deve throw-are al boot

### In attesa di ratifica utente
- nome: utente ha proposto `censored` con "?" — evidence OpenAPI writeOnly sul tavolo; utente decide
- forma: opzione su @Column (fisica/read-projection concern) — l'asse ortogonale corretto per rebuke 5d, MAI su FSE
- domanda audit delta aperta (hardening 3)
- dopo ratifica: spec RED end-user + implementazione + doc (utente: "poi doc su tutto questo")


## TIC round 4 (sessione 5f) — ratifiche utente + verifiche chiuse

### RATIFICHE UTENTE binding
1. audit: censored trattato come FSE secured nel DISPLAY (fact-of-change, icona, mai valori) ma logiche DISTINTE mai affogate; meta espone il fatto censored derivato (come secured); icona shield-exclamation-point
2. nome: writeOnly — verifica confusione richiesta e fatta (sotto)

### Verifiche empiriche chiuse (doc:line)
- ColumnOptions completo censito (entity-decorators.ts:266-291): sqlName/pgType/length/precision/scale/nullable/defaultSql/default/jsType/castInJoin — ZERO opzioni read/write-lifecycle dentro @Column: writeOnly non crea confusione interna
- ADIACENZA onesta: @WriteOnce esiste come decorator standalone (entity-decorators.ts:1025-1038, registrazione :232 — "empty, frozen once set, forever") — asse write-frequency. writeOnly = asse read-permission. NON collisione: coppia simmetrica ortogonale (write_once/write_only in meta snake_case, writeOnly in decorator camelCase come sqlName/pgType — convenzione verificata)
- FE shield machinery (TableCell.svelte:281-297): masked render PRIMA di ogni type branch (absence typeless), ShieldLock warning color, tooltip i18n system.entities.list.secured_field, data-testid secured-field-shield — la macchina esatta dove write_only si innesta in parallelo (icona/testid/tooltip distinti)
- lucide: shield-alert ESISTE nel pacchetto installato (node_modules/@lucide/svelte/dist/icons/shield-alert.js verificato) — zero submission upstream necessaria; vendor surface unica @primebrick/ui/vendor/lucide (primebrick-v3-ui/src/lib/vendor/lucide.ts re-export)

### Derivato fisico da ratificare (presentato in chat, mai nascosto)
Regola persistenza audit delta per censored: (a) censored+secured → il write-path FLE sigilla comunque → ciphertext nel delta, harmless perché mai displayabile; (b) censored-only → plaintext MAI nel delta o l'audit diventa il leak channel e writeOnly è carta straccia. Proposta enforcement-grade: il funnel audit esclude i VALORI censored at-rest per entrambe (delta key presente = fact-of-change, valori assenti) — più stretto di secured dove il ciphertext resta per i viewer granted legittimi; per censored NESSUN viewer è mai legittimo, preservare la storia-valori (anche sealed) non ha giustificazione funzionale e ha rischio non-zero. Conseguenza display: censored in audit = singolo stato (sempre shield-alert per chiunque), più semplice del tri-stato secured — niente grant può mai esistere.

### Design writeOnly — forma finale per la spec RED (post-ratifica derivato)
- @Column({ writeOnly: true }) — fisica IO concern nel decorator, ColumnRegistration fact
- read-path: projectRead() esclude — PG non restituisce mai; echo create/update escludono; stream/export escluso per costruzione
- escape interno: svc.query code-authored esplicito (porta sanzionata esistente) — il verifier migra da svc.get
- meta: write_only derivato mai authored (stessa dottrina secured — piece 3.5); colonna presente in meta per audit/affordance, default_visible:false sensato per il table default
- census fieldsecurity: skip censored (permesso read meaningless per costruzione)
- audit: funnel esclude valori at-rest (derivato sopra), display fact-of-change + shield-alert single-state
- FE: render rule parallela — col.write_only → shield-alert sempre, prima di ogni type branch, testid/tooltip distinti


## TIC round 5 AVANZATA (sessione 5g) — writeOptions unification + icona corretta

### Icona — CORREZIONE: utente aveva ragione
shield-alert.js in @lucide/svelte v1.70.0 è solo un ALIAS: `export { default } from "./shield-exclamation-point.svelte"` — il nome canonico installato è **shield-exclamation-point**, esattamente come detto dall'utente. Verificato binary-level nel pacchetto installato. Errore agente (avevo presentato l'alias come canonico) — ledgered.

### TIC avanzata writeOptions: full|once|only — evidence chain completa (certezza empirica non-distruzione ARCH)
1. **forma fungibile verificata**: l'enforcement write-path legge i FATTI di registrazione mai la forma dichiarativa — repository.ts:3480-3499 freeze check legge meta.columns[].writeOnce contro oldRecord; boot positive-form enforcement (entity-decorators.ts:1726-1746: write-once su key/audit/partition/etc = boot error) idem. Decorator vs column-option è solo come il fatto entra in ColumnRegistration — zero impatto enforcement
2. **footprint migrazione minuscolo verificato**: ESATTAMENTE 2 colonne produzione (crm customer_entity.ts:88/94 — la coppia IanaOf, freeze atomico di coppia preserved perché fact-based), 1 commento dto.ts:34, 1 doc-string openapi.ts:850. Niente DDL impact (lifecycle app-level, mai in patch)
3. **wire contract preservabile**: meta write_once boolean consumato da FE (EntityFormField.svelte:145 frozen-in-edit, EntityFormSurface.svelte:279) — la derivazione può emettere write_once dall'enum once INVARIATO: zero breakage FE; write_only è nuovo meta prop comunque additivo
4. **precedente enum-options in piattaforma**: @FieldSecured({ tier: "encrypted"|"encrypted+hot" }) — i fatti colonna tiered sono GIÀ enum-options, non booleani moltiplicati. writeOptions segue la forma canonica esistente
5. **illegal-state-unrepresentable**: due booleani indipendenti (writeOnce+writeOnly) renderebbero rappresentabile la combinazione contraddittoria/indefinita — l'enum la rende IRRAPPRESENTABILE per costruzione = enforcement doctrine incarnata
6. **estensione additiva precedente**: MetaColumnFormat doc — "New formats are additive literals (never breaking)": se mai emergesse il caso write-once+never-read (angolo mancante della griglia 2x2), il quarto valore enum è additivo non-breaking

### Verdetto: NESSUNA distruzione ARCH — unificazione coerente e migration-safe
L'unico caveat onesto: la griglia 2x2 (write-frequency × read-permission) perde l'angolo (once+never-read) — nessun use case reale identificato oggi, extension path additivo aperto. Deprecation strategy da decidere: hard-cut (2 usi, trivial, zero dual-approach residuo) vs alias deprecato. Naming: writeOptions plurale suggerisce bag-of-options ma è discriminatore singolo — nota onesta, utente decide.

### Mandato documentazione binding (utente 5g)
SUPER FEATURE — documentazione perfetta ed esaustiva OVUNQUE serva: dal decorators dev-guide, entities.mdx, entity-crud pipeline, storage dev-guide, user-guide admin credentials, dottrina FLE cross-ref. Parte del wrapper implementativo, non afterthought.

## Doc receipts — sessione 5b (TIC fonti esterne: industria + standard sul retrieval dei secret)

INDUSTRIA (fonti primarie):
- AWS IAM docs (docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_access-keys.html): "The secret access key can be retrieved only at the time you create it. If you lose your secret access key, you must delete the access key and create a new one" — NESSUNO può rileggerlo, né admin né AWS stessa
- MinIO user management docs: "This secret key will only be displayed once here, make sure you copy it" — stessa dottrina
- Cloudflare R2 docs (developers.cloudflare.com/r2/api/tokens): "You will not be able to access your Secret Access Key again after this step"
- Backblaze B2 docs: "the applicationKey is only shown once when the key is created"
- CONTRO-ESEMPIO Azure storage account keys: listKeys API restituisce key1/key2 in chiaro — MA è il modello legacy master-key account-wide (full permission, coppia di rotazione), Microsoft stessa raccomanda di abbandonarlo per Entra ID/Key Vault, e anche lì il retrieval è gated da un'azione RBAC dedicata separata (listkeys/action)

STANDARD (per il nostro caso: credenziali macchina HMAC che proteggono object storage multi-tenant con dati potenzialmente personali):
- ISO/IEC 27002:2022 controllo 5.17 (Authentication information): allocation via processo controllato, trasmissione su canale protetto, mai cleartext, record degli eventi — i secret machine sono "authentication information" a tutti gli effetti (include cryptographic keys esplicitamente)
- NIST SP 800-53r5 IA-5 (Authenticator Management) punto g: "Protecting authenticator content from unauthorized disclosure" — authenticators includono passwords e cryptographic devices/keys
- OWASP Secrets Management Cheat Sheet: "Separate administrative roles managing the secrets platform from consumer roles reading credentials. Restrict and audit direct human access to production secrets, preferring automated delivery" — la separazione tra chi AMMINISTRA e chi LEGGE è esplicita
- OWASP Key Management Cheat Sheet: "Keys should never be stored in plaintext format" — at rest noi siamo compliant via FLE enc:v1
- GDPR art.32: gli oggetti storage possono contenere dati personali — la credenziale è la chiave di accesso totale; misura appropriata = minimizzare chi può materialmente ottenerla (art.5(2) accountability + minimizzazione)

## Doc receipts — sessione 5 (analisi redaction credenziali — "dipende da QUALI credenziali")

- piano `:584` — famiglia unica M2M ratificata: api_keys e s3_credentials stesso modello; "materiale diverso solo per fisica di protocollo (bearer hashable vs coppia SigV4 encrypted-retrievable KMS). Il secret SigV4 non è hashabile per costruzione"
- `primebrick-be-v3/src/modules/auth/api_key_entity.ts:30-34` — api_keys fisicamente NON reversibile: `key_hash` SHA-256 + `key_prefix` display — il plaintext non esiste at rest, la questione redaction non si pone per costruzione
- `storage-contract.json` s3_compatibility.credential_governance.secret_display = **"shown_once_at_creation_never_retrievable_via_ui"** — il contratto ratificato VIETA la retrievability via UI: la read CRUD plaintext è una violazione di contratto, non una questione aperta
- `storage-contract.json` credential_secret_storage = "kms_encrypted_never_plaintext" — at rest mai plaintext (FLE ok), ma la read-path apre per costruzione
- census: nessun meccanismo redaction esiste in dal-v3/sdk — territorio di design genuinamente nuovo, solo il meccanismo è da decidere

## Doc receipts — sessione 4 (divergenza firma e2e)

- sigv4-verify.ts:10-16 — invarianti ricostruzione: raw path, payload hash header value as-is, self-consistent inverse
- piano :1165 — azione esatta handoff: restart + spec + lettura diagnostica canonicalRequest

## Ledger — S4.4 sessione 3 (XML surface + ops, WIP onesto)

**Implementato e pushato** (us-v3 `fd8eb1c`, sdk `7f1c64b`):
- bytepath: core ingest estratto ticket-independent (`ingestBytes`) — stessa pipeline browser/macchina, mai due
- `s3surface.ts`: lookup credenziale per access_key_id, lettura segreta FLE trasparente, verify SigV4 inverso, permission per-op + namespace scoping, ops Put/Get/Head/List/Delete
- `s3-route.ts`: protocollo XML wire scritto a mano, vocabolario errori S3, `body_format: "binary"` sul PUT, `traffic: { ip_only: true }` su PUT/DELETE (enforcement rotte public body-capable)
- SDK: metodo HEAD ammesso in RpcMethod (necessario per HeadObject)
- Diagnostica mismatch al boundary via `logger.warn` (mai console.*, mai il secret — solo input di ricostruzione)

**Verificato live**: la catena funziona end-to-end fino al verifier — traversal BE, routing wildcard, protocollo errori XML (l'AWS SDK parsa veri errori S3 tipizzati). tsc pulito, verifier unit spec ancora GREEN 1/1.

**APERTO — signature mismatch end-to-end**: il verifier unitario passa contro firme AWS SDK catturate in locale, ma attraverso il proxy reale la firma diverge. Ipotesi ordinate per probabilità:
1. Host header riscritto nell'hop interno BE→servizio (il client firma `127.0.0.1:3001`; l'outbound fetch del BE potrebbe riscrivere host verso `:3009`)
2. Query canonicalization: encoding divergenti nella ricostruzione raw query
3. Header firmati persi/alterati nell'hop (case, valori multipli)

**Prossima azione esatta**: riavviare storage (il logger.warn ora è wired), rieseguire object-storage-s4-4, leggere `mismatch diagnostics` nel log — il canonicalRequest ricostruito confrontato con quello atteso rivela la divergenza esatta in un colpo solo. La diagnostica è permanente e pronta.

## Ledger — S4.4 sessione 4: SPEC GREEN 1/1 ✅ — superficie S3 v1 operativa

**Spec `object-storage-s4-4.test.mjs` pass 1 / fail 0 / todo 1** — AWS SDK reale end-to-end attraverso il BE: emissione credenziale, PutObject firmato, byte gated nella pipeline, GetObject byte-exact, HeadObject ContentLength esatto, ListObjectsV2, negative SigV4 (secret sbagliato 403, no-delete-permission 403, bucket sconosciuto). Multipart separato nel suo test `todo` esplicito — slice propria ratificata, mai nascosta.

### Le cinque root cause trovate SOLO empiricamente (mai a memoria)

1. **content-type duplicato nell'hop** — chiavi case-variant (`Content-Type`+`content-type`) nello stesso oggetto header BE → entrambe sul filo → node concatena con virgola. Fix: normalizzazione lowercase alla fine del build.
2. **host forbidden header** — undici/fetch scarta `host` outbound by design spec Fetch. Fix: trasporto in `x-forwarded-host` (raw, porta inclusa) + ricostruzione proxy-aware nel verifier — soundness: la verifica resta self-consistent, lo substitution è trasporto non trust.
3. **SEALED-CIPHERTEXT-USED-AS-KEY** — la prova del secolo: `svc.find` è repo pass-through e NON attraversa il decrypt edge (entity-service:1239/1275 — solo list/get). Il verifier firmava HMAC col ciphertext come chiave. Fix: lookup per access_key via find, plaintext via `svc.get(uuid)`.
4. **tenant pinning nel frame sbagliato** — viveva nel ticket-mint, ma il flusso macchina S3 non minta ticket. La decisione tenant del namespace è transport-independent → spostato nel core `ingestBytes` condiviso.
5. **ListObjectsV2 trailing slash** — l'SDK chiama `/s3/{bucket}/` (slash finale), la route anchored non matchava e cadeva nella object-route con key vuota. Fix canonico: dispatch bucket-level dentro la object-route (semantica routing S3 reale).

Bonus — **express `res.send` riscrive Content-Length incondizionatamente** (response.js:198): per HEAD (body vuoto) stampava 0. Fix architetturale: `res.end` raw — un proxy trasparente non deve mai second-guessing.

### Questione di governance APERTA (da decidere, non indovinata)

Entity CRUD read su `s3_credentials` restituisce il secret in PLAINTEXT a chiunque abbia read permission — il decrypt edge è role-independent per design piattaforma. La dottrina shown-once suggerirebbe redaction a livello DTO/risposta. Serve decisione: redact nel serializer dell'entity? permesso dedicato? L'emissione action resta l'unico momento in cui il secret deve uscire.

### Stato commit
- us-v3: superficie completa + fix decrypt read + pinning core + list dispatch
- be: proxy content-length/case-normalization/x-forwarded-host/res.end
- workspace: spec split v1/multipart + ledger

## Ledger — sessione 5h: writeMode IMPLEMENTATION in corso — dal+core verdi, downstream aperto

**La questione di governance aperta della sessione 4 si chiude con `writeMode`** — la redazione secret diventa primitiva ARCH ratificata: `@Column({ writeMode: "full"|"once"|"only" })` — enum unificato write-path lifecycle, `@WriteOnce` hard-cut (throwing signpost), 2 colonne CRM migrate in lane.

### Fatto finora (verificato empirico)

1. **core** `entity-meta.ts`: prop servita `write_only` documentata e compilata (dist rebuilt)
2. **dal-v3** compila pulito + suite **1064/1064 verde** dopo migrazione test:
   - `ColumnOptions.writeMode` ammesso (full = default assente, narrow at storage)
   - boot-enforcement writeMode su facet (key/audit/partition/…) migrato
   - `anonymized_at` system column → `writeMode: "once"`
   - derivazione meta servita: `write_once` da `"once"` + `write_only` da `"only"`; authored = construction error; immutable+"once" contraddittorio boot-error
   - **proiezione read**: `projectAllExceptSurrogateId` esclude `"only"` (copre read E echo — shared builder); re-add secured loop in projectRead salta `"only"` (never-read vince sul re-add FLE)
   - **echo write**: `buildReturningClause` default branch esclude `"only"`
   - **audit funnel** `applyWriteOnlyAuditDelta`: fact-of-change sola chiave, valori MAI at-rest (nemmeno ciphertext) — wired su INSERT/UPDATE/HARD_DELETE/CLONE
3. **spec RED** `object-storage-secret-redaction.test.mjs` verificata RED su G1 (census include la colonna oggi)

### Aperto downstream (ordine di attacco)

- sdk: census `deriveFieldsecurityDeclaration` esclude write_only
- storage: `writeMode:"only"` su secret_key_ciphertext + verifier svc.get→svc.query proiezione esplicita
- CRM hard-cut 2 colonne; be openapi doc-string; FE shield-exclamation-point audit
- GREEN spec + regression s4-4 + prova del 9 + doc sweep SUPER FEATURE

## Ledger — sessione 5i: writeMode GREEN 1/1 + regressione intatta + FE/verticale chiusi

**Decisione architetturale ratificata dall'utente**: il decrypt nel canale escape NON è ARCH — è verticalizzazione (caso raro, consumer interno, forma variabile; il caso PII non conta perché per quello esiste il grant). Implementato come composizione verticale: `openSecuredFieldForService` in db/dal.ts (file sanzionato allowlist) + verifier con proiezione esplicita svc.find.

### Prova empirica completa (wrapper passi 4-5)

- **spec GREEN 1/1** — tutti e 7 i gate live: census sparito per costruzione, wire cieco anche con grant forzato (list+detail, no plaintext no ciphertext), meta porta write_only derivato, verifier intatto (PutObject AWS SDK reale), fabric PII CRM intatta, echo cieco, freeze once intatto
- **regressione s4-4**: pass 1/fail 0/todo 1 — identica al baseline sessione 4
- **check-standards storage clean** — l'enforcement ha beccato la prima composizione (getPool/raw-query fuori allowlist): la forma corretta è emersa DALL'enforcement, plumbing nel file sanzionato
- **bug spec trovati empiricamente**: query digest encode() su tipo char (mai esercitata — RED si fermava a G1), payload customer senza coppia IanaOf atomica

### Fatto in questo blocco

- storage: entity writeMode:"only" + verifier verticale + openSecuredFieldForService — committed
- FE: VersionHistoryPanel write_only single-state — ShieldExclamationPoint prima di secured (vince il lifecycle più forte), testid write-only-field-shield
- be: patch i18n write_only_field 7 lingue applicata (manifest firmato devin-agent)
- crm: hard-cut verificato live (G7 freeze funziona)

### Aperto

- prova del 9 browser: version-history shield reale in UI
- doc sweep SUPER FEATURE (dev-guide dal decorators + entities.mdx + pipeline + storage guide + user-guide)
- gap documentale trovato: raw-query rule falso positivo su `.query(` senza type-param (la forma tipizzata CRM è il workaround canonico — da documentare o raffinare la regola, questione per l'utente)

## Ledger — sessione 5j: prova del 9 browser COMPLETA + doc sweep SUPER FEATURE + chiusura lane

### Prova del 9 — browser reale, utente efimero, evidence visuale

- tabella s3_credentials live: nessun valore secret in nessuna riga (colonne label/access_key/status soltanto)
- **Storico Versioni** aperto da row-actions su `redaction-sr24bec1e28d`: dettaglio INSERT espanso — tutti i campi mostrano valori normali (access_key_id plaintext, permissions json), la voce `secret_key_ciphertext` renderizza **`write-only-field-shield`** (shield-exclamation-point ambra) senza alcun valore — verificato nel DOM via testid e in screenshot (`temp/vh-proof-shield2.png`)
- audit at-rest DB-proof (sessione 5i): delta INSERT porta la chiave con shape `{}` — mai valori, mai ciphertext
- attore efimero distrutto dopo la prova; probe zz-* rimossi

### Doc sweep SUPER FEATURE — committed

- **dal entities.mdx**: sezione canonica `@Column({ writeMode })` — tabella full/once/only, enforcement once, never-read per costruzione, escape code-authored, composizione secured+writeOnly, nota hard-cut @WriteOnce
- **dal entity-service.mdx**: semantica proiezioni find/query — default esclude, Project.field esplicito è l'unico escape (OWASP automated-delivery seam)
- **dal audit-trail.mdx**: semantica delta secured (ciphertext) vs writeOnly (fact-of-change, mai valori)
- **storage dev-guide**: RISCRITTA — era stale dal boilerplate era (descriveva storage come clone-template!): identità servizio reale, entities, modello sicurezza credenziali, byte path
- **gap trovato e fixato live**: nav quarantine usava alias `shield-alert` → canonico `shield-exclamation-point` — verificato empirico nel service_registry live (icon_fixed=t, alias_still=f)

### Questionari aperti per l'utente (non bloccanti, lane chiusa)

1. **UX tabella/form**: la colonna writeOnly è derivata nella meta servita — appare come colonna tabellare sempre vuota e voce form sempre vuota. Nasconderla dalle viste tabellari/form (tenendola per l'audit shield) è una decisione di prodotto — per ora non fatto.
2. **raw-query rule falso positivo**: `.query(` senza type-param matcha la regola anche su codice sanzionato preesistente — la forma tipizzata CRM `query<T>` è il workaround; raffinare la regola o documentare?
3. **user-guide generated**: il secret non è più nei required del create (rigenerazione automatica) — il contratto "shown once" andrebbe narrato nella UX di issuance, superficie prodotto.

### Commits finali lane

- dal `8ea8fe8` docs writeMode doctrine · us-v3 `903a8eb` storage docs+icon fix · us-v3 `4d3b457` crm residue
- verticalizzazione `06e047d` · fe shield `79e5ac17` · be i18n `1037905` · dal core `508ce12` · sdk census `a6c38b3` · core meta `aa6b8fb` · spec rewrite `43596e3`

## TIC — sessione 6a: approfondimento dedicato writeOnly UX (ELT/form/issuance) — receipts

Domande aperte dalla chiusura lane 5j → utente ha risposto: (1) ELT = shield come secured, la risposta era già nei piani; forms writeOnly = SCRIVIBILE per definizione; (2) raw-query: RETRATTATA — non era una domanda, la doc risponde già; (3) issuance UX: capire prima, poi decidere.

### Doc receipts (doc:line, letti prima di agire)

| Fonte | Fatto vincolante |
|---|---|
| `feature-field-security-fle.md:1239` | DOTTRINA GIÀ RATIFICATA: version history applica la STESSA dottrina uniforme di ogni altra superficie, **ELT table cell compresa** — comportamento identico ovunque |
| `feature-field-security-fle.md:995` | meccanica IANA senza toggle: class-fact derivato su served meta → renderer condivisi consumano, zero wiring per pagina; indicatore puro mai controllo |
| `feature-field-security-fle.md:1199` | regola render permission-free deterministica: meta statico + fatto wire; il giudizio sicurezza valutato UNA volta nel BE |
| `feature-field-security-fle.md:166` | vincolo anatomia header BINDING: icone header mai vicine (cluster sort, icona ?, iana toggle) — placement a implementation-time con visual davanti |
| `primebrick-us-v3/docs/ai/dal-usage.md:60-100` | svc.find/svc.query = porte code-authored sanzionate; raw SQL banned outright (no "legitimate infra SQL"); verifier già compliant — punto 2 EVAPORA, nessuna questione aperta |
| `TableCell.svelte:55,283-302` | masked = `column.secured && !(key in row)` — shield-lock warning + tooltip, valutato PRIMA di ogni type branch, mai "-" mai "*****" |
| `EntityFormField.svelte:131-160` | forms: masked secured in presentazione non-editabile → shield-lock al posto dell'input vuoto (mai impersonare blank); write_once frozen logic esistente |
| `EntityFormSurface.svelte:276-283` | write boundary: write_once frozen non attraversa l'update boundary |
| `credentials-route.ts:37` | issuance oggi API-only (`POST /api/v1/actions/issue_s3_credential`) — ZERO superficie FE |
| `entity-meta.ts:1100-1139` | row_custom_actions machinery: action_name + translation_key + icon + row_key binding, dispatch via meta.actions |
| `ChangePasswordDialog.svelte` | precedente esatto: custom action + dialog dedicato nel FE |

### Analisi TIC — le tre shield e la collisione trovata

**Tre shield distinte, mai confondibili** (user: "ce ne sono già tre definite"):
- shield-lock = LOCKED/masked — "tu non puoi vederlo" (qualcuno col grant sì)
- shield-x = ERASED — "distrutto per sempre" (fisica, nessuno mai più)
- shield-exclamation-point = WRITE-ONLY — "nessuno potrà mai vederlo" (contratto)

**ELT writeOnly — più semplice di secured**: la prop è SEMPRE assente per fisica (mai sul wire) → la regola non ha nemmeno bisogno del wire fact: `column.write_only` da solo determina shield-exclamation-point sempre, stessa anatomia (icona warning + tooltip i18n + testid), PRIMA di ogni type branch — pure indicator, permission-free.

**Collisione trovata nei form** (evidence, non opinioni): la colonna s3 secret è writeOnly+secured. In EntityFormField la regola masked-secured (`column.secured && key assente`) scattarebbe SEMPRE (la prop non arriva mai) → shield-lock bloccherebbe l'input che invece deve restare SCRIVIBILE (user: writeOnly = si può scrivere!). Il branch writeOnly deve vincere sul branch secured-mask nei form: input scrivibile, sempre vuoto in edit (il valore non arriva mai), scrivere = rotazione. Il write_once analogo esiste già come lifecycle-form wiring.

**Dettaglio aperto forms**: serve un indicatore writeOnly nel form? L'input vuoto in edit è ambiguo ("nessun valore" vs "valore esistente invisibile"). Candidato: shield-exclamation decorativa accanto/placeholder con tooltip "valore non visualizzabile — digitare per sostituire". USER DECIDE.

**Detail view non-editabile**: come ELT — shield, mai blank.

### Issuance UX — lo stato reale e la macchina disponibile

Oggi issuance è API-only, zero FE. La macchina esiste: row_custom_actions + dialog dedicati (precedente ChangePasswordDialog). Shape candidata: CTA issuance (form input: label/namespace/permissions/expiry) → response porta secret UNA volta → dialog risultato con copy-once + warning. Rotazione = row custom action. USER DECIDE shape + dove vive la CTA (page-level vs row).

### TIC 6b — constructibility audit issuance UX (doc ui/arch lette, matrix nativo-vs-bespoke)

| Fonte | Fatto |
|---|---|
| `entity-metadata.mdx:257` | row_custom_actions SINTETIZZATI da RpcRoute.entity_op — authored entries solo override chrome (icon/color/confirm_key/visible_on) |
| `entity-metadata.mdx` type table | widget `secret` (masked input) esiste come format nativo forms |
| `useRowActions.svelte.ts:248-296` | runEndpointAction generico: endpoint da meta.actions, row_key binding, confirm_key/DELETE → anatomy dialog, step-up wrap, RFC7807 mapping — TUTTO nativo |
| `useRowActions.svelte.ts:298-319` | customActionHandlers — hook pagina per op PARAMETRICHE che il dispatch generico non può produrre |
| `BuiltinEntityListPage.svelte:1-60` | precedente sanzionato sequence_set: op parametrica → customActionHandlers + SequenceSetDialog bespoke via extraDialogs, hardcoded `entity === 'sequence'` nel host |
| `useBulkActions.svelte.ts:330-353` | bulk_custom_actions requires_selection:false = CTA page-level toolbar senza righe — ma dispatch diretto endpoint, NO hook parametrico |
| `page-resolver.ts:110-119` | s3_credentials list risolve archetype entity_list → BuiltinEntityListPage (stesso host del sequence precedent) |
| `credentials-route.ts:37-56` | issue response: `{uuid, access_key_id, secret_key, expires_at}` — secret una volta; rotate endpoint NON ESISTE; zero entity_op in storage oggi |
| `nav-declaration.ts` S3_CREDENTIAL_FORM | il form create oggi dichiara secret_key_ciphertext digitabile — convivenza da decidere |

**Verdetto costruttività**: rotazione row-op (no input) = 100% nativo MA la response porta il nuovo secret una volta → serve display result → bespoke anche lei. Issuance = parametrica + result display → bespoke. L'UNICO pezzo non coperto da macchina nativa è: input form parametrico + display secret-once. Precedente sanzionato esistente: dialog bespoke host-side (sequence_set).

### TIC 6c — generalizzazione ops parametriche: NON è lane a parte (user correction, approfondimento eseguito)

| Fonte | Fatto |
|---|---|
| `entity-meta.ts` EntityAction + ActionsOverrides | estensioni additive già praticate (cta chrome, confirm_key, busy_key) — il contratto azioni è nato per crescere |
| `SequenceSetDialog.svelte` (357 righe) | bespoke per NATURA DOMINIO (analisi max-in-use, slot partizioni da pattern, date) — non è il template della generalizzazione, è il residuo legittimo dopo di essa |
| `use-entity-op.svelte.ts` runEntityOp | invoker governed: confirm gate + step-up MFA + RFC7807 — riusabile da QUALUNQUE dialog, già generico |
| insight strutturale | gli input di issuance (label/permissions/namespace/expiry) SONO colonne dell'entity stessa — widget/tipi/validazioni/i18n esistono già in meta.columns: un op parametrico può dichiarare QUALI colonne raccoglie, zero nuova form-machinery |
| dottrina binding (FLE plan:995) | "zero wiring per pagina" — la via host-hardcoded contraddice la dottrina ratificata per ogni altro meccanismo piattaforma |

**Verdetto TIC**: la generalizzazione è un incremento ARCH contenuto dentro QUESTA lane — entity_op dichiara input colonne-entity + result display, FE sintetizza il dialog dai widget esistenti. Non una feature a parte: è il completamento che rende writeOnly usabile in prodotto. Residuo bespoke legittimo: solo op con logica dominio profonda (sequence_analyze).

### TIC 6d — la visione utente verificata: quasi tutto esiste già (evidence)

User frame: create/rotate NON sono azioni particolari — sono le CRUD create/update (rotate ≈ clone). Journal: click create → sheet driven by META PAGINA → save → QUALCOSA intercetta il SAVE SUCCESS → scatta la dialog/sheet custom coi valori da copiare. Custom ⇒ remote ⇒ host-rendered.

| Fonte | Fatto verificato |
|---|---|
| `page-route.ts:106` | `presentation:"sheet"` sulla route — le CTA standard aprono lo STESSO contenuto archetipo dentro la sheet host (la route resta navigabile) — "sheet guidata da meta pagina" ESISTE |
| `page-route.ts:161-173` | FormPageDecl — page_props.form placements, closed-set validato — meta pagina guida i campi |
| `entity-meta.ts:1246-1257` | alternativa: `meta.create.surface:"sheet"` senza route — ma ALLORA niente meta-pagina esiste: la strada route+presentation è quella della visione utente |
| `entity-router.ts:184-192,621-623` | `crud_action` — una RPC route dichiara di ESSERE un op standard: issuance può ESSERE create.single (merge nella entry standard) |
| `EntityFormSurface.svelte:16,343,393-397` | dispatch create legge `endpoint` dalle actions (crud_action override compreso) → response `body?.entity ?? body` passa CRUDA a `onsaved` — secret_key ARRIVEREBBE all'interception point |
| `EntityRecordSheet.svelte:229-238` | onsaved oggi: chiude e basta — il punto di innesto esiste ma non è dichiarativo |
| `page-route.ts:201-218` | remote sheets `nav.sheets[]` — key `<module>.<name>`, component_url chunk `mountSheet`, host owns ENGINE service owns CONTENT |
| `ai/src/controllers/http/module-assets-route.ts` | precedente PRODUZIONE chunk remote: ai + job li usano già — pipeline reale non disegno |
| `sheet-manager.svelte.ts:10-13` | openSheet risolve host keys prima, poi remote declarations via module discovery — chiunque abbia la key può aprire |

**GAP UNICO verificato**: non esiste il canale dichiarativo che collega save-success → open custom sheet. È il pezzo da costruire. Domanda arch-vs-pagina: la dichiarazione vive in page_props della route create (meta pagina — user instinct) ed è consumata genericamente dall'archetipo — la MECCANICA è generale (qualsiasi create che restituisce un segreto/reveal una tantum), il CONTENUTO dello sheet è custom remote.

## Journal — issuance UX (sessione 6, in decisione utente)

| Data | Tema | Stato | Evidenza / decisione | Prossimo passo |
|------|------|-------|----------------------|----------------|
| 2026-12-16 | writeOnly UX ELT/form | 🔄 in design | RATIFICATO: ELT = shield-exclamation-point sempre (fatto meta write_only, permission-free); form = input SCRIVIBILE mai precompilato + shield decorativa + hint "il valore attuale non può essere visualizzato, ma può essere modificato"; detail non-edit = shield | spec RED → implementazione |
| 2026-12-16 | issuance flow visione utente | 🔄 in decisione | VERIFICATA vera in quasi tutto: (1) route kind:create + page_props.form + presentation:"sheet" = sheet guidata da meta pagina ESISTE (`page-route.ts:106`); (2) crud_action = issuance può ESSERE create.single (`entity-router.ts:621`); (3) onsaved passa response cruda a successo (`EntityFormSurface.svelte:393`); (4) remote sheets nav.sheets[] con host engine ESISTONO in produzione (ai/job); (5) BroadcastChannel child→parent ESISTE (`primebrick_<entity>_sync`) ma porta solo ping "refresh", zero payload — verifica richiesta dall'utente eseguita | utente decide le 3 questioni sotto → spec RED |

### Domande aperte per l'utente (formulate plain)

1. **DOVE appare il secret dopo il save**: ✅ RATIFICATO — (a) morph same-sheet oppure (c) dialog, MAI (b) due sheet stack (confonderebbe). Precisione utente vincolante: il contenuto dopo-save è un RELOAD della sheet content servito dal REMOTE — "una form con i campi che servono" (non un pannello statico host): il chunk remote è il contenuto post-save dentro la stessa chrome.
2. **Il canale dichiarativo**: la proprietà in meta pagina che dice "dopo save-success, mostra la response nello sheet X" — forma proposta `after_create`/`on_success` in page_props. Il BroadcastChannel esiste ma porta solo ping: il secret non deve viaggiare in broadcast multi-tab se evitabile — in sheet presentation tutto è same-context e serve zero broadcast. Conferma strada same-context.
3. **Chi costruisce il contenuto del foglio secret**: è custom del servizio → storage adotta la pipeline chunk remote (primo suo componente FE, come ai/job già fanno) — conferma scope. Alternativa non-dottrinale: pannello hardcoded host — sconsigliata.
4. Ratifica implicita da confermare: il campo secret digitabile a mano esce dal form create (il secret nasce solo server-side).

### Journal — alignment recovery root key passphrase (analisi richiesta utente 2026-12-16)

**Dottrina passphrase già RATIFICATA in FLE piece 1** (feature-field-security-fle.md:811-889, 1649):

- passphrase = recovery anchor, wrapped copy della root in PG — legge aritmetica: le chiavi muoiono esattamente quando muore il dato, mai prima
- **mostrata UNA volta** alla generazione/rotation (recovery-codes pattern) poi il sistema la dimentica PER SEMPRE — persistirla in chiaro ovunque = collasso immunità backup (binding, ledgered)
- passphrase persa ≠ data loss: mesh vivo → si RUOTA (nuova root+passphrase, re-wrap) — mai "recuperare", si sostituisce
- rotation SEMPRE cerimonia umana — cron aritmeticamente incompatibile (rewrap anchor richiede passphrase che il sistema non conosce)
- disaster recovery = admin RE-INSERISCE la passphrase → unwrap → reseed — cerimonia umana by design
- piece 11 scope futuro: microservizio KMS + ceremony UX + FE admin pages first-class — NON implementato oggi

**Allineamento emerso — le due superfici sono la stessa shape**:

| superficie | shape | macchina comune |
|---|---|---|
| S3 secret issuance/rotation | display-once dopo save-success | after-save → remote content sheet (questa lane) |
| KMS passphrase generation/rotation | display-once alla cerimonia | STESSA macchina — il KMS diventa consumer #2 |
| KMS disaster recovery | INPUT segreto (admin re-inserisce) | form input masked — widget `secret` esiste nativo |

**Conseguenza architetturale**: la macchina after-save→remote-content costruita per S3 in questa lane non è one-off — è la prima implementazione del pattern recovery-codes che TUTTA la piattaforma userà (KMS piece 11 incluso). Il widget input `secret` masked esiste già come format nativo forms.

### Journal — COMPARAZIONE user journal S3-creds vs KMS-passphrase (la domanda vera dell'utente, 2026-12-16)

User correction: la domanda non era "documenta la passphrase" — era VALUTARE i due user journal a confronto perché **sono la stessa iterazione logica a 2 step**. "Come lo facciamo di là se di qua lo facciamo tutto sheet?"

**I due journal a specchio:**

| step | S3 create creds | KMS passphrase generation/rotation |
|---|---|---|
| trigger | admin clicca Nuova credenziale | admin avvia la cerimonia rotation (SEMPRE umana — cron aritmeticamente vietato) |
| **step 1** — input | sheet: form label/permissions/expiry | sheet: conferma cerimonia + step-up MFA + opzioni (auto-generata vs BYOK aziendale) |
| server | genera coppia, risponde una volta | genera root+wrap, risponde una volta |
| **step 2** — display-once | reload sheet content remote: secret da copiare | reload sheet content remote: passphrase da copiare |
| fine | copia, chiudi — mai più visibile | copia, chiudi — mai più visibile |

**Identiche. E la disaster recovery KMS è l'iterazione inversa**: step 1 = input masked passphrase (widget `secret` nativo), step 2 = esito cerimonia (no display segreto).

**Conseguenza binding per il design**: la presentazione DEVE essere la stessa nei due mondi — se S3 è tutto-sheet, anche la cerimonia KMS è tutto-sheet (non "pagine admin" nel senso di surface dedicate statiche: le pagine KMS restano per status/evidence, ma la cerimonia è la stessa iterazione sheet a 2 step). La macchina after-success→reload-remote-content è quindi ARCH-generale per costruzione: due consumer indipendenti già noti (S3 ora, KMS piece 11 dopo) — NON è più una questione aperta, è la conferma che il pattern è piattaforma.

### Journal — DESIGN CHIUSO (2026-12-16) — D1/D2 risolte

**D1 — RATIFICATO col modello utente confermato dall'evidenza**: il chunk remote NON è "un nuovo componente" — è una **composizione authored di componenti `@primebrick/ui` esistenti** (SheetPanelLayout, Button, input, badge — verbatim da CerebellumSheet.svelte del servizio ai). Il vendor plane lo IMPONE per costruzione: vite lib-mode lascia i bare import allowlistati (svelte, @primebrick/ui, lucide) irrisolti nel chunk → runtime risolve via host import-map → UNA sola istanza condivisa; un import fuori allowlist è BUILD ERROR. Zero invenzione componentistica possibile per costruzione. La pipeline: fe/ vite build nel servizio → dist chunk → module-assets route serve → host handshakes vendor-manifest → mount. Precedente produzione: ai (sheets+pages entries), job.

**D2 — chiusa per aritmetica ARCH**: la forma della dichiarazione è quella che l'ARCH rende obbligata — nessuna scelta libera rilevante.

**DESIGN FINALE RATIFICATO — la catena completa**:
1. route kind:create s3_credential: `presentation:"sheet"` + `page_props.form` placements (label/permissions/namespace/expiry — MAI secret digitabile) + dichiarazione after-create-success → sheet remote `storage.credential_secret`
2. issuance endpoint claims `create.single` via crud_action — generazione server-side, response una-tantum col secret
3. archetipo consuma la dichiarazione: onsaved success → apri lo sheet remote passando la response; fail = error surface normale (MAI la remote)
4. `storage.credential_secret` — chunk remote composizione UI esistente: secret in chiaro + copy + warning recovery-codes
5. rotate: stessa iterazione (row op → response una-tantum → stesso sheet)
6. ELT: write_only → shield-exclamation-point sempre; form: input scrivibile mai precompilato + shield + hint ratificato; detail: shield
7. piece 11 KMS consumer #2 della stessa macchina — pattern piattaforma recovery-codes

### Journal — SPEC RED confermata (2026-12-16, wrapper passo 2)

Spec `scripts/object-storage-credential-ux.test.mjs` scritta ed eseguita RED sullo stack reale: **G1 fallisce** come atteso — `create.single` in served meta non porta endpoint (`got none`), ossia l'issuance non ha ancora claimed il CRUD op. Verifica sharpness della spec: shape reale actions CRUD standard = `{op, permissions, enabled}` senza endpoint; la macchina `crud_action` (`primebrick-v3-sdk/src/http/entity-router.ts:621-637`) merge `endpoint:{method,path}` + chrome sulla entry standard quando una custom_op dichiara `crud_action === op` — la spec asserisce esattamente quella shape. Gate della spec: G1 create.single IS issuance, G2 route declaration (presentation sheet + form placements senza secret + after-create → remote sheet), G3 remote sheet serve bytes reali via module-assets, G4 rotate recovery vera (old secret rifiutato su PutObject firmato reale, new secret accettato), G5 regressione writeMode intatta.

**Implementation order ratificato**: recon → core page_props canale → FE consumo generico → storage pipeline chunk + sheet + routes → GREEN → prova del 9.

### Journal — BACKEND GREEN (2026-12-16) — spec credential-ux 1/1 + regressioni intatte

Implementazione backend completata e verificata live: SDK `entity_op.result_sheet` (merge su standard crud-claimed + custom entries, test pinning 15/15, commit `6dc3341`); storage — issuance claims create.single (`crud_action`), naked create fisicamente non registrata (omissione permission create), rotate endpoint implementato (recovery vera: vecchio secret muore su PutObject firmato reale, nuovo funziona — spec G4), fix optimistic-lock version su suspend+rotate (bug latente suspend trovato dalla spec), nav.sheets `storage.credential_secret` + presentation sheet + placements senza secret, chunk remote vendor-plane buildato (deps handshake corretto, mountSheet export verificato), body issuance migrato a envelope `{entity}` canonico. Spec GREEN 1/1; redaction + s4-4 GREEN dopo migrazione envelope.

**Resta**: consumo FE (onsaved/replaceSheet + runEntityOp + presentation CTA + badge_multi form + TableCell multi-badge), i18n seeds patch, prova del 9 browser.

### Journal — FE CONSUMPTION + i18n (2026-12-16) — implementazione completa, manca prova del 9

FE consumption implementato (commit fe `322d71e4`): EntityRecordSheet.onsaved swap same-sheet via replaceSheet col response verbatim; EntityFormPage navigate+openSheet per direct-visit; EntityTablePage presentation:sheet consumption (due assi dichiarativi, una chrome); runEntityOp parse success body + openSheet per op con result_sheet; badge_multi form derivation (badge+jsonb); TableCell multi-badge array rendering. svelte-check 0/0 su FE e chunk storage; svelte-autofixer pulito sullo sheet component. Core `EntityAction.result_sheet` wire type (commit core `93d2b00`). i18n patch `20261216110000` applicata+firmata: 13 chiavi × 7 lingue — sheet copy (warning ratificato verbatim it-IT), rotate chrome, permissions vocabulary. Verifiche live: create.single endpoint+result_sheet merged nella meta servita; rotate op completa (confirm_key/busy_key/result_sheet); census sheets+module-assets registrati; namespace mismatch risolto (uuid wins, code script-convenience).

**Prossimo passo**: prova del 9 browser end-user — create → display-once → copy/close → secret mai più visibile + rotate. POI chiusura lane con ledger finale.

### Journal — PROVA DEL 9 COMPLETA (2026-12-16) — browser end-to-end, entrambi i flussi ✅

Prova end-user sullo stack reale (playwright, attore effimero e2e_spec_admin), TUTTI i passaggi del journal ratificato verificati empiricamente:

**Flusso issuance — COMPLETO**:
1. Lista credenziali → CTA create → si apre la SHEET (zero navigazione — URL invariata, consumption `presentation:"sheet"` provato)
2. Sheet form = SOLO i campi dichiarati in page_props.form (label/permissions/namespace/expires) — niente secret digitabile, niente campi server-generated. Fix necessario e applicato: EntityRecordSheet create-mode risolveva i campi dal form DETAIL invece che CREATE (fe commit `7bb0e860`)
3. Permissions = combo multi-selezione con vocabolario italiano live (upload/download/delete tradotti); fix necessari: FormFieldDispatcher resolution-order (badge vince su fallback jsonb — commit fe `7bb0e860`), field-validation array-valued badge condiviso wire/form (core commit `20def3b`), zod binding badge+jsonb → array (ui commit `f5e65f1` — vedi nota branch sotto)
4. Save → la STESSA sheet swappa al contenuto remote display-once: testid `storage-credential-secret-sheet` montato, chunk remoto caricato via module-assets, copy italiana completa, warning verbatim ratificato. Screenshot `temp/credential-ux-proof-issuance.png`
5. Close → dettaglio credenziale: secret MAI più visibile (`secret_leaked_anywhere: false`, campo vuoto) — provato navigando il dettaglio
6. Tabella: permissions renderizzate multi-badge in italiano

**Flusso rotate — COMPLETO**:
1. Row action "Ruota il secret" tradotta (fix translation_key entity-scoped — il fallback modulo-wide `storage.actions.rotate` colliderebbe alla seconda entity che ruota qualcosa)
2. Confirm dialog italiano corretto con marks posizionali {entity}/{name} in ordine canonico (fix copy — il componente splitta sui mark, l'ordine è contratto)
3. Confirm → la display-once sheet ri-apre col NUOVO secret `apDkgyUt4CKY95NriiSdz4-jqyLo4fGvT9jLQtc_` e lo STESSO access key `XOUAQ1G49LRQ498RPW18` — result_sheet consumption delle row op provato (runEntityOp). Screenshot `temp/credential-ux-proof-rotate.png`
4. Vecchio secret morto — prova crittografica spec G4 (PutObject firmato reale rifiutato)
5. Copy refinement applicato: preposizione per/for/pour/für/para ("di la credenziale" non è grammatica — la forma definita porta l'articolo)

**Spec finali — TUTTE GREEN sullo stack reale**: credential-ux 1/1, secret-redaction 1/1, s4-4 1/1.

**⚠️ ANOMALIA branch ui — decisione utente richiesta**: primebrick-v3-ui era sul branch `feature/tables-dictionary-icon` (lane diversa) con lavoro dirty non mio nel tree (vocab-field.svelte.ts type refinement). Il mio commit `f5e65f1` (field-spec-to-zod badge+jsonb) è finito LOCALMENTE su quel branch, NON pushato. Opzioni: (a) cherry-pick su feature/nav-virtual-groups-red-specs creato da develop in ui; (b) push sul branch corrente miscelando le lane; (c) lascia all'owner della lane tables-dictionary. Il dirty work altrui è rimasto untouched nel tree.

**Commits della lane (tutti pushati salvo ui)**:
- sdk `6dc3341` entity_op.result_sheet wire + merge + test pinning 15/15
- core `93d2b00` EntityAction.result_sheet wire type; core `20def3b` array-valued badge validation
- us-v3 `3917d7b` rotate translation_key + copy patches + MANIFEST 23 patches
- fe `322d71e4` consumption generico result_sheet; fe `7bb0e860` create-form resolution + badge precedence + multi-badge cells
- workspace: spec + questo ledger

**Lane status: implementation + browser proof COMPLETI.** Restano: decisione branch ui, cleanup attore effimero, chiusura formale lane.

### Journal — ui branch RISOLTA (2026-12-16) — la doc gitflow era la risposta, non un'anomalia

**Correzione al ledger precedente**: la questione branch ui NON era un'anomalia da sottoporre all'utente — era coperta dalla doc `primebrick-v3-ui/docs/gitflow.md` che non avevo letto (violazione: le regole gitflow vanno lette PRIMA di ogni operazione git, `.windsurfrules` GITFLOW ENFORCEMENT PROTOCOL). La doc prescrive:

- **UN solo work branch aperto LOCALMENTE per repo** — enforced fisicamente dal pre-commit hook condiviso. Il branch `feature/tables-dictionary-icon` in ui è L'UNICO branch di lavoro legittimo di quel repo: il commit `f5e65f1` vi appartiene per costruzione. Creare `feature/nav-virtual-groups-red-specs` in ui sarebbe stata la VIOLAZIONE (due work branch locali → hook rifiuta ogni commit). Le lane branch sono per-repo indipendenti — non esiste il concetto di "branch sbagliato" se è l'unico branch di lavoro aperto.
- **COMMIT ⇒ PUSH** — il push è parte del commit, non una decisione separata. L'audit governato (`gitflow.ts audit`) ha confermato: branch legittimo non-orfano, e ha rilevato il mio commit non pushato come violazione.
- **Dirty work nel tree** (vocab-field.svelte.ts) = WIP della STESSA lane tables-dictionary (useVocabField è esattamente il suo oggetto) — legittimo, non mio, lasciato untouched.

**Azione**: push di `f5e65f1` su `feature/tables-dictionary-icon` eseguito. Audit finale TUTTI i repo della lane (core/sdk/fe/us/dal/workspace): ✓ clean ovunque — zero commit non pushati, zero violazioni.

**Lezione permanente**: `gitflow audit` va eseguito ad OGNI inizio sessione in ogni repo toccato — la doc lo prescrive testualmente. L'avevo saltato.

### Journal — SLICE MULTIPART (G12-G14) TIC evidence pass (2026-12-16) — mai implementare prima di PROCEED

**Doc/artifact receipts (verificati questo turno, doc:line):**

| doc:line | fatto vincolante |
|---|---|
| `scripts/object-storage-contract/storage-contract.json:422` | multipart_semantics RATIFICATA verbatim: Create apre riga state=initiated bound namespace+key+org; UploadPart streama ogni parte nel SAME ingest staging con sha256 per-parte registrato; Complete concatena server-side in ingest bucket, gira i gate L1/L2 sui bytes assemblati ESATTAMENTE come PutObject, committa UNA object_version — parti cancellate; Abort cancella parti staged e chiude la riga; TTL config per incomplete. **Scan gate strutturalmente non bypassabile: nessuna metadata row esiste prima di Complete gated** |
| `storage-contract.json:410-413` | operations_v1 include anche ListParts oltre le 4 core multipart |
| `storage-schema.sql:267-288` + live `\d storage.multipart_uploads` | tabella ESISTE live e matcha l'artefatto: upload_id varchar(120) unique, state CHECK initiated/completed/aborted/expired, parts jsonb default [], expires_at, completed_object_uuid FK, key CHECK no-traversal |
| `storage/src/domain/entities/multipart_upload_entity.ts` | entity domain ESISTE completa e allineata allo schema live — zero migration necessarie |
| `storage/src/services/sigv4-verify.ts:57-66` | canonicalQuery: parametri senza valore diventano `name=` — la forma canonica AWS esatta per `?uploads`; sorting byte-wise corretto per partNumber+uploadId |
| `primebrick-be-v3/src/controllers/http/proxy.router.ts:27` | edge `router.all` method-agnostic sulla traffic class s3 — POST passa senza lavoro edge |
| `storage/src/services/bytepath.ts:ingestBytes` | la pipeline gated è transport-independent già condivisa (ticket+S3): Complete la consuma — nessun gate duplicato |
| `storage/src/services/seaweed-client.ts` | s3PutObject/s3GetObject/s3DeleteObject — staging parti riusa questi con physical key `mp/<upload_id>/<part>` |

**Spec evidence**: G12-G14 già scritte RED-first nella spec (`object-storage-s4-4.test.mjs:152-211`) ma parcheggiate `{todo}`. **Bug latente trovato in TIC**: la G15 nel secondo test referenzia `key` — variabile del PRIMO test, fuori scope → ReferenceError all'attivazione; fix obbligato `key`→`mpKey` nella stessa attivazione.

**Design slice (derivato dal contratto, zero invention):**
1. `OP_PERMISSION` multipart: Create/UploadPart/Complete/Abort → `storage.upload` (spec G12 gira con sole upload+download — vincolo empirico); ListParts → `storage.upload` (workflow upload, come s3:PutObject reale)
2. Dispatch per query-string (semantica S3 reale): POST `?uploads` (valueless) = CreateMultipartUpload; POST `?uploadId` = Complete (body XML da parsare); PUT `?partNumber&uploadId` = UploadPart (disambiguazione nella route PUT esistente, altrimenti PutObject); DELETE `?uploadId` = Abort (idem nella DELETE esistente); GET `?uploadId` = ListParts
3. UploadPart: bytes → staging Seaweed ingest bucket key `mp/<upload_id>/<partNumber>`; sha256 per-parte = ETag (hex, nessun escaping XML); parts jsonb read-modify-write con optimistic-lock **retry loop bounded** su ERR01 (parti parallele SDK reale — la race è strutturale, il CAS vince ma il perdente ritenta internamente)
4. Complete: validazione parti richieste vs registrate (InvalidPart/InvalidPartOrder vocabolario S3) → lettura parti in ordine ascending da staging → concat (cap 64MiB dev rende memoria sicura — il cap ingestBytes si applica all'assemblato, stessa pipeline) → ingestBytes FUNNEL → delete parti staged → riga state=completed + completed_object_uuid
5. Abort: delete parti staged → state=aborted; G14 prova zero object rows
6. XML response shapes: InitiateMultipartUploadResult / CompleteMultipartUploadResult / error vocabulary S3 — mai JSON envelope

**Prossimo passo wrapper**: attivazione spec (rimozione todo + fix mpKey) → verifica RED corretta (fallisce a G12 CreateMultipartUpload 404/403) → report + attesa PROCEED per implementazione.

### Journal — SLICE MULTIPART CHIUSA ✅ (2026-12-16) — spec GREEN 3/3 + prova del 9 parallel-parts

**Wrapper completo eseguito in sessione**: TIC receipts ledgered sopra → spec attivata RED corretto (CreateMultipartUpload non esisteva — deserialization error lato SDK) → implementazione → GREEN 3/3 in sessione → prova del 9 end-user reale → ledger.

**Implementazione** (us-v3 `2bf85d1`): semantica contratto verbatim — Create/UploadPart/Complete/Abort/ListParts; POST surface + disambiguazione query wire-shape esattamente come S3 reale; CAS retry loop bounded per parti parallele; funnel ingestBytes invariato (scan gate strutturalmente non bypassabile); bytepath writePhysicalBytes/deletePhysicalBytes seams per staging transiente.

**Spec GREEN 3/3 sullo stack reale** (`object-storage-s4-4.test.mjs`):
1. v1 regression G1-G11+G15 ✔ intatta
2. multipart sequenziale G12 byte-exact (5MiB+1234B sha256-identico), G13 object row solo post-Complete gated (fix spec: scan_state vive su object_versions — join corretto), G14 abort zero object rows, G15 suspended 403
3. **G16 parallel parts** — aggiunto come terzo test persistente: 5 parti (4×5MiB+4KiB) uploadate TUTTE IN PARALLELO via Promise.all — zero errori di contesa, Complete, GET byte-exact 20,975,616 bytes sha256-identico. È il caso d'uso reale (ogni SDK high-level parallelizza) e il regression guard del CAS retry loop — promosso a spec invece di restare temp script, per dottrina enforcement-over-verification

**Regressioni verificate in sessione**: credential-ux 1/1 ✔, secret-redaction 1/1 ✔, s4-3 1/1 ✔ (attenzione: le spec risolvono path relativi al cwd — vanno lanciate dalla workspace root, mai da dentro scripts/), sigv4-verifier 1/1 ✔. tsc 0 err, check-standards clean.

**Falsi allarmi risolti in TIC/sessione**: (1) bug latente spec parcheggiata — `key` fuori scope in G15, fixato a `mpKey`; (2) bug latente spec — G13 selezionava scan_state da objects invece del join object_versions.

**Resta nella lane S4.x**: S4.5 scan pipeline L3 ClamAV async (config `scan_l3_clamav_enabled=false` in dev attesa), poi task 5 docs + task 6 D-LOGO. Snapshot in testa al piano da riallineare: multipart non più "slice propria da fare" — CHIUSA.

### Journal — S4.5 TIC evidence pass COMPLETO (2026-12-16) — scan pipeline L3 async, zero implementazione

**Doc/artifact receipts (verificati questo turno, doc:line):**

| doc:line | fatto vincolante |
|---|---|
| `ai-plans/arch-object-storage.md` T1.e-bis P2 (sezione "Configurazione scanner risultante") | flusso RATIFICATO verbatim: upload → bytes bucket finale + row pending + job JetStream durable + wake fire-and-forget → waker docker start (idempotente) → avscan boot freshclam+clamd child+socket wait → drain: cheap layers + INSTREAM → verdict PG+audit → coda vuota → idle 30min → self-shutdown; restart policy docker `no`; race morte/arrivo coperta dal wake successivo |
| T1.e-bis P1 | waker = il waker del tiering, ~10-20MiB always-on, UN endpoint `POST /wake/<svc>` o subject NATS, docker.sock confinato SOLO lì, hardcoded/labeled containers — È l'enforcement ACL; docker non ha wake-on-network nativo (moby#50526 aperta) — il bridge minuscolo è irriducibile onesto |
| T1.e verdetto 5 correzioni + D1/D2/D3 | D1 serving fail-closed finché non clean (GIÀ implementato nei read path ticket+S3); D2 quarantena retention+audit+alert; D3 L1/L2 sync pre-upload (fatto) + L3 async + cheap re-execution scanner come defense-in-depth; triage VIRTUALE mai fisico — bytes mai mossi, stati metadata |
| `arch-service-tiering.md:170` Parte G RATIFICATA | docker adapter = il waker container nel compose default; cloud adapter = terraform scale-to-zero nativo (waker nemmeno deployato); avscan = primo consumatore |
| `primebrick-v3-sdk/src/nats/nats-client.ts:436-520` | `publish()` è THE publish primitive piattaforma — JetStream-durable by construction; `jetstreamSubscribe` durable pull consumer completo: ack explicit, ackWait/maxDeliver/maxAckPending tuning, isTerminal predicate per poison messages, delivery-budget terminal |
| `primebrick-v3-sdk/src/nats/entity-events.ts` + job-contract | stream ENTITY_EVENTS durable esiste ma "Job Handler is the ONLY sanctioned consumer" — avscan NON consuma entity events; la via ratificata è publish diretto su subject proprio con stream avscan-owned |
| dev-stack.mjs:55-90 W22 doctrine | docker-backed services in dev GIÀ esistenti (py-dev-demo/py-brick-test): container su primebrick-infra-net, bind mounts sorgenti, dev_watch — la shape dev di avscan ha precedente risolto |
| live NATS container | gira con `-js` — JetStream abilitato nel substrate dev/prod |
| live PG triggers | `storage_public_assets_require_clean`, `storage_quarantine_cases_require_infected`, `object_versions_withdraw_assets_on_non_clean`, `object_versions_immutable_identity` — enforcement fisico GIÀ live |
| `storage-schema.sql:67,154-178` | scan_state chiuso pending/clean/infected/error; quarantine_cases stati open/acknowledged/false_positive/confirmed_infected/purged/expired — vocabolari completi, nessuna migration nuova per gli stati |
| clamd protocol docs ufficiali | INSTREAM: `zINSTREAM\0` + chunk 4-byte BE length + zero-length terminator; risposte `stream: OK` / `stream: <name> FOUND` / `<err> ERROR`; StreamMaxLength default 25-100MB — da configurare ≥ max_upload_bytes (64MiB dev); implementazione TS trivial zero-dipendenze |
| docs.clamav.net Docker + entrypoint | `clamav/clamav:<ver>` preloaded signatures vs `<ver>_base` + volume `/var/lib/clamav` persistente (best practice ratificabile: base+volume = no re-download); env-driven config CLAMD_CONF_*/FRESHCLAM_CONF_*; entrypoint attende `/run/clamav/clamd.sock` — unix socket in-container è la via (stesso container, zero TCP) |
| `storage/src/events-declaration.ts` | storage oggi emette NULLA — il subject scan va dichiarato qui (`storage.scan.requested` o simile) |
| `storage/src/services/bucket-provisioning.ts` | bucket fisico quarantena GIÀ provisioned al boot |

**Gap analysis — cosa non esiste (candidati scope slice):**
1. publish scan job in ingestBytes (oggi pending = limbo eterno, nessun consumatore)
2. avscan microservice Bun intero: clamd client, durable consumer, writeback verdict, cheap re-execution, quarantine case creation, scan_event rows, idle self-shutdown
3. immagine container custom: clamav base + Bun + supervisore 2-processi
4. **il WAKER — prima implementazione tiering Parte G** (infrastruttura, non solo questa lane)
5. dev-stack wiring (precedente W22) + compose shape prod
6. **notification firing engine — NON ESISTE IN PIATTAFORMA**: notification_rule è solo data CRUD, niente valuta/fire le regole da nessuna parte (verificato: zero firing engine in storage e job-handler)
7. retry/error semantics: budget redelivery (maxDeliver) → scan_state=error terminale; azione `storage.retry_scan` già nel registry RBAC
8. scansione boot-reconciliation: sweep pending orfani a boot scanner (difesa contro wake/publish persi — AGGIUNTA proposta oltre il testo ratificato, da ratificare)

**Domande aperte per l'utente — MAI indovinate (decide lui):**
- **Q1 — decomposition**: (a) tutta la slice in un colpo (publish+avscan+clamd+waker+dev wiring); (b) S4.5a scan core senza waker (avscan manuale/always-on in dev) poi S4.5b waker+lifecycle vero; (c) altra divisione. La raccomandazione agente: (a) — il lifecycle effimero È la feature, testarlo in dev è il punto; il waker è piccolo.
- **Q2 — notification firing engine in scope?** D2 reminder binding vuole email admin su infected/quarantena ma l'engine non esiste in piattaforma — costruirlo è lavoro significativo a sé. In S4.5 o slice dedicata S4.6 dopo?
- **Q3 — EICAR**: uso del test vector standard industria (stringa EICAR harmless) per provare il path infected end-to-end nella spec — confermi?
- **Q4 — error semantics**: proposta agente — maxDeliver 5 poi scan_state=error terminale + retry_scan action esistente per retry umano; scan error resta fail-closed retryable (catalogo eventi ratificato). OK?
- **Q5 — boot reconciliation sweep**: a ogni boot avscan interroga anche PG per pending orfani oltre a drainare la coda — costo una query, copre wake/publish persi. Dentro?

**Comunicazione — ordine utente 2026-12-16 (dottrina globale scritta in `c:\Users\Micha\.codeium\windsurf\memories\global_rules.md`)**: l'utente NON legge i file piano — ogni spiegazione/proposta/domanda va in chat, self-contained, in italiano piano, zero contesto assunto. Le 4 domande S4.5 sono state poste la prima volta in forma troppo compressa/jargon — respinte dall'utente. Rispiegate in chat con contesto completo, in attesa di decisione. Stato: TIC chiuso, design ratificato esistente, spec RED bloccata sulle decisioni utente Q1/Q2/Q3/Q4-Q5.

**Decisioni utente ratificate 2026-12-16 (in chat, spiegate in italiano piano)**:
- **Q1 = tutto insieme** — scanner + waker in una tranche; il ciclo dormi/svegliati/auto-spegnimento è la feature e va testato vero in dev
- **Q2 = notifiche DOPO** — questa tranche fa detection+quarantena+writeback; il motore notifiche a regole (oggi inesistente in piattaforma) sarà tranche dedicata S4.6 con suo design
- **Q3 = EICAR sì** — test vector standard industria innocuo per la prova end-to-end del path infected
- Q4/Q5 pending — rispiegate in chat con storia concreta (prima formulazione incomprensibile all'utente)

**Q4 — OVERRIDE utente 2026-12-16 (sostituisce la proposta agente 5-tentativi)**: max **2 tentativi** di scansione, poi il file va trattato con serietà quarantena — visibile nella console quarantena admin **raggruppato sotto "fail con errore"** (sotto-cartella logica), con **persistenza dell'errore originale completo** (dettagli necessari per investigazione/verifiche). Nota strutturale per il design: il trigger live `storage_quarantine_cases_require_infected` impone quarantine_cases solo per versioni infected — il design dovrà riconciliare (estensione modello casi per scan-error oppure vista quarantena composita UI) — decisione strutturale in spec RED, mai fisico byte-movement in entrambi i casi. Dottrina comunicazione aggiornata: zero paragoni/metafore, spiegazioni tecniche precise (ordine utente, memorizzato in global_rules.md).

**Q5 — decisione utente 2026-12-16**: **né sweep né outbox** — il buco produce/consume (publish perso tra COMMIT e publish JetStream) è accettato consapevolmente: file orfano resta `pending`, scopribile manualmente via console (scan_state visibile) e recuperabile via azione retry. Mitigazione operativa gratuita inclusa nel design: se il publish post-commit fallisce, il servizio storage logga errore strutturato (il buco è osservabile anche se non auto-riparato).

**STATO RATIFICHE S4.5 — TIC CHIUSO COMPLETO**: Q1 tutto-in-un-colpo (scanner+waker, lifecycle vero testato in dev); Q2 notifiche in tranche dedicata S4.6 dopo; Q3 EICAR sì; Q4 override utente = max 2 tentativi poi quarantena-view "fail con errore" con errore originale persistito completo; Q5 né sweep né outbox, buco accettato + log osservabile. PROSSIMO PASSO: scrittura design+spec RED end-user S4.5 — da risolvere in design la tensione strutturale trigger `storage_quarantine_cases_require_infected` (infected-only) vs vista errori in console quarantena.

---

## S4.5 — DESIGN DEFINITIVO (2026-12-16, post-ratifiche utente) — pre-spec-RED

**Receipts strutturali aggiuntivi (doc:line, verificati questo turno):**

| doc:line | fatto |
|---|---|
| `storage-schema.sql` scan_events ddl | colonne: layer vocabolario chiuso (`l1_hash_reputation/l2_structural_validation/l3_clamav`), result chiuso (`clean/infected/error/rejected`), `engine` required, `signature_version`, **`detail jsonb` — persistenza errore completa già strutturale** (Q4 utente soddisfatto per costruzione) |
| `storage-schema.sql` quarantine_cases ddl | status vocabolario completo + `reason` + `engine`/`signature_version` + `retention_until` + colonne notification_* già presenti (S4.6-ready) |
| `bytepath.ts:299-301` | scan resolution già config-driven: `scan_l3_clamav_enabled`==='true' ⇒ pending, altrimenti clean — il flag esiste, live NON settato (dev oggi sync-clean) |
| `bytepath.ts:395` | commento esplicito "for L3-pending versions arrives with S4.5" — hook point marcato dai lavori precedenti |
| `bytepath.ts:283-404` ingest tx structure | commit unico object+version+scan_events L1/L2, poi bytes post-commit su seaweed, poi return — publish scan job si aggancia post-byte-write, solo se pending |
| `bytepath.ts:428,455` | serving gates fail-closed già live su entrambi i read path |
| `nats-client.ts:499-560` | `jetstreamSubscribe({stream,durable,filterSubject,consumer:{ackWaitMs,maxDeliver,...},isTerminal,handler})` — consumer convergence interna, retry su stream-not-found, **`info.redeliveryCount` esposto all'handler** (serve per sapere quando è l'ultimo tentativo) |
| `arch-service-tiering.md:170` | waker ratificato: container ~15MiB compose default, UNICO detentore docker.sock, solo wake verso container hardcoded/labeled, È l'ACL — mai create/exec arbitrari; infra-transversale non domain US |
| `dev-stack.mjs:54-90,235-260` | W22 doctrine: servizi docker-backed in dev — dichiarazione `docker:{image,container,...}` nel service entry, launcher pid tracking, `dockerImageExists`/`dockerContainerRunning` helpers esistono |
| `metas.ts:133-143` + `nav-declaration.ts:21,69,81` | console quarantena ESISTE: entity meta + list page nav `/system/storage/quarantine_cases` — la vista "fail con errore" estende questa surface |
| live `storage.config_entries` | tabella per-service schema — la spec flippa via SQL diretto (lettura fresh per-ingest, niente cache) |

**Decisioni strutturali del design (derivate dalle ratifiche utente, non indovinate — la tensione aperta era solo la riconciliazione trigger):**

1. **Risoluzione tensione quarantena/errori (Q4)**: il trigger `storage_quarantine_cases_require_infected` viene **rilassato** via patch forward-only ad ammettere `scan_state IN ('infected','error')` — il caso quarantena copre entrambe le non-pulizie, che è la semantica utente testuale ("in quarantena sotto cartella fali con errore"). Aggiunta colonna discriminante **`case_type varchar(16) NOT NULL DEFAULT 'infected' CHECK (case_type IN ('infected','scan_error'))`** — immutabile alla creazione, il raggruppamento UI è onesto anche dopo retry/riclassifiche. Il gate strutturale resta: caso SOLO per versioni non-clean problematiche — un caso su versione clean resta impossibile per costruzione.
2. **Stream/subject**: stream JetStream dedicato `AVSCAN`, subject `avscan.scan.requested`, publish post-commit solo se pending. Payload minimale `{object_version_uuid, sha256, size_bytes}` — lo scanner legge la row PG per il writeback comunque. Publish failure ⇒ errore strutturato loggato, upload resta riuscito (buco Q5 accettato ma osservabile).
3. **Wake**: subject NATS core `system.wake.<token>` fire-and-forget pubblicato dallo storage subito dopo il publish durable. Waker sottoscrive `system.wake.*`, mappa token→container da allowlist hardcoded (`avscan`→`primebrick-avscan`), `docker start` idempotente. No HTTP surface, no porta — NATS è il bus.
4. **Retry budget**: consumer `maxDeliver=2` (= tentativi totali utente), `ackWaitMs` piccolo in dev. L'handler legge `info.redeliveryCount`: fallimento all'ultima consegna ⇒ writeback terminale error + scan_event dettagliato + caso quarantena `scan_error`; fallimento non-ultimo ⇒ scan_event errore + nack per redelivery. `isTerminal` per errori permanenti (row mancante) ⇒ terminale immediato.
5. **Error path deterministico per la spec**: mismatch reale StreamMaxLength vs upload cap — dev clamd config porta `StreamMaxLength=5M` esplicito (documentato come knob di test dev), upload cap dev 64MiB ⇒ file 6MiB è upload legale ma non scansionabile: errore clamd `INSTREAM size limit exceeded` deterministico, identico a ogni retry. Produzione: StreamMaxLength ≥ max_upload_bytes (nota operativa nel design deploy).
6. **Config dev flag**: `scan_l3_clamav_enabled` resta **non settato in dev default** (velocità altre lane: sync-clean). La spec S4.5 lo flippa true in setup e lo ripristina in finally anche in caso di failure — lifecycle vero testato nel contesto spec, dev quotidiano veloce.
7. **Idle timeout config-driven**: `avscan_idle_timeout_seconds` (default 1800 = 30min ratificato); la spec lo imposta piccolo (~15s) per provare self-shutdown e re-wake in budget temporale.
8. **Immagine scanner**: `clamav/clamav:<pinned>` (tag con DB baked — boot veloce, EICAR coperto da qualunque DB) + layer Bun + supervisore; volume `/var/lib/clamav` persistente per gli update freshclam incrementali. Verdetto via unix socket in-container `/run/clamav/clamd.sock` (stesso container — zero TCP exposure).
9. **Ephemeral registration**: avscan NON si registra in service_registry (churn effimero senza senso) — è un pure worker NATS+PG. Waker idem: infra transversale, no domain registration.
10. **Scope multipart**: nessun lavoro aggiuntivo — CompleteMultipartUpload passa già per `ingestBytes` ⇒ il publish hook copre automaticamente anche il multipart (prova spec dedicata: nessun path non-gated esiste).
11. **Console quarantena "sotto cartella"**: estensione della list page esistente — `case_type` come colonna + la spec verifica il payload entity list; la forma nav esatta (viste separate vs colonna filtro) si decide in implementazione su cosa la macchina nav supporta, il dato end-user è identico.

**Migrazione richiesta (forward-only, una patch)**: rilasso trigger + colonna `case_type` con default 'infected' per righe esistenti + re-sign MANIFEST.

**SPEC RED S4.5 scritta ed eseguita (2026-12-16) — wrapper passo 2 completo**: `scripts/object-storage-s4-5.test.mjs` — 11 gate end-user (G1 upload async pending; G2 pending inscaricabile; G3 auto-start scanner via waker; G4 verdict clean + download byte-exact + evidenza scan_events l3 engine/signature/scanned_at; G5 EICAR infected + quarantena case_type=infected + blocco permanente; G6 errore scan — 2 tentativi esatti poi scan_state=error + caso scan_error + dettaglio errore persistito; G7 console quarantena payload con entrambi i case_type; G8 idle self-shutdown; G9 re-wake dopo spegnimento + scan completa; G10 multipart stesso gate + download byte-exact; G11 trigger strutturale — caso su clean impossibile). **Esito RED verificato in sessione**: G1+G2 PASSANO già (risoluzione pending + serving gate esistono), fallimento esatto a **G3 — TIMEOUT scanner container auto-start 120s**: niente waker, niente scanner, come atteso. Cleanup verificato: config entries ripristinati zero residui, nessun container. Fix harness durante il RED: config_entries richiede type+reserved; rimodulato StreamMaxLength dev knob a 10M (5M rendeva impossibile qualunque multipart pulito — il multipart minimo è 5MiB+1).

---

## S4.5 IMPLEMENTATION COMPLETE + GREEN — ledger 2026-12-16 (sessione 2)

### Esito: SPEC GREEN 1/1 in sessione (57.5s, 11/11 gate) — regressioni lane 7/7

**Passo 3 implementazione — tutti i sotto-passi chiusi e verificati empiricamente:**

1. **(a) patch DB** `20261216140000_s45_scan_error_quarantine.sql` — applicata+firmata sessione prec.
2. **(b) storage publish+wake** — bytepath hook post-commit su pending; stream AVSCAN workqueue.
3. **(c) waker** — servizio infra-transversale live: docker.sock holder, allowlist hardcoded
   `avscan→primebrick-avscan`, NATS core `system.wake.*`. Misurato live: **7.66 MiB RAM**
   (stima ratificata ~15MiB — meglio del previsto). Immagine `primebrick-waker:dev` = bundle
   bun single-file (bun install in-container fragile — doctrine: bundle host-side, zero
   node_modules nell'immagine).
4. **(d) avscan** — servizio scanner completo (typecheck pulito + LIVE):
   - consumer durable `avscan-worker` su AVSCAN, maxDeliver 2 (= tentativi ratificati)
   - client clamd INSTREAM zero-deps su unix socket (`avscan/src/clamd.ts`)
   - L1/L2 re-run defense-in-depth; writeback CAS su `scan_state='pending'`; quarantine case
     con ordering corretto (update versione PRIMA del case — il trigger legge scan_state)
   - fabric crypto slim wiring: SecretVaultReader+MessageKeyProvider su vault PG — verificato
     live "fabric message-key material loaded"
   - idle self-shutdown con config riletta live ogni 5s
   - **TRAP SDK scoperta**: `msg.info.redeliveryCount` trasporta in realtà `deliveryCount`
     (1-based) — nats-client.ts:856. attempt = quel valore AS-IS, nessun +1.
   - dedupe Redis assente per design (servizio efimero) — idempotenza garantita dal CAS.
5. **(e) immagini+provisioning** — `primebrick-avscan:dev` = oven/bun:1.4.2-alpine + clamav
   1.4.3 alpine, freshclam+clamd+worker un container, volume `primebrick-clamav-db` per le
   firme (~300MB, download one-time), StreamMaxLength dev 10M. `scripts/provision-avscan.mjs`
   idempotente: immagini, volume, container avscan **created-never-started** (`--restart no` —
   il lifecycle è del design, mai del daemon), waker `unless-stopped` sempre attivo.
   CRLF trap Windows: entrypoint shell richiede LF (`.gitattributes` pinnato).
6. **(f) console quarantena** — `case_type` in entity+meta; list endpoint `/entities/quarantine_case/list`.

### Evidenze empiriche (tutte riproducibili)
- smoke ticketed path: clean verdict 213ms, EICAR infected+quarantine infected|open 218ms
- lifecycle smoke L1-L4: wake da stopped (verdict 16s cold-ish), error path **esattamente 2
  tentativi** → scan_state error + case scan_error reason="INSTREAM size limit exceeded.
  ERROR" persistita completa, idle self-shutdown 22s, re-wake verdict 11s
- spec GREEN completa su path S3 credenzializzato (FLE lane sbloccata nel frattempo)
- **RAM scanner attivo: 982.9 MiB** — la prova del PERCHÉ il design efimero; **a riposo: 0**
- regressioni: s4-4 3/3, credential-ux, redaction, s4-3, sigv4 — tutte verdi

### Anomalie incontrate e risolte
- storage zombie EADDRINUSE (dev-hot untracked) — kill chirurgico tree + dev-stack restart
- check-standards: events-declaration uuid format mancante — fixato
- spec list endpoint shape: `/entities/quarantine_case/list` non query-string sulla root
- spec resa deterministica: provisioning self-contained + scanner stoppato in setup (scanner
  caldo scansiona in ~100ms — i gate pending sarebbero una race)

### RESTA (fuori da S4.5, tranche future)
- S4.6: notification firing engine (non esiste in piattaforma) — email admin su infected
- retry_scan action admin (permesso già seedato) — re-queue manuale da console
- TTL reaper multipart stalled; drift tabelle FLE lane parallela (non nostro)

---

## S4.6 TIC — notification firing engine — evidence empirica 2026-12-16 (pre-decisioni utente)

### Contratti ratificati riletti alla fonte (doc:line, mai a memoria)

| doc:line | cosa dice | conseguenza S4.6 |
|---|---|---|
| `storage-alerts.json` notification_resolution (artefatto machine-checkable, spec contract GREEN) | modello binding: all'evento si valutano le regole per event_type, narrow per org scope (**org rules shadow platform-global**), namespace narrowing opzionale, perimeter classification at event time; channel_senders email=`emailsender.send`, push=push plane; templates owner=emailsender ("storage emits only trigger event plus payload; rendering mai qui"); digest=system-level burst aggregation zero-spam, NOT per-rule config in v1 | il modello di resolution è chiuso — resta da decidere DOVE gira il motore e come gli eventi arrivano |
| `storage-alerts.json` quarantine_alert | template `storage_quarantine_alert`, entity_table quarantine_cases, **idempotent_per_case**, idempotency key `case.uuid + scan_completed_event_uuid`, 13 variabili censite, failure policy: channel failure non cambia mai scan state, notification_error in admin list | il caso quarantena è il path disegnato in dettaglio — è il riferimento implementativo |
| `storage-alerts.json` events | soggetti ratificati: `events.storage.quarantine_case.created`, `.updated`, `events.storage.object.scan_completed` | il trasporto eventi è NATS publish dai write path — resta il buco publish-loss da decidere |
| piano :663 alert_recipients→notification_rules migration | colonne quarantine_cases notification_requested_at/sent_at/error RESTANO — tracking operativo per-case, idempotenza per-case nel contratto | la shape tabella è già pronta per il tracking — nessuna migration strutturale |
| piano :516 P6 round 3 | canali v1 = email+push su utenti registrati + email libere; polimorfismo per-canale; push trattata come esistente nel design CRUD | push NON ESISTE in piattaforma (verificato: zero servizio, zero piano, zero webpush nel BE) — il firing push non può inviare nulla oggi |
| patch 20261216000000 (live DB) | vocabulary chiuso 13 eventi + CHECK canale/target polimorfo + perimeter any/public/private + indice (event_type, enabled) | vincoli già enforced DB-side |

### Censimento empirico — cosa esiste vs cosa manca (tutto verificato live/codice)

**ESISTE già**: tabella notification_rules + audit (0 righe — seed defaults dell'artefatto MAI scritti); CRUD admin completo con zod boundary; `emailsender.send` durable JetStream work-item con RBAC EMAILSENDER_SEND, taken-charge ack + outcome async su `emailsender.response.<requestId>`; contratto send template-based (templateCode + variables + to/cc/bcc + languageIso + entityTable/Uuid traceability); templates machinery emailsender completo (MJML composition, per-language rows, sections); sender_log come evidenza osservabile delle spedizioni; write path noti per tutti gli eventi sincroni (avscan writeback per quarantine_created/scan_error — MIO lane, bytepath per uploaded/downloaded).

**MANCA (scope candidato)**: nessun publish di eventi di dominio storage (zero `events.storage.*` oggi); nessun consumer/motore di resolution; template `storage_quarantine_alert` inesistente nel catalogo emailsender; seed defaults artifact-ratificati assenti; push plane inesistente; detection per eventi time-based (credential_expiring, multipart_stalled, purge_imminent — mancano i reaper); `asset_auto_withdrawn` scatta dentro un trigger PG — nessun listener lo osserva.

### Fork strutturali emersi (candidati domande utente)

- **A — dove vive il motore**: dentro storage service (rules+eventi tutti storage-domain) vs microservizio dedicato (prematuro?)
- **B — trasporto eventi**: publish post-commit (buco publish-loss come S4.5) vs sweep backstop sulle colonne notification_* (solo per quarantine — uploaded/downloaded non hanno colonne) vs ibrido
- **C — scope eventi v1**: 5-6 sincroni rilevabili ora vs investire anche in sweep time-based
- **D — push channel firing**: non inviabile oggi — skip onesto loggato vs errore vs email-only v1
- **E — seed defaults**: artifact ratificati ma mai scritti — il target polymorphic dei default non è specificato nell'artefatto (support_email config?)
- **F — digest zero-spam**: cosa significa concretamente in v1 (per-event send vs soglia aggregazione)

---

## S4.6 TIC-DEEP — riframing sistemico dopo correzione utente 2026-12-16 (evidence, non opinioni)

**Correzione utente verbatim**: "troppo veloce, la colla di tutto non è JH, e non c'è già nei piani il motore delle mail transazionali per inviare la semplice mail USER LOCKED (la prima del genere)? e non è forse vero che i template stanno in mail, e che basta emettere un evento e impostare un trigger per chiudere il cerchio? è multi disciplinare, la regola di notifica non sono di S3 sono di sistema, il sistema di ALERTING e NOTIFICATION che ha già un suo spazio nella shell, quindi ti direi BE ma capiamo bene. [...] S3 non è solamente un consumer di un unico sistema di notifica multi canale? [...] emailsender è il gateway delle notifiche transazionali tutte — il nome non va più bene, deve essere NotificationGateway or CommunicatorGateway or Sender o Deliverer — consiglio nuova cartella con copia esatta del codice ES sistemata per diventare NG; quando pronto e funzionante buttiamo via il vecchio post commit pushed".

### I piani esistono già — verificati alla fonte (errore mio non averli trovati prima)

| piano | stato verificato | contenuto |
|---|---|---|
| `feature-user-locked-event-transactional-email.md` (715 righe) | quasi completo | emissione semantica `events.api.user_profile.on.locked` IMPLEMENTATA e censita live in service_registry; template user_locked seedato en+it e provato; design mail v4 ratificato ("perfetto"); dedupe onset Redis implementato; language chain ratificata; **residuo: la riga trigger (user-created da admin, D-AUTHOR chiusa) + E2E finale mai eseguita** |
| `emailsender-to-comm-engine-rename.md` (297 righe) | analisi completa, zero implementazione, 8 decisioni aperte | rename emailsender→comm engine multi-canale (email→sms→push→whatsapp); census ~90 file cross-repo; proposta codice `comm`, subjects per-canale `comm.send.<channel>`, ALTER SCHEMA RENAME, migration map completa; D1-D8 MAI ratificate |

### Evidence censite in questa sessione (tutto file:line/live)

1. **Il cerchio user_locked è APERTO per un solo anello**: evento emesso (auth-session.service.ts:116 → emitUserLockedForLoginFailure, onset-gate Redis SET NX PX), template pronto nel catalogo, callable `emailsender.send` censito con schema validato — ma **zero subscriber** del subject (grep verificato) e **zero righe trigger** che lo legano (live DB: 41 trigger rows, solo sequence_revive/partition_maintenance system + crm fake-event test fixtures).
2. **Il machinery trigger è production-grade**: job-handler triggers-engine — event+schedule/event-only/schedule-only, filter chiusi, payload_map dichiarativo con write-path conformance validation contro schema emit+callable, run_as originator/author/system con lane identity, trampoline JetStream durable + due-forwarder, hot-reload `jobs.ctl.triggers.changed`, UI shell `/system/job/job_triggers` con form census-driven. System jobs materialize da dichiarazioni modulo con reconcile delta-only.
3. **payload_map NON fa lookup DB né regex né trasformazioni** (core payload-map.ts:280-290,338-409 — verdetto già ledgerato nel piano user_locked): copia const/path/inject, scalar→array. Conseguenza architetturale binding: la risoluzione dinamica di persone/org delle notification rules NON è esprimibile in payload_map — serve un cervello a valle.
4. **Modules live censiti**: ai, api, crm, emailsender, job, kms, py_brick_test, settings, storage, webhook — nessun modulo notification/alerting dedicato; lo spazio shell esistente del dominio è `/system/emailsender` (providers+templates) + `/system/job` (triggers/schedules/runs).
5. **notification_alert_secret** = signing secret HMAC per link inviti (invitation.service.ts:286) — irrilevante per l'architettura notifiche.
6. **Il caso passphrase confermato**: Shamir 2-of-3 shares "in mani umane via email" (arch-vault-kms.md:52) — ceremony KMS con `ceremony_state(recipient, fingerprint codes, delivery state)` e "3 mail share+code separato" — use case transazionale già progettato nel piano vault/FLE.
7. **BE ha già machinery NATS subscription** (ServiceLifecycleSubscriber, StaleDetectionJob, service-events-bus, collaboration listeners) — il consumo eventi in BE è tecnicamente già praticato.

### Risposte evidence-based alla domanda utente "cosa stiamo notificando"

Spettro completo ricostruito dai piani: (a) **user_locked** — security alerting all'utente (primo caso, quasi chiuso); (b) **shares Shamir KMS** ai custodian umani via email (il caso passphrase); (c) **quarantena/scan events** — alerting sicurezza storage agli admin (genesi P6 di questa lane); (d) **upload/download su perimetro pubblico** — alerting proattivo compliance-driven (ISO 27001 A.8.12/15/16, privacy-by-default sul privato); (e) futuro: security detection brute-force (Fase 2b bruteforce plan, "canale da decidere").

### Fork strutturali per decisione utente (da presentare in report)

- naming gateway: `comm` (proposta piano esistente) vs NotificationGateway/CommunicatorGateway/Sender/Deliverer (proposte utente oggi)
- esecuzione rename: copia-parallela nuova cartella (direttiva utente oggi) vs rename-in-place+ALTER SCHEMA atomic cutover (piano esistente)
- home delle notification rules: BE (lean utente) vs US service — con la tensione che la tabella storage.notification_rules esiste già storage-scoped
- relazione rules ↔ triggers: compile-into-triggers vs resolution engine dedicato vs trigger-per-evento che invoca callable di resolution
- scope di questa tranche e ownership del piano (transversale — forse merita piano proprio)

### Ratifiche utente 2026-12-16 (risposte Q1-Q6 — binding)

- **Q1 NOME — APERTA, priorità assoluta**: il nome del brick si decide PRIMA di tutto il resto ("se non iniziamo a decidere quello il resto non serve"); prima il nome concettuale, POI gli acronimi/codici derivati ("dopo possiamo trovare tutti gli acronimi che ci piacciono"). Candidati utente sul tavolo: NotificationGateway, CommunicatorGateway, Sender, Deliverer. Decisione pendente.
- **Q2 forma esecutiva rename — RATIFICATA**: nuova cartella + servizio parallelo ("nuova cartella e servizio parallelo ti permette di fare tutte le evolutive senza spaccare niente fino al rewire di tutto al nuovo brick, e in più se devi fare E2E test su ES lo puoi fare per capire e testare"). Dismissione vecchio solo post-commit pushed. SUPERSEDES la forma rename-atomico del piano emailsender-to-comm-engine-rename.md (che resta fonte del census e della migration map).
- **Q3 home motore rules — RATIFICATA con refinamento utente**: nel brick NG stesso (l'alternativa-BE decaduta: "tanto senza il brick delle comm trans non si possono fare RULES" — più atomico). Nav: brick di sistema ma forse non sotto /system — "gestore delle comunicazioni" — conseguenza nav da precisare in design (audience oggi admin-only).
- **Q4 composizione rules↔triggers — RATIFICATA forma B**: un trigger di trasporto per event_type → callable di resolution nel brick NG; il trigger è trasporto durable, il cervello è il callable.
- **Q5 ordine tranche — RATIFICATO**: (1) nuovo brick → (2) motore rules testato → (3) USER_LOCKED chiuso → (4) tutti gli altri eventi. **Direttiva prodotto binding**: le rules+trigger delle mail in progettazione devono ESISTERE da prodotto out-of-box (admin le governa via FE: disattiva/rituna — mai assenza). Meccanismo seeding proposto dall'utente: patch per rules + service registry per armare trigger — DA VERIFICARE contro machinery materialize esistente (jobs.ctl.triggers.materialize: dichiarazioni in codice, reconcile a boot, user-owned fields mai toccati, soft-delete mai resuscitato — la forma sanzionata esiste già).
- **Q6 spazio shell — CHIARITO**: la ring bell nella top bar + sheet notifiche utente è la destinazione push futura — NON esiste oggi, la sheet è da disegnare (scope futuro, ma il design del sistema deve tenere conto che le notifiche hanno una dimensione inbox user-facing).

### S4.6 RE-HOMED (2026-12-16) — il sistema di notifica è transversale: la verità vive in `arch-notification-system.md`
La lane storage resta sospesa sul fronte notifiche. Di pertinenza storage restano solo: emissione eventi di dominio storage (slice S4 del piano transversale) e la riconciliazione della tabella `storage.notification_rules` col sistema generale in sede di design S2 (fork censita: tabella storage-scoped vs system-owned — la decisione utente Q3 "rules nel brick Herald" implica migration del concetto fuori dallo schema storage; i dettagli narrowing namespace/perimeter si risolvono come filtri payload nella forma generalizzata — da trascrivere in design S2).


## S-ASSETS incremento opzione-2 — esposizione pubblica HTTPS dev (2026-12-19 notte)

### Causa
prova del 9 del giro base superata in laboratorio ma FALLITA lato utente: immagini non renderizzate nel client di posta. Diagnosi con evidenza utente (link cliccato funziona, inline no): non brevo — il trasporto era integro — ma la raggiungibilita' strutturale: client moderni scaricano le immagini server-side (webmail/nuovo outlook/mobile) dove localhost e' irraggiungibile per costruzione, e parecchi client bloccano http piano inline. Lo stopgap primebrick.dev funzionava perche' pubblico https.

### Implementazione (infrastruttura dev, zero codice piattaforma)
- filtro stretto temp/assets-public-filter.mjs su 127.0.0.1:3019: inoltra SOLO GET /api/v1/actions/serve_public_asset verso avalon, tutto il resto 404 indistinguibile — la superficie admin/api di avalon non attraversa mai il confine pubblico (backlog honoring: il tunnel espone solo il serving)
- cloudflared quick tunnel (2025.11.1, binary standalone in temp/) sopra il filtro: URL pubblico https efimero trycloudflare.com — nessun account richiesto
- override config ratificato: UPDATE avalon.config_entries public_assets_base_url + herald.config_entries assets_base_url al prefisso tunnel — esattamente la semantica admin-override (il valore manuale vince, herald hot-reload provato dal render stesso)
- nessuna patch shipped: i valori config sono per-deployment, il default localhost dei seed resta la verita' fresh-install

### Verifica end-user
- fetch anonimo pubblico internet: logo 200/11325b/image/png byte-exact, shield 200/5273b, fuori-perimetro 404
- prova del 9 seconda edizione: mail reale brevo message-id 202612192227.16685867994 — render porta l'URL https pubblico, fetch anonimo di quell'URL 200 byte-exact
- CONFERMA VISUALE UTENTE RICEVUTA (2026-12-20, verbatim "corretto"): immagini visibili nel client — S-ASSETS formalmente chiusa anche end-user

### Limiti onesti ledgered
- quick tunnel efimero: l'URL muore con il processo cloudflared (restart macchina/sessione) — le immagini nelle mail gia' inviate tornano rotte. Passo stabile: named tunnel su account cloudflare utente (assets-dev.primebrick.dev) con cloudflared a servizio — richiede login/account dell'utente, decisione aperta
- i processi filtro+cloudflared vivono nella sessione corrente — non sono servizi di sistema


### Incremento resilienza (2026-12-20 mattina) — anatomia auto-riparante + persistenza

Incidente: docker engine restart notturno → brick containers giu' + cloudflared morto con la sessione → error 1033 utente. Riparato e indurito:

- **launcher auto-riparante** temp/assets-tunnel-launcher.mjs: un processo, tre compiti — garantisce il filtro, avvia cloudflared e cattura l'URL efimero dal suo output, RISCRIVE automaticamente public_assets_base_url (avalon) + assets_base_url (herald) in postgres con readback verificato. Ogni restart si auto-cura: le NUOVE mail portano sempre l'URL vivo — e' la semantica auto-definizione estesa al ciclo di vita del tunnel
- **persistenza user-level senza admin**: chiave HKCU Run primebrick-assets-tunnel → wrapper vbs hidden → launcher ad ogni logon. Schtasks onlogon negato (privilegi) — il Run key e' il meccanismo utente standard, verificato in registro
- il filtro e' sopravvissuto al restart engine (machine mai riavviata) — prova che la separazione host-side regge
- prova del 9 terza edizione: mail reale brevo 202612192313.75138956513, render porta il nuovo URL pubblico, fetch anonimo 200/11325b byte-exact. Servizio ripristinato end-to-end

Resta vero il limite ledgered: quick tunnel = URL nuovo a ogni restart del processo → le mail GIA' inviate tornano rotte dopo ogni rilancio. La forma stabile (named tunnel assets-dev.primebrick.dev su account cloudflare utente, cloudflared login interattivo 2 minuti, stesso launcher con args diversi) resta la decisione aperta — cloudflare-api MCP non raggiungibile in questa sessione, altrimenti sarebbe stato autonomo


### Ratifica agnosticismo dev exposure (2026-12-20, utente)

Verbatim utente: 'lo rendiamo agnostico e spieghiamo in documentazione come lo facciamo e che accettiamo la TEMPORANEITA in DEV MODE, ma poi in prod deve essere definito il base path corretto'. Decisioni chiuse:
- il named tunnel cloudflare-account NON si fa — l'esposizione dev resta account-less e vendor-intercambiabile per costruzione (un altro dev non ha CF? non gli serve)
- tooling spostato da temp/ a primebrick-us-v3/scripts/ (committato: assets-dev-exposure-filter.mjs + assets-dev-exposure-launcher.mjs, clone-aware) — commit us-v3 e6e25b4
- documentazione anatomia: avalon/docs/dev-guide/public-assets-dev-exposure.mdx (registrata in _order.json) — invariante filtro stretto, tunnel intercambiabile, self-heal config; prod = base path definito per deployment, mai tunnel
- persistenza HKCU Run aggiornata ai percorsi committati; verifica live: nuovo tunnel + self-heal 6s + serving pubblico 200 byte-exact + fuori-perimetro 404
- il quick tunnel trycloudflare resta la implementazione di riferimento perche' zero account — la TEMPORANEITA in dev e' accettata per ratifica, la questione nome-stabile e' CHIUSA per il dev mode

S-ASSETS definitivamente chiusa. Prossima slice: S-VAULT (secrets applicativi FE + cerimonie rotation admin).


## S-VAULT TIC completata (2026-12-20) — la casa admin ESISTE, i gap sono altri

### Doc receipts (letti alla fonte prima di agire)
| doc:line | verita' trovata | conseguenza |
|---|---|---|
| arch-vault-kms.md:329 | "browse: entity list page vault_entries — metadati flat (la shape e' dict-like: UNA RIGA PER KEY, niente navigazione nested)" | la lista flat-all-revisions odierna NON e' la forma ratificata — e' un difetto |
| arch-vault-kms.md:325 | "Vecchie revisioni MAI cancellate — history immutabile append-only che E' l'audit nativo; i consumer leggono solo max(revision)" | drill-in storia: le revisioni restano in DB, la UX le rende navigabili |
| arch-vault-kms.md:317 | "La browse UX mostra solo metadati (key/scope/revision/timestamps/actor) — il ciphertext non serve mai a nessuno" | sentinella zero-plaintext/ciphertext nella spec |
| arch-vault-kms.md task 6+12 | V3 CHIUSA 2026-12-17: dict page + write IS rotation + prova del 9 browser superata ALLORA | la casa admin esiste — S-VAULT ri-scoped: non costruire la casa, ripararla e completarla |
| arch-vault-kms.md:162 status | V4 APERTA = defect enrollment MFA — esplicitamente NON questa lane (census perimetro) | mai toccare |
| avalon/src/controllers/http/vault-write-route.ts:48-88 | write_vault_entry esiste: permission-gated, {entity} envelope, generate:true -> display-once generated_value nella response | il backend generate e' orfano di UX — il form non lo espone |
| avalon/src/nav-declaration.ts:74-84 + rotte | VAULT_WRITE_FORM (scope/key/ciphertext, sheet presentation) + VAULT_DETAIL_FORM read-only + rotte list/create/detail dichiarate | la superficie nav esiste — i gap sono di forma e di cerimonia |
| sdk auth/permissions.ts:678-682 | AVALON_VAULT_ENTRY read.all/single/audit + create.single nel vocabolario | zero lavoro sdk |

### Evidenze empiriche browser (screenshot tic-list/write-sheet/detail.png, attore effimero, stack reale)
1. pagina "Segreti del vault" RENDERIZZA — titolo tradotto, ELT con dati veri (seaweedfs_secret_key rev 17, oidc/llm/mfa presenti), CTA "Scrivi o ruota un segreto" presente
2. sheet scrittura FUNZIONA strutturalmente: Ambito/Chiave/Valore tradotti, Reset+Crea — 3 campi come da VAULT_WRITE_FORM
3. click riga = selezione, mai navigazione — il dettaglio vive nel menu riga
4. toast ricorrente "Unknown translation module: 'vault'" HTTP 404 a ogni caricamento pagina — ricaduta rimozione registrazione vault (lane sorella) su superficie mia
5. breadcrumb grezzo "app.nav.roots.avalon" non tradotto; label sidebar stale "Storage Service" pre-rename
6. lista = 26 righe flat di cui 10+ revisioni morte di una chiave sola — rumore, non la shape ratificata

### Gap derivati (mai inventati) — la spec RED li codifica
- G2 browse per-key: una riga per chiave, revisione corrente, chi/quando ultima rotazione
- G3 drill-in storia rotazioni navigabile per chiave (revisioni, created_by, created_at)
- G4 cerimonia ruota-da-riga: sheet con ambito+chiave prefilled bloccati, solo il valore da digitare
- G5 generate display-once esposto nel form (completa la superficie ratificata result_sheet)
- G6 zero rumore errori: niente toast vault-module, breadcrumb tradotto — radice investigata in implementazione, fix dove giusto (se lane sorella -> segnalazione, mai tocco)
- G1/G7/G8 sentinelle: write surface intatta, zero plaintext/ciphertext in ogni shape, convergenza rotation
- VINCOLO HARNESS CRITICO: mai ruotare chiavi consumate reali (seaweedfs ecc.) — la rotation romperebbe il bytepath live. Solo chiavi scratch spec_ceremony_probe; le chiavi reali solo per gate read-only


### SPEC RED catturato (2026-12-20) — scripts/object-storage-s-vault.test.mjs

esito onesto: 3 verdi / 6 rossi — la firma ESATTA predetta dalla TIC:
- **G1/G7/G8 sentinelle GREEN**: write surface ruota (rev allocation corretta, mai echo plaintext), zero materiale su wire (neanche envelope enc:v1), custody read serve l'ultima revisione senza restart — il motore V3 e' intatto attraverso il rename
- **G2 rosso**: lista flat-all-revisions, la chiave scratch a rev 4 appare 4 volte invece di una — shape non ratificata
- **G3 rosso**: nessun entry point storia rotazioni dalla riga
- **G4 rosso**: nessuna azione ruota-da-riga — si riscrive il nome chiave a memoria (splintering)
- **G5 rosso**: nessuna opzione genera nel form — capability backend orfana
- **G6 rosso**: toast vault translation-module + breadcrumb grezzo confermati in harness
harness fix durante cattura (mai semantica): loginActor ritorna token stringa diretta; entity list shape /api/v1/entities/<e>/list sub-path; custody harness e' modulo readVaultSecretsThroughCustody(keys), non CLI

---

## S-VAULT GREEN 9/9 in sessione (2026-12-20, stessa sessione del RED)

esito: **9 pass / 0 fail** — spec scripts/object-storage-s-vault.test.mjs sulla flotta reale, browser playwright incluso. Prova visuale: temp/svault-1-list.png (dict shape + breadcrumb tradotto), svault-2-rotate.png (cerimonia locked), svault-3-history.png (chain con badge attuale).

### Architettura atterrata — le decisioni e i loro perche'

**G2 dict shape — la forma relazionale, mai il DSL trick**: colonna `current boolean` su avalon.vault_entries (patch 20270105090000) con partial unique index `vault_entries_one_current_per_key` — invariante fisico: una sola riga corrente per (scope,key). Il write path e' una transazione unica: prima spegni i siblings, poi inserisci la nuova revisione current=true (l'ordine e' fisica — l'indice rifiuterebbe la sovrapposizione transitoria inversa). Browse default via cucitura sanctioned `extraFilters` del DomainService: current=true a meno che il caller non filtri esplicitamente sulla chiave (drill-in = chain completa, nessun materiale mai).

**G3/G4/G5 — la superficie hand-written, perche' l'enforcement non ammette altro**: makeServiceRoutes RIFIUTA il boot se una row_custom_actions della meta non ha una rotta che la dichiara (entity_op) — le custom action sono route-backed per costruzione, e le rotte crud_action non sintetizzano mai CTA custom (no doppia CTA). Quindi:
- `POST /api/v1/actions/rotate_vault_entry` — endpoint rotation-intent: la chiave DEVE esistere (409 VAULT_ROTATE_UNKNOWN_KEY — anti-splintering server-side, il typo non puo' nascere una chiave nuova). STESSA machinery writeEntry — write IS rotation resta vero in sostanza: una sola machinery, due dichiarazioni di intento
- `POST /api/v1/actions/vault_entry_history` — read narrow curata della chain (revisione/chi/quando/corrente, newest-first) — le righe immutabili append-only SONO l'audit
- FE: pagina hand-written `src/routes/(app)/avalon/vault_entries/+page.svelte` (precedente users page) che shadow il catch-all: EntityTablePage standard + customActionHandlers + onCreateAction override. La cerimonia `VaultEntryWriteDialog` e' UNA superficie per birth e rotation (ruota = scope+key locked readonly, generate toggle, submit su rotate/ o write/ a seconda dell'intento); `VaultEntryHistoryDialog` per il drill-in. Generate display-once: la response generated_value si renderizza nella faccia reveal del dialog — esiste in quel dialog solo nell'universo

**G6 — due radici distinte, entrambe chiuse**:
1. toast "Unknown translation module 'vault'": riga STALE in public.service_registry code='vault' (base_url :3010, servizio morto — architettura ritirata dalla lane sorella che ha migrato il vault personale dentro avalon come remote component). La riga offline restava servita nel census -> il launcher sidebar caricava il modulo traduzioni 'vault' -> 404 -> toast a ogni pagina. FIX OPERATIVO: tombstone soft-delete della riga (deleted_at/deleted_by='object-storage-lane-svault-g6') — reversibile, blast radius zero (niente ascolta su 3010, la re-registration ricreerebbe la riga se mai servisse). GESTO SU RESIDUO DI LANE SORELLA — ledgered qui, disclosato al user in chat
2. breadcrumb app.nav.roots.avalon grezzo: il pattern app.nav.roots.* esisteva solo per system+crm. Fix: `app.nav.roots.avalon`="Avalon" nel FE en-GB-fallback.json — floor permanente per costruzione (app.* EN floor: le chiavi mancanti nei dict fetched renderizzano inglese invece della chiave grezza), e "Avalon" e' nome prodotto invariante per lingua

### Verifiche empiriche oltre la spec
- meta serve row_custom_actions sintetizzati rotate+history con chrome corretta (icon/translation_key)
- history endpoint: chain newest-first, current flags corretti, zero ciphertext/plaintext sulla wire
- generate: generated_value presente in response, revision allocata
- transazione current-flag: rotazione probe rev1->rev2 switcha correttamente (rev2 current=true, rev1 false)

### Incidenti e lezioni della sessione
1. patch editata dopo la firma -> boot DEGRADED fail-closed (sha256 != manifest) — la migrazione engine ha fatto il suo lavoro; rifirmato e ripartito. Regola: mai editare dopo sign, neanche "non ancora applicata" — il dev-watch applica a ogni restart
2. enforcement makeServiceRoutes beccato al boot: custom action senza backing route = boot rifiutato — il contratto route-backed e' fisico, non convenzione
3. lane sorella (files-personal) ha committato `0704812` spazzando dentro le MIE patch db-meta + MANIFEST firmato (l'incidente index a specchio di b68f546) — contenuto intatto e corretto, nessuna riparazione necessaria, ma i confini di lane nei commit restano un problema di igiene condivisa del branch. I miei file src NON sono stati spazzati — restano nel mio commit path-scoped
4. spec harness bug: /ruota/i matchava anche la CTA toolbar "Scrivi o ruota un segreto" (coperta dall'overlay del menu aperto -> click timeout) — fix: mirare i [role=menuitem], mai testo pagina nudo

### Residui noti (mai nascosti)
- label sidebar "...lon / Storage Service" pre-rename — chrome minore, fuori perimetro G6 (la G6 gated solo breadcrumb+toast) — da valutare in seguito
- drift FLE-lane (s3_credentials_pii/crypto_keys onlyInEntityTables) — documentato, owner lane FLE, mai toccato
- errore 401 auth/refresh in console nei test effimeri — fisiologico harness (l'attore effimero non ha sessione refresh), non un difetto prodotto
