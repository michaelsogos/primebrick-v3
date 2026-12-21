# Plan: arch-nats-durability-campaign

**Branch**: `arch/nats-durability` (da creare) | **Stato**: FASE 1 — TIC censimento
**Dottrina ratificata dall'utente**: per questo prodotto NESSUN messaggio è non-mission-critical; la perdita silenziosa di un payload non è mai accettabile → **qualsiasi uso di NATS non-durable va bloccato by default**. Il censimento precede ogni scelta.
**Origine**: cascata bigint → census.callables stale in JH → scoperta che lifecycle + fire paths viaggiano core-NATS fire-and-forget mentre entity-events/webhooks sono già JetStream-durable. Contraddizione di fabbrica da risolvere una volta per tutte.

## Scope incluso (tutto, chiusura a cerniera)
1. FASE 1 — studio motore/naming/registration/lifecycle da doc + censimento completo pub non-durable tutti i repo (QUESTO FILE)
2. FASE 2 — lifecycle durable: register/unregister/heartbeat → JetStream; census distribution: Redis read-through nel BE davanti a service_registry + L1 in-memory con TTL disciplinato + negative-trigger nei consumatori (+ emitSubjects)
3. FASE 3 — campagna fire-and-forget: migrazione fire paths (emailsender.send primo) a JetStream durable secondo il censimento
4. I1 — cascata us-v3 bigint (27 errori tsc: job-handler 21, ai 4, boilerplate 1, emailsender 1) + dedupe config-entries ×3 (decisione architetturale SEQ-lock-like vs inheritance)
5. I3-fix — spec elt migrate a preset popolato + copertura empirica prova-del-9 di TUTTE le viste outcome
6. I4 — investigazione resumable-fetch (mock degradation vs bug reale)

---

## FASE 1 — DOC STUDY (lifecycle/registration/naming)

(in progress — i ritrovamenti si appendono qui)

## FASE 1 — CENSIMENTO NATS non-durable per repo

Legenda classificazione:
- **REQREP** — request/reply sincrono: il caller sa subito se fallisce, perdita non silenziosa — categoria separata dal fire-and-forget
- **F&F-pub** — publish fire-and-forget: PERICOLOSO, perdita silenziosa possibile
- **F&F-sub** — subscription core-NATS: il lato consumo; pericoloso se il pub è F&F
- **DURABLE** — già JetStream: conforme
- **BCAST** — broadcast lifecycle/presenza: fire-and-forget per costruzione

(per repo, in progress)

### FASE 1 — ritrovamenti doc (completato blocco 1)

**La doc canonica DOCUMENTA il difetto come design** (`nats-client.mdx`): `emailsender.send` è l'esempio canonico di "work item" su core-NATS queue subscription; broadcast lifecycle documentati come core-NATS. Il gap è nella dottrina scritta, non solo nel codice — la campagna deve riscrivere la dottrina nelle doc, non solo migrare subscription.

**Lifecycle contract** (`service-registration.mdx`): register/heartbeat(30s)/unregister + `service.stale` watchdog + `service.gateway_online` — il BE al boot broadcasta e ogni servizio si re-registra: self-heal parziale ESISTE per il caso restart-BE (e come effetto collaterale inonda i consumer di delta freschi). Il buco residuo: consumer down/restart SENZA restart del BE, e ogni finestra di disconnessione NATS.

### FASE 1 — CENSIMENTO blocco 1 (primitive + publisher) — risultati

**SMOKING GUN strutturale** — la catena fire dei job è durable OVUNQUE TRANNE CHE ALL'ULTIMO MIGLIO:
- `triggers-engine.ts:290` — commento esplicito: "jetstreamPublish, not core publish" → il forward interno è JetStream-durable. Qualcuno SAPEVA.
- `due-forwarder.ts:282` — il forwarder consuma durable ma consegna al target finale (`envelope.target` = es. `emailsender.send`) con `NatsClient.publish` CORE fire-and-forget. **Se il target è down, il lavoro si perde dopo essere sopravvissuto a tutto il resto della catena.** La durability costruita a monte viene gettata alla consegna.

**Censimento publisher core-NATS per repo:**

| Repo | Subject | Tipo | Mission-critical? |
|---|---|---|---|
| be | `emailsender.send` (email-sender.ts auth) | F&F work-item | **SÌ — email di auth/sistema perse silenti** |
| be | `client_shield_registry.changed` | BCAST invalidazione | SÌ — miss = cache stale di sicurezza |
| be | `config.changed` | BCAST invalidazione | SÌ — miss = config stale |
| be | `service.gateway_online` | BCAST lifecycle | medio — è esso stesso un meccanismo di heal |
| be | `service.stale` | lifecycle watchdog | SÌ — semantica di stato servizi |
| be | presence/collab publishes | BCAST effimero | **DA CLASSIFICARE** — vedi sotto |
| be | telemetry.ts | osservabilità | **DA CLASSIFICARE** |
| sdk | presence deltas + entity-changed markers (presence/nats-subjects.ts:46,60) | BCAST collab | **entity-changed guida merge/lock state — SÌ; presence heart effimero — forse l'unico lossy-legit** |
| sdk | `secret.rotated` | BCAST sicurezza | **SÌ — miss = secret stale nei consumatori** |
| sdk | `service.heartbeat` / `service.unregister` (+ register) | lifecycle | SÌ — semantica stato servizi |
| us | `envelope.target` delivery (due-forwarder) | F&F work-item | **SÌ — il fire dei job** |
| us | `emailsender.response.<id>` | F&F response | medio — response pattern, il caller ha timeout |
| us | `jobs.ctl.triggers.changed` | BCAST invalidazione | SÌ — stessa classe |

**Già conformi (JetStream-durable)**: entity-events dal/sdk, sequence-revive, partition-maintenance, webhook inbound emailsender, forward interno triggers-engine, crm fake-event-emitter.

**REQREP** (categoria separata — perdita non silenziosa per il caller): `service.registry.get`, auth.*, system.dict.get, ecc. — da censire ma non violano la dottrina se il timeout è gestito.

### FASE 1 — blocco 2: la scoperta che raffina la dottrina (consumatori invalidazioni)

**Il pattern invalidazione è GIÀ hint+repull**: `config.changed` broadcast porta solo `{keys}` — nessuno stato. I consumatori ri-fetccano via `config.get` REQREP (affidabile) e applicano. La verità vive in PG, il broadcast è solo un hint di latenza. STESSO pattern per shield-registry e secrets.

**Conseguenza architetturale profonda**: per le invalidazioni la cura NON è JetStream — è **TTL+repull nei consumatori**. Con il TTL il broadcast diventa genuinamente lossy-legit (passa tutte e 3 le condizioni del criterio: zero stato portato, auto-superante al prossimo tick, perdita invisibile perché il TTL chiude il buco a prescindere). JetStream su broadcast a N consumatori richiederebbe N durable consumer — complessità sproporzionata per messaggi che non portano stato. **Le work-item invece (fire job, emailsender.send) non hanno questa via di scampo: il work item È lo stato, non c'è niente da ri-pullare — JetStream durable non negoziabile.**

### LA DOTTRINA RAFFINATA (proposta per ratifica — da scrivere in nats-client.mdx)

| Classe | Trasporto | Ragione |
|---|---|---|
| **Work item / eventi portatori di stato** (fire job, callable send, entity events, lifecycle register/unregister) | **JetStream durable — SEMPRE** | il messaggio È lo stato; perdita = fallimento sistemico silenzioso |
| **Invalidation hints** (config.changed, shield.changed, secret.rotated) | core-NATS legittimo **SOLO SE** il consumatore ha TTL+repull disciplinato | lo stato è re-pullable da PG; il broadcast è hint di latenza |
| **Ephemeral presence** (heartbeat/typing) | core-NATS — eccezione governata documentata | passa il test a 3 condizioni per costruzione |
| **REQREP** | core-NATS OK | perdita visibile al caller via timeout |

### ENFORCEMENT per costruzione (ratifica utente: publish FnF non esposto)

Design proposto:
1. `NatsClient.publish` **eliminato dalla superficie pubblica** — rinominato `publishEphemeralLossy` con docstring deterrente esplicito. `jetstreamPublish` rinominato/alias `publish` → **il default è durable**, la scorciatoia non esiste più
2. check-standards lint rule `no-fnf-nats-publish`: banna `publishEphemeralLossy(` e `nc.publish(` e `.publish(` su connessioni nats raw — `allowPaths` dichiara le sole eccezioni (presence heartbeats, invalidation hints dopo migration TTL)
3. raw `getConnection()` resta per REQREP/subscribe interne — la lint copre l'uso diretto di publish
4. stessa disciplina subscription side: `subscribe` core solo per le classi legittime

### Censimento da completare (blocco 3)
- inventory REQREP completo (conferma che il timeout sia sempre gestito)
- presence internals: separare heartbeat/typing (effimero) da entity-changed (durable!)
- collab service nel be: cosa pubblica esattamente
- telemetry: verifica alerting-dipendenza

### FASE 1 — censimento blocco 3 (completato — inventory finale)

**Presence internals — la separazione è netta a livello API** (sdk presence/nats-subjects.ts):
- `publishPresence` — presence delta (chi sta editando cosa): **effimero per design**. E soprattutto: presence ha GIÀ la reliability alternativa — Redis TTL per entry + keyspace-listener su expiry per ghost cleanup + SSE-liveness refresh ("best-effort: a failed TTL refresh only shortens ghost lifetime"). Passa il test a 3 condizioni per costruzione → **resta core-NATS, eccezione governata** (come ratificato)
- `publishEntityChanged` — entity-changed marker: guida merge/conflict state del collab editing. Fallisce condizione 1 del criterio → **JetStream durable**

**Telemetry**: il publish di config.changed è già avvolto in try/catch con commento "NATS down?" — sapevano della perdita silenziosa anche qui. Telemetry stessa non è NATS-pub mission critical (è osservabilità push verso OTLP, non via NATS subjects) — da verificare in blocco successivo se esistono subjects telemetrici.

**REQREP inventory** (core-NATS accettabile — timeout visibile al caller):
- be responders: `auth.apikey.byHash`, `auth.ctl.resolve_user`, `service.registry.get`, `system.dict.get`, `system.translations.find` (internal-request-routes), + secrets engine responders
- us responders: `jobs.ctl.triggers.materialize` (job-handler), crm fake-event emitters
- sdk infra: shared-config (`config.get`), service-shield, callables-declaration, callable-registry
- NOTA: le registration lifecycle (`service.register` al BE) — la doc dice "the queue also prevents duplicate replies" → implica REQREP anche per register! Da verificare: se register è REQREP, il publish-con-ack esiste già e la durability del lifecycle è meno critica del previsto — MA il caller (servizio) sa solo che il BE ha ricevuto; la propagation ai consumer resta broadcast F&F.

### Censimento — gap residui per blocco 4 (se serve)
- subscriptions side completa (chi consuma cosa — la maggior parte inferibile dal publish-side)
- us services minori (boilerplate/webhook) publisher non ancora enumerati se esistono
- verifica `service.register` REQREP vs F&F (cambia la classificazione del lifecycle!)

### Sintesi decisionale pronta per FASE 2
1. **JetStream migration — prima ondata** (work-item puri): `envelope.target` delivery in due-forwarder, `emailsender.send` publisher in be auth, entity-changed collab markers
2. **TTL+repull — seconda ondata** (hints): config.changed consumers (shared-config.ts), shield-registry, secret.rotated → il broadcast resta core come hint lossy-legit DOPO che i consumatori hanno TTL
3. **Enforcement**: rename publish→publishEphemeralLossy, jetstreamPublish→publish, lint no-fnf-nats-publish + allowPaths
4. **Eccezione presence**: documentata, allowPath specifico
5. Lifecycle: decidere dopo verifica REQREP-ness di register — se REQREP, la posta in gioco è solo la propagation ai consumer (broadcast) — TTL catalog nei consumer (già analizzato con I2) resta la cura strutturale

### FASE 1 — censimento blocco 4 (esaustivo — chiusura censimento)

**Catch-all `.publish(` su tutti i repo: NESSUN publisher nascosto** — la lista conferma esattamente il censimento dei blocchi 1-3, zero sorprese.

**Per servizio us (mappa completa)**:
| Servizio | NATS usage | Stato |
|---|---|---|
| boilerplate | zero publisher | conforme |
| webhook | solo JetStream + callNats | conforme |
| ai | solo callNats ×2 | conforme |
| crm | JetStream (fake-event-emitter) + callNats | conforme |
| emailsender | sub di emailsender.send core + publish response core | **da migrare (sub side del fire)** |
| job-handler | due-forwarder delivery core + jobs.ctl.triggers.changed core | **da migrare — il buco critico** |

**Stream topology esistente**: `ENTITY_EVENTS`, `JOBS_STREAM`, `WEBHOOK_STREAM` — create via `NatsClient.ensureStream(name, subjects, config)` (primitive completa). La migrazione aggiungerà stream o estenderà la topologia esistente — decisione FASE 2.

**Macchinari sdk completi (la campagna è applicazione, non invenzione)**:
- `jetstreamPublish` — ack + seq bigint ritornato
- `jetstreamSubscribe` — durable consumer completo: batch/fetchExpires/ackWait/maxDeliver/maxAckPending tunables + auth verify hook
- `ensureStream` — stream management
- dedup hot-reload subscription già gestito (subject::queue dedup per bun --hot)

**Consumer-side critici**:
- `config.changed`: i consumatori us passano TUTTI da sdk `shared-config.ts` — **un solo punto di fix TTL per tutta la flotta**. BE-side: index.ts, config-entries.service.ts, telemetry.ts
- entity-events SSE feed: be consuma durable già ora
- entity-changed collab markers: publishPresence/publishEntityChanged distinti a livello API — la classificazione può applicarsi per-export, non per-individuazione-callsite

**REQREP timeout audit**: tutti i callNats censiti passano timeoutMs esplicito (es. register 3000ms) — la categoria è conforme alla dottrina.

## CENSIMENTO COMPLETO — la mappa finale a una pagina

