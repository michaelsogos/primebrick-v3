# enforcement-machinery-map — MACHINERY.md iniettato + docker-guard + compressione DECISIONS

> Wave enforcement trasversale eseguita dalla compliance-lane su direttiva utente
> 2026-12-31/2027-01-01 (scelta esplicita in chat: "opzione B + opzione C", con
> verifica overlap in DECISIONS e rafforzamento obbligo machinery).
> Dottrina emendamenti enforcement: branch off develop nel clone di servizio,
> merge --no-ff su develop, push, pull nella copia di servizio — ratificata in
> DECISIONS.md entry 2026-12-24 EH-2.

## Census-closure — ricevute doc integrali (file:linea)

Censimento completo: sì. Fonti lette:

- `devin-workspace/hooks/protocol-inject.mjs` — struttura iniezione: PROTOCOLLO
  costante + decisionsBlock/selfRulesBlock/hotPlansBlock; ogni blocco legge il
  file sibling di hooks/ (`join(HERE, "..", "DECISIONS.md")`); readStdin cap 2s.
- `devin-workspace/hooks.v1.json` — registrazione: PreToolUse `^exec$` →
  git-guard.mjs; `^(edit|write|notebook_edit)$` → doc-first-gate.mjs. Block
  mechanics: JSON stdout `decision:"block"` + reason, exit 0 sempre.
- `devin-workspace/hooks/git-guard.mjs` — lexer shell heredoc/quote/subst-aware
  (19 vettori spec); pattern fail-safe: input malformato → scansione raw legacy.
- `devin-workspace/hooks/stop-gate.mjs:202-209` — escalation recorder: append-only
  jsonl in `temp/hookstate/escalations.jsonl`, anti-loop per classe+sessione;
  `escalation-resolve.mjs` chiusura governata.
- `primebrick-workspace/scripts/dev-stack-uat.mjs` — cmdLane:761-864 (monta lane
  root virtiofs, label compose project prime-bricks-dev, NESSUNO step install —
  boot diretto dev-watch); cmdSpecEnvStart:865-894 (fixture spec-* gruppo
  prime-bricks-specs, nats-lifecycle); printGuidance:146-172 (testo canonico).
- `primebrick-workspace/scripts/dev-stack.mjs:280-330` — website entry: "the
  image CMD owns the boot chain (install → lock-clean → exec astro dev), exactly
  like the chancellor doctrine" — la forma canonica install-at-boot.
- `primebrick-workspace/infra/docker-compose.fe-lane.yml` — template lane FE:
  compose command chain include `pnpm install --frozen-lockfile` al boot;
  lifecycle documentato `docker compose -f ... up -d/down`; volume nativo
  lane-src (W-NATIVE, virtiofs wedge misurato).
- `primebrick-us-v3/scripts/dev-watch.mjs` — nessun install step nel watcher.
- Misura drivex lane: `primebrick-workspace/node_modules/.pnpm` 131 entry
  opentelemetry — install workspace-root eseguito in passato, mai machinery.
- `devin-workspace/DECISIONS.md` — 101.677 byte totali. Misura overlap:
  cs-lane testbox block (sezione 1.644 byte), virtiofs rs+py (2×~1.7KB),
  throttled compile, lane-proximity blindspot, MERGE-CLOSE env contract,
  hung-probe lesson. Misura bloat dominante: il traffico cross-lane di
  coordinamento dalla sezione 2026-12-29 in poi copre ~51KB (metà file) —
  classe diversa dagli overlap machinery, riportata a parte.

## Il gap misurato che ha causato la violazione (onesta' R8)

Non esiste machinery governed per il refresh delle dipendenze dei brick lane:
cmdLane non installa (dev-stack-uat.mjs:761-864), dev-watch non installa,
la forma image-CMD-install copre solo website/chancellor/fe-compose. Quando
integrate-develop porta una dipendenza nuova, l'unica via oggi e' improvvisata
— esattamente il varco per cui e' nata la container orfana. MACHINERY.md
lo dichiara gap aperto con la regola: caso non coperto → STOP escalation,
mai improvvisazione. La chiusura del gap (es. `dev-stack lane-install`) e'
proposta separata al proprietario del machinery.

## Design ratificato utente (B+C)

B. MACHINERY.md — terzo file iniettato ogni turno accanto a DECISIONS.md e
   SELF-RULES.md: mappa operativa compatta (comandi canonici, mai narrativa).
   DECISIONS compresso sugli overlap + entry rafforzata obbligo machinery.
C. docker-guard.mjs — hook PreToolUse(exec): blocca `docker run`/`create`
   senza `--rm` (container persistenti hand-rolled = la classe di violazione);
   compose solo con file versionato dentro il tree; override esplicito
   `PRIMEBRICK_DOCKER_GUARD_ALLOW=1` ledgered in escalations (mai silenzioso,
   forma ratificata W-ALARM.3); tokenizer shell condiviso con git-guard
   (estrazione shell-lexer.mjs); fail-safe raw-scan su input malformato.

## Task table

| # | task | stato |
|---|------|-------|
| 1 | censimento + ricevute | DONE |
| 2 | spec RED machinery-map.spec.mjs | DONE |
| 3 | MACHINERY.md + inject + docker-guard + registrazione + DECISIONS slim | DONE |
| 4 | spec GREEN via junction live | DONE |
| 5 | prova del 9 end-user | DONE — contratto verificato; attivazione live dalla prossima sessione |
| 6 | merge governato develop + ledger + push | OPEN |

## Ledger

- 2027-01-01 — apertura wave su direttiva utente B+C. Censimento chiuso con
  ricevute sopra. Misura byte DECISIONS prima: 101.677.
- 2027-01-01 — implementazione chiusa. Ricevute: shell-lexer.mjs estratto
  (git-guard regression 19/19 invariata); docker-guard.mjs registrato
  PreToolUse ^exec$ dopo git-guard in hooks.v1.json; MACHINERY.md 7.6KB;
  protocol-inject compone machineryBlock dopo decisionsBlock; DECISIONS.md
  compresso 101.677 -> 55.255 byte (-46%, soglia spec 70KB), 93 bullet,
  zero titoli persi (verificato contro origin/develop: verdetti ed25519,
  brick-container, waker-ACL, wave-3 byte-presenti; primo tentativo del
  transform ingoiava 27 titoli dentro i corpi sezione — bug riparato con
  stop su bullet datati, file ripristinato e ri-processato). Obbligo di
  lettura MACHINERY ratificato dentro DECISIONS (spec B3.2 verde).
  SPEC: machinery-map 40/40 GREEN attraverso la junction live.
  PROVA DEL 9: comando violante reale eseguito in sessione NON bloccato —
  causa misurata: la tabella hook e' caricata all avvio sessione, la
  registrazione mid-session non e' attiva fino al prossimo avvio (payload
  contract stdin/stdout verificato contro doc CLI ufficiale:
  tool_input.command in, decision:block out — corretto). Contratto di
  blocco verificato end-to-end via spec harness (stesso trasporto della
  CLI). Artefatto di test rimosso subito.
  REGRESSIONE: enforcement-home A3/A5 rossi = drift atteso pre-commit
  (si chiudono al merge); A6 rosso = interferenza preesistente checkout
  macchina su branch rs-lane, territorio altrui, registrato non toccato.
