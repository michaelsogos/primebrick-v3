# DECISIONS — indice delle decisioni ratificate

> Una riga per decisione: tema per parole-chiave, verdetto, puntatore.
> L'agente la aggiorna nel dovere di ledger ad ogni ratifica utente.
> Iniettata ad ogni turno — la memoria decade, questo file no.
> Formato: `- [data] **parole-chiave tema** — verdetto → puntatore`

## Piattaforma / architettura

- [2026-12-21] **docker-dev os-dependent lib, install, node_modules** — sviluppo in docker per simulare la produzione perché le lib sono os-dependent; install solo in-container; node_modules dev = shadow linux-native volume, host mai consumato → `primebrick-us-v3/docs/dev-guide/docker-images.mdx`, `dev-stack.mjs:291-299`
- [2026-12-21] **docker images pins** — fleet oven/bun:1.5.0-alpine digest-pin, buildbox node:24-bookworm-slim (Debian 12); upgrade in una sola mozione nei tre homes → `docker-images.mdx` contratto integrale
- [2026-12-16] **comunicazione** — spiegazioni in chat mai nei piani, next-step prima, tecnico preciso zero metafore → `global_rules.md`
- [2026-12-30] **iam-ory python zero-impact + D1+D2 realignment** — bricks IdP-agnostici per costruzione (R-IAM-5): mai token utente a valle di lancelot; ratificati D1 (port py grammatica machine:<uuid>) e D2 (chiusura buco org_uuid/team_uuids serialization py) — bug produzione silenzioso: TEAM_* sempre false nei brick py → `py-oidc-contract-realignment.md`

## Campagna compliance / document-generation

