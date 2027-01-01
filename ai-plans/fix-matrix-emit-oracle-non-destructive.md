# fix-matrix-emit-oracle-non-destructive — l'oracolo emit-only non riscrive mai la matrice

> Wave piccola ratificata dall'utente (opzione A, 2026-12-30): "il controllo
> diventa non-distruttivo: rigenera in un file temporaneo e confronta, mai
> riscrivere in place". Enforcemenet-over-verification applicato alla
> corrosione misurata nella wave schema-diff-evolution.

## TIC — doc receipts

- `primebrick-v3-fabric-spec/tools/build-compliance.ts:296` — parsing flag `--emit-only`
- `primebrick-v3-fabric-spec/tools/build-compliance.ts:299-330` — fase 1 misura: salta in emit-only; il rifiuto di emettere su report python mancanti (:322) dichiara la dottrina "mai matrice su evidenza assente"
- `primebrick-v3-fabric-spec/tools/build-compliance.ts:360-402` — la scrittura surface-alerts è DENTRO la fase 1 (mai eseguita in emit-only) — fuori perimetro del fix
- `primebrick-v3-fabric-spec/tools/build-compliance.ts:538-540` — LE DUE SCRITTURE INCONDIZIONATE di matrix.json/matrix.md: il punto di corrosione. In emit-only queste riscrivono la matrice committata dai report locali parziali/stale
- `primebrick-v3-fabric-spec/specs/compliance-matrix.spec.ts:305-311` — l'oracolo che invoca `--emit-only` e confronta i byte prima/dopo: il trigger della corrosione ad ogni `bun test` in lane parziali
- incidente misurato 2026-12-29 (ledger feat-schema-diff-evolution-plane.md): una run di suite ha riscritto 804 casi cs/rs true→false con timestamp 18:21 — matrice working-tree corrosa fino al restore chirurgico
- DECISIONS.md 2026-12-29 nota cross-lane: "la pubblicazione matrice resta per surgery chirurgica su byte develop — mai per emissione locale in lane parziali"

censimento completo: sì — perimetro dichiarato: le due scritture finali e il loro unico invocatore di contratto. NON censito: la fase 1 misura (fuori perimetro, mai toccata).

## Design

- `--emit-only` diventa oracolo READ-ONLY: computa i byte che l'emissione produrrebbe, confronta con i file committati, exit 0 se identici / exit 1 con messaggio di drift esplicito. MAI writeFileSync.
- modo pieno (`compliance:update`): invariato — la rigenerazione legittima scrive come oggi.
- l'oracolo permanente in compliance-matrix.spec.ts: il contratto prima/dopo diventa la prova di NON-DISTRUTTIVITÀ (bytes immutati anche quando il drift esiste), il segnale di drift vive nell'exit code.

## Spec end-user

`scripts/matrix-emit-only-non-destructive.spec.mjs` nel workspace:
1. emit-only su matrice byte-identica ai report → exit 0, file immutati
2. emit-only in presenza di drift (report stale/mancanti — la condizione naturale di questa lane) → exit 1 con messaggio drift, E I FILE RESTANO BYTE-IDENTICI A PRIMA (la proprietà anti-corrosione)
3. la scrittura legittima sopravvive: il modo pieno conserva writeFileSync (verifica statica sul sorgente)
4. l'oracolo permanente nella spec matrice esiste e invoca emit-only

## Ledger operativo

| ts | evento |
|---|---|
| TIC chiuso | ricevute sopra; scoperta strutturale: la scrittura alerts è già confinata in fase 1, il perimetro del fix sono esattamente due righe |
| spec RED | 1/4 — la corrosione si e' riverificata dal vivo durante la misura stessa (V2: file mossi, exit 0); evidenza perfetta del meccanismo |
| fix + GREEN | 4/4 — drift exit 1 con messaggio esplicito, file byte-identici attraverso la run, zero scritture non-guardate nel sorgente. Prova del 9: run diretta in questa lane (drift garantito) — verdetto drift urlato, matrice mai mossa |
| MERGED | feature/matrix-emit-oracle-non-destructive → develop (merge f1bfdeb), zero consumatori del vecchio comportamento verificati |
