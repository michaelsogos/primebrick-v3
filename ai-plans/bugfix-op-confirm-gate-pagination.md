# bugfix-op-confirm-gate-pagination

## Context
`entity-op-confirm-gate.spec.ts` — dict row visibility flake. Root cause found 2025-12-03 via
failure screenshot: dict list paginates 25/page, temp rows (sort=990) land on page 2, never rendered.
Residual after partial fix: `locator.fill` timeout 30s on the search input — the placeholder locator
does not resolve. ALSO: residue rows `e2e_gate_%` accumulate in DB on every failed run (cleanup never
reached), worsening pagination monotonically.

## Doc receipts
- fe `docs/ai/dev-server.md` — golden rules: agent owns lifecycle, stack must survive the turn
- fe `src/lib/components/entity-dict-page/EntityDictPage.svelte:1208` — SearchBar usage `data_testid="dict-search"`
- failure evidence: `test-results/entity-op-confirm-gate-*/error-context.md` — fill timeout 30s

## Tasks
| # | Task | Status |
|---|------|--------|
| 1 | probe empirico DOM search input reale — DONE: placeholder e uno span overlay (HighlightedInput), mai un attributo nativo; input e dentro [data-testid=dict-search] | done |
| 2 | fix locator + ordering — DONE: search dopo lo switch di vista deleted; wait ridondante rimosso | done |
| 3 | GREEN spec completa — DONE: 8 passed in sessione | done |
| 4 | pulizia righe residue e2e_gate_% nel DB (valutare con utente) | pending |
| 5 | ledger + commit + push — done (b587033e) | done |

## Chiusura (2025-12-03)
Root causes trovate TUTTE via evidenza screenshot, nessuna teoria:
1. paginazione 25/page — righe temp in pagina 2 mai renderizzate
2. HighlightedInput: placeholder come span overlay — getByPlaceholder impossibile per costruzione
3. cold-compile dev-HMR mangiava il budget 30s del primo test seriale — portato a 60s
4. ordering stato: search compilata in vista non-deleted NON sopravvive allo switch deleted nella
   prima query — la search va compilata DOPO lo switch (ordine realistico utente)
VERDETTO FINALE: 8/8 green. NOTA per piattaforma: la combinazione search-attiva+switch-vista
potrebbe celare un bug prodotto minore (stato search visivamente presente ma non applicato
alla prima query della nuova vista) — da verificare con utente se rilevante per UX reale.

## Postilla finale (2025-12-03)
- ipotesi bug prodotto search×deletion-filter: FALSIFICATA dalla prova utente su lista clienti
  (sara→6, deleted→3, all→9 perfetto) — era artefatto di ordering del test. Nessun bug prodotto.
- nota dominio: TRIGGER vista SENT — "No results found" e' comportamento NORMALE, non anomalia
- cleanup DB eseguito con verifica: 80 righe e2e_gate_% (prefisso esclusivo tmpCode spec) eliminate,
  25 righe legittime rimangono — la paginazione torna a una pagina
- VOCE CHIUSA DEFINITIVAMENTE
