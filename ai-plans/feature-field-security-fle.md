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
| primebrick-be-v3/docs/ai/workflow.md:9-33 | workflow re-read every turn; `PROCEED` unlocks execution, doubts resolve docs→user | turno corrente: proseguo la SUPER TIC FLE solo sul punto aperto esplicito, senza implementazione |
| primebrick-be-v3/AGENTS.md:347-375 | RBAC wildcard registry, closed grammar `{scope}.{action}.{qualifier}`, admin bypass attuale | Q8.6 deve restare dentro la grammar e dentro il boundary ratificato `fieldsecurity.*`, senza special-case nel matcher |
| primebrick-be-v3/AGENTS.md:392-410 | `meta.actions` è derivato dalle route e il FE renderizza subject to per-user permissions | la parte FE della query-oracle usa architettura esistente, non una nuova convenzione |
| primebrick-be-v3/docs/dev-guide/entity-crud-pipeline.mdx:55-69 | read path unico: query parser → service.list → rows; filtri/search/sort arrivano dalla list-query | il gate fieldsecurity sul query-path appartiene a questo funnel, non a una pipeline parallela |
| primebrick-v3-sdk/src/http/entity-router.ts:721-730 | `/list` esegue parse bracket-query, validator opzionale, poi `service.list(q)` | il permission enforcement deve avvenire prima/dentro il funnel service, mai solo nel FE |
| primebrick-dal-v3/src/entity/entity-service.ts:941-964,1009-1018,1056-1061,1141-1158 | sort/search/filter hanno già gate fail-closed su chiavi invalide; list execution usa quei filtri e ordering | la decisione query-oracle estende lo stesso principio fail-closed ai permessi field-level |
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
| crm-customer-model-local-address.md:385-406 (re-read M1 turn) | crypto_keys shape canonica: `(subject_id, wrapped_dek, destroyed_at)`; AES-256-GCM application layer (never pgcrypto, never client-side); self-describing `enc:v1:<subject>:<b64>`; declaration `pii` on MetaColumn feeds census; destroy DEK + DELETE hot rows, step-up MFA, NIST SP 800-57 | M1 implementa ESATTAMENTE queste forme — crypto_keys columns verbatim, destroy = NULL wrapped_dek + stamp destroyed_at (row = evidence of destruction, key material gone; "NOT tombstone" si riferisce al dato business, non alla riga chiave) |
| sdk/src/nats/message-envelope.ts:1-33 + __tests__/message-envelope.test.ts | AES-256-GCM idioms già in produzione: iv 12B random, tag 16B, base64url wire, integrity violation typed error, "wire format is opaque" test pattern | M1 riusa gli stessi idiomi crypto per seal/open dei field values |
| sdk/src/nats/message-key-provider.ts:44-60 | port injection pattern: `MessageKeyMaterialReader` — "the provider never owns the connection, only the derivation and the cache" | CryptoKeyStore segue lo stesso pattern: query executor port iniettato, sdk mai dipende da pg (verificato: pg NON è dependency sdk, ERR_MODULE_NOT_FOUND) |
| sdk/src/nats/__tests__/dedupe-redelivery.live.test.ts:1-30 | live test convention: skip-guard sullo stack dev reale, mai mock — "the spec is a live proof, not a unit test" | la spec M1 è live proof contro Vault dev + PG dev reali con skip-guard |
| sdk/vitest.config.ts + package.json | vitest 4.1.10, oxc legacy decorators, `src/**/*.test.ts` include, `pnpm test` = check:standards + vitest run; fixed versions mandatory | spec persistente in `src/crypto/__tests__/`, pg aggiunto come devDependency pinnata (solo test wiring — mai runtime dep) |
| sdk AGENTS.md architectural invariants | route factory closed set, NATS queue groups, hot-reload dedupe — crypto module non tocca nessuna di queste | M1 è additivo puro in sdk, zero invarianti coinvolte |
| primebrick-be-v3/docs/dev-guide/rbac.mdx:66-99 + 221-232 | SDK owns Permission registry/checkRbac/wildcards; new permissions follow closed `{scope}.{action}.{qualifier}` grammar enforced by convention test | D3 must propose a namespace that the existing convention test accepts or consciously extend the grammar with a persistent spec |
| primebrick-be-v3/docs/ai/entity-meta-schema.md:10-26 + 135-171 + 215-221 | EntityMeta/MetaColumn is a closed compile-time schema; unknown props rejected; search defaults derive from meta+DAL pg_type | `x_field_secured`/pii surfacing requires explicit MetaColumn schema extension; encrypted non-text search semantics must be deliberate |
| primebrick-be-v3/docs/dev-guide/entity-crud-pipeline.mdx:55-69 | read path is list-query parser → service.list → rows serialized; meta assembled from static meta + actions | M4/M6 end-user behavior must be enforced before rows leave this pipeline, not by FE hiding |
| primebrick-be-v3/docs/ai/controller-boundary.md:64-71 | services are transport-free; `ctx` carries actor, permissions, correlation id assembled by controller | field-security policy can cross the boundary as ctx/policy input without putting RBAC inside dal-pg |
| primebrick-be-v3/docs/ai/env-policy.md:7-10 + 35-46 | only DATABASE_URL in env; URLs/secrets/keys/feature flags belong in config_entries | KMS endpoint/credentials cannot become ad-hoc env vars; need config-entry design plus bootstrap-secret answer |
| primebrick-be-v3/docs/ai/db-patches.md:39-54 | entity drift → compare → sign → commit; patch+manifest+keys+snapshots together; dev key never in repo | M1/M2 patch artifacts must follow this exact chain |
| primebrick-v3-sdk/docs/dev-guide/client-shield-and-secrets.mdx:8-11 + 113-119 | internal trust is proof-of-possession; no secret travels; vault keys rotate with generation continuity | existing fabric vault is internal s2s key material, not the FLE KEK KMS; reuse discipline, not the same trust domain |
| primebrick-v3-sdk/docs/dev-guide/migrations.mdx:19-39 | createMicroservice runs dal-pg migrations before domain traffic; schemas injected from top-level OWNED_SCHEMAS | US consumers inherit whatever FLE schema machinery through the same boot path |
| primebrick-be-v3/docs/ai/dev-server.md:9-30 + 51-59 | never kill user-started processes; stack must survive; libs load from sibling src in dev watchers | probes must reuse the live stack and can rely on lib-src hot reload; no server restarts unless owned/anomaly |
| primebrick-dal-v3/docs/dev-guide/repository.mdx:143-164 + 186-229 | writes return `RETURNING *`; `add` auto-fills audit fields; `update` resolves identity from payload and rejects illegal selectors pre-SQL | piece 4 evidence must trace the governed single-row funnels exactly — no consumer-side crypto bypass |
| primebrick-dal-v3/docs/dev-guide/repository.mdx:299-369 + primebrick-dal-v3/docs/ai/dal-conventions.md:51-65 | every `*Many` write uses atomic TEMP TABLE strategy inside one transaction; failures roll back all rows | bulk FLE crypto must happen app-side before rows enter temp tables, preserving set-based atomicity |
| primebrick-dal-v3/docs/dev-guide/connections.mdx:134-157 + 158-185 | `dal.transaction` gives only tx-scoped Repository; deferred transaction compiles one data-modifying CTE but cannot branch on intermediate DB results | dual-write cold/hot seam must choose the transactional primitive consciously; conditional crypto logic cannot hide inside a deferred CTE chain |
| primebrick-dal-v3/docs/dev-guide/clone.mdx:27-43 | clone copies all non-excluded fields verbatim after identity/audit/delete resets, then inserts `RETURNING *` | piece 4 must intercept clone before insert for open+re-seal under the clone record key |
| primebrick-v3-core/docs/dev-guide/overview.mdx:19-24 + primebrick-v3-core/package.json:97-100 | core is env-neutral/no DOM/no Node; package deps verified as `@primebrick/decimal` + `json-bigint` | pure seal/open primitives may live in core only if they use env-neutral crypto and never `node:crypto`; doc gap: overview still says “single runtime dependency” while AGENTS/package prove two |
| primebrick-dal-v3/docs/ai/enforcement-over-verification.md:1-27 + primebrick-v3-core/docs/ai/enforcement-over-verification.md:1-27 | enforcement belongs at construction/registration/lint/compile time; tests are second net | write-path encryption must be unavoidable inside the mandatory write funnel or declaration-resolution machinery, never a consumer discipline check |
| primebrick-dal-v3/docs/ai/dal-architecture.md:100-116 + primebrick-dal-v3/docs/dev-guide/column-types.mdx:227-248 | outgoing JS→PG conversion is metadata/value-shape driven; one column declaration feeds schema/meta/query/ext-json/pg-param conversion | piece 4 evidence must distinguish logical plaintext→ciphertext transformation from later PG wire serialization |
| primebrick-be-v3/docs/ai/workflow.md:9-33 (re-read piece-9 evidence turn 2026-12-15) | RIPRENDERE ≠ PROCEED; TIC empirico obbligatorio, mai deferring a TOC | turno corrente: evidence pass piece 9 eseguito su `procedi` — studio, zero implementazione, question map in decisione utente |
| primebrick-v3-sdk/src/auth/mfa-step-up.ts:1-113 + primebrick-be-v3/src/controllers/http/auth/auth-mfa.router.ts:94-177 | step-up machinery completo: spec `{action,target_resource}`, token single-use in `public.mfa_action_authorizations`, consume via NATS `auth.mfa.consume`, user-bound, denial uniforme 403+`mfa_step_up_required` | l'oblio riusa infrastruttura esistente — zero invention; costo onesto: primo consumer US, consume route deve vivere |
| primebrick-v3-sdk/src/http/entity-router.ts:123-138,244-246,680-694 | EntityAction closed union 14 membri; guards hook pre-service-call; construction-check duplicate/clonable "fail at construction" | anatomia anonymize: stessa dottrina closed-set + construction-derived dalla presenza di `@FieldSecured` |
| primebrick-dal-v3/src/types/types.ts:290-339 + primebrick-dal-v3/src/repository/repository.ts:4699-4722 | AuditPort dichiarato fire-and-forget nel contratto; AuditAction closed enum con CLONE precedente business-action; MA deleteMany scrive audit in-tx atomico | tensione atomicity scoperta → Q9.2; ANONYMIZE = estensione closed-set come CLONE |
| primebrick-be-v3/src/db/entity-audit-port.ts:66-71 | action gate chiuso per real-time entity-changed markers: solo UPDATE/SOFT_DELETE/RESTORE/HARD_DELETE | ANONYMIZE deve entrare nel gate o la propagation real-time non parte — estensione meccanica obbligata |
| primebrick-fe-v3/src/lib/composables/useMfaStepUp.svelte.ts:67-110 + primebrick-fe-v3/src/e2e/entity-crud-lifecycle.spec.ts:365-368 | composable step-up esistente cancel-safe integrato in use-entity-op; debito B9 ledgered: step-up mai wired su route US | FE oblio riusa la macchina così com'è; l'oblio sarebbe il primo consumer US di assertMfaStepUp |
| primebrick-be-v3/docs/ai/workflow.md:9-33 + 102-166 (re-read piece-13 opening 2026-12-15) | `PROCEED` è l'unlock; TIC empirico obbligatorio, TOC transcription, mai implementazione durante studio | turno corrente: piece 13 si apre dopo `procedi` come evidence+analysis SUPER TIC, zero implementazione prodotto |
| primebrick-dal-v3/docs/dev-guide/migrations.mdx:8-23 + 24-50 + 121-149 | migration engine signed/ordered/immutable per-schema, registry `primebrick_database_patches`, first-boot guard, CLI compare/check/sign | piece 13 evidence pass: rollout FLE deve transitare dai patch firmati e dalla boot machinery esistente, mai SQL side-channel |
| primebrick-dal-v3/docs/dev-guide/schema-domain.mdx:8-38 + 60-69 | `OWNED_SCHEMAS` chiuso in codice, primary schema, first-boot guard anti-bifurcation | crypto_keys/ext tables e waves devono rispettare schema sovereignty e ownership domain |
| primebrick-be-v3/docs/ai/db-patches.md:12-24 + 28-54 + 72-83 | patch mai editabili, SQL solo in `db-meta/patches`, entity drift → compare → sign → commit, mai hand-edit manifest/registry | vincolo operativo per patch FLE e migration waves; ogni backfill shipped deve essere patch/review-gated o temp manuale mai committed secondo classe |
| primebrick-dal-v3/src/schema-diff/emit-sql-patch.ts:1-13 + 141-149 + 161-219 | emitter entity-intent→SQL: safe/review/warn sections, CREATE TABLE nuove entity + audit table derivata, destructive mai emesso | evidence piece 13: capire se ext/crypto_keys possono nascere da entity snapshot o serve machinery custom/governed artifact |
| primebrick-dal-v3/src/cli/primebrick-db.ts:185-250 | compare scrive snapshot/diff, genera patch unsigned e refresh MANIFEST unsigned da signare | il rollout schema FLE eredita questa pipeline; manifest unsigned è stato intermedio mai deployabile |
| primebrick-dal-v3/src/migrations/engine.ts:321-433 + 445-565 | advisory lock, first-boot guard, manifest verification, immutability sha, review gate, tx/non-tx execution, failure stop ordering | ordering genesis-vs-schema-vs-data waves deve comporsi dentro queste garanzie, mai fuori |
| primebrick-be-v3/src/db/run-module-migrations.ts:1-10 + 32-75 | BE migrations first startup task before other table reads; BE resta remediation surface degraded; post-apply drift check | ordering production rollout BE-owned deve contare degraded/health come segnale operativo |
| primebrick-us-v3/docs/dev-guide/architecture.mdx:73-97 + 109-125 | boot SDK strict ordered; migrations per-service at boot prima del traffico; schema isolation; graceful shutdown | ordering microservice rollout: ogni owner service applica il proprio schema prima di servire traffico |
| primebrick-us-v3/scripts/deploy-service.mjs:1-24 + 87-116 + 129-186 + primebrick-us-v3/docker-templates/Dockerfile.microservice:1-26 + primebrick-us-v3/.github/workflows/build-docker.yml:97-123 | deploy artifact self-contained immutable-ish: build verificata, workspace deps pinned, vendored node_modules, db-meta/scripts/docs shipped, image tag version+latest, Terraform solo port mapping | evidence deploy piece 13: rollout waves viaggiano dentro immagini versionate che includono db-meta; niente mutation out-of-band del servizio deployato |
| primebrick-workspace/ai-plans/arch-service-tiering.md:27-35 + 43-45 + 73-105 | scale-to-zero/waker ratificato come piano futuro; migrations cost at cold start; waker sempre-on; adapter deployment target | KMS wake/scale-to-zero ordering va composto con rollout deploy senza inventare machinery fuori dal tiering ratificato |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-15 | piece 13 evidence pass completato: migration engine+schema-diff source read, Terraform/deploy census, CRM entity/data/audit metadata probes, vault/config-secret custody probes, job-handler architecture read | ⚠️ SUPERATO da errata | evidence raccolta shape-valid MA framing production-migration errato — vedi riga successiva | — |
| 2026-12-15 sera | ERRATA utente: Primebrick NON è in produzione — backfill/audit-legacy/custody-migration/backup evaporano; verify audit emit-time vs reason-companions entity-synthesis (emit-sql-patch.ts:186-215, reason-companions.ts, build-entity-snapshot.ts:90-93) | 🔄 piece 13 ridotto — unica fork residua F13.1 | sezione Piece 13 riscritta: F13.2-F13.7 evaporate ledgered con ragione fisica; ordering fresh-install derivato da ratifiche piece 11; unica fork architetturale vera = dove vive la derivazione degli artifact fisici FLE (schema-diff layer vs synthetic entity pipeline) | utente decide F13.1; poi contratto finale piece 13 + chiusura SUPER TIC → decisione TOC esplicita; zero implementazione |
| 2026-12-11 | grep encrypt/decrypt/cipher dal-v3+be-v3+us-v3+sdk src | implementation FLE = ZERO | solo: AES-256-GCM TOTP secrets (`be-v3/src/modules/auth/crypto-helpers.ts`), fabric NATS encryption + vault rotazione chiavi (`sdk/src/secrets/secret-vault.ts`), source-resealer job payloads | tutto da costruire — pre-TOC confermato |
| 2026-12-11 | grep secured/field_security/materializ tutti i repo | zero implementazione field-security | unico hit non-test: `sdk/src/http/openapi.ts:163` (commento generico) | — |
| 2026-12-11 | lettura crm plan + field-security-design | design canon COMPLETO e ratificato | sections citate nei receipts sopra | TIC gap analysis sotto |
| 2026-12-11 | fresh read canonical `docs/ai/workflow.md` + sha256 cross-repo | workflow canonical re-aligned | be/dal/us/sdk/ui sha256 `ac963d59e9ccfa80857441607e4df5571d84f41e995dd5fbe07bce307be36edd`; fe differs (`97e32561ef3ff34d8559ad0a55afe3aa62c32aff37905b2c44a60289b580c8e3`) — re-read touched repo before TOC | top protocol updated; `RIPRENDERE` is not execution |
| 2026-12-11 | `git status --short` + `gitflow audit` workspace/be/dal/sdk/fe/us/core | collision surface ledgered | all repos on `feature/nav-virtual-groups-red-specs`; dirty parallel-session files: workspace `ai-plans/ai-definitiva-cerebellum.md`; dal `docs/dev-guide/_extracted/api.json`; sdk `docs/dev-guide/_extracted/api.json`, `docs/dev-guide/api-reference.mdx`, untracked `src/cerebellum/`, `src/types/`; us job-handler generated docs + nav test; be/fe/core clean | path-scoped staging only; no branch op without user approval because one work branch is already open |
| 2026-12-11 | read `crm-customer-model-local-address.md:289-457` + `field-security-design.md:1-88` + `primebrick-be-v3/AGENTS.md:347-459` | TIC doc anchor refreshed | canon FLE/tiers/crypto-shredding confirmed; B1 array model superseded by user namespace directive; RBAC grammar is `{scope}.{action}.{qualifier}` with singular snake_case multi-segment scopes | after `PROCEED`: complete TIC probes D2/D3/D5 + DAL insertion-point census |
| 2026-12-11 | doc deep-dive dal/be/sdk (`docs/ai` + `docs/dev-guide` rows above) | TIC documentation census complete | governing constraints: DAL query builders are the only SQL growth path; entity metadata is closed/declarative; permissions are closed grammar; service ctx carries permissions; env vars are banned except DATABASE_URL; migrations are signed patches | probe phase started |
| 2026-12-11 | docker probe inside `primebrick-postgres-18`: `df /dev/shm`, mount, write test, `CREATE TABLESPACE` on `/dev/shm/pb_fle_probe`, insert/select/drop | ✅ D2 empirical probe PASS | container PG 18.4; `/dev/shm` is tmpfs `rw,nosuid,nodev,noexec,size=64M`; writable; `primebrick` role is superuser; table row readable from `/dev/shm/pb_fle_probe`; probe table+tablespace dropped and directory removed | M5 must provision/mount `/dev/shm` deliberately; 64M default is too small for real hot data |
| 2026-12-11 | static+probe validation of RBAC grammar (`sdk/src/auth/permissions.ts:495-525`, `be-v3/src/http/__tests__/rbac-convention.test.ts`) | ✅ D3 shape found inside existing grammar | `customer.field.display_name.read.single`, `crm.customer_contact.field.value.read.single`, `crm.local_address.field.street.read.single` all fit: scope `<entity>.field.<column>` + tail `read.single`; `<...>.read` and `<...>.reveal` do NOT fit | D3 closed below; wildcard family is `<entity>.field.*` |
| 2026-12-11 | DAL write/read insertion census (`repository.ts`, `entity-service.ts`, `query-builder.ts`) | ✅ insertion points identified | reads funnel through `buildSelectQuery` + `hydrateEntityRows`; `renderProjection` defaults all persisted columns; writes funnel through `Repository.add/update` single-statement SQL + RETURNING; `EntityService` routes list/get/create/update through those funnels and is intentionally permission-free | detailed pseudo-design in Part C.1 |
| 2026-12-11 | Vault smoke probe: ephemeral `hashicorp/vault:1.20.4` dev container, transit enable/key create/encrypt/decrypt/rotate/decrypt-old/encrypt-v2/tamper | ✅ KMS probe PASS | dev server unsealed; transit roundtrip OK; ciphertext versions `vault:v1`/`vault:v2`; old ciphertext decrypts after rotation; tampered ciphertext rejected 400; probe container stopped/removed | M1 can implement `VaultTransitKmsProvider`; prod/dev ops cost ledgered in Part C.2 |
| 2026-12-11 | CRM customer-model census (`us-v3/crm/src/domain/entities/*.ts`) | ⚠️ canon/example mismatch discovered | `customers` has no `email`/`tax_code`; current personal-data candidates live across customer aggregate: `customers.display_name`, `customer_accounts.company_name`, `customer_contacts.value`, `local_addresses` street/city/postcode/etc.; `customer_consents.ip/user_agent` are separate sensitive candidates | D5 cannot be honestly closed without user product decision — question prepared in Part C.3 |
| 2026-12-11 | TIC synthesis written into Part C.1/C.2/C.3 + H.1/H.4 refreshed | ✅ TIC analysis artifact complete | dependency split, per-schema `crypto_keys`, write/read insertion points, KMS scope/dev/prod behavior, bootstrap-credential conflict and user-only questions are now explicit in the plan | commit+push, then ask user only Part C.3 |
| 2026-12-11 | user review of the 4 C.3 questions + evidence re-verification (CRM list-configs, `core/src/entity-meta.ts:518` searchable-default, `sdk/src/nats/message-key-provider.ts` split-trust pattern, CRM entity classes) | ✅ TIC FULLY CLOSED — zero open decisions | census v1 derived from ratified CRM decisions (not an open choice); user's "always searchable because always rematerialized" model confirmed by evidence → ALL census fields `encrypted+hot`; DEK cache closed operation-scoped/no-TTL; bootstrap credential derived from D1 → platform-secret exception; kill-switch claim honestly corrected (revocation is not retroactive on RAM-resident hot plaintext) | commit+push, then M1 spec RED per workflow |
| 2026-12-12 | user ARCH directive + empirical census of existing crypto fabric pieces (`sdk/src/nats/message-envelope.ts` AES-256-GCM AEAD in production, `message-key-provider.ts` generation rotation+self-heal, `secrets/secret-vault.ts`, CRM consents seal) | ✅ directive ledgered — C.1.9 | "parte di cose già esistono e funzionano, vanno rese ARCH per tutti: decoratori, metadata, autowire" — M1 generalizza i meccanismi fabric provati in produzione in un servizio ARCH sdk consumato per autowire; mai crypto bespoke parallela; differenza trust model ledgerata (fleet-wide dual-control vs per-subject KMS-wrapped) | M1 explanation to user, poi spec RED persistente |
| 2026-12-12 | **ANOMALY STOP + FULL RESET — user rejection of M1 direction** | 🛑 SUPER TIC ordered | user verdict: la direzione Vault/Docker/KMS-esterno è stata eseguita senza mai mostrare la ARCH piece-by-piece; la domanda "se NATS va senza KMS esterno, perché FLE no" non ha mai ricevuto valutazione congiunta; scoperto `MESSAGE_KEY_PART_A` hardcoded nel repo (`message-key-provider.ts:32`) — il dual-control fabric protegge solo da backup-theft esterno; user orders: **FASE SUPER TIC — ogni singolo piece ARCH riesaminato un pezzo per turno e valutato INSIEME, RIFARE** — tutta l'esecuzione è FROZEN (M1 impl esiste ma non ratificata; container vault-dev in esecuzione; nessun altro milestone procede) | SUPER TIC piece 1 — in attesa di ratifica dell'inventario pezzi |
| 2026-12-12 | M1 TOC execution — wrapper completo: receipts → spec RED (`Cannot find module` onesto) → implementazione → GREEN → prova del 9 → ledger | ⏸️ M1 frozen — pending SUPER TIC re-ratification | spec persistente `primebrick-v3-sdk/src/crypto/__tests__/field-crypto.live.test.ts` **11/11 GREEN** su stack reale (Vault dev 1.20.4 + PG 18): opacity/roundtrip/at-rest-wrapped-only/cold-cache-unwrap/operation-scoped-cache-counting/KEK-rotation-backward-compat/tamper-reject/per-subject-keys/crypto-shredding-erased/passthrough/ensureReady-idempotent; `tsc --noEmit` clean; `check-standards` clean (raw-sql allowlist per `crypto/crypto-keys.ts` — stesso canale governance di `secrets/secret-vault.ts`, trasparente in commit); prova del 9 attacker-view stampata in sessione: ciphertext-only in PG, wrapped_dek `vault:v4:` (rotazioni accumulate nel dev — backward-compat dimostrata incidentalmente), tamper REJECTED, post-shred `wrapped_dek=null`+`destroyed_at` stampato+`[[erased]]`; temp script rimosso. Dev Vault persistente: `primebrick-be-v3/infra/docker-compose.vault.yml` (dev-mode ephemeral, loopback, token dev costante). Raffinamento ledgered: la patch firmata `crm.crypto_keys` arriva in M8 col consumer — la DDL canonica `cryptoKeysDdl()` è l'artefatto unico, spec e patch non possono drift-are | M2 — entity-meta `pii` tier + census builder + schema-diff ext/hot |
| 2026-12-12 | piece 2 analisi presentata + USER CORRECTION binding | 🔄 piece 2 in decisione | evidence ledgerate in Part I (census 4-tables-FK-anchored, clone verbatim-copy, crypto_keys shape review); user rebuke assorbita: FSE = feature generale X motivi (GDPR uno dei), oblio = meccanismo di DOMINIO CRM non piattaforma, granularità per-entity-record GIÀ decisa (customer record — vale per user_profile) — D2.1 chiusa dall'utente, D2.2 droppata come confusione agente, D2.4/2.5/2.6 owned-derivate; vere domande residue: D2.8 subject-resolution fork (aggregate-root vs per-row keys) + D2.3 clone policy + D2.7 inventario | utente decide D2.8/D2.3/D2.7 → piece 2 ratificato → piece 3 |
| 2026-12-12 | piece 2 round 2 — user rejection di entrambi i fork + synthesis direction | 🔄 piece 2 in ratifica Fork C | binding: invalidazione = business logic user-intent mai job autonomo; direzione apprezzata: destroy atomico set eterogeneo come ops primitive con correlazione deterministica da root; FORK C proposto: per-record keys pure (subject=row uuid, zero FK chaining write-time) + census metadata-derived (ownership edge dichiarato, reference mai traversati, drift-proof) + batch destroy atomico in una tx; lineage-naming scartato (riparenting stale) — riparenting = non-problema in Fork C; D2.3 clone RATIFICATO re-seal; inventario 13 pezzi ricostruito draft nel piano; PII spiegato (Personally Identifiable Information) | utente ratifica Fork C → piece 2 chiuso → piece 3 (entity-meta declaration) |
| 2026-12-12 | ✅ PIECE 2 RATIFICATO — "fork C è la via!" + audit empirico richiesto dall'utente | piece 2 CLOSED | forma finale ledgered nella sezione Fork C; nuova interazione scoperta: `@Cached` sdk cacha righe entity idratate in Redis (`cache-decorators.ts:38-55`) — plaintext pii mai dentro Redis diventa vincolo piece 5; opening thread piece 3: ownership-edge decora la colonna FK (campo diverso dal dato), non opzione sul decorator pii (ripetizione 8× = drift); `user_profile` self-owned conferma generalità | piece 3 — entity-meta declaration: pii/tier/ownership-edge su MetaColumn, evidence pass sul sistema decoratori/enrichment dal |
| 2026-12-12 | piece 3 evidence pass completato + analisi presentata | 🔄 piece 3 in decisione | evidence doc:line: MetaColumn served shape (core entity-meta.ts:495), ColumnRegistration+touchColumn mechanism (dal entity-decorators.ts:214/403/846), refEntity consumato a resolution-time (entity-service.ts:867), customer_uuid NUDO nelle satellite (greenfield ownership), @Ref census sparse — scoperta centrale: tier = potere di QUERY non latency (ciphertext non searchable/sortable/filterable), interazione enforcement-grade con flag MetaColumn | utente decide Q3.1-Q3.5 → piece 3 ratificato → piece 4 write-path |
| 2026-12-12 | piece 3 round 2 — USER CORRECTIONS binding su 4 fronti | 🔄 piece 3 ridefinito | (3.1) NON-domanda ritirata: dottrina enrichment decorator-sulla-classe è documentata e chiusa, la forma non era in questione — errore agente averla presentata come aperta + confusione @Column/@Ref irrilevante; USER FACT binding: la piattaforma NON usa FK constraint fisiche — lazy ref logical-only, meglio orfani che cascade-delete; @Ref = business/logical entity relation, non ownership, non FSE. (3.2) naming: @Protected respinto (troppo generico — protected da cosa? altre protection future devono avere nomi propri) — candidati user @FieldSecurity/@FieldSecured/@Secured/@Crypted. (3.3) REBUKE: tier per-colonna ERA GIÀ DECISO nel canon — agente ha riaperto un ratificato, errore ledgered; nuova domanda meccanica user: hot mirror = materialized view con refresh classico? temp table? view? — analisi fisica: MV read-only+staleness NON FIT, temp table per-session NON FIT, real table in tmpfs tablespace con dual-write in-tx = unica forma coerente (canon confermato dalla fisica, non da stile). (3.4) REBUKE METODO: ownership-edge-on-FK NON era stabilito — agente ha presentato come direzione ratificata ciò che era solo sua raccomandazione — riaperta davvero con opzioni oneste. (3.5) domanda non mirata — approfondita: separata la domanda served-meta-derived (gratis) da affordance visiva (prodotto) da masking/RBAC (piece 8) | utente decide naming (3.2), meccanica hot-mirror conferma (3.3), ownership edge forma (3.4), affordance FE (3.5) |
| 2026-12-12 | piece 3 round 3 — RATIFICHE + rebuke opzioni-morta | 🔄 3.4/3.5 in decisione | ✅ 3.2 RATIFICATO: il decorator si chiama @FieldSecured. ✅ 3.3 chiuso confermato: tier per-colonna era già deciso + hot mirror = real table in tmpfs tablespace con dual-write in-tx (fisica ledgered). REBUKE: opzione C (ownership come opzione su decorator protetto) era già auto-esclusa dall agente e ripresentata comunque — errore: opzioni morte non si ripresentano mai, ledgered. 3.4 ristretto ad A-vs-B con raccomandazione richiesta dall utente; 3.5 rispiegato come scena concreta (invisible vs shield affordance) | utente decide 3.4 (A colonna-FK vs B class-level) e 3.5 (invisible vs affordance) → piece 3 chiuso → piece 4 |
| 2026-12-13 | piece 3 — ✅ RATIFICHE 3.4+3.5-direzione | piece 3 quasi chiuso | ✅ 3.4 RATIFICATO: ownership edge = decorator sulla colonna FK (forma A). 3.5: utente sceglie SEGNALATA (shield affordance) MA vuole capire prima la meccanica — direttiva: pattern IANA senza toggle; contesto vincolante: renderer condivisi ovunque (tablecell usati in diverse page kind + AI dashboard in preparazione). EVIDENCE meccanica IANA acquisita: @IanaOf decora colonna companion → derivazione emette datetime_iana_toggle{record_iana_field} sul served meta della colonna PRINCIPALE (entity-meta.ts:931-933, class-fact derived never authored) + reason_capture stessa dottrina (entity-meta.ts:941) → TUTTI i renderer condivisi che capiscono quella proprietà renderizzano il trattamento, zero wiring per pagina. Mappa shield: @FieldSecured sulla colonna → derivazione emette fatto secured+tier sul served meta → renderer condivisi renderizzano icona shield (indicatore puro, mai toggle) — una dichiarazione, trattamento ovunque gratis | utente conferma forma shield dopo spiegazione meccanica → piece 3 CHIUSO → piece 4 write-path |
| 2026-12-13 | piece 3 — vincolo anatomia header vincolante (user correction) | binding input per forma shield | USER FACT: icone header non possono stare vicine — la colonna può avere tooltip/desc propri (icona ?) e la posizione della IANA icon fu scelta per quella contesa. EVIDENCE verificata: IANA toggle vive nell HEADER colonna dentro il cluster sort (EntityListTableHeaderRow.svelte:127-151, data-pb-datetime-iana-toggle, controllo cliccabile browser/record mode). Conseguenza: shield è INDICATORE (mai controllo, mai per-riga) — la posizione esatta dentro l anatomia header/cella (cluster sort, icona ?, iana toggle) va decisa a implementation-time con la visual davanti, mai in astratto; vincolo collisione ledgered binding. Piece 3 forma COMPLETA salvo micro-decisione placement rimandata per natura visiva | piece 3 CHIUSO di fatto — piece 4 write-path al prossimo turno |
| 2026-12-13 | PIECE 3 CHIUSO — piece 4 aperto (write-path routing) evidence pass iniziato | 🔄 piece 4 in analisi | piece 3 forma finale completa ledgered. Evidence piece 4 sessione 1: TUTTI i write methods del Repository (add:1986/1997, update:3152, delete:3484, addMany:4111, updateMany:5083) iniziano con getEntityPersistenceMeta(entity) — chokepoint architetturale già esistente: la dichiarazione @FieldSecured atterrerà nello stesso persistence-meta, enforcement-by-construction possibile senza layer nuovi; dal.transaction(txRepo) è primitiva piattaforma — dual-write cold-ext+hot-mirror in UNA tx meccanicamente disponibile; bulk ops = TEMP TABLE strategy (crypto deve avvenire app-side prima della temp table); clone() copia verbatim (repository.ts:3949-4004) — intercettazione re-seal da progettare. QUESTION MAP piece 4 scritta in Part I | continuazione analisi piece 4 — ext-table shape fork (wide vs EAV: ciphertext è type-erased, argomento anti-EAV evapora), seam crypto-puro vs key-custody, dependency direction dal-leaf |
| 2026-12-13 | CONSOLIDAMENTO cold-start completo (user directive) | ✅ piano self-sufficient per sessione vergine | scritta sezione Piece 3 — RATIFIED (final shape) come contratto in Part I (pari rango di piece 1/2); USER CORRECTION binding: @primebrick/core per super-condivisione codice — primitive crypto pure candidate in core, pista WebCrypto env-neutral (globalThis.crypto.subtle) da verificare; Part J aggiornata: piece 3 chiuso, piece 4 prossimo con question map + evidence chain puntata; next-step esplicito: evidence punto esatto di innesto payload→parametri SQL in add/update | sessione vergine può riprendere piece 4 senza perdere nulla |
| 2026-12-13 | sessione vergine TIC realignment — full plan + canonical workflow re-read, git state audited | ✅ realigned; stale cold-start subsection trovata e corretta | `cad7c58` confermato come consolidation commit del piano FLE; due commit workspace successivi non-FLE presenti (`9bd8258`, `c0992c2`) — collision surface parallela ledgered; workspace/dal/core/sdk/be tutti su `feature/nav-virtual-groups-red-specs`; dal/core/sdk/be clean, workspace dirty solo per file paralleli object-storage (`arch-object-storage.md`, `pnpm-workspace.yaml`, `scripts/object-storage-probe*`, `ai-plans/artifacts/object-storage-probe/`) mai da staggiare; `gitflow audit` workspace clean salvo uncommitted parallel changes; piece 4 next evidence target = punto esatto payload→SQL params dentro `Repository.add/update` | continuare piece 4 evidence pass dopo conferma utente; zero implementazione durante SUPER TIC |
| 2026-12-13 | piece 4 evidence pass completato + WebCrypto verificata | 🔄 piece 4 in decisione utente | evidence chain completa ledgered in Part I: innesto add/update prima di SQL construction mai in `jsValueToPgParam`; EntityService già fornisce uuid ma Repository è il funnel enforcement; bulk plaintext hot richiede staging confinato (`temp_tablespaces` ufficiale PG) o path dedicato; clone richiede intercettatore dedicato; canon chiude ext wide vs EAV — EAV opzione morta; WebCrypto AES-256-GCM roundtrip verificato Node24+Bun1.4, docs Node stable/MDN baseline — primitive pure possono vivere in core ma M1 `node:crypto`/`Buffer` non è copiabile verbatim; doc drift ledgered core deps (1 vs 2) e dal deps (3 doc vs core inclusa in package) | utente decide Q4.1 subject identity contract, Q4.2 bulk hot staging, Q4.3 ratifica interception repository-level; zero implementazione durante SUPER TIC |
| 2026-12-13 | PIECE 4 CHIUSO — ratifica utente Q4.1=A, Q4.2=A, Q4.3=sì | ✅ piece 4 RATIFICATO | contratto finale scritto in Part I pari rango piece 1/2/3: innesto prima di SQL construction; uuid v7 identità applicativa totale (create/addMany auto-generate, update/updateMany richiedono uuid per campi secured); bulk hot staging `SET LOCAL temp_tablespaces` con provisioning tmpfs boot-invariant binding per piece 6; intercettazione repository-level, primitive pure core/WebCrypto, key custody port iniettato, tx interna pool-bound precedente withSeqTx; ext wide 1-1 canonica; clone intercettatore dedicato; audit/events mai plaintext per costruzione; input binding ledgerati per piece 5/6/12 | piece 5 read-path al prossimo turno — evidence find/findAll/entity-meta + `@Cached`/Redis-AOF; zero implementazione durante SUPER TIC |
| 2026-12-13 | piece 5 evidence pass completato (read-path) | 🔄 piece 5 in decisione utente | evidence chain in Part I: chokepoint read unico `buildSelectQuery` con input strutturato (sa quali colonne ogni query tocca — cost-isolation enforceable); auto-join non esiste oggi; **reads identity-less per design** (FindOptions senza actor — il gap centrale); `withCache` SDK cacha righe COMPLETE in Redis `--appendonly yes` e `user_profile` è già `@Cached` — collisione diretta col self-subject root; cache-key=uuid mai ruolo → righe post-decrypt incacheabili per costruzione, righe ciphertext-shape coerenti; decrypt lista = non-problema (µs × 150/pagina). QUESTION MAP Q5.1-Q5.5 scritta con raccomandazioni | utente decide Q5.1-Q5.5; zero implementazione durante SUPER TIC |
| 2026-12-13 | ✅ PIECE 5 RATIFICATO + type-matrix masking analysis | piece 5 CLOSED | utente: "tutto corretto" sulla forma rivista → contratto in Part I. Type-matrix affrontata subito per richiesta utente: evidence ext-json (interi→bigint wire), in-band sentinel impossibile per non-stringhe, **mask per-row non per-response** (self-subject: vedi il tuo dato, non l'altrui), `"*****"` è rendering non valore — opzioni A/B/C scritte in Part I con raccomandazione B (null + fatto `_masked` per-riga, type-channel intatto, single-evaluation BE) | utente decide A/B/C type-matrix → piece 6 (RAM tablespace) o piece 7 formalizzazione; zero implementazione durante SUPER TIC |
| 2026-12-14 | ✅ TYPE-MATRIX CHIUSA — user synthesis ratificata opzione 3 | type-matrix CLOSED | NO PROP wire (assente=mascherato, null=vuoto, valore=visibile — tre stati nativi, type-matrix evaporata); render FE = shield-lock warning icon, regola permission-free `prop assente && column.secured meta`; erase danger ridotto per costruzione (write-path già scarta undefined); `__secured` response-level resta debito additivo piece 7 per consumer non-FE | prossimo: piece 6 (RAM tablespace provisioning); zero implementazione durante SUPER TIC |
| 2026-12-15 | ✅ PIECE 6 RATIFICATO — centro spostato tmpfs→RAM query index + emenda piece 4 | piece 6 CLOSED | percorso: evidence cloud (RDS forza tablespace su volume managed → tmpfs impossibile per costruzione) → blind-index candidato → USER REJECTION equality-leakage ("2 non accettato, LIKE deve essere perfetto, ridarmi QUALE riga") → sintesi RAM query index applicativo (stesso trust domain delle chiavi, zero leakage, deployment-identico ovunque) → user facts binding (99% single/paged-250, SELECT ALL solo export/import, export-permission insight per piece 8) → BENCHMARK inline zero-file su runtime target: brute-force RAM veloce (substring 100k=7.5-12.5ms, sort 5.7-18ms), WebCrypto async overhead 6-10× (41µs vs 4µs node sync, 1.2µs bun sync) → topology evidence (proxy byte-transparent `proxy.router.ts:1-35`, US enforcea RBAC, decrypt nel processo owner) → user challenge finale ("quando serve WebCrypto? MAI") che forza revisione piazzamento primitive: formato in core, operazioni in dal-pg. Ratifica finale "1.ok 2.ok 3.corretto" su c/d/e. Contratto completo in Part I sezione Piece 6 RATIFIED + emenda in testa a piece 4. Commits: 5e6f2f4, f9145e1, d4e410c, e24e6b4, ca13de5, c2f876e + finale | prossimo: piece 7 (wire contract — metà pre-ratificato) o piece 8 (RBAC guard — input binding pronti: export-permission, enforcement-in-owner); zero implementazione durante SUPER TIC |

| 2026-12-15 | ✅ PIECE 7 RATIFICATO (catch-up row — ledger gap chiuso) | piece 7 CLOSED | ratifica in tre round: erased=assente-per-fisica + `anonymized_at` colonna audit-class derivata (Q-mixin B — enforcement nella forma più pura, zero stato illegale rappresentabile); ciphertext MAI sul wire; formato frozen `enc:v1` as-is + AAD hardening zero-cost; debito `__secured` ucciso; audit porta ciphertext → crypto-shredding uccide tutta la storia simultaneamente; version history FATTO-del-cambio mai valori; azione `ANONYMIZE` closed-enum + card CRITICAL. Contratto completo in Part I sezione Piece 7 RATIFIED | piece 8 |
| 2026-12-15 | ✅ PIECE 8 RATIFICATO (catch-up row — ledger gap chiuso) | piece 8 CLOSED | ramo parallelo user-authored `fieldsecurity.{entity}.{column}.{read|export}` — fail-closed strong-by-construction (radice diversa = wildcard entity mai matchano); permessi census-derived mai hand-registered; admin mai passpartout su fieldsecurity (boundary = namespace); read≠export assi ortogonali; query-oracle chiusa (FE incrocia meta×permessi come row menu esistente, BE rifiuta con errore esplicito mai silent-ignore); login = infrastructure path; enforcement nel servizio owner. Contratto completo in Part I sezione Piece 8 RATIFIED — commit `d1b01b8` + repair `b7e1545` (incidente heredoc backtick: mai più, regola in H.3) | piece 9 oblio anatomy |
| 2026-12-15 | piece 9 evidence pass COMPLETATO (5 target H.4) + question map scritta | 🔄 piece 9 in decisione utente | evidence chain ledgered nella sezione Piece 9: step-up MFA infrastruttura completa mai wired su US (debito B9 — oblio sarebbe primo consumer); AuditAction closed enum con CLONE precedente; **tensione scoperta: single-write audit fire-and-forget vs bulk in-tx** → Q9.2; `@ForeignKey` usage produzione ZERO (conferma piece 3.6 — solo ref logici); clone×oblio derivato (erased propaga al clone come assente); batch template deleteMany completo (in-tx audit + version guard + events). DERIVATI ledgered ×12 (RAM-index eviction obbligatoria, soft-deleted incluse, transitività census, irreversibilità terminale…). QUESTION MAP Q9.1-Q9.4 scritta: permission shape, audit atomicity, superficie row-vs-aggregate, scope cross-service — con raccomandazioni | utente decide Q9.1-Q9.4; zero implementazione durante SUPER TIC |

| 2026-12-15 | ✅ PIECE 9 CLOSED (procedi-ratifica forma derivata) + piece 10 rotation APERTO | 🔄 piece 10 evidence pass in corso | piece 9 contratto finale: ops dominio customer.anonymize + logica interna chain da decorator + tx atomica destroy/eviction/stamp/audit — NON riaprire. Piece 10 apertura: receipts vault s2s machinery (rotation hourly/7d window/hint+self-heal-pull, generations+scheme contract, advisory lock) + canon KEK-wraps-DEK; scomposizione fisica KEK-rewrap vs DEK-reencrypt ledgered; intersezione lane vault/KMS identificata | evidence pass residuo piece 10: reader A6, rewrap atomicity, cadence, KEK custody D1, NIST crypto-period — poi question map utente; zero implementazione |
| 2026-12-15 | ✅ PIECE 10 RATIFICATO + CHIUSO (fork C sweep ibrido) | ✅ piece 10 CLOSED | correction rebuke custody (già ratificata piece 1) assorbita + evidence round 2 completo: vault mechanics lettura integrale, KmsProvider port rotateKey già shaped, NIST SP 800-57 Pt1r5 fonte verificata (key-wrapping OUP≤2y risk-guidance); derivazioni forced ledgered: rotation SEMPRE cerimonia umana (cron aritmeticamente incompatibile — anchor rewrap richiede passphrase), self-describing blob, retirement mai forzato, anchor generationed, resumability gratis, cadence manuale+FE evidence. UNICA fork vera presentata: sweep ownership — utente ratifica **fork C** (KMS coordina state machine rotating→sweeping→retired + completion per-schema PG-metadata, servizi owner eseguono proprio schema, event+pull + boot self-heal sweep pendente, sweeping visibile FE, retirement solo a completion totale). Contratto completo in Part I Piece 10 RATIFIED | piece 11 KMS internals al prossimo turno — microservizio, mesh protocol generations-window, ceremony UX, permission rotate, FE admin pages; zero implementazione |
| 2026-12-15 | piece 11 round: F11.1/2/3 RISOLTE — verification docker + cross-plan rilettura | 🔄 piece 11 in analisi avanzata | verifica empirica docker: primebrick-vault-dev UP 2gg = residuo frozen M1 (decisione utente su cleanup, mai silent-action); F11.1 chiusa per ratifica preesistente tiering-plan Parte G (waker infra-transversale ~15MiB unico docker.sock holder ACL-enforcement, adapter cloudrun/containerapps/k8s/noop — cloud = waker mai deployato); F11.2 ratificata unification completa v1 con census 5-candidati ri-confermato e completness check zero-left-behind; F11.3 ratificata auto-genesis + fail-closed ERRxxx/RFC7807 enforcement end-to-end verbatim utente + invariante gemella entity-non-FSE zero frizione | composizione anatomy KMS service + question map residua piece 11; zero implementazione |
| 2026-12-15 | piece 9 — round 4 USER CORRECTIONS: O9.1 RISPOSTA, modello layer definitivo | 🔄 piece 9 forma finale composta — in ratifica | BINDING verbatim: la chain NON si dichiara — si costruisce dai decorator e basta; opzione gdpr sul decorator FieldSecured (questo e dato sensibile gdpr, va via insieme a tutto) + ownership-edge piece 3.4 = tutta la dichiarazione; ops anonymize ha logica INTERNA che deriva campo+entity per record e sub-entity; e ARCH riutilizzabile per tutti. Layer model definitivo: FSE=meccanismo ortogonale per-colonna (non sa nulla di GDPR), oblio=ops utente di dominio permissioned. O9.2/O9.3 EVAPORATE (per-record key gia indiscriminata per costruzione; machinery dumb, semantica nelle dichiarazioni). Forma finale 5 punti composta interamente derivata | utente ratifica forma finale -> piece 9 CHIUSO -> piece 10/11; zero implementazione |
| 2026-12-15 | piece 9 — round 3 corrections ledgered + chain-model evidence pass (workflow receipts-first) | 🔄 piece 9 — open surface raffinata O9.1-O9.4 | BINDING: permesso DERIVATO customer.anonymize service-action (rbac.mdx:229-230 verbatim + template customer.import) — fork A/B evaporata, cardinality bulk invention morta (canon:406 single record at a time); chain integrity enforced — UN check entry-root, mai permessi per-child; crm.* = arch non negoziabile. EVIDENCE TOPOLOGY REALE: persone SONO righe customer type private, customer_contacts = canali owned, customer_links = archi reference mai ownership — i due use case ratificati si riconciliano meccanicamente; ZERO purpose-classification machinery esiste (greenfield confermato). Deduzioni x4 + open surface raffinata O9.1-O9.4 ledgerate | utente decide O9.1-O9.4 o rimanda a piece dedicato; zero implementazione |
| 2026-12-15 | piece 9 — USER CORRECTIONS round 2: question map evaporata, rebuke assorbito | 🔄 piece 9 quasi chiuso — forma finale in ratifica | BINDING: FSE per-colonna ≠ oblio per-riga dominio GDPR — Q9.1/9.3/9.4 evaporate (invention/confusione layer); ownership edge mai FK fisico, solo lazy-ref machine-readable, zero cascade sempre; Q9.2 chiusa come non-domanda — audit già dentro la tx atomica ratificata in piece 2 Fork C verbatim, mai una fork; MFA placement risposta definitiva: token opaco per il gateway (proxy-service.ts:47 verbatim "for US-side enforcement"), validazione+consume nel US via auth.mfa.consume che ESISTE già (internal-request-routes.ts:101-135) — manca solo wiring guards B9. Regola assorbita: nessuna fork senza rilettura del ratificato. Derivazioni purge×secured/permission shape/anatomia ledgerate correggibili | utente conferma derivazioni + anatomia composta → piece 9 CHIUSO → piece 10 (rotation) o 11 (KMS internals); zero implementazione |

## Status: 🟠 WIP — PIECES 1-12 + type-matrix RATIFICATI E CHIUSI — PIECE 13 in decisione utente: UNICA fork residua F13.1 (derivazione DDL artifact FLE), tutto il resto evaporato/derivato dopo errata no-production — ZERO implementazione autorizzata

| # | Task (detail level — one row per task, not per topic) | Status | When | Notes |
|---|--------------------------------------------------------|--------|------|-------|
| 1 | TIC — census crypto assets esistenti + doc deep-dive obbligatorio (dal entity-meta/write-path/read-path, be RBAC grammar, schema-diff patch-gen, docker PG tmpfs) | ✅ done | 2026-12-11 | receipts doc:line sopra + probe ledgerati: PG tmpfs, RBAC shape, DAL insertion points, Vault transit smoke |
| 2 | TIC — chiudere le 6 open decisions con l'utente (sezione sotto) | ✅ done | 2026-12-11 | TUTTE chiuse: D1 sub-decisions (cache/credential/down-behavior) in C.2, D5 census+tier in C.3 — tre su quattro erano derivabili da decisioni già ratificate; la review utente le ha risolte con evidence |
| 3 | M1 — envelope crypto core: DEK/KEK machinery, `crypto_keys` table+patch, key cache in-memory, self-describing format `enc:v1:<subject>:<b64>`, `[[erased]]` sentinel render | ✅ done | 2026-12-12 | sdk `src/crypto/` (kms-provider/field-crypto/crypto-keys/field-crypto-service) + spec live persistente 11/11 GREEN + prova del 9 eseguita; be-v3 `infra/docker-compose.vault.yml` dev Vault; canonical DDL pronta per la patch firmata crm in M8 (NIENTE tabella in crm ora — anti-drift migration machinery) |
| 4 | M2 — entity-meta `pii` tier declaration su MetaColumn + census builder + schema-diff generazione patch ext/hot tables | ⏳ not done | — | vertical split canon |
| 5 | M3 — DAL write-path routing: ciphertext→ext, plaintext→hot dual-write in un flow; strip/403 write su campi non granted | ⏳ not done | — | |
| 6 | M4 — DAL read-path: app-decrypt per ruolo granted + query-plan join hot SOLO quando pii in projection/predicate | ⏳ not done | — | cost isolation è il trick performance |
| 7 | M5 — RAM tablespace provisioning (tmpfs nel container PG docker) + boot rebuild da ciphertext + resilience derived-only + dedicated PG role | ⏳ not done | — | D2 probe PASS: `/dev/shm` works in docker PG; design must size/mount it deliberately (default 64M insufficient) |
| 8 | M6 — field-security RBAC guard pre-response: permission namespace field-level nella closed grammar; masked/absent wire contract; `x_field_secured` in meta | ⏳ not done | — | D3 closed: `<entity_scope>.field.<column>.read.single`; direttiva utente: namespace, NON array separato |
| 9 | M7 — anonymize op: step-up MFA + permission + audit, destroy DEK + DELETE hot rows immediato, `[[erased]]` ovunque incl. backup | ⏳ not done | — | NIST SP 800-57 cryptographic sanitization |
| 10 | M8 — first consumer end-to-end: CRM customer-aggregate pii columns + migration plaintext esistente | ⏳ not done | — | prova del 9 definitiva qui; ATTENZIONE: `email`/`tax_code` canonici non esistono nel modello attuale — D5 decide il census reale |
| 11 | M9 — FE contract: masked cells, locked editors, hint "insufficient field access" — un decorator condiviso, mai per-pagina | ⏳ not done | — | FE non decifra MAI — tutto precotto dal BE |
| 12 | M10 — docs (dev-guide FLE+meccanica, user-guide GDPR explainer, honest limits) + **RETURN-TO website wave** + ledger CRM plan step 8/9/10 assorbiti | ⏳ not done | — | vedi RETURN-TO REMINDER in testa |
| 13 | SUPER TIC piece 13 — F13.1 derivazione DDL artifact (schema-diff vs entity-pipeline) + definition of done | ⏳ partial | 2026-12-15 | errata no-production corretta e ledgered; F13.2-F13.7 evaporate; unica fork residua F13.1 in decisione utente; zero implementazione |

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
| D2 | RAM tablespace in dev | PG gira in docker (be AGENTS.md) → `/dev/shm` esiste NEL CONTAINER anche su Windows host — verificare empiricamente in TIC; fallback documentato per PG nativi | ✅ **CHIUSO 2026-12-11 — docker tmpfs confermato** (`/dev/shm` writable, tablespace create/insert/select/drop PASS). M5 deve gestire size/mount; default docker 64M è solo proof, non sizing |
| D3 | permission namespace shape field-level | es. `<domain>.<entity>.field.<col>.read` dentro la closed grammar esistente — verificare la grammatica in TIC e proporre UNA forma | ✅ **CHIUSO 2026-12-11 — forma ratificata TIC:** `<entity_scope>.field.<column>.read.single` (es. `crm.customer_contact.field.value.read.single`). Il `.read.single` è obbligatorio: `<...>.read` non passa la closed grammar. Famiglia wildcard: `<entity_scope>.field.*` |
| D4 | primo consumer oltre customers | solo customers in v1 vs customers+contacts | customers solo — blast radius minimo; **correzione evidence TIC:** “customers” va interpretato come aggregato customer CRM perché la tabella `customers` da sola non contiene email/tax_code |
| D5 | tier iniziale per colonna | il census CRM suggerisce email/tax_code — `encrypted` vs `encrypted+hot` per ciascuna | ✅ **CHIUSO 2026-12-11 dopo review utente** — il census reale deriva dalle decisioni CRM già ratificate: `customers.display_name`, `customer_accounts.company_name`, `customer_contacts.value`+`label`, `local_addresses.street/street2/postal_code/city/province/poi_name/lat/lng`. Tutti questi campi sono superfici list/form/search già dichiarate → v1 li assegna TUTTI a `encrypted+hot`. `encrypted` resta tier piattaforma futuro per campi esplicitamente non-queryable, non usato nel census customer v1 |
| D6 | copy website pubblicata solo dopo M10? | ~~(b) pubblicare subito~~ | ✅ **RATIFICATO (a) — pubblicazione al ritorno della wave, dopo la prova** (utente: "D6 - ok al ritorno", 2026-12-11) |

### C.1 — TIC technical closure: architecture/insertion points (evidence-derived)

Queste non sono nuove decisioni di prodotto: sono conseguenze dei vincoli letti
e verificati. Se una di queste sembra sbagliata, va contestata PRIMA del TOC.

1. **Dependency split obbligatorio** — `dal-pg` è leaf (`pg`,
   `pg-query-stream`, `reflect-metadata` soltanto). Quindi:
   - `dal-pg` possiede metadata `pii`, census, query/write routing e port type
     strette (`FieldEncryptionPort`/key-port come type, mai implementazione vendor);
   - `sdk` possiede `KmsProvider` + implementazione Vault transit + envelope
     crypto service che implementa le port DAL;
   - BE/US fanno wiring in bootstrap/config. Mai importare SDK dentro dal-pg.
2. **`crypto_keys` v1 è per owning-schema** — CRM dichiara `OWNED_SCHEMAS=["crm"]`;
   non può scrivere una tabella centrale `system.crypto_keys` senza violare la
   schema sovereignty. Forma v1: `<schema>.crypto_keys` uniforme/governata
   (v1: `crm.crypto_keys`). Cross-module subject shredding resta gap futuro da
   orchestrare; dentro il customer aggregate CRM è coerente perché tutte le
   tabelle target vivono in `crm`.
3. **Write path** — i punti di convergenza obbligati sono
   `Repository.add` (`repository.ts:1986+`) e `Repository.update`
   (`repository.ts:3152+`). Il routing non può vivere nei consumer: ogni write
   entity passa già lì. Per pii il flow diventa: split payload base/pii →
   risolvi/crea DEK subject → cifra valori ext → mini-transaction governata
   (precedente: sequence-bound `withSeqTx`) → write base + ext + hot derived
   rows atomicamente → audit/event payload mai plaintext non granted.
   L'`upsert` resta vietato: hot rows derived si mantengono con delete+insert
   o update esplicito dentro il vertical builder, non con `ON CONFLICT`
   consumer-facing.
4. **Read path** — convergence points: `buildSelectQuery`/`renderProjection`
   (`query-builder.ts:101-151`, `448+`), poi `hydrateEntityRows` in
   `Repository.find/findAll/findByPage` (`repository.ts:737+`, `852+`).
   Il query builder deve riconoscere se projection/filter/sort/search toccano
   colonne pii. Colonne `encrypted` non hot: predicate/search/sort rejected
   (side-channel), projection join ext + decrypt app-layer solo se granted.
   Colonne `encrypted+hot`: join hot solo quando serve e solo se granted;
   altrimenti niente join e valore masked/absent. Questo preserva cost
   isolation by construction.
5. **Permission boundary** — DAL/EntityService restano permission-free
   (`entity-service.mdx:190-199`). Il policy object arriva dal boundary
   (router/controller ctx) come input esplicito; non si legge RBAC dentro
   dal-pg. La stessa policy pilota projection, filtri, decrypt e write-reject.
6. **Write su campo non granted** — chiusura conservativa TIC: rejected 403.
   Scrivere ciecamente un valore che il ruolo non può leggere è una
   blind-overwrite primitive. In v1 la stessa field permission
   `<entity_scope>.field.<column>.read.single` abilita anche l'editing del
   campo; non raddoppiamo il catalogo con una write permission separata finché
   un caso reale non la richiede.
7. **RBAC catalog è statico** — `Permission` è source of truth e la FE catalog
   enumera `Object.values(Permission)`. Quindi v1 supporta solo campi secured
   dichiarati staticamente nel codice consumer; niente permission dinamiche
   inventate a runtime fuori catalogo. La wildcard `<entity_scope>.field.*`
   resta il modo amministrativo per concedere tutta la famiglia.
8. **Schema/meta ext** — `MetaColumn` è closed compile-time: servono proprietà
   esplicite (`pii`/tier o nome equivalente) + EntityMeta `x_field_secured` in
   served meta. Decorator/enrichment non crea colonne automaticamente:
   ext/hot tables sono generate come physical schema artifacts dal migration
   diff/vertical builder, non colonne fantasma sulla base table.
9. **DIRETTIVA UTENTE 2026-12-12 — riuso ARCH del patrimonio esistente, mai
   crypto bespoke parallela** — "parte di cose già esistono nel CRM e
   funzionano, vanno rese ARCH per tutti: decoratori, metadata, autowire".
   Census empirico dei pezzi GIÀ in produzione (verificato, mai ricostruire):
   - `sdk/src/nats/message-envelope.ts` — AEAD **AES-256-GCM** seal/open già
     in produzione su tutto il fabric NATS: wire format con generation,
     tamper rejected al plumbing layer, "a ciphertext that decrypts was
     necessarily produced by a key holder". È la STESSA famiglia di primitive
     che FLE serve — la forma crypto di M1 riusa questo pattern, non inventa.
   - `sdk/src/nats/message-key-provider.ts` — derivazione chiavi per
     generation con **rotation backward-compatible** e reactive self-heal
     cache debounced: il pattern generation/rotation/cache esiste già.
     Il dual-control split-trust (partA compile-time + parte_B in PG) è il
     precedente architetturale citato nella chiusura bootstrap-credential.
   - `sdk/src/secrets/secret-vault.ts` — vault table con generations, reader
     port iniettabile: precedente di tabella chiavi governed in PG.
   - CRM `customer_consents` — seal server-side su write: precedente di
     trasformazione crypto applicata nel write-path di un servizio verticale.
   - CRM intero — la prova vivente della forma ARCH dichiarativa: decoratori
     `@Entity/@Column/@Key/@Cached` + `withColumnConstraints` + derivation
     meta. FLE entra in QUELLA forma: il campo si dichiara `pii` una volta e
     tutto il resto (routing, schema, meta, masking) deriva — nessun wiring
     manuale per-entity nei consumer.
   Conseguenza su M1: il crypto core GENERALIZZA i meccanismi sopra in un
   servizio ARCH (`sdk`) consumato per autowire; la differenza funzionale è
   il trust model — NATS usa chiavi fleet-wide dual-control simmetriche, FLE
   usa DEK per-subject wrapped da KMS esterno (D1). Stessa disciplina di
   generations/rotation/self-heal, diverso custody anchor.

### C.2 — TIC KMS closure + costo onesto

- **Vault transit provato** — dev-mode `hashicorp/vault:1.20.4`: wrap/unwrap
  (encrypt/decrypt di una DEK), rotation con backward decrypt e tamper reject
  funzionano. M1 può implementare `VaultTransitKmsProvider` senza incognite
  API di base.
- **KEK scope evidence-derived** — v1: **un KEK per deployment**, non
  per-tenant. Motivo: il customer model corrente non porta ownership
  tenant/organization sulle righe customer; una chiave per tenant sarebbe
  non-assegnabile in modo deterministico. La separazione resta forte perché le
  DEK sono per data subject; il KEK deployment è solo il wrapper. Per-tenant
  diventa possibile solo dopo un modello ownership dei dati, fuori scope FLE.
- **Vault dev story** — docker-compose dev avrà Vault in dev-mode ephemeral,
  sufficiente per la developer inner loop; il wipe del container equivale a
  crypto-shredding di tutto il dev DB pii e va detto esplicitamente nel
  dev-guide. Prod richiede Vault server mode seal/unseal operato — costo reale
  di deployment+runbook.
- **Costo infrastrutturale onesto** — una nuova dependency obbligatoria sul
  read/write path pii. Operazioni che non toccano pii continuano a funzionare
  anche se Vault è down; operazioni pii senza DEK già disponibile devono
  fallire closed. Mai fallback a plaintext, mai KEK locale “temporaneo”.
- **DEK cache — CHIUSO 2026-12-11: operation-scoped, nessun TTL** — la cache
  DEK vive solo per la durata di una singola operazione (request, transaction,
  batch di rebuild). Motivo evidence-derived: con il census v1 tutto
  `encrypted+hot` (D5), il read-path steady-state NON decifra mai — serve dal
  mirror hot in RAM. L'unwrap DEK occorre solo su (a) write di campi secured,
  (b) boot rebuild, (c) futuro tier encrypted-only. Una cache TTL comprerebbe
  performance su un path che non la usa, e il riuso reale (bulk write, rebuild
  loop su migliaia di righe dello stesso subject) è già catturato interamente
  dallo scope operazione. Costo Vault: ~1 unwrap per write pii + batch
  rebuild; latenza write +una chiamata di rete intransitabile — accettato.
- **KMS down — CHIUSO: fail-closed, degrade senza wipe** — operazioni pii
  (write, rebuild, decrypt) falliscono closed mentre la health Vault è rossa;
  non-pii continua. Le hot rows già materializzate NON vengono wipe-ate su
  outage transitorio (availability), ma il read-path pii rifiuta la proiezione
  finché il KMS health check fallisce — il dato resta in RAM ma il servizio
  non lo serve. **CORREZIONE ONESTA al kill-switch claim**: la revoca KMS NON
  è un kill switch retroattivo sul plaintext già materializzato nelle hot
  tables RAM — impedisce nuovi unwrap/rebuild e rende backup/ciphertext
  irrecuperabili, ma il plaintext vivo in RAM richiede anonymize (delete hot
  rows) o shutdown del servizio. Il claim Part G è emendato di conseguenza:
  questa è una conseguenza strutturale del tier hot ratificato, va
  documentata in user-guide (M10), mai nascosta.
- **Bootstrap credential — CHIUSO 2026-12-11: platform-secret exception,
  derivata da D1** — la env-policy corrente impone config_entries per i
  secrets, ma applicarla al Vault token contraddice il motivo per cui D1 è
  stato ratificato: config_entries è dentro il backup PG, quindi backup +
  config basterebbero a sbloccare la chain — esattamente lo scenario che KMS
  esiste per impedire. L'architettura esistente mostra già la forma corretta
  del pattern: `MESSAGE_KEY_PART_A` compile-time + parte_B rotante in
  config_entries (`sdk/src/nats/message-key-provider.ts`) è split-trust
  perché NESSUNA delle due parti da sola apre nulla; un Vault token invece è
  una credenziale intera — non è splittabile nello stesso modo. Derivazione
  obbligata: il bootstrap KMS è un platform-secret della stessa classe di
  `DATABASE_URL` (l'unica eccezione env già sanzionata), documentato come
  classe narrow "platform bootstrap" nella env-policy, mai leggibile dal
  domain code, mai in config_entries. M1/M10 aggiornano la policy doc
  esplicitamente — nessuna infrazione silenziosa. In prod la forma raccomandata
  è Vault AppRole o equivalente (credenziale a scope minimo, rotabile,
  revocabile) piuttosto che un root token.

### C.3 — Chiarimenti utente 2026-12-11: risolti con evidence, non riaprire

Dopo la review utente le quattro questioni si sono chiuse così — tre erano
già derivabili dalle decisioni ratificate e io le avevo trattate come aperte
per errore di analisi. Le risposte definitive:

1. **Census v1 — DERIVATO dalle decisioni CRM già ratificate** (non era una
   scelta aperta): il piano CRM canonico dice che la dichiarazione `pii` vive
   sul MetaColumn e che "the SAME census feeds write-path routing" — i campi
   da proteggere sono quelli del customer aggregate che portano dati
   personali. Census definitivo v1:
   - `customers.display_name` (nome informale, può essere il nome reale)
   - `customer_accounts.company_name` (nome fiscale — per type=private è la
     persona fisica)
   - `customer_contacts.value` (email/telefono/etc per tipo) + `label`
     (free-text — l'utente può scriverci dati personali)
   - `local_addresses.street`, `street2`, `postal_code`, `city`, `province`,
     `poi_name`, `lat`, `lng` (l'indirizzo come unità; lat/lng geolocalizzano
     l'edificio — altamente identificanti)
   **Esclusioni deliberate, ledgerate**: `country` (entrambe le tabelle) resta
   in base — da solo non identifica nessuno e `customer_accounts.country`
   pilota la logica fiscale (legal_form cascade), conforme al canon che
   teneva `country` nella base table; `code`/`uuid` sono identificatori
   pseudonimi per costruzione (la pseudonimizzazione È il punto, GDPR
   Art. 32(1)(a)); `customer_consents.ip`/`user_agent` restano FUORI v1 —
   sono l'evidence del consenso, cifrarli e shreddegarli renderebbe la prova
   non verificabile: serve una decisione legale/records separata, non un
   default tecnico. Se in futuro si aggiungono colonne strutturate
   email/tax_code, entrano nel census per dichiarazione `pii` — nessuna
   riprogettazione.
2. **Tier — il mental model utente è corretto e chiude la questione**: se il
   campo è in field security è sempre cercabile perché sempre
   rimaterializzato. Evidence di conferma: OGNI campo del census è già una
   colonna list dichiarata nei list-config CRM e `searchable`/`sortable`/
   `filterable` sono ON di default (`core/src/entity-meta.ts:518` — opt-out,
   mai opt-in). Quindi v1 assegna TUTTI i campi del census a
   `encrypted+hot`. Il tier `encrypted` (ciphertext-only, no mirror) resta
   nella piattaforma come capability per campi futuri esplicitamente
   non-queryable (dichiarati `searchable:false, filterable:false,
   sortable:false` nel meta) — non è usato nel census v1. Meccanismo onesto:
   il mirror hot in RAM tmpfs è l'UNICO modo di avere search/sort/filter
   DB-level su plaintext, dato il veto ai blind index — non esiste alternativa
   magica; la rimaterializzazione è una copia derivata volatile, ricostruita
   al boot dal ciphertext.
3. **DEK cache — spiegazione in italiano piano + chiusura**: la DEK è la
   chiave che decifra i dati di UN subject; per usarla l'app deve chiedere a
   Vault di scartarla (unwrap). Domanda era: per quanto tempo l'app può
   tenersela in memoria prima di doverla richiedere? Il tradeoff: cache lunga
   = meno chiamate Vault e meno latenza, ma se revochi l'accesso la chiave
   resta in memoria fino a scadenza (kill switch ritardato); cache corta/
   assente = revoca quasi immediata, ma ogni operazione paga una chiamata di
   rete a Vault. **La chiusura evidence-derived rende il tradeoff quasi
   irrilevante**: siccome tutto il census è hot, il read-path normale NON
   decifra affatto — legge il mirror. L'unwrap serve solo su write e boot
   rebuild, e lì il riuso è già tutto dentro la singola operazione. Quindi:
   cache operation-scoped, zero TTL — massima revocabilità a costo zero.
   Dettaglio in C.2.
4. **Bootstrap credential — DERIVATA da D1, non era una scelta aperta**:
   l'utente ha ragione — l'architettura di oggi decide già. Il pattern
   esistente (MESSAGE_KEY_PART_A compile-time + parte_B in config_entries)
   insegna la forma: mai una credenziale intera in un posto solo che finisce
   nel backup. Poiché il Vault token è una credenziale intera e config_entries
   è nel backup PG, metterlo lì violerebbe D1 stesso. Derivazione obbligata:
   platform-secret exception della classe `DATABASE_URL` — dettaglio in C.2.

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
  l'accesso = kill switch della encryption chain — **con la correzione onesta
  emendata 2026-12-11**: la revoca impedisce ogni nuovo unwrap e rende
  backup/ciphertext irrecuperabili all'istante, ma NON cancella retroattivamente
  il plaintext già materializzato nelle hot tables RAM (conseguenza strutturale
  del tier hot, vedi C.2 — per quello serve anonymize o shutdown).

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

**Sub-decisioni TIC — stato**:
- Vault dev-mode vs server-mode nel compose dev → **chiuso**: dev-mode
  ephemeral solo dev; server-mode+unseal runbook in prod (Part C.2).
- Failover/degraded behavior se KMS è down → **chiuso**: fail-closed senza
  wipe — non-pii continua, pii write/rebuild/decrypt fallisce closed, il
  read-path pii rifiuta la proiezione finché Vault è irraggiungibile, mai
  fallback a plaintext (Part C.2).
- DEK cache/TTL → **chiuso**: operation-scoped, nessun TTL (Part C.2 — il
  tradeoff è quasi irrilevante perché il read-path steady-state non decifra).
- Multi-tenancy della chiave → **chiuso per v1**: un KEK per deployment,
  perché il customer model non porta ownership tenant sulle righe; per-tenant
  richiede prima un ownership model dei dati (Part C.2).
- Bootstrap credential KMS → **chiuso, derivato da D1**: platform-secret
  exception della classe `DATABASE_URL`, mai in config_entries (backup);
  AppRole o equivalente in prod; env-policy aggiornata esplicitamente in
  M1/M10 (Part C.2/C.3).

---

## Part H — COLD-START per la sessione vergine (leggere SOLO questo per ripartire)

> La sessione che esegue questo piano è dedicata alla feature — la sessione
> website/astro resta separata e non va toccata. Questo blocco è
> l'orientamento completo: leggerlo per primo, sempre.

### H.1 Stato del mondo REALE (aggiornato 2026-12-15 — questo blocco sostituisce tutto ciò che lo precede)

**IL LAVORO È SUPER TIC — STUDIO ARCHITETTURALE, MAI IMPLEMENTAZIONE.** Nessuna implementazione FLE è mai stata autorizzata. Il "procedi" dell'utente significa avanzare lo studio/ledger, non scrivere codice. Zero implementazione finché il SUPER TIC (13 pieces) non è completo e l'utente non autorizza esplicitamente il TOC.

**Pieces ratificati — contratti finali in Part I, mai riaprire:**
- Piece 1 root of trust/key custody; Piece 2 key granularity (fork C: chiavi per-record, subject=row uuid); Piece 3 entity-meta declaration; Piece 4 write-path (**EMENDATO**: tmpfs ritirato, crypto binding spostato); Piece 5 read-path; Piece 6 query power = **RAM query index applicativo** (un meccanismo unico exact/LIKE/sort, zero leakage, `node:crypto` sync unico — formato `enc:v1` in core come pure data, operazioni `seal/open` in dal-pg); Piece 7 wire contract (erased=assente-per-fisica + colonna business `anonymized_at` derivata automaticamente — Q-mixin B; shield-lock LOCKED / shield-x ERASED; ciphertext MAI sul wire; formato frozen `enc:v1:<subject>:<payload>` as-is; debito `__secured` ucciso; audit porta ciphertext, shredding uccide tutta la storia simultaneamente; azione `ANONYMIZE` closed-enum + card CRITICAL; version history mai valori secured); Piece 8 RBAC (**ramo parallelo `fieldsecurity.{entity}.{column}.{read|export}`**, fail-closed strong-by-construction, admin bypass mai su fieldsecurity, query-oracle chiusa con FE che incrocia meta×permessi come già fa per row menu, BE rifiuta con errore esplicito, login=infrastructure path).
- **Type-matrix** (anticipo piece 7): prop assente=masked, null=vuoto legittimo, valore=visibile.
- Piece 9 oblio (**ops dominio `customer.anonymize` service-action da rbac.mdx:229-230, chain da decoratori gdpr+ownership-edge, UNA tx atomica destroy/eviction/stamp/audit, UN permission check al root, entry validity meccanica**); Piece 10 rotation (**fork C sweep ibrido: KMS coordina state machine rotating→sweeping→retired + completion per-schema, servizi owner rewrappano proprio schema, event+pull + boot self-heal, rotation SEMPRE cerimonia umana — cron vietato per aritmetica anchor, blob self-describing `wrapped:v1:<gen>:`, retirement mai forzato, NIST 800-57 OUP≤2y posture annuale/biennale**).
- **Piece 11 KMS internals CHIUSO**: thin service mutazioni+custodia mai read-path; wake = waker tiering Parte G ratificato; unification completa v1 (parte_B wrapped-pull, crypto_keys nativi, s3_credentials born-into, config secrets converge); genesis auto-bootstrap + fail-closed ERRxxx/RFC7807 unificato, entity non-FSE mai toccate; permission kms.rotate/initialize/recover/import + step-up MFA; Shamir 2-of-3 default compliance-prescribed (PCI 3.6.1.2/3.7.6, NIST 800-57, GDPR art32); commit anchor SOLO dopo K conferme VL2 (code separato share); VL1 copy-button-forced; KMS dorme in cerimonia async, K-esima conferma = wake trigger; UX dialog guidata binding.
- **Piece 12 data/model APERTO (2026-12-15)** — piece di composizione: le shape fisiche ereditano pieces 2/3/4/6/10/11 ratificati. Inventario artefatti: base tables mai colonne protette; ext wide 1-1 per-entity (canonica piece 4); crypto_keys per-schema DDL artifact unico cryptoKeysDdl() census-derived; RAM query index zero artefatti PG (piece 6 — tmpfs/hot-mirror RITIRATI, mai resuscitare). Emenda-vigilance: riferimenti pre-emenda alla patch-generation hot vanno riletti post-piece-6. Domande in analisi: Q12.1 entity discriminator su crypto_keys, Q12.2 ext column typing (derivazione candidata), **Q12.x uniqueness constraints su colonne secured = la fork fisica vera** (ciphertext random-nonce = indice unico impossibile in PG; deterministic encryption MORTA piece 6; RAM-index write-check race-safety da analizzare). Q12.1 EVAPORATA (user correction 2026-12-15 — era gia risposta nel ratificato): subject_id TEXT forward-compat subject kinds (evidence riga piano :878) + subject inline nel formato enc:v1 = entity discrimination gia predisposta zero-DDL-change, mai colonna nuova; micro-scelta residua bare-uuid vs entity-prefix solo estetica forensica. Uniqueness: analisi ragionata con utente — RAM-index da solo NON risolve (check-then-act cross-replica race); forma candidata Redis-registry SET NX atomico trust-domain-coerente con failure-direction sicura (phantom=falso-conflitto mai duplicato) + riconciliazione boot-scan gratis; in attesa decisione utente su real-need v1 vs design-pronto-futuro + dichiarazione unique nel decorator. USER CORRECTION binding: plaintext MAI in Redis (appendonly+volume = at-rest) — non solo exposure ma ERASURE-INTEGRITY: crypto-shredding non cancella residui Redis plaintext, la garanzia piece 2/9 collasserebbe; Redis-registry plaintext MORTO prima di nascere, errore agente assorbito. FORMA CORRETTA candidata: pg_advisory_xact_lock su (entity,column) — serializzazione cross-replica via PG stesso (precedente vault esistente) + delta-scan authoritative IN-LOCK (watermark: writers serializzati => scan cattura tutto, mai stale) + decrypt-compare in RAM pura; plaintext mai fuori RAM, erasure-integrity intatta, atomicita dal database; lock-ordering deterministico anti-deadlock; single-replica caso semplice gratis.

**RATIFICA utente 2026-12-15: hard-uniqueness su secured e' v1** (altrimenti debito di design) + dichiarazione unique nel decorator composable. WORKLOAD FACTS BINDING: 90% single-write per entity mai multi-entity; bulk edit FE cappato max 100 records; IMPORT = async long process per natura (come export). COST MODEL derivato e ratificato: scalabilita guidata da records-per-unit-time sulla colonna unique+secured, MAI da table size — perche RAM query index piece 6 e' gia lo specchio plaintext in RAM: equality check = hash lookup O(1) steady-state, il delta-scan copre solo le righe dal watermark (write-rate); table size impatta solo boot-rebuild (costo piece 6 gia accettato) e memory footprint (idem). Ceiling serializzazione = 1/critical-section per (entity,column) — centinaia/migliaia write/sec teorico vs domanda human-scale: mai raggiunto coi workload facts ratificati. ## PIECE 12 RATIFICATO + CHIUSO (2026-12-15) — data/model, contratto finale binding

1. **Artefatti fisici**: base tables mai colonne protette; ext wide 1-1 per-entity canonica; crypto_keys per-schema DDL artifact unico cryptoKeysDdl() census-derived (solo schema con entity secured); RAM query index zero artefatti PG.
2. **Keys**: una DEK per-record copre tutte le colonne secured della riga; subject=row uuid in subject_id TEXT forward-compat (entity discrimination predisposta nella stringa, mai colonna — Q12.1 evaporata); blob self-describing wrapped:v1:<gen>: rende la DDL frozen sufficiente, zero colonna generation.
3. **Hard-uniqueness v1**: advisory lock pg su (entity,column) + delta-scan authoritative in-lock + decrypt-compare RAM; plaintext mai fuori RAM, erasure-integrity intatta; failure-direction sicura; unique dichiarato nel decorator composable; workload facts binding (90% single-write, bulk cap 100, import async); cost model: scala su write-rate mai table size.
4. Erasure per-row-uniforme; destroy/rotation shape-agnostic come ratificato pieces 2/10.

**PIECES 1-12 RATIFICATI E CHIUSI. Piece 13 APERTO** (rollout/migration waves: come si arriva in produzione, migration unification custody, ordering).

**STATO SESSIONE 2026-12-15 (cold-start per sessione vergine)**: piece 13 ridotto dopo ERRATA no-production — leggere la sezione Piece 13 in fondo al piano. Stato: **in decisione utente sulla UNICA fork residua F13.1** (derivazione DDL artifact FLE: schema-diff layer vs synthetic entity pipeline). Tutto il resto (backfill, audit legacy, custody migration, backup, wake) è evaporato o derivato — NON riaprire. Dopo la decisione: scrivere contratto finale Piece 13, chiudere SUPER TIC, poi attendere autorizzazione TOC esplicita — mai partire in implementazione automaticamente.

**ERRATA ledgered (correzione utente 2026-12-15)**: la prima stesura di questa sezione (commit `7bbf94a`) analizzava la migrazione di dati plaintext **di produzione** — premessa falsa: **Primebrick non è in produzione**. Non esiste backfill di produzione, non esiste audit legacy plaintext, non esistono backup di produzione, non esiste `parte_B` raw-v1 da migrare: tutto ciò che era "migration wave" è in realtà *born-state* — il sistema finale nasce prima del lancio e lo stato dev è usa-e-getta. Le fork F13.2–F13.7 originali sono **evaporate**, non decise — ledger sotto con la ragione fisica di ciascuna. Lezione permanente: l'evidence dev era shape-valid, ma il framing "production migration" era invention — ennesima ricorrenza della non-rilettura del contesto; lo scope di piece 13 andava verificato contro lo stato reale della piattaforma prima di raccogliere evidence.

**Cosa decide davvero questo piece** (scope ridotto e corretto):

1. come la DDL degli artifact fisici FLE (ext tables + `crypto_keys`) entra nella machinery firmata — unica fork architetturale vera (**F13.1**);
2. la conferma derivata dell'ordering fresh-install (già ratificata nei pieces precedenti — qui si ledgera, non si ri-discute);
3. la definition of done del SUPER TIC.

**Tutto il resto è DERIVATO o EVAPORATO — ledger:**

| voce originale | stato | ragione fisica |
|---|---|---|
| deploy immutabile / Terraform | DERIVATO, chiuso | release = immagine immutabile versionata con `db-meta` dentro (`deploy-service.mjs` + `Dockerfile.microservice` + `build-docker.yml`); Terraform è artifact legacy stale di un solo servizio, irrilevante — non substrate, non fork |
| backfill dati plaintext esistenti | EVAPORATO | non esiste produzione; le ext tables nascono vuote al primo install e i valori secured nascono cifrati dal primo write |
| cutover/dual-write/freeze (F13.2) | EVAPORATO | non esiste nessuna finestra di transizione da gestire |
| avvio/controllo backfill (F13.3) | EVAPORATO | non esiste backfill |
| custody migration `parte_B` (F13.4) | EVAPORATO | custody unification completa v1 già ratificata (piece 11): `parte_B` nasce wrapped-pull nel sistema finale; il raw-v1 attuale è solo dev usa-e-getta |
| config secrets legacy (F13.5) | EVAPORATO | census piece 11 candidato C già ratificato: i secret escono da `config_entries` e convergono nella custody KMS — è implementation work born-state, non data migration |
| audit legacy plaintext (F13.6) | EVAPORATO | piece 7 ratificato: la audit row nasce ciphertext per costruzione (cifratura nel write-path prima del funnel); in produzione non esisterà mai una audit row plaintext |
| backup storici | EVAPORATO | non esistono backup di produzione |
| KMS wake dependency (F13.7) | EVAPORATO come fork architetturale | la priorità waker-vs-FLE è sequencing implementativo TOC/lane, deciso dall'utente lane per lane — non una forchetta di design; il contratto mesh (KMS-down non ferma steady-state) è già ratificato piece 1 |
| evergreen reclassification futura | DERIVATO, non problema oggi | utente 2026-12-15: **non ci sarà lancio senza la feature completa** — tutte le colonne secured nascono secured; se in futuro una colonna plaintext di produzione dovesse mai diventare `@FieldSecured`, quella transizione sarà un piano a sé con il suo TIC — non si costruisce machinery di backfill per un problema che non esiste |
| ordering fresh-install | DERIVATO (ratifiche piece 11) | genesis auto-bootstrap al primo boot + FLE write fail-closed finché anchor ceremony non committata; schema ext/crypto_keys creato dalle migration al boot prima del traffico (precedente `run-module-migrations`); nessun write secured possibile prima delle K conferme — invariante enforcement, non runbook |

**Evidence empirica raccolta (file:line, verificata in sessione):**

| evidenza | fatto meccanico | conseguenza piece 13 |
|---|---|---|
| `primebrick-dal-v3/src/migrations/engine.ts:321-433,445-565` | patch SQL firmati, advisory lock, registry atomico, review-gate, immutability sha | la DDL degli artifact FLE transita da qui — machinery di apply già pronta, zero nuova infrastruttura |
| `primebrick-dal-v3/src/schema-diff/emit-sql-patch.ts:186-215` | **audit tables: derivate a emit-time** — mai entity, shape fissa controllata dall'emitter, partman partitioning + retention + indici inclusi; il marker `isAuditable`/`auditRetention` nello snapshot guida l'emissione | precedente fisico esatto per `crypto_keys` (shape fissa): il diff engine già sa emettere tabelle fisiche derivate che non sono entity |
| `primebrick-dal-v3/src/meta/reason-companions.ts:1-22` + `src/builtin/reason-companions-decl.ts:1-20` + `build-entity-snapshot.ts:90-93` | **reason companions: classi entity SINTETIZZATE nel registry** (`withReasonCompanions`) — sono entity vere a tutti gli effetti: DDL compare gratis MA ANCHE meta serving, routes, dict facet, nav leaf, RBAC — perché sono dizionari user-facing e la superficie dominio è voluta | contro-precedente: la via "synthetic entities" accende per costruzione TUTTA la superficie dominio — esattamente ciò che piece 12 vieta per ext/crypto_keys (MAI-CRUD/meta/nav/MCP); usarla per FLE significa sintetizzare entity e poi costruire machinery di soppressione: inversione di responsabilità |
| `primebrick-v3-sdk/src/crypto/crypto-keys.ts:38-49` | `cryptoKeysDdl(schema)` canonical artifact già esistente: shape frozen `(subject_id text PK, wrapped_dek text NULL, created_at, destroyed_at)`, una tabella per owning schema | la forma della DDL di crypto_keys non si inventa: esiste già come artifact unico — manca solo chi la inietta nel diff |
| piece 12 ratificato (questo piano) | ext = wide 1-1 per entity; ext **evolve** col census: un nuovo campo `@FieldSecured` aggiunge una colonna ciphertext all'ext table | la derivazione puramente emit-time stile audit NON basta per ext: serve presenza nello snapshot entity-intent perché il diff possa emettere `ALTER TABLE ADD COLUMN` a census cambiato; crypto_keys invece è shape-fissa come audit |
| `primebrick-be-v3/docs/ai/db-patches.md` + `dal-v3/docs/dev-guide/migrations.mdx` | patch mai editabili, sign obbligatoria, mai hand-edit manifest/registry | qualunque opzione vinca, il prodotto finale è sempre patch firmata — la fork non cambia il contratto operativo, cambia solo DOVE vive la derivazione |

#### F13.1 — UNICA FORK ARCHITETTURALE RESIDUA: dove vive la derivazione degli artifact fisici FLE

Il problema concreto: il dev dichiara `@FieldSecured` su `customer_contacts.value` → devono esistere fisicamente in PG `crm.customer_contacts_ext` (wide 1-1, una colonna ciphertext per campo secured dell'entity) e `crm.crypto_keys` (una per schema). Chi porta queste tabelle dentro lo snapshot entity-intent da cui `primebrick-db compare` genera la patch firmata?

- **A — synthetic entity pipeline** (precedente `@ReasonOf`): una factory stile `withFleCompanions(registry)` sintetizza classi entity per ext/crypto_keys. DDL compare gratis — MA le classi sintetizzate accendono per costruzione l'intera catena downstream (meta/routes/nav/MCP/RBAC, esattamente come i companions dict) e servirebbe machinery di soppressione esplicita per rispettare il MAI-CRUD ratificato: si combatte il framework invece di usarlo.
- **B — derivazione fisica dentro schema-diff** (precedente audit tables): `buildEntitySnapshot` (o un post-step tipo `withFleArtifacts`) legge il census `@FieldSecured` dai meta entity e inietta ext/crypto_keys come entries *physical-artifact* nello snapshot — marker dedicato, mai `entityClassName`; l'emitter tratta crypto_keys come fixed-shape (audit-style) ed ext come tabella diffabile colonnare (così un nuovo campo secured in una release futura emette `ALTER TABLE ADD COLUMN` gratis); il write/read path runtime non è toccato perché legge i meta `@FieldSecured` direttamente, mai lo snapshot. Costo: machinery nuova nel diff engine; beneficio: impossibile per costruzione che gli artifact abbiano superficie dominio.
- **C — patch scritti a mano**: MORTA — drift/provenance inaccettabili per artifact permanenti.

Raccomandazione tecnica: **B**, per tre ragioni evidence-based: (1) il precedente audit tables dimostra che il diff engine è il layer dove le proiezioni fisiche non-entity già vivono; (2) A sintetizza superficie dominio che poi va soppressa — inversione di responsabilità; (3) piece 12 ratifica MAI-CRUD come invariante e B lo rende vero per costruzione, non per soppressione.

**Definition of done SUPER TIC (proposta DERIVATA)**: il SUPER TIC è completo quando F13.1 è ratificata e il contratto finale piece 13 è scritto in questa sezione senza fork aperte. A quel punto il piano è trascrivibile; il TOC **non parte automaticamente** — serve autorizzazione esplicita dell'utente, perché implementare significa scegliere milestone/spec/persistent proofs e toccare repo reali.
