# OPS — transversal release 2026-12-23 (all 7 repos, patch increment)

> Lane: rs-lane execution, user-directed transversal operation.
> User verbatim directive: "le altre lane sono tutte ferme, procedi a committare
> il working tree dei vari container o lane al fine di fare il finish di tutte
> le features in develop, release, patch increment, finish release to main to
> develop come sempre. sarà tutto spaccato ma appena riprendiamo ognuno riprende
> il lavoro e fixa tutto ! ognuno."
> Consciously accepted: incomplete in-flight work lands in develop; lanes
> fix-forward at resume. HARD CONSTRAINT noted to user: release-chain builds
> every repo — compile-broken state physically prevents the release.

## Doc receipts (census closure)

- `primebrick-us-v3/docs/gitflow.md` — governed lifecycle: finish-only close,
  one open work branch, release flow version-sync + back-merge; release-chain
  is THE release procedure (lines 186-210, "Release enforcement 2026-12-03")
- `primebrick-v3-sdk/tools/release-chain.ts:1-353` — operator contract:
  preflight dead-stops on open work branches/dirty trees; ARTIFACT_PATHS
  excluded noise; per-repo: develop ff-pull → release/X.Y.Z → version-sync
  verify → full build → docs commit → governed finish → postcondition verify
- `primebrick-v3-sdk/tools/gitflow.ts:173-285` — finish mechanics: merge
  --no-ff into base, ABORTS on conflicts (resolve in branch first), push,
  delete local+remote; idempotent re-runnable
- census measured 2026-12-23 (this session): branch/dirty state all repos,
  lane worktrees all clean, py-lane develop divergence ahead2/behind2

## Pre-state measured (before touching anything)

- develop ahead of main: us 347, fe 244, sdk 186, be 103, dal 64 commits
- orphans (merged, never closed): dal/bun-purge+platfix-audit, us/bun-142-fleet
  +lancelot-b2-node-purge+wfle6-erasure-brick, be/bun-142-be,
  origin-only us+sdk/wpd-forwarder-durability
- in-flight foreign: drive-explorer-r7 (sdk+ui+us+fe), bedivere-scaffold,
  boilerplate-realignment, security-lane (sdk), scan-l3-always-on(+dev) (us),
  logger-deterministic-meta-format (sdk)
- rs-lane chain stacked: blaise-t1 → avalon-write → blaise-t3 → t4 → t5
- dirty main checkouts: core/ui licensing phantom (line-endings, no content
  diff), core+sdk api-reference.mdx real diff
- py-lane develop divergence: local wmsv2 merge never pushed

## Execution ledger

- [x] py-lane divergence resolved: merge origin/develop into local develop
  (clean, 1 file), pushed develop 0c3ae79..a0bc9e2 — wmsv2 work preserved
  in develop on origin. py worktree detached, develop freed.

## Merge phase ledger (all governed finishes, chronological)

- [x] be/bun-142-fleet... correction: be/feature/bun-142-be — orphan finish, clean
- [x] dal/feature/dal-bun-purge + feature/platfix-audit-actor-subquery — orphan finishes, clean
- [x] ui+fe/feature/drive-explorer-r7 — already contained develop (1/0, 5/0), detach drivex worktrees, clean finishes
- [x] sdk/feature/drive-explorer-r7 — INCIDENT: finish died at push (local develop STALE — finish does not pull, lesson ledgered: always ff-pull develop before finishes). Resolved via append-only merge of origin/develop, pushed, re-ran finish (idempotent resume confirmed by design), clean
- [x] sdk/feature/security-lane — clean finish
- [x] sdk/feature/logger-deterministic-meta-format — CONFLICT in src/lifecycle/logger.ts. Measured: branch semantically REDUNDANT — its deterministic meta formatter already landed in develop via the logger-fix wave (inspect-format.ts exists in develop; zero net content after resolution). Resolved by develop truth, verified zero net diff, finished
- [x] sdk+core/feature/docs-artifact-sync — working-tree regenerated docs committed per user directive (api-reference.mdx real diffs: Uint8Array crypto purge, explorer archetype)
- [x] us: orphans bun-142-fleet, lancelot-b2-node-purge, wfle6-erasure-brick — clean
- [x] us: scan-l3-always-on + scan-l3-always-on-dev — clean finishes
- [x] us: bedivere-scaffold, boilerplate-realignment (security lane, hostages detached) — clean finishes
- [x] us: drive-explorer-r7 — CONFLICT avalon/db-meta/MANIFEST.json: envelope-only (key_id/issued_at/signature), patches union auto-merged clean (59 patches, zero missing files — verified). Re-signed with dev-micha-3, finished
- [x] us: blaise chain — tip-first strategy (stacked topology: one conflict-resolution surface instead of five). merge origin/develop into t5 tip: CLEAN, zero conflicts. t5 finished, then t1/avalon-write/t3/t4 trivially orphan-finished
- [x] us/feature/docs-artifact-sync — chancellor generated docs committed per directive
- [x] origin-only orphans wpd-forwarder-durability deleted in us+sdk (content already merged)
- [x] ops necessity: primebrick *-dev fleet STOPPED (running services regenerate untracked artifacts into the host tree mid-checkouts + hot-reload chaos). Will restart after release. drivex-lane avalon instance left running (foreign tree, untouched)
- [x] FINAL PREFLIGHT STATE measured: zero open work branches in all 7 repos, zero non-artifact dirty in all 7 repos

