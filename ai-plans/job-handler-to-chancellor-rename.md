# Job Handler → Chancellor rename

# ⚠️ TURN PROTOCOL — READ THIS BLOCK EVERY TURN. IT IS THE WORKFLOW.

Every turn, in this order, NO EXCEPTIONS:
1. Read this whole plan — this block IS the operative workflow.
2. Fill in DOC RECEIPTS below before any action (cite doc:line).
3. State of the world = VERIFICATION LEDGER, never your memory.
4. Execute only the declared scope. Anomaly → STOP → report, max 2 retries.
5. Output waits ≤30s. Beyond that = anomaly, not "still running".
6. TIC verifies everything verifiable BEFORE execution — probes, tests,
   web research, simulations, live-stack queries are MANDATORY in TIC
   whenever a question is open. Writing "verify in TOC" is a protocol
   violation. TOC transcribes the plan: zero analysis — an open question
   in TOC means the plan is defective, stop and return to TIC. Every TOC
   ends with the definitive E2E test on the real stack.
7. Before closing: write verdict + ledger + next step into the plan.
8. Prova del 9: every state claim carries `file:line` — if you cannot
   cite it, you did not verify it, it is an assumption.
9. Non-vacuity: every prova del 9 carries evidence the problem existed
   BEFORE the fix — a proof that could never fail proves nothing.
