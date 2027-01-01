# Analysis — privacy/compliance posture HIPAA, GLBA, COPPA, FERPA, FCRA, CCPA, CPRA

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


## 🧭 COME LEGGERE QUESTO FILE (non leggerlo tutto — è un indice, non un report)

Questo file è il **program ledger** del programma compliance. NON si legge linearmente:

| Se vuoi... | Leggi SOLO |
|---|---|
| sapere dove siamo e qual è il prossimo blocco | **Parte K** (tabella blocchi + stato) |
| le decisioni binding dell'utente | **Parte J** |
| la regola padre↔figli e la mappa dei piani | **Parte I** |
| l'evidenza tecnica dettagliata (data inventory, controlli, live DB) | Parti B/D — **appendice di consultazione, si cerca con grep, non si legge** |
| la baseline normativa per framework | i piani figli `analysis-*-readiness.md` — reference congelati |

**Metodo di lavoro ratificato (utente 2026-12-16)**: il programma procede **a blocchi atomici incrementali**. Per OGNI blocco, in sequenza stretta:
1. **TIC-1 approfondimento empirico** — probe, query live, letture codice mirate SOLO sul perimetro del blocco. Niente super-analisi anticipata su blocchi futuri (si perde).
2. **TIC-2 specifiche esaustive dettagliatissime** — la spec RED end-user completa del blocco, scritta fino a esaurimento: TOC deve essere pura trascrizione, zero analisi. Una domanda aperta in TOC = piano difettoso, si torna in TIC.
3. **TOC** — implementazione + spec GREEN + prova del 9 end-user + ledger + commit.
4. **Prossimo blocco** — mai due blocchi in volo contemporaneamente.

Ogni blocco ha il **suo piano dedicato** (`feature-privacy-*.md` o `arch-*.md`) creato all'apertura della sua TIC-1 — i piani restano corti perché vivono una sola slice. I piani framework (`analysis-*-readiness.md`) sono **reference congelati**: si aggiornano solo quando un blocco chiude gap che li riguarda.

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| `primebrick-v3-fabric-spec/docs/ai/workflow.md:35-61` | doc deep-dive obbligatorio prima di TIC/TOC; docs = contract, code = proof | ho letto rules/docs/piani prima del codice e ho registrato divergenze doc-vs-code invece di correggerle |
| `primebrick-v3-fabric-spec/docs/ai/workflow.md:95-100` | in TIC non modificare sorgenti; creare il piano in `ai-plans`; poi HALT fino a `PROCEED` | questa sessione produce solo il presente piano/report; nessuna remediation implementativa |
| `primebrick-v3-fabric-spec/docs/ai/workflow.md:102-125` | TIC empirico: censimenti, query live, gap espliciti; niente discovery in TOC | ho censito entità/controlli, interrogato il DB live e chiuso le domande verificabili ora |
| `primebrick-v3-fabric-spec/docs/ai/workflow.md:142-153` | gitflow audit prima di toccare un repo | `primebrick-workspace` audit risultato clean prima della scrittura del piano |
| `primebrick-v3-fabric-spec/docs/ai/workflow.md:175-185` | empirical or nothing; claim verificabili vanno verificati | le affermazioni principali hanno evidenza `file:line` o esito di query live nel ledger |
| `primebrick-workspace/ai-plans/PLAN-CONVENTIONS.md:1-27` | piani solo in workspace, tabella ledger, status onesti | questo file segue `_template.md` e distingue verificato/parziale/non implementato |
| `primebrick-workspace/ai-plans/_template.md:21-29` | doc receipts + verification ledger obbligatori | sezioni compilate sopra/sotto |
| `primebrick-v3-docs/pages/getting-started/gdpr-data-protection.mdx:15-18,48-53` | la doc pubblica dichiara stripping automatico e isolamento tenant DAL totale | trattate come claim da verificare, non come fatto: il codice mostra stripping FLE parziale e multi-tenancy piattaforma non implementata |
| `primebrick-workspace/ai-plans/arch-object-storage.md:362` | org è il tenant futuro, feature "non ancora esistente né annunciata" | confutazione diretta della claim pubblica di isolamento automatico multi-tenant |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-15 22:05 UTC | `bun ../primebrick-v3-sdk/tools/gitflow.ts audit` in `primebrick-workspace` | ✅ clean | branch corrente `feature/nav-virtual-groups-red-specs`; output `✓ clean — develop + main (+ at most one open work branch)` | nessuno |
| 2026-12-15 22:10 UTC | scansione first-party docs/website per `HIPAA|GLBA|COPPA|FERPA|FCRA|CPRA` | ✅ completata | nessuna copertura framework first-party oltre CCPA nel compliance scanner; HIPAA/DORA erano stati scartati come verticali website (`primebrick-workspace/ai-plans/feature-website-fle-section.md:32`) | non presentare questi framework come coperti |
| 2026-12-15 22:15 UTC | lettura scanner compliance | ✅ verificato | scanner regex-only su 5 repo (`primebrick-v3-docs/scripts/compliance-scan.mjs:28-38`); status `compliant` con sole 3 occorrenze (`:419-425`); framework soli ISO/NIS2/GDPR/CCPA/OWASP (`:597`) | non usare score come prova legale |
| 2026-12-15 22:16 UTC | lettura report generato | ✅ verificato | report datato 2026-10-28, overall 88.2, GDPR 95, CCPA 91.7 (`primebrick-v3-docs/public/compliance/compliance-report.json:1-53`) | claim marketing da correggere |
| 2026-12-15 22:25 UTC | subagent regulatory research `c168e1f2` | ✅ completata | baseline ufficiale eCFR/agenzie in history msg 65; CPRA = emendamento CCPA, non statuto separato | usata come base giuridica, con caveat counsel |
| 2026-12-15 22:45 UTC | subagent piani/implementazione `48b89591` | ✅ completata | FLE parziale, KMS interno esistente, crypto-shredding non orchestrato, object-body encryption non dimostrata | consolidato nel report |
| 2026-12-15 22:50 UTC | subagent security controls `07d23737` | ✅ completata | MFA/step-up/RBAC/secret custody verificati; no TLS in-process; no row-level tenant enforcement generale; admin/system bypass RBAC | consolidato nel report |
| 2026-12-15 22:55 UTC | subagent personal-data lifecycle `07db481e` | ✅ completata | nessun endpoint DSR/export-subject/erasure orchestration; `destroySubjectKey` solo test; `OwnershipEdge` senza consumer | consolidato nel report |
| 2026-12-15 23:05 UTC | query live `partman.part_config` | ✅ verificato empiricamente | `ai.ai_conversations` retention `6 months`; tutti i `*_audit` osservati retention `12 months` (`retention_keep_table=false`) | doc DAL stale sul punto va segnalata, non negata |
| 2026-12-15 23:06 UTC | query live `job.job_schedules` | ✅ verificato empiricamente | trigger armati per `api/ai/crm/job/storage.partition_maintenance`, recurring, prossima esecuzione 2026-12-16 03:00 UTC | retention maintenance esiste ed è schedulata |
| 2026-12-15 23:07 UTC | query live `crm.customers_pii` | ✅ verificato empiricamente | 28 righe; tutti i valori presenti sono `enc:v1:` (25/25 email non-null, 24/24 tax_code non-null) | FLE CRM reale su quei due campi |
| 2026-12-15 23:08 UTC | query live `public.user_profiles` | ✅ verificato empiricamente | 13/13 email utenti live hanno shape plaintext `@`, 0 `enc:v1:` | PII identity non coperta da FLE |
| 2026-12-15 23:09 UTC | query live `ai.config_entries` (solo chiavi non segrete) | ✅ verificato empiricamente | `redact_pii=false`; `embedding_provider=transformers`; `llm_model=Qwen3-4B-Instruct-2507` | redazione PII cloud opzionale e attualmente off |
| 2026-12-15 23:12 UTC | grep rotte privacy/DSR/GPC/do-not-sell | ✅ completata | nessuna rotta `/privacy`, `/dsr`, data-subject export, GPC o opt-out trovata; `customer_consent` è read/audit-only (`primebrick-us-v3/crm/src/controllers/http/entities-route.ts:585-596`) | gap P0/P1 registrato |
| 2026-12-15 23:15 UTC | grep backup/erasure consumer | ✅ completata | nessuna implementazione backup; nessun consumer production di `destroySubjectKey`/`OwnershipEdge`/`anonymized_at` | gap erasure orchestration registrato |
| 2026-12-15 23:18 UTC | lettura export SDK | ✅ verificato | `logger.info('Row data:', ... rowData)` logga righe export potenzialmente PII (`primebrick-v3-sdk/src/export/index.ts:756-790`) | gap logging PII registrato |
| 2026-12-15 23:20 UTC | lettura emailsender | ✅ verificato | provider `api_key` plaintext (`primebrick-us-v3/emailsender/src/domain/entities/provider_entity.ts:23-24`); sender log contiene payload/recipients/message, non auditable né retention (`sender_log_entity.ts:4-38`) | gap secret/log retention registrato |
| 2026-12-16 00:40 UTC | presentazione in chat + chiusura wrapper TIC | ✅ completata | analisi presentata all'utente con tabelle complete; piano commit-tato e pushato; nessuna remediation eseguita (attesa `PROCEED`) | utente decide scope remediation |
| 2026-12-16 01:05 UTC | decisioni utente post-presentazione | ✅ registrate | COPPA fuori scope; FCRA rivalutato (sezione I3); piani figli dedicati per HIPAA/GLBA/FERPA/CCPA/CPRA/GDPR; dottrina commit-ogni-turno binding scritta in tutti i piani | creazione piani figli |
| 2026-12-16 01:05 UTC | analisi scope brick-terze-parti FCRA | ✅ completata | FCRA resta verticale possibile per brick di terze parti ma fuori scope piattaforma: nessun piano dedicato, trigger di rivalutazione documentato in Parte I | nessuno fino a trigger |
| 2026-12-16 10:20 UTC | verifica empirica MFA assurance + session timeout | ✅ completata | step-up MFA esiste ma hand-wired per rotta (`mfa-step-up.middleware.ts` usage docblock); zero claim `amr`/`acr` nel codice auth; access cookie = `expires_in`, refresh 24h, nessun idle-timeout (`auth-session.service.ts:538-546`) | risposte GLBA/HIPAA evidence-based |
| 2026-12-16 10:25 UTC | rescope binding round 2 su tutti i piani | ✅ completata | missione = primitive abilitanti; no-produzione; docs=contratto; divieto docs/website; artifact organizzativi fuori scope — Parte J | piani figli allineati, pronto per priorità slice |
| 2026-12-16 11:00 UTC | riorganizzazione programma a blocchi atomici | ✅ completata | metodo ratificato utente: per blocco TIC-1 empirica → TIC-2 spec esaustive → TOC → prossimo; padre = indice (Parte K); framework = reference congelati; niente super-analisi persa | utente ratifica ordine blocchi → apertura B1 |

