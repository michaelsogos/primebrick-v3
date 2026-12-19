# Analysis — HIPAA readiness: brick-enablement per future Brick contenenti ePHI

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
2. **Ogni turno governed — TIC o TOC — termina con commit + push** dei file prodotti, piano incluso, SEMPRE. Il commit del piano in TIC non è "execution": è la persistenza del ledger of record. Lo halt TIC vieta SOLO modifiche implementative ai repo di prodotto, mai il commit del piano.
3. Stop-gate meccanico alla chiusura: spec RED mancante → stop; spec non eseguita GREEN → stop; prova end-user mancante → stop; ledger non aggiornato → stop; commit mancante → stop.
4. Domande aperte → l'utente decide, mai indovinare. Anomalia → STOP → report (max 2 retry).

## PIANO PADRE E CORRELAZIONI

- **PADRE**: `analysis-privacy-compliance-us-regulations.md` — evidence census condiviso (data inventory, controlli verificati, gap trasversali), live DB ledger, scanner/marketing analysis. Questo piano NON ripete quei censimenti: li cita come `PADRE §B1/B2/B3`.
- **SIBLING**: `analysis-glba-readiness.md`, `analysis-ferpa-readiness.md`, `analysis-ccpa-readiness.md`, `analysis-cpra-readiness.md`, `analysis-gdpr-readiness.md`.
- **Dipendenza trasversale**: la remediation privacy-core (DSR/erasure/retention/tenant isolation/audit integrity/backup) è condivisa — questo piano la consuma come prerequisito, non la duplica.


## 📌 STATO DI QUESTO FILE: REFERENCE CONGELATO — non un execution ledger

Questo piano è la **gap analysis di riferimento** del framework: baseline normativo, gap matrix, roadmap primitive, RED spec target. **Non si legge linearmente e non cresce più turno per turno** — il lavoro esecutivo vive nei piani-per-blocco (`feature-privacy-*.md`) tracciati nella Parte K del padre. Questo file si aggiorna solo quando un blocco chiuso chiude gap che lo riguardano. Padre/indice: `analysis-privacy-compliance-us-regulations.md` Parte K.

---
## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| `primebrick-v3-fabric-spec/docs/ai/workflow.md:95-125` | TIC empirico, piano in ai-plans, niente implementazione senza PROCEED | questo piano è il deliverable TIC HIPAA; remediation solo dopo PROCEED |
| `analysis-privacy-compliance-us-regulations.md` Parte B | evidence census condiviso | base empirica della gap matrix — citato, non duplicato |
| 45 CFR §§164.302-318 | HIPAA Security Rule | baseline requisiti in Parte 1 — interpretazione engineering, non parere legale |
| 45 CFR §§164.500-534 | HIPAA Privacy Rule | diritti paziente/minimum necessary rilevanti per brick |
| 45 CFR §§164.400-414 | Breach Notification Rule | obbligo BA→CE entro 60 giorni |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-16 01:10 UTC | creazione piano figlio HIPAA | ✅ completata | gap matrix + remediation roadmap + RED spec in questo file; evidence ereditata dal padre (live DB, censimenti) | utente sceglie priorità → PROCEED |

## Status: 🟠 WIP — TIC completata, awaiting prioritization/`PROCEED` — Plan date: 2026-12-16 01:10 UTC

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | Baseline normativo HIPAA (Security/Privacy/Breach Rule) | ✅ done | 2026-12-16 | Parte 1 |
| 2 | Shared responsibility matrix platform/brick/deployment | ✅ done | 2026-12-16 | Parte 2 |
| 3 | Gap matrix requisito-per-requisito con evidenza | ✅ done | 2026-12-16 | Parte 3 |
| 4 | Remediation roadmap in fasi | ✅ done | 2026-12-16 | Parte 4 |
| 5 | RED spec end-state (demo brick ePHI) | ✅ done | 2026-12-16 | Parte 5 |
| 6 | Esecuzione remediation | ⏳ not done | — | richiede PROCEED + priorità rispetto agli altri framework |

---

## Parte 1 — Baseline normativo HIPAA

### 1.1 Security Rule — technical/admin/physical safeguards (45 CFR §§164.308-312)

