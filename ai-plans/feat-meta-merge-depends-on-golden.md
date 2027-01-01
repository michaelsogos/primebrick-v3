# feat-meta-merge-depends-on-golden — residuo 18 root: caso golden depends_on cascade

> Wave py-lane — residuo `arch-polyglot-root.md` task 18. Presa in carico
> diretta per ordine utente 2026-12-29 ("quello è lavoro tuo, solo tuo") —
> nessuna domanda: la presa in carico è già scritta nei piani.

## census-closure (R1)

Fonti lette con ricevute file:linea:

1. `ai-plans/arch-polyglot-root.md` task table riga 18 — il residuo: "nessun
   port semantico richiesto (meta-merge già preserva — probe 2026-12-18);
   serve un caso dedicato nella superficie entity-meta-merge. Abilita gli
   esempi website del cascade ref".
2. `ai-plans/COMPLETED/evidence-polyglot-python-website-gaps.md:94-110` —
   probe 2026-12-18: colonna authored con depends_on esce dal merge con
   depends_on intatto (`{"field":"country","filter_field":"country"}`) e
   ref.entity derivato; FE consuma depends_on language-neutral
   (`primebrick-fe-v3/src/lib/entity-form/depends-on.ts:1-8`,
   `use-entity-ref-options.svelte.ts:25-28`) — va ufficializzato, mai portato.
3. `golden/entity-meta-merge/vectors.json` — 16 casi attuali (10 canonical +
   6 seq-bound da W-SEQDER.1); shape: input {entity, authored} → outcome
   byte-exact returned/thrown.
4. `primebrick-v3-fabric-spec/tools/meta-merge-fixture.ts:1-173` — meccanica
   fixture: classi TS decoratori dal, FIXTURE_ENTITIES registry, MergeScenario,
   executeMergeScenario pure-function mai PG live; il caso seq-bound (fixture C
   MergeSeqEntity :100-133) è il template esatto di questa wave.
5. `primebrick-v3-fabric-spec/tools/extract-entity-meta-merge.ts` (308 righe)
   — estrattore golden.
6. `primebrick-dal-v3/src/meta/column-constraints.ts:172-183` — il contratto
   ref è FATTO DI CLASSE: `@Ref` target o cloned_from self-ref; per-row
   risolve via `<key>_ref_entity/_ref_key` campi; :339-349 la guardia — authored
   ref/type restatement su colonna ref VIENE RIFIUTATO (throw già contrattuale).
7. `primebrick-dal-v3/src/entity/entity-decorators.ts:877` — `@Ref(entity)`
   PropertyDecorator; uso produzione `src/entities/entity-base.ts:49,56,72,93`.
8. `primebrick-v3-dal-py/src/primebrick_dal/meta_merge.py:190-195,413,439-440` —
   il port python deriva ref.entity identico (phys.ref_entity).
9. `harness/testees/py/entity-meta-merge-testee.py:1-150` — mirror python delle
   fixture in vocabulary nativo (EntityDecl/Column), stdin/stdout adapter.
10. Dottrina conformance: fabric-spec `AGENTS.md` — python testee DENTRO il dev
    container mai host (`docs/ai/conformance-environment.md` da leggere in TOC).

