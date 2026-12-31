# Guided infra installer — infra prima dei brick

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
11. Michael turn rules (2026-12-26, binding every turn): discuss →
    real screenshot → Michael yes/no → if yes commit+push on the feature
    branch → restart. No summaries, no describing screenshots in words:
    show the image, stay silent, wait for judgement. Speak only when
    useful, short sentences. Finish/merge/release ONLY on Michael's
    explicit command. No initiative beyond the instruction given.
    Without permission, do nothing. Chat memory is labile: persist
    rules/decisions immediately in this plan.

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| ai-plans/PLAN-CONVENTIONS.md:1 | plans live in workspace ai-plans, template exact | this file |
| ai-plans/_template.md:6 | TIC verifies everything before execution; TOC zero analysis | phase = TIC until Michael says TOC |
| primebrick-v3-microservices/scripts/prime-infra-scan.test.mjs:8 | STALE reference: be-v3 dead, Lancelot is king (Michael 2026-12-24) | installer defines new canonical infra, no be-v3 reuse |
| primebrick-v3-microservices/scripts/prime-infra-scan.test.mjs:16 | seaweed creds truth = seaweedfs-conf/s3-config.json | credential generation must keep single source |
| deploy-cloud-k8s-and-managed-containers.md (installer section) | decisions 2026-12-24: Bun binary, k3s/k8s + Docker hosted, default all-on, workspace repo | scope fixed by Michael |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-24 19:24 CET | census brick .env + env names in microservices | infra needs PG/NATS/Seaweed/Redis/Casdoor/ClamAV | DATABASE_URL in every brick .env; NATS_URL, REDIS_URL, CASDOOR_*, AVSCAN_SEAWEEDFS_* in code | read canonical compose (be-v3, not in this VM) |
| 2026-12-24 19:24 CET | ls microservices scripts | prime-infra doctrine exists | prime-infra-scan.test.mjs, provision-avscan.mjs | TIC probes below |

> Continuation of `deploy-cloud-k8s-and-managed-containers.md` — installer
> extracted as its own workstream; deploy plan keeps cloud/k8s/managed scope.
> Related plans: deploy-cloud-k8s-and-managed-containers.md

## Status: 🔵 TIC — Plan date: 2026-12-24 19:24 CET

| # | Task (detail level — one row per task, not per topic) | Status | When | Notes |
|---|--------------------------------------------------------|--------|------|-------|
| 1 | TIC: define canonical infra from Lancelot/microservices truth (be-v3 dead) | ⏳ not done | — | versions/ports verified empirically |
| 2 | TIC: env doctrine: DATABASE_URL only (docs/ai/env-policy.md); rest = config table seed | ⏳ partial | — | first census done 2026-12-24; complete with file:line |
| 3 | TIC: probe Bun --compile binary on Debian lab + Windows/macOS targets | ⏳ not done | — | verify size, startup, no runtime deps |
| 4 | TIC: probe infra engine detection (docker/compose/k3s/k8s) failure modes | ⏳ not done | — | prerequisite failure = guided stop |
| 5 | TIC: decide question flow exact (on/off default ON, BYO credentials + conn verify) | ✅ done | 2026-12-25 | approved screen by screen with Michael, see section below |
| 6 | TIC: decide generated outputs (compose file / helm values / secrets / env) | ⏳ not done | — | single source of truth for creds |
| 7 | TOC gate: Michael says TOC | ⏳ not done | — | no implementation before |
| 8 | TOC: implement installer in primebrick-v3 workspace | ⏳ not done | — | transcribe plan only |
| 9 | E2E definitivo: fresh install on GSW-PB-SRV k3s + Docker suite, bricks connect | ⏳ not done | — | real stack, prova del 9 |

---

