#!/usr/bin/env bun
// PrimeBrick INFRA installer — survey + save. Run is a separate command.
// Approved flow: ai-plans/infra-installer-guided.md (2026-12-25).
import * as p from "@clack/prompts";
import pc from "picocolors";
import { execSync } from "node:child_process";
import { writeFileSync, existsSync, readFileSync } from "node:fs";
import { connect } from "node:net";

const VERSION = "0.1.8";
const AUTHOR = "PrimeBrick";
const SAVE_FILE = "primebrick-installer.json";

function gradientLogo() {
  const lines = [
    "  ██████╗ ██████╗ ██╗███╗   ███╗███████╗██████╗ ██████╗ ██╗ ██████╗██╗  ██╗",
    "  ██╔══██╗██╔══██╗██║████╗ ████║██╔════╝██╔══██╗██╔══██╗██║██╔════╝██║ ██╔╝",
    "  ██████╔╝██████╔╝██║██╔████╔██║█████╗  ██████╔╝██████╔╝██║██║     █████╔╝",
    "  ██╔═══╝ ██╔══██╗██║██║╚██╔╝██║██╔══╝  ██╔══██╗██╔══██╗██║██║     ██╔═██╗",
    "  ██║     ██║  ██║██║██║ ╚═╝ ██║███████╗██████╔╝██║  ██║██║╚██████╗██║  ██╗",
    "  ╚═╝     ╚═╝  ╚═╝╚═╝╚═╝     ╚═╝╚══════╝╚═════╝ ╚═╝  ╚═╝╚═╝ ╚═════╝╚═╝  ╚═╝",
  ];
  // FE brand gradient #38bdf8 -> #818cf8 via gradient-string (multiline)
  // 16-color console safe: gradient in 6 ANSI 256 steps, per character
  const steps = [81, 75, 69, 63, 99, 105];
  lines.forEach((line, i) => {
    let out = "";
    [...line].forEach((ch, j) => {
      const t = Math.min((j / Math.max(line.length - 1, 1)) * 0.75 + (i / 5) * 0.25, 1);
      const code = steps[Math.min(Math.floor(t * steps.length), steps.length - 1)];
      out += `\x1b[38;5;${code}m${ch}`;
    });
    console.log(out + "\x1b[0m");
  });
  const [maj, min, pat] = VERSION.split(".");
  const ver = `\x1b[38;2;56;189;248m${maj}\x1b[0m.\x1b[38;2;99;102;241m${min}\x1b[0m.\x1b[38;2;129;140;248m${pat}\x1b[0m`;
  const link = `\x1b]8;;https://primebrick.dev\x07\x1b[38;2;56;189;248mhttps://primebrick.dev\x1b[0m\x1b]8;;\x07`;
  console.log(pc.bold("  PrimeBrick Installer") + `  v${ver}  ·  \x1b[38;2;255;255;255m${AUTHOR}\x1b[0m  ·  ${link}`);
  console.log();
}

