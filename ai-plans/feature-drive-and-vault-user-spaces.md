# FEATURE — Spazi riservati utente/org: Drive file + Vault segreti (prodotto end-user)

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

## RESTART BRIEF — leggere per primo in sessione vergine

> Lane seedata 2026-12-18 per direttiva utente verbatim: "Voglio valutare,
> considerando INFRA e ARCH molto bene, cosa ci mettiamo a fare in modo che
> l'utente e la ORGS abbiano il loro spazio riservato e dedicato dove mettere
> FILE e SECRETS? L'intento è di fare un onedrive/gdrive/dropbox integrato ed
> estendibile per connettersi a loro in enterprise, e dargli anche accesso a
> una feature di prodotto come LastPass, KeepPass, 1Password, NordPass, e
> amici. Con gestione quote per i drives e accessi di lettura/scrittura/hidden
> per le vault ben studiati."
>
> **Fase corrente: PROGRAMMA RADICE — fork DECISI dall'utente 2026-12-18
> (sezione F aggiornata con verbatim). Questo piano è la radice di
> coordinamento; il lavoro esecutivo vive nei piani figli:**
> - `feature-drive-file-explorer.md` — il drive prodotto (UX explorer
>   kind:"page" UI-component-based, quote, cartelle simulate, share-by-link)
> - `feature-user-vault-zeroknowledge.md` — il vault prodotto
>   (zero-knowledge F1-B, ACL hidden, UX)
>
> **Nessuna implementazione è autorizzata: i figli partono con la loro
> TIC quando l'utente li attiva.**
>
> Relazione con le lane sorelle (read-coordination, MAI editarle da qui):
> - `arch-object-storage.md` — il byte-plane esiste ed è quasi completo;
>   questa lane ne è il CONSUMATORE prodotto, non il proprietario
> - `arch-vault-kms.md` — la custody operativa esiste (M10/V1/V2 chiusi);
>   il vault prodotto riusa o diverge dal suo macchinario a seconda del fork F1
> - `arch-object-lifecycle.md` — il cestino/purge è lane seeded separata:
>   il drive utente la RICHIEDE, dipendenza da dichiarare
> - `feature-field-security-fle.md` — la crittografia envelope/FLE è il
>   macchinario candidato per il fork F1-a (platform-custody)

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| `arch-object-storage.md:53-59` (ratifica 2026-12-15) | S3 internet-facing privato = ILLEGALE by design; perimetro = rete VNET/VPN; SigV4 = defense-in-depth dentro perimetro | il drive utente NON è la superficie S3: è superficie prodotto via sessione piattaforma, distinzione binding |
| `arch-object-storage.md:23-30` (stato 2026-12-16) | superficie S3 v1 COMPLETA incluso multipart; prossimo lavoro = scan L3 ClamAV async, TTL reaper multipart stalled, docs | le dipendenze infrastrutturali aperte del drive sono già schedulate nella lane owner — qui si dichiara la dipendenza, mai si duplica |
| `scripts/object-storage-contract/storage-contract.json` physical_layout | bucket fissi ingest/private/quarantine/assets; dynamic bucket creation FORBIDDEN; key formula `ns/{uuid}/obj/{uuid}/v/{seq}/{sha256}` | le quote SeaweedFS native (per-bucket) sono strutturalmente inutilizzabili — il motore quote DEVE essere applicativo sul metadata layer |
| `scripts/object-storage-contract/storage-contract.json` acl_model | tenant = org_uuid; visibility private/organization/shared; grantee user/org/role/module; rights read/write/delete/share; no implicit admin bypass, break-glass audited | il modello ACL del vault prodotto nasce da questo precedente ratificato + la semantica hidden che manca |
| `scripts/object-storage-contract/storage-contract.json` scan_pipeline | L1 hash-reputation sync pre-commit, L2 structural sync, L3 ClamAV async post-commit via avscan+waker; serving fail-closed anche per admin | il drive utente accetta upload da browser → scan L3 è dipendenza BLOCCANTE per il prodotto, non opzionale |
| `storage/src/domain/entities/namespace_entity.ts:2` | namespace = "the logical disk — governance boundary (tenant/retention/visibility)" | il contenitore drive per user/org ESISTE già come concetto fisico |
| `storage/src/domain/entities/object_entity.ts` | object versioned: owner_user_uuid, org_uuid, visibility, retention_until/mode, legal_hold, entity_table/entity_uuid binding | il binding file↔record business (allegati CRM) è già nel modello |
| `storage/src/domain/entities/object_version_entity.ts` | version immutable row: size_bytes, sha256, scan_state, mime | l'accounting quote è una SUM sul metadata che già possediamo — zero nuova telemetria necessaria |
| `storage/src/domain/entities/vault_entry_entity.ts` | envelope `enc:v1:<subject>` inline, writeMode:"only" (mai in projection, mai in audit), rotation = nuova revision row, DEK wrapped in crypto_keys | il macchinario platform-custody per segreti esiste e gira — ma è flat/operativo, non multi-utente prodotto |
| `arch-vault-kms.md:62` | catena custody ratificata: root KMS → ciphertext in PG VaultStorage (MAI byte-path SeaweedFS), root in mesh volatile, anchor in PG, shares Shamir 2-of-3 umane | vincolo binding: qualunque vault prodotto server-custodied eredita questa catena, mai la riprogetta |
| `arch-object-lifecycle.md:18-47` | cestino/purge-after-delete: lane seeded, TIC all'apertura, domande su undelete/orfani/quarantena/versioning | il drive utente richiede trash semantics — dipendenza cross-lane dichiarata |
| `feature-privacy-retention-matrix.md` Q4 ratificata | due classi: privacy-class → disposal, evidence-class → preserve; keepTable detach esiste; partition-at-birth convenzione | i file utente sono privacy-class: retention/erasure GDPR del drive segue questo modello ratificato |
| `primebrick-be-v3/docs/dev-guide/rbac.mdx:100-115` + storage-rbac.json | RBAC wildcard closed grammar `{scope}.{action}.{qualifier}`; capability axis RBAC + row axis ACL: "RBAC never grants bytes by itself" | le permission drive/vault nascono dentro la grammar chiusa; la doppia asse RBAC+ACL è già dottrina |
| `arch-service-tiering.md` restart brief | SeaweedFS escluso dallo scale-to-zero "è il disco, sempre acceso"; servizi on-demand per costi bassi; waker infra-transversale | i connettori esterni (OneDrive/Google) sono il consumatore ideale del tier on-demand — sync schedulata, mai always-on |
| Bitwarden security whitepaper + contributing docs (web research 2026-12-18) | zero-knowledge: master key da password+KDF, user symmetric key, org sharing via RSA-OAEP per-member key wrapping, ML-DSA signatures, server mai in grado di decifrare | il reference architecture per il fork F1-b — evidenza che zero-knowledge enterprise-grade esiste ed è documentato |
| Microsoft Learn Graph permissions (web research 2026-12-18) | delegated (user-signed, refresh token ~90gg idle) vs app-only (daemon, admin consent, Sites.Selected narrow) | i connettori enterprise hanno DUE modelli di autorizzazione con conseguenze operative diverse — input al fork F2 |
| SeaweedFS wiki S3-Bucket-Quota + PR #9774/#9923 (web research 2026-12-18) | quota nativa per-bucket via collection accounting, enforcement read-only flip; ma: una collection per bucket | conferma strutturale: inutilizzabile nella nostra shape a bucket fissi multi-tenant |
| SeaweedFS WebDAV wiki + deepwiki (web research 2026-12-18) | `weed webdav` esiste MA "does not enforce authentication"; file scritti bypassano filer ACL; access control delegato al deployment | WebDAV diretto viola la dottrina byte-path (bytes solo attraverso il servizio, scan-gated) — network-drive è futuro governed-gateway, mai v1 |
| `primebrick-us-v3/storage/src/nav-declaration.ts:1-100` | nav storage esistente = superfici ADMIN sistema (objects/namespaces/quarantine/credentials/vault_entries), host-rendered | zero UX end-user drive esiste oggi — il prodotto è da costruire come superficie separata |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-18 | lettura piani lane sorelle (object-storage, vault-kms, object-lifecycle, retention-matrix, tiering, notification-system) | ✅ completato | receipts sopra con righe | inventario gap |
| 2026-12-18 | census entità storage live nel codice | ✅ completato | 14 entità in `storage/src/domain/entities/`: namespace/object/object_version/object_grant/access_ticket/quarantine_case/scan_event/public_asset/notification_rule/s3_credential/multipart_upload/threat_intel_hash/vault_entry/config_entry | gap analysis |
| 2026-12-18 | grep quota in storage service | ✅ zero hit | nessun motore quote esiste in piattaforma | design quote in sezione B |
| 2026-12-18 | grep folder/directory in storage entities + contract | ✅ zero hit | key flat, nessuna semantica cartelle — decisione aperta F5 | — |
| 2026-12-18 | grep upload UX in fe-v3 | ✅ solo stub | `system/settings/templates/+page.svelte` TODO non implementato — zero widget upload reali nel FE | il drive UX è greenfield FE |
| 2026-12-18 | census org/user model | ✅ completato | `organization_entity.ts`/`user_profile_entity.ts`: mirror Casdoor, uuid interni, idp_org correlation; objects portano già org_uuid+owner_user_uuid | tenant boundary primitives esistono |
| 2026-12-18 | web research SeaweedFS quota/WebDAV, Bitwarden crypto, MS Graph authz | ✅ completato | fonti in receipts | fork architetturali sezione F |
| 2026-12-18 | gitflow audit workspace | ✅ clean | un solo work branch, dirty foreign non toccati | commit path-scoped questo file |
| 2026-12-18 | **CORREZIONI + DECISIONI UTENTE verbatim — binding, mai riaprire senza contro-decisione** | ✅ ratificato | tutte le risposte in sezione F; correzioni factual: (1) "Antivirus L3 ClamAV — integrata che vuoi di più, possiamo estendere certo, ma ce molto se non tutto!" — VERIFICATO: aveva ragione, `avscan` servizio completo committato (us-v3 `b518d0d` "pipeline live-verified"), effimero via waker, bytepath pubblica `avscan.scan.requested`+wake (`bytepath.ts:416-432`), MAX_ATTEMPTS 2 ratificato — il mio "dipendenza aperta" era stale-reading del piano object-storage; (2) "Le cartelle — sono però simulate !!! attenzione !!!" + F5: la decisione cartelle simulate/key-prefix era GIÀ presa nella lane object-storage e ha guidato persino il persist degli asset email — il mio F5 che riapriva la scelta era errore di framing, non una vera opzione; (3) "NOI NON OFFRIAMO TUTTE LE SOLUZIONI, DOVE MONTANO I DISCHI E COME FANNO I BACKUP NON E AFFARE NOSTRO" — backup/DR fuori scope prodotto, cancellato da Parte D; (4) F4: "domanda stupida fuori arch pericolosa la tua" — le quote le imposta CHI HA IL PERMESSO RBAC + accesso nav impostazioni, mai un meccanismo fuori dal sistema permessi | piani figli seedati |
| 2026-12-18 | verifica explorer file esistente/pianificato (richiesta utente) | ✅ zero ovunque | grep ui-repo/fe-v3/piani: nessun file explorer esiste né pianificato; la machinery che lo ospita esiste: nav `PAGE_ROUTE_KINDS = list/detail/create/page/dict` (`sdk/src/service/nav-declaration.ts`), kind `page` + `component_url` remote-chunk verificato in browser dal 2026-10-19 (metadata-driven-page-system) | seed piano figlio explorer |
| 2026-12-18 | verifica passkey/WebAuthn per riuso F1-B | ✅ censito | `webauthn.service.ts` + `user_passkey_entity` + PasskeyEnrollment UX esistono; PRF extension MAI usata (grep vuoto) — la derivazione chiavi vault da passkey è machinery browser nuova ma la cerimonia WebAuthn esiste già | seed piano figlio vault |