| Requisito | Fonte | R/A | Cosa chiede in pratica |
|---|---|---|---|
| Risk analysis | §164.308(a)(1)(ii)(A) | **Required** | assessment accurato dei rischi su ePHI — documento vivo |
| Risk management | §164.308(a)(1)(ii)(B) | **Required** | misure che riducono i rischi a livello ragionevole |
| Sanction policy | §164.308(a)(1)(ii)(C) | Required | sanzioni per workforce che viola le policy |
| IS activity review | §164.308(a)(1)(ii)(D) | Required | review periodica di audit log, access report, incident |
| Security official | §164.308(a)(2) | Required | responsabile sicurezza nominato |
| Workforce security / access mgmt | §164.308(a)(3-4) | Required | autorizzazione accessi, termination procedure |
| Security awareness training | §164.308(a)(5) | Required | training periodico |
| Incident procedures | §164.308(a)(6) | Required | identificazione/risposta/mitigazione/documentazione incidenti |
| Contingency plan: backup + DR + emergency mode | §164.308(a)(7) | **Required** (backup/DR), Addressable (emergency mode/test) | backup esatti e recuperabili di ePHI |
| Evaluation | §164.308(a)(8) | Required | valutazione periodica dei safeguards |
| BAA / subcontractor chain | §164.308(b), §164.504(e) | **Required** | contratti con obblighi precisi lungo tutta la catena |
| Facility access / workstation / device-media controls | §164.310 | Required/Addressable | disposal sicuro media, controllo fisico — deployment/cloud |
| Unique user identification | §164.312(a)(2)(i) | **Required** | identità univoca per utente |
| Emergency access procedure | §164.312(a)(2)(ii) | **Required** | accesso a ePHI in emergenza — controllato |
| Automatic logoff | §164.312(a)(2)(iii) | Addressable | terminazione sessione dopo inattività |
| Encryption at rest | §164.312(a)(2)(iv) | Addressable | meccanismo encryption/decryption ePHI |
| Audit controls | §164.312(b) | **Required** | record/esame attività sui sistemi con ePHI |
| Integrity mechanism | §164.312(c) | Addressable | protezione ePHI da alterazione/distruzione impropria |
| Person/entity authentication | §164.312(d) | **Required** | verifica identità di chi accede |
| Transmission security / encryption in transit | §164.312(e) | Addressable | protezione ePHI trasmesso su reti |
| Documentation retention | §164.316 | — | documentazione safeguard conservata **6 anni** |

### 1.2 Privacy Rule — diritti rilevanti per brick ePHI

| Requisito | Fonte | Impatto su brick |
|---|---|---|
| Minimum necessary | §164.502(b) | accesso/use limitato al minimo necessario per lo scopo |
| Right of access (patient copy) | §164.524 | copia del designated record set entro **30 giorni** |
| Right to amend | §164.526 | emendamento record entro 60 giorni + appendimento |
| Accounting of disclosures | §164.528 | registro delle disclosure degli ultimi **6 anni**, risposta entro 60 giorni |
| Breach notification BA→CE | §164.410 | business associate notifica la covered entity entro **60 giorni** |

---

## Parte 2 — Shared responsibility matrix (il cuore del brick-enablement)

Primebrick non nasce con ePHI, ma un futuro brick potrà conservarne. HIPAA compliance di quel brick è impossibile se la piattaforma non fornisce le primitive. Tre layer di responsabilità:

| Layer | Chi è | Responsabilità HIPAA |
|---|---|---|
| **Platform** (Primebrick core) | noi | primitive tecniche: encryption machinery, audit, authN/authZ, tenant isolation, backup/restore, erasure, disclosure logging, session controls. **Senza queste il brick non può essere conforme nemmeno se perfetto.** |
| **Brick** (app verticale, nostra o di terzi) | brick builder | classificazione corretta ePHI (marker su colonne/entities), permission model minimum-necessary, use corretto di FLE/audit, workflow verticali (patient access, amendment, AoD) |
| **Deployment** (cliente covered entity/BA) | customer org | BAA chain, risk analysis della propria organizzazione, TLS termination, physical safeguards, training, contingency operations, policy organizzative |

**Conseguenza chiave**: la remediation HIPAA di Primebrick è per ~80% **platform-layer** — il piano misura la readiness della piattaforma a ospitare brick ePHI, non la conformità di un brick specifico.

