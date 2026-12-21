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
| 2 | spec RED end-user (boot chain verde + explorer nel browser) | ⏳ | — | |
| 3 | implementazione: namespace avalon dichiarato + codec ext-json (explorer + vault) | ⏳ | — | |
| 4 | spec GREEN in sessione | ⏳ | — | |
| 5 | prova del 9 browser reale — utente vede il drive | ⏳ | — | |
| 6 | ledger + commit + push governed | ⏳ | — | |