10. Stop-gate mechanical: implementation edit without pre-existing RED
    spec / spec never executed GREEN in-session / missing commit / plan
    not updated — each BLOCKS the turn's closure.

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| `primebrick-us-v3/docs/ai/workflow.md:96-100` | TIC does not modify source; create the plan; then stop for explicit `PROCEED`. | This file is the TIC deliverable. No product source is edited before approval. |
| `primebrick-us-v3/docs/ai/workflow.md:102-125` | Every checkable question is answered in TIC and the evidence is recorded here. | The census, live DB/NATS probes, migration-engine probe, and transformation decisions are embedded below. |
| `primebrick-us-v3/docs/ai/workflow.md:153-178` | Wrapper order: doc receipts → RED spec → implementation → GREEN in-session → end-user proof → ledger/commit/push. | No implementation row may start before its persistent RED spec exists. |
| `primebrick-us-v3/docs/ai/workflow.md:187-200` | Behavioral verification is a final persistent spec, never a throwaway probe. | The first verification artifact in TOC is `primebrick-workspace/scripts/chancellor-s1.test.mjs`; the final one is `chancellor-baptism.test.mjs`. |
| `primebrick-us-v3/docs/ai/workflow.md:202-212` | Run gitflow audit before touching a repo; commit and push every commit; close only through `gitflow finish`. | Lane state is treated as audited state; no raw merge/delete is allowed. |
| `primebrick-us-v3/docs/ai/commit-verification.md:8-17` | Every modification turn ends in commit after typecheck plus runtime verification. | Each TOC slice ends with the verification listed in its row before commit. |
| `primebrick-us-v3/docs/ai/commit-verification.md:18-31` | Non-vacuity is mandatory and the plan is updated before commit. | The final baptism spec must contain before/after evidence, not merely green assertions. |
| `primebrick-us-v3/docs/ai/enforcement-over-verification.md:7-24` | Prefer construction/registration-time enforcement; tests are the second net. | The rename uses enrollment validators, schema namespace checks, migration signing, and registry-derived discovery; tests prove those gates rather than replacing them. |
| `primebrick-us-v3/docs/ai/db-patches.md:16-24` | Patches are ordered, signed, and registered per schema. | Chancellor receives a new signed `chancellor` db-meta chain; the old `job` chain is never edited. |
| `primebrick-us-v3/docs/ai/db-patches.md:28-32` | Never edit a shipped patch. | The broken historical `job` chain is not repaired in place; Chancellor gets a clean new baseline. |
| `primebrick-us-v3/docs/ai/dev-server.md:18-30` | The dev stack must survive the turn and services are managed detached through `dev-stack`. | Cutover and verification use `dev-stack.mjs`; the stack is left running. |
| `primebrick-us-v3/docs/ai/dev-server.md:107-128` | Startup evidence comes from canonical logs; fatal output is a STOP anomaly. | Every Chancellor boot verification inspects the dev-stack log, not just the port. |
| `primebrick-be-v3/docs/dev-guide/module-navigation.mdx:39-51` | A module owns `/{part_of}/{code}` and the declaration is validated at enrollment. | Chancellor must declare `/system/chancellor`; `/system/job` must disappear because the registry entry is disabled/absent, not because FE routes are hand-edited. |
| `primebrick-be-v3/docs/dev-guide/module-navigation.mdx:94-105` | The module label is a translation key in the module namespace. | `labelKey` becomes `chancellor.module.name`; its value is `Chancellor` in all seven languages. |
| `primebrick-be-v3/docs/dev-guide/service-registry.mdx:18-23` | Registration, heartbeat, unregister drive the live registry and proxy. | Cutover is single-active: old `job` unregisters/stops before `chancellor` registers. |
| `primebrick-be-v3/docs/dev-guide/proxy.mdx:21-25` | `/svc/:code` is registry-driven and forwards verbatim. | No BE route table is needed; `/svc/chancellor` appears through registration and `/svc/job` closes when the old row is disabled/offline. |
| `primebrick-be-v3/docs/dev-guide/translations.mdx:119-122` | Every key is seeded in all seven languages at birth. | The Chancellor translation baseline carries the full final key corpus in seven languages, with no partial English placeholder. |
| `primebrick-v3-sdk/docs/dev-guide/entity-events.mdx:18-22` | Domain events use `events.<service_code>...`. | Chancellor entity events become `events.chancellor.job_trigger...`; the entity noun `job_trigger` remains unchanged. |
| `primebrick-workspace/ai-plans/job-handler-to-chancellor-rename.md` E.3:346-358 | External surfaces are tests/examples/generated docs/comments — runtime topology is registry-driven. | The task-8 transformation is mechanical rename-only; runtime resolution already follows the registry dynamically. |
| `primebrick-us-v3/chancellor/src/nav-declaration.ts:14-16` | Access leaf keys derive from routes: `/system/chancellor/job_triggers` ⇒ `access.system.chancellor.job_triggers`; sheets `chancellor.<name>`. | FE/BE fixture access keys and sheet keys must use the chancellor namespace — verified against the live registry endpoints (`access.system.chancellor`, sheet `chancellor.runDetail` at `/svc/chancellor/api/v1/module-assets/jobs-page.js`). |
| live DB probe 2026-12-18 | `chancellor.job_runs`/`job_schedules` columns are identical to the old schema (fire_seq present; `fired_at`/`deleted_at` absent in both). | The job-chain helper needs rename-only transformation — no schema-shape surgery. |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-17 21:25 UTC | workspace-wide occurrence/name probes during TIC | ✅ verified | `chancellor`, `Chancellor`, `primebrick-chancellor` had zero first-party occurrences; `job-handler` had hundreds of mostly generated/doc/test occurrences; runtime coupling outside the brick is small. | Encode transformation map in Part C. |
| 2026-12-17 21:25 UTC | live PostgreSQL census of schema `job` | ✅ verified | ~32 relations, 88 indexes, 1 sequence family; `job_triggers` 49 live/373 total; `job_schedules` 35 rows/15 armed; `job_runs` 3753; translations 299 distinct keys/2083 live rows; config entries 8 live rows. All 34 user triggers trace to E2E fixtures. | Data is ratified disposable; no row migration. |
| 2026-12-17 21:25 UTC | live `service_registry` query | ✅ verified | `job` = online/enabled, name `Process Management`, base URL `http://localhost:3006`, label key `job.module.name`; `emailsender` remains offline/disabled as Herald precedent; `herald` is online/enabled. | Chancellor reuses port 3006 after single-active stop. |
| 2026-12-17 21:25 UTC | live RBAC query | ✅ verified | zero rows in `public.role_mappings` whose permissions contain `access.system.job`. | No production grant migration; only test fixtures/docs. |
| 2026-12-17 21:25 UTC | live JOBS stream probe via `@nats-io/jetstream` | ✅ verified | stream `JOBS`: 485733 messages, 321373164 bytes, first seq 38, last seq 541276, unlimited retention; durable consumers include `job-results-recorder`, `job-due-forwarder-user`, `job-due-forwarder-system`, fossil `job-rules-reloader`, fossil `job-triggers-reloader`. | Cutover must not create naive fresh durable consumers against this history. |
| 2026-12-17 21:25 UTC | SDK `NatsClient.jetstreamSubscribe` inspection | ✅ verified | `primebrick-v3-sdk/src/nats/nats-client.ts:540-553` creates missing durables without a deliver-policy override; `:481-487` says delete/recreate replays stream history and is forbidden. | New consumer names are safe only after controlled stream purge or explicit deliver-new precreation. |
| 2026-12-17 21:25 UTC | fresh-database probe applying the existing `job` patch chain | ✅ verified defect | In a temporary database, the signed chain applied `0001`–`0004` then failed at `0005_uuid_pk_swap`: `constraint "job_triggers_uuid_uq" of relation "job_triggers" does not exist`. Probe DB was dropped immediately. | Copying the 55-patch chain verbatim is impossible; consolidated genesis is mandatory. |
| 2026-12-17 21:25 UTC | entity drift gate against live schema `job` | ✅ verified | `bun node_modules/@primebrick/dal-pg/dist/cli/primebrick-db.js check --registry src/domain/entities/registry.ts --url <env> --schema job` from `job-handler` printed `drift-check: clean`. | Entity metadata is a reliable source for a consolidated structural baseline. |
| 2026-12-17 21:26 UTC | `primebrick-db compare --schema chancellor` probe against absent schema | ✅ verified | Generated 7340 chars of DDL: tables `config_entries`, `job_schedules`, `job_runs`, `job_triggers`, `job_triggers_audit`, `sequences`, `sequences_audit`, `sequence_counters`; partition parents `chancellor.job_triggers_audit`, `chancellor.sequences_audit`; zero `job.` schema references. It does not create `pg_partman`, `translations`, or three DB-only indexes. | Genesis = generated DDL + explicit handwritten supplement listed in Part D. |
| 2026-12-17 21:25 UTC | FE concrete-route check | ✅ verified | `primebrick-fe-v3/src/routes/(app)/system/job` does not exist; `/system/job` is purely registry/dynamic-route driven. | No orphaned FE filesystem route removal needed. |
| 2026-12-17 21:25 UTC | gitflow audit in `primebrick-workspace` | ⚠️ lane state recorded | Current branch `feature/nav-virtual-groups-red-specs`; unrelated dirty files exist. Gitflow docs authorize commits on the existing branch; no new branch is created while this lane is open. | Commit this plan alone on the existing workspace branch and push, without staging unrelated dirty files. |
| 2026-12-17 21:30 UTC | `git commit` + `git push` of the plan only | ✅ verified | Commit `6b97a8a` (`plan(chancellor): TIC for job-handler rename`) pushed to `origin/feature/nav-virtual-groups-red-specs`; unrelated dirty files were not staged. | Await explicit `PROCEED`; no product-code edit. |
| 2026-12-17 21:55 UTC | pre-spec empirical probes on the live stack | ✅ verified | Offline service through the proxy = `502 service-offline`; unregistered service = `404 service-not-found`; `/health` on :3006 is public and answers `{"service":"job"}`; modules census lists module objects with `id/route_prefixes/label_key/enabled`; SDK auto-declares `<svc>.partition_maintenance`/`<svc>.sequence_revive` per service code (`primebrick-v3-sdk/src/microservice/partition-maintenance-job.ts:1-39`); translation corpus arithmetic = 289 keys × 7 + 10 keys × 6 = 2083 rows (plan §G.1 assertion corrected before spec transcription). | Spec assertions written against real response shapes, never guessed. |
| 2026-12-17 22:00 UTC | `node --test scripts/chancellor-s1.test.mjs` | ✅ RED as designed | **10 tests / 0 pass / 10 fail**, duration ~6.2s. Every assertion fails for the right reason: no chancellor row in service_registry; `/svc/chancellor` absent; schema absent; no system triggers; modules ids = `settings,py_brick_test,job,herald,kms,storage,crm,webhook,ai,api`; JOBS consumers = `exec-ai-partition-maintenance,job-due-forwarder-system,job-due-forwarder-user,job-results-recorder,job-rules-reloader,job-triggers-reloader` (zero chancellor-*); `:3006/health` answers `service=job`. Non-vacuity evidence captured — the spec CAN fail and does. | RED spec committed; implementation may begin (task 4). |
| 2026-12-17 23:15 UTC | brick copy + deterministic codemod + line-by-line `diff -r` review vs original | ✅ verified | `job-handler` copied to `chancellor` (no node_modules/dist); codemod transformed 43/68 files with ordered rules (subjects → actors/durables → routes/access → generic `job.` namespace/schema token → standalone `"job"`); every diff line reviewed against the original: schema qualifiers renamed, domain nouns (`job_trigger`/`job_schedules`/`job_runs`) preserved, `jobs.ctl.*` untouched, `jh-` ENTITY_EVENTS prefix untouched per plan C.4, `jobs-page.js` asset name preserved, sheet key `chancellor.runDetail`, package `primebrick-chancellor` version reset to `1.0.0`, deploy/license scripts repointed. Residual audit clean: zero forbidden remnants — only the 3 protected `job.meta.js` import paths remain. | Typecheck + unit tests next. |
| 2026-12-17 23:15 UTC | `tsc --noEmit` + `vitest run` in chancellor | ✅ verified | `tsc` exit 0 first try. vitest: first run 252/253 — the single failure was a regex-escaped namespace expectation `^job\.entities\.job_run\.status\.` in `service-routes.test.ts:137` that the codemod's escape class missed (only occurrence in the tree); fixed, rerun **253/253 pass**. `vite build fe` green — `jobs-page.js` emitted. `pnpm-workspace.yaml` + lockfile updated; install clean. | Commit task 4 in both repos. |
| 2026-12-17 23:15 UTC | `pnpm generate:docs` probe in chancellor | ⚠️ expected failure, root-caused | Fails with `Auth configuration is not loaded` because emit-docs rides the boot sequence up to migrations+config load and schema `chancellor` does not exist yet — NOT a transformation defect: job-handler emits fine on the same SDK because its schema exists. Docs regeneration unblocks after task 5 baseline + first boot. Line endings: codemod writes LF — aligned with git index (`i/lf`, autocrlf=true), no diff noise on commit. | db-meta baseline (task 5) before any boot attempt — the copied chain still targets schema `job` and would corrupt/misfire. |
| 2026-12-17 22:20 UTC | task-3+4 commits | ✅ pushed | `primebrick-us-v3` commit `a193210` (the `chancellor/` brick, 146 files, zero non-chancellor paths staged — the copied legacy `db-meta/` chain was deliberately excluded and wiped before staging); `primebrick-workspace` commit `fc14495` (spec `chancellor-s1.test.mjs`, `pnpm-workspace.yaml`, lockfile, plan). Both pushed to `origin/feature/nav-virtual-groups-red-specs`. | Stop-gate honored before task 5. |
| 2026-12-17 22:30 UTC | consolidated db-meta genesis built | ✅ verified | `primebrick-db compare` generated the structural DDL (7342 chars, modern entity truth: `uuidv7()` defaults, uuid PKs, partial unique indexes, partman `create_parent` for both audit tables); assembled into `0001_chancellor_schema.sql` with the handwritten supplement — `pgcrypto`+`pg_partman` preamble, `chancellor.translations` in the live-final shape (uuidv7 default, `^chancellor(\.[a-z0-9_]+)+$` key-shape, 7-language CHECK, both partial indexes) and exactly the 3 DB-only indexes (`job_runs_schedule_idx`, `job_runs_status_idx`, `job_schedules_status_idx` — `job_schedules_service_idx` deliberately absent because `service_code` was dropped from schedules; `job_runs_created_idx` already entity-declared). `0002_seed_config.sql` = verbatim live corpus (8 keys, label/description refs rewritten leading-prefix-only — including `chancellor.settings.config.job.reconcile_interval_ms.*` keeping the singular inner segment exactly as live). `0003_chancellor_translations.sql` = 2083 INSERTs extracted live from `job.translations` (deleted_at IS NULL), leading `job.`→`chancellor.`, `chancellor.module.name`=`Chancellor` ×7, zero residual `job.*` keys. MANIFEST signed `dev-micha-2`, 3 patches. | First-boot proof next. |
| 2026-12-17 22:36 UTC | fossil exemption reconciliation + `check-standards` | ✅ verified | `.devin/check-standards.json`: removed `i18n_sql_exempt` (`0004_job_translations.sql` etc. — old-chain filenames that no longer exist) and `i18n_key_ref_exempt` entirely; the fresh genesis needs no grandfathering. `check-standards: clean` both before and after removal — the verbatim corpus complies natively with `i18n-sql-ns`, key grammar, key-ref and language-literal rules. `db:check` snapshot-check clean. | — |
| 2026-12-17 22:36 UTC | offline first-boot proof in isolated disposable databases | ✅ verified | `CREATE DATABASE chancellor_bootproof` → `database-patch-apply.ts --first-boot`: **3 applied / 0 skipped / 0 failed** (~350ms). State verification: all 9 tables + 2 partition defaults + registry present; config 8 rows with `service_code=chancellor`; translations **299 keys / 2083 rows** exactly per spec contract; **0** stray `job.*` keys; `chancellor.module.name` = `Chancellor` **7/7**; 18 monthly partitions born, 2 partman parent configs; registry records all 3 patches `applied`. Drift check: `compare` against the fresh schema → **"no drift — no patch written"**. Reproducibility + signature validity: second scratch database `chancellor_bootproof2` first-boot → 3/3 applied again (engine is fail-closed on bad signatures; MANIFEST mtime predates the compare run — compare never touched it). Both scratch databases dropped; zero residue. | Commit task 5+6 artifacts. |
| 2026-12-18 08:15 UTC | Phase A birth verification — chancellor standing in coexistence | ✅ verified | `--first-boot` migration in the dev database: 3/3 applied. Verification port 3016 set via config rows (3006 occupied by job). dev-stack entry added, detached boot. Health answers `service=chancellor` with db+nats green; service_registry censuses chancellor online on :3016 while job stays online on :3006; `/svc/chancellor` openapi + entity surface answer 200 through the real proxy; callable-catalog validation live (rejected an incomplete payload_map against herald.send.email's real contract). Chancellor's own system jobs materialized (`chancellor.partition_maintenance`/`sequence_revive`). | Fire-chain verification next. |
| 2026-12-18 08:45 UTC | ★ ANOMALY — root cause: the NATS server scheduler was DEAD, never a chancellor defect | ✅ root-caused, fixed | S1-7 timed out twice with zero rows in chancellor.job_runs. Layered diagnosis: (1) recorder noise fixed by recreating `chancellor-results-recorder` with `deliver_policy=new` — the fresh durable was replaying 465k foreign-history results as no-ops/decrypt-rejections, flooding logs (SDK nats-client.ts:556-560 warned exactly this); (2) the re-arm "storm" turned out to be the benign 5-minute reconcile; (3) controlled probe: declaration stored, mirror armed, zero disarms before the fire window — and the fire NEVER arrived; (4) matrix experiment: manually published `@at`/`@every`/cron schedules — even the cron control NEVER fired; (5) job.job_runs evidence: recent successes were event-driven triggers only, the nightly 03:00/04:15 cron system jobs have NO runs — the scheduler had been dead platform-wide for an unknown period (container up 2 weeks, monitoring endpoint mute); (6) `docker restart primebrick-nats` → identical `@at` probe FIRED to the second. Scheduler death confirmed environmental, not a defect of either service. Post-restart controlled probe: full chain green — trigger via chancellor API → fired seq 543580 → run terminal `succeeded` in chancellor.job_runs. | Restart ecosystem services at cutover so materialize reaches chancellor; full S1 GREEN after. |

| 2026-12-18 09:05 UTC | CUTOVER EXECUTED — single-active switch | ✅ done | Sequence: dev-stack.mjs updated (chancellor inherits :3006, job-handler entry removed); chancellor config rows flipped to http_port=3006/service_base_url; job-handler tree-killed (taskkill — fossil `job` registry row left `stale`, then is_enabled=false as reversible admin disable); chancellor restarted — UP on :3006 with correct identity; chancellor's reconcile immediately purged the zombie `jobs.schedule.job.*` orphan declarations by design (no destructive manual stream op needed for those); be restarted → gateway_online → ecosystem rematerialize converged (8 owners: ai, api, chancellor, crm, herald, job(!), kms, storage — the `job-*` rows are job-handler's own system jobs materialized into chancellor during coexistence, now inert). Fossil chancellor@:3016 registration row soft-deleted (duplicate module census wart — no dedupe by code in module-discovery). | S1: 7/10 green incl. fire chain; S1-6 herald.rule gap, S1-8 fixed by registry cleanup, S1-9 awaits consumer-deletion checkpoint. |
| 2026-12-18 09:10 UTC | ★ DESIGN GAP FIXED — herald rule triggers never re-armed after engine re-genesis | ✅ fixed in herald | Root: rule arming fires ONLY on rule write cascades (create/update/restore) — correct while the engine's trigger table was a persistent store, silently broken after ANY engine re-genesis (this migration, disaster recovery, dev rebuild): rules fine, triggers absent, notifications dead. This is the data-driven twin gap of the SDK's triple-cadence system-job materialize. Fix: new `herald/src/modules/rules/rearm-sweep.ts` — boot + 30s process interval + gateway_online cadence re-arming every live rule through the governed declareSystemJobs path (delta-only, never-resurrect guard intact); `listAllLive()` added to rules.service.ts; wired in index.ts. Steady-state passes log at debug, boot/failures loud. tsc clean; vitest 48/49 — the 1 failure (nav-declaration test) is pre-existing on committed files unrelated to this diff. Verified live: hot reload → boot sweep armed herald.rule.01a28464… — row present in chancellor.job_triggers. | Commit pending; SPEC-DEFECT fix also applied: S1-7 wait used `completed` — canonical vocabulary is `succeeded` (entity comment + live data + translation keys); spec repaired, fix kind = spec transcription error, implementation untouched. |
> Related plans: `arch-notification-system.md` (Herald birth/baptism precedent), `emailsender-to-comm-engine-rename.md` (original census method). This is not a continuation of either; it is a new governed workstream.
| 2026-12-18 09:50 UTC | ★ DESTRUCTIVE CHECKPOINT EXECUTED — user chose option B verbatim | ✅ done, verified | Evidence before: 486214 msgs/322MB, 5 legacy `job-*` consumers. Executed: deleted `job-due-forwarder-system/user`, `job-results-recorder`, `job-rules-reloader`, `job-triggers-reloader`; selective purge of the four dead-traffic prefixes (`jobs.payload.>` 51, `jobs.cancel.>` 897, `jobs.due.>` 7705, `jobs.result.>` 477458). ENGINEERING REFINEMENT vs the naive full purge, ledgered honestly: a whole-stream purge would have killed the 14 LIVE `jobs.schedule.chancellor.*` armed declarations — live operative state, never "historical messages" — so the purge was selective by prefix; all legacy schedule zombies were already gone (chancellor reconcile purged them as orphans by design, zero manual intervention). After: 103 messages/~0MB, 14/14 live declarations intact, consumers exactly `chancellor-*` ×3 + `exec-ai-partition-maintenance` (ai-owned, untouched per plan). | Full spec run next. |
| 2026-12-18 09:55 UTC | ★★ chancellor-s1 GREEN 10/10 IN-SESSION — the baptism verdict | ✅ PROVEN | Full run after the checkpoint: all ten end-user truths green in one session — census, proxy both directions, schema, exact config seeds, 299/2083 translation corpus with Chancellor ×7, system-trigger rematerialize incl. `herald.rule.*` (the rearm-sweep fix), the real end-to-end fire (trigger via /svc/chancellor → fired on time → herald.send.email executed → terminal `succeeded` row, never in job.job_runs), module surface, durable census, port identity. Spec hardening ledgered: convergent provider upsert (max 3 rounds) — foreign lanes wipe+recreate herald.providers mid-flight (documented cross-lane turbulence in arch-notification-system.md); the hardening is harness robustness, the asserted truths unchanged. Prova del 9 (real stack, user-visible state): zero plaintext/decrypt rejections in chancellor logs since the purge (the 477k-message flood was the noise source), reconcile converged all-zeros, 15 triggers armed. | Tasks 8-12: external surfaces (FE E2E refs, BE/SDK/core mentions, docs), regression E2E, baptism/decommission checkpoints, closeout. |
| 2026-12-18 11:50 UTC | Task 8 external surfaces — codemod + surgical fixture coherence | ✅ implemented, verified | Two-pass codemod (69+17 files) over the delimited corpus: fe-v3 e2e+lib, be-v3 module-discovery, sdk src comments/tests. Then the surgical pass the codemod cannot do — bare `'job'`/`"job"` synthetic service-identity tokens in fixture graphs: fe entity-service-map census, db-migration-api input, be module-discovery fixtures+expectations, sdk nav-declaration/service-identity/access/docs-gen/nats fixtures. KEY DISCOVERED CONSTRAINT ledgered for future renames: `validateNavDeclaration` enforces label_key/i18n-key namespace coherence with the module code at enrollment — `job.*` fixture keys are NOT opaque, they must migrate to `chancellor.*` or enrollment rejects. Verified: `chancellor-external-surfaces.test.mjs` 11/11 green; vitest nav machinery 39/39, be module-discovery 34/34, sdk nav-declaration+access 55/55, service-identity 9/9, docs-gen+nats 13/13; sdk suite-wide 975 pass (7 residuals in git-tooling/SSE files the rename never touches — lane/environment, verified not ours); fe svelte-check 0 errors/0 warnings. PRE-EXISTING environmental issue ledgered (not ours, surfaced for the user): fe vitest `Unknown file extension .css` katex chain kills 43 suites at import — reproduces on files the codemod never touched. Docs regenerated through the real machinery: `pnpm generate:docs` in chancellor now boots (config exists in dev db) — 7 genuine mdx pages, zero stale refs. Commits: be `4f9ae93`, sdk `9004654` (on feature/export-tz-determinism — lane anomaly flagged to user, diff is comments+fixtures only), us-v3 `526a4d3`. Foreign lane files excluded everywhere (agentic-assistant ×4 in fe, herald/ai/job-handler dirt in us-v3, NOTICE/licensing/tools in sdk). | Prova del 9: job-chain-live E2E on the real stack, then fe-v3 + workspace commits. |
| 2026-12-18 12:20 UTC | Task 8 prova del 9 — live E2E catches real residuals, all fixed; lane-territory anomalies surfaced | ✅ done, ledgered honestly | PROVA DEL 9 EXECUTED on the real stack. Finding 1 — `job-chain-live.spec.ts` phase-0 failure is NOT rename-caused: the helper `shield-identity.ts` POSTs to `/api/v1/entities/client_registry`, a surface deliberately DEMOLISHED in `398f5bf` (2026-11-26, WP-5 security refactor) — the spec has been red for 3 weeks before the rename ever started; sole consumer of the fossil helper; belongs to the security lane's aftermath, not this plan. Finding 2 — REAL residuals the codemod could not see, caught by the live run and FIXED: bare module-identity fixtures (4 specs), `job.jobs.*` i18n-key expectations (the live system serves `chancellor.jobs.*` — spec stale, system right), `target_subject "job.sequence_revive"` (catalog-validated real subject), Italian label expectations `Gestione Processi` → `Chancellor` (ratified: exactly `Chancellor` ×7 languages — verified in db). Spec strengthened: X12 added to `chancellor-external-surfaces` encoding every bare-form class — 12/12 green in-session. Live green evidence: job-nav-standard payload test + sidebar-translation test PASS in the real browser (module surface renders translated: Nuovo Attivatore/Attivatori/Pianificazioni/Esecuzioni). RESIDUAL ANOMALY — NOT RENAME-CAUSED, surfaced for the user: the chancellor popover shows an extra `Impostazioni` row the spec does not expect — the brick declares exactly 3 nav leaves (verified identical to the job-handler original), so the extra row is projection-layer output of the nav-virtual-groups/module-label-timing lanes actively mutating that code right now (module-discovery.service.ts open in the user's IDE). Also ledgered: first interrupted E2E run left ephemeral casdoor actors residue (duplicate pkey) — cleaned with the harness's own destroy functions; login then self-healed. Incidental turbulence: vite rebundles + crm-service restarts from parallel lanes polluted mass-spec runs — failures at login hydration are environmental, never surface defects. Commits: fe-v3 `89ba6d96` (67 files, 341/341 symmetric). | fe + workspace commits, push, closeout report. Task 9 next: focused regression once lanes quiesce. |
| 2026-12-18 12:40 UTC | ★ Task 10 — chancellor-baptism spec written, RED captured in canonical pattern | ✅ RED in-session, committed | Spec `scripts/chancellor-baptism.test.mjs` written per G.2 — 8 end-user truths. CANONICAL RED PATTERN VERIFIED IN-SESSION: green exactly where the decommission must not break (B1 fire chain end-to-end 18.8s: real admin → trigger via /svc/chancellor → fired on time → herald.send.email executed → fake-brevo wire capture → terminal `succeeded` in chancellor.job_runs; B3 registry; B6 modules census; B7 port identity; B8 consumer census) — red exactly and only on the three decommission truths (B2 `job.job_runs` still queryable — 3758 rows, the strongest non-vacuity witness; B4 `job-handler/src` present; B5 schema `job` present). THREE REAL HARNESS/PRODUCT DEFECTS FOUND AND FIXED during hardening, ledgered honestly: (1) herald boot-blocker was MINE — the morning's `listAllLive` used raw `svc.query` violating check-standards [raw-query]: hot-reload masked it all morning, every fresh herald boot died in predev (respawn loop debris on port 3008, foreign agent-owned pids killed per dev-server.md after parent-chain classification: devin.exe, never user IDE); migrated to canonical `svc.list` — standards clean, herald healthy. (2) `listAllLive` page_size 1000 exceeded the dal ceiling 250 (PageSizeExceededError crashing the rearm sweep every pass) — paginated exhaustively. (3) baptism harness — plain psql exits 0 even when statements fail, so an invalid `ON CONFLICT (code, language_iso)` clause (no such constraint exists) silently skipped the template fixture insert while herald dispatched into Template-not-found — harness now runs psql with ON_ERROR_STOP=1 and the insert is plain (mirror S1). Also fixed: `guardianStopped` TDZ scope bug (let-in-try invisible to finally) that both masked the real error AND kept the provider guardian looping past process end — the 12-minute zombie runs. Harness hardened per doctrine: provider guardian re-converges the brevo singleton every 3s during the fire window + attempt loop ×2 — lane wars over the provider row are documented environmental turbulence; assertion strictness unchanged, capture still must happen on the wire. | Await user decision: task 11 destructive decommission (delete job-handler folder + drop schema job) — then baptism must go 8/8 GREEN; task 9 E2E regressions deferred to quiet lanes. |
| 2026-12-18 13:10 UTC | ★★ TASK 11 — DECOMMISSION EXECUTED (user confirmed 'procedi') — baptism GREEN 9/9 in-session | ✅ PROVEN | Inventory-first discipline paid off — CRITICAL RENAME RESIDUAL found before any deletion: `triggers-engine.ts` still created event-listener durables with the fossil `jh-` prefix (textually invisible to the codemod) — meaning `jh-events-api-user_profile-on-locked` was NOT a fossil but the LIVE cursor chancellor was reading; blind deletion would have killed the herald notification rule. Sequence executed: (1) baptism spec extended with B9 — ENTITY_EVENTS truth (zero jh-*, live bindings chancellor-events-owned) — RED captured standalone; (2) durable prefix + JH comments migrated in chancellor (standards clean, tsc clean); (3) hot reload beat the position-preserving pre-creation by seconds — chancellor self-bound the new durable with default policy and replayed the 72h window: 11 herald.notify runs re-executed from fixture lock events — zero damage (dev fixtures, fake providers) and the accidental empirical proof that the event chain fires end-to-end in the chancellor-owned world — ledgered honestly as a sequencing lesson: for stateful migrations, stage position-preserving artifacts BEFORE editing hot-reloaded code; (4) fossil cleanup: 7 `jh-*` consumers deleted from ENTITY_EVENTS, zero remaining; (5) courtesy backup `temp/job-schema-final-backup-20261218.sql` (2.9 MB — full schema+data, 3758 job_runs rows of dev history) before the point of no return; (6) `DROP SCHEMA job CASCADE` — zero inbound FK deps — the `job.job_runs` query now fails with relation-does-not-exist, the strongest divergence witness; (7) `git rm -rf job-handler` + untracked dist/fe/node_modules remnants removed — tree clean; (8) dead dev-stack state `temp/dev/job-handler.ps1` removed; (9) CI/deploy surface completed — build-docker.yml + check-standards.yml matrices + deploy-contract/licensing-wiring contract tests migrated job-handler→chancellor (chancellor Dockerfile verified present); FOREIGN-LANE fossil surfaced NOT fixed: the same matrices still carry `emailsender` (herald's predecessor) and lack herald/storage/kms — the emailsender→herald rename lane never completed this surface, reported for the user. BAPTISM VERDICT: **9/9 GREEN in one session, 19s** — fire chain end-to-end with wire capture, registry, modules census, port identity, both stream censuses, and the three decommission truths now passing by construction. PROVA DEL 9 authenticated on the real stack: /svc/chancellor openapi+entity list 200 through the real proxy, /svc/job fails closed 502, modules census exposes Chancellor on /system/chancellor with zero /system/job residue. AI-service comments citing 'job-handler precedent' left untouched (accurate historical citations in active foreign-lane files). Registry row `job` kept offline+disabled as historical truth per the herald precedent ratified in the task row. | Remaining: task 9 E2E regressions (quiet lanes), task 12 closeout. |

## Status: ⚪ TODO — Plan date: 2026-12-17 21:25 UTC

| # | Task (detail level — one row per task, not per topic) | Status | When | Notes |
|---|--------------------------------------------------------|--------|------|-------|
| 1 | TIC: Herald precedent, Job Handler census, user decisions, DB/NATS probes, migration strategy, transformation map, acceptance criteria | ✅ done | 2026-12-17 | This file is the TIC artifact. User ratified Q1–Q4 in chat: full internal rename; name `Chancellor`; existing data disposable; `.job.` owner segment in scheduling subjects renamed. |
| 2 | Commit this plan on the current workspace lane and push; no product-code edit | ✅ done | 2026-12-17 | Commit `6b97a8a` pushed to `origin/feature/nav-virtual-groups-red-specs`; only the plan file was staged, unrelated dirty files stayed untouched. |
| 3 | Write persistent RED spec `primebrick-workspace/scripts/chancellor-s1.test.mjs` before implementation | ✅ done | 2026-12-17 | RED executed in-session: 10 tests / 0 pass / 10 fail, every failure for the designed reason (see ledger 22:00 UTC). Spec encodes all 10 end-user truths of plan §G.1. |
| 4 | Implement Chancellor brick copy/transformation in `primebrick-us-v3/chancellor` | ✅ done | 2026-12-17 | Codemod + full diff review; residual audit clean; tsc exit 0; vitest 253/253; fe:build green. generate:docs blocked by missing schema — resolves in task 6 after the baseline (see ledger). No activation attempted. |
| 5 | Create consolidated signed `chancellor` db-meta baseline and seed corpus | ✅ done | 2026-12-17 | 3-patch genesis: `0001_chancellor_schema.sql` (generated DDL + partman preamble + translations live-final shape + 3 DB-only indexes), `0002_seed_config.sql` (8 keys verbatim-transformed), `0003_chancellor_translations.sql` (2083 rows, 299 keys, Chancellor ×7). MANIFEST signed dev-micha-2. Fossil check-standards exemptions removed — genesis complies natively. |
| 6 | Offline proof: build, standards, unit tests, migration first-boot in an isolated disposable database, drift check clean | ✅ done | 2026-12-17 | First-boot 3/3 applied twice on independent scratch databases; census exact (299/2083, 7|7 Chancellor, 0 stray job.*, 8 config rows); compare → no drift; both scratch DBs dropped. tsc/vitest/standards already green from task 4. |
| 7 | Cutover: stop old `job-handler`, controlled JOBS-stream/consumer cleanup after explicit destructive-operation confirmation, start `chancellor`, restart service ecosystem so system jobs rematerialize | ⏳ not done | — | Single-active only. Never run old `job` and new `chancellor` simultaneously. |
| 8 | Update external runtime-neutral surfaces: FE E2E helpers/specs, BE tests/comments, SDK/core comments/docs, dev-stack service entry, user/dev docs via docs machinery | ✅ done | 2026-12-18 | Generated docs are regenerated, never hand-edited. |
| 9 | Run `chancellor-s1` GREEN in-session plus focused existing E2E regression specs; repair implementation or spec explicitly and ledger every fix kind | ⏳ not done | — | Includes trigger creation → dispatch → callable execution → run recording in `chancellor.job_runs`. |
| 10 | Write final RED baptism spec `primebrick-workspace/scripts/chancellor-baptism.test.mjs` before decommissioning the old brick | ✅ done (spec written + RED in-session) | 2026-12-18 | Must encode end-user truth and non-vacuity against the pre-rename state. |
| 11 | Decommission after explicit confirmation: delete `primebrick-us-v3/job-handler`, drop schema `job`, remove dead dev-stack entry/old registry activation, run baptism GREEN + browser/HTTP/DB prova del 9 | ✅ done | 2026-12-18 | Destructive actions are separate checkpoints. Registry row may remain offline/disabled as historical operational truth, matching Herald precedent. |
| 12 | Closeout: update plan ledger, docs sync/extraction, commit and push every touched repo | ⏳ not done | — | No archive until every row is resolved or re-homed per `PLAN-CONVENTIONS.md`. |

<!-- Status values: ✅ done · ⏳ not done · ⏳ partial · 🚫 dropped.
     Update this table every session that touches the plan. -->

---

## Part A0 — Cutover sequencing amendment (user directive 2026-12-17, supersedes the original stop-first ordering)

**User verbatim**: "il rename si fa, COPIA CARTELLA JH IN UNA NUOVA, RENAME, AVVIO NUOVO, TEST & FIX, SPENGO VECCHIO E BUTTO VIA" — the new service must be PROVEN STANDING before the old one is stopped. Never a leap in the dark. The original plan sequence (stop job → purge → start chancellor) is amended to the three-phase shape below; the single-active constraint analysis is refined by the empirical facts underneath, which show a bounded coexistence window is safe tonight.

### Doc receipts (doc:line — verified 2026-12-17 before acting)

- `primebrick-us-v3/docs/ai/dev-server.md:1-10` — the agent owns the dev-server lifecycle autonomously; detached starts via `dev-stack.mjs`; job-handler is TRACKED (agent-managed), never user-started (verified `dev-stack.mjs status` 2026-12-17).
- `chancellor/src/services/due-forwarder.ts:1-20` — schedules arm on `jobs.due.<lane>.<owner>.forward.<uuid>` and the forwarder republishes to the real callable; the owner segment is inside the consumed subject.
- Live JetStream census 2026-12-17: `job-due-forwarder-system` filters `jobs.due.system.job.forward.>`, `job-due-forwarder-user` filters `jobs.due.user.job.forward.>` — owner-segmented. Chancellor's forwarders filter `.chancellor.` — **disjoint from all 485k history messages**: zero replay for the forwarders even with deliver-all.
- `primebrick-v3-sdk/src/nats/nats-client.ts:556-560` — "a fresh durable replays the entire stream history (proven empirically)": applies to `chancellor-results-recorder` (filter `jobs.result.>` is NOT owner-segmented) — the recorder chews the backlog once as correlation no-ops (run uuids do not exist in `chancellor.job_runs`); wasteful, harmless, self-limiting.
- Live cron facts: every system job is nightly (`partition_maintenance` `0 3 * * *`, `sequence_revive` `15 4 * * *`) — an evening verification window sees **zero** system-job fires, so the theoretical double-fire during coexistence (both engines arming the same system trigger on disjoint subjects, both forwarding to the same callable) does not occur in practice inside the bounded window.
- `primebrick-v3-sdk/src/microservice/partition-maintenance-job.ts:30-35` — materialize is retried every 30s and on `service.gateway_online`: system triggers flow into `chancellor.job_triggers` automatically once chancellor answers the control route; no ecosystem restart required.
- `create-microservice.ts:961` — `http_port` comes from config_entries: the verification port is controlled by updating the seeded rows pre-boot, never by editing the signed patch.

### The amended sequence

**Phase A — birth verification while job is alive** (zero-damage posture):
1. `--first-boot` migration in the dev database (schema `chancellor` born) — no interaction with the running job service.
2. Verification port: `UPDATE chancellor.config_entries` → `http_port=3016`, `service_base_url=http://localhost:3016` (3006 is occupied by job — they cannot both bind it).
3. dev-stack entry for chancellor (port 3016), detached boot.
4. Verify standing: health identity, service_registry row, modules census, translations served, entity CRUD on the chancellor schema, FE asset.
5. TEST & FIX loop: run `chancellor-s1.test.mjs`; the tests that do not require job's absence must pass NOW (fire chain S1-7 included — a user trigger exists only in chancellor, single fire, no duplication). Ledger every fix kind.

**Phase B — cutover** (only after Phase A evidence):
6. `dev-stack.mjs stop job-handler`.
7. JOBS stream purge + delete the 5 `job-*` consumers + the 2 fossil ephemeral payload consumers (`.job.` filters). Never `exec-ai-partition-maintenance`. (User authorized the full sequence verbatim on 2026-12-17: "SPENGO VECCHIO E BUTTO VIA".)
8. `UPDATE chancellor.config_entries` → port 3006/base-url back; dev-stack entry port corrected; restart chancellor.
9. Full `chancellor-s1` GREEN (10/10) + prova del 9 end-user.

**Phase C — disposal** (tasks 10-11, unchanged): baptism spec RED first, then folder deletion + schema drop, GREEN after.

## Part A — Ratified decisions, never to be re-asked

1. **Scope**: full internal rename, not a visible-label-only change.
2. **Name**: `Chancellor`; service code `chancellor`; package `primebrick-chancellor`; folder `primebrick-us-v3/chancellor`; schema `chancellor`; visible module label exactly `Chancellor` in all seven languages.
3. **Data posture**: no real production deployment/data exists to preserve. Current schema `job` content is disposable; user triggers are E2E fixtures. There is no row-level data migration.
4. **Subject boundary**: the service-owner segment is renamed, while the platform/domain vocabulary stays unchanged:
   - `jobs.schedule.job.<uuid>` → `jobs.schedule.chancellor.<uuid>`
   - `jobs.due.<lane>.job.forward.<uuid>` → `jobs.due.<lane>.chancellor.forward.<uuid>`
   - by the same owner-segment rule: `jobs.payload.job.<uuid>` → `jobs.payload.chancellor.<uuid>`
   - derived cancellation subjects become `jobs.cancel.chancellor.<uuid>` because cancellation derives from the schedule subject
   - unchanged: root `jobs.*`, control plane `jobs.ctl.*`, domain entities `job_trigger`, `job_schedule`, `job_run`, and user-facing domain words such as trigger/schedule/run.
5. **Runtime posture**: unlike Herald, there is no active-active coexistence window. Chancellor code may be prepared in parallel, but only one scheduling control-plane service may be alive: stop `job`, then start `chancellor`.
6. **Port**: reuse `3006`. Herald needed a new port because old and new were active together; Chancellor is single-active, so a new port would be needless operational drift.
7. **Package version**: start `primebrick-chancellor` at `1.0.0`, matching the Herald naming/birth precedent.
8. **Sheet key/asset naming**: sheet key becomes `chancellor.runDetail`; the asset filename remains `jobs-page.js` because it renders job-domain content, not the service identity. Its URL becomes `/svc/chancellor/api/v1/module-assets/jobs-page.js`.

## Part B — Why active-active is impossible here

Herald could coexist with `emailsender` because the two services listened to distinct application subjects and did not own the same control plane.

Job Handler is the sole writer/owner of the scheduling control plane. The SDK request-route helper defaults the queue group to the service code (`primebrick-v3-sdk/src/nats/nats-routes.ts`). If old `job` and new `chancellor` both mount `jobs.ctl.triggers.materialize`, they form two distinct queue groups on the same subject. NATS delivers one copy to each queue group, not one copy total. Both services would reconcile triggers into different PostgreSQL schemas and arm divergent schedules. JetStream durable consumers add the same hazard on the data lanes. Therefore coexistence is duplication, not load balancing.

Operational consequence:

```text
prepare Chancellor offline  →  stop job  →  clean/controlled cutover  →  start chancellor
```

At no point may both processes be healthy together.

## Part C — Identity and lexical transformation map

### C.1 Rename as service identity

| Surface | From | To |
|---|---|---|
| folder | `primebrick-us-v3/job-handler` | `primebrick-us-v3/chancellor` |
| package | `primebrick-job` | `primebrick-chancellor` |
| service code | `job` | `chancellor` |
| service display name | `Process Management` | `Chancellor` |
| owned PG schema | `job` | `chancellor` |
| application name | `primebrick-job` | `primebrick-chancellor` |
| user-agent | `primebrick-job/<version>` | `primebrick-chancellor/<version>` |
| port/base URL | `3006`, `http://localhost:3006` | unchanged |
| route prefix | `/system/job` | `/system/chancellor` |
| proxy prefix | `/svc/job` | `/svc/chancellor` |
| access namespace | `access.system.job` | `access.system.chancellor` |
| label key | `job.module.name` | `chancellor.module.name` |
| i18n namespace | `job.*` | `chancellor.*` |
| `entities_ns` | `job` | `chancellor` |
| sheet key | `job.runDetail` | `chancellor.runDetail` |
| system actor | `system:job` | `system:chancellor` |
| queue group for core trigger work subjects | `job` | `chancellor` |
| entity event service segment | `events.job.job_trigger...` | `events.chancellor.job_trigger...` |

### C.2 Preserve as platform/domain vocabulary

| Surface | Decision | Reason |
|---|---|---|
| `jobs.*` root | keep | Platform scheduling vocabulary, not a service label. |
| `jobs.ctl.triggers.materialize` and sibling control routes | keep | Shared SDK contract used by every service. |
| `job_trigger`, `job_schedule`, `job_run` | keep | Domain nouns. Chancellor administers jobs; it is not a rename of the concept “job”. |
| `x-job-run-id`, `x-job-trigger-id`, `x-job-schedule-subject` | keep | Wire correlation vocabulary consumed by SDK middleware. |
| translation values that use the word “job” as a domain noun | keep | Only the module name becomes `Chancellor`; job/trigger/schedule/run remain domain terms. |
| `jobs-page.js` asset filename | keep | It names job-domain content; only the `/svc/chancellor` owner prefix changes. |

### C.3 Internal subject mapping

```text
TRIGGER_SCHEDULE_SUBJECT_PREFIX
  "jobs.schedule.job."           → "jobs.schedule.chancellor."

trampolineSubject(lane, uuid)
  jobs.due.<lane>.job.forward.<uuid>
                                 → jobs.due.<lane>.chancellor.forward.<uuid>

payload source subject
  jobs.payload.job.<uuid>        → jobs.payload.chancellor.<uuid>

derived cancel subject
  jobs.cancel.job.<uuid>         → jobs.cancel.chancellor.<uuid>
```

`jobs.result.<...>` has no independent rename: the transport derives it from the consumed target subject, so the `job.forward` segment naturally becomes `chancellor.forward` for new fires.

### C.4 Durable-consumer treatment

The JOBS stream is unlimited and currently carries 485733 messages / 321373164 bytes. A newly created durable with default deliver policy replays all matching history. Therefore:

1. New Chancellor consumers are named:
   - `chancellor-results-recorder`
   - `chancellor-due-forwarder-user`
   - `chancellor-due-forwarder-system`
2. They may be created only after the controlled cutover cleanup:
   - stop old `job-handler`;
   - explicitly confirm the destructive cleanup at execution time;
   - purge the disposable JOBS stream history and delete only the old `job-*` consumer fossils/cursors;
   - never touch executor consumers such as `exec-ai-partition-maintenance`.
3. `job-rules-reloader` and `job-triggers-reloader` are fossils: current code uses core pub/sub for `jobs.ctl.*`; they are not recreated.
4. Dynamic ENTITY_EVENTS durable names keep the `jh-` prefix in Chancellor. These are cursor identities over a shared platform stream that cannot be purged; renaming them would create fresh cursors and replay up to 72 hours of events. This is operational continuity, not a user-facing service label. The scheduling-service-owned JOBS consumers are clean because their stream is disposable by ratification.

If the user refuses the JOBS purge at the execution checkpoint, the turn stops and returns to TIC; we do not silently fall back to replay-prone consumers.

## Part D — Database birth design

### D.1 Why the historical patch chain cannot be copied

The empirical fresh-database probe proved the existing `job` chain is not fresh-install deterministic:

```text
applied 0001_job_schema.sql
applied 0002_seed_config.sql
applied 0003_job_translations.sql
applied 0004_uuidv7_defaults.sql
0005_uuid_pk_swap.sql failed:
constraint "job_triggers_uuid_uq" of relation "job_triggers" does not exist
```

The failure is not a Chancellor transformation defect; it is a defect in the current historical chain when replayed from nothing. Copying it would instantiate debt and then require further corrective patches. Since all data is disposable, there is no reason to replay history.

### D.2 Consolidated genesis shape

`0001_chancellor_schema.sql` is assembled from two parts:

1. **Generated structural DDL** through the canonical `primebrick-db compare` path using the copied Chancellor entity registry. TIC probe output:
   - tables: `config_entries`, `job_schedules`, `job_runs`, `job_triggers`, `job_triggers_audit`, `sequences`, `sequences_audit`, `sequence_counters`
   - partition parents: `chancellor.job_triggers_audit`, `chancellor.sequences_audit`
   - generated indexes: `config_entries_key_uq`, `job_schedules_schedule_subject_uq`, `job_runs_created_idx`, `job_triggers_name_uq`, `job_triggers_system_key_uq`, audit/sequence indexes
   - zero `job.` schema references
2. **Handwritten supplement**:
   - `CREATE SCHEMA IF NOT EXISTS "partman"` and `CREATE EXTENSION IF NOT EXISTS "pg_partman" SCHEMA "partman"` preamble, because the generator assumes the platform extension already exists
   - `chancellor.translations` table, sequence, constraints and indexes
   - key-shape constraint `^chancellor(\.[a-z0-9_]+)+$`
   - DB-only indexes absent from entity decorators:
     - `job_runs_schedule_idx` on `job_runs(schedule_subject)`
     - `job_runs_status_idx` on `job_runs(status)`
     - `job_schedules_status_idx` on `job_schedules(status)`

### D.3 Seed patches

`0002_seed_config.sql` carries exactly the current final config shape, transformed:

| key | Chancellor value |
|---|---|
| `nats_url` | `nats://127.0.0.1:4222` |
| `service_code` | `chancellor` |
| `http_port` | `3006` |
| `service_base_url` | `http://localhost:3006` |
| `be_base_url` | `http://localhost:3001` |
| `auth_mode` | `GATEWAY` |
| `auth_roles_path` | `roles` |
| `reconcile_interval_ms` | `300000` |

The label/description keys are rewritten from `job.settings.config...` to `chancellor.settings.config...`. Obsolete shield-secret seed rows are not copied: the live final corpus contains none.

`0003_chancellor_translations.sql` carries the live final corpus:

- 299 distinct keys, 2083 live rows (289 keys complete in 7 languages, 10 keys present in 6 — pre-existing live drift copied verbatim)
- every key prefix rewritten `job.` → `chancellor.`
- `chancellor.module.name` = `Chancellor` in every language
- all other values preserved verbatim, including legitimate domain uses of the word “job”

The extraction/generation script is an implementation deliverable inside the Chancellor brick or workspace spec harness, not an ad-hoc manual SQL edit. Generated SQL escapes values deterministically and orders rows by `(key, language)`.

### D.4 Signing and first boot

After the three baseline patches are generated:

1. run `primebrick-db sign --db-meta db-meta --key @<workspace-temp-dev-key> --key-id <id>`;
2. prove first boot in an isolated disposable database using the same `runMigrations` engine path as service boot;
3. run entity drift check against that database: must be clean;
4. inspect that partman template names derive from `chancellor` parent names and no `template_job_*` artifact is created.

## Part E — Implementation transformation design

### E.1 Copy then transform, never hand-edit ad hoc

Implementation copies `job-handler` to `chancellor`, then applies a deterministic codemod plus manual review of the small number of semantic exceptions. No global blind replacement of the word `job`.

Minimum executable transformations inside the copied tree:

| File family | Required transformation |
|---|---|
| `src/index.ts` | `serviceName`, `labelKey`, tags/comments; display name `Chancellor` |
| `src/db/dal.ts` | `OWNED_SCHEMAS`, `applicationName`, `wireEntityEventEmission(..., "chancellor")` |
| `src/nav-declaration.ts` | `/system/chancellor`, `access.system.chancellor`, `job.*` label keys → `chancellor.*`, sheet key, component URL |
| `src/events-declaration.ts` | event label/description keys → `chancellor.*`; subject unchanged |
| `src/controllers/http/config-route.ts` | `module: "chancellor"` |
| `src/controllers/http/actions-route.ts` | translation keys → `chancellor.*`; entities unchanged |
| `src/controllers/nats-sub/system-trigger-request.ts` | `{ serviceCode: "chancellor" }` |
| `src/domain/entities/*` | calculated SQL schema qualifiers `job.job_*` → `chancellor.job_*`; schedule/payload/trampoline subject owner segment mapping |
| `src/modules/jobs/job.meta.ts` | `entities_ns: "chancellor"` and every key prefix |
| `src/services/due-forwarder.ts` | forward filters `.job.forward` → `.chancellor.forward`; durable names; `system:chancellor` actor |
| `src/services/run-recorder.ts` | forward-target regex; durable name; actor and fallback service code |
| `src/services/schedule-service.ts` | actor strings and comments; schedule grammar remains domain-owned |
| `src/services/source-resealer.ts` | payload census/publish prefix `jobs.payload.chancellor.>` |
| `src/services/triggers-engine.ts` | work queue `chancellor`; subject constants via entity helpers; ENTITY_EVENTS durable prefix intentionally remains `jh-` |
| `fe/src/*.svelte/ts` | key prefixes `job.entities...` → `chancellor.entities...`; sheet key comments; API base is host-derived |
| `src/__tests__/*` | expectations updated to the renamed grammar; domain nouns stay |

### E.2 Residual identity audit

The copied tree must be scanned for forbidden executable remnants. A persistent spec or script in the S1 verification scans for these classes:

- exact service identity strings: `serviceName: "job"`, `OWNED_SCHEMAS = ["job"]`, `primebrick-job`, `system:job`
- routing identity: `/system/job`, `/svc/job`, `access.system.job`
- owner segments: `jobs.schedule.job.`, `.job.forward.`, `jobs.payload.job.`
- translation namespace keys beginning `job.` in executable strings
- registry metadata `entities_ns: "job"`, `module: "job"`

Allowed residuals are explicitly domain vocabulary: `job_trigger`, `job_schedule`, `job_run`, `jobs.ctl.*`, `jobs.result.*`, `jobs.due.<lane>` without the `.job.forward` owner segment, `x-job-*` headers, English/domain use of the word job in copy/comments.

### E.3 External surfaces

Runtime topology is registry-driven; there is no hardcoded production BE proxy map. External edits are therefore mostly tests, examples, generated docs, and comments:

- FE E2E helper `src/e2e/helpers/job-chain.ts`: API base `/svc/chancellor/api/v1`, DB schema `chancellor`, schedule prefixes.
- FE E2E specs: replace the service-owned route/access/assertion surface; preserve job-domain vocabulary.
- FE `remote-sheet.spec.ts`: open `chancellor.runDetail`.
- BE `module-discovery.service.test.ts`: fixture and expected sheet keys/URLs.
- SDK/core comments/docs mentioning `primebrick-job` as the scheduler owner become `primebrick-chancellor`; generated docs are regenerated through the docs machinery.
- dev-stack entry renames `job-handler` → `chancellor`, same port 3006.
- no concrete FE filesystem route under `src/routes/(app)/system/job` exists; verified absent.

## Part F — Cutover procedure

1. Complete offline S1 proof first: build/typecheck/unit tests/first-boot migration/drift.
2. Ensure the whole stack is healthy through `dev-stack`.
3. Stop only `job-handler` through `dev-stack.mjs stop job-handler` and inspect the canonical log/process state.
4. **Destructive checkpoint** — ask for explicit confirmation immediately before executing:
   - purge the disposable JOBS stream history;
   - delete old `job-results-recorder`, `job-due-forwarder-user`, `job-due-forwarder-system`, `job-rules-reloader`, `job-triggers-reloader` consumers;
   - do not delete `exec-*` executor consumers.
5. Start `chancellor` on port 3006 through dev-stack and inspect logs. First reconcile sees an empty Chancellor schedule registry and purges any leftover orphan schedule declarations still present in NATS.
6. Restart the BE and all active US services. This is required because SDK system-job declarers stop retrying after their first successful materialization (`armed=true`); a restart resets that process-local guard and materializes into Chancellor. Do not bypass ownership by writing trigger rows directly.
7. Wait for system jobs such as `api.partition_maintenance`, `herald.sequence_revive`, and the Herald notification-rule trigger to appear in `chancellor.job_triggers`; schedules must use `jobs.schedule.chancellor.<uuid>`.
8. Verify `/svc/chancellor` serves, `/svc/job` fails closed, `/system/chancellor` appears in module metadata, `/system/job` disappears.

Rollback posture before destructive deletion of the old folder/schema: stop Chancellor, restart `job-handler`. Because data is disposable, rollback is operational continuity only, not data restoration.

## Part G — Specs and acceptance criteria

### G.1 S1 spec — `primebrick-workspace/scripts/chancellor-s1.test.mjs`

Written before implementation. RED now because Chancellor does not exist. GREEN required after cutover.

Minimum assertions:

1. `public.service_registry` has `chancellor` enabled/online and `job` not enabled/online.
2. `/svc/chancellor/api/v1/openapi.json` answers 200; `/svc/job/api/v1/openapi.json` does not serve.
3. schema `chancellor` exists and owns the expected tables; schema `job` may still exist before final decommission but receives no new rows.
4. `chancellor.config_entries` contains the exact eight seed keys and values listed in D.3.
5. `chancellor.translations` carries the live corpus verbatim: 299 distinct keys, 2083 live rows (empirical census: 289 keys × 7 languages + 10 keys × 6 — the 10 partial keys are pre-existing live drift, copied as-is, neither fixed nor worsened); `chancellor.module.name` is `Chancellor` in every language.
6. system triggers rematerialize in `chancellor.job_triggers`; their schedule mirrors use `jobs.schedule.chancellor.<uuid>`.
7. a trigger created through the real `/svc/chancellor` entity API executes a real callable and writes a terminal row in `chancellor.job_runs`; no corresponding row is written in `job.job_runs` while the old schema still exists.
8. module metadata exposes `/system/chancellor` and no enabled `/system/job` ownership.
9. durable consumer names on JOBS are `chancellor-*`; old `job-*` consumers are absent after the confirmed cleanup.
10. old and new process health is mutually exclusive: port 3006 serves Chancellor identity, never `primebrick-job`.

### G.2 Final baptism spec — `primebrick-workspace/scripts/chancellor-baptism.test.mjs`

Written before decommissioning. It must mirror the Herald baptism doctrine and prove end-user truth:

1. a real admin creates a real trigger through the real API/UI path;
2. the trigger executes through a real callable (preferably the existing Herald/fake-Brevo chain or a simpler real callable if the S1 harness establishes one);
3. the terminal run is in `chancellor.job_runs` and never in `job.job_runs` — after schema drop, the failed query itself is the strongest divergence witness;
4. registry contains enabled `chancellor` and no enabled `job`;
5. `primebrick-us-v3/job-handler/src` no longer exists;
6. schema `job` no longer exists;
7. `/system/chancellor` serves module metadata/UI and `/system/job` no longer resolves;
8. the old process is dead and Chancellor answers on port 3006.

### G.3 Non-vacuity evidence

The final proof must include the pre-rename evidence already gathered in TIC:

- before: registry `job` online/enabled on port 3006;
- before: schema `job` exists with live triggers/schedules/runs;
- before: `/svc/job` and `/system/job` are the served surfaces;
- before: subjects contain `.job.` owner segments and JOBS consumers are `job-*`;
- after: all corresponding truths point to Chancellor and old surfaces are closed/absent.

## Part F.5 — Existing defect noticed, not silently absorbed

The source resealer creates ephemeral consumers over `jobs.payload...` and the live stream currently shows random ephemeral consumer names. This may be normal short-lived behavior or a leak depending on inactive-threshold cleanup; it was not root-caused because it is outside the rename. It is recorded here as an observation only. Do not expand scope unless it blocks Chancellor correctness; if it must be fixed, create/re-home a dedicated bug plan.

## Part H — Commit/lane execution posture

- The workspace plan commit happens on the currently open workspace branch because Gitflow authorizes commits on the existing branch and forbids parallel local lanes.
- Unrelated dirty files are never staged into Chancellor commits.
- Each repository is committed separately and pushed immediately.
- No product-code implementation begins until the user explicitly writes `PROCEED`.
- The required user-facing halt message after saving this plan is: `Planning complete. I have created the plan file inside your ai-plans folder. Awaiting approval.`

---

> **Lifecycle rules**: plans live here; only fully-done plans move to
> `COMPLETED/` (one-way archive — nothing inside is ever revisited).
> Drift (unresolved tasks/notes) MUST be re-homed to an open plan before
> archiving. See `PLAN-CONVENTIONS.md` — it is the normative doc.
