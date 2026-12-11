# Feature — Field-Level Encryption + Field Security (FLE) — "the definitive field security approach"

# ⚠️ TURN PROTOCOL — READ THIS BLOCK EVERY TURN. IT IS THE WORKFLOW.

Canonical source re-read every turn: `primebrick-be-v3/docs/ai/workflow.md`
(identical today in `primebrick-dal-v3`, `primebrick-us-v3`, `primebrick-v3-sdk`;
the FE copy differs — re-read the touched repo before TOC). This block is the
plan-local operative summary, never a replacement for the canonical read.

Every turn, in this order, NO EXCEPTIONS:
1. Re-read this whole plan + canonical workflow. `RIPRENDERE` = re-orientation
   and quick summary only; by itself it never authorizes branch/file/test/commit/
   push or implementation work. Execution requires explicit `PROCEED`
   (`workflow.md:17-33`).
2. Fill in DOC RECEIPTS below before any action (cite doc:line) — docs first,
   code second; doubts resolve docs → user, never guess (`workflow.md:35-82`).
3. State of the world = VERIFICATION LEDGER + fresh empirical state, never memory.
4. TIC is empirical and completes before TOC: probes/tests/web research/
   simulations/live-stack queries are MANDATORY whenever a question is open;
   censuses, pseudo-code, and final persistent specs belong to TIC. Writing
   "verify in TOC" is a protocol violation (`workflow.md:102-137`).
5. TOC transcribes the approved plan: zero analysis; anomaly/drift → STOP →
   report/user; every TOC ends with the definitive persistent GREEN spec +
   end-user proof on the real stack (browser/HTTP/DB), never mechanism proxies
   (`workflow.md:139-150,153-166`).
6. Execute only the declared scope. Output waits ≤30s. Beyond that = anomaly,
   not "still running". Anomaly → STOP → report, max 2 retries.
7. Gitflow gate: audit before repo operations; every governed commit is pushed
   immediately; never stage parallel-session files (`workflow.md:168-178`).
8. Before closing: write verdict + ledger + next step into the plan; update the
   task table with commit hashes or exact residual (`workflow.md:180-195,220-232`).
9. Prova del 9: every state claim carries `file:line` — if you cannot cite it,
   you did not verify it, it is an assumption.

## 🔁 RETURN-TO REMINDER — OBBLIGATORIO, NON NEGOZIABILE