---

## Parte 3 — Gap matrix: requisito × stato piattaforma (evidenza dal PADRE)

| Requisito HIPAA | Layer | Stato oggi | Evidenza | Gap |
|---|---|---|---|---|
| Unique user ID | platform | ✅ presente | uuid users, Casdoor/OIDC (PADRE §B2) | nessuno |
| Person/entity authentication | platform | ✅ forte | MFA TOTP AES-GCM, passkeys, step-up single-use (PADRE §B2) | nessuno |
| Encryption at rest ePHI | platform+brick | 🔴 parziale | FLE solo `customers.email/tax_code` verificato live; object bytes **nessuna encryption application-level** (`bytepath.ts:379-386`); identity/contact/AI plaintext (PADRE §B1) | completare FLE adoption + object-body encryption |
| Encryption in transit | deployment | ⚖️ deployment-dependent | server `node:http` puro (`http-server.ts:1,67-87`), TLS al reverse proxy | reference deployment con TLS enforced + verifica |
| Audit controls | platform | 🟠 presente ma debole | retention live 12 mesi ✅ ma writeAudit **fire-and-forget** con `.catch` (`repository.ts:2334-2345`); no tamper-evidence | audit affidabile + integrity mechanism |
| Integrity mechanism ePHI | platform | 🟠 parziale | sha256 su object versions (`object_entity`) ✅; nessun integrity check su record clinici/entity rows | hash/mac su record sensibili opzionale |
| Automatic logoff | platform | ❓ da verificare | session/cookie expiry esiste ma non è emerso idle-timeout configurabile | verificare in TIC esecutiva; implementare idle logout per brick profilo |
| Emergency access | platform | 🔴 assente | nessun break-glass flow censito | break-glass audited + step-up + expiry |
| Minimum necessary | brick | 🔴 nessuna primitive | permission model è per-action, non per-scopo/data-category | purpose-based access hooks o guidance |
| Right of access 30gg | brick+platform | 🔴 assente | zero DSR orchestration (PADRE §B3.1) | dipendenza privacy-core |
| Amendment 60gg | brick | 🔴 assente | update generico esiste ma nessun workflow amendment con appendimento/tracking | brick-level workflow + primitive platform |
| Accounting of disclosures 6 anni | platform+brick | 🔴 assente | audit trail c'è ma non è disclosure-oriented (chi/cosa/perché verso terzi); retention audit 12 mesi ≪ 6 anni richiesti | disclosure log primitive + retention 6 anni configurabile |
| Backup/DR/contingency | platform | 🔴 assente | zero implementazione backup nei repo (PADRE §B3.9) | bloccante — HIPAA lo richiede Required |
| Breach detection/notification 60gg | platform | 🔴 assente | nessun incident/breach workflow | IR machinery + template |
| BAA artifact chain | platform/vendor | 🔴 assente | nessun artifact contrattuale (PADRE §B3.10) | template BAA + subcontractor register |
| Risk analysis documentata | vendor org | 🔴 assente | — | artifact organizzativo, template |
| Tenant isolation (multi-clinic) | platform | 🔴 non implementata | feature futura (`arch-object-storage.md:362`); nessuna invariante cross-org | prerequisito assoluto: una clinica non deve mai leggere l'altra |
| Secure disposal (media/records) | platform | 🟠 parziale | retention partition 12 mesi su audit ✅; crypto-shredding primitive esiste ma mai invocata (0/99 keys destroyed live) | erasure orchestration (privacy-core) |

---

## Parte 4 — Remediation roadmap (fasi — ogni fase sarà slice TOC con PROCEED)

**Fase 0 — Scoping (TIC)**: shared responsibility matrix ratificata dall'utente + decisione mercato (vogliamo davvero dichiarare brick ePHI-ready? costo/beneficio).

**Fase 1 — Privacy-core condiviso** (dipendenza, tracciata nel PADRE): tenant isolation, DSR/erasure orchestration, retention matrix, audit integrity, backup machinery. Nessuna duplicazione qui.