> Continuation standalone — analisi TIC nuova, nessun piano padre.

## Status: 🟠 WIP — PROGRAMMA A BLOCCHI attivo (Parte K); **B1+B1.5+B2 COMPLETATI**; B3/B4 PARZIALI (censimento 2027-01-01); **DIREZIONE RATIFICATA 2027-01-01: le normative si garantiscono TUTTE dalle fondamenta — le readiness-analysis non sono un menu, sono la specifica integrale; l'ordine di esecuzione deriva dalle dipendenze tecniche, mai da prioritizzazione utente** — prossima wave: completamento gap B3/B4 (fondamenta di B5), poi **B5 DSR machinery core** — continuity flow: la lane avanza per ordine di programma, l'utente riceve solo decisioni vere — Plan date: aggiornato 2027-01-01 sera

| # | Task (detail level — one row per task, not per topic) | Status | When | Notes |
|---|--------------------------------------------------------|--------|------|-------|
| 1 | Ricostruire workflow TIC, regole workspace, convenzioni piano e vincoli gitflow | ✅ done | 2026-12-15 | doc receipts sopra; audit gitflow clean |
| 2 | Ricostruire baseline giuridica ufficiale per HIPAA, GLBA, COPPA, FERPA, FCRA, CCPA/CPRA | ✅ done | 2026-12-15 | ricerca regolatoria subagent `c168e1f2`; fonti ufficiali citate sotto |
| 3 | Censire dati personali, lifecycle, controlli privacy/security nei repo BE/US/DAL/SDK/FE/docs/website | ✅ done | 2026-12-15 | censimento consolidato in Parte B; evidence `file:line` |
| 4 | Verificare empiricamente retention, FLE e configurazione AI sul DB live | ✅ done | 2026-12-15 | query live ledger; nessun dato segreto ispezionato |
| 5 | Produrre matrice di conformità a tre lenti (direct, service-provider, customer-enablement) | ✅ done | 2026-12-15 | Parte C/D |
| 6 | Registrare divergenze documentali/marketing e gap prioritari con remediation proposta | ✅ done | 2026-12-15 | Parte E/F |
| 7 | Implementare remediation o modificare docs/codice | ⏳ not done | — | vietato in TIC; richiede scelta scope + `PROCEED` esplicito |
| 8 | Registrare decisioni utente e rivalutazione FCRA nel padre | ✅ done | 2026-12-16 | Parte I |
| 9 | Piano figlio HIPAA brick-readiness | ✅ done | 2026-12-16 | `analysis-hipaa-readiness.md` |
| 10 | Piano figlio GLBA brick-readiness | ✅ done | 2026-12-16 | `analysis-glba-readiness.md` |
| 11 | Piano figlio FERPA brick-readiness | ✅ done | 2026-12-16 | `analysis-ferpa-readiness.md` |
| 12 | Piano figlio CCPA | ✅ done | 2026-12-16 | `analysis-ccpa-readiness.md` |
| 13 | Piano figlio CPRA (deltas sopra baseline CCPA) | ✅ done | 2026-12-16 | `analysis-cpra-readiness.md` |
| 14 | Piano figlio GDPR | ✅ done | 2026-12-16 | `analysis-gdpr-readiness.md` |

---

## Parte A — Verdetto esecutivo

### A1. Risposta breve

**Primebrick oggi NON è compliance-ready per nessuno dei framework regolamentari verticali richiesti quando questi diventano realmente applicabili.** Esistono primitive tecniche forti e preziose — RBAC default-deny, MFA/passkeys/step-up, audit trail con retention, FLE reale su alcuni campi, KMS interno, hard/soft delete generici — ma **non esiste ancora il sistema di governance privacy end-to-end** che HIPAA, GLBA, FERPA o CCPA/CPRA richiedono: inventario dati completo, risk assessment, contratti service-provider/BAA, data-subject/consumer-request orchestration, retention/deletion coherenti, incident response, backup/contingency, disclosure dei sub-processor e claims pubblici veritieri.