**Da migrare a JetStream (FASE 3, ordine per gravità)**:
1. `due-forwarder` delivery → envelope.target (il fire dei job — il buco critico dell'ultimo miglio)
2. `emailsender.send` publisher be-auth + subscription emailsender (la coppia fire completa)
3. `publishEntityChanged` collab markers (merge/conflict state)
4. lifecycle propagation consumatori — risolta NON via JetStream ma via TTL+negative-trigger catalog (I2) perché broadcast-a-N su JetStream è complessità sproporzionata e lo stato è re-pullable

**Restano core-NATS per design (lossy-legit dopo cure collaterali)**:
- presence heartbeat/typing (eccezione governata, già affidabile via Redis TTL)
- config/shield/secret invalidation hints — SOLO DOPO che i consumatori hanno TTL+repull
- heartbeat servizi (auto-superante), REQREP (timeout gestito)

**Enforcement (FASE 2 preliminare)**: rename publish→publishEphemeralLossy, jetstreamPublish→publish, lint no-fnf-nats-publish + allowPaths — PRIMA delle migrazioni così nessun nuovo F&F entra mentre migriamo.

---

# FASE 2 — DESIGN DOCUMENT (per ratifica utente)

## D2.1 — Meccanica di migrazione zero-loss (semantica NATS verificata)

Proprietà chiave JetStream: **la cattura è per-subject, non per-API-publisher**. Un publish core su un subject catturato da uno stream VIENE memorizzato nello stream comunque; `js.publish` serve solo per il PubAck (seq/dedupe lato publisher). Conseguenza — la migrazione non richiede lockstep:
1. `ensureStream` per primo → da quel momento OGNI publish (anche core legacy) viene catturato
2. consumer migra a durable quando pronto — unico accorgimento: unsubscription core contestuale all'avvio del durable per evitare doppia consegna nella finestra di overlap
3. publisher migra a `js.publish` per ultimo, indipendentemente
**REGOLA DI TOPOLOGIA (dal commento JOBS_STREAM)**: i subject REQREP non devono MAI essere catturati da stream — il PubAck impersonerebbe la reply di correlazione. Wildcard narrow sempre.

## D2.2 — CRITICAL FINDING: idempotenza consumer obbligatoria

JetStream è **at-least-once**: redelivery dopo ack-timeout, restart mid-processing, nak. Il core F&F odierno è at-most-once — il problema duplicati NON ESISTE OGGI e nasce con la migrazione. Verificato: `email-send.ts` NON ha nessun guard su requestId — una redelivery manderebbe l'email due volte. **Ogni consumer migrato deve avere idempotency-by-requestId** (dedupe table o unique constraint naturale):
- emailsender: dedupe su `requestId` — sender_log ha già request_id? DA VERIFICARE in FASE 3; se sì, unique constraint + INSERT ON CONFLICT DO NOTHING come guard di costruzione
- due-forwarder targets generici: il contract callable ha già requestId nel payload schema — la dedupe è responsabilità del consumatore per-contratto, la piattaforma fornisce l'helper
- entity-changed collab: i marker hanno version — dedupe naturale (versione già vista = skip)

## D2.3 — Stream topology proposta

| Stream | Subjects catturati | Razionale |
|---|---|---|
| `JOBS_STREAM` (esistente) | jobs.schedule.>, jobs.due.>, jobs.result.>, jobs.cancel.> | immutato |
| `EMAILSENDER` (nuovo) | `emailsender.send` (ESATTO — non wildcard: `emailsender.response.>` è REQREP-corrispettivo e NON va catturato) | service-owned, come WEBHOOK_STREAM per webhook |
| `ENTITY_CHANGED` (nuovo) | `entity.*.*.changed` | collab markers — retention limits-policy breve (sono superseding per version) |

Domanda aperta Q-D1: `emailsender.send` catturato in stream service-owned `EMAILSENDER` vs stream condiviso `CALLABLES` per tutti i callable futuri? Io propendo service-owned (precedente webhook, isolamento failure-domain) — il pattern scala: ogni servizio con callable dichiara il suo stream come dichiara i callable stessi.

## D2.4 — Ordine di lavoro proposto (work packages)

- **WP0 enforcement-first**: rename `publish`→`publishEphemeralLossy` + `jetstreamPublish`→`publish` in sdk + lint `no-fnf-nats-publish` + allowPaths. Blast radius stimato ~15 file (censimento). CI protegge da nuovi F&F durante tutta la campagna
- **WP1 fire path**: ensureStream EMAILSENDER (boot emailsender) → consumer emailsender migrate a jetstreamSubscribe (template webhook-subscriber) + idempotency guard requestId → publishers (be auth email-sender, due-forwarder) migrano a publish durable. **Verifica E2E: kill emailsender → fire → restart → email consegnata**
- **WP2 due-forwarder generalizzato**: la consegna envelope.target diventa durable per OGNI callable — design: il catalog dei callable guida quali subject vengono catturati (stream config dinamica? ogni servizio dichiara il suo stream all'avvio — syncSubjects esiste già in JOBS_STREAM!)
- **WP3 entity-changed collab**: stream ENTITY_CHANGED + consumer be durable + dedupe per version
- **WP4 TTL+repull invalidations**: sdk shared-config.ts TTL 5min + shield-registry + secrets — i broadcast restano core come hint (dottrina ratificata)
- **WP5 catalog lifecycle consumatori (I2)**: TTL 5min + negative-trigger in callable-catalog.ts + emitSubjects
- **WP6 doctrine docs**: riscrittura nats-client.mdx con dottrina 4-classi + service-registration.mdx + enforcement rule doc

## Domande per l'utente (bloccanti per TOC)

- **Q-D1**: stream per-servizio vs condiviso CALLABLES? (io: per-servizio)
- **Q-D2**: WP0 rename è breaking su ~15 file in 4 repo — tutto nella stessa PR/branch o commit sequenziali per repo? (io: un branch, commit per repo in ordine sdk→be→us)
- **Q-D3**: idempotency emailsender — verifico se sender_log può ospitare la unique su request_id o serve dedupe table dedicata? (investigo in TOC, ma la strategia ON CONFLICT va ratificata)
- **Q-D4**: retention degli stream — proposta: workqueue policy per callable (consumato = eliminato) vs limits con TTL? Io propendo **workqueue** per i fire (semantica esatta del work-item) e **limits 24h** per entity-changed (replay window per consumer restart)
- **Q-D5**: le onde WP4/WP5/WP6 in questo piano o piano separato? Il piano è già grande — io terrei tutto qui come da tua decisione "cerniera e tutto"

## D2.5 — CORREZIONE ARCHITETTURALE UTENTE (ratificata — sostituisce D2.2/D3)

### Il contratto ACK corretto: ACK = PRESO IN CARICO, non eseguito

NATS non deve sapere nulla del side effect esterno. L'ack comunica una sola cosa: "il task è stato preso in carico in modo durevole". La semantica corretta del flusso callable:

```
1. consumer riceve il fire
2. PERSISTE LO STATO DEL LAVORO nel proprio dominio (sender_log con stato iniziale "pending")
   — l'insert stesso è il dedupe: UNIQUE(request_id), conflitto = redelivery → salta al passo 4
3. ACK — solo ora, dopo il persist: "preso in carico"
4. l'ESECUZIONE (chiamata Brevo) è asincrona e responsabilità del servizio:
   state machine su sender_log (pending → sending → sent/failed)
   + sweep-on-restart dei record pending/incomplete — il servizio rende reliable SE STESSO
```

**Perché questo chiude la finestra di redelivery molto meglio del mio approccio**: l'ack arriva dopo millisecondi (un insert locale), non dopo 3 secondi di chiamata SMTP. La redelivery resta possibile solo per crash-tra-ricezione-e-persist — finestra minuscola — e anche in quel caso il dedupe la copre: al re-deliver, l'insert va in conflitto → ack senza riprocessare. Crash-dopo-ack-prima-dell'esecuzione? Coperto dal sweeper, non da NATS: **la verità dello stato di esecuzione vive nel dominio, non nel broker**. NATS è solo il meccanismo di consegna della presa in carico.

### Il dedupe a due layer — la distinzione che mi era sfuggita

- **Domain-native (per servizio)**: sender_log fa dedupe come effetto naturale della presa in carico — È logica di dominio, vive nel dominio, corretto che stia lì. Non è "dedupe sistemico su PG": è il record di lavoro del servizio che per costruzione non può esistere due volte.
- **Systemic (SE serve per consumatori generici senza record di dominio naturale)**: MAI su PG entity logic — le chiavi di dedupe sono metadata effimeri di trasporto, non stato di dominio. Sede corretta: **REDIS** con TTL calibrato sulla finestra di redelivery (ackWait × maxDeliver + margine — ore, non giorni), completamente avulso dalle logiche entity. Garanzia di sistema, non del dominio. Da valutare in WP2 (due-forwarder/callable generici) se serve davvero — per consumer che hanno un record di lavoro naturale non serve affatto.

### Il principio generalizzato (da scrivere nella dottrina)

Ogni consumer durable deve rispondere a: "dov'è lo stato di questo lavoro dopo che ho dato ack?" — se la risposta è "da nessuna parte", il design è sbagliato. L'ack sincrono sul side effect esterno (il mio approccio iniziale) è un anti-pattern: lega la finestra di redelivery alla latenza del sistema esterno e spinge la responsabilità di reliability sul broker invece che sul servizio.

### D4 ratificato: ENTITY_CHANGED retention limits 1h (non 24h — finestra blip operativo)

---
# TOC — execution log

## Branch strategy: `arch/nats-durability` creata da `feature/ext-json-strict-codec` in sdk/be/us (dipendenza dal bigint cascade). Commit sequenziali sdk→be→us per D2.

## Decisioni finali ratificate: chiave dedupe `stream:seq` transport-native; lease ackWait 30s / heartbeat 10s / DONE-TTL 6h; retention entity-changed 1h; stream per-servizio; dedupe sistemico in jetstreamSubscribe wrapper sdk (Redis WACK/DONE state machine, inProgress automatico, dev trasparente).

## WP0 — enforcement-first (in corso)

### WP0 — DONE (committed sdk/be/us su arch/nats-durability)
- rename eseguito: `NatsClient.publish`→`publishEphemeralLossy` (lossy, deterrent), `jetstreamPublish`→`publish` (durable default)
- lint `no-fnf-nats-publish` in tools/check-standards.ts (GATED) — verificata positiva+negativa empiricamente
- config attivate: sdk (4 allowPaths interni), be (6), us job-handler (2) + emailsender (1)
- sdk tests 626/626 verdi, build verde, tsc be verde; us: crm/webhook puliti, emailsender/job-handler errori SOLO bigint-I1 sospeso (preesistenti, non dal rename)
- NOTA: commit us ha incluso docs/user-guide generated preesistenti untracked (crm/emailsender/job-handler) — artefatti di generazione doc benigni, non parte della modifica
- i siti allowlistati destinati a migrare a durable (WP1/WP2): be modules/auth/services/email-sender.ts, us emailsender controllers/nats-sub/email-send.ts, us job-handler services/due-forwarder.ts — devono USCIRE dall'allowlist alla migrazione

## WP1 — emailsender migration (IN CORSO) — step tecnici
1. sdk: wrapper dedupe sistemico in jetstreamSubscribe — Redis state machine WACK/DONE, chiave stream:seq, inProgress automatico, lease 30s/heartbeat 10s/DONE-TTL 6h. Serve accesso Redis nell'sdk: verificare come sdk accede a Redis oggi (cache-port-holder nel be — sdk ha client redis proprio? VERIFICARE)
2. emailsender: stream EMAILSENDER workqueue cattura `emailsender.send` (+ `emailsender.response.>` NO — responses vedere design), consumer migrato a jetstreamSubscribe con wrapper
3. sender_log: aggiungere colonna request_id UNIQUE (patch db-meta) — presa in carico = INSERT pending poi ack; state machine pending→sending→sent/failed; sweeper on-boot + interval per pending/incomplete
4. be: publisher auth email-sender.ts migrato a publish durable → esce da allowlist
5. response path: `emailsender.response.<requestId>` resta effimero? — la response è per il caller sincrono; con il fire durable la response diventa asincrona — valutare: il be auth NON attende response oggi? VERIFICARE il flusso

### WP1 progresso — sdk dedupe wrapper DONE (committed)
- implementato in jetstreamSubscribe: gate Redis `natsjs:dedupe:<stream>:<seq>`, stati WACK(implicit timestamp)/DONE, heartbeat 10s con working()+lease refresh, DONE 6h prima di ack, del-key su failure, fail-closed su redis error, warn-and-process se redis assente
- sdk 626/626 test verdi, tsc pulito — committed
- VERIFICA RUNTIME MANCANTE: serve test E2E con nats+redis live (redelivery → no re-execute) — da fare prima della chiusura WP1
- prossimi step: 1) emailsender ensureStream EMAILSENDER workqueue + migrazione consumer 2) sender_log patch request_id UNIQUE + state machine + sweeper 3) be publisher durable 4) response-flow decision

### WP1 — DESIGN STRUTTURALE CRITICO: durable nella factory makeNatsRoutes
Il consumer emailsender usa `makeNatsRoutes` (factory che registra endpoints.callables + shield verify + payload_schema validation). La migrazione durable NON può essere hand-rolled per servizio — perderebbe la registration. DESIGN:
- makeNatsRoutes guadagna opzione per-route `durable: true` — la factory internamente usa jetstreamSubscribe invece di core subscribe, stesso verify/handler/validation wiring
- stream per-service: `<SERVICECODE uppercase>` (es. EMAILSENDER), retention workqueue, subjects = tutti i subject durable del servizio (aggregati dalla factory in una sola ensureStream)
- workqueue + consumer multipli OK perché filter_subject disgiunti per route (vincolo nats: overlapping filters vietati, disjoint OK)
- durable name = `<servicecode>-<subject sanitized>`
- chi crea lo stream: la factory stessa a boot (ensureStream idempotente) — publisher indipendente grazie a capture-per-subject
RESPONSE PATH: `emailsender.response.<requestId>` resta core/effimero (è correlazione per caller live; il fire è durable ma la response no — chi ascolta è online per definizione o perde interesse)
SENDER_LOG state machine: request_id UNIQUE colonna nuova; handler INSERT pending (presa in carico) → poi dispatch brevo async → update sending/sent/failed; sweeper on-boot + interval 60s riprende pending/sending incomplete

### WP1 progresso 2 — factory durable + isTerminal DONE (committed sdk)
- NatsRoute.durable:true → subscribeDurableRoute: stream `<SERVICECODE uppercase sanitized>` workqueue, union-merge subjects, durable name `<svc>-<subject sanitized>`, verify adapter (AuthError/RbacDenied→null terminal), isTerminal ValidationError, handler adapter con runContract
- jetstreamSubscribe.isTerminal hook: term() invece di nak-loop per poison messages, lease rilasciato senza DONE (terminal≠success)
- ensureStream retention passthrough (limits/workqueue)
- tsc+test+standards verdi
- PROSSIMO TURN: emailsender migrazione vera — 1) email-send.ts: aggiungere `durable: true` alla route (una riga — la factory fa tutto) 2) sender_log patch request_id UNIQUE + state machine + sweeper 3) be email-sender.ts publisher→publish durable + uscita allowlist 4) runtime verification con dev servers (publish kill-consumer redelivery dedupe) 5) poi WP2 due-forwarder (stessa una-riga via durable:true ma serve census triggers fire chain check)

### WP1 progresso 3 — emailsender migration DONE (committed be+us)
- email-send.ts durable:true; handler = acceptSend + detached dispatchRow; response publish spostato in dispatch completion
- sender_log patch 20270102100000 (request_id UNIQUE + request_payload jsonb) firmata dev-micha-3
- email-service.ts riscritto: acceptSend/dispatchRow/sweepPending state machine; sendEmail legacy compone i due per i test (34/34 verdi)
- sweeper boot+60s in index.ts; stale-sending 10min re-dispatch (duplicate-risk > loss per dottrina)
- be publisher emailsender.send → durable publish, uscito da allowlist; es allowlist: email-service.ts (outcome response legit-ephemeral)
- MANCANTE: runtime verification E2E (kill consumer → redelivery → no re-execute; crash post-accept → sweeper recovery) — PROSSIMO STEP

### WP1 — RUNTIME VERIFICATION (parziale, live stack 2026-11-25)
PROVATO LIVE:
- EMAILSENDER stream creato dalla factory al boot: subjects ["emailsender.send"], retention workqueue ✅
- capture→consume chain: publish probe → delivered:1 ack_floor:1, stream svuotato (workqueue semantics) ✅
- denial TERMINAL: publisher non autenticato → UNIDENTIFIED_CLIENT → term, `redelivered: 0` — anti-loop verificato empiricamente ✅
- be restartato con publisher durable (health 200), emailsender idem — stack vivo e detached
NON ancora provato (richiede fire autenticato reale):
- positive path: fire valido → acceptSend → pending row → dispatch async → sent/failed + outcome response
- dedupe-on-redelivery a runtime (chiavi Redis natsjs:dedupe)
- sweeper recovery dopo crash
TRIGGER per la prova finale: reset password/invito dalla UI, oppure probe script in be con buildNatsAuthHeaders (prossimo turno)
FIX MINOR notato: la log line "Subscribed to emailsender.send" in email-send.ts è fuorviante (sembra una seconda subscription core — è solo log legacy, la subscription reale è solo quella durable della factory)

## CHECKPOINT 2026-11-25 (fine sessione — E2E PROVATO)

### WP1 emailsender — POSITIVE PATH VERIFICATO LIVE (17:00 UTC)
- probe6 (trigger author-lane admin reale): job_runs=succeeded, sender_log row
  request_id=probe6-fixed-0001 status=failed (Brevo no-rete dev — atteso),
  dedupe key natsjs:dedupe:EMAILSENDER:7 in Redis.
- Catena provata end-to-end: arm, fire, forwarder, stream capture, durable consume,
  shield/user/RBAC/contract pass, acceptSend INSERT taken-charge, ack, dispatch async,
  outcome report.