**Fase 2 — Capacità piattaforma HIPAA-specifiche**:
1. Idle-timeout/automatic logoff configurabile per brick profilo (session policy).
2. Break-glass emergency access: step-up + reason obbligatorio + audit event dedicato + auto-expiry.
3. Disclosure log primitive: evento `disclosure` (subject, recipient, purpose, legal basis, data categories) — foundation per AoD 6 anni.
4. Object-body encryption completamento (storage) — ePHI in file non può restare plaintext.
5. Retention configurabile per schema/brick profilo (6 anni dove serve).
6. Audit integrity: tamper-evidence (hash-chain o export WORM) + eliminazione fire-and-forget su path critici.

**Fase 3 — Artifact e contratti**: template BAA (+ subcontractor chain), template risk analysis, security policy pack, HIPAA deployment checklist (TLS enforced, backup drill, IR).

**Fase 4 — Brick toolkit**: guidance/markers per classificazione ePHI sul modello `personal_data` esistente, permission-design pattern minimum-necessary, self-test compliance tooling per brick builder.

**Fase 5 — Verification**: RED spec eseguita GREEN sul demo brick (Parte 5).

---

## Parte 5 — RED spec end-state (definitiva, verificabile end-user)

La readiness è provata quando un **demo brick ePHI sintetico** sullo stack reale dimostra:

| # | Prova end-user | Canale |
|---|---|---|
| 1 | campo clinico dichiarato secured → nel DB live compare solo ciphertext `enc:v1:` | DB query |
| 2 | file caricato nel brick → bytes nel object store non sono il plaintext (encryption at rest verificata) | DB+store |
| 3 | accesso a record paziente → audit queryabile mostra chi/quando/cosa; alterazione manuale dell'audit viene rilevata (tamper-evidence) | HTTP+DB |
| 4 | utente inattivo oltre il timeout configurato → sessione invalidata, redirect login | browser |
| 5 | break-glass emergency access → richiede motivazione, scade, produce audit event dedicato | browser+DB |
| 6 | endpoint disclosure-accounting → ritorna chi/cosa/quando/perché per le disclosure di un record | HTTP |
| 7 | richiesta accesso paziente → export completo machine-readable entro workflow tracciato | HTTP |
| 8 | backup → restore drill eseguito e documentato con esito verificato | script+DB |
| 9 | deployment reference: HTTP plaintext rifiutato/redirected, TLS enforced | HTTP |
| 10 | tenant A non può leggere record tenant B in nessuna rotta entity/storage/AI | HTTP test |

Stato attuale della spec: **RED — nessuna delle 10 prove passa oggi** (la maggior parte delle machinery non esiste).

---

## Parte 6 — Decisioni aperte per l'utente

| # | Domanda |
|---|---|
| 1 | Vogliamo davvero entrare nel mercato ePHI-ready? Costo: alto (Fasi 1-5). Beneficio: brick sanitari possibili. |
| 2 | Brick ePHI saranno costruiti da noi o anche da terzi? (cambia il peso del toolkit Fase 4) |
| 3 | La retention 6-anni per disclosure/AoD è accettabile come default per brick profilo HIPAA? |
| 4 | Chi firma i BAA in uno scenario self-hosted — serve modello contrattuale per entrambi i deployment (cloud nostro / on-premise loro)? |

---


## ⚠️ RESCOPE BINDING 2026-12-16 round 2 (decisioni utente — SOSTITUISCE roadmap/RED originarie dove in conflitto)

1. **MISSIONE — PrimeBrick è piattaforma abilitante.** Il lavoro compliance è costruire **primitive di piattaforma** senza le quali un brick non può essere conforme. Non è "entrare in un mercato": è **non chiuderselo** — se chi riceve il prodotto non riesce a fare conformità perché il prodotto non glielo consente, il prodotto ha fallito. **Fuori scope permanente**: artifact organizzativi/legali (BAA, risk analysis, board report, policy template, DPA, vendor assessment pack) — appartengono a chi opera il deployment, non sono prodotto. Reports e workflow verticali (es. patient access UX, accounting-of-disclosures report) sono **prodotto del brick**, non della piattaforma: la piattaforma fornisce solo la primitiva dati/enforcement che li rende possibili.
2. **NON SIAMO IN PRODUZIONE — zero utenti oggi.** Non esiste rischio enforcement attivo né inganno verso clienti. Le docs sono il **CONTRATTO** che descrive il target behavior; i gap rilevati sono gap code-vs-contract da chiudere prima del lancio, non "false claims". **Non si va in produzione finché non è tutto chiuso** — questa è la deadline vera.
3. **DIVIETO ASSOLUTO: non toccare docs né website** in questo programma. Ogni task originario che li modificava è **VOID**.
4. Fasi/RED-spec originarie che includevano artifact organizzativi o modifiche docs/website: **SUPERSEDED** — vale la roadmap primitives-only qui sotto.

