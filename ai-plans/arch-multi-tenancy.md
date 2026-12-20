# Arch: Multi-tenancy / tenant isolation — org-scoping invariant enforced (esecutore del blocco B9 hyper-compliance)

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

> Nasce 2026-12-20 dalla decisione utente B nella lane visionary-deep-treatment:
> "prima il piano, poi la pagina" — il multi-tenancy diventa roadmap-verità formale.
> È il veicolo esecutivo del blocco **B9 tenant isolation** di `feature-privacy-hyper-compliance.md`
> (che lo chiama "il gigante architetturale — TIC architetturale dedicata profonda").
> Effetto collaterale vincolante: da oggi il multi-tenancy è roadmap-con-piano — raccontabile
> come ROADMAP, mai come capacità presente. La pagina visionary resta obbligata a non
> presentarlo come built-in finché non è shipped.

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| `primebrick-v3-sdk/src/auth/types.ts:56-60` | org_uuid = "the platform tenant key" — risolto dal BE al auth-time, propagato ai servizi downstream "for tenant scoping without cross-schema reads" | l'identità è GIÀ progettata per il tenant: il piano costruisce l'enforcement dati sopra un plumbing esistente, non da zero |
| `primebrick-be-v3/src/modules/auth/organization_entity.ts:1-20` | organizations = mirror Casdoor con uuid interno opaco, idp_code immutabile per sync | il modello organizzazione esiste — è l'ancora del tenant |
| `analysis-hipaa-readiness.md` | "Tenant isolation (multi-clinic) 🔴 non implementata — prerequisito assoluto: una clinica non deve mai leggere l'altra" | requisito normativo ereditato, mai rinegoziare |
| `analysis-hipaa-readiness.md` criterio test | "tenant A non può leggere record tenant B in nessuna rotta entity/storage/AI — HTTP test" | il criterio di accettazione end-user del piano — già scritto |
| `analysis-ferpa-readiness.md` | tenant isolation "insufficiente per separare scuole/distretti" — top blocker | secondo consumer normativo |
| `feature-privacy-hyper-compliance.md` B9 | "Org-scoping invariant non completa… TIC architetturale dedicata profonda" + punto 7 accettazione: "Tenant isolation è invariante enforced, non convenzione" | la forma del risultato: ENFORCED, mai disciplina |
| `analysis-privacy-compliance-us-regulations.md` P0 | "Correggere claims pubblici e docs GDPR/compliance prima di qualsiasi claim nuovo: multi-tenancy…" | la doc pubblica sovra-dichiara — debito di verità concorrente, la lane website lo consuma |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-20 03:00 | M1 prima evidenza strutturale | ✅ parziale | OWNED_SCHEMAS = [system, public, custom] closed-set immutabile in codice (be/db/owned-schemas.ts) — system primario per builtins+patch registry, business su public; il DAL delega a un layer repository (dal-v3/repository/repository.ts, 271KB) dove fluiscono le letture — MA la composizione query e distribuita tra operazioni entity, il punto-unico-per-il-filtro NON e ancora accertato: serve lettura dedicata del repository, non grep. Lezione: il linchpin del candidato 1 richiede analisi profonda, mai verdicto su frammenti | M1 continua: mappa composizione query nel repository |
| 2026-12-20 02:00 | census stato corrente identità/dati | ✅ done | vedi Part A — tenant key esiste nell'identità, zero enforcement dati | TIC candidati modelli |

## Status: 🟠 TIC APERTA — census completato, design candidati da verificare — Plan date: 2026-12-20 02:00 UTC / 03:00 CET

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| M1 | TIC design: candidati modello isolamento verificati contro la piattaforma reale (DAL, connection model, entities esistenti, jobs, exports, AI) — nessuna decisione a memoria | ⏳ | prossimi turni | Part B — ogni candidato misurato su costo/impatto/invariante |
| M2 | Presentazione candidati all'utente — decisione modello | ⏳ | post M1 | decisione utente vincolante |
| M3+ | Roadmap esecutiva per slice dopo la decisione | ⏳ | post M2 | — |

---

## Part A — Census stato corrente (verificato 2026-12-20, file:line)

