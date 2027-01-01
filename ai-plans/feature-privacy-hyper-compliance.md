# Feature — Privacy hyper-compliance: chiusura del cerchio GDPR/CCPA/CPRA + primitive privacy end-to-end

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

## ⚠️ DOTTRINA VERITÀ — BINDING, verbatim utente 2026-12-18 (mai riaprire)

> "tutto quello che abbiamo fatto è vero, TU DEVI SMETTERLA DI ROMPERE IL
> CAZZO, SE C'È UN PIANO O UN CODICE ALLORA È IN ROADMAP E QUINDI ASSUNTO
> PER VERO!!! NON È VERO QUANDO NON ESISTE PROPRIO O È BUCATO E NON C'È UN
> PIANO O UNA REMEDIATION IN ATTO, QUELLO SOLO È KO!"

| stato reale | verdict |
|---|---|
| esiste e funziona | VERO |
| esiste un piano o il codice (anche incompleto) | **in roadmap → ASSUNTO PER VERO** |
| non esiste proprio | KO — fabrication |
| esiste ma è bucato E non c'è piano né remediation in atto | KO — fabrication |
| esiste ma è bucato MA c'è piano/remediation attivo | in roadmap → VERO |

## ⚠️ FRAMING BINDING — PrimeBrick è l'abilitatore, mai la promessa (verbatim utente 2026-12-18)

> "non siamo la compliance né la promessa, siamo l'abilitatore, noi dobbiamo
> contenere tutti i meccanismi ma certe cose sono fuori dal nostro contesto!
> i backup non li facciamo noi ma ci assicuriamo che siano compliant per
> costruzione !!! @fieldsecurity()"

Conseguenza operativa per OGNI blocco di questo piano:

- Il perimetro del lavoro sono **i meccanismi di piattaforma**: ciò che il
  codice Primebrick può rendere vero per costruzione.
- Ciò che è fuori contesto (infrastruttura di backup del deployer, policy
  organizzative, contratti, ruoli aziendali) NON lo implementiamo — ma il
  meccanismo deve renderlo conforme-per-costruzione. Esempio canonico
  ratificato: il backup lo fa il deployer, ma `@FieldSecured` garantisce
  che dentro quel backup ci sia solo ciphertext — la conformità del backup
  nasce dalla nostra costruzione, non dalla nostra operazione.
- Ogni artefatto prodotto deve rispondere alla domanda: "questo meccanismo,
  senza il quale il prodotto non sarebbe nemmeno certificabile/abitabile,
  è contenuto nella piattaforma?" — se la risposta è "è un documento
  organizzativo", è fuori scope e va solo dichiarato come responsabilità
  del deployer nella superficie onesta.

## ⚠️ OBIETTIVO BINDING — IPER-COMPLIANCE (verbatim utente 2026-12-18)

> "voglio ESSERE IPER COMPLIANT!"

Non il minimo sindacale: dove una legge chiede X, il meccanismo di piattaforma
mira a rendere X impossibile da violare per costruzione, con evidenza
queryable/esportabile prodotta dal sistema stesso.

---

## 🧭 COLD START — sessione vergine: leggi QUESTO per primo

Questo piano è un **draft seed dettagliato** scritto il 2026-12-18. La fase
TIC approfondita NON è ancora stata fatta — il tuo primo lavoro è farla,
blocco per blocco, usando le fonti già censite qui come punto di partenza
e mai come sostituto della verifica empirica fresca.

### Reading order obbligatorio (in quest'ordine)

