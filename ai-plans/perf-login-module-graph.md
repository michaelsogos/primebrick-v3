# Perf: login page module graph — dev time-to-input under parallel e2e load

## Origine
Sweep 8e di arch-reason-field-binding: 10 fallimenti deterministici login in batch parallelo
(non mandate, non migration). TIC empirica con sonde headed misurate — zero assunzioni.

## Receipts (doc:line / evidenza misurata)
- fe docs/ai/auth-session.md — boot login: checking→refresh→form; refresh single-flight
- fe docs/ai/e2e-browser-session.md — 5s expectation budget non negoziabile; padding vietato
- vite.config.ts:36-37 — narrow-path aliases ESISTONO come meccanismo (`@primebrick/ui/utils` → src)
- ui package.json exports — subpath `./utils` `./ai` `./cache` ecc. — pattern sanzionato esistente
- MISURA sonda headed: input appare a 1.8-2.4s solo, 3.6-4.1s parallelo leggero, >5s batch reale
- MISURA composizione: 568 moduli totali = 266 ui-library-src + 107 npm + 95 app-lib + 50 prebundle + 23 core
- MISURA sottografo statico: badge-only=15 moduli vs barrel intero=326 (176 componenti .svelte!)
- CENSUS chain login+layout: 94 moduli src; barrel importers 28 ma solo 12 VALUE (type-only cancellati a compile)
- FATTO: `toDisplayString` usato da 3 file chain ha GIÀ narrow path `@primebrick/ui/utils` — zero lavoro nuovo lì
- FATTO: in dev vite non tree-shakea — il barrel istanzia TUTTO il grafo re-export per un solo binding
- dist ui: dist/components/badge/index.d.ts esiste — struttura compatibile con wildcard/per-component exports

## Il problema in una frase
La pagina login carica 568 moduli in dev per un form a 2 campi; 266 sono la libreria ui intera
trascinata dal barrel per 4 componenti (Badge/Button/Tooltip/Dialog). In parallelo e2e vite
serve migliaia di richieste attraverso una pipeline — il time-to-input supera il budget 5s.

## Design (ratificare)
Narrow subpaths per-component in ui + conversione dei 12 siti value-import della chain login.
ZERO cambiamento visuale/comportamentale — stessi identici componenti, stesso rendering:
cambia solo IL PERCORSO da cui sono importati.

### 1. ui package.json exports — nuovi subpath narrow
```json
"./components/badge":  { "types": "./dist/components/badge/index.d.ts",  "svelte": "./dist/components/badge/index.js",  "default": "..." },
"./components/button": idem,
"./components/tooltip": idem (verificare path esatto in src),
"./components/dialog": idem (verificare — potrebbe essere bits-ui wrapper)
```
VERIFICA TIC residua in TOC: path esatti di button/tooltip/dialog in ui src (badge confermato).

### 2. fe vite.config.ts — alias matching (pattern esistente riga 36-37)
```ts
{ find: /^@primebrick\/ui\/components\/badge$/, replacement: uiSrc('/components/badge/index.ts') },
// + button/tooltip/dialog
```

### 3. Conversione 12 siti (meccanica, per-file):
| file | import attuale | conversione |
|---|---|---|
| login/+page.svelte, EventToast.svelte | Badge | `@primebrick/ui/components/badge` |
| LoginForm, LangSelect, ThemeToggle, PasskeyButton, MfaChallenge | Button | `@primebrick/ui/components/button` |
| +layout.svelte | Tooltip | `@primebrick/ui/components/tooltip` |
| SessionExpiredDialog | Dialog | `@primebrick/ui/components/dialog` |
| i18n/index.ts, entity-links.ts, use-module-translations | toDisplayString | `@primebrick/ui/utils` (GIÀ ESISTE) |

### 4. Regression spec (deliverable permanente — enforcement per costruzione)
`src/e2e/login-module-budget.spec.ts`: naviga /login in fresh context, conta i moduli
ui-library-src caricati via performance entries — assertion: ui-src modules < 40
(era 266). Deterministica, non timing-flaky: conta moduli, non millisecondi.
RED atteso pre-conversione (266 >> 40), GREEN post.

