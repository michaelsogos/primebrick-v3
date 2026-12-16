# Analysis — FERPA readiness: brick-enablement per future Brick su education records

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

- **PADRE**: `analysis-privacy-compliance-us-regulations.md` — evidence census condiviso, live DB ledger, gap trasversali. Citato come `PADRE §B1/B2/B3`.
- **SIBLING**: `analysis-hipaa-readiness.md`, `analysis-glba-readiness.md`, `analysis-ccpa-readiness.md`, `analysis-cpra-readiness.md`, `analysis-gdpr-readiness.md`.
- **Dipendenza trasversale**: privacy-core consumata come prerequisito.

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| `primebrick-v3-fabric-spec/docs/ai/workflow.md:95-125` | TIC empirico, piano in ai-plans, niente implementazione senza PROCEED | questo piano è il deliverable TIC FERPA |
| `analysis-privacy-compliance-us-regulations.md` Parte B | evidence census condiviso | base empirica della gap matrix |
| 20 U.S.C. §1232g / 34 CFR Part 99 | FERPA statute + regulations | baseline requisiti — interpretazione engineering, non parere legale |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-16 01:20 UTC | creazione piano figlio FERPA | ✅ completata | gap matrix + remediation roadmap + RED spec in questo file | utente sceglie priorità → PROCEED |

## Status: 🟠 WIP — TIC completata, awaiting prioritization/`PROCEED` — Plan date: 2026-12-16 01:20 UTC

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | Baseline FERPA 34 CFR Part 99 | ✅ done | 2026-12-16 | Parte 1 |
| 2 | Modello applicabilità brick-enablement | ✅ done | 2026-12-16 | Parte 2 |
| 3 | Gap matrix con evidenza | ✅ done | 2026-12-16 | Parte 3 |
| 4 | Remediation roadmap | ✅ done | 2026-12-16 | Parte 4 |
| 5 | RED spec end-state | ✅ done | 2026-12-16 | Parte 5 |
| 6 | Esecuzione remediation | ⏳ not done | — | richiede PROCEED + priorità |

---

## Parte 1 — Baseline normativo FERPA (34 CFR Part 99)

FERPA vincola le **istituzioni educative** che ricevono fondi federali US. I vendor entrano tipicamente come **"school officials" con legitimate educational interest** sotto l'eccezione outsourcing di §99.31(a)(1)(i)(B) — o tramite contratto diretto che rispetta criteri precisi. Enforcement: SPPO (Dept. of Education), sanzione massima = perdita fondi federali per la scuola — per questo le scuole sono **molto** esigenti nei vendor assessment.

| Requisito | Fonte | Cosa chiede in pratica |
|---|---|---|
| Right to inspect/review | §99.10 | genitore/studente eligible accede ai propri education record entro **45 giorni** |
| Right to request amendment | §99.20-22 | richiesta emendamento + hearing se negato |
| Consent for disclosure | §99.30-31 | PII da education records solo con consenso scritto, salvo eccezioni |
| School official exception | §99.31(a)(1)(i)(B) | vendor/contractor possibile SE: servizio altrimenti svolto da dipendenti, **direct control** della scuola su uso/mantenimento, uso solo per lo scopo autorizzato, no redisclosure |
| Recordkeeping of disclosures | §99.32 | registro di **ogni richiesta/disclosure** con parti e interesse legittimo — conservato **finché esiste il record** |
| Redisclosure prohibition | §99.33 | chi riceve non può ri-divulgare senza consenso |
| Annual notification + directory info opt-out | §99.7, §99.37 | la scuola notifica diritti; directory info divulgabile salvo opt-out |
| Direct control / contract criteria | §99.31(a)(1) + guidance | uso/maintain sotto controllo scuola; distruzione o ritorno a fine rapporto (tipicamente contrattuale) |
| State student-privacy laws | SOPIPA e simili | molti stati aggiungono: no ads, no sale, breach notice — da considerare in verticalizzazione reale |

**Education records** = record direttamente collegati a uno studente mantenuti dalla scuola o da un party per suo conto: voti, trascrizioni, discipline, attendance, ma anche comunicazioni e file caricati — un brick ed-tech ne produrrebbe in quantità.

---

## Parte 2 — Modello di applicabilità brick-enablement

| Layer | Chi | Responsabilità FERPA |
|---|---|---|
| **Platform** | noi | primitive: tenant isolation forte (separazione scuole/distretti), audit, disclosure recordkeeping, access/amendment workflow support, encryption, erasure/return certification |
| **Brick** | brick builder | modellazione education records, legitimate-educational-interest permission design, consent workflow per disclosure, directory-info handling |
| **Deployment / scuola** | customer org | annual notification, direct-control contract, designation school officials, policy, opt-out directory info |

**Caratteristica distintiva FERPA**: il **recordkeeping delle disclosure** (§99.32) è il requisito tecnico più impegnativo — ogni accesso esterno/disclosure va registrato con scopo e mantenuto per la vita del record. Inoltre la **tenant isolation** è vitale: aggregare dati tra distretti scolastici diversi sarebbe una violazione grave.

---

## Parte 3 — Gap matrix: requisito × stato piattaforma

