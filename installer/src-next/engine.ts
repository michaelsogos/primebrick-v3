// Engine: the state machine. Walks the journey object, owns step /
// forward / Back / resume / save / probe dispatch. It never draws
// by hand (render.ts) and never invents content (journey.ts).
import pc from "picocolors"; import { existsSync, readFileSync, readdirSync, accessSync, constants, writeFileSync } from "node:fs"; import { Setup, SETUP_FILE, SAVE_FILE, listenKeys, resetNow } from "./setup";
import { drawScreen, enterScreen, leaveScreen, checksBox, selectBox, textBox, shownValue, workingBox, connectedBox, fatalBox, infoBox, SPINNER, greenVal, blue, violet,
  type CheckSection, type Option, rerunGate } from "./render"; import { detectCandidates, detectionFor, s3Check, redisCheck, natsCheck, postgresCheck, pgDatabases, oidcCheck, mountOptions, sh, type Detection } from "./probes";
import { JOURNEY, backTarget, checksSuffix, type Piece } from "./journey";
const { pieces: PIECES, questions: Q, identityFields: IDENTITY_FIELDS, identityFieldNames: IDENTITY_FIELD_NAMES, byoErrors: BYO_ERRORS } = JOURNEY; type Sections = (frame: string) => CheckSection[]; export class Engine { setup = new Setup(); det!: Detection; checkLines: string[] = [];
  nsInfra = "primebrick-infra"; nsServices = "primebrick-services"; nsMode = "create"; nsDone!: CheckSection; storageDone!: CheckSection; storagePolicy = "default"; chosenFast?: string; chosenStandard?: string; on = new Set<string>(); decided: { piece: Piece; mode: string }[] = [];
  byo: Record<string, Record<string, string>> = {}; storageOverride: Record<string, string> = {}; checks = (frame: string, sections: CheckSection[]) => checksBox(this.checkLines, frame, sections); // Generic select: replay, preselect saved, spinner header, record.
  ask(title: string, body: string, options: Option[], sections: Sections, doneSections?: (value: string) => CheckSection[], allowBack = true): Promise<string> {
    const opts = allowBack ? [{ value: "__back", label: "Back to the previous question" }, ...options] : options; const saved = this.setup.saved(title, body); if (this.setup.replaying && saved && opts.some((o) => o.value === saved)) return Promise.resolve(saved); if (this.setup.replaying) this.setup.replaying = false;
    let idx = Math.max(0, opts.findIndex((o) => o.value !== "__back" && o.value !== "__header")); if (saved) { const si = opts.findIndex((o) => o.value === saved); if (si >= 0) idx = si; }
    let frame = 0; const render = (done = false) => drawScreen( this.checks(done ? "◐" : SPINNER[frame % 4], done && doneSections ? doneSections(opts[idx].value) : sections(SPINNER[frame % 4]))
      + "\n\n" + selectBox(title, body, opts, idx)); render(); return new Promise((resolve) => { const timer = setInterval(() => { frame++; render(); }, 250); const stop = listenKeys("select", (k) => { if (k === "up") { do { idx = Math.max(0, idx - 1); } while (opts[idx].value === "__header" && idx > 0); render(); }
        else if (k === "down") { do { idx = Math.min(opts.length - 1, idx + 1); } while (opts[idx].value === "__header" && idx < opts.length - 1); render(); }
        else if (k === "reset") resetNow();
        else if (k === "quit") process.exit(1);
        else if (k === "back" && allowBack) { idx = 0; finish("__back"); }
        else if (k === "enter") finish(opts[idx].value); }); const finish = (v: string) => { clearInterval(timer); render(true); stop(); this.setup.record(title, body, v); resolve(v); }; }); }
  // Generic text: replay, prefill saved/initial, secret masking, validate.
  askText(title: string, body: string, placeholder: string, sections: Sections, o: { secret?: boolean; hint?: string; initial?: string;
      validate?: (v: string) => string | undefined; doneSections?: (v: string) => CheckSection[] } = {}): Promise<string> { const saved = this.setup.saved(title, body); if (this.setup.replaying && saved !== undefined) return Promise.resolve(saved);
    if (this.setup.replaying) this.setup.replaying = false; let value = "", initial = o.initial ?? saved ?? "", frame = 0, error = ""; const hint = o.hint ?? "Lowercase letters, numbers and dashes · Enter confirms · Esc goes back";
    const render = (done = false) => drawScreen( this.checks(done ? "◐" : SPINNER[frame % 4], done && o.doneSections ? o.doneSections(value || "__back") : sections(SPINNER[frame % 4]))
      + "\n\n" + textBox(title, body, shownValue(value, initial, placeholder, !!o.secret), hint, error)); render(); return new Promise((resolve) => { const timer = setInterval(() => { frame++; render(); }, 250); const stop = listenKeys("text", (k) => { if (k === "reset") resetNow();
        else if (k === "quit") process.exit(1);
        else if (k === "back") finish("__back");
        else if (k === "erase") { if (value) value = value.slice(0, -1); else initial = ""; error = ""; render(); }
        else if (k === "enter") { const v = value || initial || placeholder; const err = o.validate ? o.validate(v) : (!/^[a-z0-9]([-a-z0-9]*[a-z0-9])?$/.test(v) || v.length > 63 ? "Not a valid namespace name." : undefined); if (err) { error = err; render(); return; }
          value = v; finish(v); } else if (typeof k === "object") { value += k.text; error = ""; render(); } }); const finish = (v: string) => { clearInterval(timer); if (v === "__back") value = ""; render(true); stop(); this.setup.record(title, body, v, !!o.secret); resolve(v); }; }); }
  async working<T>(title: string, body: string, sections: Sections, work: () => Promise<T>): Promise<T> { let frame = 0; const render = () => drawScreen(this.checks(SPINNER[frame % 4], sections(SPINNER[frame % 4]))
      + "\n\n" + workingBox(title, body, SPINNER[frame % 4])); render(); const timer = setInterval(() => { frame++; render(); }, 250); try { return await work(); } finally { clearInterval(timer); } }
  async connected(title: string, body: string, sections: Sections) { drawScreen(this.checks("✔", sections("✔")) + "\n\n" + connectedBox(title, body)); await new Promise((r) => setTimeout(r, 3000)); }
  // Field list with Back walking the list; returns false if Back at first.
  async fields(title: (f: string, i: number) => string, names: string[], prompt: (f: string) => string, placeholder: (f: string) => string,
    store: Record<string, string>, sections: Sections, initial?: (f: string) => string | undefined, after?: (f: string, v: string) => Promise<boolean>,
    o: { validate?: ((x: string) => string | undefined) | null; hint?: string; start?: number; doneSections?: (f: string, v: string) => CheckSection[] } = {}): Promise<boolean> {
    for (let i = o.start ?? 0; i < names.length; i++) { const f = names[i]; const v = await this.askText(title(f, i), pc.bold(prompt(f)), placeholder(f), sections, { secret: /password|secret/i.test(f), initial: store[f] ?? initial?.(f),
          hint: o.hint ?? "Enter confirms · Esc goes back", validate: o.validate === null ? undefined : o.validate ?? ((x) => x.trim() ? undefined : "Required."), doneSections: o.doneSections ? (v) => o.doneSections!(f, v) : undefined }); if (v === "__back") { if (i === 0) return false; i -= 2; continue; }
      store[f] = v; if (after && !(await after(f, v))) { i--; continue; } }
    return true; }
  nsSection = (infra?: string, services?: string, currentInfra = false): CheckSection => infra && services
      ? { label: "Namespaces", state: "done", summary: `infra=${greenVal(infra)}, services=${greenVal(services)}` } : { label: "Namespaces", state: "current", children: [
          ...(infra ? [{ label: "PrimeBrick infrastructure", state: "done" as const, value: infra }]
            : currentInfra ? [{ label: "PrimeBrick infrastructure", state: "current" as const }] : []),
          ...(infra && !services ? [{ label: "PrimeBrick services", state: "current" as const }] : []),
          ...(services ? [{ label: "PrimeBrick services", state: "done" as const, value: services }] : []) ] }; storageSection = (fast?: string, standard?: string, summary?: string): CheckSection => summary ? { label: "Storage", state: "done", summary }
    : { label: "Storage", state: "current", children: [ ...(fast ? [{ label: "Fast", state: "done" as const, value: fast }] : [{ label: "Fast", state: "current" as const }]),
        ...(fast && !standard ? [{ label: "Standard", state: "current" as const }] : []), ...(standard ? [{ label: "Standard", state: "done" as const, value: standard }] : []) ] };
  moduleStorage = (piece: Piece): string | null => this.storageOverride[piece.id] ?? (piece.tier === "none" ? null : this.storagePolicy === "default" ? (this.chosenStandard ?? "")
      : piece.tier === "hot" ? (this.chosenFast ?? "primebrick-fast (to create)") : (this.chosenStandard ?? "")); modulesSection = (current?: Piece): CheckSection => ({ label: "Modules", state: "current", children: [ ...this.decided.map((d) => d.mode === "disabled"
        ? { label: d.piece.label, state: "off" as const, value: "disabled" } : { label: d.piece.label, state: "done" as const,
            suffix: checksSuffix(d.piece, d.mode, this.byo[d.piece.id], this.nsInfra, this.moduleStorage(d.piece)) }),
      ...(current ? [{ label: current.label, state: "current" as const }] : []) ] }); modSections = (piece: Piece): Sections => () => [this.nsDone, this.storageDone, this.modulesSection(piece)]; async run() { enterScreen(); const cands = detectCandidates(); if (!cands.length) return this.fatal(
      `${pc.red("✘")}  ${pc.bold("No infra engine detected.")}\n\n${pc.yellow("Required:")}  Install k3s/k8s or Docker + Compose first, then re-run.`);
    const head = () => { this.checkLines = [`${pc.green("✔")}  Engine detected: ${blue(this.det.engineLabel)}`]; if (this.det.storageClasses.length)
        this.checkLines.push(`${pc.green("✔")}  StorageClasses: ${this.det.storageClasses .map((s) => violet(s.name) + (s.isDefault ? pc.dim(" (default)") : "")).join(", ")}`);
      this.checkLines.push(this.det.existingInfra ? `${pc.green("✔")}  Existing PrimeBrick: found (primebrick-infra)`
        : `\x1b[38;5;75m●\x1b[0m  Existing PrimeBrick: \x1b[38;5;75mnot yet configured\x1b[0m`); };
    this.det = detectionFor(cands[0]); head(); this.setup.load(); if (this.setup.answers.length > 0) { const q = Q.resume(this.setup.answers.length, SETUP_FILE); this.setup.suppress = true;
      const resume = await this.ask(q.title, q.body, q.options, () => [], () => [], false); this.setup.suppress = false; if (resume === "reset") this.setup.clear(); else this.setup.replaying = true; } else this.setup.save();
    if (cands.length > 1) { const q = Q.engineChoice(cands); const chosen = await this.ask(q.title, q.body, q.options, () => [], () => [], false);
      this.det = detectionFor(cands.find((c) => c.engine === chosen) ?? cands[0]); head(); }
    if (!this.det.storageClasses.length && this.det.engine !== "docker") return this.fatal(
      `${pc.red("✘")}  ${pc.bold("No StorageClass found and no cluster default.")}\n\n${pc.yellow("Required:")}  Volumes cannot be provisioned. Installer stops here.`);
    if (this.det.existingInfra && existsSync(SAVE_FILE)) { if (await rerunGate(this.checks("◐", []))) return; }
    let section = 0; while (section < 3) { if (section === 0) { await this.namespaces(); section = 1; }
      else if (section === 1) { section = await this.storage() ? 2 : 0; }
      else section = await this.modules() ? 3 : 1; }
    await this.confirm(); }
  fatal(body: string): never { console.log(fatalBox(body)); process.exit(1); }
  async namespaces() { this.nsInfra = "primebrick-infra"; this.nsServices = "primebrick-services"; this.nsMode = "create"; if (this.det.namespaces.includes(this.nsInfra) && this.det.namespaces.includes(this.nsServices)) return; let first = true; q1: while (true) { const q = Q.namespaces(this.det.engine);
      const answer = await this.ask(q.title, q.body, q.options, () => [this.nsSection()],
        (v) => [v === "create" ? this.nsSection("primebrick-infra", "primebrick-services") : this.nsSection()], false); first = false; this.nsMode = answer; if (answer === "create") break;
      if (answer === "reuse") { const pick = (what: string, step: string, chosen?: string) => this.ask( ` Setup question · Namespaces ${step} of 2 `,
          pc.bold(`Pick the ${what} namespace from the ones already on your ${this.det.engine === "k3s" ? "k3s" : "Kubernetes"}:`), this.det.namespaces.map((n) => ({ value: n, label: n })),
          () => [this.nsSection(chosen, undefined, !chosen)], (v) => [v === "__back" ? this.nsSection(chosen) : chosen ? this.nsSection(chosen, v) : this.nsSection(v)]); while (true) { const infra = await pick("PrimeBrick infrastructure", "1");
          if (infra === "__back") continue q1; const services = await pick("PrimeBrick services", "2", infra); if (services === "__back") continue; this.nsInfra = infra; this.nsServices = services; break q1; } }
      if (answer === "rename") { const store: Record<string, string> = {}; const ok = await this.fields( (_f, i) => ` Setup question · Namespaces ${i + 1} of 2 `, ["infra", "services"],
          (f) => f === "infra" ? "Type the PrimeBrick infrastructure namespace name:" : "Type the PrimeBrick services namespace name:",
          (f) => f === "infra" ? "primebrick-infra" : "primebrick-services", store, () => [this.nsSection(store.infra, undefined, !store.infra)], undefined, undefined,
          { validate: null, hint: "Lowercase letters, numbers and dashes · Enter confirms · Esc goes back", doneSections: (f, v) => [f === "infra" ? (v === "__back" ? this.nsSection() : this.nsSection(v)) : (v === "__back" ? this.nsSection(store.infra) : this.nsSection(store.infra, v))] });
        if (!ok) continue q1; this.nsInfra = store.infra; this.nsServices = store.services; break; } } }
  async storage(): Promise<boolean> { const det = this.det; const defaultSc = det.storageClasses.find((s) => s.isDefault)?.name ?? det.storageClasses[0]?.name;
    const fastSc = det.storageClasses.find((s) => /fast|ssd|nvme/i.test(s.name))?.name; this.nsDone = this.nsSection(this.nsInfra, this.nsServices); this.storagePolicy = "default"; this.chosenFast = fastSc; this.chosenStandard = defaultSc; while (true) { if (det.engine !== "docker") { const q = Q.storagePolicy(fastSc, defaultSc);
      const answer = await this.ask(q.title, q.body, q.options, () => [this.nsDone, { label: "Storage", state: "current" }],
        (v) => [this.nsDone, v === "__back" ? { label: "Storage", state: "current" } : this.storageSection(undefined, undefined, v === "best-practice"
            ? `PrimeBrick best practice (${greenVal(`${this.chosenFast} + ${this.chosenStandard}`)})` : `easy way (${greenVal(defaultSc ?? "")})`)]); if (answer === "__back") return false; this.storagePolicy = answer; }
    if (this.storagePolicy === "best-practice") { const fast = await this.verifyTier("1", "fast", fastSc, "Identified from its name."); if (fast === "__back") continue;
      this.chosenFast = fast; const standard = await this.verifyTier("2", "standard", defaultSc, "It is the cluster default.", fast); if (standard === "__back") continue; this.chosenStandard = standard; } break; }
    this.storageDone = this.storageSection(undefined, undefined, this.storagePolicy === "best-practice"
        ? `PrimeBrick best practice (${greenVal(`${this.chosenFast} + ${this.chosenStandard}`)})` : `easy way (${greenVal(defaultSc ?? "docker volumes")})`); return true; }
  async verifyTier(step: string, tier: string, identified: string | undefined, evidence: string, chosenFast?: string): Promise<string> {
    const todo: Sections = () => [this.nsDone, this.storageSection(chosenFast)]; while (true) { const answer = await this.ask(` Setup question · Storage ${step} of 2 `, identified
          ? `${pc.bold(`We identified ${violet(identified)} as the ${tier} StorageClass.`)}\n${evidence} Is that right?`
          : pc.bold(`We could not identify a ${tier} StorageClass. What should we do?`), identified ? [{ value: "yes", label: `Yes, use ${identified} as ${tier} (default)` },
             { value: "pick", label: `No, let me pick the ${tier} StorageClass` }, { value: "create", label: `No, create a new ${tier} path` }]
          : [{ value: "create", label: `Create primebrick-fast (fast path to define)` }, { value: "pick", label: `Let me pick the ${tier} StorageClass` }], todo,
          (v) => [this.nsDone, this.storageSection(chosenFast ?? (v === "yes" ? identified : undefined), chosenFast ? (v === "yes" ? identified : undefined) : undefined)]); if (answer === "__back" || answer === "yes") return answer === "yes" ? identified! : "__back";
      if (answer === "pick") { const picked = await this.ask(` Setup question · Storage ${step} of 2 `, pc.bold(`Pick the ${tier} StorageClass from the ones already on your ${this.det.engine === "k3s" ? "k3s" : "Kubernetes"}:`),
          this.det.storageClasses.map((s) => ({ value: s.name, label: s.name + (s.isDefault ? " (default)" : "") })), todo,
          (v) => [this.nsDone, this.storageSection(chosenFast ?? (v === "__back" ? undefined : v), chosenFast ? (v === "__back" ? undefined : v) : undefined)]); if (picked === "__back") continue; return picked; }
      const created = await this.createPath(step, tier, todo, chosenFast); if (created) return created; } }
  async createPath(step: string, tier: string, todo: Sections, chosenFast?: string): Promise<string | null> { let paths = mountOptions(tier); if (!paths.length) paths = [{ value: tier === "fast" ? "/mnt/ssd" : "/var/lib/primebrick", label: tier === "fast" ? "/mnt/ssd" : "/var/lib/primebrick" }];
    const path = await this.ask(` Setup question · Storage ${step} of 2 `, pc.bold(`Pick the ${tier} path on this node:`), paths, todo, (v) => [this.nsDone, this.storageSection(chosenFast ?? (v === "__back" ? undefined : `primebrick-${tier} (to create on ${v})`), chosenFast ? (v === "__back" ? undefined : `primebrick-${tier} (to create on ${v})`) : undefined)]); if (path === "__back") return null; const folder = `${path.replace(/\/$/, "")}/primebrick-storage`;
    const lines: string[] = []; let blocked = false; if (existsSync(folder)) { const items = readdirSync(folder); lines.push(items.length === 0 ? `${pc.green("✔")}  Folder ${folder} exists and is empty. We will reuse it.`
        : `${pc.yellow("⚠")}  Folder ${folder} exists with ${items.length} item(s). We will not delete anything.`);
    } else lines.push(`\x1b[38;5;75m●\x1b[0m  Folder ${folder} does not exist. We will create it.`); try { accessSync(existsSync(folder) ? folder : path, constants.W_OK); lines.push(`${pc.green("✔")}  Writable.`); }
    catch { blocked = true; lines.push(`${pc.red("✘")}  Not writable. Pick another path.`); }
    const scName = `primebrick-${tier}`; if (this.det.storageClasses.some((s) => s.name === scName)) { let configuredPath = ""; try { const cm = JSON.parse(sh(`kubectl -n kube-system get cm local-path-config-${tier} -o json`) ?? "{}");
        configuredPath = JSON.parse(cm.data["config.json"]).nodePathMap?.[0]?.paths?.[0] ?? ""; } catch {}
      if (configuredPath === folder)
        lines.push(`${pc.green("✔")}  StorageClass ${scName} already exists and points here. We will adopt it.`);
      else { blocked = true; lines.push(`${pc.red("✘")}  StorageClass ${scName} already exists${configuredPath ? ` and points to ${configuredPath}` : ""}. We cannot reuse that name here.`); }
    } else lines.push(`\x1b[38;5;75m●\x1b[0m  StorageClass ${scName} does not exist. We will create it.`); const verdict = await this.ask(` Setup question · Storage ${step} of 2 `, `${pc.bold(`Checking ${path}:`)}\n\n${lines.join("\n")}`,
      blocked ? [] : [{ value: "use", label: `Yes, use ${path} for ${tier} storage (default)` }], todo, (v) => [this.nsDone, this.storageSection(chosenFast ?? (v === "use" ? `primebrick-${tier} (to create on ${path})` : undefined), chosenFast ? (v === "use" ? `primebrick-${tier} (to create on ${path})` : undefined) : undefined)]); return verdict === "__back" ? null : `primebrick-${tier} (to create on ${path})`; }
  async modules(): Promise<boolean> { this.on = new Set(); this.decided = []; this.storageOverride = {}; const gateQ = Q.modulesGate(this.det.engine); const gate = await this.ask(gateQ.title, gateQ.body, gateQ.options, () => [this.nsDone, this.storageDone, this.modulesSection()], (v) => [this.nsDone, this.storageDone, v === "all"
        ? { label: "Modules", state: "done", summary: greenVal("small server all-in-one") } : this.modulesSection()]); if (gate === "__back") return false; if (gate === "all") { for (const piece of PIECES) { this.on.add(piece.id); this.decided.push({ piece, mode: "install" }); }
      return true; }
    for (let i = 0; i < PIECES.length; i++) { const piece = PIECES[i]; while (true) { const q = Q.module(piece, i, this.nsInfra, this.moduleStorage(piece));
        const answer = await this.ask(q.title, q.body, q.options, this.modSections(piece), (v) => [this.nsDone, this.storageDone, this.modulesSection(v === "__back" ? piece : undefined)]); if (answer === "__back") { if (i === 0) return false; this.decided.pop(); this.on.delete(PIECES[i - 1].id); i -= 2; break; }
        if (answer === "change-storage") { await this.changeStorage(piece); continue; }
        if (piece.id === "identity" && answer !== "byo") { if (await this.identity(piece, answer)) break; else continue; }
        if (answer === "install") { this.on.add(piece.id); this.decided.push({ piece, mode: "install" }); break; }
        if (answer === "disabled") { this.decided.push({ piece, mode: "disabled" }); break; }
        if (await this.byoFlow(piece)) break; } }
    return true; }
  async changeStorage(piece: Piece) { const sc = this.moduleStorage(piece); const picked = await this.ask(` Setup question · ${piece.label} storage `, pc.bold(`Pick the ${piece.label} StorageClass from the ones already on your ${this.det.engine === "k3s" ? "k3s" : "Kubernetes"}:`),
      [...this.det.storageClasses] .sort((a, b) => (a.name === sc ? -1 : b.name === sc ? 1 : 0)) .map((x) => ({ value: x.name, label: x.name === sc ? `${x.name} (best practice default)`
          : x.isDefault ? `${x.name} (k8s default)` : x.name })), this.modSections(piece)); if (picked !== "__back") this.storageOverride[piece.id] = picked; }
  async identity(piece: Piece, answer: string): Promise<boolean> { const store = this.byo[piece.id] = this.byo[piece.id] ?? {};
    store["Path"] = answer; const names = IDENTITY_FIELD_NAMES[answer], defs = IDENTITY_FIELDS[answer]; const ok = await this.fields( (f) => ` Setup question · Identity ${f.toLowerCase()} `, names, (f) => defs[names.indexOf(f)].prompt,
      (f) => f.toLowerCase(), store, this.modSections(piece), (f) => defs[names.indexOf(f)].initial); if (!ok) return false; if (answer === "ory-saml") { if (!(await this.samlMetadata(piece, store))) return false;
      await this.connected(" Setup question · Identity SAML metadata ", "SAML metadata verified.", this.modSections(piece)); const scim = await this.ask(Q.scim.title, Q.scim.body, Q.scim.options, this.modSections(piece)); if (scim === "__back") return false; store["SCIM"] = scim; }
    this.on.add(piece.id); this.decided.push({ piece, mode: "install" }); return true; }
  async samlMetadata(piece: Piece, store: Record<string, string>): Promise<boolean> { while (true) { const md = store["SAML metadata"] ?? ""; let mdOk = md.includes("EntityDescriptor") && md.includes("X509Certificate"); if (!mdOk && /^https:\/\//.test(md))
        mdOk = await this.working(" Setup question · Identity SAML metadata ", "Fetching your SAML metadata…", this.modSections(piece), async () => { try {
              const r = await fetch(md, { signal: AbortSignal.timeout(8000) }); const x = await r.text(); return r.ok && x.includes("EntityDescriptor") && x.includes("X509Certificate"); } catch { return false; } });
      if (mdOk) return true; const retry = await this.ask(" Setup question · Identity SAML metadata ", pc.bold("That SAML metadata is not valid.") + "\n"
          + pc.red("It must contain an EntityDescriptor with a signing certificate. Check it, then try again."), [{ value: "retry", label: "Try again" }], this.modSections(piece)); if (retry === "__back") return false;
      const again = await this.askText(" Setup question · Identity SAML metadata ", pc.bold("Paste the SAML metadata XML or type its URL:"), "saml metadata", this.modSections(piece),
        { hint: "Enter confirms · Esc goes back", validate: (x) => x.trim() ? undefined : "Required." }); if (again === "__back") return false; store["SAML metadata"] = again; } }
  // BYO: fields -> security (+auth fields) -> real probe -> error/Back loop.
  async byoFlow(piece: Piece): Promise<boolean> { const store = this.byo[piece.id] = this.byo[piece.id] ?? {}; if (piece.id === "identity") store["Path"] = "byo-oidc"; let step = 0, fieldStart = 0; while (step < 3) { if (step === 0) { const names = piece.byoFields;
        const ok = await this.fields( (f) => ` Setup question · ${piece.label} ${piece.byoFields.indexOf(f) + 1} of ${piece.byoFields.length} `, names,
          (f) => `Type your ${piece.label} ${f === "Issuer URL" || f === "Client ID" ? f : f.toLowerCase()}:`, (f) => f === "Port" ? String(piece.byoPort) : f.toLowerCase(),
          store, this.modSections(piece), undefined, async (f, v) => { if (!(piece.id === "postgres" && f === "User" && v.trim().toLowerCase() === "postgres")) return true; const warn = await this.ask(" Setup question · PostgreSQL user ", pc.yellow("⚠ postgres is the superuser.") + "\n"
                + "Best practice is a dedicated PrimeBrick user with minimum privileges, for example primebrick.",
              [{ value: "continue", label: "Continue with the postgres superuser (not recommended)" }], this.modSections(piece)); return warn !== "__back"; }, { start: fieldStart }); if (!ok) return false; fieldStart = 0; step = 1; continue; }
      if (step === 1) { if (piece.security) { const sec = await this.ask(piece.security.title, piece.security.body, piece.security.options, this.modSections(piece)); if (sec === "__back") { step = 0; fieldStart = 0; continue; }
          store[piece.security.key] = sec; const auth = piece.authFields?.(sec) ?? []; if (auth.length) { const ok = await this.fields( (f) => ` Setup question · ${piece.label} ${f.toLowerCase()} `, auth, (f) => `Type your ${piece.label} ${f.toLowerCase()}:`,
              (f) => f.toLowerCase(), store, this.modSections(piece)); if (!ok) continue; } }
        step = 2; continue; }
      const hostRaw = store["Host"] ?? store["Endpoint"] ?? store["Issuer URL"] ?? ""; const host = hostRaw.replace(/^https?:\/\//, "").split(/[:/]/)[0];
      const port = Number(store["Port"] ?? hostRaw.replace(/^https?:\/\//, "").match(/:(\d+)/)?.[1] ?? piece.byoPort); const verdict = await this.probe(piece, store, host, hostRaw, port); if (verdict !== "ok") { const err = BYO_ERRORS[verdict] ?? BYO_ERRORS.unreachable;
        const retry = await this.ask(` Setup question · ${piece.label} connection `, pc.bold(err.head(piece, host, port)) + "\n" + pc.red(err.detail(piece)),
          [{ value: "retry", label: "Try the connection again" }], this.modSections(piece)); if (retry === "__back") { const target = backTarget(piece, verdict); if (target === "security") step = 1;
          else { step = 0; const idx = piece.byoFields.findIndex((f) => target.includes(f)); fieldStart = idx >= 0 ? idx : 0; } }
        continue; }
      await this.connected(` Setup question · ${piece.label} connection `, `Connected to your ${piece.label} server at ${host}:${port}.`, this.modSections(piece)); if (piece.id === "postgres") { const next = await this.pgDatabase(piece, store, host, port); if (next !== "done") { step = next === "user" ? 0 : next; if (next === "user") fieldStart = Math.max(0, piece.byoFields.indexOf("User")); continue; } }
      step = 3; }
    this.decided.push({ piece, mode: "byo" }); return true; }
  probe(piece: Piece, s: Record<string, string>, host: string, hostRaw: string, port: number) { const title = ` Setup question · ${piece.label} connection `; return this.working(title, `Connecting to your ${piece.label} server at ${host}:${port}…`, this.modSections(piece), async (): Promise<string> => { switch (piece.probe) {
          case "s3": return s3Check(hostRaw, s["Security"] === "https-verify", s["CaCert"], s["Access key"], s["Secret key"], s["Bucket"]);
          case "redis": return redisCheck(host, port, s["Security"] === "tls-password" ? s["Password"] : undefined); case "nats": return natsCheck(host, port, s["Security"] ?? "none", s["User"], s["Password"]);
          case "oidc": return oidcCheck(s["Issuer URL"] ?? ""); case "postgres": return postgresCheck(host, port, s["User"], s["Password"], s["SslMode"] ?? "disable", s["CaCert"]); default: return "ok"; } }); }
  // PostgreSQL BYO: census databases, pick existing or create new.
  async pgDatabase(piece: Piece, store: Record<string, string>, host: string, port: number): Promise<"done" | "user" | 1> { const sslMode = store["SslMode"] ?? "disable"; while (true) { let dbs: string[];
      try { dbs = await pgDatabases(host, port, store["User"], store["Password"], sslMode, store["CaCert"]); } catch (e: any) { const msg = String(e?.message ?? e); if (sslMode === "verify-full" && !store["CaCert"] && /cert|self.signed|unable to verify|issuer/i.test(msg)) {
          const caPath = await this.askText(" Setup question · PostgreSQL CA certificate ", pc.bold("The server certificate is not trusted by the system store.") + "\n"
              + "We need the certificate authority (CA) certificate. Type the path to the CA PEM file on this node:", "/path/to/ca.pem", this.modSections(piece),
            { hint: "Enter confirms · Esc goes back", validate: (x) => { try { return readFileSync(x.trim(), "utf8").includes("BEGIN CERTIFICATE")
                    ? undefined : "That file does not contain a PEM certificate."; } catch { return "Cannot read that file."; } } }); if (caPath === "__back") return 1; store["CaCert"] = readFileSync(caPath.trim(), "utf8"); continue; }
        const retry = await this.ask(" Setup question · PostgreSQL database ", pc.bold(`Could not connect to your PostgreSQL server at ${host}:${port}.`)
            + "\n" + pc.red(msg.slice(0, 120)), [{ value: "retry", label: "Try the connection again" }], this.modSections(piece)); if (retry === "__back") return "user"; continue; }
      const pick = await this.ask(" Setup question · PostgreSQL database ", pc.bold("Pick the database PrimeBrick will use on your PostgreSQL server:"),
        [{ value: "__create", label: "Create a new database" }, ...(dbs.includes("primebrick") ? [{ value: "primebrick", label: "primebrick (best practice default)" }]
           : [{ value: "__create_primebrick", label: "Create primebrick (best practice default)" }]), ...dbs.filter((d) => d !== "primebrick").map((d) => ({ value: d, label: d }))],
        this.modSections(piece)); if (pick === "__back") return 1; if (pick === "__create_primebrick") { store["Database"] = "primebrick"; store["CreateDatabase"] = "true"; return "done"; }
      if (pick === "__create") { const name = await this.askText(" Setup question · PostgreSQL database ", pc.bold("Type the new database name:"), "primebrick", this.modSections(piece),
          { hint: "Lowercase letters, numbers and underscores · Enter confirms · Esc goes back",
            validate: (x) => /^[a-z_][a-z0-9_]*$/.test(x.trim()) ? undefined : "Not a valid database name." }); if (name === "__back") continue; store["Database"] = name; store["CreateDatabase"] = "true"; return "done"; }
      store["Database"] = pick; return "done"; } }
  async confirm() { const storage: Record<string, string> = {}; if (this.det.engine !== "docker")
      for (const piece of PIECES)
        if (this.on.has(piece.id) && piece.tier !== "none")
          storage[piece.id] = this.moduleStorage(piece) ?? ""; this.setup.suppress = true; const go = await this.ask(Q.confirm.title, Q.confirm.body, Q.confirm.options, () => [this.nsDone, this.storageDone, this.modulesSection()],
      () => [this.nsDone, this.storageDone, this.modulesSection()], false); this.setup.suppress = false; this.setup.confirmed = true; this.setup.save(); const survey = { version: "0.1.8", engine: this.det.engine, namespaces: { mode: this.nsMode, infra: this.nsInfra, services: this.nsServices },
      pieces: Object.fromEntries(PIECES.map((x) => [x.id, this.on.has(x.id) ? { mode: "install", storageClass: storage[x.id] ?? null }
        : { mode: x.id === "clamav" ? "disabled" : "byo", byo: this.byo[x.id] ?? null }])), credentials: "generated-cluster-secrets", savedAt: new Date().toISOString(), };
    writeFileSync(SAVE_FILE, JSON.stringify(survey, null, 2) + "\n"); if (go === "bricks") { drawScreen(this.checks("✔", [this.nsDone, this.storageDone, this.modulesSection()])
        + "\n\n" + infoBox(" Setup question · Bricks ", pc.bold("Phase 2 of 2 · PrimeBrick bricks")
          + "\n\nBrick configuration comes next. Your infrastructure choices are saved.")); return; }
    leaveScreen(); console.log("Setup saved. Run the installer again to continue with Phase 2."); } }