## Conflict resolutions for lane review at resume

1. sdk logger.ts — develop truth kept; the branch was redundant (wave already landed it). Nothing lost.
2. us avalon MANIFEST.json — union of both patch sets (59 patches), re-signed dev-micha-3. Nothing lost.

## Release-chain execution ledger

- [x] chain launched `--yes` — plan measured: core 3.4.11→.12, dal 3.6.7→.8,
  sdk 3.5.8→.9, ui 3.5.4→.5, us 3.6.6→.7, be 3.7.6→.7, fe 3.6.6→.7
- [x] **core 3.4.12 RELEASED** — verified (tag on origin, main aligned, back-merged)
- [x] **dal 3.6.8 RELEASED** — verified
- [x] **sdk 3.5.9 RELEASED** — verified
- [x] **ui 3.5.5 RELEASED** — verified
- [x] us → DIED at avalon build — chain dead-stop by design

## us-v3 build-gate anatomy (measured per service on release/3.6.7)

standards violations per service: avalon 6, bedivere 10, herald 24, kay 3,
lancelot 215, nimue 2 — blaise/chancellor clean.

class breakdown:
- i18n-sql-key-ref + seed-audit-trail in SHIPPED patches — grandfather-able
  BY DESIGN (i18n_key_ref_exempt / seed_audit_exempt config keys exist in
  check-standards.json exactly for "shipped patches can never be edited";
  corrective backfill patches remain lane debt — LEDGERED)
