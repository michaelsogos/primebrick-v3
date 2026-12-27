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