> **Quando questo piano è 🟢 DONE si torna IMMEDIATAMENTE alla wave website
> sospesa in `feature-website-content-review.md` (sezione "🔴 WAVE 2 SOSPESA —
> BLOCKER field-security")**: lo stato esatto di ripresa è ledgerato lì
> (census verdicts completato, findings ratificati in direzione, domande aperte).
> NON SI LASCIA INDIETRO NESSUNO — la chiusura di questo piano INCLUDE lo
> sblocco di quella wave: il claim field-security (draft verbatim utente sotto)
> diventa copy vero solo perché questo piano lo ha reso vero.
> Il piano CRM `crm-customer-model-local-address.md` step 8/9/10 viene
> assorbito qui: completato questo, là si marca lo step coperto (mai doppio lavoro).

## 📣 USER COPY DRAFT — VERBATIM, DA NON PERDERE (2026-12-11)

> "Field-Security Included (for real!), the definetive field secuirty approach,
> that doesn't care just SECURITY but EVEN GDPR, assuring that sensitive fields
> (field secured by definition) never survive on backup and never will be
> exposed if RBAC doesn't allow it, and all this without loose performance
> thanks cache technique that never keep sensiteve plain data on disk, but
> only in memory!"

Vincoli utente: prosa sistemabile, formato anche a elenco, **zero perdita dei
concetti** — (1) included/for-real, (2) security AND GDPR insieme, (3) mai
sopravvive nei backup, (4) mai esposto se RBAC non lo abilita, (5) zero perdita
di performance grazie a cache in-memory, (6) plaintext mai su disk.
Placement: "se vuoi nella home, vedi tu" — delega all'agente con vincolo
leggibilità-neighborhood (guardare il vicinato prima di decidere la forma).
**La copy finale si scrive nella wave website al ritorno — non in questo piano.**
Nota utente: "dallo per scontato (è una mezza verità, tra 2 giorni è su)" —
la pubblicazione del claim resta comunque vincolata alla prova end-to-end di
questo piano (M10): la mezza verità diventa verità prima che il sito la dica.

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| crm-customer-model-local-address.md:289-356 | design canon FLE: vertical split `<entity>_pii` ext + `_pii_hot` RAM-tablespace, TWO tiers only (`encrypted`, `encrypted+hot`), no approximate/blind indexes (user veto: deterministic only), decrypt-in-projection tier documentato ma non v1 | M1-M5 transcribe this — mai riprogettare |
| crm-customer-model-local-address.md:385-406 | anonymize = crypto-shredding: DEK per subject AES-256-GCM, KEK outside DB, wrapped DEKs in `crypto_keys` table, self-describing ciphertext `enc:v1:<subject>:<b64>` → `[[erased]]` sentinel senza update, destroy DEK + DELETE hot rows immediato, step-up MFA + permission + audit, NIST SP 800-57 | M7 |
| crm-customer-model-local-address.md:367-374 | three-layer vocabulary NON conflated: `pii`=encryption at rest · field-security=role→field gated decrypt · anonymize=shred — one pipeline | vocabolario normativo del piano |
| crm-customer-model-local-address.md:315-336 | materialized view REJECTED as disk object — tmpfs/RAM tablespace è la versione corretta: plaintext mai su media persistente, rebuild at boot, dual-write write-path, dedicated PG role, honest exposure window documentata | M5 |
| crm-customer-model-local-address.md:357-365 | docs/website commitments già ratificati: ISO 20275 + NIST SP 800-57 on landing, dev-guide FLE, user-guide GDPR, honest limits documented | M10 + wave website ritorno |
| crm-customer-model-local-address.md:430-457 | execution order originale: step 8 = FLE infra "largest chunk, likely its own feature branch" — questo piano È quel branch; step 9 = field security; step 10 = docs+website | scope di questo piano |
| field-security-design.md (whole) | design masking role→field del 2026-11-03 — PARTE SUPERATA dalla direttiva utente 2026-12-11: no array `field_security` separato, la gate vive nei permission namespaces RBAC; restano validi B2/B3 (superfici da coprire, request-time mechanics) | M6 — riprogettare solo la where-the-flag-lives, riusare il resto |
| be-v3 AGENTS.md §RBAC Permission System | permission structure = closed grammar — la shape field-level DEVE rispettarla | M6 TIC verification |
| primebrick-be-v3/docs/ai/workflow.md:9-33 | workflow re-read every turn; `RIPRENDERE` ≠ `PROCEED`; re-orientation only until explicit PROCEED | governs this resume turn — the user-requested plan realignment is ledgered; probes/implementation wait for `PROCEED` |
| primebrick-be-v3/docs/ai/workflow.md:35-82 | doc deep-dive mandatory before TIC/TOC; docs → user doubt resolution, never guess | TIC task 1 must cite repo docs before implementation |
| primebrick-be-v3/docs/ai/workflow.md:102-166 | TIC empirical; censuses/pseudo-code/probe specs in TIC; TOC transcription; persistent final specs; definitive E2E on real stack | replaces the stale workflow summary at the top; M1+ specs must be canonical persistent files from first write |
| primebrick-be-v3/docs/ai/workflow.md:168-178 + primebrick-be-v3/docs/gitflow.md:4-61 | gitflow audit before repo ops, immediate push, one local work branch, raw close forbidden | governs every repo touch in this plan |
| primebrick-workspace/ai-plans/PLAN-CONVENTIONS.md:102-118 | update task table every session; commit plan changes; edit plans with file-edit tools because UTF-8 emojis | governs this workflow-realignment edit/commit |
| primebrick-dal-v3/docs/ai/dal-architecture.md:31-41 + 78-99 | entity metadata lives in WeakMap/decorators and produces persistence meta; SELECT SQL is one parameterized query-builder pipeline with identifier validation | M2/M4 insertion must extend metadata + query builder, never consumer raw SQL |
| primebrick-dal-v3/docs/ai/dal-architecture.md:183-189 | DAL grows by vertical query builders; there is no `dal.query()` escape hatch | pii ext/hot routing belongs inside dal-pg as a governed vertical capability |
| primebrick-dal-v3/docs/dev-guide/entities.mdx:13-34 + 200-260 | declarative enrichment never auto-creates columns; every column is declared; ColumnOptions/type resolution feed schema patches and served meta | `pii` must be column metadata/enrichment, while ext/hot physical columns/tables still need explicit schema generation design |
| primebrick-dal-v3/docs/dev-guide/entity-service.mdx:91-114 + 190-199 | EntityService owns list/get/create/update semantics; every write returns RETURNING row; deliberately has no permissions — authorization lives in router layer | FLE crypto can be DAL/service machinery, but RBAC field gating cannot be hidden inside DAL without a policy object passed from the router/BE boundary |
| primebrick-dal-v3/docs/dev-guide/schema-domain.mdx:8-38 + 52-69 | schemas are closed in OWNED_SCHEMAS, never env; primary schema mounts unpinned entities; migration first-boot guard | ext/hot tables must stay inside the owning service schema domain; tablespace is physical storage, not schema ownership |
| primebrick-dal-v3/docs/dev-guide/migrations.mdx:8-23 + 24-50 + 86-149 | signed ordered patches, immutable shipped SQL, first-boot guard; compare diffs entity declarations vs catalog; CLI compare/check/sign flow | crypto_keys/ext/hot DDL must ship as signed patches generated/compared through the governed migration path |
| primebrick-be-v3/docs/dev-guide/rbac.mdx:66-99 + 221-232 | SDK owns Permission registry/checkRbac/wildcards; new permissions follow closed `{scope}.{action}.{qualifier}` grammar enforced by convention test | D3 must propose a namespace that the existing convention test accepts or consciously extend the grammar with a persistent spec |
| primebrick-be-v3/docs/ai/entity-meta-schema.md:10-26 + 135-171 + 215-221 | EntityMeta/MetaColumn is a closed compile-time schema; unknown props rejected; search defaults derive from meta+DAL pg_type | `x_field_secured`/pii surfacing requires explicit MetaColumn schema extension; encrypted non-text search semantics must be deliberate |
| primebrick-be-v3/docs/dev-guide/entity-crud-pipeline.mdx:55-69 | read path is list-query parser → service.list → rows serialized; meta assembled from static meta + actions | M4/M6 end-user behavior must be enforced before rows leave this pipeline, not by FE hiding |
| primebrick-be-v3/docs/ai/controller-boundary.md:64-71 | services are transport-free; `ctx` carries actor, permissions, correlation id assembled by controller | field-security policy can cross the boundary as ctx/policy input without putting RBAC inside dal-pg |
| primebrick-be-v3/docs/ai/env-policy.md:7-10 + 35-46 | only DATABASE_URL in env; URLs/secrets/keys/feature flags belong in config_entries | KMS endpoint/credentials cannot become ad-hoc env vars; need config-entry design plus bootstrap-secret answer |
| primebrick-be-v3/docs/ai/db-patches.md:39-54 | entity drift → compare → sign → commit; patch+manifest+keys+snapshots together; dev key never in repo | M1/M2 patch artifacts must follow this exact chain |
| primebrick-v3-sdk/docs/dev-guide/client-shield-and-secrets.mdx:8-11 + 113-119 | internal trust is proof-of-possession; no secret travels; vault keys rotate with generation continuity | existing fabric vault is internal s2s key material, not the FLE KEK KMS; reuse discipline, not the same trust domain |
| primebrick-v3-sdk/docs/dev-guide/migrations.mdx:19-39 | createMicroservice runs dal-pg migrations before domain traffic; schemas injected from top-level OWNED_SCHEMAS | US consumers inherit whatever FLE schema machinery through the same boot path |
| primebrick-be-v3/docs/ai/dev-server.md:9-30 + 51-59 | never kill user-started processes; stack must survive; libs load from sibling src in dev watchers | probes must reuse the live stack and can rely on lib-src hot reload; no server restarts unless owned/anomaly |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-11 | grep encrypt/decrypt/cipher dal-v3+be-v3+us-v3+sdk src | implementation FLE = ZERO | solo: AES-256-GCM TOTP secrets (`be-v3/src/modules/auth/crypto-helpers.ts`), fabric NATS encryption + vault rotazione chiavi (`sdk/src/secrets/secret-vault.ts`), source-resealer job payloads | tutto da costruire — pre-TOC confermato |
| 2026-12-11 | grep secured/field_security/materializ tutti i repo | zero implementazione field-security | unico hit non-test: `sdk/src/http/openapi.ts:163` (commento generico) | — |
| 2026-12-11 | lettura crm plan + field-security-design | design canon COMPLETO e ratificato | sections citate nei receipts sopra | TIC gap analysis sotto |
| 2026-12-11 | fresh read canonical `docs/ai/workflow.md` + sha256 cross-repo | workflow canonical re-aligned | be/dal/us/sdk/ui sha256 `ac963d59e9ccfa80857441607e4df5571d84f41e995dd5fbe07bce307be36edd`; fe differs (`97e32561ef3ff34d8559ad0a55afe3aa62c32aff37905b2c44a60289b580c8e3`) — re-read touched repo before TOC | top protocol updated; `RIPRENDERE` is not execution |
| 2026-12-11 | `git status --short` + `gitflow audit` workspace/be/dal/sdk/fe/us/core | collision surface ledgered | all repos on `feature/nav-virtual-groups-red-specs`; dirty parallel-session files: workspace `ai-plans/ai-definitiva-cerebellum.md`; dal `docs/dev-guide/_extracted/api.json`; sdk `docs/dev-guide/_extracted/api.json`, `docs/dev-guide/api-reference.mdx`, untracked `src/cerebellum/`, `src/types/`; us job-handler generated docs + nav test; be/fe/core clean | path-scoped staging only; no branch op without user approval because one work branch is already open |
| 2026-12-11 | read `crm-customer-model-local-address.md:289-457` + `field-security-design.md:1-88` + `primebrick-be-v3/AGENTS.md:347-459` | TIC doc anchor refreshed | canon FLE/tiers/crypto-shredding confirmed; B1 array model superseded by user namespace directive; RBAC grammar is `{scope}.{action}.{qualifier}` with singular snake_case multi-segment scopes | after `PROCEED`: complete TIC probes D2/D3/D5 + DAL insertion-point census |

## Status: 🟠 WIP — Plan date: 2026-12-11 / created same day

| # | Task (detail level — one row per task, not per topic) | Status | When | Notes |
|---|--------------------------------------------------------|--------|------|-------|
| 1 | TIC — census crypto assets esistenti + doc deep-dive obbligatorio (dal entity-meta/write-path/read-path, be RBAC grammar, schema-diff patch-gen, docker PG tmpfs) | ⏳ not done | — | receipts obbligatori doc:line |
| 2 | TIC — chiudere le 6 open decisions con l'utente (sezione sotto) | ⏳ not done | — | mai indovinare |
| 3 | M1 — envelope crypto core: DEK/KEK machinery, `crypto_keys` table+patch, key cache in-memory, self-describing format `enc:v1:<subject>:<b64>`, `[[erased]]` sentinel render | ⏳ not done | — | casa: sdk o be — decisione D1 |
| 4 | M2 — entity-meta `pii` tier declaration su MetaColumn + census builder + schema-diff generazione patch ext/hot tables | ⏳ not done | — | vertical split canon |
| 5 | M3 — DAL write-path routing: ciphertext→ext, plaintext→hot dual-write in un flow; strip/403 write su campi non granted | ⏳ not done | — | |
| 6 | M4 — DAL read-path: app-decrypt per ruolo granted + query-plan join hot SOLO quando pii in projection/predicate | ⏳ not done | — | cost isolation è il trick performance |
| 7 | M5 — RAM tablespace provisioning (tmpfs nel container PG docker) + boot rebuild da ciphertext + resilience derived-only + dedicated PG role | ⏳ not done | — | Windows dev: PG è in docker — verificare /dev/shm nel container in TIC |
| 8 | M6 — field-security RBAC guard pre-response: permission namespace field-level nella closed grammar; masked/absent wire contract; `x_field_secured` in meta | ⏳ not done | — | direttiva utente: namespace, NON array separato |
| 9 | M7 — anonymize op: step-up MFA + permission + audit, destroy DEK + DELETE hot rows immediato, `[[erased]]` ovunque incl. backup | ⏳ not done | — | NIST SP 800-57 cryptographic sanitization |
| 10 | M8 — first consumer end-to-end: CRM customers pii columns (email/tax_code census dal plan CRM) + migration plaintext esistente | ⏳ not done | — | prova del 9 definitiva qui |
| 11 | M9 — FE contract: masked cells, locked editors, hint "insufficient field access" — un decorator condiviso, mai per-pagina | ⏳ not done | — | FE non decifra MAI — tutto precotto dal BE |
| 12 | M10 — docs (dev-guide FLE+meccanica, user-guide GDPR explainer, honest limits) + **RETURN-TO website wave** + ledger CRM plan step 8/9/10 assorbiti | ⏳ not done | — | vedi RETURN-TO REMINDER in testa |

<!-- Status values: ✅ done · ⏳ not done · ⏳ partial · 🚫 dropped. -->

---

## Part A — Perché questo piano esiste (2026-12-11)

L'utente ha richiesto un claim website su field-security+encryption. La verifica
empirica ha trovato **zero implementazione** ma **design completo ratificato**
nel piano CRM (step 8/9/10 mai partiti — pre-TOC). Decisione utente: **la
feature DEVE esistere — si costruisce ora**, la wave website è sospesa con
stato ledgerato, questo piano porta il reminder di ritorno. Il claim sarà vero
perché il codice lo rende vero — questa è la differenza con le fabrication
trovate nell'audit soc-team.

## Part B — Design canon: DOVE sta la verità di design (citations, never duplication)

Il design dettagliato NON viene riscritto qui — è già ratificato e questo piano
lo TRASCRIVE in TOC. Fonti normative in ordine:

1. **crm-customer-model-local-address.md:289-356** — storage layout, tiers,
   RAM-tablespace cache, cost isolation, honest exposure windows.
2. **crm-customer-model-local-address.md:385-406** — envelope encryption,
   crypto_keys, anonymize, costi onesti (µs/field decrypt + cached DEK;
   costo vero = RAM footprint + boot rebuild + KMS ops; bulk export caps).
3. **field-security-design.md Part B2/B3** — superfici da coprire per il
   masking (list/detail/write/search/filter/meta/events/audit) e request-time
   mechanics — la tabella superfici resta valida; la sola parte superata è
   B1 (where the flag lives): la direttiva utente 2026-12-11 è permission
   namespace, non array separato.
4. **User memory 2026-12-11** (input di design da verificare in TIC, mai
   assunto): decoratore opt-in su entity field; DAL autoriconosce al WRITE
   path, cifra, manda a PG cifrato; materializzazione PG-time della proiezione
   plain che vive in memory per costruzione; read-path JOIN+proiezione plain;
   GUARD pre-response verifica allowed; FE mai decifra — tutto precotto dal BE.
   **Questa memoria combacia 1:1 col design canon** — verifica in TIC, poi
   diventa specifica.

## Part C — Open decisions (utente decide — MAI indovinare)

| # | decisione | opzioni | esito |
|---|-----------|---------|-------|
| D1 | KEK v1 storage | ~~(a) env service secret~~ · **(b) KMS integrato subito** | ✅ **RATIFICATO (b) — KMS subito, utente 2026-12-11** — vedi Part G per il significato operativo completo |
| D2 | RAM tablespace in dev | PG gira in docker (be AGENTS.md) → `/dev/shm` esiste NEL CONTAINER anche su Windows host — verificare empiricamente in TIC; fallback documentato per PG nativi | TIC probe — docker tmpfs se confermato |
| D3 | permission namespace shape field-level | es. `<domain>.<entity>.field.<col>.read` dentro la closed grammar esistente — verificare la grammatica in TIC e proporre UNA forma | TIC — dipende dalla grammatica |
| D4 | primo consumer oltre customers | solo customers in v1 vs customers+contacts | customers solo — blast radius minimo, census canon già pronto |
| D5 | tier iniziale per colonna | il census CRM suggerisce email/tax_code — `encrypted` vs `encrypted+hot` per ciascuna | hot solo dove la UX cerca davvero frammenti — decidere col census in TIC |
| D6 | copy website pubblicata solo dopo M10? | ~~(b) pubblicare subito~~ | ✅ **RATIFICATO (a) — pubblicazione al ritorno della wave, dopo la prova** (utente: "D6 - ok al ritorno", 2026-12-11) |

## Part D — Rischi e honest-costs già noti (dal canon — non riscoprire)

- Boot rebuild cost = decrypt+load volume pii — misurabile, da documentare.
- RAM footprint hot table — sizing onesto nei docs.
- Live-DB exposure window: chi ha SELECT sul hot tablespace legge plaintext —
  mitigato da dedicated PG role; documentato, mai nascosto.
- Bulk export caps obbligatori.
- Backup story onesta: ciphertext-only nei backup è vero SOLO se il KEK vive
  fuori dal backup stesso — la catena custodia KEK va documentata nella
  user-guide (altrimenti è la prossima fabrication).
- `db_decrypt` tier: documentato come NON v1 — niente scope creep.

## Part E — Verification strategy (end-user, mai mechanism-proxies)

- Ogni M chiude con spec persistente nel repo competente + prova del 9 sullo
  stack reale (dev-server utente MAI toccato — porta 3001 be / 5173 fe).
- Prova del 9 definitiva (M8): scrivere un customer con email da FE →
  verificare in PG che `customers_pii` contiene ciphertext `enc:v1:…` e la
  colonna base NO → leggere da utente granted → plaintext → leggere da utente
  non-granted → masked/absent → `pg_dump` ispezionato a mano: zero plaintext →
  anonymize → `[[erased]]` ovunque, backup incluso. QUESTA è la prova che
  rende il claim website vero.
- Lezione permanente dalla wave website: mai testare il meccanismo al posto
  del risultato — la spec finale interroga PG e HTTP come farebbe un attacker
  e un auditor, non il DOM.

---

## Part F — Compliance ammunition (VERIFICATA 2026-12-11 — mai citare a memoria)

Ogni riferimento sotto è stato verificato su fonte primaria o autorevole in
questa sessione. Questa è la munizione per: il copy website (wave al ritorno),
la user-guide GDPR (M10), il dev-guide FLE (M10), e le risposte a SOC lead /
DPO / auditor. **Perché questa feature è forte: nessuna piattaforma della sua
classe copre questa intersezione — security e GDPR non sono due storie, sono
la stessa storia.**

### F.1 GDPR — la mappatura articolo per articolo

| riferimento | cosa dice | come FLE lo copre |
|---|---|---|
| **Art. 32(1)(a)** | "pseudonymisation and **encryption** of personal data" è la PRIMA misura tecnica esplicitamente nominata per la sicurezza del trattamento | FLE è encryption at rest field-level — la forma più granulare possibile della misura che il legislatore nomina per prima |
| **Art. 34(3)(a)** — il killer legale | la notifica agli interessati dopo un data breach **NON è richiesta** se i dati erano "resi inintellegibili" (es. cifrati) per chi non è autorizzato | backup/database esfiltrato = ciphertext → il breach del backup può non richiedere la notifica agli interessati. Per un DPO questo cambia la vita: la superficie di rischio reputazionale si riduce strutturalmente |
| **Art. 25 — privacy by design/by default** | protezione dati "fin dalla progettazione" e "per impostazione predefinita" | il tier `pii` è dichiarato nel metadata dell'entity — la protezione è una proprietà strutturale del modello dati, non un add-on operativo: questa È la definizione di by-design |
| **Art. 17 — diritto all'oblio: il paradosso dei backup RISOLTO** | l'interessato ha diritto alla cancellazione — ma nessuno può fisicamente cancellare righe dentro backup già scritti | crypto-shredding (destroy DEK): ogni ciphertext del subject — live rows, backup, repliche, log — diventa permanentemente illeggibile senza toccare nulla. È l'unica risposta ingegneristica nota al paradosso backup-vs-oblio |
| **Art. 5(1)(f)** — integrità e riservatezza | principio fondante | encryption + RBAC-gated decrypt |
| **Art. 5(1)(c)/(e)** — minimizzazione e limitazione della conservazione | principi | plaintext non esiste a rest: anche la conservazione "involontaria" (backup, snapshot, WAL) non conserva plaintext |
| **Art. 35 — DPIA** | valutazione d'impatto per trattamenti ad alto rischio | FLE è evidenza documentabile di misure state-of-the-art nella DPIA del cliente |
| **Recital 83** | encryption nominata esplicitamente come misura di mitigazione del rischio | — |
| **CGUE C-484/24 + art. 2220 c.c.** | base giuridica della frozen attribution (già verificata, canon in `gdpr-lifecycle-future-plan.md` + `website-landing-value-props.md:58-126`) | la storia GDPR completa = frozen attribution + retention auto-enforced + FLE/crypto-shredding — tre pezzi della STESSA narrativa, unirli nel copy al ritorno |

### F.2 NIS2 — verificato su eur-lex (CELEX:32022L2555) 2026-12-11

| riferimento | cosa dice | come FLE lo copre |
|---|---|---|
| **Art. 21(2)(h)** | "policies and procedures regarding the use of **cryptography** and, where appropriate, **encryption**" | FLE è l'implementazione: non una policy di carta ma enforcement strutturale |
| **Art. 21(2)(i)** | "human resources security, **access control** policies and asset management" | il gate RBAC field-level è access control alla granularità massima possibile |
| **Art. 21(2)(j)** | MFA | step-up MFA obbligatorio sull'operazione `anonymize` (già ratificato nel canon) — e lo step-up auth è già shipped nel prodotto |
| **Art. 21(2)(c)** | "business continuity, such as **backup management**" | la storia backup-ciphertext è compliance rilevante, non solo security |
| **Implementing Regulation (EU) 2024/2690 + ENISA Technical Implementation Guidance (giugno 2025), capitolo 9 CRYPTOGRAPHY** | per 21(2)(h) le entità DEVONO avere policy su: tipo/strength crypto, algoritmi approvati, **key management completo: generazione, storage, distribuzione, rotazione, distruzione** | il ciclo DEK/KEK + vault rotation + key destruction già progettato mappa 1:1 sull'evidence list ENISA — la compliance report dello scanner può citarlo file:line |

### F.3 ISO 27001:2022 Annex A — verificato su ISO/IEC 27002:2022 2026-12-11

| controllo | cosa copre | come FLE lo copre |
|---|---|---|
| **A.8.24 Use of cryptography** | regole d'uso della crittografia incluse le chiavi | envelope encryption documentata, key lifecycle, algoritmi fissi (AES-256-GCM) |
| **A.8.11 Data masking** — controllo NUOVO nel 2022 | masking dei dati sensibili in accordo alle policy di access control | il wire contract masked/absent del field-security guard è *esattamente* questo controllo — e gli auditor 2022+ lo cercano perché è nuovo |
| **A.8.10 Information deletion** — NUOVO 2022 | cancellazione sicura; la guidance ISO nomina esplicitamente la **cryptographic erasure** tra i metodi | crypto-shredding = cryptographic erasure per definizione |
| **A.8.12 Data leakage prevention** — NUOVO 2022 | prevenzione della fuga di dati | plaintext mai su disk, mai nei backup, mai nel payload se non granted |
| **A.8.13 Information backup** | protezione dei backup | backup = ciphertext-only |
| **A.5.15 / A.8.2 / A.8.3** | access control / privileged access / information access restriction | RBAC field-level gate + dedicated PG role per il hot tablespace |
| **A.8.15 / A.8.16** | logging / monitoring | anonymize audit trail con step-up — synergia con l'audit partitioning già shipped |

Nota: tre dei controlli coperti (A.8.10, A.8.11, A.8.12) sono **nuovi nel 2022** —
gli auditor li testano attivamente perché le organizzazioni non li hanno ancora
maturati. Questo è vendibile: "copriamo i controlli che gli altri non sanno
ancora implementare".

### F.4 OWASP + NIST

| riferimento | pertinenza |
|---|---|
| **OWASP Top 10 A02:2021 — Cryptographic Failures** | dati sensibili at-rest non cifrati sono IL failure canonico della categoria; FLE lo chiude a granularità di campo. NOTA TRASVERSALE: risponde anche all'incoerenza ASVS trovata nell'audit soc-team — la wave al ritorno usa questa mappatura onesta (Top 10 + controllo specifico), mai "ASVS L2" inventato |
| **NIST SP 800-57** — key management | già canon nel design (cited in crm plan:385-406) |
| **NIST SP 800-88 Rev.1 — Guidelines for Media Sanitization** | la sanitizzazione crittografica (cryptographic erase) è un metodo riconosciuto — crypto-shredding è la sua forma applicativa |
| **NIST SP 800-63B** | step-up auth su anonymize (già shipped, già claimato) |

### F.5 SEC OPS angle — la lettura da operations

- **Breach impact reduction**: exfiltrare il backup o il volume PG = ciphertext. Il costo dell'incidente crolla (e con esso l'obbligo di notifica, vedi Art. 34(3)(a)).
- **Insider threat**: il DBA con SELECT sul hot tablespace legge plaintext — mitigato da dedicated PG role; finestra documentata onestamente (mai nascosta — la trasparenza è parte della credibilità).
- **Separation of duties**: KEK fuori dal DB (KMS), DEK wrapped nel DB, hot tablespace ruolo dedicato — nessun singolo attore/compromissione espone tutto.
- **Forward secrecy esteso ai dati at rest**: il vault fabric già ruota+distrugge chiavi (shipped) — la stessa disciplina arriva sul dato.
- **Tamper evidence**: anonymize è audit-trailed + step-up gated — l'operazione più distruttiva è la più controllata.

