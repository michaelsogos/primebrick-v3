# Tech-debt register — parent plan for discovered debt

> Living register. Each entry is debt discovered *while doing other work* —
> documented with evidence and a candidate direction, deliberately NOT fixed
> in the session that found it. When an item gets fixed, mark it ✅ and move
> the detail to the implementing plan's task table. When a batch of related
> items is tackled, it graduates to its own plan and links back here.

## Status: 🟠 WIP — Plan date: 2026-11-15

| # | Debt item | Found during | Status |
|---|-----------|--------------|--------|
| 1 | `armed_ref_entity`/`armed_by` dead branches on `job_schedule` | record-sheet collapse fix | ✅ done 2026-11-15 (us `3c4b471`, fe `52fa69c`) |
| 2 | Entity-scoped `version_history.*` seed duplicates (generator convention) | version-history title TIC | ✅ done 2026-11-15 (us `30fcae6`) — all scoped rows dead; no in-repo emitter exists (one-off bootstrap dump) |
| 3 | Pre-existing svelte-check shim errors (alert/loading-bar/password/toggle exports) | system-trigger work | ✅ done 2026-11-15 (fe — variants moved to `.ts`, `password.svelte.ts` → `password-context.svelte.ts`) |
| 4 | Audit: verify every per-instance NATS sub flows through the lifecycle registry | materialize-route flapping debug | ✅ verified clean 2026-12-09 — grep sweep across us-v3 (excl. tests/dist): ZERO raw `nc.subscribe`/`connection.subscribe`/`.rawSubscribe`; the only two `.subscribe(` hits are governed — `NatsClient.subscribe` in ai/docs-pack-subscriber (GATEWAY_ONLINE broadcast, correctly unqueued) and `jetstreamSubscribe` in triggers-engine (durable by design). No stragglers to migrate |
| 5 | `entities.mdx` (dal dev-guide) does not document the `display_field` write contract (nullable-authored lint) — flagged-later stale-doc candidate from the display-field plan | plan archival census 2026-12-21 | ⏳ CONFIRMED open 2026-12-09 — exactly 1 occurrence of `display_field` in entities.mdx (line ~571) and it documents the relation-edge NEGATIVE case (meta carries NO display_field), not the write contract |
| 6 | JH run idempotency — no dedup key on event id: a JetStream redelivery can double-dispatch a trigger (fan-out is per-trigger isolated but not idempotent) | entity-events choreography §6/§7c | ⏳ probably overtaken — VERIFY before closing. 2026-12-09: TOC-6 campaign (bugfix-job-message-key-generation-loop) shipped dedupe lease semantics (DONE markers, TTL, compare-and-delete) in sdk `jetstreamSubscribe`, consumed by job-handler `triggers-engine.ts`/`due-forwarder.ts`/`run-recorder.ts`. Coverage of the trigger fan-out double-dispatch path NOT yet proven either way — needs one dedicated verification turn |
| 7 | `matchFilter` has no `in` op — "delete OR restore" needs two triggers today | entity-events choreography review note | ⏳ CONFIRMED open 2026-12-09 — op enum exactly `[eq,neq,exists,contains,gt,lt]` at `job.meta.ts:46`, engine switch `triggers-engine.ts:96-115` implements exactly those 6, no `in`. Estimate confirmed small (enum + one switch case + editor lint) |
| 8 | Transport/infra subjects ungoverned — decide which deserve schema+envelope governance vs stay raw transport: `emailsender.response.*`, `webhook.*`, `jobs.ctl.*`, `e2e.*`, `config.changed`… | choreography §7 family-C, deferred per user decision | ⏳ PARTIALLY OVERTAKEN — 2026-12-09: the cited example is STALE. `JobResultMessage` (sdk `job-contract.ts:32-77`) is today fully snake_case end-to-end (status/run_id/schedule_subject/trigger_uuid/fire_seq/duration_ms/error_code/fire_attempts) — hardened during the TOC job campaign. Remaining subjects unverified — item re-scoped to them |
| 9 | `api` module has no translations schema — BE-owned pages resolve dict-module `api` → `GET /translations/api/:lang` → 503 `TRANSLATIONS_SCHEMA_MISSING` (console spam). `api` should declare `translations_module: 'system'` in the census (or resolver special-cases it) | i18n config-keys restore investigation | ✅ done (date unknown — fixed silently in another session; verified 2026-12-09: `primebrick-be-v3/src/modules/system/module-discovery.service.ts:326` emits exactly `translations_module: "system"` for code `api`) |
| 10 | i18n citation census blind spots — any future "orphan cleanup" patch must count (a) FE `$t(...)` literals and (b) `\w*_key` fields inside `config_entries.type_config` JSON, not only `label_key`/`description_key` columns | `20261222100000` restore patch | ⏳ not done — guard for next cleanup |