**CCPA e CPRA non sono due framework separati**: CPRA è l'emendamento/estensione del CCPA. Il risultato corretto è quindi "CCPA as amended by CPRA", con obblighi CPRA aggiuntivi valutati separatamente.

### A2. Matrice sintetica

Legenda: 🔴 non pronto/non conforme se applicabile · 🟠 primitive parziali ma gap bloccanti · ⚪ generalmente fuori scope oggi · ⚖️ applicabilità dipende da uso/cliente/contratto.

| Framework | Applicabilità diretta a Primebrick oggi | Readiness come vendor/service provider | Capability del prodotto oggi | Verdetto operativo |
|---|---|---|---|---|
| **HIPAA** | ⚖️ solo se Primebrick tratta ePHI per covered entities come business associate | 🔴 no BAA/risk analysis/ePHI program/contingency/incident SLAs; encryption incompleta | 🟠 RBAC+MFA+audit+FLE parziale sono utili ma insufficienti | **🔴 non usare per ePHI; nessuna readiness claim sostenibile** |
| **GLBA** | ⚖️ normalmente non FI; service provider di financial institutions | 🔴 mancano Qualified Individual, written risk assessment, data inventory, retention/disposal program, IR/FTC notice, oversight contracts | 🟠 MFA, RBAC, audit, partial encryption aiutano | **🔴 non pronto per customer information GLBA** |
| **COPPA** | ⚪ piattaforma B2B general-purpose non child-directed | 🔴 nessun parental consent/age gate/child-data lifecycle se un cliente la usa per minori | 🔴 assente machinery child-specific | **⚪ fuori scope oggi; 🔴 vietato/non supportato per child-directed use senza programma dedicato** |
| **FERPA** | ⚖️ vendor può diventare school official/contractor | 🔴 no direct-control contract machinery, education-record lifecycle, return/destruction certification, redisclosure controls | 🟠 RBAC/audit/retention aiutano | **🔴 non readiness-claimable per education records** |
| **FCRA** | ⚪ Primebrick non è CRA per il solo software B2B | 🔴 se il prodotto supportasse consumer reports: mancano permissible purpose, accuracy/dispute, adverse action, furnisher workflows | 🔴 nessuna capability CRA-specific | **⚪ fuori scope oggi; 🔴 non supportato per consumer reporting** |
| **CCPA** | ⚖️ direct solo se soglie business CA; più spesso service provider/contractor | 🔴 mancano contratti §7051, assistance consumer requests, no-sale/no-combine guarantees operative | 🟠 export/update/delete generici + audit/FLE parziale | **🟠 primitive parziali; 🔴 non compliance-ready come service provider** |
| **CPRA** | ⚖️ come CCPA perché è lo stesso corpus amended | 🔴 mancano correction workflow, sensitive-PI limitation, GPC, opt-out sale/share, cyber-audit/risk-assessment machinery | 🟠 alcune primitive security/data minimization | **🔴 CPRA-specific obligations non pronte** |

### A3. Significato delle tre lenti

Questa analisi evita il falso binario "compliant sì/no" e valuta:

1. **Direct applicability** — obblighi legali della società Primebrick come business/operator (include il sito pubblico, contact form, investor flow).
2. **Service-provider readiness** — capacità di accettare obblighi contrattuali quando i clienti sono covered entities, financial institutions, scuole o business CCPA.
3. **Customer-enablement capability** — primitive tecniche che un deployment cliente può usare per costruire un sistema conforme.

Il codice può dimostrare solo la terza in modo parziale; le prime due richiedono anche contratti, policy, processi e deployment evidence che oggi non emergono dai repo.

---

## Parte B — Evidenza empirica: dati e controlli reali

### B1. Data inventory sintetico

| Area | Dati personali osservati | Protezione oggi | Lifecycle/rischio | Evidenza |
|---|---|---|---|---|
| `public.user_profiles` | email, display name, username/org/issuer IdP, ruoli, suspension metadata | **plaintext**, nessun `@FieldSecured` | soft-delete lifecycle; nessuna rotta purge nel router entity read-only | `primebrick-be-v3/src/modules/auth/user_profile_entity.ts:40-83`; `primebrick-be-v3/src/controllers/http/auth/user-profiles.router.ts:5-15,41-46`; `primebrick-be-v3/src/modules/auth/services/user.service.ts:719-758` |
| `public.auth_events` | user uuid, attempted username, IP, user agent, failure reason | plaintext; immutable application log | **nessun `@Retention` sulla entity**; IP/UA/security log potenzialmente indefiniti | `primebrick-be-v3/src/modules/auth/auth_event_entity.ts:26-67` |
| CRM customer root | display name plaintext; email/tax_code FLE | email/tax_code realmente ciphertext in `customers_pii`; display name resta plaintext | erasure/anonymize orchestration assente | `primebrick-us-v3/crm/src/domain/entities/customer_entity.ts:56-61,111-124`; live ledger 23:07 |
| CRM contacts | contact channel `value` (email/phone/…) | plaintext, no FLE | audit 12 mesi; erasure cascade assente | `primebrick-us-v3/crm/src/domain/entities/customer_contact_entity.ts:14-36` |
| CRM addresses | street/postal/city/province/country/geo/POI | plaintext, no FLE | audit 12 mesi; erasure cascade assente | `primebrick-us-v3/crm/src/domain/entities/local_address_entity.ts:33-65` |
| CRM consents | IP, user agent, grant/revoke, doc version, seal | plaintext IP/UA; modello tamper-evidence designed | route read/audit-only; il commento dice che i domain flows scrivono, ma non è emerso un flow implementato | `primebrick-us-v3/crm/src/domain/entities/customer_consent_entity.ts:13-56`; `primebrick-us-v3/crm/src/controllers/http/entities-route.ts:585-596` |
| AI conversations/messages | contenuto completo chat user/assistant/tool in JSONB | plaintext DB; owner actor | retention live 6 mesi su conversations; children purge before drop by design | `primebrick-us-v3/ai/src/domain/entities/ai_conversation_entity.ts:39-50`; `primebrick-us-v3/ai/src/domain/entities/ai_message_entity.ts:22-45`; live ledger 23:05-23:06 |
| AI telemetry | user uuid, model, tokens, latency, success, free-text error | plaintext | nessun `@Retention` osservato | `primebrick-us-v3/ai/src/domain/entities/ai_telemetry_entity.ts:19-58` |
| Email sender | provider `api_key`; recipients/senders/request payload/interpolated message | **api_key plaintext**; log non auditable; payload/message plaintext | nessuna retention/FLE/write-only su sender/provider | `primebrick-us-v3/emailsender/src/domain/entities/provider_entity.ts:23-24`; `primebrick-us-v3/emailsender/src/domain/entities/sender_log_entity.ts:4-38` |
| Object storage | metadata owner/org/key/mime/hash + byte content arbitrario | metadata audited; scan gate; secret credential FLE/write-only | **nessuna application-level object-body encryption trovata**: bytes passano a `s3PutObject` così come ricevuti; object grant enforcement ancora futura | `primebrick-us-v3/storage/src/services/bytepath.ts:379-386,402-416`; `primebrick-us-v3/storage/src/domain/entities/s3_credential_entity.ts:28-38` |
| Website pubblico | contact name/email/message; investor email/name; Brevo/Turnstile processing; cookie token con email nel payload firmato | TLS edge Cloudflare presumibile, ma nessuna privacy notice/processor disclosure trovata | nessuna retention/deletion policy documentata; lead email finisce in mailbox/BCC | `primebrick-v3-website/src/pages/api/contact.ts:54-64,97-128`; `primebrick-v3-website/src/pages/api/investors/access-request.ts:79-93,125-158`; `primebrick-v3-website/src/pages/api/investors/verify.ts:60-65` |

