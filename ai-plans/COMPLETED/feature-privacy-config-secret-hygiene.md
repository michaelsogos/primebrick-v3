# ⚠️ SUPERSEDED 2026-12-16 — IL LAVORO CONTINUA IN `arch-vault-kms.md`

> Per direttiva utente ("portiamo M10 e tutte le nostre evidenze di là, e seguiamo
> quel piano, si riparte") tutta l'evidenza e lo stato di questo piano sono migrati
> nella lane vault dedicata **`arch-vault-kms.md`** — che è il veicolo esecutivo del
> blocco B1.5 / M10-config-slice da quel momento. Questo file resta come memoria
> storica del percorso TIC (rebuke, correzioni, decisioni intermedie): è la
> provenance, mai cancellarlo, ma NON si aggiorna più. Ogni aggiornamento va là.

# Feature — privacy-core B1.5: config-secret hygiene (config_entries secrets → FLE envelope in-place)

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

## ⚠️ DOTTRINA BINDING — PIANO AGGIORNATO + COMMIT/PUSH OGNI TURNO (vincolante)

1. Ogni turno governed aggiorna QUESTO piano prima di chiudere. 2. Ogni turno termina con commit+push. 3. Stop-gate: spec RED mancante → stop; spec non GREEN → stop; prova end-user mancante → stop; ledger non aggiornato → stop; commit mancante → stop. 4. Domande aperte → utente decide, mai indovinare.

## PROGRAMMA
- PADRE: `analysis-privacy-compliance-us-regulations.md` Parte K — blocco **B1.5**, candidato emerso dallo sweep B1, **anticipato per decisione utente** (2026-12-16: "lo possiamo anticipare secondo me!").
- Predecessore consumato: B1 `feature-privacy-secret-hygiene.md` — il pattern FLE write-only + migration expand-migrate-contract è PROVATO e viene generalizzato qui.

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| live census 2026-12-16 | secret keys plaintext in 5 schemi | scope census — vedere Parte 1 |
| `primebrick-v3-sdk/src/config/type-capabilities.ts` | ALL_TYPES: nessun tipo `secret` — i secret oggi sono plain `string` | serve nuovo tipo o marker |
| `primebrick-v3-sdk/src/config/config-loader.ts` | cache in-memory key→value caricata a boot; consumer leggono plaintext dalla cache | **il chokepoint unico**: open-at-load qui = ogni consumer invariato |
| `primebrick-be-v3/src/modules/auth/config-entries.meta.ts` | zero occorrenze "secret" — nessun masking nei read path config | wire exposure oggi: admin legge plaintext via API |
| `primebrick-us-v3/kms/src/controllers/http/kms-actions-route.ts:61-255` | KMS service = mesh-root management (ceremony/wrap/unwrap probes), NON vault general-purpose | Option B richiederebbe surface nuova; Option A no |
| `analysis-privacy-compliance-us-regulations.md` Parte K B1.5 | scope ratificato come candidato | questo piano lo esegue |

## VERIFICATION LEDGER
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-16 12:05 UTC | census live secret keys | ✅ | system: idp_client_secret, mfa_challenge_signing_secret, notification_alert_secret, oidc_client_secret; ai: llm_api_key; job: gateway_public_secret(+header); kms/boilerplate/storage: service_client_shield_secret(+header); storage: seaweedfs_secret_key | tutte in scope |
| 2026-12-16 12:06 UTC | shape probe valori | ✅ **plaintext provato** | substring probes: hex/raw leggibili (`52725530…`, `primebri…` literal, `not-requ…`, `__ROTATE…`) — zero envelope enc:v1 | migration expand-migrate-contract necessaria |
| 2026-12-16 12:07 UTC | type system probe | ✅ | nessun ConfigType secret — validation rules 32-256 chars su string plain | design nuovo marker |
| 2026-12-16 12:08 UTC | KMS capability probe | ✅ parziale — **superficiale, corretta dopo challenge utente** | kms service: 6 action routes mesh-root only; root_anchor 1 row; ceremony Shamir K-of-N con distribution EMAIL (mai S3, mai PG shares) | vedere correzione sotto |
| 2026-12-16 13:00 UTC | **REBUKED — binding decision scoperta che la mia analisi violava** | 🔴→✅ correzione strutturale | `arch-object-storage.md` linea ~461: **decisione binding 2026-12-13 — i secret a PG MUOIONO, object storage diventa l'UNICO vault** ("non ha senso tenere un piede in 2 scarpe"); genesi correzione: object storage NATO dal problema KMS; BYOK first-class; classificazione two-tier per-candidato APPROVATA ma MAI eseguita. La mia "Option A FLE-in-place in config_entries" contraddiceva una decisione ratificata — TIC superficiale, documentato come defect signal | riscrittura piano attorno al vault binding |
| 2026-12-16 13:05 UTC | probe physical shape vault | ✅ | object bytes oggi NESSUNA encryption at-rest in bytepath/s3surface (B7 pendente) — ma per secret la composizione è diversa: payload FLE-envelope cifrato PRIMA del byte path, object store tiene solo ciphertext indipendentemente da B7. result_sheet display-once channel esiste già (`entity-router.ts:186-211`) — la primitiva UX esatta per reveal-once. DictPage password/secured widget esiste in fe-v3 (utente: "abbiamo già fatto qualcosa, estendibile") | composizione KMS-FLE+S3 validata come territorio |
| 2026-12-16 17:30 UTC | **PIANO SUPERSEDED — migrazione completa in arch-vault-kms.md** | ✅ chiusura | direttiva utente: M10 + tutte le evidenze nella lane vault dedicata, piani interconnessi per mai-perdere-traccia; questo file diventa memoria storica frozen | il lavoro continua là |
| 2026-12-16 17:00 UTC | **TIC bootstrap+surface — evidence complete + raccomandazioni agente** | ✅ | boot sequence verificata (create-microservice.ts): 2.5 migrations → 2.6 fabric key provider (direct-DAL, mai NATS — NATS non ancora up) → 3 ConfigLoader (cache in-memory, nats_url require → exit(1) downstream = effettivamente mandatory) → 6 NATS fatal. Mesh sync oggi POST-boot (emailsender index.ts:92) — spostabile pre-loader perché syncMeshFromInfra usa solo Redis+PG. **Raccomandazione merge-vs-separate: SEPARATO** — 5 ragioni ledgerate in Parte 2.7. External surface vault: ZERO hit nei piani — mai contemplata, lane seed task 6 dice "no public asset enforced"; s3_credentials consumer unico = client esterni file-storage. **SCOPERTA STRUTTURALE: `arch-vault-kms.md` esiste — lane dedicata vault seedata 2026-12-14, MAI iniziata, task table 7 voci che copre esattamente questo perimetro** (incluso fork config migration shape piena-vs-vault_ref). Collision rules: file owned dalla lane vault — read-coordination sola | utente decide assorbimento lane; spec RED dopo |
| 2026-12-16 16:00 UTC | **NAMING binding utente — VaultStorage/FileStorage figli di S3** | ✅ ratifica | utente: "visto che sarà S3 vorrei fosse composto VaultStorage e FileStorage, in modo che siano ben delineati e differenziati ma anche che sono storage, figli di S3". Conseguenze: (1) il vault prodotto si chiama **VaultStorage** — superficie del servizio storage, mai byte-path; (2) la superficie file esistente diventa **FileStorage** — stessa famiglia, delineazione esplicita; (3) ombrello = il servizio storage/S3 stesso; (4) `SecretVault` sdk fabric perde il nome che mente — assorbito in M10 convergence; (5) accessor sdk per i servizi nasce col nome della famiglia vault | consumer census + migration mechanics TIC |
| 2026-12-16 15:00 UTC | **DECISIONI UTENTE binding — M10 stolen + boundary ratificato** | ✅ ratifica | (1) **timing: il programma privacy RUBA M10** — config-secrets-converge si esegue ORA in questa lane (utente: "non possiamo anticipare e rubargli M10 e fare tutto noi?"); (2) **boundary entity-secrets RATIFICATO**: provider emailsender = business entity — FieldSecurity+permessi, NON vault/config; custody indiretta via DEK+root key, ciphertext in PG ext; vault surface = config-class mai dominio tenant; (3) `_pii` naming verificato canon ratificato (crm-customer-model-local-address.md:294-300) + live PG — ciò che fu debellato è il fact `secured_tier` | TIC M10-config-slice aperta |
| 2026-12-16 14:00 UTC | **DEEP-READ pieces FLE 1/10/11 dopo secondo rebuke utente — LA RISPOSTA ERA GIÀ RATIFICATA** | ✅ architettura estratta | F11.2 RATIFICATA 2026-12-15 (feature-field-security-fle.md:~1783): config secrets (candidato C) **convergono in KMS custody** — "il vault-tier object-storage diventa superficie prodotto/browse sopra materiale KMS-custodied — le due lane si compongono, mai si contraddicono: object-storage = surface+persistenza versionata, KMS = custody engine. Migration path incluso in v1". Root key: MAI dove viaggia cifrato — mesh volatile (RAM+Redis) + anchor passphrase-wrapped in PG + Shamir shares umani. **T1 era falso problema**: il mesh root non dipende da seaweedfs (solo Redis+PG) → seaweedfs_secret_key PUÒ essere KMS-custodied senza circolarità. T3 evaporata: vault entries non sono file upload (utente). **B1.5 = la fetta config-secrets del milestone M10 FLE** (`config secrets converge` verbatim in M10, linea ~1975) — lavoro già scopato nella lane FLE, non invenzione nuova | riscrittura analisi finale |
| 2026-12-16 13:08 UTC | turtle-problem census | ✅ | (1) storage legge `seaweedfs_secret_key` da config a boot — non può vivere nel vault che esso stesso serve; (2) mesh root key vive in redis+RAM, anchor in PG `kms.root_anchor` — persistenza KMS-in-object-storage "è plausibile ed è esattamente il territorio della genesi" (arch-object-storage) ma deep-analysis pendente; (3) scan gate per secret-bytes: fit da verificare — vault entries non sono file untrusted | classificazione two-tier |
| 2026-12-16 12:30 UTC | **vault deep-probe dopo challenge utente** | ✅ **CORREZIONE BINDING** | (1) `SecretVault` ESISTE: `system.secret_vault_generations` PG-backed, SDK engine con policies/refs/rotation generico — oggi istanziato SOLO per fabric message-key material (WP-A5, rotation oraria, window 7gg, forward secrecy); mai su S3 — PG system schema. (2) `VaultTransitKmsProvider` HashiCorp ESISTE come adapter validato (container vault-dev live, test rotations ieri) ma NON è il custody path wired. (3) custody live = mesh interno: wrapped_dek `wrapped:v1:1:` + root_anchor `anchorseal:v1:` — formato provato su righe reali. (4) Nessuna evidenza S3 in nessun path vault/custody. | Option space B1.5 si allarga: SecretVault è machinery GENERICA riusabile |

## Status: ✅ VERIFIED COVERED — il blocco B1.5 è stato eseguito come fetta config-secrets del milestone M10 FLE nella lane vault (`arch-vault-kms.md`: spec 14/14 GREEN + prova del 9, chiuso 2026-12-17) — questo file resta memoria dell'analisi TIC; classificato covered nel censimento 2027-01-01 — archiviato

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | TIC-1 evidence census + KMS capability | ✅ quasi done | 2026-12-16 | Parte 1 — restano 2 probe minori |
| 2 | Decisioni utente su open questions | ⏳ attesa | — | Parte 2 |
| 3 | TIC-2 spec RED esaustiva | ⏳ not done | — | dopo decisioni |
| 4 | TOC implementazione + migrazione | ⏳ not done | — | |
| 5 | Spec GREEN + prova del 9 + ledger + commit | ⏳ not done | — | |

---

## Parte 1 — TIC-1: evidenza empirica

### 1.1 Il census completo dei secret in config_entries (live, 2026-12-16)

| Schema.key | Consumatore | Shape oggi |
|---|---|---|
| system.oidc_client_secret | be-v3 auth (sdk-auth-ports:54) | plaintext hex |
| system.idp_client_secret | be-v3 casdoor config | plaintext |
| system.mfa_challenge_signing_secret | be-v3 MFA challenge signing + TOTP encryption derivation | plaintext hex 64 |
| system.notification_alert_secret | be-v3 notifications | plaintext hex 64 |
| ai.llm_api_key | ai service LLM provider | placeholder "not-required" in dev |
| job.gateway_public_secret | job-handler gateway auth | empty in dev |
| storage.seaweedfs_secret_key | storage S3 backend auth | plaintext literal |
| kms/boilerplate/storage.service_client_shield_secret(+header) | inter-service auth shield | `__ROTATE…` placeholder in dev |

### 1.2 Architettura di consumo (verificata)

```
config_entries row (plaintext value)
      │  boot: ConfigLoader.load() — cache Map key→value IN-PROCESS
      ▼
consumers leggono dalla cache — plaintext necessario in-process
(fisica identica al Brevo key di B1: l'API esterna/protocollo vuole il segreto)
```

**Il chokepoint unico è `config-loader.ts`** (sdk): ogni servizio carica qui. Open-at-load in questo punto = tutti i consumer invariati.

### 1.3 Le due opzioni di design (evidenza a supporto)

| | **A — FLE envelope in-place** | **B — KMS vault centrale** |
|---|---|---|
| Cosa | value column cifrata enc:v1; aperta in-process al load/update | secret escono da config_entries in vault kms schema; fetch RPC runtime |
| Machinery | **esiste e provata** (B1: seal/open, custody, mesh) | non esiste: serve vault surface + RPC + cache + invalidazione |
| Consumers | **zero modifiche** (plaintext dalla cache come oggi) | ogni consumatore ricablato |
| Wire exposure | chiusa con write-only semantics sul write/read config API | chiusa |
| Disponibilità | nessun nuovo coupling (DEK in-schema) | coupling runtime su kms service per ogni avvio |
| Migrazione | expand-migrate-contract collaudato in B1 | move+rewire molto più invasiva |
| Nota post-challenge | — | **il SecretVault ESISTE già** (`secret-vault.ts` sdk, engine generico policies+rotation, PG system schema) — oggi solo per fabric message-keys. NON è su S3 (verificato: nessun path S3/storage in vault/custody). Opzione B rivista: estendere policies del vault esistente, non costruirne uno nuovo |
| Scrittura | write path config API sigilla prima del write | vault write API |

**❌ CONCLUSIONE REVOCATA 2026-12-16 (rebuke utente)**: la decisione binding 2026-12-13 (`arch-object-storage.md`) ha già stabilito che i secret a PG muoiono e object storage diventa l'UNICO vault. Option A (FLE-in-place in config_entries) è quindi **fuori dalla direzione ratificata** — non si apre. La questione vera non è SE i secret escono da config_entries, ma COME il vault compone: KMS-FLE + object-storage + FieldSecurity + UX display-once. Questo piano diventa la **TIC vault slice** che la decisione del 2026-12-13 dichiara pendente e mai eseguita — il suo deliverable ratificato è la classificazione empirica per-candidato (two-tier: vault-migratable vs internal-only-hidden).

### 1.4 Probe ancora aperte (TIC-1 residua, next turn)

1. Write path config: dove il config update API scrive value — punto esatto di sigillatura.
2. `service_client_shield` chicken-and-egg: il caricamento dello shield secret stesso a boot — ordine mesh-sync vs config load (mesh sync needs pg+redis only — NO circularità, da confermare nel boot flow be).
3. mfa_challenge_signing_secret derivazione TOTP: la migrazione byte-identica non tocca il valore — nessun impatto enrollment (confermare reading il consumer).

## Parte 2 — L'ARCHITETTURA RATIFICATA (fonte: FLE pieces 1/10/11 + F11.2 — binding, mai riaprire)

### 2.1 La catena di custodia — dove vive cosa

```
SECRET OPERATIVI (oidc, llm, brevo, seaweedfs…)          ROOT KEY (il turtle)
        │                                                      │
        ▼ cifratura envelope dalla root KMS                    ▼ MAI dove viaggia il cifrato
   ciphertext KMS-custodied                          RAM servizi + Redis = DISPONIBILITÀ
        │                                                      │
        ▼ persistenza                                          ▼ copia passphrase-wrapped in PG
   object-storage vault tier                           = DURABILITÀ (muore quando muore il dato)
   = superficie prodotto browsable                                       │
     + persistenza versionata                                            ▼ Shamir 2-of-3 shares via email
                                                             = RECOVERY umano (ceremony)
```

**Composizione ratificata verbatim** (F11.2, candidato C): "il vault-tier object-storage diventa superficie prodotto/browse sopra materiale KMS-custodied — le due lane si compongono, mai si contraddicono: **object-storage = surface+persistenza versionata, KMS = custody engine**. Migration path incluso in v1."

### 2.2 Il census unification completo (F11.2 ratificato — zero materiale fuori dalla chain dopo v1)

| candidato | casa ratificata |
|---|---|
| fabric s2s keys | CONVERGE KMS — wrapped-by-root in persistence KMS, pull+unwrap in RAM |
| config secrets user-facing | **CONVERGE KMS custody + object-storage vault surface** — migration in v1 |
| FLE crypto_keys (DEK) | nativi — wrapped by root, in PG (ciphertext sicuri-in-backup per costruzione) |
| s3_credentials | born-into-KMS — `secret_key_ciphertext` mai plaintext per design T3 |
| root FLE unificata | mesh volatile + anchor PG wrapped + Shamir umano |
| PART_A hardcoded | pensionata (quality-debt piece 1) |

### 2.3 Falsi problemi evaporati (mai ripresentare)

1. **T1 seaweedfs circolarità — EVAPORATA**: il mesh root dipende solo da Redis+PG, MAI da seaweedfs. Lo storage service a boot: connect PG/Redis → fetch mesh root → unwrap seaweedfs key → parla a seaweedfs. Nessun ciclo.
2. **T2 inversione ruoli — EVAPORATA**: non è "secret in KMS vs secret in S3". La composizione è ratificata: KMS cifra tutto, object-storage è la superficie/persistenza della classe user-facing. Le root non stanno in nessuno dei due: mesh+PG-anchor+mani umane.
3. **T3 scan gate — EVAPORATA** (utente): vault entries non sono file upload — superficie separata, mai pipeline file.
4. **fork crypto_keys PG-vs-objectstorage** — MORTA in piece 10: ciphertext sicuri-in-backup per costruzione.

### 2.4 Il posizionamento di B1.5 nel programma

**B1.5 = la fetta config-secrets del milestone M10 della lane FLE** (`custody unification: parte_B wrapped-pull, config secrets converge, PART_A retired, s3 born-into` — dipendenza M2). Non è invenzione nuova: è esecuzione di lavoro già scopato e ratificato. Il piano privacy CONSUME la lane FLE, mai la ridisegna.

**Dettagli implementation-time (non domande aperte — meccanica da TIC quando M10 si esegue)**: shape fisica del ciphertext config (oggetto versionato object-storage vs wrapped-in-place), boot consumption path del config-loader verso la custody, forma del puntatore in config_entries, UX della vault surface (lane object-storage, P2 vault leaf con DictPage password widget).

### 2.5 Decisioni utente (2026-12-16 — binding, chiuse)

1. **Timing**: M10-slice RUBATA alla lane FLE — si esegue ora nel programma privacy. Coordinamento: utente in parallelo su dal-v3 entity-service (M5.1 RAM index) — la nostra superficie è sdk config-loader + be-v3 config-entries + us-v3 services, collisione bassa.
2. **Boundary**: entity-domain secrets (Brevo provider key) = FLE-secured columns in entity ext — NON migrano al vault. Vault surface = config-class platform secrets. DEK/root chain copre tutto indirettamente.
3. **`_pii` naming verificato corretto** — canon ratificato, live ovunque.

### 2.6 TIC M10-config-slice — questioni empiriche aperte (da evidenza, mai da indovinare)

| # | Questione | Stato |
|---|---|---|
| T1 | physical layout | ✅ RISOLTA per derivazione ratificata utente 2026-12-16: vault entries = ciphertext in PG (piece-10 argument: ciphertext sicuro-in-backup per costruzione), VaultStorage = macchina di superficie (browse/versioning/audit/display-once), MAI byte-store per secret — circolarità seaweedfs inesistente per costruzione; external-S3-backend domani coperto gratis |
| T2 | consumer census per-service: chi legge cosa a boot vs runtime (bytepath rilegge seaweedfs per-op — verificato) | da censire |
| T3 | boot consumption path: config-loader convergenza — fetch+unwrap vs cache shape | da progettare su evidenza |
| T4 | migration mechanics: expand-migrate-contract shape per config_entries | da progettare |

### 2.7 VaultSecretLoader — evidence boot + raccomandazione agente (2026-12-16)

**Boot sequence verificata** (`sdk/src/microservice/create-microservice.ts`):

```
2.5 migrations          — prima di QUALUNQUE table read
2.6 fabric key provider — direct-DAL vault read, MAI NATS (non ancora up),
                          boot tollerante + self-heal reattivo
3.   ConfigLoader       — load-all → cache in-memory → get() zero-DB hot-path;
                          failure "tolerated" MA nats_url require → exit(1)
                          downstream = mandatory di fatto
4-5. auth config        — legge da configLoader
6.   NATS connect       — failure = process.exit(1), FATAL
```

Mesh sync oggi: POST-boot in emailsender/crm (`after the factory boot wired`) — ma `syncMeshFromInfra` usa solo Redis+PG → **spostabile prima del loader senza violare ordering**.

**Raccomandazione agente (richiesta dall'utente): VaultSecretLoader SEPARATO dal ConfigLoader, stesso slot di boot.** Cinque ragioni evidence-based:

1. **Visibilità = enforcement**: `vaultSecrets.get("oidc_client_secret")` è greppabile e insegna — il dev SA che maneggia materiale sensibile; la risoluzione trasparente nel config cache nasconderebbe il boundary (esattamente la classe di bug del leak B1: un dump/log del config cache leakerebbe tutto — cache separata = config dump sicuro per costruzione)
2. **Fail semantics diverse**: ConfigLoader tollera tabella vuota; il vault loader deve essere fail-closed su chiavi required — la regola utente "pena il servizio non parte" vale per i secret, non per tutto il config
3. **Separazione fisica già ratificata**: i secret NON stanno in config_entries (decisione utente binding) — due store fisicamente distinti non possono essere un loader solo; una facade sopra due store aggiungerebbe solo confusione
4. **Lifecycle rotation diverso**: i secret ruotano via VaultStorage con hint events; il config ha cadence diversa — invalidation channels separati
5. **Cosa condividono** (uniformità operativa dove serve): stesso slot di boot (dopo mesh sync, prima degli init service-specific), stesso pattern load-once/cache-in-memory/get-hot-path-zero-DB

**External S3 surface per vault — verifica approfondita completata**: ZERO evidenza in tutti i piani. Mai contemplata. `arch-vault-kms.md` task 6: "no public asset enforced". `arch-object-storage.md` S4.4: s3_credentials consumatore UNICO = client S3 esterni file-storage — il vault non è mai nel perimetro esterno. Risposta: **v1 internal-only, e non era previsto altrimenti in nessun design**.

### 2.8 Scoperta strutturale — la lane vault esiste (dormiente)

`ai-plans/arch-vault-kms.md` — seedata 2026-12-14, MAI iniziata (status ⚪). Task table 7 voci copre esattamente questo perimetro: (1) TIC census candidati, (2) perimetro vault, (3) root anchor, (4) BYOK, (5) **fork config migration shape piena-vs-vault_ref**, (6) vault entity/UX, (7) slice plan. Collision rules del seed: file owned dalla lane, read-coordination sola. **Questa lane B1.5 sta di fatto eseguendo i task 1/2/5 del seed** — decisione utente pendente: assorbimento formale o coordinazione.

## Parte 3 — Spec/TOC: dopo TIC-1 evidence completa (T1-T4)

---

> PADRE programma: `analysis-privacy-compliance-us-regulations.md` Parte K blocco B1.5.