### F.6 DPO angle — la lettura da privacy office

- Il paradosso backup-vs-oblio è IL problema classico che un DPO non sa risolvere: crypto-shredding è la prima risposta ingegneristica completa che può mettere in una DPIA.
- La storia "privacy-positive engineering" completa diventa: frozen attribution (audit senza sorveglianza) + retention auto-enforced + FLE + crypto-shredding — quattro pezzi, una narrativa sola: *la protezione è proprietà strutturale del dato, non promessa operativa*.
- Il claim utente verbatim è la sintesi corretta: "doesn't care just SECURITY but EVEN GDPR" — esattamente questa intersezione.

---

## Part G — D1 KMS-subito: significato operativo (spiegazione ratificata 2026-12-11)

**Cosa significa "KMS subito"** — la risposta data all'utente in chat, conservata
qui perché è il contratto di comprensione:

Envelope encryption = due livelli di chiavi. Le **DEK** (data encryption keys,
una per data subject) cifrano i dati; il **KEK** (key encryption key) cifra le
DEK. Le DEK wrapped vivono nel DB (`crypto_keys` table) — tanto sono inutili
senza il KEK. Il punto critico è **dove vive il KEK**:

- **Opzione env-secret (scartata)**: il KEK è una stringa in una variabile
  d'ambiente/deploy secret. Problema onesto: chi copia il backup E il file di
  configurazione ha tutto. Il master key è "in giro" nel sistema.