## Status: 🟠 WIP — PROGRAMMA RADICE attivo, fork DECISI, piani figli seedati in attesa di attivazione utente — Plan date: 2026-12-18 UTC

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | Seed piano + inventario evidenze + fork architetturali | ✅ done | 2026-12-18 | questo documento |
| 2 | Decisioni utente sui 7 fork (F1-F7) | ✅ done | 2026-12-18 | sezione F — verbatim binding |
| 3 | Seed piano figlio `feature-drive-file-explorer.md` | ✅ done | 2026-12-18 | kind:"page" UI-component, quote, cartelle simulate, share-by-link |
| 4 | Seed piano figlio `feature-user-vault-zeroknowledge.md` | ✅ done | 2026-12-18 | F1-B zero-knowledge, ACL hidden |
| 5 | Attivazione figli + TIC implementation-grade (una lane alla volta, utente attiva) | ⏳ not done | — | in attesa di direttiva utente su quale figlio parte |
| 6 | Coordinamento dipendenze cross-lane (object-lifecycle cestino — spiegata in chat 2026-12-18, mai avviata senza attivazione) | ⏳ not done | — | il cestino resta lane propria seeded, il drive la consuma |

---

## Parte A — L'inventario onesto: cosa ESISTE già (con evidenza)

### A.1 Il byte-plane file (lane arch-object-storage — quasi completo)
- **Byte-store**: SeaweedFS shape-A 1 container 74 MiB (dev/SME) o shape-B HA; sempre acceso per dottrina ("è il disco"), mai blob in PG
- **Metadata layer completo** in `storage` schema PG: namespace (disco logico, tenant boundary org_uuid), object (versioned, owner_user_uuid, org_uuid, visibility private/organization/shared, retention_until/mode, legal_hold, binding entity_table/entity_uuid), object_version (immutabile, size_bytes, sha256, scan_state), object_grant (ACL row-level), access_ticket, quarantine_case, multipart_upload, notification_rule
- **Byte-path chiuso e provato**: upload/download solo via ticket corti attraverso BE `/svc/storage` → servizio → SeaweedFS; mai presigned diretti; PNG byte-exact provato live (S4.3)
- **Scan pipeline**: L1 hash-reputation + L2 structural sync pre-commit già nel design e nel gate di serving fail-closed (solo `clean` servibile, anche admin); L3 ClamAV async = prossimo task lane owner
- **ACL model ratificato**: doppia asse RBAC (capability) + object grants (row), no admin content bypass implicito, break-glass auditato
- **Audit completo**: ogni entità @AuditTrail partizionato 12 mesi
- **Notifiche**: notification_rules + Herald (lane notification-system S1-S3 GREEN) per alert quarantena/eventi

