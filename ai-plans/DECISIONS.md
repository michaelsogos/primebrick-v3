# DECISIONS — indice delle decisioni ratificate

> Una riga per decisione: tema per parole-chiave, verdetto, puntatore.
> L'agente la aggiorna nel dovere di ledger ad ogni ratifica utente.
> Iniettata ad ogni turno — la memoria decade, questo file no.
> Formato: `- [data] **parole-chiave tema** — verdetto → puntatore`

## Piattaforma / architettura

- [2026-12-21] **docker-dev os-dependent lib, install, node_modules** — sviluppo in docker per simulare la produzione perché le lib sono os-dependent; install solo in-container; node_modules dev = shadow linux-native volume, host mai consumato → `primebrick-us-v3/docs/dev-guide/docker-images.mdx`, `dev-stack.mjs:291-299`
- [2026-12-21] **docker images pins** — fleet oven/bun:1.5.0-alpine digest-pin, buildbox node:24-bookworm-slim (Debian 12); upgrade in una sola mozione nei tre homes → `docker-images.mdx` contratto integrale
- [2026-12-16] **comunicazione** — spiegazioni in chat mai nei piani, next-step prima, tecnico preciso zero metafore → `global_rules.md`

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
- [2026-12-23] **enforcement doc-first** — gate PreToolUse + indice decisioni + domande receipt-bearing: ratificati tutti e tre ("proviamo") → `.devin/hooks/`

## Metodo / workflow

- [2026-12-16] **doc prima codice poi piano sempre** — "devi rifare lo stesso giro SEMPRE" — mai dalla memoria → ratifica verbatim utente
- [2026-12-21] **commit ogni turno** — "voglio vedere aggiornamenti al piano e commit ad ogni turno" → ratifica verbatim