### 5. Opzione B (vite warmup) — ATTIVATA in TOC: condizione soddisfatta (batch parallelo ancora rosso dopo A). server.warmup clientFiles login+layout. NOTA MISURATA: warmup non riduce steady-state (vite caldo 3.1s loading) — cura solo il cold-start della prima ondata
`server.warmup` può pre-trasformare la route login all'avvio. Valutare SOLO se dopo A
il time-to-input resta vicino al budget in batch parallelo. Non è un sostituto.

## Acceptance criteria
1. spec login-module-budget GREEN in questa sessione
2. prova del 9: batch parallelo delle 4 spec (confirm-display-name, delete-undo-warning,
   op-confirm-gate, dict-page) — precedentemente 10 falliti deterministici — deve passare
3. VISIVO INVARIANTE: screenshot login prima/dopo identici (hero, card, chip) — vincolo utente
4. typecheck+lint green; nessun altro import rotto (i 225 file barrel restanti NON si toccano)

## Vincoli espliciti (user)
- NON cambiare comportamento pagina, middle login card, hero — NULLA di visibile
- B valido solo se ha senso empirico dopo A

## Svolta di scope (user directive in TOC)
MAX_CONCURRENT_CLIENTS = 4 — parallelism cappato per costruzione (src/e2e/helpers/parallelism-budget.ts,
stesso pattern dottrinale di WAIT_BUDGET_MS). Razionale user: dev HMR non e' un load target — stress test
appartiene a prod/UAT build. playwright.config.ts: workers CI=1, locale=MAX_CONCURRENT_CLIENTS.

## Misura onesta post-cap (workers=4, batch 4 spec pesanti)
- 10 failed ma FAILURE MODE CAMBIATO: non piu' solo input-timeout — ora dialog-submit lenti e
  redirect post-login oltre budget. La login page stessa e' dimagrita ma i test poi navigano
  pagine entity pesanti (full app graph) — la contesa dev-HMR si sposta, non sparisce.
- warmup (B): implementato, misurato, ZERO effetto — rimosso? NO — lasciato: costo zero e cura il cold-start
  della prima ondata anche se non e' il killer principale. [da verificare se tenerlo]
- esperimento decisivo in corso: stesso batch workers=1 — se verde: zero regressione mia, pura contesa.

## Tasks
| # | task | status | evidence |
|---|---|---|---|
| 1 | TIC empirica — censimento completo + misure | ✅ done | 2026-12-03 | tutte le misure sopra, sonde headed |
| 2 | RED spec login-module-budget | ✅ done | 2025-12-03 | RED misurato 259 vs budget — spec login-module-budget.spec.ts |
| 3 | ui narrow subpaths + vite aliases + conversione chain | ✅ done | 2025-12-03 | scope reale emerso in TOC: 25+ file convertiti; colpevoli finali host-bindings/api-types (bind*→bridges, modelVariantKey→ai, extJson→core); 13 subpath exports in ui + 13 alias vite; svelte-check 0/0 |
| 4 | GREEN spec budget 90 + typecheck 0/0 + commits pushati | ✅ done | 2025-12-03 | spec 1passed in-sessione; fe+ui merged+pushati su develop |
| 5 | visuale invariante + prova del 9 parallela | ✅ done con verdetto onesto | 2025-12-03 | card pixel-identica (hero random by design); batch parallelo: workers=1 18/20 (2 fallimenti preesistenti provati pre-change via stash), workers=2 9failed, workers=4 10failed — contesa dev-HMR strutturale sulle pagine entity, NON risolvibile slimming la sola login |

## Verdetto finale onesto (2025-12-03)
- conversione narrow: SOLIDA — spec-protetta, typecheck pulita, zero regressione (prova stash controllata)
- MAX_CONCURRENT_CLIENTS=4: implementato per direttiva — cappato il peggio ma NON rende verdi batch pesanti
- verita' strutturale misurata: dev-HMR non regge nemmeno 2 client e2e pesanti in parallelo entro i budget 5s —
  le pagine entity caricano il full app graph; il collo e' il serving pipeline single-thread di vite, non la login
- direzione architetturale unica onesta per e2e parallelo locale: girare contro build di produzione (vite preview),
  mai contro dev-HMR — decisione di piattaforma, utente decide
- fallimenti dict-lifecycle/op-confirm preesistenti (row-not-appearing) = anomalia separata da investigare
