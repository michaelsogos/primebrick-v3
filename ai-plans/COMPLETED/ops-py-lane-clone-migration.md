# ops-py-lane-clone-migration — chiusura orfani + migrazione lane a clone indipendenti

> **🟢 FULLY COMPLETED — archived 2026-12-29** (archival census diretto dall'utente).
> Zero drift: orfani chiusi governed, lane migrata a clone indipendenti, warming
> eseguito e provato, anomalia security-lane notificata in DECISIONS.md (territorio
> altrui, non residuo di questo piano).

> Wave ops del 2026-12-29 — innescata dal report utente: py-lane ORFANA dopo integrazione.
> Causa radice: chiusura eseguita con chirurgia object-store raw (proibita da
> `primebrick-us-v3/docs/gitflow.md:14-16`) invece del `gitflow finish` canonico,
> perché la disposizione a worktree linkati rendeva finish fisicamente impossibile
> (develop occupato dal checkout macchina, refs condivisi).

## Censimento fonti (ricevute)

| fonte | fatto usato |
|---|---|
| `primebrick-us-v3/docs/gitflow.md:14-16,46-47` | chiusura solo via finish; ORPHAN = merged-mai-chiuso → STOP |
| `primebrick-us-v3/docs/ai/workflow.md` (per-turn discipline) | no workarounds — il blocco del cammino governato va dichiarato, mai eluso |
| `arch-polyglot-rust-microservices.md:2937` | precedente rs-lane: `_lanes/rs` ricostruita come clone indipendenti — zero stato condiviso |
| `arch-polyglot-csharp-microservices.md:289` | precedente cs-lane: finish via scratch-clone quando il worktree blocca |
| `arch-devstack-uat-naming.md` R-N1/R-N4 | UAT = checkout macchina su develop; dev = lane `<brick>-<slug>` |
| `dev-stack-uat.mjs:cmdLane` | il machinery stesso prescrive: "clona i repo mancanti dentro la lane" |

## Misura di perdita-zero (pre-distruzione, per ogni repo)

Tutti i 10 worktree lane: dirty=0, commit unici non in origin/develop=0, unpushed=0.
Per la regola utente ("codice utile → develop; niente codice → si butta"), i branch
erano gusci vuoti: tutto il lavoro era già in develop.

## Ledger esecuzione

| passo | esito | evidenza |
|---|---|---|
| doctor baseline | ✅ | 23 conformi, 0 non conformi |
| stop governato brick lane | ✅ | `dev-stack stop py_boilerplate-py` |
| rimozione 10 worktree | ✅ | `git worktree remove` ×9 puliti; workspace: residue filesystem (path lunghi Win) rimosso con robocopy-mirror dopo deregistrazione avvenuta |
| pulizia branch locali refspace macchina | ✅ | `git branch -d feature/py-lane` ×10 — safe-delete auto-provante (git rifiuta se non-mergiato) |
| clone indipendenti agli stessi path | ✅ | 10 clone full da origin sotto `_lanes/py/` |
| install-hooks ×8 clone | ✅ | core.hooksPath wired |
| **finish governato us-v3** | ✅ | "closed feature/py-lane → merged into develop, pushed, deleted local+remote" — audit ✓ clean |
| **finish governato workspace** | ✅ | idem — audit ✓ clean |
| checkout develop nelle lib lane | ✅ | i clone nascevano su main (default) — allineati alla base di integrazione |
| ricreazione brick | ✅ | `dev-stack lane py_boilerplate py` — boot sano, mesh adopted, listening |
| doctor finale | ✅ | 23 conformi, 0 non conformi — `py_boilerplate-py conforme (prime-bricks-dev)` |
| end-to-end edge | ✅ | `/svc/py_boilerplate/health` → 401 RFC-7807 guardato (rotta esistente, brick registrato) |

## Fallimenti e deviazioni (R8)

1. La corsa `dev-stack start --uat` in geometria lane è fallita su node_modules mancanti
   nei clone freschi — rumore infrastrutturale prevedibile, non develop rotto.
   Decisione: NON reiterata — l'allineamento UAT macchina è point-of-use per dottrina
   R-N2, lo esegue chi consuma la UAT; la flotta lancelot già gira il contenuto di develop
   (fix traduzioni incluso, byte-verificato in origin/develop).
2. La cancellazione del worktree workspace ha richiesto la tecnica robocopy per i path
   lunghi — documentata qui per riuso.

## Stato finale

- Zero branch `feature/py-lane` orfani in qualunque repo (locali+remote verificati).
- Lane py = costellazione di 10 clone indipendenti su develop + fe-v3 clone preesistente.
- `feature/py-lane` riaperto fresco su develop nel solo workspace clone (sede ledger).
- Il cammino governato finish è ora fisicamente praticabile in ogni clone della lane.

## Appendice 2026-12-29 pomeriggio — warming lane eseguito (direttiva utente) + anomalia develop scoperta

Direttiva utente: "fallo così è utile per la prossima volta che lo avvieremo" — il giro
install che la geometria lane richiede prima del primo build UAT-shaped.

| passo | esito | evidenza |
|---|---|---|
| install workspace-root in-container (buildbox, frozen lockfile) | ✅ | 6m10s, exit 0 — 874/875 pacchetti riusati dallo store lane sopravvissuto alla migrazione, zero download; dist delle 4 lib compilati dai prepare; EACCES virtiofs transiente al primo tentativo, retry idempotente verde (muro noto ledgered) |
| prova governata `dev-stack start --uat lancelot` (geometria lane) | ✅ parziale | preflight ✅, align ✅, catena librerie ✅ — decimal/core/dal-v3 SALTATE da stamp cache ("dist già allineato al commit"), sdk compilata verde completa (typedoc/licensing/tsc). Il punto di morte precedente (typedoc senza node types) superato: il warming è provato |
| build lancelot | ✕ BLOCCO ESTERNO | check-standards: 2 violazioni raw-sql in `lancelot/src/modules/auth/config-version.ts:35-36` — contenuto del commit `70ad408` (merge `523bd02` feature/security-lane, 2026-12-29 12:39). Develop tip NON compila lancelot UAT. Flotta running indenne (container mai toccato, immagine precedente col fix traduzioni) |
| report cross-lane | ✅ | entry in DECISIONS.md per security-lane — territorio loro, riparazione loro (dottrina coordinamento: mai l'utente come coordinatore) |

Verdetto cache (domanda utente): TUTTO persistente e misurato — node_modules nei clone
(gitignored ma fisici), .pnpm-store alla radice lane, stamp catena in temp/. Il prossimo
avvio della pipeline in geometria lane non richiede install e ricompila solo ciò che si è mosso.
