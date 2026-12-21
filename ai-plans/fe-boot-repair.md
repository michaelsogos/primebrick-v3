# TASK — FE boot repair: il dev server non avvia, l'explorer drive è invisibile all'utente

# ⚠️ TURN PROTOCOL — READ THIS BLOCK EVERY TURN. IT IS THE WORKFLOW.
# Governed wrapper: 1) doc receipts 2) spec RED end-user 3) implementazione
# 4) spec GREEN in sessione 5) prova del 9 end-user 6) ledger+commit+push.

## Missione (utente 2026-12-21, verbatim binding)
"il tuo scopo primario è costruire i driver per USER e ORGS con ACL, tutto già
fatto, manca la UX/UI tree + elt perchè io non l'ho mai visto funzionare" —
e sul repair: "dipende da te, FE è tuo, e il problema lo hai causato tu".
Ratifica direzione namespace: "avalon, perchè lo chiedi è ovvio".

## DOC RECEIPTS (doc:line letti in sessione prima di agire)
- `primebrick-fe-v3/package.json:10` — predev chain: i18n-fallback → check:types → check:standards → check:stringify → lint — TUTTE verdi o vite non parte
- `primebrick-v3-sdk/tools/check-standards.ts:466-472` — contratto i18n_namespaces: allowlist per-repo in `.devin/check-standards.json`, i letterali possono citare solo namespace dichiarati
- `primebrick-fe-v3/.devin/check-standards.json:175-181` — allowlist attuale {app, system, custom, ai, crm, emailsender, chancellor, webhook} — avalon MANCA (mai dichiarato né dalla lane drive né dalla lane vault)
- `primebrick-fe-v3/docs/ai/dev-server.md` — lifecycle agent-owned, detached via dev-stack, mai duplicare porta
- `ws-share-wt/ai-plans/feature-drive-file-explorer.md:90` — design ratificato tree+ELT alla Windows Explorer
- stesso piano:716-749 — lane S-SHARE chiusa, backend drive completo in develop

## CENSUS TIC (2026-12-21, tutto misurato)
- dev server FE SPENTO: curl 000 su 5173; flotta docker sana (lancelot 200)
- boot tentato: predev muore a check:standards — 86 violazioni, typecheck invece 0 errori
- distribuzione violazioni (bun tools/check-standards.ts src --profile=fe):
  - ShareDialog.svelte 31 + ExplorerPage.svelte 21 + ExplorerTreeBranch.svelte 2 = 54 lane drive (MIE)
  - VaultEntryWriteDialog.svelte 12 + VaultEntryHistoryDialog.svelte 8 = 20 lane vault (foreign, stesse classi)
- due classi sole: 61× i18n-key-ns (namespace avalon non dichiarato) + 25× ext-json (res.json()/JSON.stringify nativi invece del codec ext-json)
- come ci siamo arrivati: il cancello standards è arrivato DOPO la lane drive — il server restava acceso da prima e i test passavano; alla morte del processo il FE non è mai più ripartito
- rumore segnalato: en-GB-fallback.json rigenerato dal predev PERDE chiavi (es. app.nav.roots.avalon) rispetto al committato — anomalia da riportare, non risolta qui
- decisione branch: lavoro nel checkout principale primebrick-fe-v3 (on develop, pulito) perché il dev server è bound al path canonico per dottrina (mai duplicare/migrare porta) — worktree impedirebbe la prova del 9

## VERIFICATION LEDGER
| # | Task | Status | When | Notes |
|---|------|--------|------|-------|
| 1 | TIC census + orientamento utente | ✅ done | 2026-12-21 | sopra — direzione avalon ratificata, mandato repair pieno |
| 2 | spec RED end-user (boot chain verde + explorer nel browser) | ✅ done | 2026-12-21 | RED onesto iniziale (F1+F2 fallivano: standards 86 violazioni, boot morto); difetto di assert F1 corretto in corso ("clean" menziona legittimamente le violazioni soppresse dal baseline) |
| 3 | implementazione: namespace avalon dichiarato + codec ext-json + lint clean | ✅ done | 2026-12-21 | avalon in i18n_namespaces (61 violazioni i18n sparite in un colpo, incluse le vault); codec ext-json negli explorer + conversioni node-side e2e; allowlist mirata per i casi page.evaluate (codec fisicamente non importabile nel browser); rewrite controlli canonici @primebrick/ui (Input/Checkbox/ComboSelect) nei 3 file explorer; 8 pulizie meccaniche foreign che il boot binario richiedeva |
| 4 | spec GREEN in sessione | ✅ done | 2026-12-21 | 2/2: F1 standards clean (6s), F2 boot canonico completo + porta 5173 serve l'app (170s — catena predev integra: types+standards+stringify+lint tutte verdi) |
| 5 | prova del 9 browser reale — utente vede il drive | ✅ done | 2026-12-21 | browser reale (playwright): login attore effimero → /avalon/files/personal renderizza — albero Personal/Documenti/Condivisi con me, listing con benvenuto.txt+note-progetto.md reali, pulsante Condividi per riga, titolo "I miei file · Primebrick"; screenshot p9-explorer-working.png; attore distrutto dopo la prova |
| 6 | ledger + commit + push governed | ⏳ | — | |

## CHIUSURA LANE — note operative (2026-12-21)

- La catena causale completa del boot morto: cancello check-standards arrivato dopo la lane drive → il server restava acceso da prima → alla morte del processo il FE non è mai ripartito. Tre muri in sequenza: standards (86 violazioni), poi typecheck (4 errori di tipizzazione codec, miei), poi lint (20 errori: 12 miei + 8 foreign mascherati per mesi perché la catena moriva prima).
- Le violazioni vault NON hanno richiesto edit ai file vault: erano tutte i18n-key-ns, sparite con la dichiarazione del namespace — verificato.
- Debito foreign riparato meccanicamente (boot binario): 8 errori lint in 6 file di lane ai/kms — rimozione inizializzatori morti, import/funzioni/derived inutilizzati. Tutte semanticamente conservative per costruzione.
- Anomalia NOTA non risolta qui: il breadcrumb mostra la chiave grezza `app.nav.roots.avalon` — il fallback en-GB rigenerato dal predev perde chiavi rispetto al committato (rumore già segnalato in census); la voce "Area personale" invece traduce. Da investigare in lane dedicata.
- Residui di visione oltre il boot (prossimi passi candidati, decisione utente): listing ELT al posto della tabella semplice, dischi di organizzazione come oggetto di prodotto (backend: colonna owner org sui namespace), accesso default utenti normali.