### B2. Controlli tecnici realmente presenti

| Controllo | Stato | Evidenza |
|---|---|---|
| RBAC declaration-first | ✅ reale, strong primitive | route senza permission declaration → 403 `ROUTE_PERMISSION_NOT_DECLARED` (`primebrick-be-v3/src/http/protected-router.ts:1-15,87-105`) |
| RBAC generale | 🟠 presente ma admin/system bypass ampio | `user.isAdmin`/`isSystem` bypassano tutti i permission checks (`primebrick-v3-sdk/src/auth/rbac.ts:46-54`) |
| Field-security wire stripping | ✅ reale per colonne `@FieldSecured`, ma scoped | senza grant la proprietà è rimossa; admin non è passpartout su fieldsecurity (`primebrick-v3-sdk/src/http/entity-router.ts:510-538`) |
| Audit field-security stripping | ✅ reale | valori secured nei delta collassano a `{}` senza grant (`primebrick-v3-sdk/src/http/entity-router.ts:541-570`) |
| FLE/envelope encryption | ✅ reale su campi dichiarati | `@FieldSecured` decorator (`primebrick-dal-v3/src/meta/entity-decorators.ts:1059-1071`); DEK per subject AES-GCM (`primebrick-v3-sdk/src/crypto/field-crypto-service.ts:1-20`) |
| FLE adoption | 🟠 molto parziale | live: CRM email/tax ciphertext; user email plaintext; contacts/addresses plaintext |
| KMS/custody interno | ✅ codice reale | DEK wrapped in `<schema>.crypto_keys`, plaintext DEK non persistito (`primebrick-v3-sdk/src/kms/dek-custody.ts:10-24,49-99`) |
| Crypto-shredding primitive | 🟠 primitive esiste, operazione assente | `destroySubjectKey` esiste (`primebrick-v3-sdk/src/crypto/field-crypto-service.ts:64-73`) ma grep non mostra consumer production; `anonymized_at` non ha writer |
| MFA/passkeys/step-up | ✅ reale | TOTP secret AES-256-GCM (`primebrick-be-v3/src/modules/auth/crypto-helpers.ts:1-8,26-36`); step-up single-use 403 contract (`primebrick-be-v3/src/modules/auth/mfa-step-up.middleware.ts:1-21,40-68`) |
| Audit trail | 🟠 presente e retention live, ma affidabilità/immutabilità limitate | audit rows automatici; retention live 12 mesi. Le scritture audit nel repository sono fire-and-forget con `.catch` log (`primebrick-dal-v3/src/repository/repository.ts:2317-2345`); non è emersa hash-chain/tamper-proofing DB-level |
| Retention | 🟠 reale per audit/AI partition, non universale | decorator (`primebrick-dal-v3/src/meta/entity-decorators.ts:1138-1156`); live `partman` e job armati; `auth_events`, `ai_telemetry`, email sender logs senza retention |
| Object scan gate | ✅ reale v1 | serving fail-closed se `scan_state != clean` (`primebrick-us-v3/storage/src/services/bytepath.ts:407-416,440-443`) |
| Tenant isolation | 🔴 non piattaforma | storage ha pinning parziale org/namespace (`bytepath.ts:402-406`); piano dice org tenant feature futura/non esistente (`primebrick-workspace/ai-plans/arch-object-storage.md:362`) |
| TLS/transport | ⚖️ deployment-dependent | server usa `node:http`, bind production `0.0.0.0`, nessun TLS in-process (`primebrick-v3-sdk/src/http/http-server.ts:1,67-87`); docs rimandano a reverse proxy ma non è una garanzia built-in |
| PII redaction AI cloud | 🟠 implementata ma opt-in/off | regex email/phone/card, `redact_pii` config (`primebrick-us-v3/ai/src/services/redaction.ts:1-18,31-33,47-87`); applicata solo ai messaggi user prima del LLM (`orchestrator.ts:176-189`); live `redact_pii=false` |
| Logging hygiene | 🔴 gap concreto | export logga intere righe dati (`primebrick-v3-sdk/src/export/index.ts:756-790`) |

### B3. Gap trasversali bloccanti

1. **Nessuna orchestrazione data-subject/consumer rights**: non esistono endpoint identità-verificata → export/access → correction → deletion → certificazione. `customer_consent` è read/audit-only e non è emerso il domain flow scrivente; user delete è soft-delete amministrativo.
2. **Erasure crypto-shredding non collegata**: primitive custodial esiste, ma nessuna operazione `anonymize` production, nessun consumer `OwnershipEdge`, nessun writer `anonymized_at`.
3. **Multi-tenancy non implementata come invariante piattaforma**: la doc pubblica che dice "Every query is automatically scoped" è falsa rispetto al piano/codice (`gdpr-data-protection.mdx:48-53` vs `arch-object-storage.md:362`).
4. **Copertura encryption incompleta**: FLE solo due campi CRM + secret S3; identity, contatti, indirizzi, consensi, AI, email logs, object bytes non coperti.
5. **Retention incoerente**: audit/AI conversations ok; auth events, AI telemetry, sender_log, object metadata/payload lifecycle non governati.
6. **Audit non abbastanza forte per regulated evidence**: writeAudit fire-and-forget con errori loggati (`repository.ts:2334-2345`); immutability è applicativa/retorica, non tamper-evident cryptographic né DB-enforced dimostrata.
7. **Secrets inconsistency**: S3 secret è eccellente (`writeMode:"only"` + FLE), ma email provider `api_key` è plaintext.
8. **PII nei log**: export row data è un leak concreto e contraddice la policy "never log secrets/PII".
9. **Backup/contingency assenti dai repo**: nessuna implementazione backup trovata; per HIPAA/GLBA questo è bloccante.
10. **Nessun artifact contrattuale/compliance program**: BAA, DPA/service-provider clauses, risk assessment, data inventory/RoPA, incident response plan, vendor/subprocessor register non presenti come artifact verificabili.

---

## Parte C — Valutazione per framework

### C1. HIPAA

**Applicabilità.** HIPAA si attiva se Primebrick crea/riceve/mantiene/trasmette ePHI per una covered entity come business associate (45 CFR §160.103). Non è una proprietà astratta del codice: dipende dal caso d'uso e dal BAA.

**Cosa esiste.** Unique authenticated users, RBAC, MFA/passkeys/step-up, audit trail, parziale encryption at rest via FLE, service-to-service signing, rate limiting.

**Gap bloccanti.**
- nessun artifact BAA/subcontractor chain o policy HIPAA;
- nessuna risk analysis/risk management documentata;
- nessun ePHI inventory/data-flow classification;
- encryption at rest incompleta e object bytes non cifrati application-level;
- TLS non terminato/enforced in-process, deployment-dependent;
- audit fire-and-forget e non tamper-evident;
- nessuna contingency plan/backup/restore evidence;
- nessun incident response con breach notification entro 60 giorni verso covered entity;
- nessun emergency access/automatic logoff dimostrato come controllo conforme;
- nessun DSR/amendment/accounting-of-disclosures workflow.

**Verdetto:** 🔴 **Non compliant / non HIPAA-ready.** Le primitive riducono il lavoro, ma oggi non è sostenibile dire "HIPAA compliant" né accettare ePHI.

### C2. GLBA