## Decisions already taken by Michael (2026-12-24)
- Infra prima dei brick; guided terminal installer; per-piece on/off, default ON.
- Default: we provide everything, one-shot; single-point-of-failure declared.
- Bun, compiled binary (no Bun install on target); bootstrap download script.
- Targets v1: k3s/k8s + Docker hosted suite; managed cloud = BYO infra.
- Home: primebrick-v3 workspace for now.

## Open TIC questions (verify empirically, never in TOC)
- Canonical infra definition post-be-v3: images/versions/ports/volumes from microservices+Lancelot.
- Casdoor/Redis/Seaweed exact prod images + persistence + healthchecks.
- Credential generation + storage (file perms, secret manager, rotation).
- BYO verification probes per piece (PG, NATS, S3, Redis, Casdoor, ClamAV).
- Upgrade/re-run idempotency: installer run twice must not destroy data.

---

> **Lifecycle rules**: plans live here; only fully-done plans move to
> `COMPLETED/` (one-way archive — nothing inside is ever revisited).
> Drift (unresolved tasks/notes) MUST be re-homed to an open plan before
> archiving. See `PLAN-CONVENTIONS.md` — it is the normative doc.

## TIC approfondimento 2026-12-24 (Michael)
- Ordine nascita (correzione Michael 2026-12-24): INFRA tutta pronta e verificata prima, poi brick con Lancelot PRIMO dei brick. Nessun brick parte senza infra pronta, altrimenti tutti riavviati al primo avvio.
- Service discovery standard: k8s inietta env <SVC>_SERVICE_HOST/PORT in ogni pod + DNS <svc>.<ns>.svc.cluster.local; Docker Compose DNS per nome servizio. Quindi endpoint infra sono nomi stabili noti a priori (postgres, nats, redis, seaweed, casdoor): non serve iniettare URL via env (vietato da env-policy), basta registrarli come config seed con nomi canonici; solo DATABASE_URL resta env. BYO: utente fornisce host reali, installer li registra in config.
- Journal/ledger: approfondire, non riassumere: ogni probe TIC con comando, output, verdict, file:line.
- Versioni prod: Muse propone tabella, Michael approva in TIC.

## TIC probe 2026-12-24 21:58 CET (Michael: procedi fino a prima di 5)
1. Binario Bun: `bun build --compile` ok in VM (bun 1.4.4), binario 105M, gira `primebrick-installer probe ok linux x64`. Probe su Debian GSW-PB-SRV BLOCCATO: macchina non risponde (Wi-Fi). Da ripetere a macchina viva.
2. Baseline compose Lancelot: 264 righe, healthcheck su postgres/casdoor/nats/redis/seaweed, depends_on casdoor->postgres, seaweed command server+filer+s3, redis AOF, nats -js.
3. Patch SQL per brick (db-meta/patches): lancelot 124, avalon 60, chancellor 4, herald 59, kay 24, nimue 42, galahad 13, bedivere 7, blaise 8, crm 66. Seed config inclusi nelle patch (es. avalon seed_storage_config, seed_storage_seaweedfs_dev_secret).
4. Cerimonia proposta: rileva engine -> domande on/off default ON -> installa/fornisci con verifica -> infra pronta -> Lancelot primo -> brick con patch al boot -> smoke.
5. TOC: NON ancora, attende Michael.

## TIC mentre Debian va e viene (2026-12-24 22:04 CET)
- Compose baseline letto integralmente: volumi primebrick_pg18_data, primebrick_casdoor_data, primebrick_nats_data, primebrick_redis_data, primebrick_seaweedfs_data; healthcheck pg_isready, casdoor OIDC well-known, nats /varz, redis PING, seaweed /healthz; depends_on service_healthy; rete primebrick-infra-net; waker restart unless-stopped, avscan restart no.
- Motore migrazioni SDK: src/microservice/db-migration-step.ts + create-microservice.ts.
- Binario Windows: bun build --compile --target=bun-windows-x64 ok, 110M. Trasferimento su GSW-PREDATOR caduto (lost connection), da ripetere.