| 11 | galahad wake-chain rotta in due punti: publisher emette ancora token `kms` (pre-rename) e la WAKE_ALLOWLIST del waker non contiene alcuna entry per esso — neppure col nome nuovo | lane arch-dynamic-port-fabric, scan-substrate prime-infra 2026-12-19 | ⏳ not done — lane owner: feature-field-security-fle (loro :213 ledgera l'adozione mai implementata col nome vecchio) |
| 12 | git-guard heredoc-aware calibration: la scansione per-testo dei comandi shell non distingue comandi git reali da citazioni dentro heredoc/test — falsi positivi operativi misurati (due in sessione EH-2). La calibrazione richiede parsing heredoc-aware | from `enforcement-home-migration.md` EH-2 incidenti (2026-12-24) — re-homed in archival census 2026-12-29 | ✅ done 2026-12-29 — tokenizer shell-strutturale in develop (`14b080c`+`52ada14`), spec `devin-workspace/hooks/git-guard.spec.mjs` 19/19 GREEN attraverso la junction live, piano `fix-git-guard-heredoc-calibration.md` |
| 13 | dal-py: 4 test live-db (fle_read/write_path, schema_ddl_dx) senza geometria d'invocazione documentata — rossi per connection-refused in geometria effimera, mai raggiunto codice sotto test | ops-release-py-3.0.2/3.0.3 | ⏳ open — igiene lane: censire la geometria governata (spec-env o skip dichiarato) |
| 14 | KMS scale-to-zero adoption mai implementata — self-shutdown idle in kms/src assente + entry kms nella WAKE_ALLOWLIST del waker mancante + trigger wake su initiate cerimonia | FLE plan residuo 2 (re-homed censimento 2027-01-01) | ⏳ open — il machinery esiste (waker GREEN, warmup mesh provato M9, avscan dimostra il lifecycle): manca solo l'adozione. Stessa famiglia del #11 |
| 15 | blaise scale-to-zero adoption mai implementata — WAKE_ALLOWLIST del waker (`us-v3/waker/src/index.ts:43-49`) contiene SOLO avscan: il criterion 4 del piano compliance (Blaise dorme quando non serve, R.7/R.10 ratificato) non è costruito | compliance plan censimento 2027-01-01 | ⏳ open — la wake latency è misurata (1.2-1.3s, margine 4×): il lavoro è entry waker + self-shutdown idle + wake-on-generation-request nel trigger chain |
| 16 | FLE M9 threshold observation anomaly — mai root-caused, probabilmente artefatto di osservazione (non dimostrato) | FLE plan residuo 3 (re-homed censimento 2027-01-01) | ⏳ open — piccolo |
| 17 | bootKms probe flake latente per consumatori della spec harness | FLE plan residuo 4 (re-homed censimento 2027-01-01) | ⏳ open — harness hygiene |
| 18 | herald config_entries shape divergence — stessa classe del drift KMS riparato; da riscopare con diff fresco, decisione utente | FLE plan residuo 5 (re-homed censimento 2027-01-01) | ⏳ open — piccolo |
| 19 | herald sequence editorial debt: revive_grace → "Activation/Attivazione" semanticamente sbagliato (grace period); revive_every → "Renew/Rinnovo" debole — sede di fix = herald con validazione prodotto | compliance plan P12 wave-3 (re-homed censimento 2027-01-01) | ⏳ open — copy editoriale |
| 20 | lane dev nel round-robin di produzione — istanze lane servono traffico canonico (misurato: bedivere 3 istanze online, solo lane porta fe/dist — 404 per ~2 richieste su 3 pre-M6-cure; il tema topologico resta) | compliance plan P12 wave-3 (re-homed censimento 2027-01-01) | ⏳ open — decisione utente/architetturale: lane-coherence mitiga ma non elimina |
| 21 | surface-2 enforcement + budget numerici — gap strutturale bruteforce-defense (righe 13/17 bruteforce-plan security-lane) | analysis-unieuro Part E (re-homed censimento 2027-01-01) | ⚠️ REFRAMED 2027-01-01 — NON è una decisione utente: l'esecuzione vive nel piano security-lane `arch-security-detection-alerting-breach-response.md` (rate-limit canonico 500/5min già ratificato e misurato task 23/24). La riga resta come traccia del gap, l'owner è la security-lane |
| 22 | detection + breach-notification workflow — senza rilevamento un attacco riuscito resta invisibile | analysis-unieuro Part E (re-homed censimento 2027-01-01) | ⚠️ REFRAMED 2027-01-01 — GIÀ RATIFICATO il 2026-12-23 (DECISIONS: 'breach-response workflow GDPR SÌ — dobbiamo farlo'): esecuzione nel piano security-lane, superficie conformity nel seed arch-conformity-center. Non era una decisione aperta |
| 23 | hardening canale export — alerting sullo stream export | analysis-unieuro Part E (re-homed censimento 2027-01-01) | ⚠️ REFRAMED 2027-01-01 — GIÀ RATIFICATO il 2026-12-23 (DECISIONS: 'export alerting >250 SÌ, tetto righe MAI — la risposta è osservabilità'): esecuzione security-lane (soglia 250 config + MASS_EXPORT taxonomy già nel design ratificato). Non era una decisione aperta |

<!-- Status values: ✅ done · ⏳ not done · ⏳ partial · 🚫 dropped. -->

---

## 1 — `armed_ref_entity`/`armed_by` dead branches (job-handler)

**Evidence.** `primebrick-us-v3/job-handler/src/domain/entities/job_schedule_entity.ts:132-158`:

- `armed_ref_entity` = `CASE WHEN trigger_uuid IS NOT NULL THEN 'job_trigger' ELSE 'service_registry' END` — `trigger_uuid` is `NOT NULL` since the kind-drop, so the CASE is a constant `'job_trigger'`.
- `armed_by` COALESCE falls back to `service_registry` name then `service_code` — only reachable on a dangling `trigger_uuid` (impossible by FK + NOT NULL).
- `armed_ref_key` = `COALESCE(trigger_uuid::text, service_code)` — same dead second arm.
- `service_code` column itself may now be vestigial on `job_schedules` (was the infra ownership anchor) — audit remaining consumers before deciding.

**Why not fixed.** Discovered during the record-sheet collapse fix — out of scope there.

**Direction.** Single-truth consolidation: `armed_ref_entity`/`armed_ref_key` collapse to the trigger uuid (or are removed entirely if the FE only needs `armed_by` label + trigger ref); evaluate dropping the `service_registry` join arm and possibly the `service_code` column. Keep audit-writer `created_by` untouched — different concern.

**Resolution (2026-11-15).** Done as directed: `armed_ref_entity`/`armed_ref_key` deleted; `armed_by` = owning trigger name (no `deleted_at` filter — survives soft-delete like `job_name`), falling back to `trigger_uuid::text`; ref is now static `ref: { entity: "job_trigger", key_field: "trigger_uuid" }`. `service_code` column dropped physically (patch `20261115220000_schedule_service_code_drop` — all 6 live rows held the constant `'job'` parsed from `schedule_subject`, i.e. a denormalized copy). Engine no longer writes it. `job_name`/`armed_by` now converge on orphans — the old "divergent truths" were the dead-fallback artifact. Verified: jh unit 132/132, svelte-check 0, E2E lazy-ref + orphan tests green live.

## 2 — `version_history.actions.*` per-entity seed duplicates

**Evidence.** Closed platform enum `AuditAction` (INSERT/UPDATE/SOFT_DELETE/HARD_DELETE/RESTORE/CLONE) — but translation seeds emit a full `*.entities.<e>.version_history.actions.*` block per entity: crm alone has 784 live rows (16 entities × 49). `system` had the same pattern for `customer` (migrated → soft-deleted rows remain in history).

**Status.** Resolved 2026-11-15. Data: patch `20261115221000_version_history_full_dedup` soft-deleted the remaining 2,322 scoped rows (the dump had copied the *whole* panel vocabulary — `title`/`loading`/`field.*`/etc. — not just `actions.*`); `crm.entities.*.version_history.*` is now 0 live / 3,106 dead. Generator: **no in-repo emitter exists** — the keys came from the one-off `0003_crm_translations.sql` bootstrap dump; job/ai/emailsender dumps never carried them. The convention question therefore collapses: FE reads only `system.entities.version_history.*`, and any future dump that reintroduces scoped copies produces dead rows, not behavior. Guard: if a translation-export tool is ever reintroduced, it must not namespace closed platform vocabularies per entity.

## 3 — Pre-existing svelte-check shim errors

**Evidence.** `pnpm svelte-check` on `primebrick-fe-v3` reports longstanding errors for missing `*.svelte` module shims — `alert`, `loading-bar`, `password`, `toggle` exports. None touch working code; they resurface on every full check and mask real signal.

**Direction.** Add/refresh the `*.svelte` ambient declarations (or fix the upstream exports) so the gate is green and stays meaningful.

**Resolution (2026-11-15).** Root cause was upstream exports, not shims: barrels re-exported named members (`alertVariants`, `LoadingBarSize`, `toggleVariants`, …) through the ambient `*.svelte` wildcard which only declares a default export (TS2614); and `password.svelte.ts` shadowed the `password.svelte` component for `./password.svelte` specifiers under bundler resolution (TS1192). Fix: variants/types moved to per-component `variants.ts`; `password.svelte.ts` → `password-context.svelte.ts` (runes preserved), importers updated. Bare `tsc --noEmit` now fully clean; svelte-check 0/0; E2E panel test green.

## 4 — Audit: all NATS subscriptions through the lifecycle registry

**Evidence.** `bun --hot` reloads stack duplicate handlers when a factory calls `nc.subscribe` directly — root cause of the materialize-route flapping (two subs answering the same queue group, old closure winning). Fixed for `makeNatsRequestRoute` via `dedupedSubscribe` (`sdk/src/nats/nats-routes.ts:43`). `NatsClient.subscribe` itself is registry-owned; `nc.subscribe(inbox, {max:1})` for req/reply is ephemeral by design.

**Direction.** Sweep for raw `nc.subscribe`/connection-level subscribes outside `NatsClient.subscribe`/`dedupedSubscribe` across services (SSE bridge already goes through `nats.subscribe` — verify it's the wrapped client); move per-instance stragglers to the registry path, per the AGENTS.md invariant.

## 11 — galahad wake-chain: token stale `kms` + allowlist senza entry (cross-lane signal)

**Evidence.** 2026-12-19, waker logs during scan-substrate prime-infra work:
`wake requested for unknown token — dropped, token: "kms"` — repeated
2026-12-18 14:36/14:38/16:14/16:16/16:18. Two independent breaks:
(a) something in the platform already publishes `system.wake.kms` — the
PRE-RENAME token (brick is `galahad` since 2026-12-18, rename commit
`f1c1638`); (b) `primebrick-us-v3/waker/src/index.ts` WAKE_ALLOWLIST carries
exactly one entry (`avscan`) — no kms/galahad entry at all, so EVEN a
correctly-named publish would be dropped today. Consequence measured:
galahad container Exited 8h+ with no resurrection path — the scale-to-zero
adoption the FLE lane ledgered as "manca solo l'adozione" (`feature-field-security-fle.md:213`)
is currently impossible end-to-end, and their ledger still cites the OLD
name `kms` for the allowlist entry.

**Why not fixed.** waker allowlist + galahad wake-publish are the FLE lane's
security boundary and service internals — foreign territory. The scan-
substrate work only surfaced the evidence.

**Direction for the owner lane.** Compose the rename into the adoption task:
allowlist entry must be `galahad` (never `kms`); audit WHO publishes
`system.wake.kms` today (evidence says the publish path already exists and
fires the stale token — likely ceremony-initiate or warmup mesh) and rename
the token at the source. Then the ledgered adoption (idle self-shutdown +
wake trigger) closes the chain. Verify end-to-end: galahad exits idle →
wake publish → waker starts it (same prova del 9 shape as avscan,
prime-infra-scan R.22).

## 12 — bun 1.1.0 fleet-wide nei container: TextDecoderStream mancante, LLM SSE streaming rotto in ogni brick containerizzato

**Evidence.** 2026-12-19, ai->nimue rename e2e (arch-dynamic-port-fabric R.24):
ai_chat attraverso il proxy risponde 200 text/event-stream (il wire e'
perfetto) ma lo stream porta solo `event: error — No output generated`.
Log del brick: `AI_APICallError: Failed to process successful response` ←
`ReferenceError: Can't find variable: TextDecoderStream` in
@ai-sdk/provider-utils parseJsonEventStream. Misurato: container
`bun 1.1.0 — TextDecoderStream: undefined`; host `bun 1.4.2 — function`.
TUTTI i Dockerfile dei brick pinnano `oven/bun:1.1.0-alpine` (prod E dev
stage). Attribution check eseguito: zero diff rename-correlato in
orchestrator/llm-provider — il fallimento e' runtime-determined, identico
sotto il nome ai. Conseguenza: ogni superficie LLM-streaming della
piattaforma e' rotta in qualunque brick containerizzato; gli e2e
brain-harness skippano onestamente solo se lo stub non parte — non coprono
il caso stub-presente-ma-runtime-rotto, quindi le spec cerebellum/D3
falliscono bloccando in serial anche i test sani.

**Why not fixed.** Il bump dell'immagine base e' una decisione di piattaforma
fleet-wide (prod shape + dev shape di OGNI brick, blast radius massimo,
serve re-verifica della flotta intera) — mai da infilare in un capitolo
rename. L'utente decide versione e timing.

**Direction for the owner lane.** Bump coordinato oven/bun (host dev gia'
usa 1.4.2 — la parita' dev/container migliora, non peggiora), rebuild di
tutte le immagini dev, fleet spec verde, poi rieseguire
ai-chat-sse-transport e ai-routes-canonization brain-tests come prova.
Nota: verificare anche sharp/transformers (voce #13) nella STESSA passata —
le due ferite condividono la superficie di verifica.

## 13 — native modules cross-platform: node_modules win32 host-installati montati nei container linux

**Evidence.** 2026-12-19, stessa sessione: embedding pipeline di nimue
fallisce in container — `Could not load the "sharp" module using the
linux-x64 runtime`; a cascata transformers.js si inizializza degradata
(`undefined is not an object (evaluating 'env.allowLocalModels = !0')` in
embedding-provider.ts) e ai_docs_search risponde 500 (la rotta esiste — il
fallimento e' dentro l'handler). Meccanismo: il dev-container doctrine
monta il workspace tree via virtiofs — node_modules compresi — ma le
installazioni avvengono sull'host Windows: i binari nativi sono win32,
inutilizzabili nel container linux. I brick senza dipendenze native non se
ne accorgono mai; nimue (sharp via transformers) si'.

**Why not fixed.** La cura e' architetturale — installazione in-container
delle dipendenze native, o filtering dei binding opzionali, o build
multi-stage per le immagini dev — decisione di dev-container doctrine,
non di un rename.

**Direction for the owner lane.** Definire come i brick con native deps
installano in dev-container (candidate: pnpm install in-container al primo
boot con store condiviso, oppure `npm install --include=optional sharp`
come passo del dev-watch quando rileva piattaforma diversa). Verifica:
embedding pipeline + ai_docs_search verdi in container.

## 14 — pnpm-workspace.yaml fossili di rename: entries morte + brick mancanti (playbook gap)

**Evidence.** 2026-12-19: `primebrick-workspace/pnpm-workspace.yaml` lista
`emailsender`/`webhook`/`storage`/`kms` — directory che NON esistono in
us-v3 — e manca kay/avalon/galahad (nimue aggiunta in questa lane, con
lockfile rigenerato). Conseguenza latente: `pnpm install` workspace-wide
salta quei brick e `pnpm deploy` (la strada delle immagini di produzione)
fallirebbe per loro — invisibile in dev perche' i container montano i
node_modules che hanno viaggiato coi rename. Nessuna delle lane rename
precedenti includeva il workspace yaml nel proprio sweep.

**Why not fixed.** Le entries delle altre lane sono territorio dei rispettivi
rename — questa lane ha riparato solo nimue (la propria rottura imminente).

**Direction for the owner lane.** Nel capitolo BE+nomi (prossimo di questa
lane) oppure una micro-lane dedicata: allineare la yaml alla realta' delle
directory (rimuovere emailsender/webhook/storage/kms — valutare webhook:
il router vive in kay ora, la directory standalone e' morta?), aggiungere
kay/avalon/galahad, rigenerare il lockfile, e AGGIORNARE IL PLAYBOOK rename
(feature-field-security-fle T5) con la superficie workspace-yaml+lockfile
cosi' i rename futuri la coprono per costruzione.

## 15 — boot coupling herald<-kay: herald non completa il boot senza lo stream WEBHOOK che solo kay crea

**Evidence.** 2026-12-19: herald offline dalle 19:30 — retry infinito
`JetStream stream "WEBHOOK" not found` (attempt 27+). La catena misurata:
herald consuma `webhook.herald.received` dal stream WEBHOOK aspettando che
esista; il stream viene creato da kay al boot (`[webhook] JetStream stream
WEBHOOK ensured` — kay e' il webhook ingress della piattaforma); kay non
era in esecuzione in dev. Avviato kay, herald si e' registrato 3 secondi
dopo. Conseguenza operativa: in dev herald non boota da solo — l'ordine di
avvio della flotta ha una dipendenza nascosta, e una sessione che avvia
herald senza kay lo trova morto senza errore visibile nella propria lane.

**Why not fixed.** La domanda di design — chi possiede la creazione dello
stream dell'ingresso webhook, e se un consumatore debba attendere o
fallire loud — e' del proprietario dell'architettura webhook (kay + le
lane notification-system), non di una lane rename.

**Direction for the owner lane.** Decidere: (a) il consumatore ensure-il
stream in sola-lettura-shape (attende ma con degraded-boot loud nel
registry), (b) dev-stack dichiara la dipendenza ordinando kay prima di
herald, (c) entrambe. Nel frattempo: chiunque lavori su herald in dev
avvii ANCHE kay.
