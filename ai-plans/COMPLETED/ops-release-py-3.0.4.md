# ops-release-py-3.0.4 — patch release python libs: le superfici certificazione ai consumatori pip

# ⚠️ TURN PROTOCOL — READ THIS BLOCK EVERY TURN. IT IS THE WORKFLOW.

Every turn, in this order, NO EXCEPTIONS:
1. Read this whole plan — this block IS the operative workflow.
2. Fill in DOC RECEIPTS below before any action (cite doc:line).
3. State of the world = VERIFICATION LEDGER, never your memory.
4. Execute only the declared scope. Anomaly → STOP → report, max 2 retries.
5. TIC verifies everything verifiable BEFORE execution.
6. Before closing: write verdict + ledger + next step into the plan.
7. Prova del 9: every state claim carries `file:line`.
8. Non-vacuity: every prova del 9 carries evidence the problem existed BEFORE the fix.

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| ops-release-py-3.0.2.md CHIUSURA | la procedura treno e' provata end-to-end: version-sync inter-pin auto-allineato, extraction fail-closed geometria full-sibling, governance+compileall container 3.13, finish governati, tag-trigger OIDC publish, spec end-user pip-probe | la wave 3.0.4 esegue la stessa catena, mai inventata |
| release-chain.ts:57-63 (3.0.2 receipts) | i repo python nella chain in ordine core-py → dal-py → sdk-py; layout fisico machine | esecuzione nei checkout macchina D:/git/primebrick/primebrick-v3-*-py — puliti, su develop |
| release-chain.ts:162-175 | buildRepo python = `python specs/check_governance.py` + `compileall` su host | la verifica autorevole resta container 3.13 (nota host-3.14 del piano 3.0.2) — la wave la aggiunge come passo esplicito |
| release-chain.ts:244-252 | drift guard solo per lib TS reference — py mai bloccate | run py-scoped legittima per design W-ALARM.3 |
| DECISIONS conformance guard (2026-12-28) | "l'utente python finale deve poter aggiornare le lib pip e trovare la superficie gia' implementata" — assioma di prodotto | il contenuto di questo treno: le superfici certificazione mergiate in develop non sono su PyPI — l'assioma e' violato nell'artefatto pubblicato finche' 3.0.4 non esce |
| py-release-verify.spec.mjs + probe (us-v3 scripts) | la spec end-user misura il consumatore pip in container pulito: install da PyPI pubblico + asserzioni comportamentali, mai meccanismo | la wave la aggiorna a 3.0.4 + asserzioni superfici certificazione PRIMA dell'esecuzione — RED non-vacuo per costruzione |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2027-01-01 | git log 3.0.3..origin/develop ×3 | CENSUS | core-py: canonical-json port (6356c94+ddecf90); sdk-py: enrollment+runtime identity+registration proof (0529b01), vault custody wave-5 (522901a), wave-6 persistent identity (e060325); dal-py: solo merge-main 965eae6 (zero contenuto nuovo — il treno lo ripubblica per coerenza inter-pin) | scope confermato |
| 2027-01-01 | stato checkout macchina ×3 | CENSUS | tutti develop puliti, behind 0 ahead 0 vs origin/develop | pronti alla chain |
| 2027-01-01 | branch orfani ×3 | CENSUS | core feature/ed25519-signature-contract, sdk auth-contract-realignment + export-tombstone-p8: tutti 0 unmerged — detrito merged, non bloccante | nessuna azione |
| 2027-01-01 | artifact estrazione su develop | CENSUS | canonical_json gia' in core-py docs/dev-guide/_extracted/api.json + api-reference.mdx; brick_enrollment+runtime_identity gia' in sdk-py — i feature branch hanno rigenerato i docs nel merge | verifica byte-stabilita' in preflight, nessun gap atteso |
| 2027-01-01 | superfici da asserire nel probe | CENSUS | core canonical_json.canonical_json(value)->str (:143); sdk runtime_identity.load_or_generate_runtime_keypair(state_dir) (:112); sdk brick_enrollment generate_runtime_keypair/runtime_keypair_from_seed (:53/:68) | probe assertions disegnate |
| 2027-01-01 | governance+compileall container 3.13 full-geometry ×3 | GREEN | core/dal/sdk tutti verdi nel container effimero python:3.13-slim con deps esatte e PYTHONPATH family | preflight superato |
| 2027-01-01 | estrazioni byte-stabili ×3 | GREEN | zero diff dopo ri-estrazione in geometria corretta in tutti e tre i lane checkout — gli artifact develop sono onesti | preflight superato |
| 2027-01-01 | dry-run chain | TRAPPOLA MISURATA | senza --all: dal-py skip(clean) → sdk 3.0.4 avrebbe pinnato dal==3.0.4 MAI pubblicato — la malattia 3.0.2 riprodotta dal treno misto. --all forza il bump uniforme (release-chain.ts:21 design) | esecuzione con --all (treno uniforme ×3) |
| 2027-01-01 | governance su host python 3.14 | RED STRUTTURALE | extraction-drift ForwardRef su host — la chain tool buildRepo esegue governance su host = dead-stop certo. RATIFICATO: estrazione MAI su host, container 3.13 sempre (DECISIONS 2026-12-31) | percorso MANUALE chain-driven come il treno 3.0.3 — sequenza release-chain.ts:368-430 trascritta, verifica build in container |