### A.2 La custody segreti (lane arch-vault-kms — operativa, GREEN)
- vault_entries con envelope `enc:v1:<subject>` autodescrittivo, ciphertext write-only (mai in projection SQL, mai in audit), rotazione = nuova revision, DEK per-segreto wrapped in crypto_keys
- root key in mesh volatile (RAM+Redis), anchor wrapped in PG, shares Shamir 2-of-3 in mani umane — recovery ceremony esiste
- Migrazione config-secret operativi V1/V2 completata e auto-eseguita live; sweep plaintext con scrub audit
- Superficie admin nav esistente (write form = rotation, detail read-only metadati)

### A.3 Identità e tenant
- organizations/user_profiles mirror Casdoor con uuid interni; org = tenant boundary dichiarato ("org_is_tenant: true" nel contratto storage)
- RBAC wildcard closed grammar, doppia asse capability+row già dottrina

### A.4 Notifiche e job
- Herald vivo (email template, rules engine, sender_log); job-handler/chancellor per job schedulati; waker per tier on-demand (avscan precedente)

## Parte B — Il DRIVE prodotto: cosa manca (gap analysis)

| gap | dimensione | dipendenze | note |
|---|---|---|---|
| **B1 Drive UX end-user** (explorer file: albero, upload drag-drop, preview, download, rename/move, trash UI, share dialog) | GRANDE — greenfield FE | byte-path esistente | oggi zero widget upload nel FE (solo stub); archetype host-rendered copre CRUD admin, il drive vuole una superficie custom dichiarata via nav (component_url remote sheet precedente esiste) |
| **B2 Motore quote** | MEDIA — servizio storage | nessuna | accounting = SUM(size_bytes) su object_versions per namespace/owner/org; enforcement al mint del ticket upload (chokepoint per costruzione — nessun byte entra senza ticket); staged-but-uncommitted bytes contano fino a expiry (TTL reaper dipendenza); SeaweedFS native quota INUTILIZZABILE (bucket fissi multi-tenant, accounting per-collection) |
| **B3 Scan L3 ClamAV** | ✅ INTEGRATA (correzione utente verificata) | — | avscan servizio effimero completo, pipeline live-verified (`us-v3 b518d0d`): waker lo avvia quando c'è lavoro, drena AVSCAN stream durable, scrive verdicti in storage schema, esce da solo dopo idle timeout — costo a riposo zero. Estendibile, ma la machinery c'è "molto se non tutto" (verbatim utente) |
| **B4 Trash/undelete** | lane arch-object-lifecycle (seeded) | — | gli utenti si aspettano il cestino; il lifecycle purge-after-delete è già progetto separato avviato — spiegazione meccanica consegnata in chat 2026-12-18 |
| **B5 Semantica cartelle** | DECISA — simulate (F5 ratificato) | — | cartelle SIMULATE = prefissi nella key, nessuna entità folder: la decisione era già presa nella lane object-storage (key flat, bucket fissi — la stessa che guidò il persist degli asset email in public). Il drive UX renderizza l'albero cartelle come VISTA sui prefissi — la UX vede cartelle, il catalogo vede key |
| **B6 Sharing UX** | MEDIA | object_grants esistono server-side | grant a utenti/ruoli/org interni = superficie su object_grant esistente; share-by-link anonimo = fork F4 |
| **B7 Connettori esterni enterprise** | GRANDE — nuovo sottosistema | fork F2, vault per token custody | vedi Parte E |
| **B8 Network drive (WebDAV/mount)** | FUTURO — esplicitamente NON v1 | gateway proprio da costruire | `weed webdav` nativo senza auth e bypass scan = illegale per dottrina byte-path |