censimento completo: sì (perimetro: superficie entity-meta-merge, fixture
machinery, contratto ref TS+py, testee harness — il resto della pipeline di
compliance viene letto in TOC prima dell'esecuzione della misura)

## Design (TOC)

Fixture entity D — `merge_ref_items` (MergeRefEntity): famiglia canonica
audit+deletable + una colonna uuid `@Ref`-decorated. Casi golden nuovi:

- **C1 `merge/ref-depends-on-preserved`** (il cuore del residuo): authored
  fragment con colonna ref che porta `depends_on: {field, filter_field}`
  verbatim — atteso: depends_on preservato byte-exact, ref.entity derivato
  dalla classe, type ref servito, nessuna guardia innescata.
- **C2 `merge/ref-authored-throws`** (chiusura superficie ref, costo marginale
  zero): authored restatement di ref/type sulla colonna ref — atteso thrown
  con la guardia di column-constraints.ts:348 byte-exact.

Sequenza: spec RED → fixture TS + scenario estrattore → mirror python nel
testee → ri-estrazione golden (oracle byte-exact) → misura tribunale nel dev
container (dottrina) → ledger. Il caso rs/cs viene misurato onestamente dal
machinery — se il port manca, expectations file come da dottrina surface-alerts
(ma senza dichiarare rosso-voluto nuovo senza evidenza: si misura prima).

## Ledger esecuzione

- 2026-12-29 TIC: censimento chiuso, presa in carico diretta utente.

### INCIDENTE ambientale lane-py — junction pnpm rotte (riparato in-wave)

Durante l'estrazione golden: EACCES nativo su `primebrick-workspace/node_modules/.pnpm`.
Misura: il 29/12 ore 15:14-15:21 un processo estraneo ha ricostruito lo store pnpm
condiviso della lane scrivendo junction con target RELATIVI in forward-slash dentro
i dati reparse (tag 0xa000001d) — NTFS esige path assoluti per le junction: rotto
per TUTTI i nativi (node EACCES, bun ENOTDIR), funzionante solo per MSYS che risolve
testualmente. Stato stabile-rotto da 3 ore, nessun owner a riparare. Lane sana di
riferimento (rs): junction vere tag 0xa0000003 target assoluti. Diagnosi chirurgica:
link ESTERNI repo (symlink relativi 0xa000000c) sani e nativamente funzionanti —
rotture solo le 2820 junction interne .pnpm. Riparazione meccanica in-wave: script
`rm`(MSYS)+`mklink /J`(target assoluto) per ogni link, procedura provata su singola
junction prima della massa (node verify true). Lezione architetturale: il wiring
condiviso della lane e' infrastruttura critica senza owner ne' watchdog — una sua
rottura blocca ogni esecuzione nativa della lane in modo invisibile a chi la causa.

### Ledger esecuzione — contratto estratto e misurato (2026-12-29 sera)

| passo | evidenza |
|---|---|
| spec RED | 3 fail misurati (V1 caso assente, V7/V8 tribunale mai corso) — commit `3bf0d34` |
| implementazione | fixture MergeRefEntity in meta-merge-fixture.ts (due colonne uuid @Ref customer/local_address), caso merge/ref-depends-on-preserved nell'estrattore (specchio produzione crm customer_accounts/list-config.ts:31), mirror py testee (Column ref_entity) + mirror rs testee (#[ref_entity] — macro verificata primebrick-dal-macros lib.rs:396) |
| INCIDENTE junction | vedi sezione sopra — ~2800 junction riscritte con target assoluti; errore intermedio mio: prefisso DD: doppio nel batch (mklink non valida i target — FAILMK zero ma junction spazzatura; lezione: verificare UN item nativamente prima della massa, non dopo) |
| estrazione | 17 casi, ok su tutti i returned attesi; outcome riferimento ispezionato: depends_on verbatim + ref derivato su entrambe + fatti fisici — contratto esatto |
| census | registry/test-cases.json rigenerato (805 casi totali), manifest count 16→17 |
| TRIBUNALE | **ts 17/17, py 17/17 byte-exact** — zero modifiche ai port; spec end-user **8/8 GREEN** |
| commit contratto | fabric-spec feature/meta-merge-depends-on-golden pushato |
| coordinamento rs | nota in devin-workspace/DECISIONS.md mergiata in develop `fa17ebe` (conflitto append con iam-lane risolto tenendo entrambe) — visibile a tutte le lane al prossimo session start |
| misura rs in-lane | decisione: misurare qui (mount read-only, mai mutazione foreign). Docker NON attraversa junction NTFS nei bind mount (misurato) → copie lane-locali; worktree rs-lane in mutazione attiva E con API EntityService rotta sul branch (fle testees non compilano) → **copie da `git archive develop`** — target semanticamente esatto; meta_merge.rs+macros gia' verificati byte-identici a develop |
| compliance full-run | completato come evidenza ambiente: ts tutte verdi, py verde ovunque eccetto secret-vault-reader 1/6 FAIL 5 (FOREIGN, mai mio perimetro), cs/rs falliti per repos assenti al momento della fase — matrice rigenerata locale NON committabile (blanking celle estere), da scartare; surgery su base develop come da procedura ratificata |
