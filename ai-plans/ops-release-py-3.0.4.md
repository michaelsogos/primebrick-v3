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

## Status: 🟠 WIP — Plan date: 2027-01-01

## Scope della wave (dichiarato, mai creep)
1. spec end-user aggiornata a 3.0.4 + asserzioni certificazione (canonical_json byte-form, runtime identity persistence, enrollment keypair deterministico) — RED misurato (3.0.4 non esiste su PyPI)
2. preflight: host python presente, governance GREEN container 3.13, estrazioni byte-stabili geometria full-sibling, dry-run chain
3. esecuzione release chain-driven scoped ai tre repo py (3.0.3 → 3.0.4)
4. verifica CI publish PyPI ×3
5. spec GREEN end-user in sessione in container pulito
6. spec machinery finita in us-v3 develop + ledger + cross-lane note + report

FUORI SCOPO (dichiarato): bump pin produzione boilerplate/base-image (wave separata con verifica
pipeline UAT — il pin vive in us-v3/py-boilerplate); chain trasversale TS; qualunque implementazione
di codice libreria (il contenuto e' gia' tutto in develop, misurato verde al tribunale).

## TOC — esecuzione

| # | step | stato |
|---|---|---|
| 1 | spec RED end-user pip-probe 3.0.4 — probe+runner aggiornati, RED misurato | 🟠 in corso |
| 2 | preflight chain (host python, governance container, estrazioni, dry-run) | ⬜ |
| 3 | esecuzione chain --yes scoped | ⬜ |
| 4 | verifica CI publish PyPI ×3 | ⬜ |
| 5 | spec GREEN end-user in sessione | ⬜ |
| 6 | finish spec machinery in us-v3 develop + ledger finale + report | ⬜ |
