# devstack-uat-pilot — security lane pilota ARC (a mano)

> Pilota del nuovo ARC dev-stack (owner architettura: iam-lane, piano
> `arch-devstack-uat-naming.md`). La security lane esegue A MANO la forma
> ratificata e ledgera le misure — la iam-lane legge qui cosa deve
> automatizzare la CLI dev-stack.

## Decisioni utente vincolanti (verbatim, questa sessione)

- naming: container name = brick name. dev `<brick>-<slug>` (es.
  `bedivere-security`), UAT bare `<brick>`. MAI prefisso `primebrick-`.
- gruppo dev UNICO `prime-bricks-dev` per tutti i brick dev di chiunque;
  UAT resta in `prime-bricks`.
- **Decisione A**: service code MAI lane-suffissato — slug solo DNS
  container. Registrazione porta verita' fabric (nome DNS + porta).
- lane morta = muore TUTTO: branch, container, directory di lavoro.
  Verbatim: "le lane sono tue e quando una lane muore muoiono anche le lane".

## BOOTSTRAP MEASUREMENTS (2026-12-27, eseguito a mano, prima corsia)

Sequenza eseguita e misurata — questa e' la procedura che la CLI deve
automatizzare:

1. teardown lane morta: stop+rm container, rm -rf `_lanes/security`,
   `git worktree prune` nei repo parenti. Residui zero verificati.
2. rinascita: 7 worktree su branch `feature/security-lane` nati da
   `origin/develop` (us-v3, sdk, dal-v3, decimal, v3-core, v3-ui,
   workspace). NOTA: tpl e be-v3 NON servono alla costellazione bedivere.
3. `pnpm install` nella workspace di lane con yaml IMMODIFICATO di develop:
   **PASSATA exit 0 in 50.9s, "Scope: all 18 workspace projects"**.
   MISURA CHIAVE: pnpm ignora i pattern che non matchano directory
   fisiche (fe/be/polyglot assenti non errore). La riscrittura manuale
   dello yaml dell'era pre-ARC non serve MAI — bootstrap a deriva zero
   sui file traccianti. I `prepare` buildano tutta la catena libs
   (decimal/core/dal/ui/sdk) — dist presenti per il typegraph.
4. container `bedivere-security`: image `primebrick-bedivere:dev`,
   mount SOLO lane root a path virtiofs byte-identico, network
   primebrick-infra-net, zero porte host, `--restart unless-stopped`,
   env `PRIMEBRICK_ADVERTISE_URL=http://bedivere-security:3011`
   (create-microservice.ts:774 — senza questa cade su service_base_url
   del config, sbagliato per fabric). NO `PRIMEBRICK_LANE` (Decisione A).
5. boot verificato: registered at attempt 1, heartbeat, NATS subs
   (anomaly.report/custody.deposit/partition_maintenance/sequence_revive),
   listening su http://bedivere-security:3011.
6. prova del 9 end-user: registry row
   `bedivere|online|http://bedivere-security:3011|<container-id>`;
   `/health` 200 OK sul nome fabric; entities 401 (auth enforcement vivo);
   hot reload: touch host -> restart container in ~1s (poll 500ms).

## DERIVA INERENTE misurata (NON un difetto — stato generato, muore con la lane)

- `pnpm-lock.yaml` della workspace lane si riscope da solo agli importer
  presenti (meccanico, pnpm lo riscrive). NON si committa MAI: porterebbe
  in develop la cancellazione degli importer delle altre lane.
  E' build-artifact, non sorgente — classificarlo cosi' nella CLI.
- `bedivere/docs/openapi.json` + `docs/user-guide/` si rigenerano al boot
  del brick (docs-chain viva). FATTO CROSS-LANE da riportare: la copia
  committata in develop e' STANTIA — non porta compliance_artifacts ne'
  service_registry_refs che il codice in develop genera. Qualcuno ha
  mergiato entita' senza rigenerare i docs committati. Non territorio di
  questo pilota — segnalato.

## APERTO per iam-lane (cose che la CLI deve decidere/automatizzare)

- bin shim warning `primebrick-db.js.EXE` su Windows host (inerte ma rumoroso).
- warning boot `jobs.ctl.triggers.materialize — no responders` (retry
  pending, il brick resta sano): dipende da chi possiede il jobs controller.
- il lockfile riscoped e' il punto fragile verso develop: la CLI dovrebbe
  enforcement-bloccare il commit di pnpm-lock.yaml dentro lane con
  costellazione parziale, o inventare la forma canonica (es. lockfile lane
  non tracciato). Decisione di design ARC, non improvvisata qui.

## UAT BLAISE — costruita e viva (2026-12-27 sera, pilota a mano)