### A.1 Cosa ESISTE già — il plumbing dell'identità è tenant-ready per design
- `org_uuid` risolto al auth-time dal BE e propagato negli header ai microservizi downstream
  (`sdk/auth/types.ts:56-60` — verbatim "the platform tenant key… downstream services consume it
  for tenant scoping"). Il commento lo dice esplicitamente: l'architettura dell'identità è stata
  DISEGNATA per questo lavoro — il tenant key viaggia già in ogni richiesta autenticata.
- organizations entity: mirror Casdoor con uuid interno opaco, mai ID esterni nei campi audit
  (`be/auth/organization_entity.ts`) — l'ancora tenant è un'entità pubblica auditabile.
- null per org-less users e system key — il caso zero-tenant è già nel contratto.

### A.2 Cosa NON esiste — l'enforcement dati è zero
- **zero org_uuid in dal-v3** (grep census — nessuna colonna, nessun filtro, nessuna invariante)
- **zero org_uuid nelle entità business** (solo proxy-service e organizations.service lo toccano,
  per orchestrazione auth — non per scoping dati)
- nessuna invariante cross-org in nessuna rotta: entity, storage, AI — il criterio di fallimento
  è totalmente aperto oggi
- ConfigTable/impostazioni per-tenant: il sistema IConfig esiste ma è config di microservizio,
  non tenant-scoped

### A.3 Il debito di verità concorrente (mai dimenticare)
- docs pubbliche (`primebrick-v3-docs/pages/getting-started/gdpr-data-protection.mdx`) dichiarano
  "isolamento tenant DAL totale" — fabbricazione pubblica ledgered in analysis-privacy-compliance
- pagina visionary: "Built-in logical and physical tenant isolation" — KO nella forma presente
- entrambi i debiti si chiudono quando questo piano è shipped — fino ad allora la forma copy
  ammissibile è SOLO roadmap-esplicita (mai presente)

### A.4 I consumatori normativi (requisiti ereditati, mai rinegoziare)
- HIPAA: multi-clinic — una clinica non deve mai leggere l'altra, prerequisito assoluto
- FERPA: separazione scuole/distretti — top blocker
- GLBA/CCPA: privacy-core condiviso (tenant isolation dentro il cerchio)
- la pagina visionary SaaS: il consumer commerciale — multi-tenant è il climax narrativo

## Part B — Candidati modello di isolamento (ipotesi TIC — da verificare, MAI decidere a memoria)

Ogni candidato va misurato contro: costo implementazione, impatto su machinery esistente
(audit append-only, FLE/crypto, RBAC field-level, jobs/chancellor, exports, AI cerebellum,
backup/restore, degraded-boot drill), migrazione dei deployment esistenti, forza dell'invariante.

### Candidato 1 — Row-level org scoping enforced dal DAL (logical isolation by construction)
org_uuid colonna sulle entità tenant-owned + filtro automatico DAL costruzione-level (stesso
pattern dell'audit TX-bound: il filtro è proprietà fisica della query, mai disciplina del caller).
Il DAL conosce già il contesto attore — il filtro diverrebbe non-disattivabile come lo stripping FLE.
Costo stimato: medio. Invariante: applicativa. Migrazione: backfill org_uuid + indici.

### Candidato 2 — PostgreSQL Row-Level Security (RLS)
Policy DB-level per tabella tenant. Invariante: database — la più forte a parità di schema condiviso.
Tensione verificabile in TIC: il connection model del DAL (pooling, utente applicativo unico?)
potrebbe richiedere per-request role switching — verificare come dal.ts gestisce le connessioni
prima di valutare. Costo stimato: medio-alto, impatto operativo da misurare.

### Candidato 3 — Schema-per-tenant (physical-lite)
Schema Postgres dedicato per tenant, migration fanout. Isolamento fisico parziale.
Costo: alto (migrations multiply), benefit: physical separation vera per tier enterprise.
Ipotesi: non come default — come tier enterprise sopra il logical.

### Candidato 4 — Database-per-tenant (physical-full)
Isolamento massimo, esplosione operativa. Ipotesi: fuori scope v1 — da valutare solo come
traiettoria enterprise.

### Ipotesi di lavoro (da validare in M1, NON una decisione)
Candidato 1 come invariante universale by-construction + candidato 3 come percorso enterprise
opzionale — combina "logical AND physical" che è esattamente il vocabolario della promessa.
La decisione è dell'utente dopo la verifica TIC.

## Part C — Domande che la TIC M1 deve chiudere con evidenza (mai indovinare)

1. Come il DAL compone le query oggi: esiste UN punto di composizione dove il filtro org
   diventa costruzione-level? (stesso metodo del census stripSecured — UN solo punto al confine)
2. Il connection model: pooling condiviso o per-richiesta? (determina la fattibilità RLS)
3. Quali entità sono tenant-owned vs platform-shared? Il censimento delle entità esistenti
   per schema (system/public/custom da owned-schemas.ts) — la matrice va costruita.
4. Come audit/FLE/RBAC/jobs/exports/cerebellum interagiscono con lo scoping: ognuno va
   censito per collisione (es. il chancellor system jobs girano cross-tenant per costruzione?)
5. La migrazione: deployment esistenti single-tenant — il backfill è identità-org singola
   o il caso zero-tenant resta? (il contratto auth già prevede null)
6. Casdoor multi-org: la sincronizzazione organizations copre già N organizzazioni o è
   single-org di fatto oggi? (determina se il provisioning tenant va costruito)

## Part D — Criterio di accettazione finale (ereditato verbatim dalle analysis, mai annacquare)

**"tenant A non può leggere record tenant B in nessuna rotta entity/storage/AI"** — HTTP test
reale, più: invariante enforced (non convenzione — punto 7 hyper-compliance), nessuna rotta
privilegiata non-auditata eccetto system esplicito, la prova del 9 è il test cross-org che
FALLISCE prima della implementazione e passa dopo.