## Parte C — Il VAULT prodotto: cosa manca (gap analysis)

Il macchinario custody esiste MA è shaped per segreti operativi piattaforma (scope/key flat, singleton per chiave, zero concetto di utente/org/grant). Il prodotto 1Password-style richiede:

| gap | dimensione | note |
|---|---|---|
| **C1 Decisione trust model** | FONDAMENTALE — fork F1 | platform-custody (riuso macchinario esistente) vs zero-knowledge E2E browser (Bitwarden-model) vs ibrido — vedi Parte F |
| **C2 Data model prodotto** | MEDIA | vaults (contenitori owner user/org), entries (login/card/note/TOTP/allegato, campi custom), grants per-vault o per-entry con semantica hidden |
| **C3 ACL hidden semantics** | PICCOLA-MEDIA | il vocabolario rights esistente (read/write/delete/share) NON ha hidden: hidden = default-deny invisibile (non vedi nemmeno che esiste) — enforcement a query-layer, mai solo FE |
| **C4 Vault UX** | GRANDE — greenfield FE | explorer vault, entry detail reveal-copy, password generator, TOTP display, import CSV/Bitwarden/1Password/KeePass, ricerca |
| **C5 Sharing + inviti** | MEDIA | invito email via Herald esiste; meccanica crypto dipende da F1 |
| **C6 Browser extension autofill** | MOLTO GRANDE — fork F6 | senza estensione il vault è copy-paste manuale; con estensione è il prodotto completo ma è un artefatto software intero in più |
| **C7 Audit accessi** | PICCOLA | chi ha rivelato/copiato cosa quando — il macchinario @AuditTrail c'è, serve la superficie lettura |