- **KMS subito (ratificato)**: il KEK **non esiste mai nell'applicazione** —
  vive dentro un servizio di key management esterno (HashiCorp Vault transit
  engine, o cloud KMS: AWS KMS / Azure Key Vault / GCP Cloud KMS). L'app fa
  solo chiamate API `wrap`/`unwrap`: il materiale del master key non transita
  mai, non è in env, non è nei config, non è nei backup, non è in memory oltre
  la singola operazione. Ruotare il KEK = operazione KMS-side. Revocare
  l'accesso = kill switch istantaneo di tutta la encryption chain.

**Cosa andremo a fare** (TIC task 1-2 lo verifica e chiude, poi M1 implementa):

1. **Interfaccia `KmsProvider`** (wrap/unwrap/rotate) nel codice — mai chiamate
   dirette a un vendor specifico, l'astrazione è il contratto.
2. **Primo provider reale**: HashiCorp Vault transit engine — è lo standard
   self-hosted (coerente con Primebrick self-hosted per i clienti); i cloud KMS
   diventano adapter futuri drop-in. Sub-decisione da verificare in TIC:
   costo operativo del dependency (docker-compose dev + deploy prod) —
   l'utente ha scelto KMS subito accettando questa complessità, la TIC
   quantifica onestamente il costo e lo ledgera.
