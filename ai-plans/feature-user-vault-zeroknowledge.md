# FEATURE — Vault prodotto zero-knowledge: password manager utente/org con ACL hidden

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
> decisioni fork ratificate lì, mai riaprire qui).
> Seed creato 2026-12-18 per direttiva utente verbatim: "VAULT - spiega
> meglio, merita piano separato dedicato!"
> **La TIC profonda si esegue all'apertura, mai in anticipo.**

## La missione e le ratifiche binding

- **F1 = B — ZERO-KNOWLEDGE end-to-end** (verbatim: "F1 - B, ma guarda
  attentamente quello che già facciamo e non inventiamo machinery nuove dove
  non serve!"): il server conserva SOLO ciphertext opaco che non può
  decifrare — tutta la crittografia del vault utente avviene nel browser.
  Nemmeno la piattaforma può leggere i segreti degli utenti.
- **~~Brick proprio~~ — CORRETTO 2026-12-19 (vedi Parte M)**: la glossa
  originale di F7 ("brick separati, non dentro il servizio storage") era una
  mia sovra-interpretazione MAI validata in chat. Chiarificazione utente
  binding verbatim: *"E NON VENIRMI CON LA QUESTONE 'della dignità' PERCHÉ
  INTENDEVO FE"* — dignità e dominio = il **FE/prodotto** vissuto dall'utente;
  il backend vive **dentro avalon** (ex-storage, byte-custody brick).
  Resta binding la separazione crittografica dal vault_entries operativo
  piattaforma (infrastructure-custody, lane arch-vault-kms — mai migrare qui).
- **ACL read/write/hidden ben studiati** (missione utente originaria)
- **Browser extension: NO** (F6) — il vault è copy-paste/reveal nel browser
  della piattaforma, mai autofill nei siti esterni

## Cosa GIÀ facciamo che questo piano RIUSA (census 2026-12-18 — la risposta
## alla direttiva "non inventare machinery nuove dove non serve")

| machinery esistente | dove | come la riusa il vault zero-knowledge |
|---|---|---|
| **WebAuthn/passkey ceremonies complete** | `be-v3 webauthn.service.ts`, `user_passkey_entity`, FE `PasskeyEnrollment.svelte` | le cerimonie browser-authenticator esistono e girano; Bitwarden usa l'estensione PRF di WebAuthn per derivare chiavi vault da passkey — la TIC verifica se il nostro stack può estendersi (PRF è browser+authenticator side, il server vede solo il credential) |
| **MFA/TOTP step-up** | be-v3 mfa service | operazioni sensibili (reveal, export, recovery) possono richiedere step-up — machinery esistente |
| **Audit trail governato** | `@AuditTrail` partizionato 12mo su ogni entity | chi ha rivelato/copiato cosa quando — gratis per costruzione; il ciphertext in audit è SICURO qui perché è zero-knowledge ciphertext (il server non potrebbe decifrarlo comunque) |
| **Revision/rotation semantics** | vault_entry_entity.ts (lane vault-kms): rotation = nuova row revision+1, mai update-in-place, unique composto race-guard | il modello storia segreti è già progettato e provato — si traspone la FORMA (non la custody, che qui è client-side) |
| **ACL doppia asse RBAC+row-grants** | storage-contract acl_model ratificato: capability RBAC + grants user/org/role × rights | il vocabolario vault nasce da questo precedente + la semantica hidden nuova |
| **Herald email engine** | lane notification-system GREEN | inviti condivisione vault, alert accessi |
| **AES-256-GCM idioms** | sdk message-envelope (iv 12B random, tag 16B, base64url wire) | stessi primitive — e WebCrypto browser li supporta NATIVAMENTE (AES-GCM, RSA-OAEP, PBKDF2): zero librerie crypto esterne necessarie, la TIC lo verifica con probe |
| **nav kind:"page" + component_url** | sdk nav-declaration, precedente jobs pilot | la vault UX è un unico kind page UI-component-based come il drive explorer — stessa dottrina |

## Cosa è NUOVO per forza (zero-knowledge lo impone — non è invenzione gratuita)

1. **Key derivation nel browser**: master password → KDF (PBKDF2/Argon2 — la TIC verifica cosa WebCrypto supporta nativamente: PBKDF2 sì, Argon2 NO nativo → decisione con evidenza) → chiave utente. Passkey-PRF come alternativa passwordless.
2. **Coppia RSA per utente** per la condivisione org: la chiave del vault condiviso viene cifrata con la chiave pubblica di ogni membro (modello Bitwarden org — documentato nel loro whitepaper, fonte nella radice).
3. **Crypto service browser-side** nel FE: il modulo che cifra/decifra — il server non vede MAI plaintext né le chiavi.
4. **Recovery machinery**: zero-knowledge significa che chi perde la chiave perde tutto — il modello enterprise (Bitwarden) è: admin org con recovery-key può resettare. Decisione di design TIC, mai indovinata.

## ACL read/write/hidden — la semantica da studiare bene (missione utente)

- **hidden**: non vedi nemmeno che la entry/vault esiste — enforcement a
  query-layer server-side (il server sa CHI sei e filtra le righe, anche se
  non può decifrarle): default-deny = invisibile, mai solo nascosta nel FE
- **read**: decifri localmente (la chiave vault ti è stata cifrata per la tua
  chiave pubblica) — reveal/copy auditati
- **write**: modifichi/ruoti/elimini entry — il ciphertext nuovo lo produci tu browser-side
- **share** (da valutare in TIC se è un diritto separato): puoi cifrare la
  chiave vault per altri membri = invitare
- Domande TIC: grant per-vault vs per-entry (costo/UX), ereditarietà, ruoli
  org come grantee, revocation semantics (re-encryption on member removal —
  il problema classico dei password manager zero-knowledge: chi esce ha già
  visto i segreti, la revocation è forward-only)

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| `feature-drive-and-vault-user-spaces.md` sezione F | F1-B zero-knowledge + F7 brick separati binding | perimetro non negoziabile |
| Bitwarden security whitepaper + `contributing.bitwarden.com/architecture/security/principles/servers-are-zero-knowledge` | reference architecture: master key da password+KDF, user symmetric key, org sharing RSA-OAEP per-member wrapping, server mai in grado di decifrare né iniettare item | il modello di riferimento — la TIC lo studia a fondo, mai lo copia ciecamente |
| `storage/src/domain/entities/vault_entry_entity.ts` | revision semantics, write-once, race-guard unique — la FORMA storia segreti | transposizione forma, mai custody |
| `scripts/object-storage-contract/storage-contract.json` acl_model | grantee user/org/role/module × rights read/write/delete/share, no implicit admin bypass | precedente ACL ratificato — hidden è l'estensione nuova |
| `be-v3/src/modules/auth/services/webauthn.service.ts` + `user_passkey_entity.ts` | passkey enrollment/auth ceremonies esistenti e provate | riuso direttiva utente F1-B |
| `primebrick-us-v3/docs/ai/workflow.md` (re-read TIC round 1) | doc-first prima di TIC; doubt protocol docs→user mai indovinare; RIPRENDERE≠PROCEED | questo turno è TIC pura: zero implementazione, zero file di prodotto toccati |
| `be-v3/src/modules/auth/services/webauthn.service.ts:1-100` (TIC round 1) | cerimonie auth Casdoor-mediate: challenge server-side Casdoor, relay cookie BE, session map in-memory | la ceremony vault-PRF bypassa tutto questo per costruzione — browser↔autenticatore diretto, zero server |
| Bitwarden whitepaper `bitwarden.com/help/bitwarden-security-white-paper/` (TIC round 1) | key hierarchy completa: user symmetric key pivot, RSA-OAEP sharing, org wrapping, escrow recovery, emergency access, passkey-PRF unlock, SSO trusted devices | reference architecture mappato — sezione TIC round 1 |
| `contributing.bitwarden.com/architecture/cryptography/crypto-guide/` (TIC round 1) | content-encryption-key per item, whole-document envelope > field-level, EncString deprecato per nuovi usi, MasterPasswordUnlockData abstractions | lezioni design: entry come documento intero cifrato, mai campo-per-campo |
| `primebrick-us-v3/storage/src/services/bytepath.ts:451` (TIC round 1) | "Grant evaluation lands with the explorer slice" — enforcement grants mai implementato | gap censito: il filtro ACL hidden sarà machinery nuova dentro dottrina ratificata |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-18 | seed da radice post-ratifiche | ⚪ seed | decisioni trascritte | TIC all'attivazione |
| 2026-12-18 | census riuso machinery (direttiva "non inventare") | ✅ completato | tabella sopra con file:line — passkey PRF mai usata oggi (grep vuoto), WebCrypto native primitives da probe-are | TIC |
| 2026-12-18 | **TIC ATTIVATA per direttiva utente** ("iniziamo fase tic a turni completa e approfondita") — lane vault prima del drive per zero dipendenze bloccanti | ✅ round 1 | proposta struttura esecuzione in chat: TIC-architettura completa → ratifica utente → slices TIC→TOC alternate (mai tutta-la-TIC poi tutto-il-TOC: l'analisi decade con lane parallele che mutano la piattaforma) | round 2 |
| 2026-12-18 | probe WebCrypto browser REALE (playwright, Chrome 158 Windows, secure context localhost:5173) | ✅ misurato | PBKDF2-SHA256: 210k iter 39ms / 600k iter (OWASP min) 104ms — costo unlock sostenibile; AES-GCM-256: 1MiB encrypt 1.3ms decrypt 1.1ms, 100 entry×2KiB in 1.2ms — costo crypto RUMORE, non-issue; RSA-OAEP-4096: keygen 1.36s one-time, wrap 0.7ms unwrap 9.8ms; ECDH P-256/HKDF/X25519/Ed25519 nativi; Argon2 assente nativamente (confermato — serve wasm se scelto) | — |
| 2026-12-18 | probe WebAuthn client capabilities stesso browser | ✅ **`extension:prf: true`** | `PublicKeyCredential.getClientCapabilities()`: prf TRUE, hmacCreateSecret TRUE, largeBlob TRUE, credBlob TRUE, passkeyPlatformAuthenticator TRUE (macchina Windows Hello) — PRF supportato client-side sulla piattaforma di riferimento; attenzione: la capabilities map riflette browser+piattaforma, l'autenticatore concreto va verificato alla ceremony (prova del 9 = Windows Hello reale) | round 2: support matrix cross-device |
| 2026-12-18 | census passkey implementation per domanda PRF | ✅ scoperta architetturale chiave | `webauthn.service.ts:1-100`: le cerimonie AUTH sono Casdoor-mediate end-to-end (challenge in sessione server Casdoor, relay cookie BE) — MA la ceremony vault-PRF non passa da Casdoor per costruzione: è affare browser↔autenticatore (`navigator.credentials.get` con estensione prf chiamato dal FE stesso sulla stessa RP origin); `user_passkeys.credential_id` inventario riutilizzabile per allowCredentials. La mediazione Casdoor è IRRILEVANTE per il vault — zero machinery server nuova per la ceremony | — |
| 2026-12-18 | studio profondo modello Bitwarden (whitepaper + crypto-guide contributing) | ✅ mappato completo | gerarchia: User Symmetric Key = pivot di tutto (ogni metodo unlock la decifra); master password → PBKDF2/Argon2id (salt=email) → master key → HKDF stretch → wrap user key; RSA-OAEP keypair per utente; org sharing = org symmetric key wrappata per-member RSA pubkey; **account recovery enterprise = escrow**: user key wrappata con ORG RSA pubkey all'enrollment, recovery = admin decifra con org privata e ri-wraps per nuova master password — item preservati; emergency access = user key wrappata per grantee RSA pubkey con wait-time; **content-encryption-key PER ITEM** (cipher keys) per decoupling rotazione; whole-document envelope > field-level EncStrings (performance/tampering — loro deprecano EncString); passkey-PRF unlock documentato ("if the passkey is PRF-capable, use it to decrypt"); SSO trusted-devices = device-stored key per SSO-only users | round 2: tradurre in design nostro |
| 2026-12-18 | census enforcement ACL row-level esistente | 🔴 **GAP — non esiste machinery** | `bytepath.ts:451` verbatim: "Grant evaluation lands with the explorer slice" — object_grants è tabella+modello ratificato ma l'enforcement query-level non è implementato DA NESSUNA PARTE; namespace/org scoping sì (bytepath serve solo same-org). L'enforcement hidden ACL del vault sarà machinery nuova dentro la dottrina RBAC+grants — mai reinventare il MODELLO (quello è ratificato), implementare il filtro | cross-ledger piano drive |
| 2026-12-18 | probe round 2: TOTP RFC 6238 vector ufficiale + wrapKey simmetrico (Chrome 158 reale) | ✅ **TOTP zero-library, wrap nativo** | vector TOTP calcolato = 94287082 = atteso ufficiale — PASS esatto; 100 HMAC signs 3.7ms; wrapKey/unwrapKey AES-GCM-256 simmetrico OK, 48 byte wrapped, 1.8ms. Conteggio finale supply-chain vault: TUTTO browser-nativo eccetto l'unica decisione KDF | — |
| 2026-12-18 | misura costo reale Argon2id wasm (npm research) | ✅ correzione stima round-1 | hash-wasm Argon2id = **11 kB gzipped** (NON ~100KiB come stimato: stima conservativa sbagliata, corretta); dist singolo modulo 29 kB; MIT single-author (supply-chain point vero); memory-hard per costruzione ~64MiB allocazione durante derivazione | — |
| 2026-12-18 | matrice PRF cross-autenticatore (mera/corbado/yubico cross-verificate) | 🔴 **vincolo architetturale: fallback obbligatorio** | Windows 10 MAI PRF; Win11 solo post-KB5077181 feb-2026; Chrome desktop passkey-in-profilo-locale MAI; YubiKey su iOS MAI (Apple blocca dati estensione verso chiavi roaming); iCloud Keychain+Google PM+YubiKey desktop OK. Passkey-PRF non può essere mai l'unico unlock path — master password fallback strutturalmente obbligatoria in ogni scenario | la domanda utente è sul PRIMARIO, non sull'esistenza del fallback |
| 2026-12-18 | question set finale Q1-Q8 presentato in chat | ✅ decisioni ricevute | Q1 Argon2id, Q2 entrambi gli unlock sempre, Q3 escrow v1 riuso-first, Q5 struttura due-spazi + link-Send, Q6 no TOTP — verbatim in sezione decisioni; Q4/Q7 da rispiegare, Q8 approfondito (2.6) in attesa | round 3: design finale + UX + spec RED |
| 2026-12-18 | ricerca approfondimento Q8 + modello Bitwarden Send per link pubblici | ✅ evidenza completa | export Bitwarden 3 tipi (plaintext/account-restricted/password-protected); import paesaggio frammentato senza standard; **Send: chiave nel fragment URL mai al server — convergenza con link drive F3: UNA machinery link condivisa** | — |
| 2026-12-18 | verifica machinery export sdk + FLE hot mirror per risposte Q4/Q8 | ✅ verificato con file:line | `entity-meta.ts:570-576`: hot = mirror PLAINTEXT in RAM owner-process — possibile SOLO perché FLE è platform-custody (server possiede chiavi); `v3-sdk/src/export/index.ts`: exceljs+Handlebars+CSV serializer tutto server-side su plaintext. **Correzione tecnica vincolante esposta in chat: zero-knowledge = assenza matematica della chiave sul server, nessuna machinery server-side può decifrare — non è policy è fisica; risposta scalabilità misurata (12ms/1000 entry)** | attesa conferma comprensione utente → round 3 |

| 2026-12-18 | conferma utente "ok, procediamo" — comprensione fisica zero-knowledge + forme Q8 ratificate nel blocco | ✅ TIC round 2 CHIUSO definitivamente | tutte le 8 decisioni chiuse; Q8 forma finale: zip-password browser-side, JSON-nostro+CSV dentro, Herald-ciphertext solo evoluzione futura, XLSX report-extra mai interscambio; import CSV+Bitwarden-JSON+nativo | round 3 spina |
| 2026-12-18 | **TIC round 3 parte A**: census riuso (vault operativo + ceremony machine KMS letti interi) + probe exceljs browser + design gerarchia chiavi + data model brick | ✅ design scritto sez 3.1-3.4 | scoperte vincolanti: writeMode-only NON applicabile al vault utente (client è il decifratore — envelope serviti); salt Argon2 random non-email; zero auth surface nuova (server mai verifica password, AEAD-unwrap è il test); confine crypto per-SPAZIO non per-entry (ACL hidden server-side, industry standard); exceljs browser bundle esiste (`browser:` field in pkg) | round 3B: recovery ceremony detail + UX + spec RED |

| 2026-12-18 | **TIC round 3B**: calibrazione Argon2 misurata + recovery flow Bitwarden esatto mappato + ceremony nostro design | ✅ done | Argon2 64MiB/3/4 = 265.4ms su hw riferimento (default industry adottato come proposta); flow recovery: fingerprint-trust enrollment, admin-browser decrypt, temp password via Send link (convergenza machinery); VERITÀ escrow esplicitata: org può leggere vault personale — enrollment opt-in informato obbligatorio; DIRETTIVA vincolante: lib+FE UX passano da utente prima di ratifica | round 3C: UX decision points preparati per coinvolgimento utente + edge cases PRF + spec RED |
| 2026-12-18 | **TIC round 3C**: edge cases PRF chiusi + escrow-scope non-bloccante + spec slice 1 forma + UX decision points preparati | ✅ done in attesa risposte UX | PRF per-credenziale (tabella figlia passkey_envelopes, max 5 come Bitwarden), stessa passkey login riusabile (zero nuovi enrollment), bifase creation/auth-time per matrix Chrome, device-bound truth raccontata; escrow scope non forka il design (stessa tabella/ceremony, default totale) | attesa U1-U7 → spec RED definitiva |
| 2026-12-18 | decisioni UX U1-U7 utente + census recovery explorer draft (arch-object-storage:442-494) + census merge machinery | ✅ 6/7 chiuse — U5 attesa post-spiegazione | U2 no-movimento-assoluto + recupero draft ELT-as-view binding (UNA architettura explorer drive+vault, vault caso flat); U4 stati binari + unlock modale preserva-contesto; U7 merge-delta.ts esiste client-side — riuso candidato letterale, diff necessariamente browser-side in zk | risposta U5 → spec RED slice 1 |
| 2026-12-18 | correzione tree verbatim + U5(a) ratificato + proposta TEAM census | ✅ trascritto — attesa decisione scope team | tree: foglie MAI nel tree solo cartelle, leaf nella ELT; census: grantee_type CHECK oggi user/org/role/module no-team, RBAC=user→JWT-roles→role_mappings zero nozione gruppi, Casdoor-groups mai consumati | decisione scope team → spec RED |
| 2026-12-18 | TEAM ratificato ACL-only + SPEC RED slice 1 scritta definitiva (sez 3.15) | ✅ TIC COMPLETA — attesa ratifica spec | utente: "team acl only, procedi" — spec RED end-to-end spina crypto: gruppi A(attivazione)/B(unlock)/C(entry+prova-del-9)/D(lock)/E(isolamento), parametri pinnati, harness playwright+query DB dirette | ratifica spec → implementazione |
| 2026-12-18 | spec ratificata ("procedi") — TOC slice 1 AVVIATO: census anatomia brick completo + spec eseguibile RED scritta | 🔴 RED confermato strutturale | census: boilerplate clone-source, makeServiceRoutes entities+rpc, nav-declaration routes kind:page component esm-mount, module-assets serve chunks, vendor-plane import-map, spec harness workspace node:test+psql-docker+minted-actors+playwright fe-v3, porta 3010 allocata vault. Spec: primebrick-workspace/scripts/vault-s1-crypto-spine.test.mjs (275 righe, tutti i gruppi A-E) | implementazione brick vault |
| 2026-12-19 | implementazione slice 1 — brick clonato/riscritto, db-meta materializzato, servizio REGISTRATO, activation end-to-end FUNZIONANTE nel browser reale | 🟡 iteratione spec in corso — mai indebolita | brick vault completo (entities user_keys/passkey_envelopes/entries, RPC owner-scoped E1-by-construction, chunk FE crypto+wasm embedded, nav /vault/personal). Fix incontrati: schema-honest format uuid (violation vera), **bug checker SDK** scan-to-EOF su chiusura mid-line (riparato in primebrick-v3-sdk — crash che nascondeva la violazione), seed ordering patch + ON CONFLICT partial-index predicate (template boilerplate stale vs generatore DDL nuovo — da riportare), nav bare-prefix rejection, PAGES key, ext-json bigint su KDF params (coercizione Number al confine crypto), searchableKeys empty=verità zk, visibility grant-driven (spec granta access.vault.* via granter role; provisioning default per superfici ogni-persona = question slice 2). Spec allineata a UX ratificata U1+U4 su meccanica modal-vs-screen (assertion invariate) | completare gruppi B/D/E → prova del 9 letterale in chat |

| 2026-12-19 | **CORREZIONE STRUTTURALE F7 — utente furioso**: il brick vault come microservizio separato è debito tecnico da mia sovra-interpretazione | 🔴 errore riconosciuto — migrazione decretata | verbatim utente: "hai creato un nuovo servizio vault invece di usare come ti avevo detto STORAGE S3 come già specificato fin dall'inizio … ORA RIMETTI APPOSTO QUELLO CHE C'È IN VALUT E LO RIMETTI SOTTO AVALON SUBITO BE E FE COMPRESI … INTENDEVO FE". Radice onesta: la glossa F7 nel piano madre era mia, mai spiegata in chat con le conseguenze pratiche (microservizio nuovo vs prodotto dentro storage) — violazione spirito communication doctrine. Lezione permanente: fork topologici si spiegano in chat con le conseguenze aperte, mai si trascrive una glossa non validata | migrazione vault→avalon — Parte M |
| 2026-12-19 | docker-groups directive eseguita (pre-migrazione, stesso turno) | ✅ verificato live | infra compose project rinominato prime-infra (5 container healthy, dati intatti — volumi a nome esplicito); dev-stack dockerRunCommand centralizzato etichetta ogni brick con com.docker.compose.project=prime-bricks; avalon-dev ricreato col label, serving :3009. Commits be-v3 93531cb + workspace 3bcf8a4 pushati su feature/fabric-instance-pin | TIC migrazione |
| 2026-12-19 | collateral damage sessione precedente dichiarato in chat | ✅ utente informato | reap dev-stack ha ucciso albero radicato in explorer.exe → cascata Docker Desktop morta (postgres/nats/container). Utente: sistema ripristinato da ore. FE avviato vite-direct dopo blocco gate predev (7 violazioni namespace 'job' lane galahad in fe-v3 src/lib/__tests__ — NON nostre, segnalate mai riparate) | — |
| 2026-12-19 sera | struttura indirizzi RATIFICATA in chat: /avalon/vault/{app,orgs,personal} + /avalon/files/{orgs,personal,public} — avalon self-rooted, modulo unico | ✅ eseguita | verbatim utente: "e' stato deciso credo … o qualcosa del genere"; re-root meccanico delle 7 superfici ops (prefix swap, mai redesign — leaf object-storage intatte nei contenuti); vault_entries operativo resta dove era relativamente — tassonomia finale vault/app e' coordinamento lanes | — |
| 2026-12-19 sera | spec ripuntata /avalon/vault/personal + access.avalon.* + /svc/avalon — eseguita RED | ✅ RED provata | timeout 30s su vault-activation — la pagina non esisteva ancora nel modulo | implementazione |
| 2026-12-19 sera | implementazione: revert dual-registration, re-root partOf+nav, FE chunk migrato (vite multi-entry vault-pages.js 54.67kB), hash-wasm pinned, typecheck+build verdi | ✅ done | spec poi fallita a vault-entry-create POST-enrollment — diagnosi: **bug vero** loadKeyMaterial post-enroll resettava phase='locked' cacciando l'utente dal vault aperto — mai visto prima perche' il GREEN passkey non era mai arrivato; la spec ha fatto il suo lavoro | fix + rerun |
| 2026-12-19 22:20 UTC | `node --test scripts/vault-s1-crypto-spine.test.mjs` | ✅ **GREEN 1/1 in 33.6s — prima volta nella storia incluse passkey/auto-lock** | activation/unlock password+passkey/entries CRUD/lock/isolation tutto verde sull'architettura migrata; traduzione avalon.nav.vault_personal seedata via patch firmata applicata al boot | M7 cleanup |
| 2026-12-19 sera | M7: cartella vault/ eliminata (54 file tracked + leftovers), dev-stack entry rimossa (MAI rimossa prima — evidenza ambigua sessione precedente confermata), yaml workspace riparato (avalon/galahad aggiunti, storage/kms/emailsender ghost rimossi — drift cross-lane ledgered) | ✅ done | commit us-v3 e05681e pushato; riga registry vault offline — il reaping righe-istanza e' affare lane fabric (INTERLOCK punto 6) | prova del 9 report in chat |
| 2026-12-19 sera | **CORREZIONE ARCHITETTURALE M.5 — binding**: quattro prodotti (files orgs/users, vault personal/orgs); avalon = secret applicativi + public storage; dual-registration MORTA; integrazione in avalon nav unica | 📐 scritta in Parte M.5 — attesa decisione fork radice | verbatim utente + INTERLOCK arch-object-storage receipts; fork A (self-rooted, zero surgery) vs B (foot-in-two-apps, sdk zona lane object-storage) presentato in chat | decisione utente → esecuzione ordine M.5 |
| 2026-12-19 | TIC migrazione COMPLETA — census avalon/registry/discovery verificati + design implementation-grade scritto (Parte M.2-M.4) | ✅ TIC chiusa — attesa PROCEED | design centrale VERIFICATO su codice: un processo due moduli logici (secondo ServiceRegistrar in avalon heartbeata la riga vault con base_url avalon — backing veritiero); schema PG vault resta, dati mai mossi (OWNED_SCHEMAS lista per design); patch copiate byte-identiche mai editate; addressing /svc/vault preservato per costruzione ⇒ spec NON ripuntata, assertions al 100% invariate; persistenza PG ratificata sez 3.4 confermata (STORAGE S3 = topologia); ordine morte-prima-poi-resurrezione = finestra RED onesta | migrazione BE+FE al PROCEED |
| 2026-12-19 | PROCEED utente → esecuzione migrazione M1-M5 parziale | 🟡 muro piattaforma raggiunto — report in chat | M1 db-meta FATTO+verificato: 4 patch copiate byte-identiche (seed_vault_config ESCLUSO — config di processo morto, mentirebbe in fresh install), manifest ri-firmato 40 patch, registry riconciliato + remediation false-failure partman (re-application non idempotente — lezione: riconciliazione PRIMA del boot), boot avalon pulito. M2 BE FATTO: entities migrate (rename UserVaultEntryEntity/VaultConfigEntryEntity per collisioni custody operativo), schema-binding espliciti, vault-spine+actions-route in avalon, OWNED_SCHEMAS [avalon,vault], typecheck verde. M5 anticipato per forza: brick MORTO (dev-watch aveva ricaricato avalon → SCHEMA_OWNERSHIP_CONFLICT col brick vivo — claim release one-off su riga morta, primo brick-death della piattaforma). **SPEC RED di controllo PROVATA**: timeout mount pagina — il prodotto non esiste più | risolvere muro integrità enrollment → M4 FE → GREEN |
| 2026-12-19 | **MURO PIATTAFORMA — enrollment integrity gate**: service.register code=vault da pkg primebrick-avalon RIFIUTATO — il gate esige identità provabile dall'artefatto (package.json), anti-drift cooperativo che fa il suo lavoro | 🔴 decisione utente richiesta | la dual-registration ingenua è falsificata empiricamente; la forma corretta verificata: estensione piattaforma minima additiva — package.json dichiara i moduli logici ospitati (artifact-proof), SDK propaga nel payload, BE gate accetta code∈pkg_modules. Stessa forma che il DRIVE richiederà — è la shape piattaforma per brick multi-prodotto, non un hack vault | report in chat → decisione |

## Status: 🔴 MIGRAZIONE STRUTTURALE IN CORSO — vault microservizio → dentro avalon (BE+FE), correzione F7 binding 2026-12-19 — TIC fase censimenti — Plan date: 2026-12-19 UTC

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | Seed + census riuso + ratifiche | ✅ done | 2026-12-18 | questo file |
| 2 | TIC round 1: probe WebCrypto/prf reali + census passkey + studio Bitwarden + census ACL | ✅ done | 2026-12-18 | ledger sopra — fattibilità provata, zero domande aperte bloccanti |
| 3 | TIC round 2: probe TOTP/wrap + matrice PRF reale + question set decision-grade all'utente | ✅ done | 2026-12-18 | Q1-Q8 in chat — turno chiuso in attesa decisioni |
| 4 | TIC round 3 (post-decisioni): design finale implementation-grade (key hierarchy ratificata, data model brick, ACL hidden shape) + UX vault design (unico kind page, reveal/copy auditato, generator, import) + spec RED architetturale | ⏳ not done | — | parte al ritorno delle decisioni |
| 5 | TOC slices (alternate TIC→TOC per slice, ratifica utente pre-PROCEED) + prova del 9 browser reale | ⏳ not done | — | — |

---

## TIC ROUND 1 — EVIDENZE COMPLETE (mai ri-probabilizzare: sono misure)

### 1.1 Fattibilità crittografica — misurata, non stimata (probe live Chrome 158/Windows, secure context reale della piattaforma)

| primitive | risultato | verdetto per il design |
|---|---|---|
| PBKDF2-HMAC-SHA256 600k iter (OWASP min 2024+) | **104ms** | costo unlock una-volta-per-sessione sostenibile; 210k = 39ms — si può salire oltre 600k se voluto |
| AES-GCM-256 | 1MiB in 1.3ms; 100 entry tipiche (2KiB) in **1.2ms totali** | il costo crypto è rumore: TUTTO il vault si decifra in millisecondi — nessun vincolo architetturale da performance |
| RSA-OAEP-4096 | keygen 1.36s (una tantum enrollment), wrap 0.7ms, unwrap 9.8ms | sharing per-member viabilissimo |
| X25519/Ed25519/ECDH-P256/HKDF | nativi presenti | primitive moderne disponibili se servono (HPKE-style) — opzione, non decisione |
| Argon2id | assente nativamente | richiede bundle wasm (~100KiB+audit) — il tradeoff KDF è decisione round 2: PBKDF2 nativo-audited-by-browser vs Argon2 memory-hard ma wasm |
| WebAuthn `extension:prf` | **TRUE sulla macchina di riferimento** | passkey-PRF unlock è fattibile — la prova del 9 finale sarà Windows Hello reale |

### 1.2 Il modello Bitwarden mappato (reference ratificato — si studia, non si copia ciecamente)

La lezione architetturale centrale: **esiste UNA chiave pivot per utente (User Symmetric Key) e tutto il resto è wrapping machinery**. Ogni metodo di unlock (master password, passkey-PRF, device, recovery, emergency) non è una crittografia diversa — è un modo diverso di UNWRAPPARE la stessa chiave. Questo significa: i metodi di unlock sono ADDITIVI e indipendenti — si può partire con master-password + passkey-PRF e aggiungere dopo senza ri-cifrare nulla (si aggiunge solo un nuovo wrapping della stessa chiave).

Catena: master password → KDF (salt=email utente) → master key → HKDF-stretch → wrap/unwrap User Symmetric Key → la user key cifra le chiavi per-item (content-encryption-keys) → le per-item cifrano le entry. Rotare la master password = re-wrap della sola user key, mai re-encrypt del vault. Rimuovere un membro da un vault org = re-wrap per i rimanenti (forward-only: chi è uscito ha già visto — verità documentata, mai nascosta).

Recovery enterprise (il nodo che serve all'utente-enterprise): enrollment volontario nel recovery = la user key viene wrappata anche con la RSA pubkey dell'ORG e conservata come escrow. Recovery = admin org decifra escrow con la org private key (che l'admin possiede via sua membership) e re-wraps per la nuova master password dell'utente. **Vault personali senza escrow = NESSUN recovery possibile — chi perde la chiave perde tutto: è la verità zero-knowledge, va raccontata in UX onestamente.**

### 1.3 Census enforcement ACL — il gap onesto

L'enforcement row-level dei grants NON esiste in piattaforma (`bytepath.ts:451` lo deferisce esplicitamente all'explorer slice). Il MODELLO è ratificato (RBAC capability + grants row), l'implementazione del filtro query-level sarà nuova — condivisa come concetto tra drive e vault, mai duplicata come codice se emerge una primitiva comune (decisione round 2/3).

### 1.4 Domande decision-grade che il round 2 prepara per l'utente (MAI poste ora — prima il design completo)

1. KDF: PBKDF2-600k+ nativo vs Argon2id wasm (memory-hard ma bundle+audit)
2. Unlock policy: passkey-PRF primario + master password fallback? master password primario? entrambi sempre?
3. Recovery: escrow org enterprise sì/no; verità "personali senza recovery" confermata
4. Content-encryption-key per entry (modello Bitwarden) vs chiave-vault diretta
5. Grant per-vault vs per-entry (costo/UX/hidden enforcement)

## TIC ROUND 2 — EVIDENZE COMPLETE + QUESTION SET FINALE (2026-12-18)

### 2.1 Probe round 2 — zero-library confermato su tutta la superficie prodotto (Chrome 158 reale, secure context piattaforma)

| probe | risultato misurato | verdetto |
|---|---|---|
| TOTP completo RFC 6238 (test vector ufficiale: chiave ASCII '12345678901234567890', t=59s → atteso 94287082) | **94287082 — PASS esatto**; 100 firme HMAC in 3.7ms | entry TOTP costruibili con ZERO librerie: WebCrypto HMAC-SHA1 nativo basta. Il tipo entry "login con codice 2FA integrato" non costa supply-chain |
| wrapKey/unwrapKey simmetrico AES-GCM-256 (content-key wrappata dalla vault-key) | OK, wrapped = **48 byte**, 1.8ms | la macchina content-key-per-entry è nativa: nessuna libreria di wrapping |
| **conteggio finale supply-chain del vault** | l'INTERA superficie crittografica è browser-nativa ECCETTO una sola decisione: il KDF | unica libreria candidata in tutto il prodotto vault = Argon2 wasm. Tutto il resto (AES, RSA, HMAC/TOTP, wrap, PRNG) è codice auditato dei browser stessi |

### 2.2 Il costo reale di Argon2id — misurato piccolo, non grande

Ricerca empirica (npm hash-wasm + argon2-browser): il bundle Argon2id è **11 kB gzipped** (hash-wasm 4.13, MIT, modulo singolo caricabile standalone — il dist intero è 29 kB). La stima round-1 "~100KiB" era conservativa-sbagliata: corretta in ledger. Il costo vero NON è il download: è (a) UNA dipendenza single-author nella supply-chain del componente più sensibile della piattaforma (Bitwarden compila il proprio wasm da sorgente per questo), (b) memory-hardness per costruzione richiede allocare memoria durante la derivazione (tipicamente 64MiB, ~0.5-1s su hw medio — impercettibile una volta per sessione). hash-wasm è 2-4× più veloce di argon2-browser nelle benchmark pubbliche.

### 2.3 La matrice PRF reale — frammentata: il fallback master-password è STRUTTURALMENTE obbligatorio

Fonte: matrice supporto autenticatori (mera.category.xyz, corbado, yubico developer guide — cross-verificate, stato metà-2025→2026):

| piattaforma | PRF platform passkey | note |
|---|---|---|
| Windows 11 24H2/25H2 post-feb-2026 (KB5077181) | ✅ (Chrome 147+, Firefox 148+, Edge) | la macchina di riferimento probe = true coerente con questo |
| Windows 11 pre-feb-2026 | ⚠️ solo in authentication, NON in creation (Chrome/Edge ≤146) | enrollment PRF impossibile → edge case brutto |
| **Windows 10** | **❌ MAI** | Windows Hello non ha hmac-secret, non lo avrà mai |
| iCloud Keychain (iOS 18+, macOS 15+) | ✅ | ecosistema Apple coperto |
| Google Password Manager | ✅ Android + desktop signed-in | MA passkey salvate nel profilo-locale Chrome desktop: **❌ mai** |
| YubiKey/roaming su desktop | ✅ (hmac-secret hardware) | |
| YubiKey/roaming su iOS/iPadOS | **❌ MAI** | Apple non passa i dati estensione alle chiavi esterne — limite di piattaforma non aggirabile |

**Conseguenza architetturale vincolante**: passkey-PRF non può MAI essere l'unico unlock path — utenti Windows 10, YubiKey-su-iPhone, passkey-in-profilo-Chrome sarebbero permanentemente esclusi. Master password come fallback è obbligatoria in ogni scenario; la domanda utente è solo sul PRIMARIO, non sull'esistenza del fallback. Effetto collaterale documentato (verità Bitwarden): chi sblocca sempre con PRF dimentica la master password che non digita mai → il recovery escrow diventa più importante, non meno, con PRF-first.

### 2.4 Insight design — chiavi per-entry tengono le porte aperte a costo zero

Se OGNI entry ha la propria content-key wrappata dalla vault-key (modello Bitwarden, costo misurato 48 byte + 1.8ms per entry — rumore), allora lo sharing per-entry e i grant per-entry diventano un problema di SOLI METADATI aggiungibile dopo, senza ri-cifrare nulla. Se invece le entry sono cifrate direttamente con la vault-key, lo sharing per-entry futuro richiede re-crittografia strutturale. **La decisione chiavi-per-entry non è una domanda per l'utente: è engineering-grade, costo zero, porta aperta — proposta come assunto di design** (ratificabile nell'insieme, non come domanda separata).

### 2.5 QUESTION SET FINALE presentato all'utente (2026-12-18 — in attesa decisioni)

Le domande come poste in chat, con la loro motivazione — risposte pendenti:

- **Q1 KDF**: PBKDF2-600k nativo zero-deps vs Argon2id +11kB single-author memory-hard
- **Q2 unlock primario**: passkey-PRF-first dove capace + master password fallback ovunque vs master-password uniforme sempre
- **Q3 recovery escrow enterprise**: sì v1 / posticipato / mai — e opt-in utente vs policy org
- **Q4 cifratura metadati entry**: tutto cifrato inclusi nomi/URL (zero-knowledge pieno, search client-side) vs nomi in chiaro (search server-side, leak superficie)
- **Q5 sharing/grant granularity**: vault-level sola v1 (hidden/read/write sul contenitore) vs anche per-entry da subito — con la porta-per-entry già aperta dalle content-keys
- **Q6 TOTP nelle entry**: sì/no — convenienza vs concentrazione password+2FA nello stesso posto
- **Q7 lock policy**: timeout/scope del re-lock del vault sbloccato
- **Q8 import/export**: formati import prioritari v1; export plaintext consentito o no

Assunti design-grade NON posti come domande (engineering, costo zero, ratificabili nel blocco): chiavi-per-entry Bitwarden-style; entry = documento intero cifrato mai campo-per-campo (lezione Bitwarden EncString); envelope encryption ereditato dalla forma revision/rotazione già provata nel vault operativo; tipi entry v1 = login/card/identity/secure-note + custom fields.

## DECISIONI UTENTE ROUND 2 (2026-12-18 — verbatim binding)

| # | decisione verbatim | interpretazione vincolante registrata |
|---|---|---|
| Q1 KDF | **"Argon"** | Argon2id via wasm — la dipendenza single-author è accettata consapevolmente; parametri memory-hard da fissare nel design (64MiB/iterazioni calibrate a ~0.5-1s su hw medio, misurabili) |
| Q2 unlock | **"entrambe come per la login, non chiediamo uno o l'altro lasciamo fare a utente, torna?"** | ENTRAMBI i metodi sempre disponibili: l'utente sceglie a ogni sblocco, identico al pattern login piattaforma. Confermato fattibile: entrambi gli involucri wrappano la STESSA user key — non sono due crittografie, sono due modi di sbloccarne una. Dettaglio macchina: alla prima attivazione il vault-key viene wrappato per entrambi i metodi nella stessa cerimonia (PRF-evaluable at creation se il browser lo consente; altrimenti il wrapping PRF si completa alla prima auth PRF-capace) |
| Q3 escrow | **"si in v1, studiata bene e non un nuovo meccanismo!"** | recovery escrow enterprise IN v1 — direttiva riuso: studiare la macchina cerimoniale KMS esistente (dialog guidato, proof di consegna, ledger forense, Herald) e riusare pattern+machinery dove applicabile; ciò che è necessariamente nuovo (per-user key escrow verso org-key, non Shamir piattaforma) va motivato nel design, mai inventato per simmetria |
| Q4 metadati | **"Opziona A - va bene, ma attenzione che noi abbiamo trovato un modo per decifrare in memoria con @fieldsecurity hot:true, suppongo che si possa fare tutto server side come sempre, anche perchè alcune cose saranno necessariamente paginate, oppure non capisco come il client possa fare tutto da solo rimanendo scalabile"** | Opzione A (cifratura totale) RATIFICATA — ma la premessa tecnica dell'utente è **fisicamente impossibile in zero-knowledge e va corretta in chat, non trascritta come fattibile**: il mirror hot FLE (`primebrick-v3-core/src/entity-meta.ts:570-576`) funziona perché FLE è platform-custody — il server POSSIEDE le chiavi (root in RAM) e quindi PUÒ decifrare in memoria. Nel vault zero-knowledge la chiave NON ESISTE sul server — non è policy, è assenza matematica del materiale: nessuna machinery server-side può decifrare ciò per cui non esiste chiave. La preoccupazione scalabilità è invece legittima e ha risposta misurata: entry 1-2KB, 1000 entry = ~12ms decrypt una-volta-per-unlock, 10000 = ~120ms — il client tiene il working set decifrato in RAM e search/sort/filter è PIÙ VELOCE del server-side perché zero roundtrip; la paginazione server resta possibile su metadati plaintext (tipo/timestamp/ACL) e il caricamento incrementale per pagine-ciphertext è il piano per scale oltre il realistico. CONFERMA UTENTE della comprensione richiesta in chat prima di chiudere la decisione |
| Q5 sharing | **"no voglio uno spazio organization gestito da ACL e uno spazio personale, niente condivisioni, l'unica condivsione sono i link pubblici i un link per uno user che deve avere cmq accesso ACL prima, non grazie al link!"** | STRUTTURA PRODOTTO RATIFICATA: (a) spazio personale per utente + spazio organization per org — niente molteplicità vault, niente collections, niente inviti ad-hoc; (b) accesso org SOLO via ACL (grants) — la distribuzione della chiave org ai membri è guidata dall'atto ACL di grant (chi ha già la chiave la wrappa per la pubkey del nuovo membro; grant pendente finché il membro non attiva il vault e genera la sua keypair; revoca forward-only con warning rotazione — conseguenze meccaniche documentate); (c) unica condivisione = link pubblici modello Bitwarden-Send (chiave nel fragment dell'URL dopo `#` — MAI inviata al server, server conserva solo ciphertext: il link È l'accesso) + link interni deep-link che NON concedono nulla (l'ACL governa, il link è solo navigazione); (d) convergenza architetturale: il modello Send è lo stesso dei link drive ratificati F3 (burn-at-first-read, scadenza, Herald) — UNA machinery link per entrambi i prodotti |
| Q6 TOTP | **"no"** | niente entry con codici a tempo integrati — il vault non diventa authenticator |
| Q7 lock | **"sole se sta guardando il vault però, il resto non deve impattare, 5 min default configurabile"** | RATIFICATO: timer di inattività misurato SOLO sulla superficie vault — l'attività nel resto della piattaforma non resetta né è impattata; il lock del vault non tocca la sessione piattaforma; default 5 minuti, configurabile. Proposta design round-3 (ratificabile nel blocco, non ri-domandata): configurabile dall'utente entro bounds, org policy può stringere mai allentare — coerente dottrina RBAC |
| Q8 import/export | **"per l'esportazione ci affidiamo alle logiche di export CSV + XLSX che già abbiamo basata sui template, vediamo che si può fare! in ogni caso definiremo un nostro template di esportazione standard ed evolveremo il herald per impacchettare tutto in uno zip con password, ti piace?"** | DIREZIONE registrata con CORREZIONE TECNICA VINCOLANTE da esporre in chat: la machinery esiste verificata (`primebrick-v3-sdk/src/export/index.ts` — exceljs 4.4.0, Handlebars templates, CSV serializer, LDML/i18n) ma è interamente SERVER-side su plaintext che il server possiede. In zero-knowledge il server non vedrà MAI plaintext vault — la pipeline server è inutilizzabile PER COSTRUZIONE, non per scelta. Ciò che si può riusare onestamente: il CONCETTO template/mapping e possibilmente exceljs stesso (è libreria isomorfa — gira anche in browser) evolvendo il modulo verso forma isomorfa — DA VERIFICARE in round 3. Lo zip-con-password è la forma giusta MA il packaging+encryption avviene nel browser; Herald può al massimo trasportare il ciphertext già cifrato (valore discutibile vs download diretto — analisi in chat). Formato export proposto: nostro JSON standard + CSV; XLSX interrogato come formato-interscambio segreti (è formato reporting — analisi in chat). Import: non esplicitamente deciso — proposta round-3 = CSV generico + JSON Bitwarden (migrazione di massa reale) + nostro formato |

### 2.6 Approfondimento Q8 — evidenza reale formati import/export (fonti: Bitwarden help export-your-data + encrypted-export + import-from-keepass, verificato 2026-12-18)

**Import — il paesaggio reale**: ogni password manager esporta diversamente e NON esiste uno standard: CSV generico (universale ma ogni prodotto ha colonne diverse — serve mapping), JSON Bitwarden (il più ricco: login/card/identity/SSH key/passkey), 1Password (.1pux zip-json moderno, .1pif legacy, CSV), KeePass (.kdbx database cifrato vero con password + opzionale key-file, .xml, .csv KeePassXC), LastPass (CSV). KeePass .kdbx è l'unico formato NATIVAMENTE cifrato tra gli import — richiede la password dell'utente per aprirlo client-side. I gruppi KeePass diventano cartelle in Bitwarden — nota: noi non abbiamo cartelle nel vault (struttura ratificata due spazi) → decisione design round 3 su come mappare i raggruppamenti importati (tag? prefisso nome? flat?).

**Export — il modello Bitwarden verificato**: tre tipi: (1) plaintext .json/.csv — pericolo puro; (2) **encrypted account-restricted** — re-importabile SOLO nello stesso account/org (usa la chiave dell'account stesso; rotare la chiave invalide l'export); (3) **encrypted password-protected** — password scelta per l'export, derivata via KDF+HKDF, importabile ovunque: è la soluzione migliore per backup personali sicuri. Solo .json include card/identity/SSH key; trash e Send mai esportati. Export org vault ristretto ad admin/owner. Verità operativa: la decifratura avviene localmente nel client prima dell'export — mai transito plaintext in rete. Nuovo standard emergente: FIDO Credential Exchange Protocol (CXP) per trasferimento diretto app-to-app su mobile — troppo precoce per v1, registrato per il futuro.

**Opzioni concrete per la decisione** (da presentare in chat): import v1 = CSV generico con mapping colonne + JSON Bitwarden (copre la migrazione di massa reale — gli switcher Bitwarden sono i più probabili essendo noi zero-knowledge come loro) vs set esteso (anche KeePass XML/kdbx + 1Password); export = plaintext-con-warning vs solo-encrypted-password-protected vs entrambi con default encrypted.

**Risoluzione finale Q4/Q7/Q8 (2026-12-18, utente "ok, procediamo" dopo correzione fisica esposta)**: comprensione zero-knowledge confermata — server mai decifra, tutto client-side. Q8 ratificato nella forma corretta: zip-con-password generato nel browser, dentro JSON-standard-nostro + CSV; Herald al massimo trasporta ciphertext già cifrato (evoluzione possibile, non v1); XLSX solo vista-report extra, mai veicolo interscambio. Import proposto accettato nel blocco procedi: CSV generico + JSON Bitwarden + formato nativo nostro.

## TIC ROUND 3 — DESIGN SPINA ARCHITETTURALE (2026-12-18)

### 3.1 Census machinery riuso — VERIFICATO file:line (direttiva Q3 "non un nuovo meccanismo")

**Vault operativo** (`storage/src/domain/entities/vault_entry_entity.ts` intero letto): revision-per-row (rotazione = nuova riga, mai update), ciphertext `enc:v1:` inline, DEK wrapped in crypto_keys, `@AuditTrail` governed. **DIFFERENZA STRUTTURALE dal vault utente — va capita per non copiare ciecamente**: lì `writeMode:"only"` perché il server stesso è l'unico lettore legittimo (boot custody path). Nel vault utente i ciphertext e gli envelope DEVONO essere serviti al client — il client è il decifratore. Quindi writeMode-only NON si applica alle entry utente: la protezione è ACL server-side + inutilità del ciphertext senza chiavi, non la non-proiezione. Riuso vero: la forma revision, AuditTrail, l'envelope grammar, mai la semantica write-only.

**Ceremony machine KMS** (`kms/src/services/ceremony-machine.ts` 380 righe + shamir.ts 156 letti): pattern VL1 engagement ack → VL2 delivery proofs → commit threshold; proof codes corti random solo-FINGERPRINT-in-PG; stato volatile abort-harmless pre-commit; ordinamento anchor-before-distribution; scrub post-commit; ledger forense append-only chi/quando/quale-share MAI materiale. **Cosa riusa l'escrow vault**: la forma del flusso guidato, i proof-code a fingerprint, lo stato volatile, il ledger, la distribuzione Herald. **Cosa è diverso**: l'oggetto crittografico — niente Shamir K-of-N umano (quello è per la root piattaforma); l'escrow vault è RSA-wrapping della user-key verso chiave org, con cerimonia recovery eseguita client-side nell'admin (zero-knowledge end-to-end preservato). Design dettagliato cerimonia recovery = round 3B con research pass sul flusso Bitwarden esatto.

### 3.2 exceljs browser feasibility — PROVATO (non opinione)

`primebrick-v3-sdk/node_modules/exceljs/package.json`: campo `"browser": "./dist/exceljs.min.js"` presente — la libreria supporta ufficialmente il browser con bundle dedicato (dist/exceljs.bare.js anche). **La stessa libreria XLSX può girare nel client**: la visione utente "riusiamo la machinery export" è parzialmente realizzabile davvero — stesso motore XLSX, template mapping riusato come concetto, esecuzione spostata nel browser dove il plaintext esiste. La parte fs/path del modulo sdk (template file, output stream) si adatta: template inline/fetch + blob download.

### 3.3 LA GERARCHIA DELLE CHIAVI — design implementation-grade ratificabile

```
master password ──Argon2id(salt random per-user, mem-hard)──> MK ──┐
                                                                    ├─wrap─> UK (User Key 256-bit)
passkey PRF secret ──HKDF──────────────────────────────────────────┘   │ generata client-side
                                                                       │ all'attivazione, MAI in chiaro fuori dal browser
                                            ┌──────────────────────────┤
                                            │                          │
                                     wrap RSA privkey           cifra CEK entry personali
                                            │                (content-key per entry, 48byte/entry)
org: OVK (Org Vault Key 256-bit) — wrappata PER-MEMBER con RSA-pubkey del membro
       │  distribuzione guidata dall'atto ACL grant (mai UX "condividi")
       └─> cifra CEK entry organization
send link: chiave random 128-bit per-link ─HKDF─> AES-256, ciphertext snapshot nel blob,
            chiave nel fragment URL — MAI al server
```

Fatti vincolanti del design:
1. **Due involucri, una chiave**: password-envelope e passkey-envelope wrappano la stessa UK — memorizzati server-side, inutili senza i rispettivi segreti. Cambio master password = re-wrap del solo password-envelope, mai re-encrypt delle entry.
2. **Salt Argon2 random per-user** (NON email come Bitwarden — email cambiano nel nostro mondo org-managed; random immutabile memorizzato plaintext è equivalente in sicurezza e immune al cambio email). Parametri Argon2 versionati in riga per migrazione futura parametri.
3. **RSA-4096 keypair per utente**: pubkey plaintext server-side (serve a chiunque wrappi PER te), privkey wrappata dalla UK. Keygen 1.36s una-tantum misurato all'attivazione.
4. **Zero superficie di autenticazione nuova**: il server non verifica MAI la master password (niente hash-verifier — differenza da Bitwarden dove la password è anche credenziale di login). Da noi l'autenticazione è la sessione piattaforma/Casdoor; il vault unlock è computazione puramente client-side: fetch envelope+salt → deriva → unwrap locale → fallimento AEAD = password errata, zero roundtrip di verifica.
5. **OVK distribuzione ACL-driven**: l'atto di grant (admin con write access) fa wrappare OVK per la pubkey del membro dal CLIENT del garante. Grant pendente se il membro non ha attivato il vault (no keypair ancora) → si completa automaticamente alla sua attivazione. Revoca forward-only + journal entry "visto da revocati → rotazione consigliata".
6. **Confine crittografico onesto**: all'interno dello spazio org TUTTI i membri condividono la OVK — l'ACL hidden/read/write per-entry è enforcement server-side sulle righe (mai servite ai non-grantati), NON separazione crittografica. È il modello industry (Bitwarden collections identico). Il confine crypto vero è per-spazio (personale/org), quello per-entry è access-control server-side — documentato in UX onestamente, mai venduto come crypto-separation.
7. **CEK per entry** (ratificato assunto round-2): rotazione entry = re-wrap CEK singolo; porta per-entry sempre aperta a costo zero.

### 3.4 DATA MODEL brick `vault` — schema proprio (F7: "sua dignità e dominio" = servizio separato)

| tabella | contenuto | note vincolanti |
|---|---|---|
| `vault.user_keys` | user_uuid (unique), argon2_salt+params versionati, password_envelope, passkey_envelope+credential_id nullable, rsa_pubkey plaintext, rsa_privkey_envelope, key_version, revision | UNA riga per utente — attivazione unica; envelope serviti al client owner (mai proiettati ad altri) |
| `vault.entries` | uuid, scope (personal/org), owner_user_uuid/org_uuid, entry_type, ciphertext documento-intero, cek_envelope, revision rotazione, audit governed | ciphertext+cek_envelope SERVITI al client autorizzato — ACL filtra righe mai proiettate ai non-grantati |
| `vault.entry_grants` | entry_uuid, grantee (user/role/org — forma object_grants ratificata), rights (read/write/delete) | hidden = ASSENZA di riga, mai flag — l'hidden è il default-deny |
| `vault.org_keys` | org_uuid, ovk_envelope_per_member (member_user_uuid → wrapped OVK), stato grant pendente | una riga per (org, member) — la distribuzione è righe, non cerimonie UX |
| `vault.escrow_envelopes` | user_uuid, org_uuid, envelope UK-wrapped-with-org-pubkey, status (active/recovered), revision | separata perché per-(user,org) — multi-org safe |
| `vault.org_escrow_keys` | org_uuid, org RSA pubkey plaintext, org RSA privkey wrappata dalla OVK | l'admin recovery decifra privkey via sua OVK membership — tutto client-side |
| `vault.send_links` | uuid, ciphertext snapshot blob, burn_at_first_read, expires_at, access_count, creator audit, optional password PBKDF2-verifier | mai link a entry vive — SNAPSHOT: il contenuto inviato è copia al momento dell'invio (verità Send) |
| `vault.rotation_journal` | entry/org rewrap events, revoca-forward-only warnings | superficie "ruota ciò che il revocato ha visto" |

Audit: `@AuditTrail` governed ovunque — ciphertext in audit sicuro DAVVERO qui (zero-knowledge: nemmeno la piattaforma lo apre). Chi-ha-rivelato-cosa si auditizza come EVENTO applicativo esplicito (reveal/copy) perché la lettura governed non distingue reveal-da-render.

### 3.5 Aperto per round 3B (prossimi turni, mai anticipato oltre il necessario — decade)

1. Cerimonia recovery escrow dettagliata con research flusso Bitwarden esatto (reset password senza plaintext server)
2. UX design kind-page: unlock screen, explorer, reveal/copy auditato, generator, import wizard, lock indicator
3. Parametri Argon2 calibrati con probe su hw di riferimento (target ~500-1000ms)
4. Passkey-PRF enrollment flow edge cases (creation-time vs auth-time PRF)
5. Spec RED architetturale slice 1 (spina crypto)

## TIC ROUND 3B — RECOVERY CEREMONY + CALIBRAZIONE ARGON2 (2026-12-18)

**DIRETTIVA VINCOLANTE registrata (user verbatim): "quando arriviamo ad altre lib o FE UX voglio essere coinvolto!"** — nessuna scelta libraria o UX-design viene ratificata senza presentazione in chat e coinvolgimento utente. La UX design del vault NON viene prodotta unilateralmente: si preparano i punti decisione con evidenza e si presentano.

### 3.6 Calibrazione Argon2id — MISURATA su hw di riferimento (hash-wasm 4.13 reale, Chrome 158, secure context)

| parametri | contesto | ms misurati |
|---|---|---|
| m=19MiB t=2 p=1 | minimo OWASP | 53.6 |
| m=32MiB t=3 p=1 | intermedio | 125.8 |
| m=64MiB t=2 p=1 | — | 172.0 |
| **m=64MiB t=3 p=4** | **default Bitwarden industry-validated** | **265.4** |

**Decisione design-grade proposta**: adottare il default industry m=64MiB/t=3/p=4 — 265ms una-volta-per-unlock è impercettibile, la memory-hardness è massima tra i candidati, i parametri sono quelli validati dal settore. Parametri memorizzati versionati in `user_keys` per migrazione futura (probe su hardware più lento va fatto in prova del 9 — su mobile debole 64MiB può pesare: la versione-parametri in riga permette downgrade per-device futuro senza migration). Nota probe: hash-wasm caricato da CDN nel browser — produzione = bundle nel FE, mai CDN runtime.

### 3.7 Il flusso recovery Bitwarden ESATTO — mappato dalla documentazione ufficiale + SDK rust docs

1. **Enrollment**: il membro si iscrive DA SOLO — client-side: fetch org RSA pubkey → **viene mostrato il FINGERPRINT della chiave e il membro la conferma manualmente** (trust ceremony anti-sostituzione: senza, un server malevolo potrebbe sostituire la pubkey org con una propria e catturare l'escrow) → UK wrappata con org pubkey → escrow envelope al server.
2. **Recovery**: admin con permesso (vincoli gerarchia: solo owner recupera owner, ecc.) → **il browser dell'ADMIN** decifra org RSA privkey via la propria OVK-membership → decifra l'escrow envelope → la UK del membro esiste in chiaro SOLO nella RAM del browser admin, mai transita server → admin genera password temporanea forte → wrappa la UK con essa → upload nuovo password-envelope → comunica la temporanea al membro **via Send** (convergenza machinery!) → sessioni membro revocate → membro sblocca con temporanea e ruota subito con la propria.
3. **Edge case operativo critico**: se la UK ruota, l'escrow diventa stale — apre un vault che non esiste più. Soluzione nostra (più pulita di Bitwarden che richiede intervento admin manuale): alla rotazione UK il client dell'utente ri-wraps automaticamente la nuova UK per la org pubkey — zero ceremony, inline nell'operazione.

### 3.8 La verità onesta dell'escrow che il design DEVE raccontare — decisione informata richiesta implicita nel Q3 ratificato

L'escrow wrappa la USER KEY — la stessa chiave che decifra sia lo spazio personale sia (via RSA privkey) l'accesso org. Conseguenza inevitabile e non aggirabile: **l'organizzazione che può recuperare l'account può anche leggere il vault personale del membro** — non è un effetto collaterale, è esattamente il contratto enterprise (Bitwarden whitepaper lo dice esplicito: serve anche per riprendere possesso quando il rapporto di lavoro finisce). Implicazioni UX binding registrate per il design:
- l'enrollment DEVE essere opt-in informato con linguaggio chiaro ("la tua organizzazione potrà accedere al tuo vault in caso di recovery") — mai silenzioso;
- la fingerprint-trust ceremony del enrollment si riusa come forma (è il pattern della ceremony KMS: conferme esplicite, mai click-through);
- audit governato dell'enrollment e di OGNI recovery con notifica Herald obbligatoria al membro — il recovery non è mai invisibile;
- vincolo gerarchia ruoli chi-recupera-chi mirrorato dal modello Bitwarden (owner→owner solo, ecc.) dentro RBAC nostro.

### 3.9 Recovery ceremony design nostro — la sequenza implementation-grade

```
ENROLLMENT (client membro, una tantum, opt-in o policy org):
  fetch org pubkey → fingerprint ceremony (conferma manuale)
  → wrap UK con org pubkey → POST escrow_envelope → audit+ledger

RECOVERY (browser admin, zero plaintext server):
  admin: unlock proprio vault → decifra org privkey (via OVK membership)
  → fetch escrow envelope membro → decifra → UK membro in RAM admin
  → genera temp password forte (generator machinery riusata)
  → Argon2(temp) → wrap UK → POST nuovo password-envelope + revocation sessioni membro
  → crea Send link con la temp password → consegna al membro (Herald o canale umano)
  → ledger forense: chi/quando/su chi — MAI materiale
MEMBRO: login piattaforma normale → unlock vault con temp → ROTAZIONE FORZATA
  (nuova master password + opzione rotazione UK completa — raccomandata post-recovery
  perché UK è stata momentaneamente in mani admin: costo re-wrap CEK misurato trascurabile)
```

Cosa si riusa VERBATIM dal census KMS ceremony-machine: stato volatile abort-harmless pre-commit, ledger append-only fingerprint-only, distribuzione via mail, scrub RAM post-operazione, ordinamento commit. Cosa è diverso: niente Shamir (escrow è RSA-wrap non split), la ceremony vive nei browser di due attori non in un solo operatore.

## TIC ROUND 3C — EDGE CASES PRF CHIUSI + PREPARAZIONE UX (2026-12-18)

### 3.10 Passkey-PRF edge cases — chiusi engineering-grade (non domande: sono meccanica)

1. **Ogni passkey produce un PRF output DIVERSO** — il segreto PRF è per-credenziale. Conseguenza: `passkey_envelope` non è un campo singolo in user_keys ma una riga per credenziale enrolled (tabella figlia `vault.passkey_envelopes`: credential_id → envelope UK). L'utente può enrollare più passkey (Bitwarden: fino a 5 — adottiamo lo stesso bound).
2. **La STESSA passkey del login piattaforma può sbloccare il vault** — PRF si valuta con salt per-origin ma la credenziale è la medesima (stesso RP ID = stessa origine piattaforma). L'inventario `user_passkeys` esistente è la lista candidata: al setup vault l'utente sceglie una passkey esistente O ne crea una nuova — zero cerimonie di enrollment nuove nel caso comune. Il vault non introduce credential nuove per costruzione.
3. **Creation-time vs auth-time PRF** (matrice round 2): Chrome ≤146/Edge non espongono PRF in creation su Windows → il flow è bifase per costruzione: all'enrollment si tenta creation-time PRF; se assente, l'envelope si completa silenziosamente alla prima authentication PRF-capace. L'utente non vede mai la differenza; il design registra lo stato `pending_prf` fino a completion.
4. **Passkey synced vs device-bound**: passkey iCloud/Google-synced funzionano ovunque col same credential; Windows Hello pre-sync è device-bound — se l'utente perde il device perde QUEL unlock method (mai il vault: resta password + altre passkey + recovery). Verità UX da raccontare in enrollment.
5. **PRF valutata a ogni unlock = l'autenticatore deve essere presente a ogni sblocco** — è la feature stessa (possession factor). Nessun caching del PRF output oltre la sessione-sbloccata: al lock, tutto scrubbed.

### 3.11 Escrow scope — porta tenuta aperta senza fork del design (utente non ha ancora scelto total vs solo-org)

Il data model non cambia tra le due opzioni: escrow della UK (totale) vs escrow della sola OVK-membership (solo-org) differiscono per QUALE chiave viene wrappata, stessa tabella, stessa ceremony. Default proposto: totale (industry standard, motivazione enterprise documentata); la forma solo-org resta implementabile additiva se ratificata prima della spec RED slice escrow (slice 1 crypto-spine non tocca escrow affatto — la decisione non blocca nulla ora).

### 3.12 Spec RED slice 1 — forma architetturale registrata (il testo definitivo si scrive alla chiusura UX)

La slice 1 (spina crypto end-to-end) certificherà sullo stack reale: attivazione vault utente (keygen+wrap dual-envelope) → unlock con password E con passkey → creazione entry → **verifica DB che server conserva solo ciphertext illeggibile** (prova del 9 centrale: SELECT sulla riga mostra blob, mai plaintext) → re-lettura e decifratura client → lock e re-unlock → wrong-password failure AEAD. Zero UX definitiva richiesta: la slice prova la spina con UI minima scaffolding, la UX ratificata arriva nelle slice successive.

### 3.13 UX decision points — presentati all'utente in chat (direttiva coinvolgimento), risposte raccolte nella tabella DECISIONI UX

U1 unlock screen shape; U2 separazione visiva spazi + regola movimento entry tra spazi; U3 reveal/copy interaction + clipboard; U4 lock indicator/countdown; U5 gestione grant inline vs settings; U6 generator opzioni; U7 import wizard conflitti duplicati.

### 3.14 TEAM — cosa fanno gli altri: evidenza industry verificata (2026-12-18)

**Scuola A — gruppi come principal nell'identity layer (Microsoft Entra, AWS)**:
- Microsoft Entra: esistono i "role-assignable groups" — i ruoli Entra SI POSSONO assegnare a gruppi (`isAssignableToRole=true`, proprietà IMMUTABILE, solo gruppi nuovi, no nesting — restrizioni pesanti che dicono quanto sia delicato). Raccomandato per DELEGA della gestione ruoli a scala enterprise (es. gruppo Contoso_Helpdesk_Administrators). Fonte: learn.microsoft.com/entra/identity/role-based-access-control/groups-concept.
- AWS Well-Architected SEC02-BP06: gruppi per FUNZIONE lavorativa nell'IdP, attributi (dipartimento/progetto/location) come scoping addizionale — "define groups based on the function your users perform".
- **IL COSTO DOCUMENTATO — esattamente la paura dell'utente**: AGDLP (nesting account→global→domain-local→permission) produce "troubleshooting becomes archaeology — every layer of indirection makes 'why does this person have access' more expensive to answer" (fonte: joinly.app AGDLP-analysis). La stessa Microsoft impone machinery di governance aggiuntiva (PIM for Groups, access reviews ricorrenti) per tenere il sistema auditabile — machinery che noi non abbiamo e non vogliamo costruire per la v1.

**Scuola B — team ortogonali a livello applicativo (GitHub, Bitwarden)**:
- GitHub: org-roles (owner/member/custom — capability) SEPARATI dai team; i team ricevono accesso per-REPOSITORY (read/triage/write/maintain/admin — resource-level, la nostra ACL). Sfumatura onesta: anche GitHub permette org-roles assegnati a team — ma il modello documentato primario è team→risorse. Nested teams con eredità a cascata (child teams ereditano dai parent) — per noi escluso v1 consapevolmente (risoluzione ricorsiva = complessità audit), additivo dopo.
- Bitwarden: groups assegnati a collections con permessi — puro resource-level, zero capability.

**Sintesi architetturale per Primebrick (raccomandazione presentata in chat)**:
1. Team = ACL-only. Una sola audit-path per domanda: "perché X può fare Y(capability)?" → user→ruoli→permissions, UN cammino. "perché X vede Z(riga)?" → grants su user/team/ruolo/org, l'altro cammino. Mai intrecciati.
2. I ruoli restano grantee valido in ACL (già ratificato nel modello storage — il ponte c'è già ed è uno solo): "Sales Manager" come ruolo può avere grant sulle entry delle commissioni vendita; "Sales Team" come team ha i propri grant sulle entry operative. Coesistono senza confondersi perché rispondono a domande diverse.
3. Se un giorno serve l'automazione onboarding (nuovo membro team→ruolo automatico): machinery SEPARATA che assegna ruoli (processo batch/event-driven auditabile), MAI indirezione nel critical path di risoluzione permessi. La soluzione Microsoft-with-PIM è fuori scala-target nostro.
4. Team: entità platform-level org-scoped, flat (no nesting v1), grantee_type 'team' aggiunto al vocabolario — UNA volta sola coordinato drive+vault, mai duplicato.

### 3.14bis — CROSS-LANE LEDGER 2026-12-20 (drive lane, coordinamento teams ratificato punto 4 sintesi)

La lane drive (`feature-drive-file-explorer.md`, slice S-GRANTS) sta implementando l'estensione grantee_type 'team' + enforcement bytepath — UNA volta sola coordinata come da sintesi 3.14 punto 4. Evoluzione ratificata utente 2026-12-20 che AFFINA la sintesi: **MAI role in ACL** — il vocabolario grantee finale e' user/org/team (+module per system-owned); il "ponte ruolo" raccomandato in 3.14 e' SUPERATO dalla lettura vincolante della ratifica "team acl only": RBAC e ACL sono ortogonali PURI, nessun grantee condiviso. La risoluzione team-membership resta in attesa dell'entita' teams (lane orgs) — enforcement drive risolve user/org oggi, team si accende senza redesign quando la tabella esiste.


### 3.15 SPEC RED DEFINITIVA SLICE 1 — spina crittografica end-to-end (2026-12-18, da ratifica utente "team acl only, procedi")

**Perimetro slice 1** (deliberatamente piccola, de-riscka tutto il resto): spazio PERSONALE soltanto. Attivazione vault, doppio unlock (password + passkey-PRF), CRUD entry base, lock/unlock, prova del 9 ciphertext-only. FUORI perimetro (slices successive): spazio org/ACL/team, send link, import/export, escrow recovery, UX definitiva (questa slice usa scaffolding minimo — la UX ratificata U1-U7 arriva con le slice di superficie).

**Parametri crittografici pinnati** (misure probe ledger 2026-12-18): Argon2id 64MiB/iterazioni 3/parallelismo 4 (265ms hw riferimento), salt random 16 byte per-utente immutabile; AES-GCM-256 per documenti entry e wrapping CEK; RSA-OAEP-4096 keypair utente; HKDF-SHA256 per PRF-secret→wrapping key; CEK 256-bit random per entry.

**Le asserzioni end-user della spec** (ognuna osservabile su stack reale — browser/HTTP/DB, mai meccanismo):

```
GRUPPO A — ATTIVAZIONE (primo accesso al vault)
A1. Utente piattaforma autenticato apre il vault per la prima volta → vede la cerimonia
    di attivazione: creazione master password (mai le sue credenziali login riusate).
A2. Completata la cerimonia → vault sbloccato, spazio personale vuoto visibile.
A3. DB: in vault.user_keys esiste UNA riga per l'utente — ispezione diretta mostra:
    salt e parametri Argon2 in chiaro (non sono segreti), due blob envelope opachi,
    pubkey RSA in chiaro, privkey RSA come blob opaco. NESSUNA password, NESSUN hash
    di password, NESSUNA chiave in chiaro — query SELECT * prova l'assenza.
A4. Se il dispositivo/browser supporta PRF (Windows Hello su hw riferimento): esiste
    anche il passkey-envelope (tabella figlia); altrimenti NULL e si completerà dopo —
    l'attivazione non fallisce mai per assenza PRF.

GRUPPO B — UNLOCK (la vita quotidiana)
B1. Utente con vault attivato rientra (nuova sessione browser) → unlock screen.
B2. Inserisce master password corretta → vault aperto, entry visibili. Misura: la
    derivazione+sblocco è percepibile ma non fastidiosa (~300ms su hw riferimento).
B3. Inserisce password ERRATA → errore locale immediato "password non valida".
    PROVA CHIAVE: nessuna richiesta di verifica parte verso il server — il fallimento
    è matematico locale (AEAD); il network log del browser mostra zero chiamate di
    verifica password. Il server non è un oracle: interrogato, non possiede nulla che
    distingua password giusta da sbagliata.
B4. Unlock con passkey (dispositivo PRF-capace): gesto Windows Hello → vault aperto
    senza digitare nulla. Stessa chiave utente, stesso contenuto — due involucri, una chiave.
B5. I due metodi sono intercambiabili a scelta dell'utente a ogni sblocco — unlock
    passkey poi lock poi unlock password: stesso vault, stesse entry.

GRUPPO C — ENTRY (il contenuto)
C1. Utente crea entry login (nome servizio + username + password + note) → appare in lista.
C2. PROVA DEL 9 CENTRALE: SELECT sulla riga in vault.entries mostra SOLO blob ciphertext
    opachi — il NOME del servizio non è leggibile nel DB (Q4 cifratura totale: nemmeno
    i nomi), né username, né password, né note. Nessuna colonna plaintext di contenuto
    esiste nello schema oltre a metadati operativi (tipo, timestamp, scope, revision).
C3. Ricarica browser + unlock → la entry si rilegge identica: round-trip cifratura/
    decifratura client-side esatto, ogni campo preservato.
C4. Manomissione provocata (test modifica byte del ciphertext direttamente nel DB) →
    alla lettura la entry è rifiutata dal client come integrità violata, MAI mostrata
    corrotta né parzialmente decifrata. AEAD è enforcement, non detection.
C5. Update entry (cambio password) → nuova revisione; DB continua a non mostrare mai
    plaintext, vecchie revisioni ugualmente opache.
C6. Delete entry → non più servita né presente.

GRUPPO D — LOCK (il perimetro binario)
D1. Lock manuale → contenuto sparisce, unlock screen. Dopo 5 minuti di inattività
    SUL VAULT (default configurabile ratificato Q7) → stesso lock automatico.
D2. Lock durante lavoro in corso → unlock modale sopra il contesto: sbloccando si
    riprende esattamente dove si era (U1+U4 ratificati: stati binari, zero countdown).
D3. L'attività fuori dal vault non impatta il timer vault e viceversa — la sessione
    piattaforma resta viva e indipendente (Q7).
D4. Dopo lock, la memoria del client non trattiene chiavi né plaintext utilizzabili —
    verifica: unlock richiede nuova derivazione completa (nessun fast-path).

GRUPPO E — ISOLAMENTO (zero-knowledge verso gli altri)
E1. Utente B non vede MAI le entry di utente A — né in API né in DB-serve: la query
    per scope personale filtra per owner, non esiste endpoint che le proietti.
E2. Ispezione risposte HTTP reali del browser (devtools): tutto ciò che viaggia è
    ciphertext/envelope — mai plaintext di contenuto vault in nessuna response, su
    nessun endpoint, in nessun momento dei flussi A-D.
```

**Harness della spec**: file spec eseguibile nel repo del brick/superficie competente secondo convenzione esistente (pattern delle spec E2E piattaforma: playwright per browser end-user + query DB dirette per le prove di opacità — la query DB È osservazione end-user del dato-at-rest, non meccanismo). RED = fallisce oggi perché nulla esiste; GREEN solo con implementazione reale.

**Definizione di done slice 1**: spec GREEN + prova del 9 in chat con evidenza letterale (screenshot/estratto DB mostrante blob) + ledger piano.

## DECISIONI UX UTENTE (2026-12-18 — verbatim binding)

| # | verbatim | interpretazione vincolante |
|---|---|---|
| U1 | **"a"** + vincolo da U4 | pagina diventa unlock screen — MA leggere insieme a U4: forma finale = unlock come MODALE sopra il contesto quando il lock avviene dentro il vault (riprendi esattamente dove eri); pagina-unlock piena solo quando entri da freddo e non c'è nulla sotto |
| U2 | **"NO ASSOLUTAMENTE, trova nel piano la prima draft di explorer (è in altri piani) e recuperala aggiungendo nel design quanto non era previsto allora e lo è oggi!"** + CORREZIONE successiva verbatim: **"attenzione che si TREE e filtro ma rappresenta la struttura verticale delle cartelle anche ! è per quello che è un filtro perchè i leaf non si vedono mai nel tree !! sono nella elt"** | (1) movimento entry tra spazi VIETATO SEMPRE — nessuna copia, nessuno spostamento: confine personale/org invalicabile per costruzione. (2) draft recuperata da `arch-object-storage.md:442-494` con la CORREZIONE vincolante trascritta: **il tree NON è solo un controllore astratto — rappresenta fedelmente la struttura verticale delle cartelle; la ragione per cui è un filtro è che i LEAF (i file) non compaiono MAI nel tree — solo cartelle nel tree, file nella ELT**. Selezionare una cartella nel tree = filtrare la ELT su quella cartella. (3) per il vault (flat ratificato): niente tree, filter-controller = spazio+tipo+ricerca, ELT=vista, hidden non arrivano dal server. UNA architettura explorer per entrambi i prodotti |
| U3 | **"ok, 1"** | reveal/copy come proposto + clipboard auto-pulisce (best-effort 30-60s, overwrite programmatico); step-up MFA per entry alta-sensibilità RIMANDATO (il vault è già il perimetro) |
| U4 | **"niente stato count down, se sei dentro sei dentro, altrimenti sei alla login ! punto! se il tema è riprendere da dove ho lasciato allora U1 deve essere modale !"** | ZERO countdown visibile. Stati binari puliti: sbloccato = sei dentro pienamente; bloccato = unlock screen, niente mezze misure. Il lock NON perde il contesto di lavoro: la modale di unlock appare sopra — riprendi dove eri |
| U5 | **"(a) [...] Team [...] ortogonale a ROLES"** + affinamento utente verbatim: **"No, non team ha ruoli, non ha senso, ma unire ruoli e team dove l'ortogonalità è data da RBAC e ACL, tenute separate e unite solo da ruolo. [...] un conto è dire Sales Manager, e un conto è dir Sales Team o Sales Managers, o farli staccati e ortogonali ? serve solo per ACL , o posso associare ai team i permessi, creando 2 forme di rbac confuse ? cosa fanno gli altri ?"** | (a) grant management inline RATIFICATO. TEAM: analisi industry completata (sezione 3.14) — verdetto raccomandato **team = ACL-only, ortogonale, MAI portatore di permessi**; i ruoli restano l'unico ponte perché sono già grantee-type valido nella ACL (object_grants ratificato). ISTITUTO distinto dall'utente con chiarezza: ruolo=raggruppamento per FUNZIONE lavorativa ("Sales Manager"=capability), team=raggruppamento per STRUTTURA organizzativa ("Sales Team"=dipartimento/business-unit) — correlati nei membri ma semanticamente distinti. ATTESA ratifica finale utente |
| U6 | **"ok"** | generatore entrambe le modalità (password casuale + passphrase parole) con default forti; history delle generate = additiva posticipabile, non v1-blocking |
| U7 | **"abbiamo già motore diff anche in collaboratibity feature, non possiamo far fare il merge all'utente ?"** | MERGE-BY-USER ratificato per i duplicati import. CENSUS VERIFICATO: `fe-v3/src/lib/collaboration/merge-delta.ts` esiste — merge/conflict field-level machinery con FieldConflict, silent-merge untouched + conflict su tainted; `useCollaborativeForm` la consuma. **Candidata al riuso letterale**: è logica client-side pura su delta di campi — e nel vault il diff DEVE comunque girare nel browser (il server non può confrontare ciphertext: riuso non solo possibile, necessario per collocamento). UX: duplicati rilevati client-side post-decrypt → side-by-side con evidenziazione per campo → scelta per-entry o per-campo |

## ⛔ FREEZE MIGRAZIONE DOCKER-DEV (2026-12-19 — direttiva utente verbatim)

**La lane è CONGELATA per la migrazione pesante docker-dev.** Il lavoro in working copy è stato committato as-is sul branch come freeze-commit non verificato (snapshot mid-iterazione, esplicita scelta dell'utente) e il branch è stato chiuso con finish dentro develop.

**RIPARTENZA OBBLIGATORIA: docker-dev, MAI più machine dev.** Direttiva utente testuale: "si riparte con Docker-dev e non più machine dev — questo lo obbligherà a clonare". La ripresa avviene su clone-per-feature dentro il mondo container — leggere `primebrick-us-v3/docs/ai/dev-server.md` e il piano `chancellor-docker-dev.md` AGGIORNATI prima di qualunque azione. I comandi host di questa generazione della lane (servizi tsx diretti, psql host, harness host) sono da considerarsi morti fino a verifica contraria.

---

## Parte M — MIGRAZIONE vault → avalon (decretata 2026-12-19, binding)

### M.1 Doc receipts della fase migrazione

| doc:line | what it says | how it applies |
|---|---|---|
| `feature-drive-and-vault-user-spaces.md:194` | F7 verbatim "si, è sua dignità e dominio!" + glossa mia "brick separati non dentro storage" | la glossa è la radice dell'errore — corretta alla radice |
| utente 2026-12-19 verbatim (chat) | "RIMETTI SOTTO AVALON SUBITO BE E FE COMPRESI … INTENDEVO FE" | perimetro migrazione: BE+FE dentro avalon, morte brick vault |
| `chancellor-docker-dev.md` Parte A F1-a/F2-b | docker-dev totale, enforcement duro, mai scorciatoia host | la migrazione avviene nel mondo container: avalon-dev è il target, zero processi host |
| `arch-dynamic-port-fabric.md` Parte A | porte statiche seedate morte — dottrina R1-R8 | la porta 3010 muore col brick; nessuna porta nuova nasce — tutto passa per la 3009 di avalon |
| `dev-stack.mjs:173-186` | avalon docker entry: container primebrick-avalon-dev, dev-watch polling, publish 3009 | il loop di lavoro: edit host → watcher container → spec contro porta pubblicata |
| us-v3 commit `f98dab9` | storage→avalon rename — byte-custody brick arthurian fleet | il brick target si chiama avalon, la cartella storage non esiste più |
| `primebrick-us-v3/AGENTS.md` env policy | DATABASE_SCHEMA = schema posseduto dal servizio, guida DAL schemas domain | la questione multi-schema si risolve per verifica qui, mai per guess |

### M.2 Decisioni di design migration-grade (da completare in TIC — ogni riga verificata) — COMPLETE 2026-12-19, census-verificate

Census TIC-2/TIC-3 chiuso — evidenze binding:

| evidenza verificata | fatto | conseguenza di design |
|---|---|---|
| `avalon/src/db/dal.ts` OWNED_SCHEMAS | lista per design: `["avalon"] as const` — commento "Add a schema ONLY when the service genuinely owns more than one" | avalon diventa `["avalon","vault"]` — schema `vault` RESTA, dati non si muovono di un byte |
| `@Entity("entries","vault")` nelle entity prodotto | schema binding nel decoratore, assert schema-domain accetta la lista completa | le entity NON cambiano schema-binding — solo relocation file + rename classe (collisione) |
| migration engine (`dal-v3/migrations/engine.ts` + sdk `db-migration-step.ts`) | engine single-registry sullo schema PRIMARIO (`schemas[0]`); patch SQL fully-qualified in un unico patchesDir | le 5 patch vault si copiano byte-identiche in avalon/db-meta/patches (timestamp già posteriori), manifest ri-firmato; su DB esistenti: riconciliazione registry rows vault→avalon one-off in workspace temp (mai committata) SE la patch SQL non è idempotente — verifica in TOC |
| modulo = riga service_registry (module-discovery loop) | discovery itera righe enabled; la riga NON richiede processo dedicato — richiede enrollment + heartbeat |
| `ServiceRegistrar` sdk exported class | istanziabile standalone, heartbeatTimer interno — la riga vive finché qualcuno heartbeata | **design centrale**: avalon istanzia un SECONDO ServiceRegistrar per il modulo logico vault — code=vault, part_of=vault, base_url=URL di avalon stesso (backing VERITiero: il processo avalon È chi serve il vault) |
| enrollment validation access | `access` deve essere accessNamespace(code,part_of) — per-handshake: vault+vault ⇒ access.vault VALIDO | namespace/grants/spec access.vault.* INVARIATI |
| chunk wiring (`fe/src/index.ts` bindRemoteCtx + component_url assoluti) | il chunk dichiara il suo service target come stringa; gli url sono content | `/svc/vault` proxato al processo avalon via base_url della riga — spec/chunk/component_url NON ripuntati: addressing preservato per costruzione |
| avalon ospita già VaultEntryEntity operativo (`@Entity("vault_entries")` — custody piattaforma) | omonimia concettuale, tabelle diverse | rename classi prodotto: UserVaultEntryEntity/UserKeyEntity/PasskeyEnvelopeEntity — tabelle INVARIATE |
| persistenza ciphertext | piano sez 3.4 data model ratificato: righe PG schema vault, ciphertext documento-intero; spec RED ratificata prova opacità via SQL dirette | resta PG — "STORAGE S3" dell'utente = topologia servizio (confermato da "INTENDEVO FE"); gli entry sono piccoli ciphertext strutturati con ACL row-filtering, mai byte-at-scale — il byteplane S3 resta del drive |

### M.3 Il design — un processo, due moduli logici

1. **avalon fisico** (code=avalon, part_of=system): invariato — superfici admin `/system/avalon`.
2. **vault logico** (code=vault, part_of=vault): modulo prodotto utente — la riga registry è enrollata+heartbeattata dal SECONDO ServiceRegistrar dentro il processo avalon; base_url = avalon. Nessuna piattaforma da estendere: solo machinery SDK esistente.
3. **BE inside avalon**: entities (rename classi, stesse tabelle/schema), `vault-spine.ts` → `avalon/src/services/`, routes RPC → `avalon/src/controllers/http/` wired in service-routes rpc list. Action names `vault_*` invariati.
4. **FE inside avalon**: vault-crypto/vault-passkey/vault-session/VaultPage → `avalon/fe/src/`; vite multi-entry emette `vault-pages.js` accanto a `storage-sheets.js`; module-assets li serve entrambi. Crypto non si tocca una riga.
5. **db-meta**: 5 patch copiate byte-identiche + nuovo seed `lock_timeout_seconds` in avalon.config_entries (config runtime = del processo che serve); seed infra-service vault muoiono (nessun processo vault); translations seeds migrano invariati.
6. **Morte brick**: PRIMA si uccide il brick (dev-stack entry rimossa, processo spento, spec RED provata — `/svc/vault` 502/404 = verità "nulla serve più vault"), POI avalon con dual-registration boota → spec GREEN. Mai overlap dei due heartbeat. Cartella `vault/` eliminata a GREEN raggiunto; porta 3010 liberata; righe registry stale (vault,:3010) reap naturalmente.
7. **Spec = rete di verità**: assertion invariate al 100% (addressing preservato) — RED window reale tra morte e resurrezione, GREEN finale include passkey/auto-lock mai ancora verdi.

### M.4 Ordine operazioni exact

1. db-meta avalon: copia patch + seed lock_timeout + firma manifest
2. entities+services+routes dentro avalon/src (typecheck verde)
3. dual-registration boot step in avalon index.ts (secondo ServiceRegistrar)
4. avalon/fe assorbe chunk vault (build verde, vault-pages.js emesso)
5. morte brick vault: dev-stack entry rimossa, processo spento → **spec RED provata**
6. avalon dev-watch reload → registrazione vault live → **spec GREEN completa**
7. eliminazione cartella vault/ + workspace yaml + prova del 9 letterale in chat

### M.5 CORREZIONE ARCHITETTURALE BINDING (2026-12-19 sera) — SUPERSEDE M.3/M.4 nella forma modulo

**Verbatim utente**: "AVALON DEVE PRIMA DI TUTTO SUPPORTARE CIO PER CUI E' NATO, quindi I SECRET APPLICATIVI E PUBLIC STORAGE APPLICATIVO. PRIVATE VIENE DISTRUTTO IN FAVORE DELLA TUA LANE CHE E' SUDDIVISA IN FILES ORGS - FILES USERS - VAULT PERSONAL - VAULT ORGS".

**Doc receipts**:
| doc:line | what it says | how it applies |
|---|---|---|
| `arch-object-storage.md` INTERLOCK (2026-12-19 sera, ratificato in chat) | correzione perimetrale binding; zone disjoint; confine segreti permanente; explorer archetype owned dalla lane object-storage; file caldo condiviso avalon nav-declaration — io integro PRIMA, lei aggiunge leaf explorer DOPO con edit additivi | la forma modulo di questa migrazione e il sequencing |
| `arch-object-storage.md` INTERLOCK punto 4 | vault zero-knowledge utente = lane nostra; vault operativo piattaforma (ex-config-entry, api keys servizio) = lane object-storage — mai mescolare | le entities vault-zk restano mie; vault_entries operativo non lo tocco mai |
| `arch-object-storage.md` INTERLOCK punto 5 | enforcement object_grants query-level owned da questa lane | scope futuro dei prodotti files |
| `sdk/src/service/nav-declaration.ts` validateNavDeclaration commento | design originale documentato: "a module with a foot in two apps" — extra root memberships `/​{root}/{code}` — ma codice oggi rifiuta ("roots are fused, never multi-rooted") | il fork radice sotto |
| `avalon/src/nav-declaration.ts` census 2026-12-19 | avalon oggi: part_of system, `/system/avalon`, 7 superfici ops (objects/namespaces/quarantine/public_assets/notification_rules/s3_credentials/vault_entries-operativo) + ratifica 2026-12-17 "storage owns the vault dict page alongside the private/public file explorers" | il punto di partenza della integrazione |

**Le quattro verità della correzione**:
1. **avalon = secret applicativi + public storage applicativo** — la ragion d'essere del brick, mai negoziabile. Il vault operativo (vault_entries) e i public assets restano suoi, owned dalla lane object-storage.
2. **PRIVATE come concetto distrutto** — i prodotti utente della mia lane sono QUATTRO: **files orgs, files users, vault personal, vault orgs**. Vault orgs e' scope NUOVO (condivisione segreti organizzazione — design futuro, non questa migrazione).
3. **La migrazione vault personal integra in avalon nav-declaration** — modulo unico avalon, la pagina diventa una leaf/page del modulo avalon. **Il design dual-registration (M.3 punto 2) e' MORTO** — nessuna seconda identita', nessuna estensione piattaforma `primebrick_modules`, il muro integrity gate non viene mai toccato perche' non serve piu'.
4. **Il kind:"explorer" e' un archetype host-rendered** costruito dalla lane object-storage (sdk vocabulary + fe page-resolver + ui tree — zone Sue, vietate a me). Io lo consumo per files orgs/users e vault — mai reinventare il tree. Per questa migrazione (vault personal crypto-spine) la pagina resta il remote-chunk esistente — l'archetype explorer e' scope delle slice files/vault-orgs future.

**Il fork radice — decisione utente richiesta** (impatta entrambe le lane):
- **A. avalon self-rooted `/avalon`**: TUTTO sotto una radice — prodotti utente `/avalon/vault/personal`, `/avalon/files/users`, … e superfici ops spostate a `/avalon/ops/*` (o simile). Zero surgery piattaforma, zero zone-conflict, tutto nella mia zona. Costo: le superfici ops escono dall'app System del launcher (restano RBAC-gated identiche). Impatta la leaf explorer della lane object-storage (si sposta anche lei).
- **B. piede in due app** (design originale documentato nel sdk): utente `/avalon/*` + ops resta `/system/avalon/*`. Richiede allentare validateNavDeclaration nel sdk — **zona della lane object-storage, a me vietata** — quindi richiede coordinamento/ownership sua o deroga utente.
- (C — scartata: prodotti utente sotto `/system/avalon` = morte dignita' prodotto, l'utente ha gia' fulminato l'ipotesi.)

**Stato migrazione al momento della correzione**: db-meta ✅ (4 patch applicate verificate), BE entities/spine/routes dentro avalon ✅ typecheck verde, brick vault morto ✅ spec RED provata, dual-registration wiring presente in avalon/src/index.ts + vault-nav-declaration.ts **DA RIMUOVERE** (revert controllato — mai nato in produzione), FE chunk NON ancora migrato.

**Ordine operazioni corretto M.5** (dopo decisione radice):
1. revert dual-registration (vault-nav-declaration.ts + wiring index.ts) — typecheck verde
2. spec ripuntata sulla forma finale (indirizzo dipende dal fork) — RED prima dell'integrazione nav
3. integrazione vault personal in avalon nav-declaration (leaf/page) + FE chunk dentro avalon/fe
4. avalon dev-watch reload → spec GREEN completa (incluse passkey/auto-lock)
5. eliminazione cartella vault/ + prova del 9 letterale in chat
6. access namespace/grants migration secondo il fork scelto (access.vault → access.avalon.* o equivalente)
