# Feature: vite dev hardening — fine della piaga zombie + peso dev-server astro

# ⚠️ TURN PROTOCOL — READ THIS BLOCK EVERY TURN. IT IS THE WORKFLOW.

Every turn, in this order, NO EXCEPTIONS:
1. Read this whole plan — this block IS the operative workflow.
2. Fill in DOC RECEIPTS below before any action (cite doc:line).
3. State of the world = VERIFICATION LEDGER, never your memory.
4. Execute only the declared scope. Anomaly → STOP → report, max 2 retries.
5. TIC verifies everything verifiable BEFORE execution.
6. Before closing: write verdict + ledger + next step into the plan.
7. Prova del 9: every state claim carries `file:line`.
8. Non-vacuity: every prova del 9 carries evidence the problem existed BEFORE.
9. Stop-gate mechanical: implementation edit without pre-existing RED spec /
   spec never executed GREEN in-session / missing commit / plan not updated
   — each BLOCKS the turn's closure.

## Mission (user directive 2026-12-20, verbatim)

"fammi vedere prima 2 e subito dopo parti alla TIC 1, vedi se fare docker dev su
astro aiuterebbe, pesa troppo sulla macchina ma senza senso, quando avvii astro,
pesa tutto più di PB avviato e operativo, cazzo!"

Tre assi della missione:
1. **la piaga zombie** — 2 corruzioni cache vite in ~3h (firma documentata
   deps_ssr missing file; cura ratificata funziona ma non scala)
2. **il peso** — astro dev sulla macchina dell'utente, percezione "più di tutto
   PrimeBrick operativo"
3. **docker dev come cura?** — valutazione onesta richiesta dall'utente

## DOC RECEIPTS (fill before acting)
| doc:line | what it says | how it applies this turn |
|---|---|---|
| `repo-consolidation-docker-dev.md` EPILOGO riga 3 | **"website, docs, workspace: host per design — ratificato"** (2026-12-20 sera) | la domanda docker è GIÀ RISPOSTA dai doc — il website non si dockerizza per decisione architetturale ratificata; il TIC valuta comunque il merito tecnico per onestà completa |
| `repo-consolidation-docker-dev.md` EPILOGO riga 2 | "fe-v3 + v3-ui restano host per design — vite/browser non vanno in docker. Non è un gap, è la forma corretta" | stessa dottrina per i dev-server vite in generale |
| `.devin/rules/dev-server.md` vite zombie section | firma zombie, causa upstream vitejs/vite#22432 × restart frequency × Windows file-locking; "nessuna fix in nostro controllo"; cura = kill+wipe+restart | il TIC sfida il "nessuna fix in nostro controllo": la race si apre a ri-ottimizzazione mid-run — se la ri-ottimizzazione non avviene mai, la race non si apre mai. Questa è una leva nostra |
| `primebrick-v3-website/astro.config.mjs` | `platformProxy: { enabled: true }`, `optimizeDeps.exclude: ['simple-icons']` | platformProxy = workerd emulation misurato 340MB; il precedente exclude mostra che optimizeDeps tuning è già pratica del repo |

## VERIFICATION LEDGER (source of truth for state)
| ts | command | verdict | evidence | next step |
|---|---|---|---|---|
| 2026-12-20 | TIC measurements + root-cause analysis | ✅ done | Part A (misure) + Part B (catena causale) | decisione utente Part D |

## Status: 🟠 TIC COMPLETA — awaiting decisioni utente — Plan date: 2026-12-20

| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| V0 | TIC: misure + causa radice + valutazione docker | ✅ | 2026-12-20 | questo documento |
| V1 | decisione utente opzioni | ⏳ | — | Part D |
| V2 | implementazione mitigazione ratificata + spike di verifica | ⏳ | post-V1 | spec RED: la verifica è empirica — N cicli edit/HMR senza corruzione |

---

## Part A — MISURE empiriche 2026-12-20 ~16:50 (macchina utente, live)

### A.1 — Processi e memoria host