## Parte D — Analisi costo INFRA

1. **Zero nuovi servizi always-on necessari**: la logica drive/vault può vivere nel servizio storage esistente (già sempre-on come tier del byte-plane) o in brick nuovi on-demand. SeaweedFS è già acceso per dottrina.
2. **Il costo reale è il DISCO**: file utente = capacità volumi SeaweedFS. Le quote applicative sono anche lo strumento di capacity planning per-org (il deployer vende/assegna GB). Nessun costo RAM/CPU nuovo strutturale.
3. **avscan**: già progettato on-demand/ephemeral (ClamAV 3-4 GiB RAM quando attivo) — il costo antivirus è già contabilizzato nella lane object-storage, non si duplica.
4. **Connettori esterni**: sync schedulata = job + servizio on-demand tier-2 (waker pattern ratificato) — costo quasi zero a riposo; token custody nel vault esistente. Rate-limit API provider è il vincolo reale, non il costo macchina.
5. ~~Backup/DR~~ — **FUORI SCOPE per decisione utente 2026-12-18 (verbatim: "NOI NON OFFRIAMO TUTTE LE SOLUZIONI, DOVE MONTANO I DISCHI E COME FANNO I BACKUP NON E AFFARE NOSTRO CREDO !!")**: dove il deployer monta i dischi e come fa backup è affare del deployer, mai requisito prodotto. Coerente con F2: se lo storage non siamo noi, ancora meno.
6. **Zero-knowledge (F1-b ratificato)**: costo infra IDENTICO — la crittografia si sposta tutta nel browser dell'utente (CPU del client, non nostra).

## Parte E — Integrazione enterprise: SOSTITUZIONE S3, non connettori (F2 ratificato 2026-12-18)

> **DECISIONE UTENTE verbatim: "nessuna delle 2, integrazione è a livello S3,
> non a livello feature, se non siamo noi lo storage sono cazzi loro,
> l'integrazione è capire in che modo rientra come sostituto di S3, ma è da
> capire!"**