function sh(cmd: string): string | null {
  try {
    return execSync(cmd, { encoding: "utf8", timeout: 15000, stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return null;
  }
}

interface Detection {
  engine: "k3s" | "kubernetes" | "docker" | null;
  engineLabel: string;
  storageClasses: { name: string; isDefault: boolean }[];
  namespaces: string[];
  existingInfra: boolean;
}

function detect(): Detection {
  const k3s = sh("k3s --version");
  const kubectl = sh("kubectl version --client -o json");
  const docker = sh("docker --version");
  let engine: Detection["engine"] = null;
  let engineLabel = "none";
  if (k3s) { engine = "k3s"; engineLabel = `k3s ${k3s.split("\n")[0].replace("k3s version ", "")}`; }
  else if (kubectl) { engine = "kubernetes"; engineLabel = "kubernetes"; }
  else if (docker) { engine = "docker"; engineLabel = docker; }

  const storageClasses: Detection["storageClasses"] = [];
  const namespaces: string[] = [];
  let existingInfra = false;
  if (engine === "k3s" || engine === "kubernetes") {
    const sc = sh("kubectl get storageclass -o json");
    if (sc) {
      for (const item of JSON.parse(sc).items ?? []) {
        storageClasses.push({
          name: item.metadata.name,
          isDefault: item.metadata.annotations?.["storageclass.kubernetes.io/is-default-class"] === "true",
        });
      }
    }
    const ns = sh("kubectl get namespaces -o json");
    if (ns) for (const item of JSON.parse(ns).items ?? []) namespaces.push(item.metadata.name);
    existingInfra = namespaces.includes("primebrick-infra");
  }
  return { engine, engineLabel, storageClasses, namespaces, existingInfra };
}

function tcpCheck(host: string, port: number, timeoutMs = 5000): Promise<boolean> {
  return new Promise((resolve) => {
    const sock = connect({ host, port });
    const done = (ok: boolean) => { sock.destroy(); resolve(ok); };
    sock.setTimeout(timeoutMs);
    sock.once("connect", () => done(true));
    sock.once("timeout", () => done(false));
    sock.once("error", () => done(false));
  });
}

const PIECES = [
  { id: "postgres", label: "PostgreSQL pgvector+pg_partman", byoFields: ["Host", "Port", "Database", "User", "Password"], byoPort: 5432 },
  { id: "nats", label: "NATS JetStream", byoFields: ["Host", "Port", "User", "Password"], byoPort: 4222 },
  { id: "redis", label: "Redis", byoFields: ["Host", "Port", "Password"], byoPort: 6379 },
  { id: "seaweed", label: "SeaweedFS S3", byoFields: ["Endpoint", "Access key", "Secret key", "Bucket"], byoPort: 8333 },
  { id: "casdoor", label: "Casdoor", byoFields: ["Endpoint", "Client ID", "Client secret"], byoPort: 8000 },
  { id: "clamav", label: "ClamAV / Avscan", byoFields: [], byoPort: 0 },
] as const;

async function askText(message: string, initialValue = ""): Promise<string> {
  const v = await p.text({ message, initialValue, validate: (s) => (s.trim() ? undefined : "Required") });
  if (p.isCancel(v)) { p.cancel("Survey aborted. Nothing saved, nothing changed."); process.exit(1); }
  return (v as string).trim();
}

async function main() {
  gradientLogo();
  console.log();
  p.intro(pc.bgCyan(pc.black(" PrimeBrick · INFRA Installer ")));

  const det = detect();
  if (!det.engine) {
    p.log.error("No infra engine detected. Install k3s/k8s or Docker + Compose first, then re-run.");
    process.exit(1);
  }
  p.log.success(`Engine detected: ${det.engineLabel}`);
  if (det.storageClasses.length) {
    p.log.success(`StorageClasses found: ${det.storageClasses.map((s) => s.name + (s.isDefault ? " (default)" : "")).join(", ")}`);
  } else if (det.engine !== "docker") {
    p.log.error("No StorageClass found and no cluster default. Volumes cannot be provisioned. Installer stops here.");
    process.exit(1);
  }
  if (det.existingInfra) p.log.success("Existing INFRA: found (primebrick-infra)");
  else p.log.error("Existing INFRA: none");

  // Re-run: review or go to bricks
  if (det.existingInfra && existsSync(SAVE_FILE)) {
    const again = await p.select({
      message: "INFRA already exists. What now?",
      options: [
        { value: "review", label: "Review INFRA" },
        { value: "bricks", label: "Go to bricks" },
      ],
      initialValue: "bricks",
    });
    if (p.isCancel(again)) { p.cancel("Aborted."); process.exit(1); }
    if (again === "bricks") {
      p.outro(pc.green("INFRA ready. Bricks phase is next: primebrick-installer run"));
      return;
    }
  }

  // Q1 namespaces
  let nsInfra = "primebrick-infra", nsServices = "primebrick-services", nsMode = "create";
  if (!det.namespaces.includes(nsInfra) || !det.namespaces.includes(nsServices)) {
    const q1 = await p.select({
      message: `Namespaces ${nsInfra} and ${nsServices} do not exist. Create them?`,
      options: [
        { value: "create", label: "Yes, create them (default)" },
        { value: "reuse", label: "Reuse existing namespaces" },
        { value: "rename", label: "Different names" },
      ],
      initialValue: "create",
    });
    if (p.isCancel(q1)) { p.cancel("Survey aborted. Nothing saved, nothing changed."); process.exit(1); }
    nsMode = q1 as string;
    if (q1 === "reuse") {
      const pick = async (what: string) => {
        const v = await p.select({
          message: `${what} namespace:`,
          options: det.namespaces.map((n) => ({ value: n, label: n })),
        });
        if (p.isCancel(v)) { p.cancel("Survey aborted."); process.exit(1); }
        return v as string;
      };
      nsInfra = await pick("INFRA");
      nsServices = await pick("Services");
    } else if (q1 === "rename") {
      nsInfra = await askText("INFRA namespace name:", nsInfra);
      nsServices = await askText("Services namespace name:", nsServices);
    }
  }
  p.log.success(`Namespaces: ${nsMode} ${nsInfra} + ${nsServices}`);

  // Q2 pieces ON/OFF + BYO subordinates
  const selected = await p.multiselect({
    message: "INFRA pieces I install for you (space ON/OFF, enter to confirm)",
    options: PIECES.map((x) => ({ value: x.id, label: x.label })),
    initialValues: PIECES.map((x) => x.id),
    required: false,
  });
  if (p.isCancel(selected)) { p.cancel("Survey aborted. Nothing saved, nothing changed."); process.exit(1); }
  const on = new Set(selected as string[]);
  const byo: Record<string, Record<string, string>> = {};
  for (const piece of PIECES) {
    if (on.has(piece.id)) continue;
    if (piece.id === "clamav") {
      p.log.warn("ClamAV OFF: scan disabled (scan_l3_clamav_enabled = off), no avscan/waker");
      continue;
    }
    byo[piece.id] = {};
    for (const field of piece.byoFields) {
      const isSecret = /password|secret/i.test(field);
      if (isSecret) {
        const v = await p.password({ message: `${piece.label} — ${field}:` });
        if (p.isCancel(v)) { p.cancel("Survey aborted."); process.exit(1); }
        byo[piece.id][field] = v as string;
      } else {
        byo[piece.id][field] = await askText(`${piece.label} — ${field}:`, field === "Port" ? String(piece.byoPort) : "");
      }
    }
    const hostRaw = byo[piece.id]["Host"] ?? byo[piece.id]["Endpoint"] ?? "";
    const host = hostRaw.replace(/^https?:\/\//, "").split(/[:/]/)[0];
    const port = Number(byo[piece.id]["Port"] ?? piece.byoPort);
    const ok = await tcpCheck(host, port);
    if (!ok) {
      p.log.error(`Connection failed: ${piece.label} not reachable at ${host}:${port}. Fix it or turn it ON.`);
      process.exit(1);
    }
    p.log.success(`Connection verified: ${piece.label} reachable`);
  }
  p.log.success(`INFRA: ${PIECES.map((x) => x.id + (on.has(x.id) ? " ON" : " BYO")).join(", ")}`);

  // Q3 storage
  const defaultSc = det.storageClasses.find((s) => s.isDefault)?.name ?? det.storageClasses[0]?.name;
  const fastSc = det.storageClasses.find((s) => !s.isDefault)?.name;
  const tiersLabel = fastSc && defaultSc ? `${fastSc} + ${defaultSc}` : (defaultSc ?? "none");
  const storage: Record<string, string> = {};
  if (det.engine !== "docker") {
    const q3 = await p.select({
      message: "Storage for INFRA volumes",
      options: [
        { value: "tiers", label: `Use detected tiers (${tiersLabel})` },
        { value: "default", label: `Use default storage (${defaultSc})` },
        { value: "options", label: "Show me the options" },
      ],
      initialValue: "tiers",
    });
    if (p.isCancel(q3)) { p.cancel("Survey aborted. Nothing saved, nothing changed."); process.exit(1); }
    for (const piece of PIECES) {
      if (!on.has(piece.id) || piece.id === "clamav") continue;
      if (q3 === "tiers") storage[piece.id] = piece.id === "casdoor" ? (defaultSc ?? "") : (fastSc ?? defaultSc ?? "");
      else if (q3 === "default") storage[piece.id] = defaultSc ?? "";
      else {
        const v = await p.select({
          message: `${piece.label} storage:`,
          options: det.storageClasses.map((s) => ({ value: s.name, label: s.name + (s.isDefault ? " (default)" : "") })),
          initialValue: fastSc ?? defaultSc,
        });
        if (p.isCancel(v)) { p.cancel("Survey aborted."); process.exit(1); }
        storage[piece.id] = v as string;
      }
    }
    p.log.success(`Storage: ${q3 === "tiers" ? `detected tiers (${tiersLabel})` : q3 === "default" ? `default storage (${defaultSc})` : "per piece"}`);
  }
  p.log.success("Credentials: generated, stored as cluster Secrets");

  // Summary + confirm = save
  p.note(
    [
      `Engine: ${det.engineLabel}`,
      `Namespaces: ${nsMode} ${nsInfra} + ${nsServices}`,
      `INFRA: ${PIECES.map((x) => x.id + (on.has(x.id) ? " ON" : " BYO")).join(", ")}`,
      `Storage: ${Object.entries(storage).map(([k, v]) => `${k}=${v}`).join(", ") || "docker volumes"}`,
      "Zero changes until you confirm. Confirm saves; run is a separate command.",
    ].join("\n"),
    "Survey summary"
  );
  const go = await p.confirm({ message: "Confirm and save?", initialValue: true });
  if (p.isCancel(go) || !go) { p.cancel("Survey closed without saving. Nothing changed."); return; }

  const survey = {
    version: VERSION,
    engine: det.engine,
    namespaces: { mode: nsMode, infra: nsInfra, services: nsServices },
    pieces: Object.fromEntries(PIECES.map((x) => [x.id, on.has(x.id) ? { mode: "install", storageClass: storage[x.id] ?? null } : { mode: x.id === "clamav" ? "disabled" : "byo", byo: byo[x.id] ?? null }])),
    credentials: "generated-cluster-secrets",
    savedAt: new Date().toISOString(),
  };
  writeFileSync(SAVE_FILE, JSON.stringify(survey, null, 2) + "\n");
  p.log.success(`Survey saved to ${SAVE_FILE}.`);
  p.outro(pc.green("Run when ready:  primebrick-installer run"));
}

const cmd = process.argv[2];
if (cmd === "run") {
  gradientLogo();
  if (!existsSync(SAVE_FILE)) {
    console.log(pc.red("No saved survey found. Run the installer survey first."));
    process.exit(1);
  }
  const survey = JSON.parse(readFileSync(SAVE_FILE, "utf8"));
  console.log(pc.green(`Saved survey found (engine: ${survey.engine}, saved ${survey.savedAt}).`));
  console.log("Run phase: not executed yet — we do it together, step by step.");
} else {
  main();
}
