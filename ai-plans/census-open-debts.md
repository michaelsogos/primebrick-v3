# Census open debts — cross-campaign progress tracker

> Meta-plan nato 2026-12-13 per direttiva utente ("salva tutto nel piano per tracciare
> lo stato di progressione"). Censimento empirico dei debiti aperti attraverso TUTTI
> i piani attivi (non COMPLETED/). Aggiornare a ogni sessione che chiude/apre debiti.
> Fonte di verità per "cosa resta da fare nel workspace" — i dettagli restano nei piani linkati.

## Legenda stato

- 🟡 eseguibile — mappa completa, manca solo una sessione che lo prenda
- 🔴 decisione-utente — bloccato su ratifica, costo della decisione indicato
- ⚫ blocked — dipende da altro lavoro indicato
- 🟢 attivo — sessione parallela ci sta lavorando ora, non toccare

## Decisioni utente pendenti — costo quasi zero, sbloccano tanto

| piano | decisione | stato |
|---|---|---|
| `security-auth-bruteforce-hardening` row 15 | ratifica formale `success_reward:false` — zero codice, solo verdict | 🔴 |
| `security-auth-bruteforce-hardening` row 7 | canale notifica per security alerting admin | 🔴 |
| `security-auth-bruteforce-hardening` rows 9/10 | CAPTCHA + MFA enforcement — Fase 3 prodotto/policy | 🔴 |
| `bugfix-job-message-key-generation-loop` | divergenza doc-vs-practice `timeout:30000` boot-gate: o doc sanziona budget dichiarato o corpus migra a poll 5s | 🔴 |
| ~~`hook-enforcement-hardening` strato A~~ (re-homed 2026-12-29 in archival census) | CI server-side come strato anti-elusion definitivo — gli strati B/C/D coprono i cammini realistici di degradazione, il residuo poroso onesto (exec che scrive in repo mai citato nella sessione) si chiude solo lì. Attenzione: la ratifica "MAI CI" 2026-12-28 riguarda la conformance measurement, non questo strato — la decisione resta aperta | 🔴 |
| ~~`bugfix-e2e-boot-gate-timeout-debt` (a)-(d)~~ | **MORTA 2026-12-13 — verifica empirica sotto**: il refactor ha curato la causa, il limitatore faceva il suo lavoro contro una suite che si comportava da bot | ✅ chiusa-superata |

## Execution-ready (nessun blocco)

| piano | prossimo passo | stato |
|---|---|---|
| `arch-object-storage` | T4 implementazione v1 a slices — artefatti T3/T3bis GREEN con prova transazionale live | 🟡 |
| ~~`arch-polyglot-root` + `arch-polyglot-python-microservices`~~ | RISOLTO 2026-12-29 — programma python COMPLETO e archiviato in `COMPLETED/`: 46/46 superfici verdi, lib 3.0.1 PyPI, pilota production-shape; residui re-homed in arch-polyglot-root tasks 17/18/19 | ✅ |
| `licensing-compliance-engine` | J5 FE surface — badge VersionsPanel + service.record sheet; RED spec pinnata; zero BE transport change | 🟡 |
| `feature-user-locked-event-transactional-email` | ratifiche residue D-N1/D-DED1/D-L2/D-C1/D-AUTHOR + census autonomi (indipendenti dalla primitiva) | 🟡 |
| `security-auth-bruteforce-hardening` rows 12/8/11/6 | paste-filtering NON-FARE doc → indice auth_events → hardening guide → detection job (ordine crescente) | 🟡 |
| `refactor-e2e-auth-shared-worker-session` | D6 guard statico + D4 verifica passkey/mfa logout API-level | 🟡 |
| `bugfix-e2e-boot-gate-timeout-debt` | GREEN batch + p9 dei 45 literal migrati (7 file) — mai completati per l'anomalia rate-limit; DEBT-1 classificazione literal 10s/15s | 🟡 |
| `arch-service-tiering` | design Q&A risposte e ledgerate; status di avanzamento da confermare nella prossima sessione dedicata | 🟡 |

## Blocked su dipendenze interne

| piano | catena sbloccante | stato |
|---|---|---|
| `feature-user-locked` slice S-B | consuma primitiva `emitDomainEvent` di `arch-semantic-domain-event-emission` (tasks 5/8 deferred by design — mai hand-rolled) | ⚫ |
| bucket B e2e-auth (preview-lane) | attendeva cleanup bench cerebellum — **violazioni chiuse da cerebellum 2026-12-13 (row 21 ✅); validazione preview-lane ORA ESEGUIBILE da brief** | 🟡 sbloccato oggi |

## Attivi in sessioni parallele (non toccare)

| piano | fronte |
|---|---|
| `feature-website-content-review` | iter-7: screenshot che provano i claim + effetto scroll visibile; chrome doc-native evoluzioni in corso |
| `ai-definitiva-cerebellum` | v3 batch-1 GREEN 96/96 (2026-12-13); next batch/census decision = utente |
| `feature-field-security-fle` | piece 5 read-path analysis; F6.1 binding crypto + piece-8 masking guard placement pendenti ratifica |

## Cross-reference discovery (2026-12-13) — boot-gate vs refactor auth

L'anomalia che bloccò `bugfix-e2e-boot-gate-timeout-debt` (rate-limit cascade, login-per-test)
è la STESSA malattia che il master plan `refactor-e2e-auth-shared-worker-session` ha curato:
1-login-per-worker + session restore = opzione (b) implementata nello spirito.
Evidenza oggi: auth-login-boot 6/6 verdi + batch victim verdi, zero blocchi attivi.
Probe Redis live 2026-12-13 ~15:30: nessun `ip_block` attivo; solo tracker
`ip_penalty:auth-public:GET /api/v1/auth/config` livello 1, PTTL ~3.7h — NESSUN impatto
sul browsing manuale in questo momento (il blocco impatta solo se si sfora di nuovo il cap IP).
**VERIFICA EMPIRICA 2026-12-13 ~16:00 UTC (direttiva utente: mai speculare)**:
- PTTL penalty tracker probe incrociata: 13.257.743ms → 12.897.501ms in ~6min — decadimento uniforme, ZERO refresh → nessun nuovo penalty event durante le run di oggi;
- zero chiavi `*block*` attive; auth_events 48h: solo login/login_failed normali (43 login, tutti riusciti);
- verdict: la chiave è **archeologia** delle batch pre-refactor del 12-12 sera (login-per-test = comportamento da bot che il limitatore CORRETTAMENTE bloccava) — scade naturalmente, nessun impatto presente.
**Decisione (a)-(d) MORTA per intero**: (b) implementata dal refactor; (a)(c)(d) non servono — la suite post-refactor non colpisce il limiter per costruzione (1 login/worker + restore). Se mai una run futura sforasse il cap, sarebbe il segnale CORRETTO di una regressione bot-like nella suite — il limitatore che fa il suo lavoro, mai un problema da silenziare con esenzioni.
Restano aperti nel piano solo: GREEN batch dei file migrati (esecuzione) + DEBT-1 literal 10s/15s.

## Come si aggiorna questo file

A ogni chiusura/apertura debito: edit della riga + commit path-scoped workspace.
Quando un piano entra in COMPLETED/ la sua riga sparisce da qui.