**Applicabilità.** Il path realistico è service provider di una financial institution; la FI deve imporre safeguards contrattualmente (16 CFR §314.4(d)). Se Primebrick stessa non svolge attività financial in nature, difficilmente è direttamente una "financial institution".

**Cosa esiste.** MFA, RBAC, partial encryption, audit, rate limiting, secure development primitives, service registration/governance.

**Gap bloccanti.**
- nessun Qualified Individual né report annuale al board;
- nessun written risk assessment con criteri e reassessment;
- data inventory incompleto/non formalizzato (questo report è una base, non un inventario governato);
- encryption non completa; secret email provider plaintext; object bytes non cifrati;
- retention/disposal minimization incoerente; logs senza retention;
- nessun programma training, vendor oversight, incident-response plan, FTC notification entro 30 giorni per eventi ≥500 consumers;
- nessuna evidenza continuous monitoring/pen-test/vulnerability-management cadence.

**Verdetto:** 🔴 **Non GLBA-ready.** Il prodotto ha controlli tecnici utili ma non il Safeguards program richiesto.

### C3. COPPA

**Applicabilità.** COPPA conta solo per servizi diretti a minori under 13 o quando l'operatore ha actual knowledge di raccogliere dati da minori. Primebrick B2B general-purpose non è di per sé child-directed.

**Cosa esiste.** Niente di child-specific.

**Gap se il cliente la usa in ambito minori.**
- nessun age gate/neutral-age assurance;
- nessun parental-consent machinery;
- nessuna notice child-directed;
- nessuna minimization/retention/deletion specifica per child data;
- AI chat/email/object storage potrebbero raccogliere dati di minori senza distinzione.

**Verdetto:** ⚪ **normalmente non applicabile oggi**, ma 🔴 **non supportata per use case child-directed**. La posizione corretta è proibire/escludere quel uso finché non esiste un compliance pack dedicato.

### C4. FERPA

**Applicabilità.** Le scuole sono direttamente vincolate; Primebrick potrebbe essere school official/contractor con accesso a education records, sotto controllo diretto della scuola e con limiti d'uso/redisclosure.

**Cosa esiste.** RBAC, audit trail, retention tecnica, soft/hard delete generici.

**Gap bloccanti.**
- nessun modello education-record/student-parent rights;
- nessun contract artifact per direct control/legitimate educational purpose;
- nessuna certificazione return/destruction a fine rapporto;
- nessun controllo anti-redisclosure;
- tenant isolation insufficiente per separare scuole/distretti;
- nessun workflow access/correction/deletion allineato a FERPA.

**Verdetto:** 🔴 **Non FERPA-ready.** Può essere una base tecnica, ma non è deployabile come sistema education-records senza programma e contratti dedicati.

### C5. FCRA

**Applicabilità.** Primebrick non diventa consumer reporting agency solo perché è un applicativo B2B. FCRA entra in gioco se il sistema assembla/valuta/comunica consumer information per credit, employment, insurance, tenant screening o altri permissible purposes, oppure se supporta CRA/furnisher workflows.

**Cosa esiste.** Generic CRUD, audit, export, RBAC.

**Gap se usata in quel perimetro.**
- nessuna permissible-purpose enforcement;
- nessuna accuracy/integrity workflow;
- nessuna dispute/investigation/reinserzione machinery;
- nessun consumer disclosure/adverse-action support;
- nessuna retention/obsolescence logic FCRA;
- nessuna identità/autorizzazione specifica per consumer report access.

**Verdetto:** ⚪ **fuori scope oggi**, ma 🔴 **non supportato per consumer reporting**. Va esplicitamente escluso nelle condizioni d'uso finché non esiste una verticalizzazione.

### C6. CCPA

**Applicabilità.** Primebrick come vendor normalmente sarebbe service provider/contractor dei clienti business; direct applicability dipende da soglie e raccolta propria. Il sito raccoglie contact/investor data tramite Brevo/Turnstile e non espone privacy notice/notice at collection trovata.

**Cosa esiste.**
- scanner menziona CCPA, ma è solo regex/evidence mapping;
- export Excel/CSV generico;
- CRUD update/delete generici;
- audit, RBAC, partial encryption, consent-record model preliminare.

**Gap bloccanti.**
- nessun consumer-request intake/verification/tracking workflow;
- nessuna export portability completa cross-system per consumer;
- deletion non orchestrata su user/auth events/AI/email/object/backup;
- correction workflow non separato dal generic admin update;
- no sale/share opt-out, no GPC;
- no sensitive-PI limitation;
- no mandatory service-provider/contractor clauses artifact;
- no "Do Not Sell or Share" o notice-at-collection machinery nel prodotto/sito;
- CCPA score 91.7 è solo pattern count, non prova di conformità (`compliance-scan.mjs:419-425`; report `compliance-report.json:37-44`).

**Verdetto:** 🟠 **partial technical foundation**, ma 🔴 **non compliance-ready** né come service provider né come consumer-facing business.

### C7. CPRA

**Relazione.** CPRA non è separata: modifica/estende il CCPA. Quindi non ha senso dire "CCPA compliant ma CPRA no"; bisogna valutare il CCPA **as amended**.

**Differenziali CPRA.**
- correction right;
- sensitive personal information limitation;
- opt-out of sharing per cross-context behavioral advertising;
- GPC obbligatorio;
- risk assessments/cybersecurity audits nelle regs più recenti;
- enforcement CPPA.

**Stato.** Nessuno dei differenziali è implementato come workflow. Le primitive security aiutano ma non coprono obligations.

**Verdetto:** 🔴 **CPRA-specific readiness assente/inadeguata.** Va riportata come parte del CCPA moderno, non come checkbox autonomo.

---

## Parte D — Scanner, docs pubbliche e marketing: rischio overclaim

### D1. Scanner: cosa misura davvero

Lo scanner legge pattern regex nei sorgenti di cinque repo (`primebrick-v3-docs/scripts/compliance-scan.mjs:28-38`), linea per linea (`:372-390`), e classifica:
- `>=3` match = `compliant`,
- `>=1` = `partially-compliant`,
- qualsiasi negative pattern = `non-compliant` (`:419-425`).

Questo è utile come **evidence census**, non come compliance assessment. Il disclaimer interno è corretto (`primebrick-v3-docs/src/components/ComplianceReport.tsx:439-445`), ma gli score pubblici rischiano di essere interpretati come certificazione: GDPR 95 e CCPA 91.7 nel report datato 2026-10-28 (`compliance-report.json:29-44`).

### D2. Claim pubblici falsi o troppo forti

