# fix-boilerplate-template-drift — riallineamento del clone-source canonico

> Governed plan — wrapper operativo integrale. Lane: security (esecuzione diretta ordinata
> dall'utente 2026-12-23: "sistemiamo i boilerplate subito!!!!!"). Territorio: worktree dedicato
> `_lanes/security/primebrick-us-v3-tpl` su branch `feature/boilerplate-realignment` da develop —
> MAI il checkout principale (lane isolation ratificata), MAI il worktree bedivere (il container
> live dipende dai suoi path).

## GENESI

La nascita di bedivere (task 11 piano security) ha misurato che il boilerplate — il template
canonico da cui si clonano i brick — è driftato rispetto alla piattaforma su almeno tre fronti,
con un quarto emerso per segnalazione utente (vitest). L'utente ordina la correzione immediata
del template. Ogni clone futuro deve nascere corretto invece di ereditare debito.

## census-closure (2026-12-23 — fonti integrali con ricevute)

Perimetro: `primebrick-us-v3/boilerplate` integrale, `docs/dev-guide/adding-a-service.mdx`,
`arch-dynamic-port-fabric.md` (harness migration), blaise/herald (forme canoniche live),
dev-stack.mjs, dev DB live (schema boilerplate). **Censimento completo: sì.**

| # | drift | ricevuta drift | ricevuta canonica/dottrina |
|---|---|---|---|
| D1 | harness vitest+vite (deps, script, import, docs) | `boilerplate/package.json:20-21,42-43`; `src/__tests__/boilerplate.test.ts:10`; `docs/dev-guide/index.mdx:34,63` | harness migration vitest→bun test FORZATA `arch-dynamic-port-fabric.md:1215`; forma canonica `bun:test` `primebrick-v3-sdk/src/nats/entity-events.test.ts:1`; dottrina utente verbatim 2026-12-23 "non usiamo più vitest ma bun puro" |
| D2 | allowedTrust non onora PRIMEBRICK_MIGRATION_TRUST | `boilerplate/src/index.ts:86-87` | forma canonica `blaise/src/index.ts:82-85` (herald:71-74, chancellor:125-128 identiche) |
| D3 | labelKey assente dalla registrazione | `boilerplate/src/index.ts` (assente — icon a :56, nessun labelKey) | canonical `blaise/src/index.ts:38` + guida `adding-a-service.mdx` §7 (display name via labelKey) |
| D4 | shield/gateway secrets seedati | patch `20261116900000_seed_boilerplate_config.sql:6,17-18` | divieto dottrinale `adding-a-service.mdx:66` "Never seed shield/gateway secrets" |
| D5 | seed nats/be loopback host-shape | stessa patch `:12` nats 127.0.0.1 | docker-dev è l'unica shape (DECISIONS 2026-12-21, dev-stack entries herald/blaise); live witness blaise.config_entries nats://primebrick-nats:4222 |
| D6 | serie patch evolutiva (dance redefinition/defaults/varchar40/audit-snapshot/i18n-seg) invece del birth-end-state | 11 patch in `boilerplate/db-meta/patches/` | birth-end-state provato nella nascita bedivere (piano security task 11 — lezione 1/2: partial-index ON CONFLICT, partman external state) |
| D7 | serverUrl legacy 3008 incoerente con dev EXPOSE 3020 | `service-routes.ts:33` vs `Dockerfile` dev stage | coerenza interna del template (il clone rinomina, ma il template deve essere coerente) |
| D8 | docs index stale (vitest, porte "3009+" superate) | `docs/dev-guide/index.mdx:29,34,63` | verità corrente flotta (mappa porte censita nel piano security) |

### Precedenti testati (R3)

- **blaise/herald trust+labelKey compliant: sì** — ricevute sopra, sono le forme canoniche.
- **bedivere birth-series compliant: sì** — nascita verificata spec GREEN 6/6 ieri.
- **boilerplate schema dev-DB**: vestigiale pre-guard — il bun-boilerplate non ha entry dev-stack
  (perimetro: dev-stack.mjs — la sola entry "boilerplate" è quella PYTHON, righe 279-300),
  il boot guard impedisce il boot per costruzione: lo schema non migra mai più. La serie patch
  nel template è clone-source puro; editarla non scrive alcun database (zero distruzione —
  lo schema vestigiale resta intatto e semplicemente non viene mai più migrato).
- **py-boilerplate**: territorio attivo della py-lane nel checkout principale — NON si tocca
  (lane isolation ratificata); il suo eventuale riallineamento è della py-lane, segnalato per
  iscritto qui: la presente realignment non lo copre per dottrina, non per dimenticanza.

## Scope decision (in/out)

IN: D1-D8 sul bun-boilerplate — harness bun test puro, trust canonica, labelKey, patch series
consolidata al birth-end-state (shield seeds mai seedati, nats container-shaped, indici/defaults
end-state folded, i18n seeds diretti namespaced), serverUrl coerente, docs aggiornate.
OUT: redesign del contenuto demo (test_item RESTA — è la dimostrazione entity del template);
vaultSecrets (non è drift — assente in tutta la flotta censita); py-boilerplate (lane altrui);
riallineamento dei brick già nati (sono shipped, convergono per conto loro).

## Tabella task

| # | task | stato | evidenza |
|---|---|---|---|
| 1 | census closure + receipts | ✅ done 2026-12-23 | sezione sopra |
| 2 | spec RED end-user scritta + corsa RED | ✅ done 2026-12-23 | RED 10/14 failing — witness N0 presente: T1a/T1b/T2 vitest, T3 trust stale, T4 labelKey assente, T5 shield seeds, T6a/T6b loopback infra, T7c index dance, T9 docs vitest. Passanti pre-fix: N0, T7a, T7b, T8 |
| 3 | implementazione fix template | ✅ done 2026-12-23 | serie 11→5 patch end-state, MANIFEST re-signed dev-micha, trust+labelKey+bun-types in index/pkg/tsconfig, docs+README |
| 4 | spec GREEN in sessione | ✅ done 2026-12-23 | **14/14 passing** — witness N0 presente, zero failure residue |
| 5 | prova del 9: clone smoke — rename, typecheck e migration first-boot di un clone fresco su schema scratch, tutto in-container | ✅ done 2026-12-23 | clone tplprobe: 34 file rinominati zero residui; first-boot **5/5 applied** su PG reale (169ms la sequences-family, partman incluso); materializzato verificato: 5 config rows **zero shield**, 7 translations, partman parent 1, nats container-shaped; **bun test 5/5 in-container**; tsc green dopo fix bun-types; cleanup integrale (schema 0, partman 0, probe eliminato) |
| 6 | ledger + commit + push | ✅ done 2026-12-23 | brick tpl: feature/boilerplate-realignment (nuovo branch); bedivere 804679b; lane security questo ledger |


## Task chiuso 2026-12-23 — nota di processo (R8 ledger)

1. **Difetto latente trovato dalla prova del 9 e rimediato in sessione**: la conversione
   bun test di bedivere (thread precedente) non portava `bun-types` — typecheck rotto con
   TS2307. La forma canonica era già in piattaforma (sdk/dal: bun-types 1.4.5 + types
   ["node","bun-types"]) ma non era stata censita come parte della conversione. Rimediato
   su template E su bedivere (commit 804679b) — la prova del 9 sul clone ha intercettato
   ciò che la verifica sul brick non aveva. Lezione ledgered: la conversione di un harness
   non è chiusa finché typecheck+test+spec non passano tutti e tre in-container.
2. **Heredoc bash multipli concatenati su git-bash si rompono sui backslash** — due script
   python falliti per escaping; rimedio: file temporaneo scritto col write tool. Zero danni.
3. **Junction replication: os.path.islink non riconosce le junction Windows** — la scansione
   ricorsiva del donor è scesa dentro i target leggendo l'intero grafo pnpm (2015 link);
   la replica corretta è solo il top-level (8 junction). Verificato empiricamente zero
   inquinamento nei repo dal/sdk (nomi sentinel assenti) — ma la scansione naive era un
   rischio: la prossima replica deve enumerare solo il primo livello del donor.
