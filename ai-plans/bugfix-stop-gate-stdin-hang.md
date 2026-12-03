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
| 2 | fix async-stdin cap 2s in stop-gate + session-ledger + protocol-inject | 🔄 | stesso pattern verificato in tutti e 3 (grep readFileSync(0) x3) |
| 3 | GREEN repro + controllo path normale | ⏳ | |
| 4 | ledger + commit + push | ⏳ | |

## Nota collaterale (decisione utente richiesta, NON in scope)
session-ledger sovra-conta: 213 commits / 405 test_runs in una sessione con ~10
commit reali — classifier rumoroso, il gate valuta su dati degradati.