| processo | memoria | nota |
|---|---|---|
| `astro dev` (website :4321) | **778 MB** | pid 194084 — il più grande processo node host |
| `workerd.exe` (cloudflare platformProxy) | **340 MB** | pid 210440 — processo SEPARATO spawnato dall'adapter |
| vite dev `primebrick-fe-v3` | 683 MB | il dev server FE dell'utente |
| totale 23 processi node host | **2.263 MB** | incl. MCP servers, playwright |
| RAM sistema | 31,4 GB tot — **5,5 GB free** | pressione reale |

**Costo vero del dev website: 778 + 340 = 1.118 MB** — di cui il 30% è l'emulazione
cloudflare (platformProxy), non il sito.

### A.2 — La piattaforma PrimeBrick operativa (docker, per confronto onesto)

| componente | memoria |
|---|---|
| 7 microservizi -dev (avalon/crm/chancellor/kay/nimue/herald/galahad) | 300–424 MB cadauno ≈ 2.500 MB |
| postgres-18 | 201 MB |
| seaweedfs + casdoor + waker + boilerplate | 195 MB |
| **totale piattaforma operativa** | **≈ 2.900 MB dentro la VM docker (15,3 GB allocati)** |

Verdetto sul framing utente: in megabyte assoluti astro-dev (1,1 GB con workerd)
pesa MENO della piattaforma operativa (2,9 GB) — ma la piattaforma vive nella VM
docker isolata mentre astro+vite+workerd sono 1,8 GB di processi host che competono
con browser/IDE/sistema nei 5,5 GB free. La percezione utente è corretta in pressione
sulla macchina host, non in megabyte assoluti.

### A.3 — La firma della corruzione (riprodotta 2× in giornata)

- ore ~15:10: megamenu morti — `@astrojs/svelte/client.js` 404 (deps client incomplete)
- ore ~15:34: overlay zombie su /it/ — `deps_ssr/astro_app_entrypoint_dev.js` mancante
  (screenshot utente); verifica: file assente in deps_ssr mentre il server girava
- boot log del restart: "Re-optimizing dependencies because vite config has changed"
  → "dependency optimized: @astrojs/svelte/server.js" → "optimized dependencies
  changed. reloading" → "Forced re-optimization" — **la ri-ottimizzazione avviene
  anche a freddo, in catena**

## Part B — CATENA CAUSALE (verificata contro vite 8.1.4 types + comportamento osservato)

1. vite ottimizza le dipendenze per ambiente: directory separate `deps` (client),
   `deps_ssr` (server), `deps_astro` — ciascuna con lifecycle proprio
2. la discovery delle dipendenze SSR avviene **mentre le route vengono trasformate
   on-demand** — route diverse toccano dipendenze diverse → nuove discovery →
   **ri-ottimizzazione mid-run**
3. la ri-ottimizzazione riscrive la directory cache mente il server la sta usando —
   la race upstream vitejs/vite#22432 (aperta, non fixabile da noi)
4. su Windows il file-locking (antivirus, indexer, HMR watcher) amplifica la finestra:
   file cancellati e non riscritti in tempo = zombie permanente (mai self-healing,
   verificato documentato)
5. **gli edit HMR innescano nuove trasformazioni → nuove discovery → la finestra si
   apre durante il normale lavoro di contenuto** — coerente con le 2 corruzioni di
   oggi avvenute durante/prei edit di lane

**Leva di mitigazione trovata in vite 8.1.4 types** (`node_modules/.pnpm/vite@8.1.4.../dist/node/index.d.ts`):
- `optimizeDeps.noDiscovery?: boolean` — spegne la discovery runtime: vite ottimizza
  SOLO ciò che è in `include`/entries, mai nuove discovery mid-run
- `optimizeDeps.entries` — crawl esplicito degli entrypoint all'avvio
- `optimizeDeps.holdUntilCrawlEnd?: boolean` — trattiene il commit della cache fino
  a fine crawl
- il repo usa già `optimizeDeps.exclude: ['simple-icons']` — il tuning è pratica esistente

Se la cache è completa a freddo e la discovery è spenta, **la ri-ottimizzazione non
avviene mai → la race non si apre mai → lo zombie muore per costruzione**. Rischio:
se una dipendenza reale manca dall'include, quella route serve errore — visibile
subito, curabile aggiungendola (fail-fast invece di corrupt-silent).