### HIPAA rescope — cos'è davvero la conformità (risposta alla domanda utente)

La conformità HIPAA di un deployment con ePHI si scompone in tre categorie — solo la prima è prodotto piattaforma:

| Categoria | Esempi | Di chi è |
|---|---|---|
| **Technical machinery** (ciò che il software può enforced) | encryption at-rest/in-transit, access control, audit controls, automatic logoff, emergency access, integrity, transmission security | **piattaforma = primitive** + brick che le usa correttamente |
| **Workflow machinery** (diritti paziente) | patient access copy, amendment, accounting-of-disclosures **report** | **prodotto del brick** — la piattaforma fornisce solo la primitiva dati (disclosure/access-purpose log, export, amendment tracking) che li rende possibili |
| **Organizational/legal** | risk analysis, BAA, training, sanction policy, security official, evaluation | **chi opera il deployment** — non è software, nessuno può "implementarlo" in codice. Fuori scope prodotto. |

Quindi sì: **reports e artifacts NON sono piattaforma** — confermata la lettura dell'utente. La piattaforma deve solo rendere possibile costruirli.

### HIPAA — roadmap primitives-only (sostituisce Fasi 0-5 originarie)

| # | Primitiva piattaforma | Perché HIPAA la richiede | Stato/evidenza |
|---|---|---|---|
| H1 | **Idle-timeout automatic logoff** configurabile per brick profilo | §164.312(a)(2)(iii) automatic logoff | verificato assente: access cookie maxAge = `expires_in` token, refresh 24h (`auth-session.service.ts:538-546`), nessun inactivity logout trovato |
| H2 | **Break-glass emergency access** — step-up + reason obbligatorio + audit dedicato + auto-expiry | §164.312(a)(2)(ii) emergency access procedure (**Required**) | assente; step-up primitive esiste (`mfa-step-up.middleware.ts`) come base |
| H3 | **Purpose-tagged access/disclosure log** — evento con chi/cosa/scopo/destinatario | foundation dati per AoD §164.528 — il report è del brick, la primitiva è nostra | audit CRUD esiste ma senza purpose/recipient; retention 12 mesi ≪ 6 anni |
| H4 | Retention configurabile per brick profilo (fino a 6+ anni dove serve) | AoD/documentazione HIPAA | retention audit oggi fissa 12 mesi |
| H5 | Encryption completion — object-body encryption, FLE adoption pattern | §164.312(a)(2)(iv) | condiviso privacy-core |
| H6 | Audit integrity tamper-evident | §164.312(b)/(c) | condiviso privacy-core |
| H7 | Tenant isolation | precondizione multi-clinic | condiviso privacy-core |
| H8 | Backup/restore machinery verificabile | §164.308(a)(7) contingency — **Required** | assente nei repo |

Void: template BAA, risk analysis artifact, security policy pack, HIPAA deployment checklist, vendor assessment pack, demo-brick reporting come deliverable piattaforma.

### HIPAA — RED spec primitives-only (sostituisce le 10 prove originarie)

| # | Prova end-user della primitiva | Canale |
|---|---|---|
| 1 | sessione inattiva oltre il timeout configurato del brick profilo → invalidata | browser |
| 2 | break-glass: accesso emergency richiede motivazione, scade, audit event dedicato | browser+DB |
| 3 | accesso a record classificato → evento con purpose/recipient queryabile | DB |
| 4 | retention configurata 6 anni su schema brick → partizioni non purgate prima | DB |
| 5-8 | encryption/audit-integrity/tenant/backup: prove shared nel privacy-core | vari |

---

---

> **Lifecycle rules**: plans live here; only fully-done plans move to `COMPLETED/`. PADRE: `analysis-privacy-compliance-us-regulations.md`.