| Claim | Problema | Evidenza |
|---|---|---|
| "Every query is automatically scoped to the user's organization" | falso: tenant piattaforma è esplicitamente futura; solo storage ha pinning parziale | `primebrick-v3-docs/pages/getting-started/gdpr-data-protection.mdx:48-53`; `primebrick-workspace/ai-plans/arch-object-storage.md:362` |
| "Audit trails are retained indefinitely" | contraddice retention live 12 mesi e user guide | `gdpr-data-protection.mdx:30-33`; `primebrick-be-v3/docs/user-guide/audit-trail.mdx:70-75` |
| "immutable … cannot be modified … not even builders" | applicativamente non esiste mutating endpoint, ma non è dimostrata immutabilità DB/cryptographic; un amministratore DB può modificare | `primebrick-be-v3/docs/user-guide/audit-trail.mdx:29-35`; manca hash-chain/trigger evidence |
| "soft-delete supports right to erasure" | soft-delete non è erasure; hard-delete esiste ma non orchestrata né completa cross-store | `gdpr-data-protection.mdx:35-46`; gap DSR sopra |
| "Primebrick implements GDPR and CCPA requirements at the code level" | troppo ampio: non copre rights lifecycle, notices, opt-out, service-provider contracts | `primebrick-v3-website/src/i18n/translations.ts:278-287` |
| "audit trail logging satisfies GDPR Article 30" | falso concettualmente: audit CRUD non è un RoPA Art. 30 | `translations.ts:286` |
| "All 10 mandatory NIS2 measures covered" | scanner non copre realmente tutte le misure/processi | `translations.ts:271-274`; scanner `:597` |
| FLE: "hot-tier in-memory index", "plaintext never touches disk", "erased by destroying a key" | vere solo parzialmente: hot index M5 non completato; plaintext non coperto universale; shredding primitive non orchestrata | `translations.ts:300-310`; `primebrick-workspace/ai-plans/feature-field-security-fle.md` + evidence B2/B3 |

### D3. Correzione minima di framing raccomandata

Usare sempre: **"supports / maps evidence to / provides primitives for"**, mai **"satisfies / compliant / implements all requirements"**, finché non esiste una verifica end-to-end per requisito.

---

## Parte E — Priorità remediation proposta (non eseguita)

### P0 — Stop-the-line / truthfulness e secret hygiene

1. **Correggere claims pubblici e docs GDPR/compliance** prima di qualsiasi claim nuovo: multi-tenancy, Art. 30, audit indefinite/immutable, GDPR/CCPA implements, NIS2 all-10, FLE hot/erasure/plaintext universale.
2. **Pubblicare privacy notice/notice at collection del sito** con categorie dati, finalità, retention, diritti, contatti e sub-processor (Cloudflare Turnstile, Brevo, mailbox provider).
3. **Cifrare/mettere write-only provider `api_key` emailsender** seguendo il modello S3 credential.
4. **Rimuovere/mascherare `logger.info('Row data:')` in export** e introdurre lint/test anti-PII logging.
5. **Dichiarare perimetro d'uso vietato/non supportato** per ePHI, minori, education records e consumer reporting finché non esistono pack verticali.

### P1 — Core privacy engineering

1. **Data inventory/RoPA governato**: tabella/system-of-record per data categories, owners, purpose, retention, subprocessors, lawful basis/contractual basis.
2. **DSR/consumer-rights orchestration**: intake, identity verification, scoping, export machine-readable, correction, deletion/erasure, status tracking, evidence/audit.
3. **Erasure architecture**: collegare `OwnershipEdge`, FLE `destroySubjectKey`, hard-delete/retention e tombstone evidence; definire eccezioni legal hold.
4. **Retention matrix uniforme**: auth events, AI telemetry, sender logs, object metadata/payload, exported files, logs/telemetry pipeline.
5. **Tenant isolation**: completare il modello org_uuid piattaforma o rivedere claims; enforcement uniforme DAL/service-level, idealmente test cross-org E2E.
6. **Audit integrity**: eliminare fire-and-forget dove richiesto, introdurre tamper-evidence/hash-chain o WORM/export immutabile, e separare audit security da business audit.
7. **Backup/contingency**: implementare/documentare backup, restore test, RPO/RTO, encryption e deletion implications.

### P2 — Framework/service-provider pack

1. **CCPA/CPRA service-provider pack**: contract clauses §7051, no-sale/no-combine enforcement, GPC, sensitive-PI inventory, rights assistance SLAs.
2. **GLBA safeguards pack**: Qualified Individual, written risk assessment, data inventory, MFA/encryption attestation, IR/FTC notification, vendor oversight, annual reporting.
3. **HIPAA BA pack**: BAA templates, Security Rule risk analysis, ePHI inventory, emergency access, automatic logoff, contingency, incident/breach workflow.
4. **FERPA education pack**: direct-control contract artifacts, education-record purpose limitation, return/destruction certification, redisclosure controls.
5. **COPPA/FCRA exclusion o vertical pack**: decidere esplicitamente se vietare questi use case o investire in compliance verticali.

---

## Parte F — Acceptance criteria della TIC / spec RED del deliverable

La presente analisi è accettabile solo se:

- [x] distingue direct applicability, service-provider readiness e customer-enablement;
- [x] valuta separatamente HIPAA, GLBA, COPPA, FERPA, FCRA, CCPA e CPRA;
- [x] chiarisce che CPRA non è uno statuto separato;
- [x] cita evidence `file:line` per le affermazioni tecniche principali;
- [x] registra query live e output nel ledger per retention/FLE/config AI;
- [x] non ripete claim doc/marketing non verificati;
- [x] segnala esplicitamente doc-vs-code divergences;
- [x] non presenta lo scanner regex come prova di conformità legale;
- [x] include gap prioritari e remediation proposta senza implementare nulla;
- [x] evita legal advice definitivo e identifica le decisioni da counsel/user.

**RED iniziale**: prima della scrittura non esisteva alcun piano/assessment che soddisfacesse questi criteri; il file corrente è il deliverable che li chiude.

---

## Parte G — Decisioni richieste prima di qualsiasi `PROCEED`

1. **Scope remediation**: si parte da (a) correzione claims/docs/website, (b) privacy engineering core, (c) pack verticale specifico, o (d) combinazione?
2. **Mercato target**: Primebrick intende supportare in futuro ePHI, financial-institution data, education records, minori o consumer reporting? Se no, serve esclusione contrattuale/pubblica esplicita.
3. **Direct company compliance**: quali dati raccoglie davvero il business Primebrick (CRM, newsletter, investors, analytics, support)? Serve inventory aziendale fuori dal solo codice prodotto.
4. **Counsel review**: applicabilità diretta e contratti devono essere validati da counsel; questo report è engineering readiness, non parere legale.
5. **Deployment baseline**: TLS terminator, backup, hosting region, logging pipeline, subprocessors e produzione reale non sono dimostrabili dai soli repo applicativi.

---

## Parte H — Bottom line

**Lo stato più onesto è: fondamenta tecniche promettenti, compliance regolamentare non dimostrata e per alcuni claim pubblici attualmente sovradichiarata.**

La priorità non è aggiungere nuovi badge o nuovi framework allo scanner. È prima allineare verità pubblica → inventario dati → lifecycle/erasure → retention/audit integrity → contratti/processi. Solo dopo ha senso lavorare ai pack HIPAA/GLBA/FERPA/CCPA-CPRA.

---

---

## Parte I — Decisioni utente 2026-12-16 e architettura piani figli

### I1. Decisioni binding dell'utente