3. **Dev story**: Vault in docker-compose dev (dev-mode ephemeral va bene SOLO
   in dev — mai in prod; documented honestly).
4. **KEK custody chain documentata nella user-guide** (M10) — senza questa la
   promessa "backups stay ciphertext" sarebbe la prossima fabrication: il
   backup è ciphertext solo se il KEK non viaggia col backup.

**Sub-decisioni aperte che la TIC deve chiudere (evidence, poi utente se serve)**:
- Vault dev-mode vs server-mode nel compose dev.
- Failover/degraded behavior: cosa succede al read-path se il KMS è down
  (cache DEK in-memory con TTL? circuit breaker? deny? — la risposta ha
  implicazioni security vs availability da pesare onestamente).
- Multi-tenancy della chiave: un KEK per deployment vs per-tenant.

---

## Part H — COLD-START per la sessione vergine (leggere SOLO questo per ripartire)

> La sessione che esegue questo piano è dedicata alla feature — la sessione
> website/astro resta separata e non va toccata. Questo blocco è
> l'orientamento completo: leggerlo per primo, sempre.

### H.1 Stato del mondo verificato (2026-12-11 — non ri-verificare)

- **Design canon COMPLETO e ratificato**: `crm-customer-model-local-address.md`
  linee 289-356 (storage/tiers/RAM-cache) + 385-406 (envelope/crypto-shredding)
  + 367-374 (vocabolario tre-layer) + 357-365 (docs commitments). **Non
  riprogettare — trascrivere.**
