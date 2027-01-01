# Feature — privacy-core B1: secret hygiene (emailsender api_key FLE write-only + export log PII + secret sweep)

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

## ⚠️ DOTTRINA BINDING — PIANO AGGIORNATO + COMMIT/PUSH OGNI TURNO (decisione utente 2026-12-16, vincolante)

1. **Ogni turno governed — TIC o TOC — aggiorna QUESTO piano prima di chiudere**: task table, verification ledger, decisioni prese. Nessuna eccezione.
2. **Ogni turno governed — TIC o TOC — termina con commit + push** dei file prodotti, piano incluso, SEMPRE.
3. Stop-gate meccanico alla chiusura: spec RED mancante → stop; spec non eseguita GREEN → stop; prova end-user mancante → stop; ledger non aggiornato → stop; commit mancante → stop.
4. Domande aperte → l'utente decide, mai indovinare. Anomalia → STOP → report (max 2 retry).

## PROGRAMMA

- **PADRE/indice**: `analysis-privacy-compliance-us-regulations.md` Parte K — blocco **B1** della decomposizione ratificata.
- **Metodo ratificato**: TIC-1 empirica → TIC-2 spec esaustive → TOC trascrizione. Questo file contiene tutte e tre le fasi.
- **Coordinamento lane parallele**: il piano FLE (`feature-field-security-fle.md` M5.0/M5.1) è lavoro utente attivo su CRM — file disjoint da emailsender, ma il machinery condiviso (`@FieldSecured` reshape hot-bool) è già landed nel working tree e questo blocco lo usa nella forma NUOVA (nudo = cold). Zero overlap sui file: emailsender + sdk/export soltanto.

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| `primebrick-us-v3/storage/src/domain/entities/s3_credential_entity.ts:28-38` | modello ratificato secret FLE: `@FieldSecured()` nudo + `writeMode:"only"`; rotation = rewrite, never read-back; unico consumer apre service-side | forma esatta copiata per `providers.api_key` |
| `primebrick-us-v3/storage/src/services/s3surface.ts:85-121` | proiezione esplicita `Project.field` per la colonna write-only + `openSecuredFieldForService` — "the ONE sanctioned escape", plaintext mai fuori dal processo | stessa composizione per il BrevoClient in dispatchRow |
| `primebrick-us-v3/storage/src/db/dal.ts:20-50` | wiring custody: RedisMeshRootStore + MeshDekCustody + getFieldKeyCustody + openSecuredFieldForService schema-scoped | da replicare in emailsender db/dal.ts con schema "emailsender" |
| `primebrick-us-v3/crm/src/db/dal.ts:1-70` + `crm/src/index.ts:105-113` | wiring FLE mesh: custody nel config dal + `syncCrmMesh()` in `onReady` post factory boot | da replicare identico in emailsender |
| `primebrick-us-v3/emailsender/src/modules/providers/providers.service.ts:1-30` | strip api_key già presente in list; audit soppresso BY REQUIREMENT | strip diventa ridondante con writeMode-only — cleanup commenti |
| `primebrick-us-v3/emailsender/fe/src/ProviderFormPage.svelte:7-9,93-95` | **UX già write-only**: blank-on-edit = keep stored key; create always sends | la composizione writeMode:only è allineata all'UX esistente — zero lavoro FE |
| `primebrick-dal-v3/src/meta/entity-decorators.ts:1064-1076` | reshape landed: `@FieldSecured({hot?, personal_data?})` — nudo = cold | la dichiarazione api_key è nuda (cold, mai queryable) |
| `primebrick-dal-v3/src/cli/primebrick-db.ts:323` | workflow patch: `compare` → review emitted patch → `sign` manifest → commit artifacts | procedura patch expansion/contract |
| live DB `\d crm.crypto_keys` + `\d crm.customers_pii` | shape fisica reference: crypto_keys(subject_id text PK, wrapped_dek text, created_at, destroyed_at); pii(entity_uuid uuid PK, colonne text) | DDL patch A copiato verbatim per emailsender |
| `primebrick-v3-sdk/src/export/index.ts:789` | `logger.info('Row data:', …)` dentro il loop righe — PII leak concreto | fix = rimozione linea |
| `analysis-privacy-compliance-us-regulations.md` Parte K B1 | scope ratificato blocco | questo piano lo esegue |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-16 11:20 UTC | TIC-1 census live providers | ✅ completata | 2 righe `emailsender.providers`, entrambe con api_key plaintext; nessuna tabella `crypto_keys`/`providers_pii` nello schema | migration expand-migrate-contract obbligata |
| 2026-12-16 11:25 UTC | TIC-1 verifica wiring FLE emailsender | ✅ completata | `emailsender/src/db/dal.ts` NON wiring custody (no mesh, no fieldKeyCustody) — CRM/storage invece sì | wiring da aggiungere |
| 2026-12-16 11:30 UTC | TIC-1 consumo api_key | ✅ completata | `email-service.ts:116` `new BrevoClient(config.api_key, …)` da `resolveProvider()` generic find; acceptSend usa solo config.uuid | redesign: projection esplicita + open solo in dispatch |
| 2026-12-16 11:32 UTC | TIC-1 secret sweep entità | ✅ completata | sweep entity files tutti i microservizi: UNICO plaintext secret di entità = emailsender api_key; s3_credential già secured | scope confermato |
| 2026-12-16 11:35 UTC | TIC-1 sweep config secrets be-v3 | ✅ completata | `oidc_client_secret` (`sdk-auth-ports.ts:54`), `idp_client_secret` (`casdoor.service.ts:57`), `mfa_challenge_signing_secret` in config_entries public schema — plaintext presunto in DB | **fuori scope B1** (macchinario diverso, molti lettori) — registrato come candidato blocco futuro in Parte K padre |
| 2026-12-16 11:36 UTC | TIC-1 sweep ai module | ✅ completata | zero api_key/secret in ai config entity (dev usa LLM locale) | nessun item |
| 2026-12-16 11:15 UTC | TOC machine compare | ✅ | `primebrick-db compare` emette patch expand esatta (providers_pii + crypto_keys + anonymized_at) e — safety doctrine — NON dropa la colonna base: contract resta manuale come ratificato | sign devin-agent |
| 2026-12-16 11:18 UTC | TOC patch A applied | ✅ | boot log: `applied 20261216111518_create_...sql`; ext tables count=2; mesh sync green `{"action":"adopted","anchor_sealed":true}` | sigillatura |
| 2026-12-16 11:20 UTC | TOC migration sealing | ✅ | write path governato: 2/2 righe sigillate `enc:v1`; sha256(pre) identici al pre-capture | fidelity proof |
| 2026-12-16 11:20 UTC | **TOC open-fidelity** | ✅ **PROOF** | `fle-verify-open.ts`: sha256(open) MATCH su entrambe le righe — plaintext byte-identico attraverso seal+open, zero-loss dimostrato | patch B |
| 2026-12-16 11:21 UTC | TOC patch B contract | ✅ | boot log: `applied 20261216112200_drop_...sql`; base column count=0; drift residuo = solo noise ext-tables identico a CRM (quirk noto diff-engine, pre-esistente) | spec |
| 2026-12-16 11:35 UTC | spec RED→GREEN iterations | ✅ | 3 fix di spec (version optimistic-locking, export=GET non POST + solo crm dichiara export, customer status required) — nessun fix di implementation | finale |
| 2026-12-16 11:45 UTC | **SPEC GREEN 9/9** | ✅ **PROVA DEL 9** | `node --test scripts/privacy-b1-secret-hygiene-live.test.mjs` — pass 9 fail 0 in sessione sullo stack reale | commit |
| 2026-12-16 11:45 UTC | non-vacuità S8 | ✅ | `Row data` occurrences: 195 in crm.prev.log (pre-fix, 2026-12-15), 0 in crm.log corrente — leak reale soppresso, prova genuina | — |

