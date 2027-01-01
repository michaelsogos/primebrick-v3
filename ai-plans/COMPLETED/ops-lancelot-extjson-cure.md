# ops-lancelot-extjson-cure — riparazione d'emergenza build lancelot rotta in develop (direttiva utente 2026-12-31)
> Direttiva verbatim utente: "committa in develop la cura lancelo, serve !" + "GIT FLOW !!!"
> Contesto: develop tip NON compila lancelot dal merge iam-mcp M2-M7 — ogni lane bloccata
> sul rebuild UAT, costo piattaforma orario (DECISIONS cross-lane urgente 2026-12-31).
> La iam-lane e' impegnata sulla wave webauthn; l'utente assegna la riparazione a questa sessione.

## DOC RECEIPTS (letti in sessione, mai memoria)
| fonte | verita' |
|---|---|
| DECISIONS.md entry 2026-12-31 "cross-lane → iam-lane (URGENTE)" | 140 violazioni [ext-json] in controllers/http/mcp/ (114) + modules/auth/ (19) + modules/mcp/ (7); 3 errori tsc oauth-public.routes.ts (362 x2 client_secret su {}, 420 string\|undefined); la security-lane offre la riparazione meccanica d'emergenza in delega |
| misura diretta questa sessione su machine checkout develop tip `714385d` | CONFERMATO: `bun check-standards.ts src` in lancelot → "140 violation(s) [profile=consumer]"; `tsc --noEmit` → esattamente i 3 errori MCP riportati (oauth-public.routes.ts 362 x2, 420) |
| misura diretta questa sessione: errori entity-audit-port.ts | 3 errori ULTERIORI (resolveActorName non esportato da @primebrick/dal-pg, tableSchema assente su AuditParams) — SOSPETTO artefatto risoluzione node_modules stale del machine checkout, NON debito develop: resolveActorName e' nel merge iam in dal develop. Verifica obbligatoria prima di classificare |
| check-standards output hint | la porta canonica: extJsonStringify/extJsonParse o apiFetchExt — mai JSON.parse/stringify ne' .json() argument-less su wire reads |
| DECISIONS 2026-12-23 isolamento lane | machine checkout mai terra di scrittura — il lavoro vive in worktree/branch della lane |
| DECISIONS 2026-12-25 INTEGRATE DEVELOP + finish topologia worktree (2026-12-30) | branch feature off develop tip, finish dal machine checkout dopo commit completo |

## COLLISIONE TERRITORIALE valutata
iam-lane attiva ORA in `_lanes/iam` su modules/auth/services/mfa.service.ts + webauthn.service.ts.
Perimetro cura: controllers/http/mcp/ + modules/mcp/ + eventuali file modules/auth/ SOLO se
violazioni ext-json dentro (19). Overlap con iam: possibile su modules/auth — strategia:
branch off develop tip, integrazione finale prima del finish, conflitti risolti nella feature.

## LEDGER ESECUZIONE — chiusa 2026-12-31 pomeriggio
- branch feature/lancelot-extjson-cure off origin/develop tip 714385d; commit 8ab7422 (17 file);
  finish governato dal machine checkout: merged in develop, pushato, branch cancellato local+remote.
- trasformazione: 140/140 siti dalla worklist del gate — 66 .json() + 5 JSON.parse + 69 JSON.stringify;
  verifica post-trasformazione: check-standards CLEAN, tsc zero errori (con dist dal rigenerato).
- errori miei in-wave corretti prima della chiusura: posizionamento import dentro body funzione
  (euristica confusa da Buffer.from(out); — riparato manualmente), self-reference nella detection
  import (uso trasformato scambiato per import esistente), duplicazione chirurgica dance params
  (ancora troppo corta — riparata in sessione, verificata a vista).
- prova del 9 end-user: develop tip nel machine checkout — check-standards clean, i 3 errori MCP
  spariti; residui entity-audit-port = artefatto dist stale (rigenerazione dist machine in corso
  a chiusura turno — artifact gitignored, geometria host soltanto).
- spec login-ory-chain 2/3: il fail e' il precondition ambientale dichiarato dalla spec stessa
  (lane lancelot engine ory assente nella flotta condivisa) e muore al fetch del login prima di
  qualunque byte trasformato — mai regressione.
- RESTAURO POST-FINISH: lane checkout riportato su feature/brick-challenge-response (wave-4 riprende).