Il modello connettori sync-copy/federated-browse è MORTO, mai costruirlo.
L'estendibilità enterprise vive a livello del byte-plane: il cliente enterprise
può sostituire il backend S3 con il proprio storage S3-compatible. Evidenza
chiave: il byte-path storage già legge endpoint+credenziali SeaweedFS da
config/vault a runtime (`bytepath.ts` vault-first post-M10) — la seam di
sostituzione esiste già come punto configurabile, il resto è DA CAPIRE (TIC
dedicata nel piano figlio drive quando attivato): cosa si rompe se il backend
non è SeaweedFS (object lock? versioning semantics? quota accounting? scan
pipeline byte access?), e cosa significa operativamente per il deployer.

## Parte F — I 7 fork: DECISI dall'utente 2026-12-18 (verbatim binding, mai riaprire senza contro-decisione)

- **F1 — trust model vault → (B) ZERO-KNOWLEDGE E2E** — verbatim: "F1 - B, ma guarda attentamente quello che già facciamo e non inventiamo machinery nuove dove non serve!" — il riuso censito vive nel piano figlio vault (passkey/WebAuthn ceremonies esistenti, step-up MFA, audit machinery, revision machinery, Herald)
- **F2 — integrazione enterprise → a livello S3, mai feature-level** — verbatim: "nessuna delle 2, integrazione è a livello S3, non a livello feature, se non siamo noi lo storage sono cazzi loro, l'integrazione è capire in che modo rientra come sostituto di S3, ma è da capire!" — connettori OneDrive/Google/Dropbox MORTI come concetto; vedi Parte E
- **F3 — share-by-link → SÌ ma fatto bene** — verbatim: "si ma fatta bene! tramite email nostro engine, burn-at-first, expire at, etc." — link condivisone via Herald email engine, burn-after-first-read opzionale, expires_at, semantica forte
- **F4 — quote → HARD con avvisi graduali, gestione via RBAC** — verbatim: "Le imposta che ha il permesso di farlo! e ha accesso.* alla nav di impostazione, domanda stupida fuori arch pericolosa la tua! sono dure ma l'avviso arriva a 10% 5% 1% -> BLOCCO IMMINENTE, e tranne l'ultima le altre possono essere impostate!" — chi le imposta: chi ha il permesso RBAC e accesso alla nav impostazioni, mai meccanismo extra-permission (la mia domanda era fuori architettura, corretta); enforcement HARD; soglie avviso 10%/5%/1% spazio residuo → poi BLOCCO; le soglie di avviso sono configurabili, il blocco finale no
- **F5 — cartelle → SIMULATE** — verbatim: "sono però simulate !!! attenzione !!!" + "mi hai detto tu che seaweed non fa' cartelle, è la decisione che hai preso tu e che ha guidato il persist dei asset per le mail in public !!?!?" — la decisione era già nella dottrina object-storage: key flat, nessuna entità folder; il mio fork era mal posto (riapriva un ratificato); l'albero cartelle è una VISTA sui prefissi delle key
- **F6 — browser extension → NO** — verbatim: "no"
- **F7 — topologia → brick separati** — verbatim: "si, è sua dignità e dominio!" — drive e vault sono brick propri con schema proprio, non dentro il servizio storage: il byte-plane resta infrastruttura, i prodotti sono domini con dignità propria

## Parte G — Coordinamento programma (il dettaglio vive nei piani figli)

1. Il drive prodotto vive in `feature-drive-file-explorer.md` — data model quote+cartelle simulate+share-by-link dentro il brick drive proprio (F7)
2. Il vault prodotto vive in `feature-user-vault-zeroknowledge.md` — zero-knowledge browser crypto, ACL hidden, brick proprio (F7)
3. Dipendenze lane sorelle dichiarate (mai duplicate qui): cestino/lifecycle = `arch-object-lifecycle.md` (seeded); byte-plane = `arch-object-storage.md` (quasi completo); custody operativa = `arch-vault-kms.md` (GREEN)
4. La TIC sulla sostituzione S3 esterna (F2 "da capire") vive nel piano figlio drive come task dedicato

> **Lifecycle rules**: plans live here; only fully-done plans move to
> `COMPLETED/` (one-way archive — nothing inside is ever revisited).
> Drift (unresolved tasks/notes) MUST be re-homed to an open plan before
> archiving. See `PLAN-CONVENTIONS.md` — it is the normative doc.