## Status: 🟢 GREEN — spec 9/9 eseguita in sessione, migrazione zero-loss dimostrata, in commit — Plan date: 2026-12-16 11:50 UTC

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | TIC-1 evidence pass perimetro B1 | ✅ done | 2026-12-16 | receipts + ledger sopra |
| 2 | TIC-2 spec RED esaustiva end-user | ✅ done | 2026-12-16 | Parte 2 — file spec scritto prima dell'implementazione |
| 3 | TOC-A emailsender FLE: entity flip + custody wiring + boot sync + dispatch redesign | ✅ done | 2026-12-16 | typecheck green entrambi i repo |
| 4 | TOC-B migration expand-migrate-contract (2 righe, zero loss) | ✅ done | 2026-12-16 | open-fidelity byte-identica, hash MATCH ×2 |
| 5 | TOC-C export log PII removal | ✅ done | 2026-12-16 | sdk export/index.ts — riga rimossa; S8 green + non-vacuità 195→0 |
| 6 | Spec GREEN eseguita in sessione + prova del 9 end-user | ✅ done | 2026-12-16 | 9/9 GREEN sullo stack reale |
| 7 | Ledger + commit + push | ✅ done-in-reality | censimento 2027-01-01 | header closure 🟢 GREEN 'in commit' + spec 9/9 ledgered — riga stale corretta nel censimento chiusura lane |