- **Implementazione attuale = ZERO** (census fatto, evidence nel verification
  ledger sopra). Tutto da costruire.
- **Decisioni ratificate**: D1=KMS subito (Part G), D6=copy al ritorno.
  Aperte: D2/D3/D5 da chiudere in TIC con evidence (probe obbligatori),
  D4=customers solo.
- **Il piano CRM resta aperto per i suoi altri step** — questo piano assorbe
  SOLO gli step 8/9/10; alla fine ledgerare là la copertura (mai duplicare).
- **Wave website sospesa** in `feature-website-content-review.md` sezione
  "🔴 WAVE 2 SOSPESA" — il RETURN-TO REMINDER in testa a questo piano è il
  contratto di ritorno.

### H.2 Repo coinvolti e vincoli operativi

| repo | perché | vincoli |
|---|---|---|
| `primebrick-dal-v3` | entity-meta `pii` tier, write-path routing, read-path decrypt, query-plan hot joins, schema-diff patch ext/hot | docs `docs/ai/*` canon — leggerle prima di toccare |
| `primebrick-be-v3` | crypto services, KMS provider, guard pre-response, anonymize endpoint, RBAC namespaces | AGENTS.md §RBAC closed grammar, config_entries standard |
| `primebrick-v3-sdk` | possibile casa del crypto core condiviso (decisione TIC) | architectural invariants in AGENTS.md — non indebolire |
| `primebrick-fe-v3` | masked cells, locked editors, `x_field_secured` rendering (M9 — ultimo) | FE non decifra MAI — tutto precotto dal BE |
| `primebrick-us-v3` | event payloads stripping masked fields (superficie B2 del design) | — |

