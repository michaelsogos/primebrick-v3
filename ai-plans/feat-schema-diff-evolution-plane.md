# feat-schema-diff-evolution-plane — residuo root 17: golden contract per il piano evoluzione schema

> Wave plan — residuo 17 di `arch-polyglot-root.md:117`: "Schema-diff evolution
> plane (add-column/drift/rename heuristics) — estrazione golden + port per
> linguaggio". Frontiera fabric-wide deferita dal boundary W7.1 nel contratto
> stesso: il golden non la esercita, creation-plane sola.

## TIC — doc receipts (lette prima del design, mai dalla memoria)

- `arch-polyglot-root.md:117` — la riga del residuo: estrazione golden + port per linguaggio; "la struttura compare_snapshots è pronta senza redesign in tutte le lingue. È frontiera fabric-wide, mai debito python"
- `COMPLETED/arch-polyglot-python-microservices.md:5698` — deferral W7.2 verbatim: "add-column/drift/rename-heuristics contro db-snapshot sintetico (non runtime-entity ma completion del piano DDL)"
- `primebrick-dal-v3/src/schema-diff/schema-snapshot.ts:97-341` — `compareSnapshots` funzione pura: entity snapshot vs db snapshot → SchemaMetaDiffV2. Diff di tabelle/colonne/tipi/nullabilità/default/indici/FK; `generatedAt` volatile (:330); rename ambiguity → `renameHeuristicUserReviewRequired` + instruction agente: l'umano decide, mai auto-apply (:26-32)
- `primebrick-dal-v3/src/schema-diff/schema-rename-heuristics.ts:44-51,252-328` — ladder deterministico 6 tier (compatible_type same/adjacent/delta2 ordinal, weak untyped, ordinal-unavailable), greedy 1:1 con tie-break stabili (PK-pair poi lessicografico), zero float — materiale da contratto byte-exact per costruzione; `suggestedSql` embedded nell'outcome (:315)
- `primebrick-dal-v3/src/schema-diff/emit-sql-patch.ts:1-15,145` — `buildSqlPatchFromMetaDiff`: SQL pragma-sezionato (`-- pb:requires-review` gate, safe tx-wrapped, no-transaction per CONCURRENTLY, review section per rename/ALTER TYPE/SET NOT NULL/FK su tabelle esistenti, warnings per oggetti db-only mai emessi)
- `primebrick-dal-v3/src/schema-diff/schema-types.ts:1-90` — shape snapshot: SchemaColumnMeta/IndexMeta/ForeignKeyMeta — JSON puro, fixture-abile senza PG vivo
- `primebrick-v3-dal-py/src/primebrick_dal/schema_diff/` — port python COMPLETO già esistente: compare.py:25 compare_snapshots, emit.py:174 build_sql_patch_from_meta_diff, rename_heuristics.py:186 find_likely_renames — il port precede il contratto (mai misurato byte-exact)
- `primebrick-v3-fabric-spec/golden/migrations/vectors.json` — 11 casi: engine di APPLICAZIONE patch (apply/idempotency/tamper/review-gate/rollback) contro PG vivo — NON la semantica del diff. Territorio diverso, non si tocca
- `primebrick-v3-fabric-spec/golden/schema-ddl-generation/vectors.json` — 8 casi: emissione DDL di CREATE (piano creazione). Il piano evoluzione è ALTER/diff — superficie nuova, non estensione
- testee esistenti ts+py per migrations/schema-ddl-generation/schema-domain — il pattern harness è censito e stabile
- precedente contrattuale wave 18/19: fixture→extraction→golden→testee mirror→tribunale; volatile masking precedente write-modes `maskWriteVolatileDeep` censito in W8.1

censimento completo: sì — perimetro dichiarato: semantica compare/emit/rename TS+py, superfici golden esistenti, machinery estrazione. NON censito: stato rs/cs del modulo schema-diff (territorio estero, si misura via coordinamento cross-lane come da protocollo ratificato — la wave produce i mirror testee rs/cs come da wave 18).

## Design del contratto (derivato dal censimento)

**Superficie nuova**: `golden/schema-diff-evolution/vectors.json` — mai estensione di migrations o ddl-generation (territori semanticamente diversi: engine vs creazione).