Prova del 9 end-user: registry `blaise|online|http://blaise:3010|<cid>`,
health fabric `{"ok":true}` con checks db+nats verdi, ZERO mount (read-only
di costruzione), restart unless-stopped, zero porte host, gruppo prime-bricks,
nome nudo. Le UAT restano accese sempre (dottrina utente 2026-12-27:
"le macchine effimere sono le dev, le altre rimangono accese per simulare
la prod — si spengono e si riaccendono ma non rimangono spente").

### Debito develop trovato e riparato (commit lane f18b182)

- check-standards RED in develop su blaise: 2 violazioni ext-json +
  4 i18n-sql-key-ref dal lavoro compliance P5/P7/P8. Fix ext-json meccanica;
  i18n risolta PER DOTTRINA: seed shippato grandfathered per nome
  (i18n_key_ref_exempt) + patch correttiva — MAI editare patch applicate.
- snapshot-entities.json stantio dal commit P6 (colonne mai snapshotate) —
  compare+sign obbligatori; firmato con dev-micha (chiave canonica montata
  RO in buildbox, mai copiata).

### ANOMALIE DI PIATTAFORMA scoperte dal pilota — per iam-lane e arch

1. **Dockerfile template: lo stage runtime production e' IRRAGGIUNGIBILE.**
   Struttura boilerplate/blaise/avalon: runtime UNNAMED prima, dev ULTIMO.
   docker build senza --target costruisce l'ultimo stage = dev (misurato:
   container crash-loopa sul guard WORKSPACE_ROOT). La CI (build-docker.yml)
   non passa target — quindi le immagini "production" pubblicate sono
   dev-shaped, e siccome nulla di production-shaped e' mai stato avviato,
   nessuno se n'e' mai accorto. Inoltre lo stage runtime non ha nome —
   non e' target-abile nemmeno volendo. Fix candidati: rinominare runtime
   (`AS runtime`) + CI passa --target runtime, O invertire l'ordine degli
   stage (dev prima, runtime ultimo=default come la doc gia' crede).
   Decisione arch — territorio iam-lane/template-owner, NON pilota.
2. **virtiofs + symlink pnpm: docker build da contesto host fallisce**
   ("invalid file request" su symlink .pnpm). Workaround misurato e usato:
   tar-stream del contesto creato DENTRO il container (`tar -cf - .` in
   buildbox piped a `docker build -`) — i symlink restano linux-validi,
   mai interpretati dalla vista Windows. La CLI dev-stack deve adottare
   questa forma o buildare il contesto in volume linux-nativo.
3. **.npmrc libc poisoning**: `supported-architectures.libc[]=msvc` non e'
   un valore valido pnpm e avvelenava l'array — linux-x64-gnu mai
   materializzato, typst (unico brick con napi nativi) non caricava in
   buildbox. Fix: glibc+musl dichiarati + `pnpm install --force` per
   ri-materializzare. Committato in lane workspace — fluisce a develop
   al finish. NOTA: serve `--force` — l'install normale short-circuita
   e non rivaluta gli optional.
4. **EACCES rename transitorio** virtiofs nel pnpm deploy — retry passa.
   Rumoroso ma non strutturale.

### Compliance lane — nota di coordinamento scritta

La loro credenza "non possiamo lavorare se c'e' una blaise attiva" e'
risolta DALLA PIATTAFORMA non dallo spegnimento: instance-pin header
`x-pb-instance-pin` forza il traffico di test sulla LORO replica dev;
la UAT resta accesa per dottrina. Il loro blocco vero era un altro:
la build production del loro brick era rotta in develop — ora riparata
qui (commit sopra). Leggano questo piano.

### 2026-12-28 — ticket integrazione DevStack 1.1 (security-lane, verifica per utente)

INTEGRATE DEVELOP eseguito nel workspace lane: merge pulito 518b8eb, pushato. Lockfile sporco
meccanico ripristinato prima del merge (rumore rigenerabile, mai committato — ledgered).
Verifica empirica dello strumento: (1) dispatcher dev-stack.mjs funziona, guida stampata su
comando nudo; (2) spec suite devstack-uat.spec.mjs gira: 13/20 GREEN — i 7 RED sono tutti
B1.<brick> container UAT mancanti (herald nimue chancellor crm avalon bedivere galahad) =
stato del mondo non ancora costruito, NON malfunzionamento dello strumento; verdi: naming,
persistenza, zero-mount, porte, gruppi, registry truth, gateway E1 su 3001; (3) preflight
misurato in azione su start --uat bedivere: rifiuto forte esatto per 1 file sporco nel checkout
macchina us-v3 (herald/licensing-manifest.json — rigenerazione del motore licensing, diff
meccanico overlay:true→false resolution:overlay→declared su caniuse-lite CC-BY-4.0, quasi
certamente residuo dei build herald della iam-lane; la pipeline stessa rigenererebbe e pulirebbe
lo stesso contenuto). Niente toccato, rimedio esatto — lo strumento si comporta come progettato.
GAP misurato: comando `doctor` promesso nella guida ma non implementato in nessun dispatcher.
Debito develop collaterale scoperto: il licensing-manifest committato e' stantio rispetto al
motore corrente (verdetto CC-BY d57e382 integrato, artefatto mai rigenerato in develop).
Decisione utente richiesta sul ripristino del file — options in chat.

### 2026-12-28 — verifica end-to-end completata: la pipeline FUNZIONA e ha diagnosticato fratture reali di develop

Blocco licensing-manifest sparito (checkout macchina pulito — qualcuno lo ha ripristinato).
Run `start --uat bedivere` end-to-end: preflight PASSATO, allineamento immutato, chain cache
intelligente (4/4 librerie saltate — dist allineato al commit), tolleranza per-brick verificata
in azione. Build bedivere FALLITO al gate: 8 violazioni in develop — compliance-actions-route.ts
ext-json x3, anomaly-report/custody-deposit layer-repo-import x2 (architetturali), ConformityPage
ext-json x1, seed avalon_base_url i18n-system x2 (stessa classe riparata su blaise). Tutte nel
lavoro mergiato della compliance lane — che sta GIA' riparando sul suo branch (misurato:
extJsonStringify convertito nel loro worktree, lavoro attivo in corso). Mai interferire:
territorio altrui con riparazione in corso. Bug lane-command ancora non mergiato in develop
(py-lane mid-repair). VERDETTO TICKET: strumento sano e usabile — le fratture sono contenuto
develop in riparazione dai proprietari, non difetti dello strumento.