| Requisito FERPA | Layer | Stato oggi | Evidenza | Gap |
|---|---|---|---|---|
| Tenant isolation scuola-per-scuola | platform | 🔴 assente | feature futura (`arch-object-storage.md:362`); CRM/AI senza colonne tenant; nessuna invariante cross-org (PADRE §B3.4) | **bloccante #1** |
| Disclosure recordkeeping vita-del-record | platform | 🔴 assente | audit trail esiste ma è CRUD-oriented, retention 12 mesi ≪ vita del record; nessun concetto "purpose/legitimate interest" per accesso | primitive disclosure log con scopo + retention configurabile |
| Access/review 45gg | brick+platform | 🔴 assente | zero DSR workflow (PADRE §B3.1) | privacy-core + workflow verticale |
| Amendment + hearing workflow | brick | 🔴 assente | update generico esiste, nessun workflow emendamento con traccia | workflow brick-level |
| Consent for disclosure | brick+platform | 🟠 seme esistente | `customer_consents` entity con seal sha256 (PADRE §B1) — ma **nessun flow scrivente**, read/audit-only (`entities-route.ts:585-596`) | completare consent machinery è seme prezioso |
| Redisclosure controls | brick | 🔴 assente | nessun metadata/enforcement anti-ridisclosure | flag su export/disclosure |
| Encryption at rest/transit | platform | 🔴 parziale | come PADRE: FLE 2 campi, object bytes plaintext, TLS deployment-dependent | condiviso con HIPAA/GLBA |
| Audit/monitoring accessi | platform | 🟠 parziale | audit fire-and-forget, no tamper-evidence | privacy-core |
| Return/destruction fine rapporto | platform | 🔴 assente | erasure orchestration zero; crypto-shredding mai invocato | privacy-core erasure + certificazione distruzione |
| Direct-control contract artifact | vendor | 🔴 assente | nessun artifact contrattuale | template |
| No-ads/no-sale commitments (state laws) | vendor | 🟠 de facto | piattaforma non vende dati né mostra ads — ma non esiste impegno contrattuale scritto | artifact contrattuale |

**Nota positiva**: il modello consensi CRM (`doc_version`, `granted_at/revoked_at`, `seal` tamper-evidence) è il seme migliore già presente nel codebase per il consent workflow FERPA — completandolo si serve sia FERPA che GDPR/CCPA.

---

## Parte 4 — Remediation roadmap

**Fase 0 — Scoping (TIC)**: decisione mercato ed-tech + ratifica responsibility matrix.

**Fase 1 — Privacy-core condiviso** (PADRE): tenant isolation (qui bloccante al massimo grado), erasure/return certification, retention configurabile, audit integrity.

**Fase 2 — Capacità piattaforma FERPA-specifiche**:
1. **Disclosure recordkeeping primitive**: evento disclosure/accesso-esterno con party + legitimate interest + data categories, retention legata alla vita del record.
2. Consent machinery completata: flow scrivente su `customer_consents` (o entità analoga brick-level), verifica seal, revoca.
3. Export con flag anti-redisclosure (metadata + watermark testuale).
4. Return/destruction certification: report firmato di cosa è stato distrutto a fine rapporto (crypto-shredding finalmente operativo).
5. Tenant isolation test cross-school come invariante CI.

**Fase 3 — Artifact**: template direct-control agreement (§99.31), template annual-notification support, guidance state student-privacy (SOPIPA-like: no ads/no sale/no profiling impegni scritti).

**Fase 4 — Brick toolkit**: guidance education-record classification, legitimate-interest permission patterns, directory-information opt-out pattern.

**Fase 5 — Verification**: RED spec GREEN.

---

## Parte 5 — RED spec end-state (verificabile end-user)

| # | Prova end-user | Canale |
|---|---|---|
| 1 | school-A non accede a record school-B su nessuna rotta entity/storage/AI — invariante testato | HTTP test |
| 2 | ogni disclosure verso terzi registrata con party/scopo/interesse — queryabile per studente | HTTP+DB |
| 3 | genitore/studente richiede accesso → export completo entro workflow tracciato | browser/HTTP |
| 4 | richiesta emendamento → workflow con esito registrato (grant/deny + hearing path) | HTTP |
| 5 | disclosure senza consenso né eccezione → rifiutata dal design del brick (permission pattern) | HTTP test |
| 6 | consenso registrato → riga con seal sha256 verificabile; revoca produce `revoked_at` senza distruggere la storia | DB |
| 7 | export verso terzi porta flag/notice anti-redisclosure | HTTP |
| 8 | fine rapporto → distruzione certificata: crypto-shredding eseguito, chiavi destroyed nel DB, report firmato | DB+artifact |
| 9 | education record fields dichiarati → ciphertext at rest | DB query |
| 10 | audit degli accessi tamper-evident e retention ≥ vita del record configurabile | DB |

Stato attuale: **RED — nessuna prova passa oggi**.

---

## Parte 6 — Decisioni aperte per l'utente

| # | Domanda |
|---|---|
| 1 | Mercato ed-tech: K-12 US (FERPA pieno + state laws pesanti) o higher-ed/corporate-training (più leggero)? |
| 2 | Il recordkeeping vita-del-record è costoso: accettabile come capability opt-in per brick profilo FERPA? |
| 3 | Vogliamo il completamento della consent machinery come slice a sé (serve a FERPA+GDPR+CCPA insieme)? — suggerimento: sì, candidata a privacy-core |

---

> **Lifecycle rules**: plans live here; only fully-done plans move to `COMPLETED/`. PADRE: `analysis-privacy-compliance-us-regulations.md`.