### FIX SISTEMICO TROVATO E COMMITTATO (ac6d434 us-v3)
- BUG PREESISTENTE: 2050 run fallite dal 19 nov — AUTH_CLIENT_SHIELD_SECRET_INVALID.
  Root cause: forwarder ripubblicava header arm-time verbatim; rotating secret
  (orario, grace 5min) moriva prima del fire. Fix: re-stamp fire-time in due-forwarder.
- system lane per design NON passa callable user-gated — serve author/originator lane.
- DECISIONE APERTA PER MICHA: system lane verso callable user-gated — il BE usa
  systemAuthUser sintetico; valutare se trigger system-lane debba stamparlo uguale.

### Note dev-loop
- dev-stack restart: bun --hot respawna child, pidfile diverge — kill per netstat pid+parent.
- triggers.changed shielded: insert manuali richiedono restart JH.
- probe cleanup fatto (probe6 deleted).

### Prossimi step
- WP2 due-forwarder durable migration (sbloccato — fix auth era prerequisito)
- sequence_revive materialize failed: ext-json unclosed @0 — errore preesistente separato
- WP3 entity-changed, WP4 TTL invalidations, WP5 catalog, WP6 docs
- Ripulire log line legacy in email-send.ts (doppia riga subscribe)

## DESIGN RATIFICATO 2026-11-25/26 — architettura sicurezza+durability unificata

D discussione completa con Micha. Questi sono i pilastri concordati — ogni WP sotto
implementa un pezzo di questo disegno, niente è standalone.

### Pilastro 1 — split-key AEAD encryption (IL KEYSTONE)
- payload + user-header DENTRO busta cifrata AES-256-GCM; sul wire solo subject + blob opaco
- chiave = derive(parte_A service-local injected MAI in repo/PG, parte_B in PG config table
  letta SOLO via DAL diretto — MAI transitare su NATS/config.broadcast!, generation)
- dual-control: serve compromissione DOPPIA indipendente (service+PG) per decifrare
- AEAD dà autenticità gratis: niente più freshness-header rotating nel user-layer
- KEY RETENTION = MESSAGE RETENTION + margine rotation (containment bidirezionale):
  chiavi vecchie versionate in PG finché vivono i messaggi che cifrano; al purge dei
  messaggi muore la generazione — forward secrecy a scaglioni
- derivation per generazione (infrastruttura ESISTENTE inutilizzata: deriveClientKey,
  key_mode derived, generation handshake nel registry) — estendere quella, non parallelare

### Pilastro 2 — governance RBAC dichiarativa
- _system_process sentinel (naming serie _public/_authenticated_user/_authenticated_admin)
- RIMOZIONE bypass isSystem da checkRbac — RBAC sempre in gioco, system passa SOLO
  dove la route dichiara il sentinel; endpoints non-dichiarati = user-ware only per costruzione
- vincolo costruttivo trigger: creato da SYSTEM actor → run_as SOLO system;
  author/originator richiedono creatore umano risolvibile
- isSystem API-key eredita lo stesso perimetro (backdoor dormiente chiusa per costruzione)
- nota dottrinale: isAdmin resta bypass ma è accettato — authority esterna, scadenza,
  identità reale attribuita, audit trail. Il problema era solo il FORGERY non governabile

### Pilastro 3 — durability contract onesto
- retention bound ESPLICITO per stream (Micha: ~7 giorni — DA RATIFICARE il numero)
- durable = contingenza/revive entro il bound, NON eternità
- workqueue cancella su ack (niente pressure) — già implementato
- nessuna freshness-proof sui messaggi: user-header sono DATI nella busta cifrata

### Pilastro 4 — perimetro fabric
- NATS SIMPLE auth: UNA credenziale condivisa di fabric injected at deploy, in nats-server.conf
  — chiude il foreign-client VLAN puro (ack-theft, stream vandalism, purge)
  — NO full per-service ACL (overhead ingiustificato)
- MOTIVAZIONE registrata: crittografia copre lettura/forgery ma NON custody/distruzione
  (ack-theft silenzioso = anti-durability perfetta, solo il fabric lo impedisce)

### Pilastro 5 — endgame futuro (registrato, non in scope)
- EXTERNAL AUTHORITY verification alla registration (SPIFFE/cloud-attestation pattern):
  il root of trust vive FUORI dal sistema — chiude emulazione-via-SDK
- residuo accettato nel frattempo: SDK emulation con compromissione multipla completa

### Dev=prod
- static key in dev config_entries (4ee3d069...) = CAZZATA DA RIMUOVERE (verdetto Micha)
- derivation secret injected in entrambi gli ambienti — dev lavora come prod

### Ordine di lavoro ratificato
- WP-A encryption foundation sdk (keystone — tutto dipende dal wire format)
- WP-B _system_process + rimozione bypass + sweep dichiarazioni
- WP-C retention bounds + vincolo trigger
- WP-D WP2 forwarder migration sopra le fondamenta corrette
- WP-E SIMPLE NATS auth (infra)
- WP-F..WP-Z: WP3-6 campagna originaria (entity-changed, TTL, catalog, docs)

### Decisioni micro aperte (default proposti — correggere se sbagliati)
- retention messaggi: 7 giorni
- rotation parte_B: ad ogni boot BE + cadenzata (proposta: giornaliera)

### Verifiche TOC necessarie prima di WP-A
- come funziona deriveClientKey/generation handshake oggi (estendere vs riscrivere)
- dove vive/può vivere parte_B in PG config e chi la scrive (secret engine oggi scrive Redis!)
- come config hot-reload propaga senza far transitare parte_B su NATS

## WP-A SPEC IMPLEMENTATIVA — encryption foundation (scritta 2026-11-25 sera)

### Modello chiavi (ratificato)

Motivo chiave: il secret engine ESISTENTE oggi scrive Redis e distribuisce via secret.get
(NATS — circolare!). Il fix non e nuovo engine: e cambio di canale — persistenza PG,
distribuzione via DAL-read + config.changed come solo-hint (mai valori su NATS).

### Envelope format


### Key history e retention
- consumer decifra con current+previous N generazioni (finestra = retention messaggi)
- publisher cifra SOLO con current
- secret-engine: rotation boot-BE + cadenzata; vecchie generazioni purgate con i messaggi

### Incrementi di implementazione
- A1 MessageKeyProvider sdk: lettura PG via dal, derivation, cache generazioni, hook config.changed
- A2 envelope crypto primitives (seal/open) + unit test roundtrip/tamper/wrong-key
- A3 publish path: encrypt-by-default in NatsClient.publish*; headers sensibili dentro busta
- A4 subscribe path: decrypt in jetstreamSubscribe/subscribe/callNats prima di verify
- A5 secret-engine re-channel: persistenza PG system schema, rotation, history pruning
- A6 sweep boot servizi + rimozione static key da config_entries dev (dev=prod)
- A7 rimozione rotating-secret-check dal user-layer NATS (resta edge HTTP)

### Note implementative critiche
- parte_B MAI in payload/header/broadcast NATS — enforced: il distribution path e solo DAL
- config.changed resta hint senza valori — i servizi re-leggono PG
- verify chain nella factory: decrypt envelope PRIMA di verifyNatsPublisher/RBAC
- envelope plaintext-fallback solo nella finestra di transizione, poi lint/enforcement

## WP-A TIC COMPLETO (2026-11-26) — encryption foundation, pronto per TOC

### Doc deep-dive eseguito (doc first, code second)
- `sdk/docs/dev-guide/client-shield-and-secrets.mdx` — governing doc del dominio: documenta
  rotating secret come anti-spoofing stamp, NESSUNA menzione di key-derivation/encryption.
  WP-A lo supera: doc update obbligatorio alla chiusura (docs-sync-on-close).
- `sdk/docs/dev-guide/nats-client.mdx` — wire contract: publish/subscribe usano ext-json
  automatico, consumers passano plain objects. Encryption deve restare trasparente a questa
  interfaccia — i consumer NON cambiano.

### Censimento empirico touchpoint (file:linea, verificato)
SDK plumbing — la cifratura vive in questi 6 punti, nessun altro:
- `sdk/src/nats/nats-client.ts:240` publishEphemeralLossy (ephemeral path)
- `sdk/src/nats/nats-client.ts:422` publish (durable JetStream path)
- `sdk/src/nats/nats-client.ts:304` deserialize in subscribe
- `sdk/src/nats/nats-client.ts:559` deserialize in subscribeRequest
- `sdk/src/nats/nats-client.ts:626` deserialize in jetstreamSubscribe
- `sdk/src/nats/nats-routes.ts:202` deserialize reply in callNats

Auth chain da spostare dentro la busta:
- `sdk/src/auth/auth-user-serializer.ts:38` serializeAuthUserToHeaders
- `sdk/src/auth/auth-user-serializer.ts:85` deserializeAuthUserFromHeaders
- verifyNatsPublisher consumers: session-context.ts, create-microservice.ts, job-schedule.ts, nats-routes.ts

Consumer impact (trasparente — nessuna modifica richiesta):
- 16 publish call sites (8 be-v3 + 8 us-v3), 9 file con callNats, 4 consumer jetstreamSubscribe,
  1 factory makeNatsRoutes — tutti passano per il plumbing sdk.

Storage parte_B — verificato empiricamente:
- `system.config_entries` ESISTE (fleet-shared, stessa shape delle per-service)
- `system.client_shield_registry` esiste accanto — precedente cross-schema system schema
- per-service schemas: ai, boilerplate, crm, emailsender, job — ognuna la propria config_entries

### Modello chiavi definitivo
```
parte_A = MESSAGE_KEY_ROOT — env-injected, fleet-common, MAI in repo/PG/config_entries
parte_B = system.config_entries row, key = 'service_message_key_material'
          value json: { generation, current, previous?, rotated_at }
enc_key(gen) = HMAC-SHA256(parte_A).update(parte_B_gen + ":" + gen) → 32 byte raw
```
- writer di parte_B: RotatingSecretEngine sul BE (re-channeled da Redis a PG — vedi A5)
- reader: ogni servizio via DAL diretto su system.config_entries — MAI via NATS
- distribution hint: config.changed broadcast resta solo-hint (nessun valore su NATS)

### Envelope wire format definitivo
```
inner frame (mai sul wire in chiaro): ext-json({ p: payload, h: { sensitiveHeaders } })
wire payload: ext-json({ enc: 1, gen: N, iv: b64(12B random), data: b64(ciphertext||tag) })
  cipher = AES-256-GCM(enc_key(gen), iv)
detection: parsed object con enc === 1 → envelope; altrimenti legacy plaintext (transizione)
header NATS esterni (restano in chiaro — routing/transport, non confidenziali):
  otel traceparent, job correlation ids, shield stamps (fino ad A7)
header SENSIBILI dentro la busta: x-user-id, x-user-roles, x-user-permissions,
  x-user-session e ogni altro claim di auth-user-serializer
```

### Pseudo-codice per modulo (TOC = trascrizione)

A2 — `sdk/src/nats/message-envelope.ts` (nuovo, puro):
```
sealEnvelope(key: Buffer, generation: number, payload: unknown, headers: Record<string,string>): string
  iv = randomBytes(12); plaintext = extJsonStringify({ p: payload, h: headers })
  cipher = createCipheriv('aes-256-gcm', key, iv)
  data = concat([cipher.update(plaintext,'utf8'), cipher.final(), cipher.getAuthTag()])
  return extJsonStringify({ enc: 1, gen: generation, iv: b64(iv), data: b64(data) })

isEnvelope(parsed: unknown): boolean  — parsed.enc === 1 && typeof parsed.gen === 'number'

openEnvelope(envelope, keyResolver: (gen) => Buffer|null): { payload, headers }
  key = keyResolver(envelope.gen) — null → throw KEY_GENERATION_UNKNOWN
  split data: ciphertext = data[:-16], tag = data[-16:]
  decipher.setAuthTag(tag) — GCM verify failure = throw MESSAGE_INTEGRITY_VIOLATION
  frame = extJsonParse(deciphered) → { payload: frame.p, headers: frame.h }
```

A1 — `sdk/src/nats/message-key-provider.ts` (nuovo):
```
class MessageKeyProvider:
  configure({ dal, rootSecret }): void   — chiamato da createMicroservice al boot
  refresh(): Promise<void>  — SELECT value FROM system.config_entries WHERE key=...
    deriva key per generation corrente + previous; cache in memory Map<gen, Buffer>
  currentKey(): { key, generation } | null
  keyForGeneration(gen): Buffer | null
  ready(): boolean — rootSecret presente AND almeno una generazione caricata
hook: createMicroservice sottoscrive config.changed → refresh() (già esiste il punto)
```

A3 — publish path (nats-client.ts:240,422):
```
se keyProvider.ready():
  split headers: sensitive = x-user-*, transport = resto
  wire = sealEnvelope(key, gen, data, sensitive)
  publish(subject, encode(wire), transportHeaders)
altrimenti: legacy plaintext + warn-once 'MESSAGE_KEY_UNAVAILABLE plaintext fallback'
```

A4 — subscribe path (nats-client.ts:304,559,626 + nats-routes.ts:202):
```
parsed = extJsonParse(text)
se isEnvelope(parsed):
  { payload, headers } = openEnvelope(parsed, gen => keyProvider.keyForGeneration(gen))
  merge inner headers nella view esposta a handler/factory — interfaccia identica a oggi
  decrypt failure → term/nak + error log; MAI consegnare al handler
se legacy plaintext: passthrough + deprecation warn-once
```

A5 — secret-engine re-channel (be-v3, rotating-secret.ts):
```
nuovo ref: { scope: 'global', name: 'service_message_key_material' }
persist: UPSERT system.config_entries row (generation, current, previous, rotated_at)
  — NON piu Redis slot per questo ref; NON servire via secret.get (chiusura circolarita)
rotation: boot-BE + interval 24h (DA RATIFICARE — proposta)
previous mantenuto per la finestra retention messaggi (7gg — DA RATIFICARE)
```

A6 — bootstrap/dev-prod parity:
```
MESSAGE_KEY_ROOT injected env in tutti gli ambienti; dev-stack legge file gitignored
rimozione service_client_shield_key statico da config_entries dev (patch correttiva)
fail-fast al boot se MESSAGE_KEY_ROOT assente (no fallback insicuro)
```

A7 — rimozione rotating-check dal user-layer NATS (dopo A3/A4 live):
```
validClientShieldSecrets smette di essere verificato sui messaggi NATS stream
resta all'edge HTTP dove il threat model e reale
```

### Test deliverables (persistenti, canonici — sdk/src/nats/__tests__/)
- message-envelope.test.ts: roundtrip, tamper detection (bit-flip → integrity violation),
  wrong-key rejection, wrong-generation rejection, legacy plaintext detection, bigint preservation
- message-key-provider.test.ts: derivation deterministica, generation cache, refresh mock-dal
- integrazione publish→subscribe cifrato end-to-end in nats-client.test.ts esistente

### Acceptance criteria
1. payload + user-header illeggibili sul wire (verifica empirica: capture stream content = opaque)
2. rogue subscriber con credenziali NATS ma senza chiavi: solo byte opachi
3. messaggi consumabili per tutta la finestra retention (generazioni precedenti decifrabili)
4. tampered ciphertext → rejection, mai delivery
5. consumer call sites invariati (trasparenza)
6. sdk 626/626+ test verdi, nuovi test deliverable inclusi
7. doc update: client-shield-and-secrets.mdx + nats-client.mdx riscritti al nuovo modello

### Decisioni da ratificare al PROCEED (default proposti)
- retention messaggi/chiavi: 7 giorni
- rotation cadence parte_B: boot-BE + 24h
- MESSAGE_KEY_ROOT: nome env var definitivo
- dev: file gitignored per la root key, letto da dev-stack scripts

## DECISIONI RATIFICATE 2026-11-26 (Micha — definitivi per TOC)

1. RETENTION: default 72h per work stream, override dichiarato per-stream nel factory
   UNA volta (durable: { retention }); bounds enforced by construction: floor 1h, cap 7gg.
   KEY HISTORY = sempre il cap 7gg, autowired — mai una seconda manopola, il dev non
   sa nemmeno che esiste. Per-message TTL (Nats-TTL) = strumento di eccezione.