**Forma dei casi**: arrange = coppia di snapshot sintetici JSON (entity + database) nella shape `schema-types.ts` — nessun PG vivo, nessuna runtime-entity: il diff è funzione pura dei due input. op = `compareSnapshots` + `buildSqlPatchFromMetaDiff`. outcome = diff JSON con `generatedAt` mascherato (precedente volatile-masking write-modes) + testo SQL byte-exact.

**Copertura minima del piano evoluzione** (dalla mappa semantica di compare):
1. add-column pulita (only-in-entity, emissione ALTER ADD nella safe section)
2. drop-column/db-only column (warning, mai DDL distruttivo auto)
3. rename non ambiguo tier 0 (same ordinal, compatible type) → suggestedSql + review section
4. rename tier 1-2 (adjacent/delta2)
5. rename ambiguo → `userReviewRequired` + colonne NON auto-risolte (la gate umana è contratto)
6. type mismatch / nullability mismatch / default mismatch
7. index: only-in-entity (CREATE CONCURRENTLY no-transaction), equivalence constraint-backed (nessun duplicate CREATE), mismatch same-name
8. FK: only-in-entity (review section su tabella esistente), mismatch ref
9. tabella only-in-entity intera (CREATE nuova = safe) vs db-only (warning)
10. ordinal metadata unavailable (tier 5 fallback)

**Mirror testee**: ts (reference) + py (il port esiste — si attende misura reale possibilmente con gap) + rs/cs mirror scritti per la coordinazione cross-lane (pattern wave 18: loro misurano, noi chiudiamo).

## Spec end-user (RED attesa)

`scripts/py-schema-diff-evolution.spec.mjs` nel workspace — verifica:
1. golden/schema-diff-evolution/vectors.json esiste con i casi minimi
2. extraction freshness byte-identica
3. tribunale ts verde su tutti i casi
4. tribunale py verde su tutti i casi (o expectations dichiarate se il port diverge — la misura decide)
5. rename-ambiguity gate presente nel golden (caso user-review)
6. emitted SQL byte-exact con sezioni pragma corrette
7. volatile masking: due estrazioni consecutive byte-identiche
8. matrix surgery preparata come wave 18

## Ledger operativo

| ts | evento |
|---|---|
| TIC chiuso | censimento completo con ricevute sopra; scoperta chiave: il port python del modulo è COMPLETO e mai misurato — la wave è prima di tutto contratto+misura, il porting residuo si vedrà alla misura |
| spec RED | 0/9 misurata — tutti i vettori falliscono sulla superficie mancante, zero falsi pass; V1-V9 coprono census/gate/masking/tribunale/pragma/wiring/mirror |
| fixture iterata | la fisica reale degli ordinali smentisce il design iniziale: colonne nuove inserite prima del rename competono nelle stesse finestre ordinali e mangiano il match — tier1/tier2 ridisegnati su buchi attnum da colonne droppate (attnum non rinumera mai, fisica PG onesta); ambiguità vera ottenuta via orphan senza metadati ordinali (snapshot legacy) — competingDatabaseColumns in tier 5 |
| tribunale | ts 12/12 primo colpo; py 12/12 byte-exact primo colpo nel container — il port precedeva il contratto ed era già conforme, come il deferral W7.2 predisse |
| wiring censito in corsa | extraction-invariants.json closed-world (exempt, stessa classe ddl-generation); manifest+registry 804→816; extract script package.json; dispatch run.ts; build-compliance ts+py |
| INCIDENTE matrix emit-only | l'oracolo emit della spec compliance-matrix RISCRIVE matrix.json in place dai report locali — in questa lane i report rs/cs vengono misurati contro la costellazione rs mid-migration (all-fail) e l'emissione consolida celle rosse fabbricate: corruzione ambientale misurata (804 casi cs/rs true→false, timestamp 18:21). Recovery: restore byte develop + surgery chirurgica verificata zero-diff su byte esteri. Condizione preesistente della lane, mai causata dalla wave — la pubblicazione matrix resta per surgery al merge, protocollo wave 18 |
| spec GREEN | 9/9 — inclusi V7 pragma review-gate e V9 mirror rs/cs |
| matrix surgery | superficie nuova inserita position 36, 12 casi ts/py green cs/rs honestly blank, zero foreign-case diff zero foreign-surface diff, 816/816 ts-pass consistente col census canonico |
| MERGED | feature/schema-diff-evolution-plane → develop via gitflow governato, pushato. Nessuna dipendenza da misura esterna: le celle cs/rs si aggiungono quando le lane misurano (precedente ddl-generation/RS-W53) |
