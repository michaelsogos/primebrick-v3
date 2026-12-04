# bugfix-stop-gate-stdin-hang — hook timeout 15s: stdin sync-read blocca fino a EOF

## DOC RECEIPTS
| doc:line | what it says | how it applies |
|---|---|---|
| workspace AGENTS.md (governance edit rule) | workspace governance files: propose in chat, write after approval | approval ricevuta in chat ("provalo") |
| hooks/stop-gate.mjs:25 | `readFileSync(0)` sync read | il punto del difetto |
| node stdin semantics | sync fd-0 read on a pipe waits for EOF — no EOF no return | confermato da riproduzione empirica |

## Root cause (PROVATA in sessione, non ipotesi)
`readFileSync(0)` blocca fino a EOF del pipe stdin. Riproduzione controllata:
pipe scritta ma tenuta aperta → hook esce a 8024ms ESATTI alla chiusura manuale
di stdin. Con stdin chiusa subito: 0.21s col file di sessione reale (182KB).
Se l'harness Devin non chiude stdin prontamente, il hook pende fino al kill a
15s — e il gate non valuta NULLA: enforcement silenziosamente assente.

## Spec RED/GREEN (harness di riproduzione — già costruita, è la spec)
- RED (già provata pre-fix): pipe stdin aperta senza EOF → nessun exit entro 8s
- GREEN attesa: pipe aperta senza EOF → exit entro ~2s (cap), stesso verdict
- Controllo: stdin chiusa normalmente → exit veloce + comportamento identico

## Tasks
| # | task | status | evidence |
|---|---|---|---|
| 1 | root cause empirica | ✅ | pipe-open repro: exit a 8024ms solo alla chiusura manuale |
| 2 | fix async-stdin cap 2s in stop-gate + session-ledger + protocol-inject | ✅ | patch applicata ai 3 hook (crlf preservato), syntax check 3/3 |
| 3 | GREEN repro + controllo path normale | ✅ | OPEN-PIPE (RED era: hang oltre 8s): stop-gate exit 0 @2150ms, session-ledger @2083ms, protocol-inject @2074ms con output injection corretto. CLOSED-STDIN (normal path, no regressione): tutti ~65ms, output corretti. stop-gate su file sessione reale: pass coerente |
| 4 | ledger + commit + push | ✅ | questo commit |

## Nota collaterale (decisione utente richiesta, NON in scope)
session-ledger sovra-conta: 213 commits / 405 test_runs in una sessione con ~10
commit reali — classifier rumoroso, il gate valuta su dati degradati.

## VERDETTO — CHIUSO (2026-12-03)
Fix verificato con la stessa harness che aveva provato il RED: pipe stdin mai chiusa
→ exit pulita entro ~2.1s invece di hang infinito; path normale invariato a ~65ms.
Comportamento end-user intatto: protocol-inject emette l'iniezione corretta in
entrambi i path. Nota onesta: il cap a 2s copre il caso harness-che-tiene-aperto;
se l'harness non scrivesse MAI il payload il hook passa comunque (parse null → pass)
— stesso comportamento fail-open di prima, mai fail-closed per errore.