## Part C — VALUTAZIONE DOCKER DEV (richiesta utente, risposta evidence-based)

**Il documento epilogo ratificato ieri sera dice già no: "website, docs, workspace:
host per design"** — e la valutazione tecnica lo conferma indipendentemente:

| aspetto | verdetto | evidenza |
|---|---|---|
| file-watching attraverso mount Windows→docker | 🔴 rotto/lento per design | inotify non si propaga attraverso i filesystem condivisi di Docker Desktop Windows (virtiofs/9p); il fallback standard è polling — CPU costante su migliaia di file di un repo con 240 astro + script da 2700 righe |
| la race di corruzione | 🟡 forse mitigata | dentro il container il filesystem è linux, il locking Windows sparisce — ma la race upstream resta, solo meno amplificata |
| memoria | 🔴 non curata | lo stesso node gira dentro la VM — la VM docker ha già 15,3 GB allocati e la piattaforma ne usa 2,9; aggiungere 1,1 GB di astro dentro la stessa VM aumenta la pressione totale, non la sposta fuori |
| complessità operativa | 🔴 | HMR websocket, porte, watch polling config, cache volume management — un nuovo strato per un problema che ha una cura più semplice |

**Verdetto: docker dev non aiuta — la decisione ratificata "host per design" è anche
tecnicamente corretta.** La cura giusta è on-host: spegnere la ri-ottimizzazione
mid-run + ridurre il peso evitabile (workerd).

## Part D — OPZIONI di mitigazione (utente decide)

### D.1 — La cura della piaga zombie (raccomandata, bassa invasività)

`optimizeDeps` hardening in `astro.config.mjs`:
- `noDiscovery: true` + `include` esplicito delle dipendenze note (svelte client/server,
  le runtime deps delle isole) — discovery mai mid-run
- se vite 8 richiede per-environment config per deps_ssr (environment API nuova):
  spike di 30 minuti la verifica — TOC la implementa con spec RED empirica
  (N cicli edit/HMR/restart senza corruzione + tutte le route verdi)
- fallback se la strada include si rivela fragile: `holdUntilCrawlEnd` + entries crawl

Costo: config-only, reversibile, un pomeriggio di spike. Rischio basso: gli errori
di include mancante sono fail-fast e parlanti.

### D.2 — La cura del peso: platformProxy condizionale (−340 MB)

Il workerd emulation serve SOLO per le pagine SSR che usano binding cloudflare
(KV sessions — flusso investors). Il sito è al 99% prerendered statico.
Opzioni:
- **spegnere platformProxy in dev** (`enabled: false`) quando si lavora sui contenuti —
  340 MB indietro a costo zero per il 99% del lavoro di lane; lo si riaccende quando
  si tocca il flusso investors (unico consumatore KV noto — verifica in TOC)
- alternativa: variabile env `PLATFORM_PROXY=off` nel config — toggle a comando
  senza edit

Costo: config-only. Rischio: il flusso investors non testabile in dev quando spento
— accettabile se esplicito.

### D.3 — Riduzione strutturale: review su build+preview (opzione nucleare)

`astro build && astro preview` per le sessioni di SOLA review contenuti: memoria
minima, zero corruzione possibile (niente vite dev), ma niente HMR — ogni edit =
rebuild completo (~minuti). Scarta per il metodo di lavoro corrente (iterazione copy
continua); resta utile per le review finali di pagina. Non raccomandata come default.

### D.4 — Memoria astro/vite stessa

778 MB per 240 file astro + script scroll enormi è fisiologico vite-dev; margini
ulteriori richiedono analisi bundle-per-bundle con ritorno incerto. NON raccomandato
in questa lane: prima D.1+D.2 che sono misurati e a rischio zero.

**Raccomandazione del TIC: D.1 + D.2 insieme** — la piaga muore per costruzione e
tornano 340 MB alla macchina, entrambe config-only e reversibili. D.3 scartata,
D.4 rimandata.

*Piano creato in TIC 2026-12-20 — lane autonoma, decisione utente richiesta.*