| Framework | Decisione utente | Conseguenza operativa |
|---|---|---|
| HIPAA | brick futuri potranno contenere ePHI → serve readiness | piano figlio `analysis-hipaa-readiness.md` |
| GLBA | brick futuri potranno servire financial institutions → serve readiness | piano figlio `analysis-glba-readiness.md` |
| FERPA | brick futuri potranno servire scuole → serve readiness | piano figlio `analysis-ferpa-readiness.md` |
| CCPA | "questo lo voglio" — compliance piattaforma | piano figlio `analysis-ccpa-readiness.md` |
| CPRA | "questo lo voglio" | piano figlio `analysis-cpra-readiness.md` — strutturato come **deltas sopra il baseline CCPA** (CPRA è l'emendamento dello stesso corpus: duplicare il baseline in due piani sarebbe incoerente; decisione architetturale segnalata, correggibile) |
| GDPR | aggiunto dall'utente: "non è detto che siamo full compliant" | piano figlio `analysis-gdpr-readiness.md` — **il framework più direttamente applicabile oggi** (società EU, clienti EU) |
| COPPA | **fuori scope** — decisione esplicita | nessun piano; resta raccomandata esclusione contrattuale uso child-directed |
| FCRA | rivalutare se possibile in brick **non nostro** | vedi I3 — nessun piano dedicato |

### I2. Regola di correlazione padre↔figli

- Il PADRE resta la fonte per: evidence census condiviso (data inventory, controlli, gap trasversali P0/P1), live DB ledger, analisi scanner/marketing.
- I FIGLI ereditano le evidenze condivise citando il padre e aggiungono solo: baseline normativo del framework, gap matrix framework-specifica, remediation roadmap, RED spec end-state.
- La remediation trasversale (privacy core: DSR/erasure/retention/tenant/audit-integrity/backup) è tracciata nel padre come dipendenza condivisa — i figli la consumano, non la duplicano.
- **Dottrina binding in tutti i piani**: ogni turno (TIC o TOC) aggiorna il piano e termina con commit+push. Sempre.

### I3. Rivalutazione FCRA — brick di terze parti (risposta alla domanda utente)

**Domanda**: FCRA potrebbe applicarsi a un futuro brick NON costruito da noi (terza parte sulla piattaforma)?

**Analisi**: sì, è possibile. FCRA colpisce le "consumer reporting agencies" — chi assembla/valuta informazioni su consumatori per credit, employment, insurance, tenant screening. Un brick di terze parti (es. tenant-screening, lending-decision, background-check) potrebbe rendere il **suo operatore** una CRA. Gli obblighi (permissible purpose, accuracy, dispute reinvestigation 30gg, adverse action notice, limiti obsolescenza 7 anni, consumer file disclosure) cadrebbero sull'**operatore del brick**, non su Primebrick come infrastruttura: un infrastructure provider puro non diventa CRA per il solo hosting.

**Cosa servirebbe dalla piattaforma** se quel mercato si aprisse: le stesse primitive privacy-core già in roadmap (audit completo, disclosure logging, retention/disposal enforcement, DSR machinery) — più workflow verticali app-level che sono responsabilità del brick (dispute, adverse action, permissible-purpose gating).

**Verdetto**: 🔴 nessun piano dedicato FCRA. Registrato come verticale possibile ma fuori scope piattaforma. **Trigger di rivalutazione**: richiesta concreta di un cliente/partner, o decisione di entrare nel mercato consumer-data. Nota opzionale ToS: uso consumer-reporting richiede compliance dell'operatore del brick.

### I4. Priorità suggerita (non decisione — utente decide)

1. **GDPR prima di tutto**: direttamente applicabile ORA (società italiana/EU), claim pubblici già falsi, enforcement attivo.
2. **CCPA+CPRA** come secondo blocco: condividono la stessa machinery DSR del GDPR — costruita una volta serve entrambi.
3. **HIPAA/GLBA/FERPA** come brick-enablement: la maggior parte del lavoro è lo stesso privacy-core + capacità piattaforma specifiche.

Osservazione strutturale: **~70% della remediation è condivisa** (DSR, erasure, retention, tenant isolation, audit integrity, backup, artifact contrattuali). Conviene estrarre il privacy-core come iniziativa trasversale invece di implementarlo sei volte.

---

---

## Parte J — RESCOPE BINDING round 2 (decisioni utente 2026-12-16 — vince su tutto ciò che confligge sopra)

### J1. Cos'è PrimeBrick nel mondo (missione binding)

PrimeBrick è la **piattaforma abilitante** su cui si costruiscono brick (applicazioni verticali, nostre o di terzi). Il bisogno che risolve: chi costruisce software business non deve ricostruire identità, permessi, audit, encryption, lifecycle dati e plumbing compliance ogni volta — la piattaforma li fornisce come primitive governate e il brick le eredita per costruzione. **Il lavoro compliance è quindi prodotto: se la piattaforma non ha le primitive, chi riceve il prodotto non può essere conforme e interi verticali (sanità, finanza, educazione, consumer) sono strutturalmente chiusi a ogni brick.** Non è entrare in mercati: è non chiuderseli.

### J2. Realtà operativa binding

1. **NON SIAMO IN PRODUZIONE — zero utenti oggi.** Non esiste enforcement risk attivo né inganno verso clienti.
2. **Le docs sono il CONTRATTO** — descrivono il target behavior. Dove il codice non le implementa ancora, il gap è lavoro di chiusura prima del lancio, non "false claims". Il framing originario di Parte D ("overclaim/ingannevole") è **corretto e ritirato**: restano i fatti tecnici (cosa è implementato e cosa no), cambia la lettura — i comportamenti documentati non implementati sono **target di chiusura**, ed è esattamente lo scopo di questo programma individuarli.
3. **Non si va in produzione finché non è tutto chiuso** — questa è la deadline vera.
4. **DIVIETO ASSOLUTO: non toccare docs né website** in questo programma. Tutti i task P0/P1 originari che li modificavano (correzione claims, privacy notice sito, marketing) sono **VOID**.
5. **Fuori scope permanente**: artifact organizzativi/legali (BAA, DPA, risk analysis, board report, policy, training) — sono di chi opera il deployment. Reports e workflow verticali (patient access, AoD report, disclosure reporting) sono **prodotto del brick**: la piattaforma fornisce solo le primitive dati/enforcement che li rendono possibili.

### J3. Decisioni framework binding round 2

| Framework | Decisione |
|---|---|
| HIPAA | primitive-only: idle-logoff, break-glass, purpose-tagged disclosure log, retention configurabile + shared core. Reports/artifacts = brick o operatore, confermato |
| GLBA | **MFA: admin-only non basta** — serve security-profile dichiarativo del brick (floor non abbassabile a runtime), stessa dottrina enforcement-over-verification del RBAC. Design nel piano figlio, con evidenza (step-up oggi opt-in per rotta, zero amr/acr check) |
| FERPA/CCPA/CPRA/GDPR | primitive-only, roadmap riscritte nei piani figli |
| COPPA/FCRA | confermato: fuori scope / nessun piano dedicato |

### J4. Priority order confermato

1. **Privacy-core primitives trasversale** (slice unica condivisa: tenant isolation, erasure orchestration, retention matrix, audit integrity, DSR machinery, data-inventory, secret hygiene) — serve a tutti i framework.
2. **GDPR-deltas** (consent completion, restriction flags, AI safeguards).
3. **CCPA/CPRA-deltas** (GPC, SPI classification, correction propagation).
4. **HIPAA/GLBA/FERPA-deltas** (MFA assurance enforcement, idle-logoff, break-glass, disclosure purpose log, disposal enforcement).

---

---

## Parte K — PROGRAMMA A BLOCCHI (la tabella che conta — aggiornata ogni turno)

### K1. Decomposizione blocchi privacy-core (proposta ordine — utente ratifica)

| # | Blocco | Scope | Size | Dipendenze | Stato | Piano dedicato |
|---|---|---|---|---|---|---|
| B1 | **Secret hygiene** | `api_key` emailsender → FLE write-only (modello S3); sweep plaintext secrets; rimozione/redazione log PII export (`export/index.ts:789`) | S | nessuna | ✅ **COMPLETATO** 2026-12-16 — spec 9/9 GREEN, migrazione zero-loss (open-fidelity sha256 MATCH ×2), export leak soppresso (195→0) | `feature-privacy-secret-hygiene.md` |
| B1.5 | **Config-secret hygiene** — eseguita nella lane vault | **veicolo esecutivo: `arch-vault-kms.md`** — V1 migrazione 4 chiavi system + shield conditional-live (copy-if-present), sweep PIENA zero resurrection, scrub audit; V2 purificazione nascita value-match; V3 superficie write-only (action `write_vault_entry` + UX explorer in storage + guard resurrection-hole + audit fact-of-change) con rotation convergence `vault.rotated` fleet-wide senza restart | M | B1 | ✅ **COMPLETATO** 2026-12-17 — spec 14/14 GREEN in sessione (morte plaintext/consumo/superficie/resurrection-hole/audit/latency/i18n), prova del 9 browser: operatore scrive+ruota via UX reale, plaintext mai leggibile in nessuna shape, audit governance attore-stamped. Residui ledgered: mfa ceremony probe end-user, fresh-install pre-ceremony ordering (install-runbook), FE masking (FLE lane) | `arch-vault-kms.md` (+ storico `feature-privacy-config-secret-hygiene.md`) |
| B2 | **Retention matrix machinery** | retention dichiarativa + override deployer su `auth_events`/`ai_telemetry`/`sender_log`; enforcement via partman | M | partman esiste già | ✅ **COMPLETATO** 2026-12-18 — spec GREEN 8/8 in sessione + prova del 9 browser (trigger partition-maintenance operatore visibili, primo run herald di sempre); @Retention su auth_events 12mo/ai_telemetry 12mo/sender_log 3mo + override config-driven fail-loud; piano archiviato in COMPLETED | `feature-privacy-retention-matrix.md` (COMPLETED) |
| B3 | **Data inventory machinery** | catalogo data-category queryabile; sweep marcatura `personal_data`; foundation per DSR targeting | M | marcatura esiste | ⏳ PARZIALE misurato 2027-01-01 — la marcatura `personal_data` esiste nelle dichiarazioni `@FieldSecured` (FLE piece 3) ed è censita dal meta vivo; il registro GDPR P5 (compliance plan) è il primo artefatto documentale federato. Gap aperto: catalogo queryabile di superficie come machinery dedicata | da creare |
| B4 | **Erasure orchestration** | `@OwnershipEdge` applicato, crypto-shredding operativo, `anonymized_at` writers, hard-delete cross-store | L | FLE M7 GREEN | ⏳ PARZIALE misurato 2027-01-01 — `@OwnershipEdge` HA consumer reali: `crm/customer_contact_entity.ts`, `crm/local_address_entity.ts`, `crm/modules/customers/anonymize-op.ts` — il primo consumer CRM esegue l'oblio orchestrato end-to-end (spec GREEN in FLE M7). Gap aperto: orchestrazione cross-store piattaforma come lifecycle del soggetto oltre il primo consumer | da creare |
| B5 | **DSR machinery core** | intake/verifica/orchestrazione export+delete/registry+SLA — il cuore GDPR/CCPA | XL | B3, B4 | ⏳ proposto | da creare |
| B6 | **Audit integrity** | tamper-evidence, fix fire-and-forget | M | nessuna | ⏳ proposto | da creare |
| B7 | **Object-body encryption** | bytes storage cifrati at-rest | L | KMS esiste | ⏳ proposto | da creare |
| B8 | **Session/security primitives** | idle-timeout automatic logoff; MFA-assurance floor dichiarativo (design piano GLBA); break-glass | M | nessuna | ⏳ proposto | da creare |
| B9 | **Tenant isolation** | org-scoping invariant piattaforma — il gigante architetturale | XL | arch TIC dedicata profonda | ⏳ proposto | da creare |
| B2a | **Object lifecycle** (spin-out Q2 di B2) | purge-after-delete cestino objects/versions, bytes reaper seaweedfs, quarantine lifecycle | M | B2 | ⚪ seed piano — si apre dopo B2 | `arch-object-lifecycle.md` |
| B2b | **Conformity Center** (spin-out Q3 di B2) | PRODOTTO: dashboard compliance KPI/chart, drill-down evidence, workflow eventi (preso in carico/N.A./risolto), reports/VPAT download, DR/RTO/RPO posture, rotation countdown, antivirus/quarantine — framing binding: abilitare la certificazione, mai certificare | XL | B2 (retention matrix come fonte) | ⚪ seed piano — si apre dopo B2 | `arch-conformity-center.md` |

### K2. Blocchi framework-delta (dopo il core — reference nei piani figli)

| # | Blocco | Framework | Contenuto |
|---|---|---|---|
| D1 | consent completion | GDPR/FERPA/CCPA | flow scrivente consents, seal, revoca |
| D2 | restriction/object flags | GDPR | enforcement Art. 18/21 |
| D3 | AI safeguards hook | GDPR Art. 22 | human-in-the-loop pattern |
| D4 | GPC middleware | CPRA | segnale opt-out automatico |
| D5 | SPI classification + limit hook | CPRA | flag sensitive-PI nel data model |
| D6 | correction propagation | CPRA/GDPR | update consumer cross-store |
| D7 | disclosure purpose log | HIPAA/FERPA | access events con scopo/destinatario |
| D8 | disposal enforcement 2yr | GLBA | retention enforcement per data category |
| D9 | communications protection | CPRA/HIPAA | encryption/retention AI messages + sender_log |

### K3. Regole del programma (binding)

1. **Un blocco alla volta** — TIC-1 → TIC-2 → TOC completi prima di aprire il successivo.
2. **Nessuna super-analisi anticipata** su blocchi futuri: l'evidenza si raccoglie just-in-time nella TIC-1 del blocco, altrimenti si perde.
3. **Coordinamento FLE**: il piano `feature-field-security-fle.md` (M5/M7 attivi) è lavoro parallelo dell'utente — B4 erasure lo **consuma come dipendenza**, mai duplicare il design dell'oblio.
4. Ogni blocco chiuso aggiorna: il suo piano (COMPLETED), questa tabella K, e i piani framework reference che impatta.
5. L'ordine dei blocchi è proposta dell'agente — **l'utente può riordinare con una parola** prima del PROCEED sul primo.

---
> **Lifecycle rules**: plans live here; only fully-done plans move to
> `COMPLETED/` (one-way archive — nothing inside is ever revisited).
> Drift (unresolved tasks/notes) MUST be re-homed to an open plan before
> archiving. See `PLAN-CONVENTIONS.md` — it is the normative doc.

## Ledger 2027-01-01 sera — reframe direzione di programma (ratifica utente verbatim)

Rebuke utente: "noi non andiamo nella direzione di una o altra normativa, servono
TUTTE perché noi le garantiamo dalle fondamenta". Correzione registrata in
DECISIONS.md (campagna privacy/compliance — direzione di programma). Conseguenze
operative binding per la lane:

1. le cinque readiness-analysis (hipaa/ferpa/glba/ccpa/cpra) escono dallo stato
   "awaiting prioritization" — non era una decisione vera, era lavoro della lane
   travestito da domanda: diventano la SPECIFICA dei blocchi D e dei requisiti
   per-blocco B, consumate man mano che i blocchi entrano in esecuzione;
2. l'ordine di esecuzione è derivato dalle dipendenze: B3+B4 gap-completion
   (fondamenta) → B5 DSR core → B6/B7/B8 → B9 → blocchi D per maturazione;
3. continuity flow: la lane non si ferma mai su pseudo-decisioni; le domande
   all'utente restano solo quelle genuine con ricevute inline (R6).