2. ROTATION parte_B: ORARIA (sweet spot — 5min paga 12x audit-noise+history per
   beneficio marginale piccolo; allineata al ritmo secret engine esistente).
   Key-trimming automatico sulla finestra 7gg.
3. PARTE_A: costante compile-time nell'sdk con COMMENTO PER I POSTERI obbligatorio:
   "hardcoded finche non esiste module certification; oggi chiunque puo registrarsi;
   il file firmato futuro per-modulo portera l'ATTESTAZIONE dell'identita — la chiave
   del bus resta fleet-wide derivata post-attestation, non necessariamente questa
   costante". Test di regression che impedisce rimozione accidentale.
   REGISTRATO: parte_A NON puo essere config (circolare — entrambe le meta in PG =
   dual-control morto) ne env (env-policy.md: a secret is config, not env — ma questo
   non e config di deployment, e proprieta dell'artefatto come il vocabolario permessi).
4. MACHINE RESET: zero cerimonie — parte_A nel repo, parte_B self-healing dal secret
   engine al boot se manca (meccanismo regenerate-on-demand esistente). dev=prod.
5. parte_B: system.config_entries row, generazioni in map JSON trimmata a 7gg.

## LEDGER 2026-11-26 sera — TOC iniziato
- ✅ A1+A2: message-envelope.ts + message-key-provider.ts + 14 spec deliverable
  (sdk commit su arch/nats-durability, pushato; suite sdk 49/49 file verdi)
- scoperta TOC registrata: ext-json materializza TUTTI gli interi come bigint —
  envelope normalizza enc/gen via Number() al boundary (commenti in codice)
- ⏳ prossimi: A3 publish path integration → A4 subscribe path → A5 engine
  re-channel a PG → A6 bootstrap wiring createMicroservice + rimozione static
  key dev → A7 freshness removal. Poi WP-B (_system_process).

## SESSION HANDOFF 2026-11-26 — ripresa in sessione fresca, tutto il contesto necessario

### Dove siamo nella campagna
- WP0 ✅ WP1 ✅ (sessioni precedenti) — emailsender durable taken-charge live-verified
- due-forwarder re-stamp fix ac6d434 ✅ — probe6 E2E chain provata (job_runs=succeeded,
  sender_log=failed-per-Breputable, dedupe key presente)
- WP-A (encryption foundation) IN CORSO: A1+A2 ✅ — A3→A7 da fare

### Fatto in questa sessione (committato+pushato)
- sdk arch/nats-durability: src/nats/message-envelope.ts (seal/open/isEnvelope AES-256-GCM),
  src/nats/message-key-provider.ts (MESSAGE_KEY_PART_A + deriveMessageKey + MessageKeyProvider),
  src/nats/__tests__/message-envelope.test.ts (14 spec) — suite sdk 49/49 verdi
- workspace: design ratificato + TIC spec + decisioni + ledger — tutto in questo file

### Prossimi passi ESATTI (spec pseudo-codice completa sopra in "WP-A TIC COMPLETO")
1. A3 publish path: integrare seal in nats-client.ts:240 (publishEphemeralLossy) e :422
   (publish durable) — split headers sensitive (x-user-*) dentro busta, transport (otel,
   job-correlation, shield) fuori. keyProvider non-ready → plaintext fallback + warn-once
   (transizione), poi enforcement
2. A4 subscribe path: openEnvelope in nats-client.ts:304/559/626 + nats-routes.ts:202;
   merge inner headers nella view del handler; decrypt failure → nak/term MAI delivery
3. A5 secret-engine re-channel (be-v3 rotating-secret.ts): ref
   {scope:'global', name:'service_message_key_material'}, UPSERT system.config_entries
   row {generation, generations:{gen:partB}}, rotation oraria boot+interval, trimming 7gg,
   MAI su NATS/secret.get
4. A6 wiring: createMicroservice costruisce MessageKeyProvider con reader DAL diretto su
   system.config_entries, refresh al boot + su config.changed; rimozione static key
   service_client_shield_key=4ee3d069... da config_entries dev (patch correttiva)
5. A7 rimozione freshness-check rotating dal user-layer NATS (resta edge HTTP)
6. POI WP-B: _system_process sentinel + rimozione bypass isSystem in rbac.ts + sweep
   route + vincolo costruttivo trigger (spec in "DESIGN RATIFICATO" sopra)

### Gotcha tecnici registrati
- ext-json materializza TUTTI gli interi come bigint — envelope normalizza enc/gen
  via Number() al boundary (vedi commenti in message-envelope.ts)
- psql non in PATH — usare docker exec primebrick-postgres-18 psql -U primebrick
- Windows bash: backtick in heredoc mangiano contenuto — usare file temp + cat append
  o quote singole senza backtick

### Verifiche di ripresa (fresh session checklist)
1. rileggere docs/ai/workflow.md (obbligatorio ogni turno)
2. rileggere questo piano — sezioni DESIGN RATIFICATO + WP-A TIC COMPLETO + questa
3. git status/audit su sdk prima di toccare codice
4. riprendere da A3 — i test esistenti guidano: nats-client.test.ts ha la suite di
   regressione publish/subscribe da mantenere verde

## SESSION RESUME 2026-11-25 — hygiene gate prima di A3

- Workflow, sezioni DESIGN RATIFICATO/WP-A/TIC/handoff e doc SDK governanti
  (`workflow.md`, `gitflow.md`, `commit-verification.md`, `nats-client.mdx`,
  `client-shield-and-secrets.mdx`, `ext-json.mdx`, docs pipeline) riletti.
- Gitflow audit iniziale ha trovato una violazione preesistente: le basi locali
  `feature/ext-json-strict-codec` erano ahead di origin in sdk/be/us. Allineate
  con push non distruttivi: sdk `5c3cb16`, be `95e9657`, us `bdd42ee`.
- I branch di campagna BE/US non esistevano su origin; ora pubblicati:
  be `a21bcab`, us `ac6d434`. SDK arch era già allineato a `c48e9d3`.
- Dirty state SDK identificato: `docs/dev-guide/_extracted/api.json` +
  `docs/dev-guide/api-reference.mdx` sono artefatti generati dell'estrazione
  API e riflettono le superfici WP0/WP1 già committate (`ensureStream` retention,
  `jetstreamSubscribe.isTerminal`, `NatsRoute.durable`). Committati come
  hygiene documentale prima di A3 in sdk `f5d3b83`, non mescolati al codice A3.
- Dirty state US identificato ma NON toccato: generated trigger docs dipendono
  dal catalogo runtime (rimozione `job.partition_maintenance`/`job.sequence_revive`).
  È fuori scope A3 e va risolto quando si toccherà us-v3; non va cancellato
  silenziosamente perché potrebbe essere stato generato dall'utente o da una
  sessione parallela.
- TOC riparte da A3 nel solo SDK dopo l'hygiene commit documentale.

## A3 TOC — implementazione pronta per commit (2026-11-25)

- `NatsClient.publish` e `NatsClient.publishEphemeralLossy` passano ora da un
  encoder outbound condiviso: provider ready → payload + auth-user headers nel
  seal AES-256-GCM; provider assente/non-ready → plaintext legacy + warning
  process-wide una sola volta (`MESSAGE_KEY_UNAVAILABLE`).
- Sensibili non sono solo il prefisso letterale `x-user-`: la classificazione
  legge anche i nomi configurati in `getLoadedAuthConfig()?.gateway.headers`, perché
  gli header auth sono configurabili e `forwardAuthHeaders` può copiarli
  verbatim in un servizio che non li ha serializzati. Shield/identity/job/otel
  restano transport-visible come ratificato.
- Test persistenti aggiunti in `src/nats/__tests__/nats-client.test.ts`:
  plaintext fallback + warn-once, opaque wire + roundtrip ephemeral, opaque
  wire + sequence JetStream durable, configured auth header names dentro busta
  con shield fuori. Totale suite sdk: 49/49 file, 644/644 test verdi.
- Verifiche eseguite prima del commit: `pnpm exec tsc --noEmit` verde,
  `pnpm check:standards` verde, `pnpm test` verde, `pnpm build` verde
  (estrazione TypeDoc rigenerata; warning `@param headers` eliminato).
- ✅ A3 committato/pushato in sdk `1e7b80b` (`feat(nats): WP-A3 — encrypt
  publish paths by default`), incluse rigenerazioni TypeDoc pertinenti.
- Scoperta TOC da assorbire in A4: `callNats` pubblica la request con
  `nc.publish(... encode(data))` e `makeNatsRequestRoute` risponde con
  `msg.respond(encode(result))`, bypassando i due publish path coperti da A3.
  Quindi il piano originario sottostima i touchpoint: il REQREP resterebbe
  plaintext anche a provider ready. A4 deve coprire anche encrypt request /
  decrypt request prima di verify / encrypt response / decrypt response.
  Non è scope creep: è richiesto dal Pilastro 1 (sul wire solo blob opaco).

## A4 TOC — implementazione pronta per commit (2026-11-25)

- Decoder inbound unico in `nats-client.ts`: plaintext legacy passthrough con
  warning una volta per processo; envelope aperto solo via provider; inner
  sensitive headers fusi sopra la vista degli header di trasporto; errori di
  integrità/key mai consegnati ai consumer.
- `NatsClient.subscribe` usa ora una Msg-view decrypted (payload + headers),
  preservando `respond()` e i metodi originali tramite proxy.
- `jetstreamSubscribe` decifra prima di verify/RBAC/dedupe/handler. Violazione
  GCM -> `term()` senza delivery; provider/key-generation non disponibile ->
  errore transitorio nel normale `nak()` path, così il refresh del key window
  può sanare l'avvio disallineato.
- `makeNatsRoutes` e `makeNatsRequestRoute` decifrano prima di
  shield/auth/RBAC/contratto. Il gap REQREP è chiuso: `callNats` sigilla la
  request con lo stesso split header e apre la reply; le response/error reply
  di `makeNatsRequestRoute` sono sigillate quando il provider è ready.
- Test persistenti aggiunti: decrypt+merge su subscribe core, tampering mai
  consegnato, decrypt+merge+ack su JetStream, tampering durable -> term,
  reqrep decrypt-before-auth + response opaque, callNats request opaque +
  routing headers fuori + reply aperta.
- Verifiche eseguite prima del commit: `pnpm exec tsc --noEmit` verde,
  `pnpm check:standards` verde, `pnpm test` verde (49/49 file, 650/650 test),
  `pnpm build` verde con estrazione TypeDoc rigenerata.
- ✅ A4 committato/pushato in sdk `89280b8` (`feat(nats): WP-A4 — decrypt
  receive paths and seal reqrep`).

## REVIEW A3/A4 + A5 DESIGN OPEN POINTS (2026-11-25 — review Micha)

Debiti minori A4 da chiudere prima o all'inizio di A5:
1. Violazione GCM su JetStream: oggi term() impedisce delivery ma il path
   esce prima del catch outer; se il messaggio non è job-correlated può mancare
   un security log esplicito. Soluzione: log strutturato con subject/stream/
   durable/seq/generation/error_code, mai payload né ciphertext.
2. Msg-view decrypted: data/headers sono coherentemente decrypted, ma json()
   e string() restano bound al Msg originale. Chiudere il cerchio nella view
   oppure introdurre una fabric-message view esplicita; il ciphertext non deve
   essere accessibile accidentalmente dal contract esposto al consumer.
3. encodeOutboundMessage/decodeInboundMessage vivono in nats-client.ts per
   riuso trasversale con nats-routes.ts. Funzionalmente corretto; cleanup
   architetturale possibile in un modulo interno message-codec.ts.
4. Plaintext fallback inbound/outbound è debito transitorio ratificato, non
   workaround. Non verificarne la rimozione ora: riesaminare dopo A6/A7,
   quando provider wiring e enforcement potranno chiuderlo per costruzione.

A5 — scoperta architetturale critica: system.config_entries è un entity
auditable con system.config_entries_audit. Scrivere parte_B lì dentro tramite
il normale service auditato copierebbe il materiale segreto nella audit trail,
vanificando trimming e forward secrecy. Anche bypassare audit manualmente è
una violazione semantica di config_entries. Candidata architetturalmente
preferita: tabella dedicata non-auditata per le generazioni di key material,
con audit separato solo di metadati non segreti se necessario.

A5 — decisioni da ratificare prima del TOC:
- P1 storage definitivo parte_B: RESTARE sulla row JSON config_entries
  con metadata per-generation, oppure correggere il piano verso tabella
  dedicata system-owned una-row-per-generation (raccomandazione emersa in
  review: tabella dedicata, trimming temporale nativo, niente audit del
  materiale, constraint/monotonicità relazionali).
- P2 single-writer rotation: Redis lock solo come coordinazione oppure
  PostgreSQL advisory transaction lock (raccomandazione emersa in review:
  PG-native, stessa durability domain, niente dipendenza extra, lock rilasciato
  automaticamente a commit/rollback).

## A5 DESIGN RATIFICATO (2026-11-25 — Micha, definitivo per TOC)

P1 — SecretVault come componente architetturale SDK, non entity di business:
1. TUTTA la logica nel SDK (nuovo modulo interno), NON nel BE: il BE la
   istanzia come writer oggi, ma se domani un modulo qualsiasi deve avere
   il proprio vault il refactoring e' minimo — la capability e' gia' nel
   shared infrastructure package. Writer ownership e' una decisione di
   deploy (chi istanzia l'engine), non di dove vive il codice.
2. Storage: tabella dedicata una-row-per-generation, NON config_entries
   (audit trail copierebbe il materiale — forward secrecy morta):
     system.secret_vault_generations(scope, name, generation, material,
       rotated_at, crypto_scheme, PK(scope,name,generation))
   current generation = max(generation) per (scope,name); niente pointer
   duplicato che puo' divergere. material = base64url text random 32B.
   crypto_scheme = 'raw-v1' oggi — encryption-at-rest NON simulata (chiave
   in PG = security theater; chiave in SDK = non aggiunge oltre lo split-key
   esistente; KMS esterno = endgame futuro, la colonna predispose la
   migrazione senza cambiare contratto).
3. MAI entity CRUD/OpenAPI/MCP/audit del materiale. Rotation policy in
   codice nella registry del componente (rotation 1h, retention 7gg per
   service_message_key_material) — non una manopola utente.
4. Reader: direct-DAL SQL read-only tramite porta SDK; output shape
   compatibile con MessageKeyMaterial del provider (generation + map) —
   A6 wiring diventa una riga. Reader non conosce policy: la tabella si
   auto-trima, le row presenti SONO la finestra.
5. Hint post-rotation: solo metadati su subject esistente secret.rotated
   (stesso shape del pattern corrente, materiale MAI nel payload).
   Broadcast DOPO commit, mai dentro la transazione.
6. Security logging: si usa il logger SDK+OTel esistente (sink OTLP logs,
   trace-correlated) — sufficiente per detection/forense operativa; non
   e' audit immutabile compliance-grade, ma quello e' compito del
   collector/SIEM, non di un secondo logger applicativo.

P2 — serializzazione rotation: PostgreSQL pg_advisory_xact_lock (due-int
form: namespace costante documentata + hash stabile del ref), re-read dello
stato DOPO acquisizione lock, critical section SQL-only (insert generation
+ trim retention), commit, poi hint. Advisory = cooperativo: e' efficace
perche' il vault e' il solo writer path autorizzato. Non blocca query
estranei — solo i contender sullo stesso lock key; transaction-scoped =
rilascio automatico a commit/rollback/crash.

Ledger — A4 review debt chiuso prima di A5 (sdk 5ae1ddc):
- security event strutturato su integrity violation durable prima di term()
  (span.recordException + logger.error tags[nats,security], meta snake_case,
  mai payload/ciphertext); regression spec sul tamper test.
- Msg view chiusa per costruzione: data/headers/json()/string() derivano
  dal payload decrypted canonico, respond()/subject/reply delegano; spec
  dedicata in message-codec.test.ts (allowPaths ext-json dichiarata nel
  check-standards config — owner legittimo del contratto).
- codec estratto in src/nats/message-codec.ts: client=trasporto,
  routes=governance, codec=wire representation.
- suite sdk 50/50 file, 654/654 test verdi; build+typedoc verdi.

A5 TOC notes (trascritte dal design sopra):
- SDK src/secrets/secret-vault.ts: SecretVault (writer engine) +
  SecretVaultReader + SqlPoolPort strutturale (soddisfatto da pg.Pool).
- schema name validato /^[a-z_][a-z0-9_]*$/ (identificatore non
  parametrizzabile in SQL); table name fissa = contratto del componente.
- insert ON CONFLICT DO NOTHING + rowcount check: difesa in profondita'
  anche contro writer che bypassano l'advisory lock.
- ON CONFLICT edge: se rowcount=0 qualcun altro ha scritto -> re-read.
- A6 wiring NOTA: consumer refresh al boot + su hint secret.rotated;
  valutare refresh periodico di sicurezza (hint loss e' self-healing per
  la finestra 7gg, ma decrypt di nuove generazioni richiede refresh
  tempestivo — il nak transitorio di A4 copre lo skew).
- lint allowlist no-fnf-nats-publish: secrets/secret-vault.ts da aggiungere
  (hint = eccezione effimera governata, consumers re-pull da PG).

## WP-A5 IMPLEMENTATO (2026-11-25 — commit dd3634d sdk, 825fbdf sdk fix, c15cd18 be)

Implementazione completa e verificata live sul dev stack:

- SDK `dd3634d` — feat(secrets): SecretVault engine + SecretVaultReader +
  SqlPoolPort strutturale. 14/14 test unit verdi con fake-pool che emula
  la semantica READ COMMITTED per-statement (re-read-after-lock verificata
  per costruzione del test, non solo del codice). Probe contro PG reale
  docker: 12/12 check — provisioning iniziale, rotazione monotona, trim
  fisico della finestra, 5 rotazioni concorrenti serializzate dall'advisory
  lock senza duplicati, query estranee mai bloccate durante la critical
  section, hint pubblicato solo post-commit, zero materiale in Redis.
- BE `c15cd18` — migration governata 20270101140000_secret_vault_generations.sql
  (MANIFEST ri-firmato dev-micha-3, 91 patch), wiring thin in
  src/modules/secrets/secret-vault.ts (istanzia il vault SDK col pool DAL,
  avvia la cadence oraria, idempotente per i re-run del lifecycle),
  getPool seam in dal-gateway ri-documentata come seam per SQL
  infrastrutturale non-entity (migration tooling + vault).
- Verifica boot live: `[secret-vault] The secret vault is ready` nei log,
  generation 1 raw-v1 in PG, standards check pulito, typecheck pulito.

SCOPERTA TOC — correzione al punto 5 del design ratificato sopra:
  il design diceva "hint su subject esistente secret.rotated". Verificato
  live sul dev stack che questo e' SBAGLIATO: startSecretProvider (in ogni
  microservizio, per lo shield secret legacy) reagisce a QUALUNQUE hint su
  secret.rotated rifacendo il fetch via secret.get — esattamente il canale
  bandito per il materiale vault. Il BE rifiutava correttamente (allowlist
  enforcement ha retto — prova empirica che il canale e' chiuso), ma i
  servizi entravano in retry-loop infinito ogni 5s. Fix sdk `825fbdf`:
  subject dedicato `secret_vault.rotated` (VAULT_SUBJECTS). La reazione
  consumer corretta per il vault e' "re-read via direct DAL" (A6), non
  "fetch via secret.get" — reazioni diverse = subject diversi. Lo shape
  del payload resta identico (scope/name/generation/rotated_at, mai
  materiale). Registrato come deviazione documentata: l'intento ratificato
  (materiale mai su NATS, hint = solo invalidazione) e' rispettato, la
  lettera del punto 5 e' corretta dall'evidenza empirica.

A6 — rimane da fare:
- wiring reader nei servizi: SecretVaultReader direct-DAL al boot +
  subscription a secret_vault.rotated per refresh cache, feeding
  MessageKeyProvider (la shape e' gia' compatibile — una riga).
- createMicroservice integration: il provider del key material diventa
  vault-backed invece dello static dev placeholder.
- valutare refresh periodico di sicurezza (vedi nota TOC sopra).
- A7: chiusura plaintext fallback dopo che tutti i consumer sono wired.

Ledger hash WP-A completo: A3 sdk 1e7b80b — A4 sdk 89280b8 — A4-cleanup
sdk 5ae1ddc — A5 sdk dd3634d + 825fbdf — A5 be c15cd18 — ratifica design
workspace 6d97efe.

## WP-A6 IMPLEMENTATO (2026-11-25 — sdk 216c198, us 9957d80, be ~index/secret-vault wiring)

- createMicroservice wiring: opzione REQUIRED `dalPool` — chi dimentica il
  wiring non compila (verificato empiricamente: stash della riga consumer =
  typecheck fallisce con esattamente quell'errore). Enforcement over
  verification, zero convenzione.
- Boot wiring: SecretVaultReader direct-DAL + refresh tollerante + hint
  subscription su secret_vault.rotated. Il BE (non passa per
  createMicroservice) wiring identico manuale: provider PRIMA del NATS
  connect in startServiceLifecycle, subscription post-NATS che refresha il
  singleton — il BE reagisce al proprio broadcast come ogni servizio.
- Reactive debounced self-heal dentro MessageKeyProvider: currentKey()/
  keyForGeneration() su miss innescano re-read throttled (30s, sui TENTATIVI
  non solo successi — vault non provisionato costa max 1 read PG/finestra).
  Hint loss, boot ordering, arrivi mid-rotation irrilevanti per costruzione.
  6/6 spec dedicati in message-key-provider.test.ts.
- Suite SDK 52/52 file, 674/674 test verdi.
- Wire probe live dev stack: publish governato produce
  {"enc":1,"gen":1,"iv":...,"data":...} — zero plaintext sul wire.
- Boot live verificati: be + servizi puliti, ZERO warning
  MESSAGE_KEY_UNAVAILABLE dopo il fix di ordering (provider pre-NATS nel BE).
- Debt pre-esistente branch us-v3 (NON A6, fuori scope): errori typecheck
  bigint in config-entries.service.ts/actions-route.ts/jobs.service.ts —
  segnalato, esisteva prima di questo lavoro.

A7 rimane: chiusura plaintext fallback (encode path fail-closed) quando si
conferma che tutti i consumer sono wired in produzione; verifica esplicita
richiesta da Micha prima della rimozione.

## BOOT ORDER FIX (2026-11-25 — be): provisioning vault pre-NATS

ensureAll+cadence spostati prima del NATS connect (pure PG): su DB fresh
il materiale esiste prima del primo refresh del provider — nessuna finestra
plaintext di boot nemmeno al primissimo avvio. Prerequisito per A7
(fail-closed): senza questo ordering il BE pubblicherebbe in chiaro nel
window boot su DB nuovo. Verificato live: restart con zero warning.

## WP-A7 CHIUSO (2026-11-26) — plaintext fallback sealed, rotating-check removed

Tre chiusure in un turno, come ratificato da Micha (Q1c/Q2-hard/Q3-stesso-turno/Q4-non-prod):

1. **Encode fail-closed** (sdk ca712c8): niente chiave → throw
   MESSAGE_KEY_PROVIDER_UNAVAILABLE, mai plaintext sul wire. Boot-order A6
   rende l'assenza un bug — e un bug esplode.
2. **Decode hard-reject**: non-envelope inbound → throw
   MESSAGE_PLAINTEXT_REJECTED. Plaintext = attacco o publisher non governato.
3. **Rotating-check rimosso dal user-layer NATS** (sdk 2df76dd):
   verifyNatsPublisher fuori dalla verify chain (nats-routes) e da
   dueLaneVerify — la busta sigillata È la prova di provenienza (possesso
   chiavi vault-derived > stamp cleartext replicabile). Shield resta
   all'edge HTTP. RBAC e route.verify invariati.

Verifica Q1(c) COMPLETA:
- scansione statica: zero publish non governati in us-v3/be-v3 — solo
  import type-level del transport, tutto passa per NatsClient;
- live observation: stack riavviato, 6/6 servizi registrati al primo
  tentativo — roundtrip cifrato end-to-end (register→ack) funziona,
  zero warning plaintext nei boot;
- CANARY: plaintext deliberato su jobs.ctl.triggers.materialize →
  MESSAGE_PLAINTEXT_REJECTED nel log job-handler. Enforcement morde live.

Suite: sdk 53/53 file, 683/683 test (+5 prova-del-9 codec: reject plaintext,
reject legacy-shape, encode fail-closed, seal-senza-stamp consegna, tamper
GCM mai delivery). Harness riscritti: i test che pinnavano la backdoor
transizionale ora pinnano la dottrina chiusa.

DEBITO DOC (docs-sync-on-close): client-shield-and-secrets.mdx dichiara
"every internal call — HTTP or NATS — is stamped" — la clausola NATS è ora
superata (il sigillo è la prova, lo stamp non è più verificato). Proposta
di revisione da ratificare prima della scrittura.

## A7 post-close incident — poison redelivery loop FIXED (2026-11-26, sdk b2451b6)

Incidente live: il rifiuto plaintext veniva rilanciato nel path d'errore
generico → nak → redelivery infinita di messaggi pre-chiusura nei durevoli
(1680 errori nel log job-handler). Un plaintext non può MAI diventare
decifrabile — la redelivery è per costruzione un loop velenoso.

Fix: MessagePlaintextRejectedError strutturale + semantica terminale (term,
come integrity violation — entrambi fallimenti permanenti). Evidenza di
sicurezza distinta per tipo di rejection. Riparato anche il tampering flaky
del test: il flip dell'ultimo char base64 poteva cadere nei bit di padding
senza corrompere NULLA — il test mentiva a intermittenza, non era il codice.

Verifica live post-fix (dev-stack restart canonico): zero rejection dal
riavvio, 49 linee di attività job normali, flood fermato. Suite nats 77/77.

Lezione registrata: ogni rejection introdotta va classificata
permanent/transient PRIMA del merge — la tassonomia d'errore decide
term vs nak, e sbagliarla amplifica invece di contenere.


---

# SESSION RESUME 2026-12-18 — WP-B TIC completo (dopo 3 settimane di dormienza)

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| `arch-nats-durability-campaign.md` Pilastro 2 (ratificato Micha 2026-11-25/26) | `_system_process` sentinel; RIMOZIONE bypass isSystem; endpoints non-dichiarati = user-only per costruzione; vincolo costruttivo trigger; api-key eredita il perimetro; isAdmin resta bypass accettato | la lettera del design ratificato — mai riaprire senza contro-decisione |
| `arch-nats-durability-campaign.md` ordine ratificato | WP-A → WP-B → WP-C → WP-D → WP-E → WP-F..Z | WP-A chiuso (verificato: mesh cifrata live, enc/gen/iv osservato nella sessione census-gap) → WP-B è il prossimo passo ratificato |
| `sdk/src/auth/rbac.ts:51-54` | isSystem bypass LIVE — `if (user.isSystem) return { allowed: true }` | il bypass esiste ancora — WP-B mai iniziato (grep `_system_process` = zero risultati in sdk+be) |
| `sdk/src/auth/session-context.ts:164-177` | systemAuthUser porta `permissions: new Set(["*"])` + `isSystem: true` — doppio bypass | rimuovere solo il bypass rbac non basta: il `*` nei permissions continuerebbe a coprire tutto |
| `sdk/src/nats/nats-routes.ts:105` | `serviceLaneVerify = async () => undefined` — VACUO, verifica NULLA | le route "service-lane" oggi sono aperte a qualunque messaggio nel mesh; la busta cifrata è l'unica protezione |
| `sdk/src/auth/verify.ts:67-69` | AUTH_USER_CONTEXT_MISSING solo se `user.id` vuoto — un'identità sintetica con id non-vuoto PASSA | il fire system-lane oggi non stampa NULLA (nessuna identità) — muore sulle route default-chain, sopravvive solo sulle verify vacue |
| `chancellor/src/modules/jobs/jobs.service.ts:74-117` | lane-coherence gate IC-1 ESISTE GIÀ: run_as system × target con permissions non-vuote = write rifiutata | il mondo è evoluto dopo il design WP-B: parte del buco è già coperta da una gate di scrittura — il design va raffinato, non trascritto |
| `herald/src/controllers/nats-sub/notify.ts:9-13` | la corsia notification usa `permissions: [] + serviceLaneVerify` come pattern "system-friendly by declaration" | pattern pre-sentinel adottato da una corsia ATTIVA — la migrazione deve convergere senza rompere il loro lavoro in volo |
| `sdk/docs/dev-guide/authentication.mdx:125,191` | la doc canonica documenta il bypass isSystem come design | docs-sync-on-close: la doc va riscritta alla chiusura di WP-B |

## Re-orientation facts (verificati, mai memoria)

1. Branch `arch/nats-durability` mergiate e cancellate in tutti i repo — WP-A vive nelle branch correnti (message-envelope.ts, secret-vault.ts presenti, evoluti: rewrapEnvelope KMS).
2. WP0/WP1/WP-A COMPLETI e live: emailsender durable taken-charge, mesh cifrata end-to-end, plaintext rejection terminale.
3. WP-B MAI iniziato: `_system_process` assente ovunque; bypass isSystem vivo; systemAuthUser con `*` vivo.
4. Piano dormiente dal 2026-11-26 — nessuna corsia possiede attivamente questo territorio (non nella lista piani modificati 24h).
5. Il mondo è evoluto: lane-coherence gate (dicembre), herald serviceLaneVerify pattern, chancellor rename — il design WP-B di novembre va applicato nel mondo di oggi.

## Censimento identità macchina nel mesh (2026-12-18)

**Due flavor di "system" oggi — incoerenti**:
- trigger system-lane fire: NON stampa NESSUNA identità (il due-forwarder non serializza nulla per run_as system) → muore con AUTH_USER_CONTEXT_MISSING sulle route default-chain, sopravvive solo dove la verify è vacua
- be-internal systemAuthUser: identità sintetica completa `*`+isSystem → passa OVUNQUE via doppio bypass (usata da email-sender.ts auth lane)

**Superficie system-fire reale** (job_triggers live census): solo `*.sequence_revive`, `*.partition_maintenance` (sdk mounts — serviceLaneVerify) e `herald.notify` (serviceLaneVerify). I system job NON toccano mai route user-permissioned — la lane-coherence gate lo vieta già alla scrittura.

**Rotte serviceLaneVerify censite** (vacue oggi — la sweep migration): infra REQREP (`config.get` shared-config.ts:125, registry/secrets simili), sdk system job mounts (partition-maintenance-job.ts:35, sequence-revive simile), herald.notify, chancellor system-trigger materialize/retract/rearm.

**Scala sweep RBAC**: 38 siti permissions in be + 143 in us — ma quasi TUTTE sono route user-domain dove il sistema non deve passare MAI: la dichiarazione `_system_process` serve solo su una minoranza (emailsender.send per la auth-lane be è il caso misto archetipo).

## WP-B DESIGN RAFFINATO nel mondo evoluto (2026-12-18 — la lettera ratificata applicata al presente)

### B1 — semantica sentinel
`Permission.SYSTEM_PROCESS = "_system_process"` — in checkRbac: `allowed iff user.isSystem === true`, posizionato come gli altri sentinel. OR-semantics nelle liste miste (user-perm OR sentinel — il caso emailsender.send).

### B2 — morte del doppio bypass
1. rbac.ts: rimosso il ramo `if (user.isSystem) return allowed` — RBAC sempre in gioco
2. systemAuthUser: DROPPA `permissions: new Set(["*"])` → porta zero permissions, solo l'identità isSystem. Il `*` era il bypass nascosto che sarebbe sopravvissuto alla rimozione del ramo.
3. verify-api-key.ts:75-77: stessa cura per le api-key system — ereditano il perimetro sentinel, la backdoor dormiente muore per costruzione.

### B3 — UNA identità system coerente
Il fire system-lane (due-forwarder) stampa systemAuthUser invece di nulla — la decisione aperta WP1 è risolta dalla dottrina ratificata: ogni messaggio mesh porta un'identità esplicita, user O system, mai il vuoto. ATTENZIONE: questo è il punto di contatto con WP-D (forwarder migration) — la stampa va implementata dove il fire nasce; se WP-B la anticipa, WP-D la eredita. INVESTIGAZIONE TOC: il forwarder vive in chancellor — verificare dove il lane stamping avviene oggi.

### B4 — serviceLaneVerify converge, non muore subito
Le route service-only migrano a `permissions: [_system_process]` (RBAC uniforme, la dichiarazione è la stessa macchina). serviceLaneVerify resta durante la migrazione ma il suo uso nuovo viene lint-bannato alla fine. Blast radius caller-side: le infra call (config.get, registry, secrets) oggi non stampano identità — con la route migrata a sentinel, il caller DEVE stampare systemAuthUser: i client infra sdk (shared-config client, registry client, secrets client, callable-registry) guadagnano la stampa. QUESTO È IL PUNTO DI MASSIMO RISCHIO DEL BLOCCO: un boot senza stampa = servizio morto. De-risking: la stampa avviene in UN punto sdk (callNats default lane), non per-callsite.

### B5 — vincolo costruttivo trigger (raffinato dopo lane-coherence)
La lettera ratificata + il mondo presente:
- creator system → run_as SOLO system (un machine-creator non può impersonare lane umane: author/originator richiedono creatore umano risolvibile) — enforcement nel write path CRUD dei trigger
- creator umano → qualunque lane ammessa (run_as system manuale è legittimo: è il caso dei nightly job operator-created; author/originator catturano il creatore come identità del fire)
- la lane-coherence gate esistente (system × user-permissioned target = reject) resta e si RAFFORZA: con il sentinel, un target che dichiara `_system_process` diventa system-friendly per costruzione — la gate legge la stessa verità dal census

### B6 — ciò che NON cambia
isAdmin resta bypass (ratificato: authority esterna, audit, scadenza). Le route user-domain non toccate. REQREP timeout discipline invariata.

## Spec design (spec RED prima dell'implementazione — harness scripts/wpb-system-sentinel.test.mjs)

Meccanica probe: mesh-level probe script node con sdk importato (precedente WP1 probe6) — SecretVaultReader direct-DAL per le chiavi, buildNatsAuthHeaders per la stampa. Operator-level probe: la harness pattern del census-block per la user-lane.

| check | verità end-user codificata | atteso RED oggi | nota |
|---|---|---|---|
| W1 | system identity su callable user-domain senza sentinel → DENIED | RED oggi passa (bypass) | probe mesh: systemAuthUser → herald.send.email |
| W2 | sentinel `_system_process` esiste e apre a system / nega a user | RED il sentinel non esiste | spec sul vocabolario + probe roundtrip |
| W3 | regression user-lane: operatore crea/fires trigger via API governata → accepted | verde resta | rete regressione — idiomi census harness |
| W4 | regression system jobs: fire partition_maintenance via chancellor path reale → succeeded | verde resta | la catena nightly non deve morire |
| W5 | systemAuthUser NON porta più `*` né bypassa: probe system verso route user-domain senza sentinel fallisce ANCHE con identità volutamente completa | RED oggi `*` copre tutto | variante W1 che isola il bypass-permissions dal bypass-rbac |
| W6 | trigger constraint: materialize da service-lane con run_as author/originator → reject (machine creator non impersona umani) | RED oggi accetta | verificare prima il comportamento attuale — potrebbe essere già parzialmente coperto |
| W7 | infra boot lane: i servizi bootano e rispondono health 200 (config.get/registry risolti) | verde resta | la regressione più pericolosa — il rischio B4 |
| W8 | emailsender.send misto: fire auth-lane da be (system) accettato perché la route dichiara user-perm + sentinel | RED oggi accetta solo via bypass — dopo la rimozione del bypass senza dichiarazione MORIREBBE | prova che il caso misto è cucito correttamente |

Non-vacuity: W1/W5/W6 devono fallire PER LA RAGIONE GIUSTA oggi (accepted/bypass) — la spec cattura il motivo del fallimento nel ledger.


## WP-B — SPEC RED CANONICA catturata (2026-12-18 — scripts/wpb-system-sentinel.test.mjs)

Run: `node --test scripts/wpb-system-sentinel.test.mjs` — 4 pass / 3 fail, forma esattamente quella predetta dal design.

**Red attesi — non-vacuity provata con evidenza viva**:
- W1 RED: system identity ACCEPTED su `crm.emit_fake_event` — la reply mostra l'evento fake customer PUBBLICATO con `emitted_by: "system"` nel mondo reale. Il doppio bypass isSystem (ramo rbac + permissions `*`) è empiricamente innegabile, provato attraverso la mesh sigillata vera (vault-derived keys, non un mock).
- W2 RED: human-senza-permessi ACCEPTED su `config.get` — la reply porta l'intera shared config (redis_url, telemetry, rate limits) a un'identità non privilegiata. serviceLaneVerify vacuo esposto live.
- W9 RED: nessun `_system_process` nel catalogo censimento — herald.send.email dichiara solo il permesso utente.

**Reti di regressione verdi (devono restare verdi durante l'implementazione)**:
- W3 verde: scrittura operatore via entity API governata accettata
- W4 verde: fire reale api.sequence_revive → succeeded (13s — la catena nightly viva)
- W7 verde: system su config.get accettato (la corsia boot — oggi via verify vacua, domani via sentinel)
- W8 verde: fire system su herald.send.email preso in carico (sender_log row, status failed solo per Brevo-offline — irrilevante)

**Lezione harness registrata**: ext-json materializza gli interi come bigint — la serializzazione delle verdict probe richiede replacer bigint-safe; il primo run ha prodotto falsi verdi su W1/W2 (errore stringify mascherato da denial) — violazione di non-vacuity intercettata perché la stessa anomalia rendeva W7 inspiegabilmente rossa. Le anomalie incrociate sui check regression sono il canarino della vacuità delle probe.

**Decisione di scope ledgered**: il vincolo creatore-trigger (creator system → run_as solo system) NON sta nella spec end-user — il caller di materialize deriva da attestation transport-level che la probe non può e non deve falsificare; coperto da integration test chancellor in fase di implementazione.

**Meccanica probe consolidata** (riusabile dai blocchi futuri): `scripts/wpb-mesh-probe-helper.mjs` — vault reader direct-DAL + MessageKeyProvider + NatsClient + buildNatsAuthHeaders, eseguito nel contesto resolution di be-v3 (copia runtime, cleanup in after). Prova che una probe esterna può viaggiare la mesh sigillata esattamente come un servizio — il che è ESSO STESSO evidenza del threat model: il sigillo prova fleet-membership, non identità legittima.

Prossimo passo: implementazione WP-B per incrementi (B1 sentinel → B2 morte doppio bypass → B3 stampa forwarder → B4 migrazione route service-lane + stampa client infra → B5 vincolo trigger → sweep), con le reti W3/W4/W7/W8 a guardia di ogni incremento.


## WP-B SCOPE RATIFICATO MINIMALE — decisione utente 2026-12-18 ("procedi" dopo analisi threat-model completa)

### Analisi threat-model consegnata in chat e accettata (i fatti che hanno riformulato il blocco)

1. **Mesh identity è auto-dichiarata** — verify-nats.ts:23-37 deserializza header e basta; nats-routes.ts:240-248 nota A7 verbatim: la busta sigillata È la prova di provenienza. RBAC-over-mesh è honor-system tra fleet member per design — nessun cambiamento application-layer può fermare un membro avversario (dichiara qualsiasi header). Il valore di WP-B è riscoperto essere: drift-catcher rumoroso + onestà architetturale + risposta compliance least-privilege. NON confine anti-attaccante.
2. **Nessun utente finale può raggiungere il mesh** — W1/W2 sfruttabili solo da chi possiede già le chiavi vault (chi è dentro il perimetro possiede tutto comunque).
3. **config.get serve configurazione operativa NON segreta per design** (redis_url, telemetry, rate limits — i segreti vivono nel vault) — impatto W2 ≈ zero.
4. **SCOPERTA CHIAVE — chancellor vive già nel mondo post-WP-B**: due-forwarder.ts:19-21 verbatim: "`jobs.due.system.*` republishes without a user context (a permissioned callable will then deny it — that IS the governance)". Il forwarder system-lane NON usa systemAuthUser: ripubblica senza contesto, i job notturni passano perché i target hanno permessi vuoti (vacuous-allow per costruzione, rbac.ts:71). Il bypass serve oggi a UN solo flusso: systemAuthUser → herald.send.email (2 soli use-site: be-v3 email-sender.ts:52, kms-runtime.ts:194).
5. **Censimento blast-radius completo**: grep flotta intera — esattamente 2 siti costruzione isSystem:true (session-context.ts:173, verify-api-key.ts:77), zero costruzioni manuali sparse. DB live: **0 chiavi API totali** — il coupling system-API-key è teorico, niente esiste da rompere.
6. **Design intent originale già schierato**: herald email-send.ts:14-18 commento verbatim "service identity never authorizes a user-context operation" — oggi è una bugia (il bypass la smentisce), dopo il fix diventa vera.
7. **Dettaglio implementativo critico**: isPermissionSentinel (permissions.ts:687-693) è enumerazione esplicita — il nuovo sentinel VA registrato lì o realPerms lo tratta come permesso reale e la route dichiarante nega tutti (design rotto alla nascita).
8. Test rbac.test.ts:71-76 pinna il bypass ("system API key bypasses AUTHENTICATED_ADMIN") — va riscritto: post-fix il god-mode API-key vive nel grant `*` (verify-api-key.ts:75), mai nel flag.

### Le 4 modifiche ratificate (scope esatto — nient'altro)

1. permissions.ts: sentinel `SYSTEM_PROCESS = "_system_process"` + registrazione in isPermissionSentinel
2. rbac.ts: morte del ramo `if (user.isSystem) return allowed` (riga 52); semantica sentinel: passa solo se la route dichiara `_system_process` AND user.isSystem
3. session-context.ts:173: systemAuthUser permissions `*` → set vuoto (il `*` è il secondo bypass, morirebbe invano il primo)
4. herald email-send.ts:45: permissions `[HERALD_SEND_EMAIL]` → `[HERALD_SEND_EMAIL, SYSTEM_PROCESS]` — unica route legittima censita

### Decisioni collaterali ratificate

- **W2/boot-lane**: la corsia boot NON si tocca (identità a boot = overengineering teatrale, instabilità senza beneficio — ratificato). La spec emendata converte W2 in **guardiano della postura accettata**: asserisce che la risposta config.get non contenga chiavi secret-shaped (secret|password|private|credential|token) — l'accettazione della corsia aperta è sicura PERCHÉ il payload è non-segreto; se mai qualcuno aggiunge materiale segreto alla shared config, la spec diventa rossa. Non è indebolimento: è codifica della postura di sicurezza ratificata.
- **Chiavi API sistema**: zero esistenti in dev — non si tocca nulla. Semantica registrata: il loro god-mode vive nel grant `*` di verify-api-key.ts:75 (sopravvive alla morte del bypass per costruzione). Quando nasceranno, erediteranno il perimetro sentinel sul mesh come tutto il resto — decisione registrata, implementazione futura.
- **NON si fa** (overengineering scartato con evidenza): sweep 180 route, plumbing identità boot-lane, inversione lane-coherence, vincolo trigger (coperto da guardie write-time esistenti), attestation transport-level.

### DOC RECEIPTS (doc:line verificati in sessione)
| doc:line | what it says | how it applies |
|---|---|---|
| sdk/src/auth/rbac.ts:52 | `if (user.isSystem) return {allowed:true}` — il bypass | modifica 2 |
| sdk/src/auth/session-context.ts:164-175 | systemAuthUser con permissions `*` | modifica 3 |
| sdk/src/auth/permissions.ts:687-693 | isPermissionSentinel enumerazione esplicita | modifica 1 critica |
| sdk/src/auth/rbac.ts:65-74 | vacuous-allow per liste vuote; sentinel-only list deny | semantica preservation |
| us-v3/herald/src/controllers/nats-sub/email-send.ts:45 | `permissions: [Permission.HERALD_SEND_EMAIL]` | modifica 4 sito |
| us-v3/chancellor/src/services/due-forwarder.ts:19-21,253-262 | system lane ripubblica senza contesto; user lane risolve via auth.ctl.resolve_user | prova blast-radius zero sul mondo trigger |
| sdk/src/auth/verify-api-key.ts:75-77 | API key: permissions `*` + isSystem | god-mode sopravvive via `*` — decisione registrata |
| sdk/src/nats/nats-routes.ts:240-256 | verify lane short-circuits PRIMA di RBAC; A7 provenance note | config.get mai toccato dal fix |
| sdk/src/auth/__tests__/rbac.test.ts:71-76 | test che pinna il bypass | da riscrivere nella modifica 2 |

---

## WP-B EXECUTION LEDGER — 2026-12-19 (implementazione completa, spec 6/7 con outage piattaforma esterno)

### Implementazione — le 4 modifiche, tutte eseguite e committate

| # | file | stato | commit |
|---|---|---|---|
| M1 | sdk permissions.ts — sentinel SYSTEM_PROCESS + isPermissionSentinel | ✅ | carriato dalla corsia galahad in 762b70b (protocollo multi-lane ratificato, transparency note nel loro commit) |
| M2 | sdk rbac.ts — bypass isSystem morto, semantica sentinel | ✅ | d63e049 su feature/export-tz-determinism (branch seduto, cumulative-push rule) |
| M3 | sdk session-context.ts + verify-api-key.ts — grant vuoti | ✅ | d63e049 |
| M4 | us-v3 herald email-send.ts — dichiara il sentinel | ✅ | 0718424 su feature/nav-virtual-groups-red-specs |
| — | sdk rbac.test.ts — test riscritto sulla nuova semantica (18/18 verdi) | ✅ | d63e049 |

### Esiti spec empirici (wpb-system-sentinel.test.mjs, run 10:29 UTC in mondo sano)

- ✅ W1 sistema su crm.emit_fake_event → **DENIED: missing customer.create.single** — la prova cuore
- ✅ W2 payload config.get zero chiavi secret-shaped (postura corsia aperta verificata sicura)
- ✅ W3 scrittura operatore su callable microservizio → accettata (727ms)
- ✅ W7 sistema su config.get accettato (corsia boot vive, postura ratificata)
- ✅ W8 fire system-stamped su herald.send.email preso in carico (nota onesta: sender_log status `failed` — la presa in carico mesh è verde, la consegna SMTP in dev fallisce per motivi mailbox, fuori scope WP-B)
- ✅ W9 catalogo dichiara il sentinel esattamente dove legittimo
- ❌ W4 TIMEOUT — **outage piattaforma estraneo alla lane** (vedi sotto)

### OUTAGE PIATTAFORMA SCOPERTO — JetStream message scheduling muto (CRITICO, non-WP-B)

Evidenze raccolte 2026-12-19 mattina:
1. **Zero job_runs dalle 2026-12-18 20:13 UTC** — nemmeno i job notturni delle 03:00/04:15 del 19 dicembre sono mai partiti. La catena fire è morta ≥14 ore fa.
2. **Prova temporale di non-implicazione WP-B**: l'implementazione è delle ~09:59 UTC del 19 (mtime file) — la morte la precede di ore. Inoltre la catena fire non attraversa NESSUNO dei 4 file modificati: sequence_revive monta `verify: serviceLaneVerify` (vacuo), il forwarder sistema ripubblica senza contesto utente, nessun systemAuthUser nel percorso.
3. **Probe puro server (zero codice applicativo)**: pubblicata schedule declaration `@at` su subject catturato dallo stream JOBS (allow_msg_schedules: true verificato, nats-server 2.14.3 — la versione documentata) — **il fire non arriva in nessun formato** (con/senza millisecondi). Lo scheduler server-side è muto, punto.
4. Control plane sano: rearm cascade funziona (disarm/arm loggati a ogni edit), la declaration si immagazzina correttamente (read-back verificato), consumer forwarder esistente e in pull attivo (waiting=1, delivered=67 storici).
5. Correlazione temporale: la morte coincide con la finestra del churn di containerizzazione chancellor della corsia docker-dev (container scomparso/ricreato più volte la sera del 18).

Impatto piattaforma se non risolto: NESSUN job schedulato può partire — manutenzione notturna partizioni, sequence revive, trigger utente. Stasera alle 03:00 fallirebbe tutto di nuovo in silenzio.
Ipotesi riparazione non testata: restart del container primebrick-nats (scheduler state wedge?) — operazione su infra condivisa, richiede approvazione utente perché la corsia docker-dev è attiva sullo stesso stack.

### Note di sessione residue

- Il processo chancellor HOST avviato in sessione è morto per SIGTERM — il mondo vuole chancellor in container (user directive 2026-12-18: "the container is the ONLY way of working", dev-stack.mjs:66-68). Nessuna azione: il container ora vive e registra correttamente.
- Trigger api.sequence_revive riparato via entity API governata: schedule_spec era corrotto in `@at` passato da un primo run spec fallito — ripristinato `15 4 * * *` (version 23→25, write path 200).
- Il test brick-citizenship/D11 della corsia docker-dev impone il rifiuto del dev host-direct: coerente, nessun conflitto con WP-B.

---

## WP-B CHIUSO — 2026-12-21 (spec 7/7 GREEN + prova del 9 + docs sync)

### Chiusura nel mondo nuovo (post-rename arturiano, full-docker)

Outage JetStream risolto nel weekend da intervento infrastrutturale esterno alla lane
(restart nats venerdì sera — 20 fire sabato, 24 domenica, job notturni 03:00 regolari).
La spec è stata adattata al mondo rinominato con UNA riga (harness, mai produzione):
W4 target `api.sequence_revive` → `chancellor.sequence_revive` — il brick api è
diventato lancelot nel rename, il vecchio subject è orfano senza consumer. Prova
non-vacua raccolta durante la diagnosi: il fire della spec veniva dispatched
puntuale al secondo e poi marcato `lost` — la catena era viva, il callable morto.

### Esiti finali in sessione (run ~18:55 UTC, exit=0)

- ✅ 7/7 GREEN — W1 denial sistema su route utenti, W2 postura boot-lane, W3 scrittura
  operatore, W4 fire system-job completa succeeded in 11.4s, W7 boot lane viva,
  W8 herald.send.email preso in carico, W9 catalogo sentinel corretto
- ✅ PROVA DEL 9 end-user: creazione utente REALE via `POST /api/v1/auth/users`
  con `send_invitation: true` (il percorso esatto del browser operatore) → riga
  `herald.sender_log` con `status=sent` dopo **626ms** — la mail di benvenuto
  parte davvero nel mondo post-sentinel, attraverso il percorso reale
  `systemAuthUser → mesh → herald (sentinel) → spedizione`. Evidenza DB:
  `tests+wpb-prova9-*@primebrick.dev`, sent_at 2026-12-21 18:58:08.626 UTC.
  Utente di prova eliminato via DELETE governato (cleanup verificato)
- ✅ docs sync: sdk `docs/dev-guide/authentication.mdx` — 3 edit (tabella isSystem,
  quattro sentinelle documentate, morte della frase "system bypasses all")
- ✅ trigger orfano api.sequence_revive riparato al cron originale (restore spec
  fallito durante restart lancelot — riparato via entity API, 200)

### Osservazioni fuori scope registrate (mai fissate — lane altrui)

1. **Trigger orfani pre-rename ancora armati**: `api.sequence_revive`,
   `storage.sequence_revive`, `kms.sequence_revive` (brick ora lancelot/avalon/galahad)
   — cron notturno attivo, fire nel vuoto, righe `lost` eterne nella contabilità job.
   La lane rename dovrebbe ritirarli (soft-delete). Segnalato in chat 2026-12-21.
2. **Fragilità latente harness**: la sonda mesh copia il helper in `primebrick-be-v3`
   per la risoluzione moduli — se il repo be-v3 legacy viene ritirato (il brick vivo
   è `us-v3/lancelot`), la harness va ripuntata. Non urgente.
3. sender_log dev: indirizzi `@primebrick.dev` raggiungono `sent` (relay dev funzionante),
   TLD `.invalid` vengono `blocked` per policy herald — la W8 osserva taken-in-charge
   per costruzione, la prova del 9 dimostra la spedizione vera.

### WP-B — stato finale: CHIUSO

| controllo end-user | esito |
|---|---|
| sistema negato dove non dichiarato (W1) | 🟢 drift rumoroso attivo — la promessa del blocco |
| flussi legittimi intatti (W3/W4/W7/W8) | 🟢 job notturni, operatore, boot, email auth |
| postura boot-lane guardata (W2) | 🟢 cane da guardia permanente sulla config non-segreta |
| catalogo dice la verità (W9) | 🟢 sentinel dichiarato solo dove legittimo |
| prova del 9 end-user | 🟢 mail di benvenuto reale spedita in 626ms |
| docs-as-contract | 🟢 authentication.mdx riscrive la verità nuova |

Prossimo passo campagna (ratificato nell'ordine): **WP-C — retention bounds + vincolo trigger**.

## WP-C — TIC COMPLETO (2026-12-22) — retention bounds + vincolo trigger

### Doc receipts (doc:line — la lettera ratificata che governa il blocco)

- `ai-plans/arch-nats-durability-campaign.md:390` — ordine ratificato: WP-C = retention bounds + vincolo trigger
- `ai-plans/arch-nats-durability-campaign.md:586-590` — DECISIONE RATIFICATA 1: default 72h work stream, override dichiarato per-stream nel factory UNA volta, floor 1h cap 7gg enforced by construction, key-history autowired al cap, Nats-TTL = strumento di eccezione
- `ai-plans/arch-nats-durability-campaign.md:366` — pilastro 3: retention bound ESPLICITO per stream; durable = contingenza entro il bound, NON eternità
- `ai-plans/arch-nats-durability-campaign.md:359-360` — pilastro 2: vincolo costruttivo trigger (system creator → solo run_as system; author/originator → creatore umano risolvibile)
- `ai-plans/arch-nats-durability-campaign.md:1036-1044` — B5 RAFFINATO: creator umano → qualunque lane ammessa (run_as system manuale legittimo); enforcement nel write path CRUD; lane-coherence gate resta e si rafforza col sentinel
- `ai-plans/arch-nats-durability-campaign.md:349-351` — KEY RETENTION = MESSAGE RETENTION + margine rotation (containment bidirezionale — la ragione di sicurezza del blocco)

### Censimento empirico TIC (tutto misurato sullo stack vivo, mai a memoria)

1. **Stream census live** (jetstream manager, 2026-12-22): 12 stream di lavoro servizi (API, APP, AVALON, AVSCAN, CHANCELLOR, CRM, GALAHAD, HERALD, KAY, LANCELOT, NIMUE) workqueue con `max_age = ∞`; JOBS limits `∞` con 5247 messaggi accumulati (rate ~2600/giorno in dev — lane cancel/due/result); ENTITY_EVENTS limits 72h (`ENTITY_EVENTS_MAX_AGE_SECS = 72*3600` costante dichiarata sdk entity-events.ts:251 — NON drift, decisione evoluta post-D4); VAULT limits 1h; WEBHOOK limits ∞ (fossile pre-rename).
2. **CORREZIONE ONESTA al report chat del mattino**: il trimming chiavi ESISTE GIÀ — secret-vault.ts lancelot:14 "rotation hourly, key window physically trimmed to 7 days"; verificato in PG: 97 generazioni, span esatto 6d 23h. La contraddizione è quindi VIVA OGGI: chiavi distrutte a 7gg, messaggi eterni → tutto ciò che supera 7 giorni è spazzatura indecifrabile permanente.
3. **La macchina di assorbimento esiste già completa** (chancellor): reconcile periodico `reconcile_interval_ms` default 300s in index.ts:196-204 (boot+steady stessa code-path); rescue armed-missing via refreshTrigger re-derivazione (schedule-service.ts:595-603); `fired`/`expired` stati terminali first-class con `expectedDeclarationGone` (schedule-drift.ts) — one-shot già sparati NON vengono ri-armati per costruzione; reseal payload sources 12h periodico (index.ts:209-224, esplicitamente motivato dalla key-window di 7gg).
4. **Punto unico di costruzione stream servizi**: nats-routes.ts:289 — `ensureStream(streamName, subjects, { retention: "workqueue", syncSubjects: true })` SENZA max_age. Il tubo `maxAgeSecs` esiste già in ensureStream (nats-client.ts:426) — manca solo il contratto enforced.
5. **Vincolo creatore oggi**: materialize lane accetta tutti e tre i run_as (system-trigger-request.ts validateMaterialize — RUN_AS set completo, nessun vincolo creatore); entità job_trigger: nessuna colonna creator esplicita (l'attore vive nel contesto di scrittura). Nessun enforcement esistente in nessuna delle due direzioni — verificato per grep esplicito.
6. **Risoluzione nodo JOBS presentata e ratificata dall'utente** ("procedi" 2026-12-22): stream unico, bound applicato, reconcile esistente assorbe il ciclo scadenza→riarmo. NO split stream (complessità senza beneficio — la re-cifratura al riarmo è igiene voluta).

### Spec design — scripts/wpc-retention-trigger.test.mjs

Split ratificato (da chiusura WP-B): la verifica del rifiuto creatore-machine vive negli integration test chancellor; la spec end-user censisce l'invariante sul mondo vivo (stesso pattern di W9-WP-B: la spec è il cane da guardia, gli integration test la prova del gate).

| check | verità end-user codificata | atteso oggi |
|---|---|---|
| W1 | OGNI stream della mesh dichiara un orizzonte di vita bounded dentro la busta ratificata (floor 1h, cap 7gg) — zero stream infiniti | RED — tutti ∞ |
| W2 | invariante vivo: nessuno stream trattiene messaggi più vecchi del min(bound dichiarato, cap 7gg) — il garbage non accumula mai | verde oggi per giovinezza accidentale (JOBS ricreato nel churn — più vecchio 19/12) — rete permanente |
| W3 | continuità job ricorrente: cancellazione out-of-band della dichiarazione viva → entro un ciclo reconcile il job è di nuovo armato E spara a successo — "i job notturni continuano a partire anche quando il mondo si rompe" | verde (macchina esiste) — rete regressione |
| W4 | one-shot exactly-once: @at spara una volta sola, mai ri-armato, nessun duplicato anche con reconcile che passa | verde — rete regressione |
| W5 | nascita bounded per costruzione: un servizio che registra una durable route nuova nasce con lo stream già dentro la busta | RED — nasce ∞ |
| W6 | invariante creatore: censimento live — OGNI trigger machine-materialized (system_key) è run_as system; nessun machine-job impersona lane umane | da misurare al RED — guard-dog permanente |
| W7 | regression human path: operatore crea trigger author-lane via entity API governata → accettato, immutato | verde — rete regressione |

Attesa RED canonica: W1/W5 red certi; W6 da misurare; W2/W3/W4/W7 verdi come reti. Non-vacuity: W1 deve fallire elencando gli stream infiniti per nome.

### Decisioni micro registrate in TIC (da ratificare col primo PROCEED implementativo)

- enforcement out-of-envelope: REJECT rumoroso al boot del servizio (dottrina enforcement-over-verification — il dev dichiara fuori busta = errore di contratto, non clamp silenzioso)
- finestra disarm scadenza→rescue (≤5min ogni 72h per trigger): candidata cura = refresh proattivo in reconcile (ri-pubblica le dichiarazioni armate più vecchie di metà bound) — valutare in implementazione se va nella stessa slice

## WP-C — SPEC RED CANONICA catturata (2026-12-22 — scripts/wpc-retention-trigger.test.mjs)

Run: `node --test scripts/wpc-retention-trigger.test.mjs` — 5 pass / 2 fail, forma esattamente quella predetta dal design (exit=1).

**Red attesi — non-vacuity provata con evidenza viva**:
- W1 RED: 13 stream su 15 fuori busta (max_age infinito) — solo ENTITY_EVENTS (72h) e VAULT (1h) bounded; offender enumerati per nome nel verdict. L'eternità dei messaggi è la normalità misurata, non l'eccezione.
- W5 RED: la sonda ha registrato una durable route come servizio `wpcprobe` attraverso la mesh sigillata vera — lo stream WPCPROBE nasce con `max_age` infinito. La prova che retention oggi non è costruzione: qualsiasi servizio nuovo nasce con code eterne.

**Reti di regressione verdi (devono restare verdi durante l'implementazione)**:
- W2 verde: invariante messaggi — nessun messaggio più vecchio della busta (per giovinezza accidentale del mondo: JOBS ricreato nel churn del 19/12)
- W3 verde (**la prova madre del blocco, 479 secondi**): dichiarazione della vittima distrutta out-of-band via purge diretto → il reconcile l'ha ri-armata entro il suo ciclo ("declaration resurrected") → il job ha sparato e completato `succeeded`. La macchina di assorbimento esiste e funziona end-to-end — il bound su JOBS è sicuro PER COSTRUZIONE DIMOSTRATA, non per argomento.
- W4 verde: one-shot exactly-once — un solo run, nessun duplicato attraverso i cicli reconcile
- W6 verde: censimento live — zero trigger machine-materialized con run_as umano (nessun drift esistente; il vincolo è puramente preventivo)
- W7 verde: creazione operatore author-lane accettata

**Nota harness**: i controlli lenti (W3) costano ~8 minuti di wall-time per i cicli reconcile reali (300s dev) — le verifiche veloci corrono mentre il mondo cuoce. Timeline interamente occupata, nessuna attesa morta.

Prossimo passo: presentazione spec all'utente → implementazione per incrementi (E1 enforcement factory sdk → E2 migration stream esistenti + JOBS → E3 vincolo creatore write path chancellor + integration test → sweep verde).

## WP-C CHIUSO — 2026-12-21 (spec 7/7 GREEN canonico + prova del 9 + docs sync)

### Implementazione per incrementi — cosa è stato costruito

**E1 — enforcement factory sdk** (`primebrick-v3-sdk`):
- `src/nats/nats-client.ts`: costanti busta esportate (`MESH_RETENTION_FLOOR_SECS`=1h,
  `MESH_RETENTION_CAP_SECS`=7d, `WORK_STREAM_DEFAULT_MAX_AGE_SECS`=72h) +
  `assertWithinMeshRetentionEnvelope` (throw boot-time, mai clamp silenzioso) +
  `ensureStream` esteso: reconcilia `maxAgeSecs` su stream esistenti esattamente
  come i subjects — il boot del proprietario converge la config viva; chi non
  dichiara non ha opinione e non tocca nulla.
- `src/nats/nats-routes.ts`: campo `durable` esteso a forma oggetto
  `{ max_age_secs }` — override dichiarato UNA volta per stream; override
  conflittuali su route che condividono uno stream = violazione di contratto
  al boot. Default 72h per costruzione su ogni work stream di servizio.
- test unitari `src/nats/__tests__/retention-envelope.test.ts` 5/5 verdi;
  regressione nats-routes 14/14 verdi (failure file bun-only preesistenti estranei).

**E2 — migrazione mondo vivo**: hot-reload cascade post rebuild dist sdk → tutti
i servizi convergono da soli (ensuresStream al boot). JOBS portato al cap 168h
in chancellor (`MESH_RETENTION_CAP_SECS`). Fossili orfani API/APP/AVSCAN/WEBHOOK
(servizi morti o mai bootati) bounded manualmente al cap 7d — la scelta meno
distruttiva dentro la busta. Censimento finale: **15/15 stream bounded, zero offender**.

**E3 — vincolo creatore** (`us-v3/chancellor`): guard nel write-path system-actor
di `job_triggers` — creatore sistema può solo `run_as: system`; creatore umano
può qualsiasi lane (B5 ratificato). Verifica preliminare sul codice vivo: nessuna
scrittura system legittima dichiara lane umane — enforcement sicuro per costruzione.
Integration test `creator-lane-constraint.test.ts` 5/5 verdi; regressione jobs 41/41.

### Decisioni di design ledgered (non rinegoziabili senza l'utente)

1. **JOBS al cap 7d** (non 72h): le schedule-declaration sono stato; la finestra
   di disarmo tra scadenza e riarmo reconcile è minimizzata al massimo bound
   disponibile. Il garbage transiente extra è irrisorio (~2600 msg/giorno).
2. **Refresh proattivo resta candidato ledgered, non implementato**: il riarmo
   reattivo è dimostrato sicuro da W3; il refresh proattivo (ri-pubblicare prima
   della scadenza) eliminerebbe la micro-finestra ma è churn aggiuntivo — se un
   fire cade nella finestra reconcile il danno è un ritardo di minuti su job
   notturni, classe di rischio accettata. NON scope silent: se si vuole, decide l'utente.
3. Edge equality JOBS: messaggio a 7d esatti vs chiave distrutta a 7d esatti —
   il caso è identico alla distruzione out-of-band provata da W3: il mondo guarisce.

### Esiti finali in sessione (run GREEN canonico ~20:20 UTC, exit=0)

- ✅ 7/7 GREEN — W1 censimento zero offender su 15 stream, W2 nessun messaggio
  oltre busta, W3 **482 secondi**: distruzione → riarmo reconcile → fire →
  succeeded (la prova madre, ora nel mondo bounded), W4 exactly-once, W5 nascita
  bounded per costruzione (sonda servizio reale), W6 zero machine-impersonation
  nel censimento, W7 regressione operatore author-lane accettata
- ✅ PROVA DEL 9 end-user: operatore reale crea job usa-e-getta via
  `POST /svc/chancellor/api/v1/entities/job_trigger` (percorso esatto browser)
  → fire a **1 secondo** dalla schedule (20:42:23 su 20:42:22 previsto) →
  `succeeded`. Censimento post-bounds: 15/15 bounded. Chiavi: 97 generazioni,
  finestra esatta 6gg 23h — il cerchio è chiuso: nessun ciphertext può più
  sopravvivere alla chiave che lo decifra. Cleanup verificato zero residui.
- ✅ docs sync: sdk `docs/dev-guide/nats-client.mdx` — nuova sezione
  "Stream retention — durability is bounded, never eternal" (busta ratificata,
  enforcement per costruzione, convergenza ensureStream, JOBS+reconcile,
  Nats-TTL come strumento di eccezione). Verificati accurati senza edit:
  client-shield-and-secrets.mdx (rotation continuity già vera),
  vault-secrets.mdx (revisioni vault, tema ortogonale).

### Osservazioni fuori scope registrate (mai fissate — lane altrui o debito minore)

1. Trigger orfani pre-rename ancora armati (già segnalati in WP-B, ancora vivi).
2. Harness fragility nota: il cleanup della spec (after()) dipende dal read-back
   version — due residui wpc-* trovati post-run e ritirati manualmente via
   governed DELETE (200 con `?version=` corretto). Miglioria harness, non piattaforma.
3. Build pipeline sdk: `pnpm build` completo bloccato da violazioni check-standards
   in file UNTRACKED di corsia straniera (docs-pack/pack-hash.ts,
   service-registrar-docs-hash.test.ts) — dist prodotto via tsc diretto.
   La corsia straniera dovrebbe completare o ritirare quei file.

### WP-C — stato finale: CHIUSO

| controllo end-user | esito |
|---|---|
| zero stream infiniti nella mesh (W1) | 🟢 15/15 bounded — l'eternità è morta |
| nessun messaggio oltre la busta (W2) | 🟢 invariante verificato live |
| job notturni sopravvivono al bound (W3) | 🟢 distruzione→riarmo→fire 482s, nel mondo bounded |
| one-shot exactly-once (W4) | 🟢 zero duplicati attraverso i reconcile |
| nascita bounded per costruzione (W5) | 🟢 retention non è più opt-in |
| zero machine-impersonation (W6) | 🟢 vincolo preventivo in enforcement |
| percorso umano intatto (W7) | 🟢 operatore author-lane accettato |
| prova del 9 end-user | 🟢 job operatore fire +1s dalla schedule, cerchio chiavi chiuso |
| docs-as-contract | 🟢 nats-client.mdx dice la verità nuova |

Prossimo passo campagna (ratificato nell'ordine): **WP-D — forwarder migration**.

## WP-D — TIC COMPLETO (2026-12-22) — forwarder migration sopra le fondamenta corrette

### Doc receipts (letti in questa sessione, verbatim)

- `primebrick-us-v3/chancellor/src/services/due-forwarder.ts:310` — il buco verbatim: `await NatsClient.publishEphemeralLossy(finalTarget, payload, outHeaders)` — la consegna al callable è ancora core F&F.
- `primebrick-us-v3/chancellor/src/services/due-forwarder.ts:338-371` — i consumer lane user/system durable su `jobs.due.*.chancellor.forward.>` esistono già (maxDeliver 5, verify per lane).
- `primebrick-us-v3/chancellor/src/services/triggers-engine.ts:~195` — laneAuth: `case "system": return { lane: "system" }` — nessun header utente sul fire system-lane (la dottrina "mai il vuoto" è coperta dalla provenance sealed di trasporto WP-A; la questione systemAuthUser verso callable user-gated resta una domanda di design).
- `primebrick-us-v3/chancellor/src/services/callable-catalog.ts:1-40` — il catalogo callable è in-memory da registration payload (subject + payload_schema + permissions per servizio) — sa QUALI subject sono callable, non come sono consumati.
- piano linee 42/58/133/153/181/197-198/233 — il design WP2 originario (buco ultimo miglio, ACK=preso-in-carico, dedupe domain-native vs systemic, capture-per-subject D2.1).

### Censimento live (2026-12-22, empirico — mai a memoria)

**Target nei trigger vivi** (20 trigger): famiglia chiusa — `*.sequence_revive` ×9, `*.partition_maintenance` ×9, `herald.notify` ×3, `avalon.jobs.retention_sweep` ×4. Nessun trigger armato su `emailsender.send`/`herald.send.email` oggi.

**Cattura stream LIVE — scoperta madre**: ogni target del censimento è GIÀ catturato da uno stream workqueue per-servizio con consumer durable attivo (verificato via jetstreamManager: CHANCELLOR/AVALON/HERALD/LANCELOT/CRM stream subjects + consumers enumerati). La factory dell'era WP-B/WP-C ha converguto il mondo: la cattura-per-subject (D2.1) significa che anche il publish core del forwarder FINISCE nello stream — il buco "target down = fire perso" è già chiuso per questi subject come effetto collaterale della convergenza factory. Da provare empiricamente in spec RED (mai per ragionamento).

**Callable dichiarati vs cattura**: `crm.emit_fake_event` è l'unico callable dichiarato NON catturato dallo stream del suo servizio (CRM stream copre solo partition_maintenance+sequence_revive) — il caso vivo della classe "target non durable".

**Residui aperti**:
1. publish F&F senza ack — il forwarder non sa se la consegna è atterrata (socket-level); run semantics `dispatched→lost` pre-data la cattura.
2. pin-subject `pin.<pin>.<target>` NON catturato da nessuno stream — ma lossy-onestà è il design S2 dei test (da ratificare se resta escluso).
3. enforcement write-time: trigger verso callable non-durable oggi accettati senza segnale (crm.emit_fake_event è il caso vivo).
4. orphan pre-rename (`kms.*`, `job.*`) — senza consumer per definizione, follow-up già registrato, non WP-D.

## WP-D — RETTIFICA TIC + DESIGN RATIFICATO IN FORMA FINALE (2026-12-22, post-correzione utente)

**Correzione utente (verbatim, dottrina)**: non esistono code diverse da JetStream; nessun pub/sub puro creabile fuori dai meccanismi interni; ogni listener passa da sdk ed è sempre durable. La proposta iniziale di enforcement write-time (guardia catalogo/flag durabilità) era **debito tecnico inventato sopra un problema che il trasporto già risolve** — ritirata.

**Verifica empirica della sonda (live, 2026-12-22)**:
- `js.publish` su subject CATTURATO → ack seq normale
- `js.publish` su subject NON CATTURATO → **THROW immediato** (JetStreamNotEnabled — nome brutto ma rumoroso)
- conseguenza: con la primitiva durable la perdita silenziosa è impossibile per costruzione — il trasporto stesso è l'enforcement, nessuna macchina di governance serve

**Censimento subscribe core residui**: solo lifecycle broadcast (register/heartbeat/stale) e invalidation hints — classi lossy-legit di dottrina, corrette. `crm.emit_fake_event` è reqrep (makeNatsRequestRoute) — la sua non-cattura è corretta per design (i reqrep non si catturano MAI), non un difetto.

**Perimetro WP-D in forma finale** (piccolo, dentro l'architettura):
1. `due-forwarder.ts:310` — migrazione publish consegna: `publishEphemeralLossy` → `NatsClient.publish` (durable con ack). Throw su uncaptured → failRun immediato con causa vera (mai più `lost` muto ore dopo). Eccezione documentata: dispatch pinned di test restano lossy (perdita onesta è la semantica S2 voluta).
2. Spec end-user con due prove madri: (a) archetipo kill-target→fire→restart→consegna; (b) negativo — fire verso subject catalog-known-ma-non-catturato → run VISIBILMENTE failed in fretta, mai silenzio.
3. Nessuna guardia write-time, nessuna estensione catalogo — il trasporto è l'enforcement.

**Design spec (scripts/wpd-forwarder-durability.test.mjs)**:
- vittima: crm (brick PoC sacrificabile, zero dipendenze critiche) — docker stop/start nel run
- D1: crm down → one-shot su `crm.sequence_revive` (captured) spara → restart crm → esecuzione succeeded, exactly-one run — regression net (già verde oggi: la cattura esiste — valida la harness)
- D2: one-shot su `crm.emit_fake_event` (catalog-known reqrep, mai catturato) spara mentre crm è down (zero side-effect in RED) → il run deve diventare `failed` con causa entro 90s — RED oggi: publish lossy evapora, run appeso dispatched
- D3: regression — one-shot su `chancellor.sequence_revive` completa normale durante il ballo della vittima
- D4: regression — creazione trigger verso subject mai dichiarato resta rifiutata (catalogo invariato)
- payload_map forma: `{field: {kind:"const", value:...}}` (verificata da trigger reali)

## WP-D — SPEC RED CANONICA catturata (2026-12-22 — scripts/wpd-forwarder-durability.test.mjs)

Run: `node --test scripts/wpd-forwarder-durability.test.mjs` — 3 pass / 1 fail, exit=1, forma esattamente quella progettata.

**Red atteso — non-vacuity provata con evidenza viva**:
- D2 RED (278 secondi di finestra osservata): il fire verso `crm.emit_fake_event` (catalog-known, reqrep, mai catturabile per design) resta `dispatched` per sempre — mai `failed`. La perdita silenziosa è la verità misurata del mondo pre-fix: l'operatore vede un job che non ha né successo né fallimento. (Nel run rotto precedente la stessa riga è invecchiata a `lost (DISPATCH_TIMEOUT)` — la conferma indiretta: il massimo che il mondo attuale sa dire è "passato troppo tempo", mai la causa.)

**Reti di regressione verdi (devono restare verdi durante l'implementazione)**:
- D1 verde (**38 secondi dopo il restart**): crm ucciso (container distruito — crash onesto) → il fire one-shot spara a vittima morta → dev-stack ricrea il servizio → il consumatore durable riprende → `crm.sequence_revive` eseguito `succeeded`, exactly-one run. La consegna che sopravvive al downtime è già vera per cattura — la spec la sigilla come contratto che non deve mai regredire.
- D3 verde: fire normale chancellor.sequence_revive succeeded durante il ballo della vittima.
- D4 verde: creazione trigger verso subject mai dichiarato rifiutata — validazione catalogo intatta.

**Lezioni harness incorporate**:
- i container dev sono AutoRemove — `docker stop` DISTRUGGE (e questo È il crash onesto), la rinascita passa solo da `dev-stack.mjs start` (image/mounts/cmdline li conosce solo il fabric). Mai `docker start` su container dev.
- lane-coherence gate: `crm.emit_fake_event` dichiara permissions → solo run_as author.
- vocabolario eventi fake con prefisso `events.` — payload_map verificato in preflight prima del run lungo.

Prossimo passo: presentazione all'utente → implementazione E1 (forwarder publish migration, singolo punto) → GREEN + prova del 9.

## WP-D — IMPLEMENTAZIONE + anomalia prova del 9 + riparazione (2026-12-22)

### Implementazione (punto singolo, come da perimetro ridotto ratificato)
- `due-forwarder.ts`: il publish di consegna migra a `NatsClient.publish` (durable, ack server-side). Classificazione errori: permanente-uncaptured → fail immediato del run con la causa vera tradotta in linguaggio operatore; transitorio → rethrow → nak/redelivery (duplicati assorbiti dalla dottrina at-least-once + consumatori idempotenti). Eccezione governed: dispatch pinned di test restano lossy per design (pin.* mai catturati, la perdita onesta è la loro semantica) — documentata nel codice.
- Test unitari: 23/23 verdi (4 nuovi casi WP-D: durable-vs-lossy path, uncaptured-fail-fast, transient-rethrow, pin-lossy).

### ANOMALIA MADRE scoperta dalla prova del 9 — e perché esistere non bastava
La prova end-user (fire verso target reqrep con servizio ACCESO) ha rivelato la catena che la spec non copriva (spec: target spento):
1. **La consegna core avviene comunque** — cattura o no, un subscriber core sul subject riceve il messaggio: il lavoro verso reqrep-up ESEGUE. La cattura JetStream non è un gate di consegna, è solo persistenza.
2. **L'ack malformata** — publish durable su subject uncaptured CON interesse core vivo: il server risponde ack senza `seq` (chiavi payload estranee — probabile cross-correlazione reply) invece di throware JetStreamNotEnabled. I due comportamenti divergenti misurati: throw pulito (target down, spec) vs ack-malformata (target up, prova).
3. **Il crash a valle** — `BigInt(ack.seq)` su seq undefined → TypeError dentro sdk publish → classificato transitorio → nak/redelivery → **5 esecuzioni duplicate misurate** (stesso fire_seq 14037, righe a 5s di distanza, tutte succeeded).
Riparazione alla radice nel sdk (`nats-client.ts`): ack senza sequence = mai persistito = `UncapturedSubjectError` (nuovo errore sdk-owned) — stessa classe del throw client, deterministico in ogni stato del mondo. Consumatori mai dipendenti da internals del client.

### Fork semantico ledgered (decisione utente in sospeso — baseline (a) applicata)
Job verso reqrep CON target up: il lavoro esegue incidentalmente MA il run fallisce con "questo target non può portare fuochi schedulati" — verità di contratto. (a) accettare [baseline applicata]; (b) validazione write-time su route-kind dal catalogo [candidato — il fatto nuovo: il trasporto NON può enforcement completo perché la consegna core è inevitabile].

### Interferenza corsia — lezione permanente
La corsia drive-explorer ha stashato via i file non committati per il loro finish (stash "foreign-chancellor-wip-drivex-finish"), poi lo stash è stato DROPpato. Lavoro recuperato byte-per-byte dal commit dangling (git fsck --unreachable) prima del gc. REGOLA: mai lasciare lavoro governed non committato a lungo nell'albero condiviso multi-corsia — il commit plumbing senza checkout (temp-index + commit-tree + push refs) è la tecnica sicura ratificata: zero disturbo tree/index/corsie.

### WP-D — SPEC GREEN canonico 4/4 exit=0 (rerun post-fix) + prova del 9 superata
- Spec: D1/D2/D3/D4 tutti verdi sul mondo con sdk riparato + forwarder ripristinato.
- Prova del 9 (percorso operatore reale): negativo visibilmente FAILED a 3.4s dal fire con causa in linguaggio operatore; positivo succeeded a 3.4s; **esattamente 1 riga run** — la duplicazione da redelivery è morta alla radice.
- Verità finale misurata sul caso incidentale (target up): la riga transita failed (pessimismo del forwarder, secondi) poi la correlazione del risultato la porta a succeeded — perché il lavoro È realmente avvenuto via consegna core. Stato finale coerente: up+eseguito→succeeded (vero), down+perso→failed veloce con causa (vero). Il wrinkle residuo (transiente failed→succeeded visibile per secondi, interazione failure-budget) è ledgered; la risposta definitiva resta la fork utente (b) validazione write-time che renderebbe l'angolo irraggiungibile.