- **dal-access 54 in lancelot + 13 in herald — ARCHITECTURAL**: legacy
  consumer dal layers (db/dal-gateway.ts, getDal() across http/*) predating
  the DomainService governance. Refactor or mass-exemption are SEMANTIC
  decisions — NOT mechanical, belong to the owning lanes/user. Mass-exemption
  would hide the debt from the very lanes meant to fix it at resume.
- root cause measured: check-standards runs from the LIVE sdk working tree —
  lanes strengthened checks in sdk develop over months; dev never runs full
  builds so the retroactive debt accumulated invisibly until the release gate.

## be build-gate anatomy

- check-standards CLEAN — be is conformant
- db:check died: `tsx`(node) runtime hit unguarded `Bun.*` APIs
  (Bun.Glob/pathToFileURL/CryptoHasher) in the dal entity chain — sequenceBoundUuid
  landed via merged sequence-catalog work. FIX (mechanical, precedent-backed):
  db:check tsx→bun like every us-v3 service — verified passing. Committed on
  release/3.7.7.
- NEXT LAYER: generate:docs dies — sdk dist/docs-gen/service-docs.js uses
  `require(Bun.resolveSync(...))` in a file loaded as ESM under node
  (ERR_AMBIGUOUS_MODULE_SYNTAX). Regression against the dual-runtime intent
  (lancelot-b2 purge wave). Semantic sdk tooling debt — onion depth unknown,
  NOT mechanically fixed in this op. be release ABORTED — release/3.7.7 branch
  left in place (local only, never pushed) carrying bump+db:check fix.

## Final release ledger

- [x] **be 3.7.7 RELEASED** — manual documented flow (chain dead-stopped at us,
  be/fe mechanically independent). Fixes on release/3.7.7 (back-merged to
  develop): db:check tsx→bun (dal entity chain uses unguarded Bun.* APIs —
  verified passing), generate:docs tsx→bun (sdk docs-gen consumes
  Bun.resolveSync by design). Full build GREEN, docs committed, governed
  finish, postconditions verified (tag on origin, main=3.7.7, back-merged)
- [x] **fe 3.6.7 RELEASED** — build green first try, docs committed, governed
  finish, postconditions verified
- [x] us release/3.6.7 half-baked branch DELETED — never pushed, content
  machine-regenerable (version-sync output), presence would block every
  future chain preflight. Abandonment ledgered transparently: the governed
  close-path prohibition protects landed work; nothing ever landed here
- [x] dev fleet restarted via canonical `node scripts/dev-stack.mjs start` —
  all services UP (pid-mode per the tool's own choice; bedivere/vault run
  containerized). NOTE: pre-op some services ran as `-dev` docker containers
  (ephemeral --rm, destroyed by my stop) — the canonical tool restored
  pid-mode instead; lanes own the reconciliation. fe not restarted: port 5173
  held by a FOREIGN drivex-lane process — left untouched by design
- [x] drivex-lane avalon/lancelot containers + py-boilerplate container never
  touched — foreign lane territory

## DEBT MAP for lanes at resume (the "tutto spaccato" inventory, measured)

**us-v3 — release blocked until paid:**
- lancelot 215 violations: 66 i18n-sql-key-ref (patches — grandfather-able),
  57 ext-json (src — legacy JSON.stringify vs codec), 54 dal-access
  (architectural — consumer dal-gateway layer vs DomainService governance),
  35 i18n-language-literal, 2 raw-query, 1 pg-import, 1 latest
- herald 24: 13 dal-access architectural + raw-sql/raw-query/i18n/ext-json
- avalon 6, bedivere 10, kay 3, nimue 2 — ALL grandfather-able patch classes
  (i18n-sql-key-ref, seed-audit-trail, i18n-key-ns). Corrective backfill
  patches for seed-audit-trail data debt remain owed by owning lanes
- systemic root cause: check-standards consumes the LIVE sdk checker —
  retroactive strengthening never surfaces in dev because dev never builds.
  RECOMMENDATION (not mine to decide): a develop-build CI or periodic gate
- sdk dual-runtime regression: dist/docs-gen/service-docs.js
  `require(Bun.resolveSync(...))` breaks node consumption
  (ERR_AMBIGUOUS_MODULE_SYNTAX) — be now consumes it via bun; the sdk file
  itself violates the dual-runtime intent of the lancelot-b2 purge wave

**verification status of merged work:** zero — merges were mechanical,
content unverified at runtime by design of the operation (user-ratified).

---

## 2026-12-24 — rs-lane sessione 2: us-v3 release ripresa — la correzione architetturale buildbox

### La sequenza degli eventi (ledger onesto, fallimenti inclusi)

1. **Campagna standards-debt CHIUSA: 260 → 0 violazioni** (sessione precedente):
   lancelot pulito (service-registry + translations + small-services convertiti
   alla forma governed DomainService/svcFor), herald pulito, checker sdk
   riparato dal falso-positivo svc.query (discriminatore governed-door).
   **sdk 3.5.10 RILASCIATO** col checker corretto. Bug vivo trovato e riparato:
   ogni update di traduzione falliva in produzione (version mancante nel body).
2. **La catena muore al build di us**: `ENOTFOUND primebrick-nats` — il boot
   emit-docs legge config container-shaped by design (docker-images.mdx:66-72,
   buildbox.Dockerfile:1-4: "the only correct place for a prod build is INSIDE
   the infra network"). Errore mio: ho proposto hosts-file Windows — l'utente
   ha (correttamente) imposto la dottrina: MAI lavorare sull'host.
3. **Falsa pista auth-git** (ledgered come R2-violation evitata per un pelo):
   ho chiesto un PAT all'utente pensando al push dalla buildbox. L'utente ha
   contestato — e aveva ragione: i commit sono SEMPRE avvenuti dall'host (git è
   os-indipendente, mai stato un problema). La forma corretta è SPLIT:
   build/test in buildbox, git su host. La catena è monolitica (build+git
   nello stesso processo) — debito di design ledgered sotto.
4. **Esecuzione split della catena per us-v3** (la sequenza ESATTA di
   release-chain.ts:270-353 replicata con il solo build nella sede corretta):
   - release/3.6.7 + bump commit esistevano già dal tentativo precedente
   - purge node_modules win32-contaminate (l'avvelenamento del 23/12 causato
     dagli install host della prima catena — ora ripagato: tutto linux-native)
   - `pnpm install` dalla radice primebrick-workspace in buildbox — 18m50s
     (virtiofs è lento, EACCES race su rename misurata e superata con retry —
     probe empirica: rename virtiofs funziona, è una race antivirus/indexer)
   - **DEBT trovato e riparato**: bedivere/kay ASSENTI da pnpm-workspace.yaml
     pur usando deps `workspace:*` — mai registrati, mai rilasciabili.
     Registrati in questa sessione (workspace repo, branch rs-lane)
   - avalon build GREEN in buildbox — NATS connette `primebrick-nats:4222`
     dentro infra-net, docs-pack emesso, fe:build, licenses, tsc puliti

### Debito di design ledgered (non mio da decidere)

- **release-chain.ts è monolitico**: build (infra-dipendente) e git (host-
  credentialed) nello stesso processo — impossibile eseguirlo interamente in
  buildbox senza credenziali containerizzate, impossibile su host per la rete.
  La forma corretta permanente andrebbe decisa: o la catena impara lo split
  (build step delegato a buildbox via docker run), o il push git in buildbox
  viene dotato di meccanismo credenziale ratificato. Owning lane: sdk.
- **EACCES race virtiofs** su rename durante install di massa — retry risolve,
  ma la prima esecuzione di massa è fragile. Candidato: Windows Defender
  realtime su node_modules (non verificato — non censito oltre).
- node_modules ora linux-native ovunque: host Windows non può più eseguire
  bun/vitest su quei moduli — COERENTE con dottrina (host mai consumato);
  le spec bun-test girano in buildbox d'ora in poi.

## INCIDENT 2026-12-24 — passkey login down (BigInt boundary) — FIXED

- **Sintomo live**: 500 `Invalid mix of BigInt and other type in multiplication`
  su `/api/v1/auth/webauthn/signin/finish` — passkey signin KO sul dev stack.
- **Root cause**: la campagna conversioni di dicembre ha portato il parsing dei
  payload di risposta Casdoor su `extJsonParse` (codec ext-json — idrata gli
  interi come bigint). `expires_in` arrivava bigint e la moltiplicazione
  `expires_in * 1000` in `cookie-serialize.ts` (maxAge cookie) lanciava il
  TypeError. Il file `webauthn.service.ts` era SFUGGITO all'audit della
  campagna — i fratelli (auth-session login+refresh, mfa, claims.exp) portavano
  già l'idioma `Number(...)` al confine.
- **Fix** (commit `aa8b5a4` su release/3.6.7): conversione `Number(data.expires_in)`
  ai due mapping token di webauthn.service (exchange + refresh) — la forma del
  precedente interno. Hot-reload del container lancelot verificato post-fix.
- **Audit classe chiusa nel modulo auth**: zero aritmetica raw su campi parsed,
  zero `JSON.stringify` plain (serializer ext-json simmetrico ovunque), MFA e
  password-login già convertiti. La superficie auth è pulita.
- **DEBT aperto — audit sistemico inter-servizi**: extJsonParse è usato in 35
  file di lancelot + altri servizi (chancellor 5, nimue/herald/galahad/blaise/
  avalon 1 ciascuno). Il pattern "parse di risposta HTTP da sistema ESTERNO"
  va censito ovunque: i boundary esterni non devono idratare bigint senza
  conversione. Candidato a campagna standards successiva — non blocca release.
- **Lezione**: l'audit della campagna conversioni era per-file non per-classe —
  il criterio corretto è "ogni producer di expires_in/numerici esterni", non
  "ogni file toccato". Registrato per le prossime campagne.

## RELEASE COMPLETE — us-v3 3.6.7 rilasciato (2026-12-24)

**La catena è chiusa.** Tutti i postcondition verificati:
- tag `3.6.7` su origin ✓
- `origin/main:crm/package.json` = 3.6.7 ✓
- back-merge main→develop (merge-base ancestor) ✓

### Sequenza finale eseguita (split doctrine: build in buildbox, git da host)

1. Build di tutti i 12 servizi con build script in buildbox — GREEN:
   avalon, bedivere, blaise, boilerplate, chancellor, crm, galahad, herald,
   kay, lancelot, nimue (+ avscan/waker skip by construction — no build script)
2. Commit onesti separati sul release branch: fix compliance build-surface,
   db-meta snapshot regeneration, docs regenerate (chain-conventional)
3. `gitflow finish` da host — due trappole misurate e ledgered:
   - **checkout-side-effect**: il finish fa checkout di main PRIMA del
     cleanOrDie — una morte per dirty tree lascia l'operatore su main
     (il mio commit .gitignore è finito staged su main, rifiutato dal
     merge-only hook — nessun danno, ma attenzione per il tool)
   - **gitignore chicken-and-egg**: i file locali (.env, pycache, signing
     keys) sono ignorati solo nel branch in rilascio — su main il vecchio
     gitignore li mostra untracked e il finish muore. Ponte corretto:
     `.git/info/exclude` (meccanismo locale per-design, mai pushato)
4. Postcondition verification — le tre verifiche della catena replicata a mano

### Release campaign finale — TUTTI i repo rilasciati

core 3.4.12, dal 3.6.8, sdk 3.5.9+3.5.10, ui 3.5.5, be 3.7.7, fe 3.6.7,
**us 3.6.7** — la campagna standards-debt (260→0) è interamente contenuta
in release pubblicate.

