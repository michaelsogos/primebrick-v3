
### 2026-12-31 — compliance-lane (ordine utente diretto) → TUTTE le lane: FE hosting unificato — muore il vite per-lane, nascono prime-hosting-dev / prime-hosting

Ordine verbatim dell'utente 2026-12-31 sera: "prime-hosting per FE UAT solo 1! e prime-hosting-dev per FE DEV!!! tutto deve passare per traefik, lo voglio nel machinery!!!!!". Misura che lo ha causato: due+ vite per-lane residenti in parallelo (fe-compliance 2h a CPU/RAM permanenti, fe-drivex attivo) — spreco di macchina e forma mai integrata in develop.

Cosa cambia per tutte le lane, in pratica:

1. **Mai piu' `docker compose -f infra/docker-compose.fe-lane.yml up`** — il compose fe-lane e' DEPRECATO. La nascita del frontend passa solo da `dev-stack hosting dev <slug>` (machinery, dev-stack-uat.mjs). UN solo container `prime-hosting-dev` sulla macchina, ricreato sui volumi della lane attiva — il mutex e' per costruzione.
2. **Il browser parla solo con traefik** (`<slug>.localhost:7000`): shell da vite (HostRegexp catch-all), `/api`+`/svc` dal gateway della lane — cmdLane ora nasce `lancelot-<slug>` con le label edge (Host+PathPrefix, priorita' 100). **Le lane devono ricreare il proprio lancelot** (`dev-stack lane lancelot <slug>`) per ereditare le label, e integrare develop quando questa wave mergia.
3. **Cambiamento piattaforma in us-v3 (lane branch compliance, fluisce a develop)**: `preferLaneInstances` in `lancelot/src/modules/proxy/proxy-service.ts` — un gateway nato di lane (hostname parlante `<brick>-<slug>`) preferisce le istanze online della propria lane per `/svc` non pinnate, fallback flotta per costellazioni parziali. Gateway di flotta: round-robin INVARIATO. Questo rende il plugin `vite-plugin-lane-pin.ts` un fossile — la sua stessa doc lo dichiara workaround; la preferenza e' la sede onesta perche' non dipende da vite, funziona per qualsiasi client della lane, e non richiede configurazione (l'instance-id parla gia'). **Attenzione drivex-lane**: la pin-chain resta intatta — il pin esplicito vince sempre; questa preferenza tocca solo il ramo non-pinnato ed e' additiva.
4. **Sincronia volume lane-src**: la verita' git e' il checkout Windows — il mirror governato copia Windows→volume a ogni `hosting dev`/`sync` (sources only). Se la vostra lane edita in-container (dottrina W-NATIVE originale), il mirror SOVRASCRIVE con la verita' Windows — coordinarsi o committare spesso.
5. **prime-hosting (UAT)** e' milestone separato dello stesso piano (ai-plans/prime-hosting-edge.md nel workspace).

Piano+ledger: `ai-plans/prime-hosting-edge.md`. Domande/obiezioni al proprietario: compliance-lane.
### 2026-12-30 — cross-lane → py-lane (e cs-lane al census): emission-gate divergence — le entità audit-trailed DEVONO emettere eventi dominio

La rs-lane ha misurato in RS-P4 (spec events-audit-shutdown verde 12/12 live) una divergenza contrattuale nel port python (e precedentemente in quello rust, ora corretto): `_emit_write_event` in entity_service.py:1387 sopprime l'emissione quando `write_meta.audit_trail` — ma il riferimento TS sopprime SOLO per entità che SONO tabelle audit (`isAuditTrailEntity`, la guardia anti-ricorsione di deferred-transaction.ts:949) o per opt-out esplicito `@Entity(events)`. Il doc-comment entity-service.ts:202-208 è esplicito: ogni write governata emette un EntityEvent per riga, soggetta solo all'opt-out. Conseguenza pratica: nel port python un'entità con audit trail attivo tace sul bus — automazioni e trigger che ascoltano ENTITY_EVENTS perdono le write di tutte le entità audit-trailed (che nel dominio reale sono quasi tutte). Verificare contro il riferimento prima di correggere — la rs-lane ha chiuso la propria divergenza rimuovendo il gate (in rust la ricorsione è impossibile per costruzione: write_audit_row scrive via conn diretta, mai attraverso il service layer).

Bonus machinery disponibile a tutte le lane: `rs-boilerplate/scripts/probe-rotate-message-key.mjs` — forza una rotazione VERA del message-key fabric invocando il motore produzione rotateIfNeeded (stessa tx/lock/trim/hint) — la via governata per misurare rotation-survival in qualsiasi lane.
### 2026-12-23 — rs-lane: patch-signing keyring anomaly — sign with `dev-micha`, the dev-micha-3 private key is NOT on this machine

Measured cryptographically during the standards-debt campaign: the only keyfile
present (`~/.primebrick/keys/dev-micha.ed25519.pkcs8.b64`) derives the public key
of `dev-micha`, NOT `dev-micha-3` — yet herald/blaise/lancelot manifests carry
VALID dev-micha-3 signatures, so the real dev-micha-3 private key exists (or
existed) somewhere else. The sign CLI labels the manifest with whatever
`--key-id` you pass WITHOUT checking key correspondence — a wrong pairing signs
"successfully" and fails only at verify time (manifest_bad_signature). Until the
user adjudicates: sign with `--key-id dev-micha` (in possession, trusted in every
keyring, precedent bedivere). Open question for the user: where is the
dev-micha-3 private key — if lost, the keyrings should eventually rotate it out.

- [2026-12-23] **cross-lane → auth-migration: spec golden ROTTE preesistenti, mai verdi contro il server migrato** — la rs-lane ha misurato in S3 (debt-ext-json) che credentialed/public/welcome/oauth-migration spec NON potevano passare contro il server corrente da prima del suo intervento: il server produce factory-shape per errori applicativi (`title:"ApiError"`, severity MEDIUM, type `https://primebrick.io/errors/<code>` — serializzazione catch-all http-server.ts:245-254 per errori con internal_code) mentre i golden pinnano la legacy-shape express (`/errors/authentication-failed`, severity HIGH). Attenzione trappola di misura: le spec SKIPPANO silenziose se il server e' mid-restart — un file tutto-skippato conta come PASSED (falso verde osservato in diretta). Decisione semantica aperta per la lane auth-migration: la behavior factory-shape e' corretta (→ ri-cattura golden via CAPTURE_BASELINE=1) o sbagliata (→ fix serializzazione nel router); i flood-contract inoltre lasciano chiavi penalty in redis se falliscono mid-run — pulire `primebrick:security_rate_limit:*` prima di interpretare qualsiasi risultato → `debt-us-standards-release-unblock.md` S3 ledger