---

## Parte 1 — TIC-1: evidenza empirica consolidata

### 1.1 Lo stato attuale (tutto verificato live/file)

| Fatto | Evidenza |
|---|---|
| `providers.api_key` plaintext `nullable:false` | `provider_entity.ts:23-24` |
| 2 righe live con plaintext keys | query live `count=2, with_key=2` |
| esposizione read: list masked ma **GET singola ritorna la chiave** | `providers.service.ts` maskListRow solo su list; entity route `/api/v1/entities/provider/:uuid` serve la row completa |
| consumo legittimo: solo dispatchRow per BrevoClient | `email-service.ts:114-117` |
| acceptSend NON usa la chiave (solo config.uuid) | `email-service.ts:69-84` |
| emailsender non ha wiring FLE | `emailsender/src/db/dal.ts` — nessun mesh/custody |
| FE già write-only semantics | `ProviderFormPage.svelte:7-9,93-95` |
| export log leak | `export/index.ts:789` in loop |
| migration machinery: patch dir `db-meta/patches`, CLI `primebrick-db compare/sign` | `database-patch-check.ts`, `index.ts` dbPatches block |

### 1.2 Decisioni di design fissate in TIC (non si riaprono in TOC)

1. **Forma dichiarazione**: `@FieldSecured()` nudo (cold — la chiave non è MAI queryable né displayable) + `@Column({ nullable: true, writeMode: "only" })` — mirror esatto S3. `nullable:true` perché rotation=rewrite e la colonna fisica vive solo in ext.
2. **writeMode:"only" è la scelta giusta** (non solo FLE): nessuno — nemmeno admin, nemmeno grant fieldsecurity — deve poter rileggere la chiave via API. La UX è già write-only. Coerente con la dottrina S3 ratificata.
3. **Apertura service-side solo in dispatchRow**: nuovo metodo privato `openProviderApiKey(providerUuid)` — projection esplicita + `openSecuredFieldForService`. resolveProvider resta generic (acceptSend non tocca mai la chiave).
4. **Migration**: expand-migrate-contract in due patch con sigillatura tramite **write path governato** (PUT del plaintext esistente attraverso l'entity service già flippato) — zero sealing custom, zero plaintext su file, memory-to-memory. Census: 2 righe — ma la perdita non è mai un'opzione a nessuna scala.
5. **Patch hand-written mirroring CRM DDL** + sign CLI: il conversion-case (colonna esistente plaintext→secured) è greenfield nel diff machinery (evidenza M5.0 lane parallela); le DDL sono triviali e copiate verbatim dalle shape live CRM. Se `primebrick-db compare` post-flip emette artifacts coerenti si usa il canale macchina; altrimenti hand-signed (fallback ratificato M5.0 "worst case patch hand-signed"). Retry budget 2, poi STOP.
6. **Nessuna email reale verso Brevo nella spec**: side effect esterno non autorizzato. La prova end-user del path dispatch = fidelity hash della chiave aperta service-side (byte-identica al plaintext pre-migration) + costruzione client. Invio reale solo se l'utente lo chiede esplicitamente.
7. **be-v3 config secrets** (oidc/idp/mfa signing): fuori scope — candidato blocco futuro (macchinario config_entries diverso, molti lettori, serve design a sé).
8. **sender_log payload/recipients plaintext**: fuori scope B1 — è communications-protection/retention (B2/D9), non secret hygiene.
9. **Spec file location**: `primebrick-workspace/scripts/privacy-b1-secret-hygiene-live.test.mjs` — precedente lane parallela (`fle-m50-*.mjs`).

---

## Parte 2 — TIC-2: spec RED definitiva end-user

File: `primebrick-workspace/scripts/privacy-b1-secret-hygiene-live.test.mjs` — sezioni (ognuna pass/fail esplicito):

| # | Sezione | Cosa prova | Canale |
|---|---|---|---|
| S1 | create provider nuovo via `POST /api/v1/entities/provider` con api_key | write path accetta e sigilla | HTTP |
| S2 | attacker-view DB post-contract: `providers` base **non ha la colonna** api_key; `providers_pii` contiene ciphertext shape `enc:v1:`; `crypto_keys` ha il subject | attacker view cifrata | DB |
| S3 | GET list + GET :uuid → nessun campo `api_key` in nessuna forma (né plain né cipher) nel wire | write-only sul wire | HTTP |
| S4 | migration fidelity: sha256 del plaintext pre-migration == sha256 del service-side open post-migration (per le 2 righe esistenti) | zero-loss migration | DB+script |
| S5 | rotation: PUT con nuova api_key → ciphertext sostituito, open della nuova = nuovo plaintext; PUT senza api_key → ciphertext invariato (keep semantics) | rotation = rewrite | HTTP+DB |
| S6 | regression boot/meta: servizio boot green, meta endpoint serve, list risponde 200 | nessuna regressione | HTTP |
| S7 | export hygiene: export di un'entità con valore-sentinella univoco → i log del processo NON contengono il valore né la shape row-array | PII non più nei log | HTTP+log stream |
| S8 | custody fail-closed: riga crypto_keys assente per subject fittizio → open fallisce (no silent plaintext) | fail-closed | script |

Pre-state capture obbligatorio prima della migration: sha256 dei 2 plaintext esistenti (memory-only, mai loggati/scritti).

---

## Parte 3 — TOC: trascrizione implementativa

### 3.1 Modifiche codice (file per file, esatto)

**`emailsender/src/domain/entities/provider_entity.ts`**:
```
- import Column, Entity, Key, Unique, UUID, EntityBase, Auditable, Deletable
+ aggiungere FieldSecured agli import
- @Column({ nullable: false }) api_key: string;
+ @FieldSecured()
+ @Column({ nullable: true, writeMode: "only" })
+ api_key?: string;
```

**`emailsender/src/db/dal.ts`** (mirror CRM):
```
+ import RedisMeshRootStore, MeshDekCustody, syncMeshFromInfra, anchorExistsPg, getRedisClient, logger, openFieldValue
+ let meshStore/custody module singletons
+ getDal config: fieldKeyCustody: new MeshDekCustody(meshStore)
+ export getFieldKeyCustody()
+ export openSecuredFieldForService({subject, ciphertext}) — schema "emailsender" (mirror storage:39-49)
+ export syncEmailsenderMesh() — mirror syncCrmMesh verbatim
```

**`emailsender/src/index.ts`**:
```
+ import syncEmailsenderMesh
+ onReady: async () => { await syncEmailsenderMesh(); }  (verificare se onReady già esiste — se sì, aggiungere la call)
```

**`emailsender/src/services/email-service.ts`**:
```
+ import openSecuredFieldForService dalla db/dal + Project dal dal-pg
+ private async openProviderApiKey(providerUuid): 
    svcFor(ProviderEntity).find con projection esplicita [uuid, api_key] + filter uuid
    ciphertext missing → throw Error("provider secret unreadable")
    return openSecuredFieldForService({ subject: providerUuid, ciphertext })
~ dispatchRow: const apiKey = await this.openProviderApiKey(config.uuid);
  new BrevoClient(apiKey, config.api_endpoint ?? …)
```

**`emailsender/src/modules/providers/providers.service.ts`**: cleanup — maskListRow ora dead code (writeMode-only esclude a monte); rimuovere mask + aggiornare commento obsoleto "get still returns the stored key" (non più vero).

**`primebrick-v3-sdk/src/export/index.ts`**: rimuovere la riga 789 `logger.info('Row data:', …)`. Nient'altro (749/837 loggano metadata strutturali — non PII, registrato, fuori scope).

### 3.2 Migration runbook (sequenza esatta, zero-loss)

1. **Pre-capture**: sha256 dei 2 plaintext esistenti (memory-only).
2. **Patch A expand** `emailsender/db-meta/patches/<ts>_create_providers_pii_crypto_keys.sql`:
   ```sql
   CREATE TABLE emailsender.crypto_keys (subject_id text PRIMARY KEY, wrapped_dek text, created_at timestamptz not null default clock_timestamp(), destroyed_at timestamptz);
   CREATE TABLE emailsender.providers_pii (entity_uuid uuid PRIMARY KEY, api_key text);
   ```
   (shape esatta dalle DDL live CRM — verificare FK/ritorno compare)
3. **Flip dichiarazione + wiring** (3.1) — commit codice.
4. Boot emailsender nuovo → mesh sync → **sigillatura via write path governato**: per ognuna delle 2 righe, `PUT /api/v1/entities/provider/:uuid` con `api_key` = plaintext originale → write path sigilla in ext. Verifica: ext rows presenti, open service-side hash-match.
5. **Patch B contract** `<ts+1>_drop_providers_api_key_base.sql`: `ALTER TABLE emailsender.providers DROP COLUMN api_key;`
6. Spec completa GREEN.

Residual risk onesto: la macchina `primebrick-db compare` potrebbe emettere gli artifacts in forma diversa dal hand-written (FK, index extra, ordine). Mitigazione: compare-first, adattare le patch alla forma macchina; hand-sign solo se necessario. Manifest sign via CLI `primebrick-db sign`.

### 3.3 Vincoli di non-collisione

- File toccati: solo emailsender/* + sdk/src/export/index.ts + workspace scripts/plans. Mai CRM/storage/dal/core/fe — lane utente attive.
- Commit scoped per repo: `primebrick-us-v3` solo file emailsender; `primebrick-v3-sdk` solo export/index.ts; `primebrick-workspace` piano+spec. Mai `git add -A`.

---

## Parte 4 — Prova del 9 end-user (definizione di chiusura)

1. Spec live GREEN tutte le sezioni S1-S8 eseguita in questa sessione sullo stack reale.
2. Dimostrazione attacker-view: output `psql` leggibile in chat — ciphertext dove prima c'era plaintext.
3. Dimostrazione fidelity: hash match pre/post migration.
4. Ledger aggiornato + commit pushati per repo.

---

> **Lifecycle rules**: plans live here; only fully-done plans move to `COMPLETED/`. PADRE programma: `analysis-privacy-compliance-us-regulations.md` Parte K blocco B1.
