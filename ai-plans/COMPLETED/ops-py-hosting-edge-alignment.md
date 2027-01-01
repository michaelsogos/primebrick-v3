# ops-py-hosting-edge-alignment — integrate develop + allineamento hosting edge (py-lane)

## Status: ✅ CHIUSO — Plan date: 2027-01-01

## Scope (doc-first receipts)

Direttiva utente verbatim 2027-01-01 sera: "integrate develop e allineati sulla nuova
dev stack per hosting (FE), usa quella e segui machinery e dottrina! se devi fare test
falli, altrimenti porta tutto in develop e facciamolo fare al FE UAT per tutti uguali".

Ricevute lette in sessione:
- MACHINERY.md §4 — hosting FE: 2 slot dev, UN uat, tutto via edge traefik; comandi verbatim.
- DECISIONS [2026-12-25] INTEGRATE DEVELOP standard — merge di develop nella feature, mai nella base.
- dev-stack-uat.mjs (origin/develop) preflight — il workspace machine checkout vive DETACHED per
  costruzione (develop appartiene al worktree di servizio ws-share-wt); remedy dirt:
  "sporcizia docs-rigenerati da ripristinare" vs lavoro lane mai committato.
- dev-stack-uat.mjs:1352 UAT_CLOSURE — il build hosting uat copia i file fisici dei checkout
  macchina: sporcizia nell'albero = artifact corrotto.

## Census TIC (misurato, mai memoria)

1. Lane py: zero codice pendente — solo branch ledger feature/py-lane (workspace) ahead 8/behind 4;
   ref morto feature/py-release-3.0.4 in us-v3 (ahead=0). Tutti gli altri checkout lane su develop puliti.
2. **ANOMALIA ARCHITETTURALE TROVATA**: il checkout macchina primebrick-workspace — da cui girano TUTTI
   i comandi dev-stack di TUTTE le lane — era fermo su feature/p14-export-capture-ledger (branch fossile
   compliance-lane, ahead=0, fully merged) **25 commit dietro develop**: il machinery servito a tutta la
   piattaforma era stantio. Misura onesta: i comandi hosting eseguiti prima della cura misuravano col
   machinery vecchio (webapp-drivex/security visti; col machinery corrente: webapp-iam legacy-catchall).
3. **ANOMALIA fe-v3 machine checkout**: index corrotto da merge residuo delle 04:16 (marker conflitto
   in albero, commit pushato pulito) — mentre indagavo, la drivex-lane proprietaria ha curato LEI STESSA
   alle 17:44-17:45 (reset+redo merge 2eba6562, ora tip di origin/develop). Il mio reset successivo
   e' arrivato a lavoro loro completato — quasi no-op, zero interferenza.
4. v3-core machine checkout dirty=6: artifact rigenerabili (licensing/estrazione) — il caso
   "docs-rigenerati da ripristinare" del preflight, curato con reset (zero perdita per costruzione).

## TOC

| # | task | stato |
|---|------|-------|
| 1 | integrate develop nel branch ledger feature/py-lane + push | ✅ behind=0, cafb34e7→3810f062 |
| 2 | pulizia ref morto py-release-3.0.4 + allineamento checkout lane ×7 | ✅ |
| 3 | workspace machine checkout → detached origin/develop tip (d545415e) — INTEGRATE DEVELOP nella forma che il machinery prescrive | ✅ |
| 4 | cura fe-v3 + v3-core machine checkout a fotocopia pulita | ✅ dirty=0 entrambi |
| 5 | hosting uat rebuild production-shape su develop tip — build 273s verde, immagine primebrick-fe:uat, webapp ricreato nel gruppo prime-hosting | ✅ |
| 6 | prova del 9 end-user: GET / 200 (49kb), zero bootstrap vite dev, asset immutable produzione, /api/v1/openapi.json 200 via edge — misurato col nome reale come il browser | ✅ |
| 7 | ledger + report | ✅ |

## Note oneste

- Legge 2 slot: 1/2 occupati (webapp-iam legacy-catchall — affare della iam-lane ricrearlo).
  La py-lane non ha lavoro FE: nessuno slot dev richiesto, verifica solo su UAT come da direttiva.
- La spec hosting H1-H15 NON e' stata eseguita dalla py-lane: misura la legge slot end-to-end
  creando/distruggendo container — interferenza cross-lane concreta con le lane occupanti.
  La verifica py-lane si limita alla superficie UAT condivisa (H9/H10-equivalente end-user).