### H.3 Regole che la sessione vergine NON deve violare

1. **Dev server MAI uccisi/riavviati** — be:3001, fe:5173, us:3003-3007 sono
   degli utente; si riusano via HMR. Leggere `docs/ai/dev-server.md` del repo
   toccato prima di qualunque cosa.
2. **Sessioni parallele attive su altri repo** (sdk licensing, arch-polyglot,
   questa stessa sessione website) — mai toccare file fuori scope; file
   untracked altrui MAI staggiati.
3. **Wrapper operativo obbligatorio** (l'utente lo incolla a ogni turno):
   receipts → spec RED end-user → implementazione → GREEN in sessione →
   prova del 9 sullo stack reale → ledger+commit+push. **Lezione permanente:
   la prova del 9 è ciò che vede l'utente/attacker/auditor (pg_dump ispezionato
   a mano, HTTP reale), MAI proxy di meccanismo.**
4. **Git flow per-repo**: leggere `.devin/rules/gitflow.md` / `docs/gitflow.md`
   del repo prima di qualunque operazione git; commit trailer obbligatorio.
5. **PG gira in docker** (be AGENTS.md §Postgres) — la probe D2 su `/dev/shm`
   va fatta DENTRO il container, non sull'host Windows.
6. **Domande aperte → l'utente decide, mai indovinare. Anomalia → STOP → report.**
7. **Piani lifecycle**: questo piano è il ledger of record — aggiornare la
   task table a ogni sessione; mai archiviare con drift irrisolto.

### H.4 Prime azioni della sessione vergine (in ordine)

1. Leggere questo piano per intero + il design canon citato (crm plan sezioni).
2. Riempire i DOC RECEIPTS con i doc:line dei repo toccati (TIC task 1):
   `dal-v3/docs/ai/*` (entity-meta, write-path, schema-diff), `be-v3/docs/ai/*`
   (RBAC permission grammar, controller-boundary), `sdk/docs/ai/*`.
3. Probe empirici TIC: (a) `/dev/shm` dentro il container PG; (b) permission
   grammar esistente → forma namespace field-level; (c) punto esatto del
   write/read path DAL dove il routing si innesta; (d) Vault docker dev-mode
   smoke test.
4. Portare le evidence all'utente per chiudere D2/D3/D5 se non auto-evidenti.
5. Poi spec RED di M1 → si parte.

---

> **Lifecycle rules**: plans live here; only fully-done plans move to
> `COMPLETED/` (one-way archive — nothing inside is ever revisited).
> Drift (unresolved tasks/notes) MUST be re-homed to an open plan before
> archiving. See `PLAN-CONVENTIONS.md` — it is the normative doc.