## TIC question flow INFRA approved 2026-12-25 (Michael, screen by screen)
- Scope now: installer INFRA only, exit 0 after INFRA. Bricks added later; bricks are core, no ON/OFF questions; if already installed, low-level admin utilities (reinstall, restart, repair).
- Tool is re-runnable and idempotent: on re-run, if INFRA exists ask "Review INFRA / Go to bricks"; skipping the INFRA survey makes fix-and-test cycles fast.
- Survey first, zero changes until confirm. Confirm = SAVE. Execution is a separate command (`primebrick-installer run`), never confirm-and-run.
- TUI in EN, standard libraries, inert preview first. ASCII logo with FE gradient direction (diagonal top-left to bottom-right, #38bdf8 -> #818cf8), version, author, https://primebrick.dev. Green ticks, red crosses, colored info, no grey squares. Real progress bars where measurable, spinners only where not.
- Detection, never asked: engine (k3s/k8s or Docker/Compose), StorageClasses found, existing INFRA. Missing engine = guided stop.
- Every answered question stays visible as a green tick trace above the current question, like the detection lines. One question at a time; subordinate choices open immediately under their answer, never as a new question; subordinate inputs one at a time.
- Q1 Namespaces: "Namespaces primebrick-infra and primebrick-services do not exist. Create them?" Answers: (1) Yes, create them (default) — recorded, created at run time, first action, missing permissions = stop; (2) Reuse existing namespaces — subordinate list of existing namespaces, INFRA first then services, one at a time; (3) Different names — subordinate name inputs, INFRA first then services, one at a time, validated.
- Q2 INFRA pieces ON/OFF, default all ON: PostgreSQL, NATS, Redis, SeaweedFS, Casdoor, ClamAV. ON = installer installs it, pinned prod version, persistent volume, healthcheck, generated credentials. OFF = BYO: subordinate inputs one at a time (PostgreSQL: host, port, database, user, password; per-piece fields for the others), connection verified immediately in survey, failure = stop or turn it ON; at run time the piece is not installed, real endpoint registered as config seed, credentials stored as cluster Secrets. ClamAV OFF = scan disabled (`scan_l3_clamav_enabled` off), no avscan/waker, no BYO host.
- Q3 Storage: three answers, explained simply. (1) Use detected tiers (names in parentheses, e.g. primebrick-fast + local-path); (2) Use default storage (default StorageClass name in parentheses, e.g. local-path); (3) Show me the options — subordinate per piece, one piece at a time, only ON pieces, each piece has its own storage, no packages. No StorageClass and no cluster default = stop.
- No separate credentials question: installed pieces get generated credentials stored as cluster Secrets, declared as a tick line; BYO credentials come from Q2 subordinates.
- Auto path: user who knows nothing presses Enter through every default to confirm-and-save. Zero configuration.
- Screenshots: one screen per choice, consequence of each answer shown, always provided without being asked.
- Execution NOT started: implementation waits for Michael TOC word; run together step by step with screenshots.

## NAMESPACE CONVENTION — decisione Michael 2026-12-30

UAT simula produzione: Docker e k8s stessa convenzione, bella e chiara, niente mapping.
Modifiche Docker NON le fa Muse: le fa fare Michael a qualcun altro. Muse: solo installer.

| Oggi (Docker) | Nuovo nome | Cosa ci sta |
|---|---|---|
| prime-infra | primebrick-infra | PostgreSQL, NATS, Redis, SeaweedFS, Ory |
| prime-bricks | primebrick-services | Brick UAT, nome nudo |
| prime-bricks-dev | primebrick-services-dev | Brick dev <brick>-<slug> |
| prime-bricks-specs | primebrick-services-specs | Spec/test |
| prime-infra-observability | primebrick-observability | GlitchTip, OpenObserve, Wazuh |
| — nuovo | primebrick-hosting | Frontend |
| — nuovo | primebrick-hosting-dev | Frontend dev |

Residui (scan, avscan, ory, temp) ricadono nei gruppi sopra.
In k8s/Debian produzione: solo primebrick-infra, primebrick-services,
primebrick-observability, primebrick-hosting. Niente -dev, niente -specs.

## Checks BYO PostgreSQL — decisione Michael 2026-12-30 sera
- RED reale su Debian/tmux: dopo BYO PostgreSQL + Create a new database +
  `pb_installer_test`, Checks diceva `PostgreSQL: your own, host=...:5433`:
  database selezionato invisibile. Verifica diretta: database NON creato
  in survey, solo `Database` + `CreateDatabase=true` registrati; creazione
  al run, ancora inerte.
- Regola Michael: `your own` nei Checks non serve più; forma sensata come
  pattern già approvato (etichette bianche, valori verdi, `chiave=valore`):
  `PostgreSQL: host=<host:porta>, database=<selezionato> (new)` — `(new)`
  solo se da creare. Stesso pattern BYO: `host=...` più risorsa selezionata
  quando esiste (`database=`, `bucket=`).
- Fix in `installer/src/index.ts` (renderChecks + modulesSection), bundle
  ricostruito e caricato su Debian, journey reale rifatta fino a NATS
  modulo 2 of 6. GREEN screenshot reale:
  `workspace/primebrick/installer-shots-2026-12-30/postgres-byo-checks-database-new.png`
  — Checks: `host=100.119.98.96:5433, database=pb_installer_test (new)`.
- Stato: fermo su NATS, in attesa giudizio Michael. Se sì: commit+push su
  `feature/installer-turn-rules`, niente finish/release senza sua parola.
  Approvato da Michael 2026-12-30 sera ("funziona, è bella"), commit
  `a2fbe4e2` pushato. Niente screenshot quando Michael è in diretta sul
  terminale: spreco token, guarda lui live.

## Errore connessione BYO — test plain + password sbagliata 2026-12-30 sera
- RED reale: plain + password sbagliata → errore corretto
  `Username or password not correct`, ma Back tornava alla selezione SSL e
  da lì riprovava con le stesse credenziali: loop bloccato, user/password
  non più correggibili (segnalato da Michael in diretta). Inoltre password
  già inserita rivista IN CHIARO nel campo al rientro (placeholder =
  valore salvato, mascherato solo il digitato).
- Regola Michael: Back dall'errore credenziali torna a User, poi Password,
  poi SSL. Esteso sensato: errore TLS → selezione sicurezza; server
  irraggiungibile → Host; bucket → Bucket. Password salvata sempre
  mascherata a pallini, mai in chiaro.
- Fix `installer/src/index.ts`: routing Back per tipo di errore +
  `initial` separato dal placeholder in textInWindow (mascherato se secret,
  Backspace lo cancella). Bundle su Debian, journey reale rifatta: plain +
  password sbagliata → errore → Back → campo User precompilato → Password
  a pallini. GREEN live, fermo lì in attesa giudizio Michael; se sì
  commit+push su `feature/installer-turn-rules`, niente finish/release.
  Approvato da Michael ("Perfetto"), commit `912ac37a` pushato.
- Matrice PostgreSQL BYO al 2026-12-30 sera: require-senza-verifica +
  password giusta = success/lista DB/Create new/Checks ✔; plain + password
  sbagliata = error window + Back a User ✔; verify-full = error window
  TLS handshake/certificato non trusted (self-signed proxy, confermato
  diretto Bun SQL `self signed certificate`) + Back a selezione SSL ✔
  (primo tentativo aveva dato auth error, rifatto identico ha dato TLS:
  anomalia non riprodotta, da tenere d'occhio). Completata poi in diretta:
  host irraggiungibile = `Could not reach... Connection failed` + Back a
  Host ✔; plain + password giusta = connected + lista database vera ✔.
  Matrice PostgreSQL BYO chiusa, fermo sulla scelta database.
- Checks PostgreSQL, decisione Michael 2026-12-30 sera: la riga deve dire
  la scelta TLS prima dell'host, chiave `encrypt`, valori `trusted`
  (verify-full/CA), `untrusted` (require senza verifica), `none` (plain).
  Forma: `PostgreSQL: encrypt=none, host=..., database=primebrick`.
  Implementata e vista live in plain su NATS modulo 2 of 6; in attesa
  giudizio Michael, poi commit+push su `feature/installer-turn-rules`.
  Visto live anche `encrypt=untrusted` (require senza verifica, database
  primebrick). `encrypt=trusted` NON ancora mostrabile: verify-full fallisce
  TLS nel check prima della domanda CA (la domanda CA esiste solo nel
  censimento database, irraggiungibile con self-signed), e il certificato
  proxy è CN=primebrick-dmz-proxy senza SAN, quindi con CA e host IP dà
  hostname mismatch (verificato diretto Bun). Fix da approvare: errore TLS
  in verify-full → domanda path CA PEM → retry check con CA; per il test
  live serve hostname primebrick-dmz-proxy risolto verso il proxy.
  Michael 2026-12-30 sera: non serve ora, sappiamo che va fatto, Postgres
  chiuso così; commit `b77f2e8e` pushato. Passaggio a NATS: prima capire
  insieme path/TLS/mTLS/password e outcome, aspettare sua parola, niente
  mondo nuovo in quarta.
- NATS stato censito 2026-12-30 sera: BYO Host/Port, security attuale
  `none` (no auth, default), `auth` (user/password plain), `tls-auth`
  (TLS rejectUnauthorized=false, quindi untrusted, + user/password).
  Mancano TLS trusted/CA, TLS senza auth, mTLS client cert, token/nkey.
  Check attuale: INFO + CONNECT + PING/PONG; NON verifica JetStream
  abilitato. Lab reale: NATS 2.14.3 `-js` senza auth/TLS, proxy Tailscale
  4223 plain, INFO jetstream=true; TLS verso lab fallisce wrong version.
  Checks BYO NATS oggi solo host, niente encrypt/auth. Back da auth error
  oggi cade su Host (User non è nei byoFields), da correggere verso
  security/credenziali come Postgres. Decisione Michael 2026-12-30 sera:
  per adesso solo i tre path attuali — plain, autorizzato user/password,
  TLS autorizzato user/password. Niente trusted/mTLS/token per ora.
  Decisioni ancora aperte: forma Checks encrypt/auth, errore JetStream
  non abilitato, lab usa-e-getta auth/TLS per success path.
  Michael conferma tutto: Checks `encrypt=..., auth=..., host=...`,
  JetStream non abilitato blocca con errore, NATS usa-e-getta sulla Debian
  quando serve per le prove, un passo alla volta, concetto: fai.
  Dottrina ribadita: JetStream non è caratteristica separata/opzionale,
  è parte della verifica di connessione NATS — connesso senza JetStream
  non è connesso per PrimeBrick, il sistema non sta in piedi senza.
  Container S3 TLS test lasciato lì per il modulo S3; NATS usa-e-getta
  sono processi Debian da buttare a fine matrice.
  Matrice NATS verificata live: plain lab reale success
  encrypt=none/auth=none; TLS verso plain error + Back security;
  unreachable + Back Host; non-NATS (SSH) + Back Host; auth password
  sbagliata error + Back security + password mascherata; auth giusta
  success encrypt=none/auth=password. Restano TLS success e no-JetStream.
  Chiusura matrice NATS 2026-12-30 sera: no-JetStream blocca con errore
  dedicato (JetStream parte della connessione, attivazione solo admin
  server, nessuna chiamata remota; verificato Invalid Publish Subject su
  $JS.API). TLS success inizialmente FALLITO: bug vero trovato dalla
  matrice — il check apriva TLS dal byte zero, NATS invece manda INFO
  plain e poi upgrade TLS. Fix in natsCheck (plain INFO → tls_required →
  upgrade → CONNECT/PING), ritestato live: encrypt=untrusted,
  auth=password, host 127.0.0.1:4225, spunta verde. Processi NATS
  usa-e-getta e file /tmp rimossi, porte libere verificate. NATS chiuso.
- Redis matrice chiusa 2026-12-30 sera: dottrina solo TLS (plain non
  supportato), path tls-password default / tls senza password not
  recommended; trusted/mTLS/ACL non esistono. Fix: verdict tls/noauth/
  notredis dedicati (prima TLS verso plain lab dava unreachable generico),
  Checks encrypt=untrusted auth=password|none, password vecchia non più
  mandata se security=tls. Verificato live: TLS verso plain lab error +
  Back security; wrongpass + Back security + mascherata; success
  auth=password; NOAUTH dedicato (prova anche stale-password fix);
  success auth=none; unreachable + Back Host; notredis (k8s API TLS) +
  Back Host. Pod usa-e-getta Debian redis-tls-pass/nopass-test + secret
  rimossi, porte libere. Nota: esiste già svc redis-tls-test NodePort
  31698 da 4 giorni, non toccato. Prossimo modulo S3 (pod s3-tls-test
  esistente da sfruttare).
- S3 chiusura matrice 2026-12-30 sera: S3 era già stato testato il
  pomeriggio (naming, HTTPS forzato, errore TLS vs plain Traefik
  passthrough, security due vie untrusted visto, SigV4 HEAD wrong-creds e
  credenziali reali accettate, schermata Connected nata qui; S3 TLS vero
  sul Windows dual plain+HTTPS self-signed, pod Debian s3-tls-test è
  bersaglio plain). Chiusi ora live: secret key già mascherata (buco
  inesistente), Checks encrypt=untrusted|trusted, verdict nots3 dedicato,
  success su Seaweed TLS usa-e-getta Debian, bucket inesistente + Back
  Bucket, credenziali sbagliate + Back Access key, unreachable + Back
  Endpoint, nots3 (k8s API) + Back Endpoint. Pod/secret usa-e-getta
  rimossi. Aperti dichiarati: https-verify CA mai provata e nessuna
  domanda path CA (come PostgreSQL), region SigV4 fissa us-east-1,
  supplied/change-storage solo schermate (run inerte). Svc orfano
  redis-tls-test buttato su parola Michael. Prossimo Casdoor modulo 5/6
  (direzione Ory già decisa, installer non allineato).
- PAUSA Michael 2026-12-30 18:34: installer fermo su Casdoor modulo 5/6
  in tmux Debian, PG/NATS/Redis/S3 chiusi e committati (ultimo
  211efdba). Aperto da decidere alla ripresa: prova compatibilità BYO S3
  con storage terzo non-Seaweed — MinIO immagine community rimossa
  (Docker Hub e Quay accesso negato, verificato), candidati Garage o
  RustFS in TLS usa-e-getta Debian, scelta di Michael. Poi Casdoor/Ory
  e ClamAV. Niente finish/merge/release.
- Compatibilità BYO S3 terzo verificata 2026-12-30 sera su parola
  Michael (tutti e tre, matrice completa: ok/credenziali sbagliate/
  bucket inesistente/irraggiungibile/non-S3): RustFS TLS nativo
  200/403/404; Garage v2.1.0 200/403/404 ma niente TLS nativo, serve
  reverse proxy TLS davanti (testato con proxy usa-e-getta); LocalStack
  community 3.8.1 (la latest chiede licenza) 200/404 ma credenziali
  sbagliate accettate 200, limite simulazione. Garage/RustFS buttati;
  LocalStack tenuto spento su Debian, namespace localstack-test,
  deployment replicas=0, da riaccendere per test futuri anche non-S3.

## Floci giro di boa S3 — 2026-12-30 sera (ordine Michael)

- LocalStack BUTTATO su ordine Michael (namespace cancellato, verificato
  NotFound): supersede "tenuto spento" qui sopra. Emulatori cloud di
  casa = famiglia Floci (AWS/Azure/GCP/Oracle, MIT, niente token),
  approvata da Michael 2026-12-30. AliCloud/Heroku/Supabase/Serverless
  NON emulati da Floci; Alibaba OSS parla S3-compatibile nativo.
- Quattro varianti montate in k3s Debian, namespace `floci-test`,
  hostNetwork porte 4566/4577/4588/4599, poi scalate a replicas=0
  (tenute, spente). Versioni osservate: floci-az 0.20.0, floci-gcp
  0.16.0, floci-oci 0.9.1.
- Matrice SigV4 HEAD (modello installer, script usa-e-getta, NON TUI):
  AWS create/head/missing 200/200/404; GCP bucket creato via API
  nativa GCS poi HEAD S3 200, missing 404 (create S3 405); Oracle
  bucket creato via API nativa OCI, HEAD S3 200 solo con Host
  compat `floci-local.compat.objectstorage.us-ashburn-1.oraclecloud.com`,
  missing 404; Azure Blob container nativo 201/200, richieste S3
  rifiutate 501 (conferma: Blob non parla S3, adapter = piano
  `avalon-azure-blob-storage-compatibility.md`).
- Limite comune emulatori: credenziali sbagliate ACCETTATE (200) su
  AWS, GCP e Oracle, come LocalStack. Il verdict auth dell'installer
  resta provato su SeaweedFS/RustFS/Garage veri, non sugli emulatori.

### Resumable setup file — implemented 2026-12-31

- `primebrick-installer-setup.json` created at start; every answer
  saved immediately (step, question, answer), secrets base64
  obfuscated (not encryption).
- Reopen: Resume replays saved answers to first unanswered question;
  Back re-asks with saved value prefilled and updates the file.
- Start over deletes the file; `primebrick-installer reset` too.
- Confirm screen only sets `confirmed: true`; answers already saved.
- Verified live Debian: interrupt after module 2, resume lands on
  module 3.

### Code organization analysis + refactor proposal — 2026-12-31 (proposal only)

Empirical census of installer/src/index.ts: 1351 lines, one file.
main() alone ~830 lines (519-end) containing namespaces, storage,
all six modules, identity paths, confirm. 24 selectInWindow calls,
10 textInWindow, 60 renderChecks mentions, 54 __back branches,
40 any/as any, longest line 1346 chars (modulesSection Checks
suffix mega-ternary), 20 piece.id === special cases, 48 byo[...]
accesses. Dialog primitives exist (select/text/multiselect/
working/connected) but every call site hand-builds title, body,
options, header and headerDone closures: that is the copy-paste
Michael sensed. Checks rendering is systemic (good); question
construction is not. State is loose variables + byo string maps,
which is also why resume keys on question text.

Proposal, before Phase 2 bricks (which would double main()):
1. Split files: tui.ts (dialog primitives + Checks renderer),
   setup.ts (setup file, answers, resume/reset), checks.ts
   (connection checks), modules/*.ts (one file per module with
   declarative definition: options, subordinate questions, check,
   error map, Checks line), steps.ts (namespaces/storage/confirm),
   index.ts (orchestration only, target <200 lines).
2. Declarative module definition + one generic runner: adding a
   brick in Phase 2 becomes data, not another 150-line block.
3. Typed answers per module instead of byo string maps; resume
   keyed by stable step id, not question wording.
4. Expected: same behavior, main() 830 -> ~150 lines, module block
   ~120 -> ~40 declarative lines each. Risk: regression in Back/
   resume paths; mitigate by re-running live matrices per module
   after refactor, before Phase 2.
Decision pending Michael. No refactor done.

### Refactor decision — 2026-12-31 (Michael)
Build the installer engine in totally new files. The current
installer/src/index.ts is gold: do not touch a comma of it.
Copy/paste/reorganize into new files only; prove the new entry
live before any swap. Swap only on Michael's word.

Engine shape (Michael, 2026-12-31): reusable, easy to develop.
At most five heavy files, none over ~200 lines. The whole
installer journey is declared as one JSON/object: steps, questions,
options, subordinates, probes, error maps, Checks lines. From
that object alone the engine rebuilds every screen step by step.
No copy-paste per question. Content / engine state machine /
rendering / input are separate layers.

Engine organization decided together (Michael, 2026-12-31): five
heavy files under 200 lines + thin entry. The journey is an object
encoded in code, compiled into the binary, never an external JSON
file someone could edit: steps, questions, encoded answers,
subordinates, probes, error maps, Checks lines. Engine = state
machine over that object; render = pure window/Checks drawing;
input = keys to events; probes = real connection checks.
Original installer/src/index.ts untouched until parity is judged
and Michael gives the swap word.

Engine parity pass (2026-12-31, autonomous on Michael's word):
regressions fixed in src-next only (BYO field Back start, gate
re-run clack parity, text done-header Checks, security Back,
PG census error Back, Q1 stray Back). Driven live: supplied,
all-in-one, reuse/rename, storage pick/create-path/change,
Identity A/B/C happy+fail, BYO unreachable errors + Back for
PG/NATS/Redis/S3, PG census pick/create, exit/resume/reset,
gate re-run. Residual: BYO real success NATS/Redis/S3 and
auth/tls verdicts not exercised live; SAML metadata URL, SCIM
Yes, CA verify-full, Docker engine, fatal screens, Review
INFRA not driven. Original index.ts untouched (md5 verified).
Swap to src-next only on Michael's word.

Drift closed live (2026-12-31): NATS/Redis/S3 BYO happy+fail,
Identity B metadata URL + SCIM Yes, fatal, Review INFRA all
PASS in primebrick-services-specs, cleaned. Windows real
Docker Desktop: kubectl client without context shadowed
Docker (same bug in original); src-next detect now requires
a current kubectl context, Docker 29.10.2 detected live on
GSW-PREDATOR, screenshot taken. Wording drift: namespaces
question still says k3s under Docker.

Engine choice (2026-12-31, Michael): detect all candidates
(k3s, kubernetes kubectl+context deduped against local k3s
API, docker binary+daemon); >1 asks choice before namespaces,
priority winner preselected, recorded/resumed in setup;
1 = no question, 0 = fatal. Namespaces/modules wording
engine-aware (Docker groups). Live Debian: k3s+Docker choice,
Docker path, resume replay, k3s path all verified; Docker
stopped/disabled after.

Swap (2026-12-31, Michael's word): src-next engine is now
installer/src/ (engine/journey/probes/render/setup/index).
Original monolith removed from tree, preserved in git history.

Phase 2 decisions (Michael, 2026-12-31):
- All bricks core except CRM; CRM is NOT in the installer.
  No non-core brick is in the installer. Core: no ON/OFF,
  no uninstall; already installed => REINSTALL only
  (drop and recreate containers).
- Vertical questions defined brick by brick together.
- No min/max instances. Installer asks: can it go to
  zero instances, and awake time before sleeping.
- Order by intra-dependencies, empirical, no assumptions:
  Lancelot first, Chancellor central, Galahad/KMS may be
  required to start at all - verify.
- Common infra deps (NATS, PG, Redis, KMS) serve ALL bricks:
  do not repeat per brick; explain once in Checks if needed.
  Per brick declare only non-mandatory deps (e.g. S3 only
  Avalon, Ory stack only Lancelot and maybe Kay).
- Plan updated every turn as transcript (doctrine).
- Lancelot ALWAYS first (Michael, 2026-12-31): Galahad
  without service registry can do nothing, and nothing
  works until the frontend is reachable. Ceremony after
  Lancelot/FE reachable; bricks needing required secrets
  complete boot after ceremony.