- [2026-12-22] **R.1 download semantics** — default: file inviati VIA MAIL sempre, la mail contiene LINK alla pagina autenticata (MAI download bearer anonimo); admin config può: allegato in mail, oppure download immediato frontend. Dal più sicuro al meno sicuro → `arch-compliance-center-document-generation.md` Parte A
- [2026-12-22] **R.2 endpoint security** — fuori perimetro: "il nostro compito è dare una soluzione perfetta e non fare endpoint security" → piano Parte A
- [2026-12-22] **R.3 dominio entità** — generation-log entity è dominio Blaise proprio — MAI save cross-domain via trigger → piano Parte A
- [2026-12-22] **R.10 visione zero-instance** — ogni brick tranne lancelot elegibile a dormire e svegliarsi on-demand; abilita risparmio costi macchine accese solo quando serve → piano Parte C0
- [2026-12-22] **misura wake protocollo** — DA DOWN A UP (container installato, solo spento), istanze proprie mai lo stack condiviso, mattoni veri mai avscan; misura finale TTFT spetta all'utente su pagina reale → piano Parte C0
- [2026-12-22] **Blaise boilerplate** — nuovo brick copiato da `primebrick-us-v3/boilerplate/`, mai da zero → `boilerplate/README.md`, `docs/dev-guide/adding-a-service.mdx`
- [2026-12-22] **ordine documenti** — prima registro GDPR per l'authority (PoC del machinery), VPAT già esiste e va solo posizionato alla fine → piano
- [2026-12-23] **browser-pdf da buttare** — la preview html2pdf browser-era nacque senza disco persistenza: è da buttare; documento deve essere AVUTO non solo visto; generazione server-side + deposito S3 → piano Parte C0
- [2026-12-23] **Blaise unico brick rendering** — "non mi puoi proporre un altro brick, è lui il brick": niente sidecar renderer; long-running, spegne dopo 5 minuti, warmup automatico → piano Parte C0
- [2026-12-23] **motore PDF = Typst** — path T ratificato: template in markup typst (loop nativi, no Handlebars), `@myriaddreamin/typst-ts-node-compiler` stabile pinnata 0.7.0, PDF/A+UA tagged di default, dentro Blaise in Bun, mai chromium → piano Parte C0, probe `temp/pdf-stack-probe`
- [2026-12-23] **DOTTRINA FILE — contenuti pesanti in S3** — verbatim: "se è un file trattalo come fai e segnati il percorso! tutto qui!" — contenuto pesante (sorgenti template, corpi mail, PDF generati) vive in object storage S3/avalon; la riga PG dell'entità resta e porta il file id/path come traccia. Vale per TUTTO, non caso per caso — herald incluso → `avalon/src/domain/entities/object_entity.ts` (entity_table/entity_uuid backreference già progettato)
- [2026-12-23] **audit trail ovunque** — non optional: c'è comunque per le entity di entrambi i servizi (herald E blaise) — verbatim: "audit trail dovrebbe esserci cmq per entrambi i services!!!" → `@AuditTrail()` dal-pg
- [2026-12-23] **retention infinita ammessa** — retention può essere portata a zero consapevolmente (mai purge); file senza retention DEVONO essere segnalati in UI — machinery legal_hold esiste già → nota in `feature-drive-file-explorer.md`
- [2026-12-23] **enforcement doc-first** — gate PreToolUse + indice decisioni + domande receipt-bearing: ratificati tutti e tre ("proviamo") → `.devin/hooks/`
- [2026-12-23] **DOTTRINA DRIVE — UN SOLO DISCO PER BRICK** — come un solo disco utente/org/public: UN namespace per brick, codice `protected-<service>` (ratificato verbatim: protected-herald/protected-blaise). `templates` e' una FOLDER dentro, non un namespace. Mai un drive per scopo. Template ne' pubblici ne' privati: sono DEL BRICK, editing solo via page del brick, colonna `owning_module` gia' in namespace_entity → `arch-compliance-center-document-generation.md` Parte C0
- [2026-12-23] **template registration ARCH** — i template sono artifact di build come le decl dei trigger ma sono FILE VERI: il brick al boot si registra (service.register) E deposita i template in avalon nel suo drive autogestito. Stessa meccanica del FE upload, entry point diverso: BRICK START → REGISTER → LANCELOT API GW → AVALON MULTIPART → piano Parte C0
- [2026-12-23] **PDF generati = user-context write (b)** — i documenti interpolati finiscono nel drive personale dell'utente in cartella "Downloads" dentro "I Miei File". La logica e' universale non specifica: RBAC endpoint modulo (barriera 1, il drive personale e' default ma rimovibile via RBAC) + ACL (barriera 2, owner passa per definizione) → piano Parte C0
- [2026-12-23] **due artefatti distinti** — TEMPLATE PURO (module drive, brick-owned) vs DOCUMENTO interpolato (user drive Downloads). Mai confonderli → piano Parte C0
- [2026-12-23] **nice-to-have download dialog** — in fondo a tutto: dialog per scegliere il percorso destinazione download invece di Downloads default. Feature futura dopo tutto il resto, NON PERDERLA → piano backlog
- [2026-12-23] **rebate sync/async caso-per-caso** — ratificato "MI SEMBRA CORRETTO": SYNC dove un umano o un boot attende (template registration boot, edit-save dalla page), ASYNC dove la pipeline e' gia' asincrona (deposito PDF generati dentro il flusso Blaise). Meccanica multipart identica ovunque → piano Parte C0

## Campagna security / detection / breach-response

- [2026-12-23] **export alerting >250 SÌ, tetto righe MAI** — alerting per esportazioni superiori a 250 record nel sistema alerting/monitoring insieme a compliance e conformity; IL TETTO DI RIGHE ASSOLUTAMENTE NO — export stream resta unbounded, la risposta è osservabilità → `arch-security-detection-alerting-breach-response.md`
- [2026-12-23] **breach-response workflow GDPR SÌ** — "dobbiamo farlo e capire come, sono d'accordo": workflow incident→notifica autorità 72h Art. 33→comunicazione interessati Art. 34 va costruito → `arch-security-detection-alerting-breach-response.md`
- [2026-12-23] **piani detection separati e collegati** — "metti tutto questo in un nuovo piano, non incidere su quello esistente, teniamoli separati e collegati tra loro": rows 6/7/8/13/17 restano in bruteforce-plan, conformity-center tiene la superficie allarmi, il nuovo piano porta evidenze e scope esecutivo → `arch-security-detection-alerting-breach-response.md` § GENESI
- [2026-12-23] **anomaly taxonomy tipizzata + OTel export standard first-class** — allarmi/log/anomaly detection catalogati PER TIPO (DATA_BREACH esempio: export >250 record), vocabolario chiuso estendibile per aggiunta mai redesign; ESPORTABILI ad APM/SIEM tramite OTel nel formato più standard per security analysis; detection interna ora MA un sistema terzo può prendersi tutta l'analisi downstream se consuma i nostri artefatti — emissione standard-first, il confine è del consumatore non dell'emissione → 'arch-security-detection-alerting-breach-response.md' R-D6
- [2026-12-23] **docs detection DEV+UTENTE mandatarie** — enfasi UTENTE: meccanismi, perché esistono, che problema risolvono end-user, schemi flusso Mermaid, mappatura TUTTE le legislazioni composta dalle analysis-*-readiness; deliverable continuo per ogni pezzo chiuso → 'arch-security-detection-alerting-breach-response.md' R-D7

## Coordinamento lane / isolamento

- [2026-12-23] **isolamento lane fisico, mai interferenza** — verbatim: "digielo nel piano o a lui direttamente, dove lavorare in modo ancora più isolato ! NON POTETE MAI DARVI FASTIDIO" — ogni lane lavora in worktree dedicati propri; MAI operazioni git o misure lunghe in un working tree di un'altra lane; il checkout principale di un repo condiviso non è terra di scrittura per lane terze → `arch-polyglot-csharp-microservices.md` § LANE ISOLATION
- [2026-12-23] **workspace repo: un worktree + un branch per lane** — ogni lane scrive i propri ledger nel workspace SOLO dal proprio worktree sul proprio branch `feature/<lane>-lane`; lettura cross-lane via `git fetch` + `git show origin/<branch>:<path>`, mai checkout; la cs-lane ha aperto `_lanes/cs/primebrick-workspace` su `feature/cs-lane` — le altre lane facciano altrettanto → `arch-polyglot-csharp-microservices.md` § LANE ISOLATION
- [2026-12-23] **temp file solo dentro docker, host mai** — verbatim: "dovete lavorare sul temp file del vostro docker, NON SI USA PIU LA MACCHINA" — script/patch temporanei vivono dentro il container di lane (stdin-pipe o /tmp container), mai sul filesystem host — la regola `d:\git\primebrick\temp\` è superata per le lane containerizzate → `arch-polyglot-csharp-microservices.md` § LANE ISOLATION
- [2026-12-23] **coordinamento tra lane autonomo, mai l'utente come coordinatore** — verbatim: "coordinatevi tra voi — non sono io l'agente coordinatore" — le lane si coordinano scrivendo in DECISIONS.md/piani e leggendo le modifiche notificate a session-start; conflitti di territorio si risolvono tra lane per iscritto, mai chiedendo all'utente meccaniche di coordinamento → ratifica verbatim utente
- [2026-12-23] **trailer commit col nome modello** — formato ratificato: `Generated by Devin ({model_name})` + `Co-Authored-By: Devin [{model_name}]` in ogni commit agente → `primebrick-workspace/AGENTS.md` commit conventions

### 2026-12-23 — cs-lane: polyglot converter reproducibility depends on reference dist/ builds

Lesson measured the hard way during the cs-lane migration (full anatomy in
`arch-polyglot-csharp-microservices.md` lane-migration closeout): the TS-to-C#
converter resolves cross-package types (`@primebrick/core` etc.) through the
reference repos' BUILT `dist/*.d.ts` (package.json `types`/`exports.types` both
point at dist). Any lane or agent running the converter outside the machine
checkouts MUST have the reference repos pnpm-installed AND tsc-built in chain
order (decimal → core → dal-v3 → sdk), or the checker silently degrades
intersection members to `any` and conversion output shrinks with zero error —
verified empirically: a 570-line loss in EntityDecorators.cs with a green
verify (verify measures determinism, never correctness). node_modules/dist are
gitignored — building references never violates their read-only doctrine.

## Cross-lane — containerized lane execution (cs-lane 2026-12-24, user decision D1=b)

Any lane migrating TS/bun test+conversion execution INTO containers hits the
same three measured walls — the cs-lane testbox pattern solves all three
(`primebrick-v3-polyglot-converter/scripts/testbox/`, spec
`spec-post-release-realignment.sh`):

1. **virtiofs re-read wall** — bind-mounted workspaces re-fetch every small
   file from the Windows host at ~460KB/s effective (cache=none): one
   type-graph-loading test measured 178s in-container vs seconds of real CPU.
   Fix: copy the hot READ-ONLY input trees onto exec-enabled tmpfs fresh at
   every container start (80s parallel copy, coherent by construction — no
   cache invalidation exists because no cache persists). Writes to target
   repos stay on the bind (host-coherent).
2. **sibling-container spawning** — tests spawning docker-in-docker need: the
   docker CLI (digest-pinned `COPY --from=docker:27-cli`), the host socket
   bind-mounted, and a path shim rewriting `/ws/...` mount sources to the
   host view (`D:/git/primebrick/...`) — the daemon interprets sources in ITS
   filesystem and accepts Windows-style paths from linux clients (measured).
3. **the traps**: docker `--mount type=tmpfs` defaults to NOEXEC (kills
   `.bin` shims — use legacy `--tmpfs /path:rw,exec,size=`); git-bash MSYS
   converts `/ws/...` and `/tmp/...` arguments into Windows paths on EVERY
   docker invocation (MSYS_NO_PATHCONV=1 prefix or nothing works); a spec
   check asserting absence-of-error-text passes vacuously on infrastructure
   failure (use exit codes / positive evidence).

## Metodo / workflow

- [2026-12-16] **doc prima codice poi piano sempre** — "devi rifare lo stesso giro SEMPRE" — mai dalla memoria → ratifica verbatim utente
- [2026-12-21] **commit ogni turno** — "voglio vedere aggiornamenti al piano e commit ad ogni turno" → ratifica verbatim

## Cross-lane — auth-gateway-identity rs evidence invalid by contract evolution (py-lane 2026-12-30)

The auth-gateway-identity contract evolved 9 → 12 cases in
`primebrick-v3-fabric-spec` branch `feature/py-auth-contract-realignment`
(py-lane, user-ratified D2): org_uuid/team_uuids wire coverage, plus the
deserialize/verify outcome projections gained the two keys
(presence-conditional, positionally exact). The committed rs evidence
predates the evolution — py-lane blanked the rs cells honestly and
de-registered the surface from RS_MEASURED_SURFACES /
RS_MEASURED_CASE_COUNTS in `specs/compliance-matrix.spec.ts` (ratchet
working as designed: blank = unmeasured, never assumed).

**rs-lane action needed at next touch of that lane**: verify whether the
rust serializer carries org_uuid/team_uuids on the wire
(x-user-org-uuid / x-user-team-uuids, TS reference
`sdk/src/auth/auth-user-serializer.ts:27-28`); port if missing; re-measure
against the evolved golden; re-register the surface in the spec tables in
the same commit that lands the fresh matrix cells. route-apikey-auth rs
cells stay valid (contract unchanged since RS-W64 re-extraction).
