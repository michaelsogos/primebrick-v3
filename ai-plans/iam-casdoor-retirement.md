# IAM — pensione definitiva casdoor + promozione ory probe→canonico + installer era-ory

> Campagna ratificata dall'utente 2026-12-31 notte ("1. si finalmente").
> Piano separato e collegato: genesi in iam-ory-replaces-casdoor.md (migrazione
> chiusa) e iam-mcp-facade-migration.md (seed esplicito del workstream).
> Tre gambe: (1) censimento+rimozione wiring casdoor dormiente, (2) promozione
> flotta ory da probe-grade a infrastruttura canonica, (3) trasformazione
> installer nel mondo era-ory. Chiusura = spegnimento fisico del container casdoor.

## DOC RECEIPTS (doc-first, mai da memoria)

| doc:line | cosa dice | come si applica |
|---|---|---|
| `iam-mcp-facade-migration.md:438-441` | "Debito consapevolmente lasciato fuori perimetro: il wiring casdoor dormiente largo (user/role/webauthn services + sdk-auth-ports) resta nel codice — pensione completa del container casdoor subordinata a quel censimento dedicato, seedato come workstream futuro" | questa campagna E' quel workstream — il seed e' gia' scritto, non si riscopre |
| `py-oidc-contract-realignment.md` cross-lane entry (DECISIONS 2026-12-31) | "censimento setup-casdoor→era-Ory per l'installer — la flotta ory vive solo in probe-grade, la promozione probe→canonico e' PREREQUISITO sia di W5 che della trasformazione installer — censirla come wave esplicita con owner chiaro" | la gamba 2 e' esplicitamente richiesta cross-lane; owner = iam-lane |
| DECISIONS 2026-12-25 INTEGRATE DEVELOP | merge di develop nella propria feature, conflitti risolti nella feature mai nella base; comando `bun tools/gitflow.ts integrate` | l'integrate ordinato dall'utente apre la campagna |
| `primebrick-v3-sdk/tools/gitflow.ts:304-321` | integrate = governed base-into-branch resync, rifiuta se nessun feature branch aperto | i repo detached della lane non hanno branch aperti: ff-to-develop-tip e' la forma corretta per loro (antenna verificato), merge vero solo per workspace |

## INTEGRATE WAVE — misura pre-operazione (2026-12-31 notte)

Stato lane censito prima dell'integrate (verifica ordinata "verifica bene"):
- us-v3: DETACHED b28cb85, 5 dietro, antenato — in arrivo: vault custody
  wiring lancelot (310e9aa) + cert-verifier rawsql cure (c2ace56)
- fe-v3: DETACHED 6fd307ab, 1 dietro (solo il proprio merge), antenato
- sdk: DETACHED 05e2881, 12 dietro, antenato — in arrivo: vault custody
  parte_B, challenge-response enrollment wave-4, boot deadlock reentrancy
  fix (a1f260c), extjson runtime-identity cure
- dal: DETACHED 639b8f2, 5 dietro, antenato — in arrivo: drivex entity-service
  seam + meta badge invariant
- core: DETACHED 5bbf036, 4 dietro, antenato — in arrivo: drivex badge icon
- workspace: feature/iam-lane aff2be6, 9 dietro, DIVERGENTE — in arrivo:
  rs-w74 telemetry ledgers + hosting resolution closure (hosts command).
  Superficie conflitto misurata: ZERO file in comune.

Verdetto contenuto in arrivo: tutto lavoro cross-lane legittimo mergiato in
develop — nessuna sorpresa, nessun conflitto atteso. NOTE DI INTERAZIONE per
la campagna: il boot-chain sdk cambia (challenge-response + reentrancy guard)
e la custodia lancelot cambia (vault wrapped custody) — il censimento wiring
casdoor deve misurare contro QUESTO boot, non contro quello pre-integrate.

## LEDGER INTEGRATE — ESEGUITO (2026-12-31 notte)

- ff-only repos detached → develop tip: us-v3 c2ace56, fe-v3 401cb928,
  sdk cc23fad, dal f822e2d, core 807cc4f. Zero conflitti per costruzione
  (tutti antenati — la lane non aveva lavoro non mergiato).
- workspace feature/iam-lane: merge origin/develop pulito (7f8648f), zero
  conflitti come misurato — 0 dietro post-merge. Ahead count alto = ledger
  di lane accumulato per design (branch lane long-lived, merge-back al
  finish della lane intera — lettura cross-lane via git show del branch).
- post-integrate: la lane vede il boot-chain sdk challenge-response e la
  custodia vault wrapped — il censimento wiring casdoor misurera' contro
  questa verita', mai contro la memoria pre-integrate.