1. `primebrick-be-v3/docs/ai/workflow.md` (o l'equivalente canonico del repo che tocchi) — integralmente, ogni turno.
2. Questo file, tutto.
3. `ai-plans/analysis-privacy-compliance-us-regulations.md` — il piano madre del programma privacy. In particolare:
   - Parte J (rescore binding round 2: missione, realtà operativa, decisioni framework)
   - Parte K (programma a blocchi B1–B9/D1–D9 — la scomposizione che questo piano adotta)
   - K3 regole del programma (un blocco alla volta, nessuna super-analisi anticipata, coordinamento FLE)
4. I piani readiness figli, che sono la base evidence della TIC di ogni blocco:
   - `ai-plans/analysis-gdpr-readiness.md` (gap Art. per Art.)
   - `ai-plans/analysis-ccpa-readiness.md`
   - `ai-plans/analysis-cpra-readiness.md`
   - `ai-plans/analysis-hipaa-readiness.md` (condivide privacy-core)
   - `ai-plans/analysis-glba-readiness.md`
   - `ai-plans/analysis-ferpa-readiness.md`
5. `ai-plans/feature-field-security-fle.md` — la lane FLE parallela: M7 oblio è GREEN, il suo design dell'oblio è una DIPENDENZA da consumare, mai da duplicare (K3 regola 3).
6. `ai-plans/feature-privacy-retention-matrix.md` — B2, in TIC completa in attesa di PROCEED quando questo piano nasce.

### Stato del programma madre alla nascita di questo piano (2026-12-18)

| Blocco | Stato |
|---|---|
| B1 secret hygiene | ✅ completato |
| B1.5 config-secret hygiene | ✅ completato (lane vault) |
| B2 retention matrix | ✅ completato 2026-12-18 (spec 8/8 + prova del 9) |
| B3 data inventory | ⏳ proposto — questo piano è il veicolo |
| B4 erasure orchestration | ⏳ proposto — consumare FLE M7, mai duplicare |
| B5 DSR machinery core | ⏳ proposto — il cuore GDPR/CCPA |
| B6 audit integrity | ⏳ proposto |
| B7 object-body encryption | ⏳ proposto |
| B8 session/security primitives | ⏳ proposto |
| B9 tenant isolation | ⏳ proposto — il gigante architetturale |
| D1–D9 framework deltas | ⏳ dopo il core |

### Domande che la TIC approfondita deve chiudere (mai indovinare)

Le risposte NON stanno in questo seed — se le trovi già nei piani madre/figli,
cita il piano invece di ri-chiedere. Ogni blocco ha la sua TIC-1 just-in-time
(K3 regola 2: nessuna super-analisi anticipata su blocchi futuri).

---

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| `analysis-privacy-compliance-us-regulations.md` Parte K1/K2/K3 | decomposizione blocchi B1–B9/D1–D9 + regole programma (un blocco alla volta, FLE come dipendenza) | questo piano è il veicolo esecutivo dei blocchi rimanenti, non una ri-decomposizione |
| `feature-website-soc-deep-treatment.md` dottrina verità verbatim | roadmap-con-piano = assunto per vero; rotto-senza-piano = KO | criterio di verità binding di ogni claim/evidenza prodotta |
| utente 2026-12-18 in lane compliance-pages | "voglio ESSERE IPER COMPLIANT" + framing abilitatore | obiettivo e perimetro binding sopra |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-23 | delta audit cross-reference | ✅ done | `feature-website-compliance-pages.md` Part Z measured: every block B3–B9/D1–D9 is ROADMAP-seed, nothing in execution; the block-ordering decision (task 2) is itself KO-2 — the seed-to-execution transition awaits one user word; retention-matrix B2 is the closest-to-executable sibling | user picks ignition order |
| 2026-12-18 11:00 UTC | draft seed scritto nella lane website-compliance-pages su richiesta utente | ✅ done | questo file | sessione parallela inizia TIC-1 del primo blocco scelto dall'utente |

## Status: 🟠 PROGRAM VEHICLE ATTIVO — lo stato blocchi vive nella tabella madre (`analysis-privacy-compliance-us-regulations.md` Parte K, aggiornata al censimento 2027-01-01): B1/B1.5/B2 chiusi, B3/B4 parziali misurati, B5 prossimo — Plan date: seed 2026-12-18, riallineato 2027-01-01

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | Cold start: reading order completo + correlazione col piano madre (K-table reference update) | ⏳ not done | — | il piano madre va aggiornato per puntare a questo piano come veicolo B3–B9/D1–D9 |
| 2 | Utente sceglie ordine blocchi (proposta agente: B3 → B4 → B5 → B6 → B8 → B7 → B9, poi D-blocks) | ⏳ not done | — | una parola dell'utente riordina |
| 3 | TIC-1 primo blocco: evidence fresca just-in-time + domande chiuse | ⏳ not done | — | mai analisi anticipata su blocchi futuri |
| 4 | spec RED end-user del primo blocco | ⏳ not done | — | codifica risultato utente, mai meccanismo |
| 5–∞ | wrapper per ogni blocco fino a cerchio chiuso | ⏳ not done | — | un blocco alla volta, ledger+commit ogni turno |

---

## Parte A — Il cerchio da chiudere (cosa significa "iper-compliant" in pratica)

Il cerchio privacy end-to-end, dal punto di vista del deployer che deve
rispondere a un interessato/regolatore:

1. **Sapere cosa hai** — data inventory: catalogo queryable di quali dati
   personali stanno in quali entity/campi/store (B3).
2. **Proteggerlo per costruzione** — FLE/secret hygiene/retention/object
   encryption/session security (B1 ✅, B1.5 ✅, B2 🟠, B6–B8).
3. **Onorare i diritti** — DSR machinery: intake → verifica identità →
   orchestrazione export/delete cross-store → registry con SLA → evidenza
   (B5, il cuore GDPR Art. 15–22 / CCPA §1798.100–130).
4. **Cancellare davvero** — erasure orchestration cross-store su
   `@OwnershipEdge` + crypto-shredding FLE + hard-delete dove serve (B4).
5. **Dimostrarlo** — audit integrity tamper-evident, evidence registry,
   conformance evidence queryable (B6 + Conformity Center B2b).
6. **Isolare i tenant** — org-scoping invariant completa (B9 — prerequisito
   bloccante per FERPA/multi-tenant SaaS).
7. **Delta per framework** — consent flows, restriction/object flags, GPC,
   SPI classification, correction propagation, disclosure purpose log,
   disposal enforcement, communications protection (D1–D9).

Reference standard naturale scoperta nel censimento 2026-12-18:
**ISO/IEC 27555:2021** — linee guida sulla cancellazione dei dati personali
(terminologia armonizzata, deletion rules, documentazione, ruoli). Edition 2
in FDIS al 2026-11-06: usare come vocabolario/design reference per B4,
citando lo stato di revisione. Non è una certificazione, è guidance.

## Parte B — Evidenza empirica dei meccanismi GIÀ esistenti (da non re-inventare)

Verificata nella lane compliance-pages il 2026-12-18. La TIC-1 di ogni
blocco la ri-verifica fresca — qui serve solo a non partire da zero.

### B.1 FLE / crypto-erasure (lane FLE — DIPENDENZA, mai duplicare)

- Wire guard fieldsecurity in `primebrick-v3-sdk/src/http/entity-router.ts`:
  list/get strappano i valori secured senza grant `fieldsecurity.{entity}.{column}.read`;
  export omette le colonne senza grant `.export`; read/export ortogonali.
- `@FieldSecured` applicato a dati reali: email/tax code CRM customer,
  indirizzi, contact values, consent IP/user-agent, secret provider/S3.
- M7 oblio GREEN (15/15 + 6/6): `customer.anonymize` end-to-end, erased =
  assenza fisica al decrypt seam, `anonymized_at` write-once audit-class,
  azione audit `ANONYMIZE` closed-enum con card CRITICAL, RAM-index eviction.
- Dottrina wire: ciphertext MAI sul wire; erased vs masked distinti dal dato
  `anonymized_at`, non da sentinel.
- `@OwnershipEdge` esiste in `entity-decorators.ts` (grafo ownership per
  cancellazione orchestrata) — consumer chain parte in B4.

### B.2 RBAC / audit / retention

- RBAC closed grammar con famiglia `fieldsecurity.{entity}.{column}.{read|export}`
  fail-closed: admin bypass NON onora fieldsecurity (FLE piece 8 ratificato).
- Audit trail con delta jsonb old/new; attribution frozen write-time
  (`changed_by_name`) — precedente "firma operativa sopravvive, dato persona
  cancellabile".
- Partizioni retention: 44 parent `*_audit` a 12 mesi + `ai.ai_conversations`
  a 6 mesi (censimento live in `feature-privacy-retention-matrix.md`);
  enforcement uniforme = scope B2 (in TIC, attesa PROCEED).
- Ownership-scoped AI conversations: `created_by` owner, escalation grant
  `ai.ai_conversation.{op}` (`primebrick-us-v3/ai/src/services/conversations.service.ts:77-96`);
  delete = cascade fisico atomico messaggi+conversazione (`:191-210`).

### B.3 Secret/config hygiene (completati)

- B1: api_key write-only FLE, sweep plaintext, export leak soppresso 195→0.
- B1.5: vault write-only surface, rotation fleet-wide, audit governance.

## Parte C — Delta verificati (il lavoro vero, per blocco)

Fonti: i quattro/sei readiness plans. La TIC-1 di ogni blocco ri-apre il
file e cita linee fresche — queste sono le coordinate di partenza.

### B3 data inventory machinery — gap
- Nessun catalogo data-category queryable; marcatura `personal_data` parziale
  (`analysis-gdpr-readiness.md` inventory machinery assente).
- `public.auth_events`: 13.130 righe plaintext IP/user-agent/username non
  governate fisicamente (censimento live retention-matrix).

### B4 erasure orchestration — gap
- `@OwnershipEdge` decorator esiste ma inutilizzato (zero consumer chain).
- Crypto-shredding operativo per campi secured FLE, ma non orchestrato come
  lifecycle di cancellazione cross-store del soggetto.
- Soft-delete ≠ erasure (binding: mai confondere).

### B5 DSR machinery core — gap (il cuore)
- GDPR: intake/verifica/orchestrazione/restriction/object flags/inventory
  assenti (`analysis-gdpr-readiness.md:208-230`).
- CCPA: 45-day SLA registry, verifica, cross-store export, deletion evidence,
  opt-out plumbing assenti (`analysis-ccpa-readiness.md:195-216`).
- CPRA: SPI classification, GPC middleware, correction workflow,
  communications protection, retention disclosure assenti
  (`analysis-cpra-readiness.md:180-201`).
- DSR machinery stimata ~90% condivisa GDPR↔CCPA — costruirla UNA volta.

### B6 audit integrity — gap
- Fire-and-forget audit write path + nessuna tamper-evidence verificabile
  (hash-chain/signing da progettare in TIC — verificare stato reale prima).

### B7 object-body encryption — gap
- Bytes storage (seaweedfs) non cifrati at-rest; KMS esiste come dipendenza.

### B8 session/security primitives — gap
- Idle-timeout automatic logoff assente (HIPAA-blocking).
- MFA esiste ma opt-in per-route: nessuna MFA-assurance floor a livello
  sessione (`analysis-glba-readiness.md` design declarative brick security
  profile proposto — da TIC).
- Break-glass emergency access assente; MFA step-up middleware esiste come base.

### B9 tenant isolation — gap (gigante architetturale)
- Org-scoping invariant non completa: blocking per FERPA e privacy-core
  (`analysis-ferpa-readiness.md` lo dichiara top blocker).
- TIC architetturale dedicata profonda — non aprirla prima del suo turno.

### D1–D9 framework deltas — dopo il core
- D1 consent completion: entity consents esiste ma zero flow scriventi/revoca.
- D2 restriction/object flags: assenti (GDPR Art. 18/21).
- D3 AI safeguards hook: human-in-the-loop per Art. 22 GDPR — la conferma
  utente dell'agentic loop ESISTE già come meccanismo (lane AI); il hook
  compliance va progettato sopra, mai duplicato.
- D4 GPC middleware (CPRA).
- D5 SPI classification + limit hook (CPRA).
- D6 correction propagation cross-store.
- D7 disclosure purpose log con scopo/destinatario (HIPAA/FERPA).
- D8 disposal enforcement ≤2yr per categoria (GLBA).
- D9 communications protection: AI messages + sender_log plaintext
  (encryption/retention — CPRA/HIPAA). Nota: redaction LLM input esiste ma
  opt-in e off di default — decisione di posture nella TIC di D9.

## Parte D — Vincoli di coordinamento (binding, mai violare)

1. **Lane FLE attiva**: tutto ciò che è oblio/custodia/KMS/fieldsecurity è
   suo. Questo piano CONSUMA i suoi risultati come dipendenze. Se serve un
   cambio in quel territorio → lo si chiede all'utente, mai lo si fa in
   questa lane.
2. **B2 retention-matrix in volo**: non riaprire il suo scope; D8/D9 la
   consumano.
3. **Conformity Center (B2b)**: prodotto futuro che renderà l'evidenza
   visibile — il registry DSR/evidence di B5 deve essere progettato per
   essere queryable dal Conformity Center, ma senza implementarlo qui.
4. **Lane website-compliance-pages**: racconterà questi meccanismi secondo
   la dottrina verità — tutto ciò che questo piano chiude diventa
   automaticamente "VERO" per il sito; ciò che è solo pianificato qui è
   "in roadmap → assunto per vero" per la dottrina ratificata.
5. Un blocco alla volta. Ordine proposto (riordinabile dall'utente con una
   parola): **B3 → B4 → B5 → B6 → B8 → B7 → B9**, poi D-blocks per framework
   in ordine GDPR-deltas → CPRA-deltas → HIPAA/FERPA/GLBA-deltas.

## Parte E — Acceptance criteria del cerchio chiuso (target, da raffinare in TIC)

Il cerchio è chiuso quando, sullo stack reale:

1. Un operatore può chiedere al sistema "quali dati personali hai sul
   soggetto X" e ottiene una risposta queryable completa cross-store (B3+B5).
2. Una richiesta di cancellazione produce oblio orchestrato cross-store con
   evidenza: cosa è stato cancellato, dove, quando, da chi — audit integrity
   verificabile (B4+B5+B6).
3. Una richiesta di export produce un bundle completo machine-readable nel
   rispetto dei vincoli fieldsecurity del richiedente (B5).
4. Ogni dato personale ha retention dichiarata e enforced per categoria (B2+D8).
5. Backup contiene solo ciphertext per i campi secured — verificato come
   proprietà fisica, non come policy (ereditato FLE, esteso a objects B7).
6. Session security: idle-timeout, MFA floor, break-glass auditato (B8).
7. Tenant isolation è invariante enforced, non convenzione (B9).
8. I delta framework (D1–D9) chiudono le specifiche GDPR/CPRA/HIPAA/FERPA/GLBA.

---

> **Lifecycle rules**: plans live here; only fully-done plans move to
> `COMPLETED/` (one-way archive — nothing inside is ever revisited).
> Drift (unresolved tasks/notes) MUST be re-homed to an open plan before
> archiving. See `PLAN-CONVENTIONS.md` — it is the normative doc.