## Status: ✅ CHIUSO — Plan date: 2027-01-01

## Scope della wave (dichiarato, mai creep)
1. spec end-user aggiornata a 3.0.4 + asserzioni certificazione (canonical_json byte-form, runtime identity persistence, enrollment keypair deterministico) — RED misurato (3.0.4 non esiste su PyPI)
2. preflight: host python presente, governance GREEN container 3.13, estrazioni byte-stabili geometria full-sibling, dry-run chain
3. esecuzione MANUALE chain-driven scoped ai tre repo py (3.0.3 → 3.0.4, --all uniforme) — la chain tool non puo' girare: buildRepo esegue governance su host 3.14 = drift ForwardRef strutturale (gap gia' ledgered al proprietario release-chain 2026-12-31: "build python su host impossibile qui — delegare al dev container 3.13"; qui si MISURA che il gap e' bloccante e permanente finche' aperto)
4. verifica CI publish PyPI ×3
5. spec GREEN end-user in sessione in container pulito
6. spec machinery finita in us-v3 develop + ledger + cross-lane note + report

FUORI SCOPO (dichiarato): bump pin produzione boilerplate/base-image (wave separata con verifica
pipeline UAT — il pin vive in us-v3/py-boilerplate); chain trasversale TS; qualunque implementazione
di codice libreria (il contenuto e' gia' tutto in develop, misurato verde al tribunale).

## TOC — esecuzione

| # | step | stato |
|---|---|---|
| 1 | spec RED end-user pip-probe 3.0.4 — RED misurato non-vacuo: `ERROR: No matching distribution found for primebrick-core==3.0.4` (from versions: 3.0.0-3.0.3); spec machinery committata feature/py-release-3.0.4 fd960e8 | ✅ RED corretto |
| 2 | preflight chain — governance×3 GREEN container, estrazioni byte-stabili, dry-run corretto con --all, trappola treno-misto misurata e disinnescata | ✅ preflight |
| 3 | esecuzione MANUALE chain-driven ×3 — core-py finish pulito (bump 4c7d681), dal-py (5b2c725), sdk-py (01bb98e); build-verify GREEN container 3.13 ×3, docs byte-stabili ×3, pin family auto-allineati (dal core==3.0.4, sdk core+dal==3.0.4); tag 3.0.4 su origin ×3, main allineato ×3, back-merge ×3 | ✅ eseguito |
| 4 | verifica CI publish PyPI — Release 3.0.4 success ×3, propagation CDN completata: core/dal/sdk tutti visibili 3.0.4 su PyPI pubblico | ✅ |
| 5 | spec GREEN end-user in sessione — 9/9 PASS in container pulito su artifact PyPI pubblico: train versions consistent, ed25519, tombstone, tri-state, machine: grammar, org/team, + le tre certificazione (canonical-json byte-exact, runtime identity persistence adopted-existing, enrollment deterministic) | ✅ GREEN |
| 6 | spec machinery finita in us-v3 develop (fd960e8 mergiato, branch chiuso); DECISIONS cross-lane ×2 in develop workspace (ce254297): treno 3.0.4 + gap chain confermato bloccante | ✅ |

## CHIUSURA — wave completata verde end-user

Treno 3.0.4 pubblicato e misurato dal consumatore: pip install primebrick-{core,dal,sdk}==3.0.4
da PyPI pubblico in container pulito, 9/9 asserzioni comportamentali verdi — le superfici
certificazione (canonical-json, enrollment, runtime identity, custody) sono ora disponibili a
qualunque autore python via pip. Non-vacuita' garantita dal RED pre-release misurato in sessione
("No matching distribution found for primebrick-core==3.0.4", versions 3.0.0-3.0.3).

Note oneste di chiusura: (1) la chain tool resta inutilizzabile per python su questa macchina —
il percorso manuale chain-driven e' la via finche' il proprietario non chiude il gap container;
(2) la trappola treno-misto (--all obbligatorio quando un membro della famiglia e' clean) e'
ora ledgered: senza --all il pin inter-pacchetto avrebbe riprodotto la malattia 3.0.2;
(3) RESIDUO APERTO dichiarato: bump pin produzione boilerplate/base-image 3.0.3→3.0.4 — wave
separata con verifica pipeline UAT, segnalata in DECISIONS ai proprietari.
