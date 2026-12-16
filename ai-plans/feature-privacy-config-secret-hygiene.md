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
| 2026-12-16 13:08 UTC | turtle-problem census | ✅ | (1) storage legge `seaweedfs_secret_key` da config a boot — non può vivere nel vault che esso stesso serve; (2) mesh root key vive in redis+RAM, anchor in PG `kms.root_anchor` — persistenza KMS-in-object-storage "è plausibile ed è esattamente il territorio della genesi" (arch-object-storage) ma deep-analysis pendente; (3) scan gate per secret-bytes: fit da verificare — vault entries non sono file untrusted | classificazione two-tier |
| 2026-12-16 12:30 UTC | **vault deep-probe dopo challenge utente** | ✅ **CORREZIONE BINDING** | (1) `SecretVault` ESISTE: `system.secret_vault_generations` PG-backed, SDK engine con policies/refs/rotation generico — oggi istanziato SOLO per fabric message-key material (WP-A5, rotation oraria, window 7gg, forward secrecy); mai su S3 — PG system schema. (2) `VaultTransitKmsProvider` HashiCorp ESISTE come adapter validato (container vault-dev live, test rotations ieri) ma NON è il custody path wired. (3) custody live = mesh interno: wrapped_dek `wrapped:v1:1:` + root_anchor `anchorseal:v1:` — formato provato su righe reali. (4) Nessuna evidenza S3 in nessun path vault/custody. | Option space B1.5 si allarga: SecretVault è machinery GENERICA riusabile |

## Status: 🟠 WIP — TIC-1 RIFATTA dopo rebuke: direzione binding = object-storage vault unico (2026-12-13); analisi per-candidato in corso — Plan date: 2026-12-16 13:10 UTC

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

## Parte 2 — TIC vault slice: la composizione binding e la classificazione per-candidato

### 2.1 La composizione fisica (evidenza, non ipotesi)

```
secret value ──FLE-envelope (mesh KMS custody, DEK per-secret)──▶ ciphertext
     │                                                            │
     ▼                                                            ▼
object bytes in SeaweedFS                              metadata+governance in PG
(perimetro scan-gated, bytes mai in PG)                (object rows: ownership, audit, permissions)
     │                                                            │
     └──── consumer: fetch bytepath interno + open in-process ◀───┘
           plaintext MAI at-rest, MAI on wire — come B1 ma il ciphertext non è in PG
```

Primitive già esistenti verificate: `result_sheet` display-once channel (`entity-router.ts:186-211`), DictPage password/secured widget (fe-v3, utente: "estendibile"), write-only credential machinery (s3_credentials, B1-proven), scan gate non-bypassabile, mesh custody operativa.

### 2.2 Turtle problems censiti empiricamente

| # | Problema | Evidenza |
|---|---|---|
| T1 | `seaweedfs_secret_key` — il backend credential del vault stesso: non può vivere nel vault che serve. Consumato a boot (`storage/src/index.ts:94`) E runtime per-op (`bytepath.ts` configValue) | circularità strutturale |
| T2 | mesh root key — oggi redis+RAM+PG `root_anchor` (anchorseal passphrased). La genesi dice: persistenza KMS-in-object-storage plausibile, "territorio della genesi" — ma circolare se il vault stesso è FLE-cifrato | deep-analysis pendente, intersezione FLE pieces 10-13 |
| T3 | scan gate per secret-bytes: i payload vault non sono file untrusted — il fit scan/quarantine va deciso (classe machine vs user-content) | design aperto |

### 2.3 Classificazione two-tier per-candidato (il deliverable ratificato 2026-12-13)

| Candidato | Evidenza consumo | Classificazione proposta (da ratificare) |
|---|---|---|
| fabric message keys (`secret_vault_generations`) | rotation oraria hot-path, substrate encryption NATS | **internal-only hidden** — circularità+hot-path, mai superficie utente (vincolo già ratificato: mai entity CRUD del materiale) |
| `seaweedfs_secret_key` | substrate del vault stesso (T1) | **internal-only hidden** — per forza |
| mesh root/anchor KMS | il turtle stesso (T2) | **internal-only** — deep-analysis genesi pendente |
| `oidc_client_secret`/`idp_client_secret` | boot-time be-v3, cold-path | **vault-migratable** — caso pulito |
| `mfa_challenge_signing_secret` | boot-time, deriva TOTP encryption | vault-migratable — ma è key material esso stesso: verifica fit |
| `notification_alert_secret`, `gateway_public_secret` | inter-service/webhook auth | vault-migratable vs internal — boundary case da evidenza consumo |
| `llm_api_key` | ai service, cold | vault-migratable |
| emailsender provider keys (post-B1 in providers_pii) | human-operated secret MA già FLE ciphertext PG | **boundary vero**: la decisione vault è 2026-12-13, FLE adoption è posteriore — serve decisione utente: entity-secrets FLE restano o migrano? |
| TOTP user secrets (derivati) | già cifrati con chiave derivata | boundary — personal data più che operational secret |

### 2.4 Domande REALI per l'utente (riformulate dopo la correzione)

1. **Entity-secrets boundary**: i secret human-operated dentro entità verticali (provider api_key post-B1) migrano al vault o FLE-in-entity resta la forma per secret di dominio mentre il vault serve i secret di piattaforma?
2. **config_entries future**: le chiavi secret muoiono del tutto (nessuna traccia in config) o resta un reference/pointer (`vault://<name>`) per bootstrapping/discovery?
3. **Scan gate per vault payloads**: classe machine scan-exempt o pipeline standard?
4. **Rotating secrets** (domanda aperta già TUA 2026-12-13, mai risposta): le chiavi rotanti come si fanno nel vault-world?

## Parte 3 — Spec/TOC: dopo classificazione ratificata + decisioni

---

> PADRE programma: `analysis-privacy-compliance-us-regulations.md` Parte K blocco B1.5.
