#!/usr/bin/env bun
import "./force-color";
// PrimeBrick INFRA installer — survey + save. Run is a separate command.
// Approved flow: ai-plans/infra-installer-guided.md (2026-12-25).
import * as p from "@clack/prompts";
import pc from "picocolors";
import boxen from "boxen";
import chalk from "chalk";
import Table from "cli-table3";
import { execSync, spawnSync } from "node:child_process";
import { writeFileSync, existsSync, readFileSync, readdirSync, accessSync, constants, unlinkSync } from "node:fs";
import { connect } from "node:net";
import { connect as tlsConnect } from "node:tls";
import { createHash, createHmac } from "node:crypto";

const VERSION = "0.1.8";
const BOX_WIDTH = 78;
const AUTHOR = "PrimeBrick";
const SAVE_FILE = "primebrick-installer.json";
const SETUP_FILE = "primebrick-installer-setup.json";
// Resumable setup: every answer is saved as it is given, secrets
// base64-obfuscated (not encryption). Resume replays saved answers
// until the first unanswered question. Delete the file to reset.
type SetupAnswer = { step: string; question: string; answer: string; secret?: boolean };
let setupAnswers: SetupAnswer[] = [];
let setupConfirmed = false;
let replaying = false;
let suppressRecord = false;
const setupKey = (title: string, body: string) => (title + "|" + body).replace(/\x1b\[[0-9;]*m/g, "").replace(/\s+/g, " ").trim();
const saveSetup = () => { try { writeFileSync(SETUP_FILE, JSON.stringify({ version: VERSION, confirmed: setupConfirmed, answers: setupAnswers }, null, 2) + "\n"); } catch {} };
const loadSetup = () => { try { const s = JSON.parse(readFileSync(SETUP_FILE, "utf8")); setupAnswers = s.answers ?? []; setupConfirmed = !!s.confirmed; } catch { setupAnswers = []; } };
const recordAnswer = (title: string, body: string, answer: string, secret = false) => {
  if (suppressRecord) return;
  if (answer === "__back") { replaying = false; return; }
  const step = setupKey(title, body);
  const stored = secret ? "b64:" + Buffer.from(answer).toString("base64") : answer;
  const i = setupAnswers.findIndex((a) => a.step === step);
  const entry = { step, question: body.replace(/\x1b\[[0-9;]*m/g, ""), answer: stored, ...(secret ? { secret: true } : {}) };
  if (i >= 0) setupAnswers[i] = entry; else setupAnswers.push(entry);
  saveSetup();
};
const resetNow = (): never => {
  for (const f of [SETUP_FILE, SAVE_FILE]) { try { unlinkSync(f); } catch {} }
  process.stdout.write("\x1b[?1049l");
  const child = spawnSync(process.argv[0], process.argv.slice(1), { stdio: "inherit" });
  process.exit(child.status ?? 0);
};
const savedAnswer = (title: string, body: string): string | undefined => {
  const a = setupAnswers.find((x) => x.step === setupKey(title, body));
  if (!a) return undefined;
  return a.secret && a.answer.startsWith("b64:") ? Buffer.from(a.answer.slice(4), "base64").toString() : a.answer;
};
let BANNER = "";
let lastDrawn = "";
const drawScreen = (screen: string) => {
  const rows = process.stdout.rows || 45;
  let lines = (BANNER + screen).split("\n");
  if (lines.length > rows) lines = lines.slice(lines.length - rows);
  const full = lines.join("\n");
  if (full === lastDrawn) return;
  lastDrawn = full;
  process.stdout.write("\x1b[?2026h\x1b[H\x1b[2J\x1b[H" + full + "\x1b[?2026l");
};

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
  const outLines: string[] = [];
  lines.forEach((line, i) => {
    let out = "";
    [...line].forEach((ch, j) => {
      const t = Math.min((j / Math.max(line.length - 1, 1)) * 0.75 + (i / 5) * 0.25, 1);
      const code = steps[Math.min(Math.floor(t * steps.length), steps.length - 1)];
      out += `\x1b[38;5;${code}m${ch}`;
    });
    outLines.push(out + "\x1b[0m");
  });
  const [maj, min, pat] = VERSION.split(".");
  const ver = `\x1b[38;2;56;189;248m${maj}\x1b[0m.\x1b[38;2;99;102;241m${min}\x1b[0m.\x1b[38;2;129;140;248m${pat}\x1b[0m`;
  const link = `\x1b]8;;https://primebrick.dev\x07\x1b[38;2;56;189;248mhttps://primebrick.dev\x1b[0m\x1b]8;;\x07`;
  outLines.push(pc.bold("  PrimeBrick Installer") + `  v${ver}  ·  \x1b[38;2;255;255;255m${AUTHOR}\x1b[0m  ·  ${link}`);
  return outLines.join("\n");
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

// Real Redis protocol check over TLS: AUTH (when password given) + PING.
async function s3Check(endpoint: string, verifyCa = false, ca?: string, accessKey = "", secretKey = "", bucket = ""): Promise<"ok" | "tls" | "unreachable" | "auth" | "bucket" | "nots3"> {
  try {
    const base = endpoint.startsWith("http") ? endpoint.replace(/\/$/, "") : `https://${endpoint}`;
    const url = new URL(`${base}/${encodeURIComponent(bucket)}`);
    const now = new Date();
    const amzDate = now.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    const dateStamp = amzDate.slice(0, 8);
    const payloadHash = createHash("sha256").update("").digest("hex");
    const canonicalHeaders = `host:${url.host}\nx-amz-content-sha256:${payloadHash}\nx-amz-date:${amzDate}\n`;
    const signedHeaders = "host;x-amz-content-sha256;x-amz-date";
    const canonicalRequest = ["HEAD", url.pathname, "", canonicalHeaders, signedHeaders, payloadHash].join("\n");
    const scope = `${dateStamp}/us-east-1/s3/aws4_request`;
    const stringToSign = ["AWS4-HMAC-SHA256", amzDate, scope, createHash("sha256").update(canonicalRequest).digest("hex")].join("\n");
    const kDate = createHmac("sha256", `AWS4${secretKey}`).update(dateStamp).digest();
    const kRegion = createHmac("sha256", kDate).update("us-east-1").digest();
    const kService = createHmac("sha256", kRegion).update("s3").digest();
    const kSigning = createHmac("sha256", kService).update("aws4_request").digest();
    const signature = createHmac("sha256", kSigning).update(stringToSign).digest("hex");
    const res = await fetch(url, { method: "HEAD", signal: AbortSignal.timeout(5000), tls: { rejectUnauthorized: verifyCa, ...(ca ? { ca } : {}) }, headers: { "x-amz-content-sha256": payloadHash, "x-amz-date": amzDate, Authorization: `AWS4-HMAC-SHA256 Credential=${accessKey}/${scope}, SignedHeaders=${signedHeaders}, Signature=${signature}` } } as any);
    if (res.status === 200) return "ok";
    if (res.status === 403) return "auth";
    if (res.status === 404) return "bucket";
    return "nots3";
  } catch (e: any) {
    const m = String(e?.message ?? e) + String(e?.cause?.message ?? "") + String(e?.cause?.code ?? "");
    return /tls|ssl|handshake|certificate|wrong version|packet|record/i.test(m) ? "tls" : "unreachable";
  }
}
function redisCheck(host: string, port: number, password?: string): Promise<"ok" | "wrongpass" | "noauth" | "tls" | "unreachable" | "notredis"> {
  return new Promise((resolve) => {
    const sock = tlsConnect({ host, port, rejectUnauthorized: false, ...(/^[0-9.]+$/.test(host) ? {} : { servername: host }) });
    let buf = ""; let stage = password ? "auth" : "ping"; let done = false; let secure = false; let tcp = false;
    const finish = (r: "ok" | "wrongpass" | "noauth" | "tls" | "unreachable" | "notredis") => { if (!done) { done = true; sock.destroy(); resolve(r); } };
    sock.setTimeout(5000);
    sock.once("connect", () => { tcp = true; });
    sock.once("timeout", () => finish(secure ? "notredis" : tcp ? "tls" : "unreachable"));
    sock.once("error", (e: any) => {
      if (secure) return finish("notredis");
      const code = String(e?.code ?? "");
      finish(/ECONNREFUSED|ETIMEDOUT|EHOSTUNREACH|ENETUNREACH|ENOTFOUND|EAI_AGAIN/.test(code) ? "unreachable" : "tls");
    });
    sock.once("secureConnect", () => {
      secure = true;
      sock.write(password ? `AUTH ${password}\r\n` : "PING\r\n");
    });
    sock.on("data", (d) => {
      buf += d.toString();
      if (stage === "auth") {
        if (buf.startsWith("+OK")) { stage = "ping"; buf = ""; sock.write("PING\r\n"); }
        else if (/WRONGPASS|invalid password/i.test(buf)) finish("wrongpass");
        else if (/NOAUTH/i.test(buf)) finish("noauth");
        else if (buf.startsWith("-")) finish("wrongpass");
        else if (buf.length > 8) finish("notredis");
      } else {
        if (buf.includes("+PONG")) finish("ok");
        else if (/NOAUTH/i.test(buf)) finish("noauth");
        else if (/WRONGPASS/i.test(buf)) finish("wrongpass");
        else if (buf.startsWith("-")) finish("notredis");
        else if (buf.length > 8) finish("notredis");
      }
    });
  });
}

function natsCheck(host: string, port: number, security: string, user?: string, password?: string): Promise<"ok" | "auth" | "tls" | "unreachable" | "notnats" | "nojetstream"> {
  return new Promise((resolve) => {
    let buf = ""; let stage = "info"; let done = false;
    const finish = (r: any) => { if (!done) { done = true; try { sock.destroy(); } catch {} resolve(r); } };
    const sendConnect = () => {
      stage = "connect"; buf = "";
      const opts: any = { verbose: false, pedantic: false, name: "primebrick-installer" };
      if (user) { opts.user = user; opts.pass = password ?? ""; }
      sock.write(`CONNECT ${JSON.stringify(opts)}\r\nPING\r\n`);
    };
    const onData = (d: Buffer) => {
      buf += d.toString();
      if (stage === "info") {
        if (buf.startsWith("INFO ")) {
          const line = buf.split("\r\n")[0];
          let info: any = {}; try { info = JSON.parse(line.slice(5)); } catch {}
          if (security === "tls-auth" && !info.tls_required) return finish("tls");
          if (!info.jetstream) return finish("nojetstream");
          if (security === "tls-auth") {
            // NATS TLS is an upgrade after the plain INFO, not TLS from byte zero.
            stage = "tls"; buf = "";
            sock.removeListener("data", onData);
            const plain = sock;
            sock = tlsConnect({ socket: plain, rejectUnauthorized: false, ...(/^[0-9.]+$/.test(host) ? {} : { servername: host }) });
            sock.setTimeout(5000);
            sock.once("timeout", () => finish("unreachable"));
            sock.once("error", (e: any) => finish(/tls|ssl|handshake|certificate|wrong version|packet|record/i.test(String(e?.message ?? e)) ? "tls" : "unreachable"));
            sock.once("secureConnect", sendConnect);
            sock.on("data", onData);
          } else sendConnect();
        } else if (buf.length > 8) finish("notnats");
      } else if (stage === "connect") {
        if (buf.includes("PONG")) finish("ok");
        else if (/-ERR.*(Authorization|authentication|permission)/i.test(buf)) finish("auth");
        else if (buf.includes("-ERR")) finish("auth");
      }
    };
    let sock: any = connect({ host, port });
    sock.setTimeout(5000);
    sock.once("timeout", () => finish("unreachable"));
    sock.once("error", (e: any) => finish(/tls|ssl|handshake|certificate|wrong version|packet|record/i.test(String(e?.message ?? e)) ? "tls" : "unreachable"));
    sock.on("data", onData);
  });
}
async function postgresCheck(host: string, port: number, user: string, password: string, sslMode: string, ca?: string): Promise<"ok" | "auth" | "tls" | "unreachable"> {
  try {
    const sql = new (Bun as any).SQL({ hostname: host, port, username: user, password, database: "postgres", connectionTimeout: 5, tls: sslMode === "disable" ? false : sslMode === "verify-full" ? { rejectUnauthorized: true, ...(ca ? { ca } : {}) } : { rejectUnauthorized: false } });
    await sql`SELECT 1`;
    await sql.close();
    return "ok";
  } catch (e: any) {
    const m = String(e?.message ?? e) + String(e?.cause?.message ?? "");
    if (/password authentication failed|no pg_hba|role .* does not exist|authentication/i.test(m)) return "auth";
    if (/ssl|tls|certificate|self.signed|unable to verify|issuer/i.test(m)) return "tls";
    return "unreachable";
  }
}

async function oidcCheck(issuer: string): Promise<"ok" | "tls" | "unreachable" | "notoidc" | "badissuer" | "nojwks"> {
  const base = issuer.replace(/\/+$/, "");
  let disc: any;
  try {
    const r = await fetch(base + "/.well-known/openid-configuration", { signal: AbortSignal.timeout(8000) });
    if (!r.ok) return "notoidc";
    disc = await r.json();
  } catch (e: any) {
    const m = String(e?.message ?? e) + String(e?.cause?.message ?? "");
    return /ssl|tls|certificate|self.signed|unable to verify/i.test(m) ? "tls" : "unreachable";
  }
  if (!disc?.issuer || !disc?.jwks_uri) return "notoidc";
  if (String(disc.issuer).replace(/\/+$/, "") !== base) return "badissuer";
  try {
    const r = await fetch(disc.jwks_uri, { signal: AbortSignal.timeout(8000) });
    if (!r.ok) return "nojwks";
    const j: any = await r.json();
    return Array.isArray(j?.keys) && j.keys.length ? "ok" : "nojwks";
  } catch { return "nojwks"; }
}

const PIECES = [
  { id: "postgres", tier: "hot", label: "PostgreSQL", own: "PostgreSQL server", version: "18", desc: "It will install PostgreSQL 18 with the pgvector, pg_partman and pgcrypto extensions.", byoFields: ["Host", "Port", "User", "Password"], byoPort: 5432 },
  { id: "nats", tier: "hot", label: "NATS JetStream", own: "NATS JetStream server", version: "2.14.3", desc: "It will install NATS 2.14.3 with JetStream durable messaging.", byoFields: ["Host", "Port"], byoPort: 4222 },
  { id: "redis", tier: "hot", label: "Redis cache", own: "Redis cache server", version: "8.8.0", desc: "It will install Redis 8.8.0 as the PrimeBrick cache.", byoFields: ["Host", "Port"], byoPort: 6379 },
  { id: "seaweed", tier: "standard", label: "S3 storage", own: "S3 storage", version: "4.56", desc: "It will install SeaweedFS 4.56 with the S3 object storage API.", byoFields: ["Endpoint", "Access key", "Secret key", "Bucket"], byoPort: 8333 },
  { id: "identity", tier: "standard", label: "Identity", own: "identity provider", version: "26.2.0", desc: "It will install Ory Identity for identity and single sign-on.", byoFields: ["Issuer URL", "Client ID", "Client secret"], byoPort: 443 },
  { id: "clamav", tier: "none", label: "ClamAV", desc: "It will install ClamAV antivirus scanning for uploaded files.", byoFields: [], byoPort: 0 },
] as const;

async function askText(message: string, initialValue = ""): Promise<string> {
  const v = await p.text({ message, initialValue, validate: (s) => (s.trim() ? undefined : "Required") });
  if (p.isCancel(v)) { p.cancel("Survey aborted. Nothing saved, nothing changed."); process.exit(1); }
  return (v as string).trim();
}

const SPINNER = ["◐", "◓", "◑", "◒"];
let lastScreenHeight = 0;

async function workingInWindow<T>(title: string, body: string, header: (frame: string) => string, work: () => Promise<T>): Promise<T> {
  let frame = 0; let lastHeight = 0;
  const render = (first: boolean) => {
    const box = boxen(`${chalk.hex("#fb923c").bold(SPINNER[frame % SPINNER.length])} ${body}`, { title, titleAlignment: "left", padding: { top: 1, bottom: 1, left: 2, right: 2 }, margin: { left: 2 }, borderStyle: "round", borderColor: "#38bdf8", width: BOX_WIDTH });
    const screen = header(SPINNER[frame % SPINNER.length]) + "\n\n" + box;
    drawScreen(screen);
    lastHeight = screen.split("\n").length; lastScreenHeight = lastHeight;
  };
  render(true);
  const timer = setInterval(() => { frame++; render(false); }, 250);
  try { return await work(); } finally { clearInterval(timer); }
}

async function connectedInWindow(title: string, body: string, header: (frame: string) => string): Promise<void> {
  const box = boxen(`${chalk.green("✔")} ${pc.bold(body)}`, { title, titleAlignment: "left", padding: { top: 1, bottom: 1, left: 2, right: 2 }, margin: { left: 2 }, borderStyle: "round", borderColor: "green", width: BOX_WIDTH });
  drawScreen(header("✔") + "\n\n" + box);
  await new Promise((r) => setTimeout(r, 3000));
}

async function selectInWindow(
  title: string,
  body: string,
  options: { value: string; label: string }[],
  header?: (frame: string) => string,
  headerDone?: string | ((value: string) => string),
  replacePrevious = false,
  allowBack = false,
): Promise<string> {
  if (allowBack) options = [{ value: "__back", label: "Back to the previous question" }, ...options];
  const savedSel = savedAnswer(title, body);
  if (replaying && savedSel && options.some((o) => o.value === savedSel)) return savedSel;
  if (replaying) replaying = false;
  let idx = options.findIndex((o) => o.value !== "__back" && o.value !== "__header"); if (idx < 0) idx = 0;
  if (savedSel) { const si = options.findIndex((o) => o.value === savedSel); if (si >= 0) idx = si; }
  let frame = 0;
  let lastHeight = 0;
  const render = (first: boolean, done = false) => {
    const lines = [body, ""];
    options.forEach((o, i) => {
      if (o.value === "__header") lines.push(pc.dim(`  ${o.label}`));
      else if (o.value === "__back") lines.push(i === idx ? chalk.hex("#c084fc").bold(`← ${o.label}`) : `  ${o.label}`);
      else lines.push(i === idx ? chalk.hex("#fb923c").bold(`❯ ${o.label}`) : `  ${o.label}`);
    });
    const box = boxen(lines.join("\n"), { title, titleAlignment: "left", padding: { top: 1, bottom: 1, left: 2, right: 2 }, margin: { left: 2 }, borderStyle: "round", borderColor: "#38bdf8", width: BOX_WIDTH });
    const head = done && headerDone
      ? (typeof headerDone === "function" ? headerDone(options[idx].value) : headerDone)
      : header ? header(SPINNER[frame % SPINNER.length]) : "";
    const screen = (head ? head + "\n\n" + box : box);
    drawScreen(screen);
    lastHeight = screen.split("\n").length;
    lastScreenHeight = lastHeight;
  };
  render(true);
  return new Promise((resolve) => {
    const stdin = process.stdin;
    stdin.setRawMode?.(true);
    stdin.resume();
    const timer = header ? setInterval(() => { frame++; render(false); }, 250) : undefined;
    const onData = (buf: Buffer) => {
      const s = buf.toString();
      if (s === "\x1b[A" || s === "k") { do { idx = Math.max(0, idx - 1); } while (options[idx].value === "__header" && idx > 0); render(false); }
      else if (s === "\x1b[B" || s === "j") { do { idx = Math.min(options.length - 1, idx + 1); } while (options[idx].value === "__header" && idx < options.length - 1); render(false); }
      else if (s === "\r" || s === "\n") {
        if (timer) clearInterval(timer);
        render(false, true);
        stdin.setRawMode?.(false);
        stdin.pause();
        stdin.off("data", onData);
        recordAnswer(title, body, options[idx].value);
        resolve(options[idx].value);
      } else if (allowBack && (s === "\x1b" || s === "\x1b[D")) {
        if (timer) clearInterval(timer);
        idx = 0;
        render(false, true);
        stdin.setRawMode?.(false);
        stdin.pause();
        stdin.off("data", onData);
        recordAnswer(title, body, "__back");
        resolve("__back");
      } else if (s === "\x1br" || s === "\x1bR") { resetNow(); }
      else if (s === "\x03") { process.exit(1); }
    };
    stdin.on("data", onData);
  });
}

async function textInWindow(
  title: string,
  body: string,
  placeholder: string,
  header: (frame: string) => string,
  headerDone: (value: string) => string,
  opts: { secret?: boolean; hint?: string; initial?: string; validate?: (v: string) => string | undefined } = {},
): Promise<string> {
  const savedTxt = savedAnswer(title, body);
  if (replaying && savedTxt !== undefined) return savedTxt;
  if (replaying) replaying = false;
  let value = "";
  let initial = opts.initial ?? savedTxt ?? "";
  let frame = 0;
  let lastHeight = 0;
  let error = "";
  const valid = (v: string) => /^[a-z0-9]([-a-z0-9]*[a-z0-9])?$/.test(v) && v.length <= 63;
  const render = (first: boolean, done = false) => {
    const shown = value ? chalk.hex("#38bdf8").bold(opts.secret ? "•".repeat(value.length) : value) + chalk.hex("#38bdf8")("_") : initial ? chalk.hex("#64748b")(opts.secret ? "•".repeat(initial.length) : initial) + chalk.hex("#38bdf8")("_") : chalk.hex("#64748b")(placeholder) + chalk.hex("#38bdf8")("_");
    const lines = [body, "", "  Back to the previous question", `${chalk.hex("#38bdf8").bold("»")}  ${shown}`, "", pc.dim(opts.hint ?? "Lowercase letters, numbers and dashes · Enter confirms · Esc goes back")];
    if (error) lines.push(pc.red(`✘  ${error}`));
    const box = boxen(lines.join("\n"), { title, titleAlignment: "left", padding: { top: 1, bottom: 1, left: 2, right: 2 }, margin: { left: 2 }, borderStyle: "round", borderColor: "#38bdf8", width: BOX_WIDTH });
    const head = done ? headerDone(value || "__back") : header(SPINNER[frame % SPINNER.length]);
    const screen = head + "\n\n" + box;
    drawScreen(screen);
    lastHeight = screen.split("\n").length;
    lastScreenHeight = lastHeight;
  };
  render(true);
  return new Promise((resolve) => {
    const stdin = process.stdin;
    stdin.setRawMode?.(true);
    stdin.resume();
    const timer = setInterval(() => { frame++; render(false); }, 250);
    const finish = (result: string) => {
      clearInterval(timer);
      if (result === "__back") value = "";
      render(false, true);
      stdin.setRawMode?.(false);
      stdin.pause();
      stdin.off("data", onData);
      recordAnswer(title, body, result, !!opts.secret);
      resolve(result);
    };
    const onData = (buf: Buffer) => {
      const str = buf.toString();
      if (str === "\x1br" || str === "\x1bR") resetNow();
      else if (str === "\x1b" || str === "\x1b[D") finish("__back");
      else if (str === "\x03") process.exit(1);
      else if (str === "\r" || str === "\n") {
        const v = value || initial || placeholder;
        const err = opts.validate ? opts.validate(v) : (!valid(v) ? "Not a valid namespace name." : undefined);
        if (err) { error = err; render(false); return; }
        value = v;
        finish(v);
      } else if (str === "\x7f" || str === "\b") { if (value) value = value.slice(0, -1); else initial = ""; error = ""; render(false); }
      else if (/^[\x20-\x7e]+$/.test(str)) { value += str; error = ""; render(false); }
    };
    stdin.on("data", onData);
  });
}

async function multiselectInWindow(
  title: string,
  body: string,
  options: { value: string; label: string }[],
  header: (frame: string, on: Set<string>) => string,
): Promise<Set<string> | "__back"> {
  const on = new Set(options.map((o) => o.value));
  const items = [{ value: "__back", label: "Back to the previous question" }, ...options];
  let idx = 1;
  let frame = 0;
  let lastHeight = 0;
  const render = (first: boolean) => {
    const lines = [body, ""];
    items.forEach((o, i) => {
      if (o.value === "__back") {
        lines.push(i === idx ? chalk.hex("#c084fc").bold(`← ${o.label}`) : `  ${o.label}`);
      } else {
        const state = on.has(o.value) ? pc.green("● ON ") : pc.red("○ OFF");
        const label = `${state}  ${o.label}`;
        lines.push(i === idx ? chalk.hex("#fb923c").bold(`❯ ${label}`) : `  ${label}`);
      }
    });
    lines.push("", pc.dim("Space toggles ON/OFF · Enter confirms · OFF = you provide your own"));
    const box = boxen(lines.join("\n"), { title, titleAlignment: "left", padding: { top: 1, bottom: 1, left: 2, right: 2 }, margin: { left: 2 }, borderStyle: "round", borderColor: "#38bdf8", width: BOX_WIDTH });
    const screen = header(SPINNER[frame % SPINNER.length], on) + "\n\n" + box;
    drawScreen(screen);
    lastHeight = screen.split("\n").length;
    lastScreenHeight = lastHeight;
  };
  render(true);
  return new Promise((resolve) => {
    const stdin = process.stdin;
    stdin.setRawMode?.(true);
    stdin.resume();
    const timer = setInterval(() => { frame++; render(false); }, 250);
    const finish = (v: Set<string> | "__back") => {
      clearInterval(timer);
      stdin.setRawMode?.(false);
      stdin.pause();
      stdin.off("data", onData);
      resolve(v);
    };
    const onData = (buf: Buffer) => {
      const s = buf.toString();
      if (s === "\x1b[A" || s === "k") { idx = Math.max(0, idx - 1); render(false); }
      else if (s === "\x1b[B" || s === "j") { idx = Math.min(items.length - 1, idx + 1); render(false); }
      else if (s === " ") {
        const v = items[idx].value;
        if (v !== "__back") { on.has(v) ? on.delete(v) : on.add(v); render(false); }
      }
      else if (s === "\r" || s === "\n") finish(items[idx].value === "__back" ? "__back" : on);
      else if (s === "\x1b" || s === "\x1b[D") finish("__back");
      else if (s === "\x03") process.exit(1);
    };
    stdin.on("data", onData);
  });
}

async function main() {
  BANNER = gradientLogo() + "\n\n"
    + "  " + pc.bold("\x1b[38;5;81mPhase 1 of 2\x1b[0m") + pc.dim("  ·  ") + pc.bold("PrimeBrick infrastructure installation") + "\n"
    + "  " + "\x1b[38;5;63m" + "─".repeat(BOX_WIDTH) + "\x1b[0m" + "\n"
    + pc.dim("  Ctrl+Alt+R  ·  reset everything and start over") + "\n\n";
  process.stdout.write("\x1b[?1049h\x1b[H\x1b[J" + BANNER);
  process.on("exit", () => process.stdout.write("\x1b[?1049l"));

  const det = detect();
  if (!det.engine) {
    console.log(boxen(
      `${pc.red("✘")}  ${pc.bold("No infra engine detected.")}\n\n${pc.yellow("Required:")}  Install k3s/k8s or Docker + Compose first, then re-run.`,
      { title: " Checks ", titleAlignment: "left", padding: { top: 1, bottom: 1, left: 2, right: 2 }, margin: { left: 2 }, borderStyle: "round", borderColor: "red", width: BOX_WIDTH }
    ));
    process.exit(1);
  }
  const checkLines = [
    `${pc.green("✔")}  Engine detected: \x1b[38;5;81m${det.engineLabel}\x1b[0m`,
  ];
  if (det.storageClasses.length) {
    checkLines.push(`${pc.green("✔")}  StorageClasses: ${det.storageClasses.map((s) => `\x1b[38;5;105m${s.name}\x1b[0m` + (s.isDefault ? pc.dim(" (default)") : "")).join(", ")}`);
  } else if (det.engine !== "docker") {
    console.log(boxen(
      `${pc.red("✘")}  ${pc.bold("No StorageClass found and no cluster default.")}\n\n${pc.yellow("Required:")}  Volumes cannot be provisioned. Installer stops here.`,
      { title: " Checks ", titleAlignment: "left", padding: { top: 1, bottom: 1, left: 2, right: 2 }, margin: { left: 2 }, borderStyle: "round", borderColor: "red", width: BOX_WIDTH }
    ));
    process.exit(1);
  }
  checkLines.push(det.existingInfra
    ? `${pc.green("✔")}  Existing PrimeBrick: found (primebrick-infra)`
    : `\x1b[38;5;75m●\x1b[0m  Existing PrimeBrick: \x1b[38;5;75mnot yet configured\x1b[0m`);
  // --- Checks: ONE systemic renderer. Every screen passes section state;
  // formatting (indent, tick, spinner, collapse) lives only here. ---
  type CheckChild = { label: string; state: "done" | "current" | "off"; value?: string; suffix?: string; detail?: string };
  type CheckSection = { label: string; state: "done" | "current"; summary?: string; children?: CheckChild[] };
  const spin = (frame: string) => chalk.hex("#fb923c")(frame);
  const greenVal = (v: string) => pc.green(pc.bold(v));
  const renderChecks = (frame: string, sections: CheckSection[] = []) => {
    const lines = [...checkLines];
    for (const sec of sections) {
      if (sec.state === "done") {
        lines.push(`   ${pc.green("✔")}  ${sec.label}${sec.summary ? `: ${sec.summary}` : ""}`);
      } else {
        lines.push(`   ${spin(frame)}  ${sec.label}`);
        for (const c of sec.children ?? []) {
          if (c.state === "done") { lines.push(`       ${pc.green("✔")}  ${c.label}${c.value ? `: ${greenVal(c.value)}` : ""}${c.suffix ? `${c.value ? ", " : ": "}${c.suffix}` : ""}`); if (c.detail) lines.push(`          ${c.detail}`); }
          else if (c.state === "off") lines.push(`       ${pc.red("✘")}  ${c.label}${c.value ? `: ${pc.red(pc.bold(c.value))}` : ""}`);
          else lines.push(`       ${spin(frame)}  ${c.label}`);
        }
      }
    }
    const wrapLine = (line: string): string[] => {
      const vis = (t: string) => t.replace(/\x1b\[[0-9;]*m/g, "").length;
      if (vis(line) <= 70) return [line];
      const indent = line.match(/^ */)?.[0] ?? "";
      const out: string[] = []; let cur = "";
      for (const w of line.trimStart().split(" ")) {
        if (cur && vis(indent + cur + " " + w) > 70) { out.push(indent + cur); cur = w; }
        else cur = cur ? cur + " " + w : w;
      }
      if (cur) out.push(indent + cur);
      return out;
    };
    return boxen(lines.flatMap(wrapLine).join("\n"), { title: " Checks ", titleAlignment: "left", padding: { top: 1, bottom: 1, left: 2, right: 2 }, margin: { left: 2 }, borderStyle: "round", borderColor: "#22c55e", width: BOX_WIDTH });
  };
  const nsSection = (infra?: string, services?: string, currentInfra = false): CheckSection =>
    infra && services
      ? { label: "Namespaces", state: "done", summary: `infra=${greenVal(infra)}, services=${greenVal(services)}` }
      : { label: "Namespaces", state: "current", children: [
          ...(infra ? [{ label: "PrimeBrick infrastructure", state: "done" as const, value: infra }]
            : currentInfra ? [{ label: "PrimeBrick infrastructure", state: "current" as const }] : []),
          ...(infra && !services ? [{ label: "PrimeBrick services", state: "current" as const }] : []),
          ...(services ? [{ label: "PrimeBrick services", state: "done" as const, value: services }] : []),
        ] };
  const storageSection = (fast?: string, standard?: string, summary?: string): CheckSection =>
    summary
      ? { label: "Storage", state: "done", summary }
      : { label: "Storage", state: "current", children: [
          ...(fast ? [{ label: "Fast", state: "done" as const, value: fast }] : [{ label: "Fast", state: "current" as const }]),
          ...(fast && !standard ? [{ label: "Standard", state: "current" as const }] : []),
          ...(standard ? [{ label: "Standard", state: "done" as const, value: standard }] : []),
        ] };

  // Resume: a setup file with answers means a previous session.
  loadSetup();
  if (setupAnswers.length > 0) {
    suppressRecord = true;
    const resume = await selectInWindow(
      " Setup question · Resume ",
      pc.bold("We found a previous setup in progress.") + `\n${setupAnswers.length} answers saved in ${SETUP_FILE}.\nResume where you left off, or start over?`,
      [
        { value: "resume", label: "Resume where I left off (default)" },
        { value: "reset", label: "Start over (delete the saved setup)" },
      ],
      (frame) => renderChecks(frame, []),
      () => renderChecks("◐", []),
      true,
      false,
    );
    suppressRecord = false;
    if (resume === "reset") { setupAnswers = []; setupConfirmed = false; try { unlinkSync(SETUP_FILE); } catch {} }
    else replaying = true;
  } else {
    saveSetup();
  }

  // Re-run: review or go to bricks
  if (det.existingInfra && existsSync(SAVE_FILE)) {
    console.log(renderChecks("◐"));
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

  let section = 0;
  let nsInfra = "primebrick-infra", nsServices = "primebrick-services", nsMode = "create";
  let nsDone: any, storageDone: any, storagePolicy = "default", chosenFast: any, chosenStandard: any;
  let defaultStorageFor: any, on = new Set<string>(), byo: Record<string, Record<string, string>> = {}, decided: any[] = [], storageOverride: Record<string, string> = {}, moduleStorage: any, modulesSection: any;
  sectionLoop: while (section < 3) {
  if (section === 0) {
  // Q1 namespaces (wizard: subordinate questions can go Back)
  let nsInfra = "primebrick-infra", nsServices = "primebrick-services", nsMode = "create";
  if (!det.namespaces.includes(nsInfra) || !det.namespaces.includes(nsServices)) {
    let firstQ1 = true;
    q1Loop: while (true) {
      const q1 = await selectInWindow(
        " Setup question ",
        `${pc.bold("We need to create namespaces on your k3s.")}\nWe suggest these names: \x1b[38;5;81mprimebrick-infra\x1b[0m and \x1b[38;5;81mprimebrick-services\x1b[0m.\nCan we create them for you, or do you want to specify them yourself?`,
        [
          { value: "create", label: "Yes, create them for me (default)" },
          { value: "reuse", label: "No, reuse existing namespaces" },
          { value: "rename", label: "No, I specify different names" },
        ],
        (frame) => renderChecks(frame, [nsSection()]),
        (value) => renderChecks("◐", [value === "create"
          ? nsSection("primebrick-infra", "primebrick-services")
          : nsSection()]),
        !firstQ1,
      );
      firstQ1 = false;
      nsMode = q1;
      if (q1 === "create") break;
      if (q1 === "reuse") {
        const pick = async (what: string, step: string, chosenInfra?: string) => selectInWindow(
          ` Setup question · Namespaces ${step} of 2 `,
          pc.bold(`Pick the ${what} namespace from the ones already on your k3s:`),
          det.namespaces.map((n) => ({ value: n, label: n })),
          (frame) => renderChecks(frame, [nsSection(chosenInfra, undefined, !chosenInfra)]),
          (value) => renderChecks("◐", [value === "__back"
            ? nsSection(chosenInfra)
            : chosenInfra
              ? nsSection(chosenInfra, value)
              : nsSection(value)]),
          true,
          true,
        );
        while (true) {
          const infra = await pick("PrimeBrick infrastructure", "1");
          if (infra === "__back") continue q1Loop;
          const services = await pick("PrimeBrick services", "2", infra);
          if (services === "__back") continue;
          nsInfra = infra;
          nsServices = services;
          break q1Loop;
        }
      }
      if (q1 === "rename") {
        while (true) {
          const infra = await textInWindow(
            " Setup question · Namespaces 1 of 2 ",
            pc.bold("Type the PrimeBrick infrastructure namespace name:"),
            "primebrick-infra",
            (frame) => renderChecks(frame, [nsSection(undefined, undefined, true)]),
            (value) => renderChecks("◐", [value === "__back" ? nsSection() : nsSection(value)]),
          );
          if (infra === "__back") continue q1Loop;
          const services = await textInWindow(
            " Setup question · Namespaces 2 of 2 ",
            pc.bold("Type the PrimeBrick services namespace name:"),
            "primebrick-services",
            (frame) => renderChecks(frame, [nsSection(infra)]),
            (value) => renderChecks("◐", [value === "__back" ? nsSection(infra) : nsSection(infra, value)]),
          );
          if (services === "__back") continue;
          nsInfra = infra;
          nsServices = services;
          break q1Loop;
        }
      }
    }
  }
  section = 1; continue;
  }
  if (section === 1) {
  // Q2 storage policy: PrimeBrick data placement, infra and bricks alike.
  // Each piece has a predefined tier: hot data goes to the fast class.
  const defaultSc = det.storageClasses.find((s) => s.isDefault)?.name ?? det.storageClasses[0]?.name;
  const fastSc = det.storageClasses.find((s) => /fast|ssd|nvme/i.test(s.name))?.name;
  const tiersLabel = fastSc && defaultSc ? `${fastSc} + ${defaultSc}` : (defaultSc ?? "none");
  nsDone = nsSection(nsInfra, nsServices);
  storagePolicy = "default";
  chosenFast = fastSc;
  chosenStandard = defaultSc;
  if (det.engine !== "docker") {
    const q2s = await selectInWindow(
      " Setup question · Storage ",
      pc.bold("Where should PrimeBrick data live?"),
      [
        { value: "best-practice", label: fastSc
          ? `Use PrimeBrick best practice (${fastSc} + ${defaultSc}) (default)`
          : `Create PrimeBrick best practice (fast path + ${defaultSc}) (default)` },
        { value: "default", label: `Use the easy way (${defaultSc} for everything)` },
      ],
      (frame) => renderChecks(frame, [nsDone, { label: "Storage", state: "current" }]),
      (value) => renderChecks("◐", [nsDone, value === "__back"
        ? { label: "Storage", state: "current" }
        : storageSection(undefined, undefined, value === "best-practice"
          ? `PrimeBrick best practice (${greenVal(`${chosenFast} + ${chosenStandard}`)})`
          : `easy way (${greenVal(defaultSc ?? "")})`)]),
      true,
      true,
    );
    if (q2s === "__back") { section = 0; continue sectionLoop; }
    storagePolicy = q2s;
  }
  if (storagePolicy === "best-practice") {
    const storageTodo = (frame: string, fast?: string, standard?: string) =>
      renderChecks(frame, [nsDone, storageSection(fast, standard)]);
    const verify = async (step: string, tier: string, identified: string | undefined, evidence: string, chosenFastSoFar?: string) => {
      while (true) {
        const answer = await selectInWindow(
          ` Setup question · Storage ${step} of 2 `,
          identified
            ? `${pc.bold(`We identified \x1b[38;5;105m${identified}\x1b[0m as the ${tier} StorageClass.`)}\n${evidence} Is that right?`
            : pc.bold(`We could not identify a ${tier} StorageClass. What should we do?`),
          identified
            ? [
                { value: "yes", label: `Yes, use ${identified} as ${tier} (default)` },
                { value: "pick", label: `No, let me pick the ${tier} StorageClass` },
                { value: "create", label: `No, create a new ${tier} path` },
              ]
            : [
                { value: "create", label: `Create primebrick-fast (fast path to define)` },
                { value: "pick", label: `Let me pick the ${tier} StorageClass` },
              ],
          (frame) => storageTodo(frame, chosenFastSoFar),
          (value) => storageTodo("◐", chosenFastSoFar ?? (value === "yes" ? identified : value === "create" ? undefined : undefined), chosenFastSoFar ? (value === "yes" ? identified : undefined) : undefined),
          true,
          true,
        );
        if (answer === "__back") return "__back";
        if (answer === "yes") return identified;
        if (answer === "create") {
          let paths: { value: string; label: string }[] = [];
          try {
            const out = execSync("lsblk -J -o name,mountpoint,rota,model,serial,size,fsavail", { encoding: "utf8" });
            const rows: { mount: string; dev: string; rota: boolean; model: string; serial: string; size: string; free: string }[] = [];
            const walk = (devs: any[], model = "", serial = "") => {
              for (const d of devs ?? []) {
                const m = d.model || model;
                const s = d.serial || serial;
                if (d.mountpoint?.startsWith("/") && !d.mountpoint.startsWith("/boot"))
                  rows.push({ mount: d.mountpoint, dev: d.name, rota: !!d.rota, model: m, serial: s, size: d.size ?? "", free: d.fsavail ?? "" });
                walk(d.children, m, s);
              }
            };
            walk(JSON.parse(out).blockdevices);
            rows.sort((a, b) => tier === "fast" ? Number(a.rota) - Number(b.rota) : Number(b.rota) - Number(a.rota));
            const table = new Table({
              head: ["PATH", "DEVICE", "TYPE", "SIZE", "FREE", "S/N"].map((content) => ({ content, hAlign: "left" as const })),
              colAligns: ["left", "left", "left", "left", "left", "left"],
              colWidths: [17, 9, 4, 6, 6, 16],
              wordWrap: true,
              chars: { top: "", "top-mid": "", "top-left": "", "top-right": "", bottom: "", "bottom-mid": "", "bottom-left": "", "bottom-right": "", left: "", "left-mid": "", mid: "", "mid-mid": "", right: "", "right-mid": "", middle: "  " },
              style: { head: [], border: [], "padding-left": 0, "padding-right": 0 },
            });
            for (const r of rows) table.push([r.mount, r.dev, r.rota ? "HDD" : "SSD", r.size, r.free, r.serial]);
            const tableLines = table.toString().split("\n").map((l) => l.trimEnd());
            paths = rows.map((r, i) => ({ value: r.mount, label: tableLines[i + 1] }));
            paths.unshift({ value: "__header", label: tableLines[0] });
          } catch {}
          if (!paths.length) paths = [{ value: tier === "fast" ? "/mnt/ssd" : "/var/lib/primebrick", label: tier === "fast" ? "/mnt/ssd" : "/var/lib/primebrick" }];
          const path = await selectInWindow(
            ` Setup question · Storage ${step} of 2 `,
            pc.bold(`Pick the ${tier} path on this node:`),
            paths,
            (frame) => storageTodo(frame, chosenFastSoFar),
            (value) => storageTodo("◐", chosenFastSoFar ?? (value === "__back" ? undefined : `primebrick-${tier} (to create on ${value})`), chosenFastSoFar ? (value === "__back" ? undefined : `primebrick-${tier} (to create on ${value})`) : undefined),
            true,
            true,
          );
          if (path === "__back") continue;
          const folder = `${path.replace(/\/$/, "")}/primebrick-storage`;
          const lines: string[] = [];
          let blocked = false;
          if (existsSync(folder)) {
            const items = readdirSync(folder);
            if (items.length === 0) lines.push(`${pc.green("✔")}  Folder ${folder} exists and is empty. We will reuse it.`);
            else { lines.push(`${pc.yellow("⚠")}  Folder ${folder} exists with ${items.length} item(s). We will not delete anything.`); }
          } else lines.push(`\x1b[38;5;75m●\x1b[0m  Folder ${folder} does not exist. We will create it.`);
          try { accessSync(existsSync(folder) ? folder : path, constants.W_OK); lines.push(`${pc.green("✔")}  Writable.`); }
          catch { blocked = true; lines.push(`${pc.red("✘")}  Not writable. Pick another path.`); }
          const scName = `primebrick-${tier}`;
          if (det.storageClasses.some((s) => s.name === scName)) {
            let provisioner = "";
            let configuredPath = "";
            try { provisioner = JSON.parse(execSync(`kubectl get sc ${scName} -o json`, { encoding: "utf8" })).provisioner ?? ""; } catch {}
            try {
              const cm = JSON.parse(execSync(`kubectl -n kube-system get cm local-path-config-${tier} -o json`, { encoding: "utf8" }));
              configuredPath = JSON.parse(cm.data["config.json"]).nodePathMap?.[0]?.paths?.[0] ?? "";
            } catch {}
            if (configuredPath === folder) lines.push(`${pc.green("✔")}  StorageClass ${scName} already exists and points here. We will adopt it.`);
            else { blocked = true; lines.push(`${pc.red("✘")}  StorageClass ${scName} already exists${configuredPath ? ` and points to ${configuredPath}` : ""}. We cannot reuse that name here.`); }
          } else lines.push(`\x1b[38;5;75m●\x1b[0m  StorageClass ${scName} does not exist. We will create it.`);
          const verdict = await selectInWindow(
            ` Setup question · Storage ${step} of 2 `,
            `${pc.bold(`Checking ${path}:`)}\n\n${lines.join("\n")}`,
            blocked ? [] : [{ value: "use", label: `Yes, use ${path} for ${tier} storage (default)` }],
            (frame) => storageTodo(frame, chosenFastSoFar),
            (value) => storageTodo("◐", chosenFastSoFar ?? (value === "use" ? `primebrick-${tier} (to create on ${path})` : undefined), chosenFastSoFar ? (value === "use" ? `primebrick-${tier} (to create on ${path})` : undefined) : undefined),
            true,
            true,
          );
          if (verdict === "__back") continue;
          return `primebrick-${tier} (to create on ${path})`;
        }
        const picked = await selectInWindow(
          ` Setup question · Storage ${step} of 2 `,
          pc.bold(`Pick the ${tier} StorageClass from the ones already on your k3s:`),
          det.storageClasses.map((s) => ({ value: s.name, label: s.name + (s.isDefault ? " (default)" : "") })),
          (frame) => storageTodo(frame, chosenFastSoFar),
          (value) => storageTodo("◐", chosenFastSoFar ?? (value === "__back" ? undefined : value), chosenFastSoFar ? (value === "__back" ? undefined : value) : undefined),
          true,
          true,
        );
        if (picked === "__back") continue;
        return picked;
      }
    };
    const fastAnswer = await verify("1", "fast", fastSc, "Identified from its name.");
    if (fastAnswer === "__back") { section = 1; continue sectionLoop; }
    chosenFast = fastAnswer;
    const standardAnswer = await verify("2", "standard", defaultSc, "It is the cluster default.", chosenFast);
    if (standardAnswer === "__back") { section = 1; continue sectionLoop; }
    chosenStandard = standardAnswer;
  }
  storageDone = storageSection(undefined, undefined, storagePolicy === "best-practice"
    ? `PrimeBrick best practice (${greenVal(`${chosenFast} + ${chosenStandard}`)})`
    : `easy way (${greenVal(defaultSc ?? "docker volumes")})`);
  defaultStorageFor = (piece: typeof PIECES[number]) =>
    piece.tier === "none" ? null
    : storagePolicy === "default" ? (chosenStandard ?? "")
    : piece.tier === "hot" ? (chosenFast ?? "primebrick-fast (to create)")
    : (chosenStandard ?? "");

  section = 2; continue;
  }
  if (section === 2) {
  // Q3 modules, one at a time. Checks shows decided modules + current only.
  on = new Set<string>(); decided = []; storageOverride = {};



  moduleStorage = (piece: typeof PIECES[number]) => storageOverride[piece.id] ?? defaultStorageFor(piece);
  modulesSection = (current?: typeof PIECES[number]): CheckSection => ({
    label: "Modules", state: "current",
    children: [
      ...decided.map((d) => d.piece.id === "identity" && byo[d.piece.id]?.["Path"] ? { label: d.piece.label, state: "done" as const, suffix: byo[d.piece.id]["Path"] === "ory" ? `idp=${greenVal("ory (PrimeBrick default)")}, components=${greenVal("kratos+hydra")}` : byo[d.piece.id]["Path"] === "ory-saml" ? `idp=${greenVal("ory-saml (enterprise best practice)")}, domain=${greenVal(byo[d.piece.id]["Domain"] ?? "")}` : `idp=${greenVal("byo-oidc")}, issuer=${greenVal(byo[d.piece.id]["Issuer URL"] ?? "")}, client=${greenVal(byo[d.piece.id]["Client ID"] ?? "")}` } : d.mode === "install"
        ? { label: d.piece.label, state: "done" as const, suffix: `${(d.piece as any).version ? `version=${greenVal(`v${(d.piece as any).version} (PrimeBrick default)`)}, ` : ""}namespace=${greenVal(nsInfra)}${moduleStorage(d.piece) ? `, storage=${greenVal(moduleStorage(d.piece)!)}` : ""}` }
        : d.mode === "byo" ? { label: d.piece.label, state: "done" as const, suffix: `${d.piece.id === "postgres" && byo[d.piece.id]?.["SslMode"] ? `encrypt=${greenVal(byo[d.piece.id]["SslMode"] === "verify-full" ? "trusted" : byo[d.piece.id]["SslMode"] === "require" ? "untrusted" : "none")}, ` : d.piece.id === "nats" && byo[d.piece.id]?.["Security"] ? `encrypt=${greenVal(byo[d.piece.id]["Security"] === "tls-auth" ? "untrusted" : "none")}, auth=${greenVal(byo[d.piece.id]["Security"] === "none" ? "none" : "password")}, ` : d.piece.id === "redis" && byo[d.piece.id]?.["Security"] ? `encrypt=${greenVal("untrusted")}, auth=${greenVal(byo[d.piece.id]["Security"] === "tls-password" ? "password" : "none")}, ` : d.piece.id === "seaweed" && byo[d.piece.id]?.["Security"] ? `encrypt=${greenVal(byo[d.piece.id]["Security"] === "https-verify" ? "trusted" : "untrusted")}, ` : ""}host=${greenVal((byo[d.piece.id]?.["Host"] ?? byo[d.piece.id]?.["Endpoint"] ?? "") + (byo[d.piece.id]?.["Port"] ? ":" + byo[d.piece.id]["Port"] : ""))}${byo[d.piece.id]?.["Database"] ? `, database=${greenVal(byo[d.piece.id]["Database"])}${byo[d.piece.id]?.["CreateDatabase"] === "true" ? " (new)" : ""}` : ""}${byo[d.piece.id]?.["Bucket"] ? `, bucket=${greenVal(byo[d.piece.id]["Bucket"])}` : ""}` } : { label: d.piece.label, state: "off" as const, value: "disabled" }),
      ...(current ? [{ label: current.label, state: "current" as const }] : []),
    ],
  });
  const gate = await selectInWindow(
    " Setup question · Modules ",
    `${pc.bold("Do you want the small server, all-in-one full optional?")}\nAll modules installed for you, inside your k3s:\n${PIECES.map((x) => x.label).join(", ")}.`,
    [
      { value: "all", label: "Yes, small server all-in-one (default)" },
      { value: "choose", label: "No, I choose my modules one by one" },
    ],
    (frame) => renderChecks(frame, [nsDone, storageDone, modulesSection()]),
    (value) => renderChecks("◐", [nsDone, storageDone, value === "all"
      ? { label: "Modules", state: "done", summary: greenVal("small server all-in-one") }
      : modulesSection()]),
    true,
    true,
  );
  if (gate === "__back") { section = 1; continue sectionLoop; }
  if (gate === "all") {
    for (const piece of PIECES) { on.add(piece.id); decided.push({ piece, mode: "install" }); }
  }
  for (let i = 0; gate !== "all" && i < PIECES.length; i++) {
    const piece = PIECES[i];
    while (true) {
      const sc = moduleStorage(piece);
      const ns = nsInfra;
      const answer = await selectInWindow(
        ` Setup question · Modules ${i + 1} of ${PIECES.length} `,
        `${pc.bold(`Should we install the ${piece.label} module for you?`)}\n${piece.desc}\n\nNamespace: \x1b[38;5;81m${ns}\x1b[0m${sc ? `\nStorage: \x1b[38;5;105m${sc}\x1b[0m` : ""}`,
        piece.id === "identity"
          ? [
              { value: "ory", label: "Ory Identity (PrimeBrick default best practice)" },
              { value: "ory-saml", label: "Ory Identity with SSO + SAML (enterprise best practice)" },
              { value: "byo", label: "Your own identity provider (OIDC)" },
            ]
          : piece.id === "clamav"
          ? [
              { value: "install", label: "Yes, install it for me (default)" },
              { value: "disabled", label: "No, disable file scanning" },
            ]
          : [
              { value: "install", label: "Yes, install it for me (default)" },
              { value: "change-storage", label: "Change the storage" },
              { value: "byo", label: `No, I provide my own ${(piece as any).own}` },
            ],
        (frame) => renderChecks(frame, [nsDone, storageDone, modulesSection(piece)]),
        (value) => renderChecks("◐", [nsDone, storageDone, modulesSection(value === "__back" ? piece : undefined)]),
        true,
        true,
      );
      if (answer === "__back") {
        if (i === 0) { section = 1; continue sectionLoop; }
        decided.pop(); on.delete(PIECES[i - 1].id); i -= 2; break;
      }
      if (answer === "change-storage") {
        const picked = await selectInWindow(
          ` Setup question · ${piece.label} storage `,
          pc.bold(`Pick the ${piece.label} StorageClass from the ones already on your k3s:`),
          [...det.storageClasses].sort((a, b) => (a.name === sc ? -1 : b.name === sc ? 1 : 0)).map((x) => ({ value: x.name, label: x.name === sc ? `${x.name} (best practice default)` : x.isDefault ? `${x.name} (k8s default)` : x.name })),
          (frame) => renderChecks(frame, [nsDone, storageDone, modulesSection(piece)]),
          () => renderChecks("◐", [nsDone, storageDone, modulesSection(piece)]),
          true,
          true,
        );
        if (picked !== "__back") storageOverride[piece.id] = picked;
        continue;
      }
      if (piece.id === "identity" && (answer === "ory" || answer === "ory-saml")) {
        byo[piece.id] = byo[piece.id] ?? {};
        byo[piece.id]["Path"] = answer;
        const dbFields = answer === "ory" ? ["Kratos database", "Hydra database"] : ["Kratos database", "Hydra database", "Polis database", "Domain", "SAML metadata"];
        let idBack = false;
        for (let f = 0; f < dbFields.length; f++) { const field = dbFields[f];
          const v = await textInWindow(
            ` Setup question · Identity ${field.toLowerCase()} `,
            pc.bold(field === "Kratos database" ? "Type the Kratos database name (the component that stores user identities, passwords and login sessions):" : field === "Hydra database" ? "Type the Hydra database name (the component that issues OAuth2 and OpenID Connect tokens):" : field === "Polis database" ? "Type the Polis database name (the component that connects your SAML single sign-on provider):" : field.endsWith("database") ? `Type the ${field.toLowerCase()} name:` : field === "Domain" ? "Type your company email domain:" : "Paste the SAML metadata XML or type its URL:"),
            field.toLowerCase(),
            (frame) => renderChecks(frame, [nsDone, storageDone, modulesSection(piece)]),
            () => renderChecks("◐", [nsDone, storageDone, modulesSection(piece)]),
            { initial: byo[piece.id][field] ?? (field === "Kratos database" ? "kratos" : field === "Hydra database" ? "hydra" : field === "Polis database" ? "polis" : undefined), hint: "Enter confirms · Esc goes back", validate: (x) => x.trim() ? undefined : "Required." },
          );
          if (v === "__back") { if (f === 0) { idBack = true; break; } f -= 2; continue; }
          byo[piece.id][field] = v;
        }
        if (idBack) continue;
        if (answer === "ory-saml") {
          let mdVerified = false;
          while (true) {
          const md = byo[piece.id]["SAML metadata"] ?? "";
          let mdOk = md.includes("EntityDescriptor") && md.includes("X509Certificate");
          if (!mdOk && /^https:\/\//.test(md)) {
            mdOk = await workingInWindow(" Setup question · Identity SAML metadata ", "Fetching your SAML metadata…", (frame) => renderChecks(frame, [nsDone, storageDone, modulesSection(piece)]), async () => {
              try { const r = await fetch(md, { signal: AbortSignal.timeout(8000) }); const x = await r.text(); return r.ok && x.includes("EntityDescriptor") && x.includes("X509Certificate"); } catch { return false; }
            });
          }
          if (!mdOk) {
            const retry = await selectInWindow(" Setup question · Identity SAML metadata ", pc.bold("That SAML metadata is not valid.") + "\n" + pc.red("It must contain an EntityDescriptor with a signing certificate. Check it, then try again."), [{ value: "retry", label: "Try again" }], (frame) => renderChecks(frame, [nsDone, storageDone, modulesSection(piece)]), () => renderChecks("◐", [nsDone, storageDone, modulesSection(piece)]), true, true);
            if (retry === "__back") break;
            const again = await textInWindow(" Setup question · Identity SAML metadata ", pc.bold("Paste the SAML metadata XML or type its URL:"), "saml metadata", (frame) => renderChecks(frame, [nsDone, storageDone, modulesSection(piece)]), () => renderChecks("◐", [nsDone, storageDone, modulesSection(piece)]), { hint: "Enter confirms · Esc goes back", validate: (x) => x.trim() ? undefined : "Required." });
            if (again === "__back") break;
            byo[piece.id]["SAML metadata"] = again;
            continue;
          }
          mdVerified = true;
          break;
          }
          if (!mdVerified) continue;
          await connectedInWindow(" Setup question · Identity SAML metadata ", "SAML metadata verified.", (frame) => renderChecks(frame, [nsDone, storageDone, modulesSection(piece)]));
          const scim = await selectInWindow(" Setup question · Identity SCIM ", pc.bold("Enable SCIM user provisioning from your identity provider?"), [{ value: "no", label: "No, users are created on first login (best practice default)" }, { value: "yes", label: "Yes, enable SCIM provisioning" }], (frame) => renderChecks(frame, [nsDone, storageDone, modulesSection(piece)]), () => renderChecks("◐", [nsDone, storageDone, modulesSection(piece)]), true, true);
          if (scim === "__back") continue;
          byo[piece.id]["SCIM"] = scim;
        }
        on.add(piece.id);
        decided.push({ piece, mode: "install" });
        break;
      }
      if (answer === "install") {
        on.add(piece.id);
        decided.push({ piece, mode: "install" });
        break;
      }
      if (answer === "disabled") {
        decided.push({ piece, mode: "disabled" });
        break;
      }
      // BYO: fields one at a time, immediately under the answer
      byo[piece.id] = byo[piece.id] ?? {}; if (piece.id === "identity") byo[piece.id]["Path"] = "byo-oidc";
      let backToModule = false;
      let byoStep = 0;
      let byoFieldStart = 0;
      byoLoop: while (byoStep < 3) {
      if (byoStep === 0) {
      for (let f = byoFieldStart; f < piece.byoFields.length; f++) {
        const field = piece.byoFields[f];
        const v = await textInWindow(
          ` Setup question · ${piece.label} ${f + 1} of ${piece.byoFields.length} `,
          pc.bold(`Type your ${piece.label} ${field === "Issuer URL" || field === "Client ID" ? field : field.toLowerCase()}:`),
          field === "Port" ? String(piece.byoPort) : field.toLowerCase(),
          (frame) => renderChecks(frame, [nsDone, storageDone, modulesSection(piece)]),
          () => renderChecks("◐", [nsDone, storageDone, modulesSection(piece)]),
          { secret: /password|secret/i.test(field), initial: byo[piece.id][field], hint: "Enter confirms · Esc goes back", validate: (x) => x.trim() ? undefined : "Required." },
        );
        if (v === "__back") { if (f === 0) { backToModule = true; break byoLoop; } f -= 2; continue; }
        byo[piece.id][field] = v;
        if (piece.id === "postgres" && field === "User" && v.trim().toLowerCase() === "postgres") {
          const warn = await selectInWindow(
            ` Setup question · PostgreSQL user `,
            pc.yellow("⚠ postgres is the superuser.") + "\n" + "Best practice is a dedicated PrimeBrick user with minimum privileges, for example primebrick.",
            [
              { value: "continue", label: "Continue with the postgres superuser (not recommended)" },
            ],
            (frame) => renderChecks(frame, [nsDone, storageDone, modulesSection(piece)]),
            () => renderChecks("◐", [nsDone, storageDone, modulesSection(piece)]),
            true, true,
          );
          if (warn === "__back") { f--; continue; }
        }
      }
      byoFieldStart = 0;
      byoStep = 1; continue;
      }
      const hostRaw = byo[piece.id]["Host"] ?? byo[piece.id]["Endpoint"] ?? byo[piece.id]["Issuer URL"] ?? "";
      const host = hostRaw.replace(/^https?:\/\//, "").split(/[:/]/)[0];
      const endpointPort = hostRaw.replace(/^https?:\/\//, "").match(/:(\d+)/)?.[1];
      const port = Number(byo[piece.id]["Port"] ?? endpointPort ?? piece.byoPort);
      let sslMode = byo[piece.id]["SslMode"] ?? "disable";
      if (byoStep === 1 && piece.id === "postgres") {
      sslMode = await selectInWindow(
        ` Setup question · PostgreSQL SSL `,
        pc.bold("How should PrimeBrick secure the connection to your PostgreSQL server?"),
        [
          { value: "verify-full", label: "Require SSL and verify the server certificate (best practice default)" },
          { value: "require", label: "Require SSL without certificate verification" },
          { value: "disable", label: "No SSL, plain connection (not recommended)" },
        ],
        (frame) => renderChecks(frame, [nsDone, storageDone, modulesSection(piece)]),
        () => renderChecks("◐", [nsDone, storageDone, modulesSection(piece)]),
        true, true,
      );
      if (sslMode === "__back") { byoStep = 0; continue; }
      byo[piece.id]["SslMode"] = sslMode;
      }
      if (byoStep === 1 && piece.id === "nats") {
        const natsSecurity = await selectInWindow(
          ` Setup question · NATS JetStream security `,
          pc.bold("How should PrimeBrick secure the connection to your NATS JetStream server?") + "\n" + "PrimeBrick already encrypts every message payload.",
          [
            { value: "none", label: "No authentication, private network (best practice default)" },
            { value: "auth", label: "Username and password" },
            { value: "tls-auth", label: "TLS with username and password" },
          ],
          (frame) => renderChecks(frame, [nsDone, storageDone, modulesSection(piece)]),
          () => renderChecks("◐", [nsDone, storageDone, modulesSection(piece)]),
          true, true,
        );
        if (natsSecurity === "__back") { byoStep = 0; continue; }
        byo[piece.id]["Security"] = natsSecurity;
        if (natsSecurity !== "none") {
          let authBack = false;
          const authFields = ["User", "Password"];
          for (let af = 0; af < authFields.length; af++) { const field = authFields[af];
            const v = await textInWindow(
              ` Setup question · NATS JetStream ${field.toLowerCase()} `,
              pc.bold(`Type your NATS JetStream ${field.toLowerCase()}:`),
              field.toLowerCase(),
              (frame) => renderChecks(frame, [nsDone, storageDone, modulesSection(piece)]),
              () => renderChecks("◐", [nsDone, storageDone, modulesSection(piece)]),
              { secret: field === "Password", initial: byo[piece.id][field], hint: "Enter confirms · Esc goes back", validate: (x) => x.trim() ? undefined : "Required." },
            );
            if (v === "__back") { if (af === 0) { authBack = true; break; } af -= 2; continue; }
            byo[piece.id][field] = v;
          }
          if (authBack) { byoStep = 1; continue byoLoop; }
        }
      }
      if (byoStep === 1 && piece.id === "redis") {
        const redisSecurity = await selectInWindow(
          ` Setup question · Redis cache security `,
          pc.bold("How should PrimeBrick secure the connection to your Redis cache server?") + "\n" + "PrimeBrick does not support unencrypted Redis connections.",
          [
            { value: "tls-password", label: "TLS with password (best practice default)" },
            { value: "tls", label: "TLS without password (not recommended)" },
          ],
          (frame) => renderChecks(frame, [nsDone, storageDone, modulesSection(piece)]),
          () => renderChecks("◐", [nsDone, storageDone, modulesSection(piece)]),
          true, true,
        );
        if (redisSecurity === "__back") { byoStep = 0; continue; }
        byo[piece.id]["Security"] = redisSecurity;
        if (redisSecurity === "tls-password") {
          const v = await textInWindow(
            ` Setup question · Redis cache password `,
            pc.bold("Type your Redis cache password:"),
            "password",
            (frame) => renderChecks(frame, [nsDone, storageDone, modulesSection(piece)]),
            () => renderChecks("◐", [nsDone, storageDone, modulesSection(piece)]),
            { secret: true, initial: byo[piece.id]["Password"], hint: "Enter confirms · Esc goes back", validate: (x) => x.trim() ? undefined : "Required." },
          );
          if (v === "__back") { byoStep = 1; continue byoLoop; }
          byo[piece.id]["Password"] = v;
        }
      }
      if (byoStep === 1 && piece.id === "seaweed") {
        const s3Security = await selectInWindow(
          ` Setup question · S3 storage security `,
          pc.bold("How should PrimeBrick secure the connection to your S3 storage server?") + "\n" + "PrimeBrick requires HTTPS for S3 storage.",
          [
            { value: "https", label: "HTTPS without certificate verification (best practice default)" },
            { value: "https-verify", label: "HTTPS and verify the server certificate (enterprise)" },
          ],
          (frame) => renderChecks(frame, [nsDone, storageDone, modulesSection(piece)]),
          () => renderChecks("◐", [nsDone, storageDone, modulesSection(piece)]),
          true, true,
        );
        if (s3Security === "__back") { byoStep = 0; continue; }
        byo[piece.id]["Security"] = s3Security;
      }
      if (byoStep === 1) { byoStep = 2; continue; }
      const verify = async (): Promise<boolean> => {
        if (piece.id === "seaweed") { const r = await s3Check(hostRaw, byo[piece.id]["Security"] === "https-verify", byo[piece.id]["CaCert"], byo[piece.id]["Access key"], byo[piece.id]["Secret key"], byo[piece.id]["Bucket"]); (byo[piece.id] as any)["__verify"] = r; return r === "ok"; }
        if (piece.id === "redis") { const r = await redisCheck(host, port, byo[piece.id]["Security"] === "tls-password" ? byo[piece.id]["Password"] : undefined); (byo[piece.id] as any)["__verify"] = r; return r === "ok"; }
        if (piece.id === "nats") { const r = await natsCheck(host, port, byo[piece.id]["Security"] ?? "none", byo[piece.id]["User"], byo[piece.id]["Password"]); (byo[piece.id] as any)["__verify"] = r; return r === "ok"; }
        if (piece.id === "identity") { const r = await oidcCheck(byo[piece.id]["Issuer URL"] ?? ""); (byo[piece.id] as any)["__verify"] = r; return r === "ok"; }
        if (piece.id === "postgres") { const r = await postgresCheck(host, port, byo[piece.id]["User"], byo[piece.id]["Password"], sslMode, byo[piece.id]["CaCert"]); (byo[piece.id] as any)["__verify"] = r; return r === "ok"; }
        return tcpCheck(host, port);
      };
      let ok = await workingInWindow(` Setup question · ${piece.label} connection `, `Connecting to your ${piece.label} server at ${host}:${port}…`, (frame) => renderChecks(frame, [nsDone, storageDone, modulesSection(piece)]), verify);
      while (!ok) {
        const retry = await selectInWindow(
          ` Setup question · ${piece.label} connection `,
          (byo[piece.id] as any)["__verify"] === "wrongpass"
            ? pc.bold(`Your ${piece.label} server at ${host}:${port} rejected the password.`) + "\n" + pc.red("Password not correct. Check the Redis password, then try again.")
            : (byo[piece.id] as any)["__verify"] === "noauth"
            ? pc.bold(`Your ${piece.label} server at ${host}:${port} requires a password.`) + "\n" + pc.red("PrimeBrick connected over TLS, but the server refused commands without authentication. Choose TLS with password, then try again.")
            : (byo[piece.id] as any)["__verify"] === "notredis"
            ? pc.bold(`The server at ${host}:${port} is not a Redis server.`) + "\n" + pc.red("It answered over TLS, but not with the Redis protocol. Check host and port, then try again.")
            : (byo[piece.id] as any)["__verify"] === "tls"
            ? pc.bold(`Your ${piece.label} server at ${host}:${port} did not complete the TLS handshake.`) + "\n" + pc.red(piece.id === "seaweed" ? "TLS handshake failed. The server is reachable but is not speaking TLS/HTTPS. PrimeBrick requires HTTPS for S3 storage." : "TLS handshake failed. The server is reachable but is not speaking TLS, or its certificate is not trusted.")
            : (byo[piece.id] as any)["__verify"] === "nojetstream"
            ? pc.bold(`JetStream is not enabled on your ${piece.label} server at ${host}:${port}.`) + "\n" + pc.red("PrimeBrick requires JetStream. Enable JetStream on the server, then try again.")
            : (byo[piece.id] as any)["__verify"] === "auth"
            ? pc.bold(`Your ${piece.label} server at ${host}:${port} rejected the credentials.`) + "\n" + pc.red(piece.id === "seaweed" ? "Access key or secret key not correct. Check them, then try again." : "Username or password not correct. Check them, then try again.")
            : (byo[piece.id] as any)["__verify"] === "notnats"
            ? pc.bold(`The server at ${host}:${port} is not a NATS server.`) + "\n" + pc.red("It answered, but not with the NATS protocol. Check host and port, then try again.")
            : (byo[piece.id] as any)["__verify"] === "nots3"
            ? pc.bold(`The server at ${host}:${port} is not an S3 storage server.`) + "\n" + pc.red("It answered over HTTPS, but not with the S3 protocol. Check the endpoint, then try again.")
            : (byo[piece.id] as any)["__verify"] === "bucket"
            ? pc.bold(`Bucket not found on your ${piece.label} server at ${host}:${port}.`) + "\n" + pc.red("The bucket does not exist or is not accessible with these credentials.")
            : (byo[piece.id] as any)["__verify"] === "notoidc"
            ? pc.bold(`The server at ${host} is not an OIDC identity provider.`) + "\n" + pc.red("It answered over HTTPS, but not with an OIDC discovery document. Check the issuer URL, then try again.")
            : (byo[piece.id] as any)["__verify"] === "badissuer"
            ? pc.bold("Issuer mismatch.") + "\n" + pc.red("The discovery document names a different issuer than the URL you typed. Check the issuer URL, then try again.")
            : (byo[piece.id] as any)["__verify"] === "nojwks"
            ? pc.bold("Cannot fetch the signing keys.") + "\n" + pc.red("Discovery answered, but the JWKS endpoint did not. Check the issuer URL, then try again.")
            : pc.bold(`Could not reach your ${piece.label} server at ${host}:${port}.`) + "\n" + pc.red("Connection failed. Check the server is running and reachable, then try again."),
          [{ value: "retry", label: "Try the connection again" }],
          (frame) => renderChecks(frame, [nsDone, storageDone, modulesSection(piece)]),
          () => renderChecks("◐", [nsDone, storageDone, modulesSection(piece)]),
          true, true,
        );
        if (retry === "__back") {
          const verdict = (byo[piece.id] as any)["__verify"];
          if (verdict === "tls" || verdict === "wrongpass" || verdict === "noauth" || (verdict === "auth" && (piece.id === "nats" || piece.id === "redis"))) { byoStep = 1; }
          else {
            byoStep = 0;
            const wanted = verdict === "auth" ? ["User", "Access key", "Client ID"] : verdict === "bucket" ? ["Bucket"] : ["Host", "Endpoint", "Issuer URL"];
            const idx = piece.byoFields.findIndex((f) => wanted.includes(f));
            byoFieldStart = idx >= 0 ? idx : 0;
          }
          continue byoLoop;
        }
        ok = await workingInWindow(` Setup question · ${piece.label} connection `, `Connecting to your ${piece.label} server at ${host}:${port}…`, (frame) => renderChecks(frame, [nsDone, storageDone, modulesSection(piece)]), verify);
      }
      await connectedInWindow(` Setup question · ${piece.label} connection `, `Connected to your ${piece.label} server at ${host}:${port}.`, (frame) => renderChecks(frame, [nsDone, storageDone, modulesSection(piece)]));
      if (piece.id === "postgres") {
        // Connect first, then census databases: primebrick suggested, pick existing or create new
        let pickedDb: string | null = null;
        while (!pickedDb) {
          let dbs: string[] = [];
          try {
            const sql = new (Bun as any).SQL({ hostname: host, port, username: byo[piece.id]["User"], password: byo[piece.id]["Password"], database: "postgres", connectionTimeout: 5, tls: sslMode === "disable" ? false : sslMode === "verify-full" ? { rejectUnauthorized: true, ...(byo[piece.id]["CaCert"] ? { ca: byo[piece.id]["CaCert"] } : {}) } : { rejectUnauthorized: false } });
            const rows = await sql`SELECT datname FROM pg_database WHERE datistemplate = false ORDER BY datname`;
            dbs = rows.map((r: any) => r.datname);
            await sql.close();
          } catch (e: any) {
            const msg = String(e?.message ?? e);
            if (sslMode === "verify-full" && !byo[piece.id]["CaCert"] && /cert|self.signed|unable to verify|issuer/i.test(msg)) {
              const caPath = await textInWindow(
                ` Setup question · PostgreSQL CA certificate `,
                pc.bold("The server certificate is not trusted by the system store.") + "\n" + "We need the certificate authority (CA) certificate. Type the path to the CA PEM file on this node:",
                "/path/to/ca.pem",
                (frame) => renderChecks(frame, [nsDone, storageDone, modulesSection(piece)]),
                () => renderChecks("◐", [nsDone, storageDone, modulesSection(piece)]),
                { hint: "Enter confirms · Esc goes back", validate: (x) => { try { return readFileSync(x.trim(), "utf8").includes("BEGIN CERTIFICATE") ? undefined : "That file does not contain a PEM certificate."; } catch { return "Cannot read that file."; } } },
              );
              if (caPath === "__back") { byoStep = 1; break; }
              byo[piece.id]["CaCert"] = readFileSync(caPath.trim(), "utf8");
              continue;
            }
            const retry = await selectInWindow(
              ` Setup question · PostgreSQL database `,
              pc.bold(`Could not connect to your PostgreSQL server at ${host}:${port}.`) + "\n" + pc.red(String(e?.message ?? e).slice(0, 120)),
              [{ value: "retry", label: "Try the connection again" }],
              (frame) => renderChecks(frame, [nsDone, storageDone, modulesSection(piece)]),
              () => renderChecks("◐", [nsDone, storageDone, modulesSection(piece)]),
              true, true,
            );
            if (retry === "__back") { byoStep = 0; byoFieldStart = Math.max(0, piece.byoFields.indexOf("User")); break; }
            continue;
          }
          const opts = [
            { value: "__create", label: "Create a new database" },
            ...(dbs.includes("primebrick")
              ? [{ value: "primebrick", label: "primebrick (best practice default)" }]
              : [{ value: "__create_primebrick", label: "Create primebrick (best practice default)" }]),
            ...dbs.filter((d) => d !== "primebrick").map((d) => ({ value: d, label: d })),
          ];
          const pick = await selectInWindow(
            ` Setup question · PostgreSQL database `,
            pc.bold("Pick the database PrimeBrick will use on your PostgreSQL server:"),
            opts,
            (frame) => renderChecks(frame, [nsDone, storageDone, modulesSection(piece)]),
            () => renderChecks("◐", [nsDone, storageDone, modulesSection(piece)]),
            true, true,
          );
          if (pick === "__back") { byoStep = 1; break; }
          if (pick === "__create" || pick === "__create_primebrick") {
            if (pick === "__create_primebrick") { byo[piece.id]["Database"] = "primebrick"; byo[piece.id]["CreateDatabase"] = "true"; pickedDb = "primebrick"; break; }
            const name = await textInWindow(
              ` Setup question · PostgreSQL database `,
              pc.bold("Type the new database name:"),
              "primebrick",
              (frame) => renderChecks(frame, [nsDone, storageDone, modulesSection(piece)]),
              () => renderChecks("◐", [nsDone, storageDone, modulesSection(piece)]),
              { hint: "Lowercase letters, numbers and underscores · Enter confirms · Esc goes back", validate: (x) => /^[a-z_][a-z0-9_]*$/.test(x.trim()) ? undefined : "Not a valid database name." },
            );
            if (name === "__back") continue;
            byo[piece.id]["Database"] = name; byo[piece.id]["CreateDatabase"] = "true"; pickedDb = name; break;
          }
          byo[piece.id]["Database"] = pick; pickedDb = pick;
        }
        if (byoStep !== 2) continue;
      }
      byoStep = 3;
      }
      if (backToModule) continue;
      decided.push({ piece, mode: "byo" });
      break;
    }
  }

  section = 3;
  }
  }
  // Storage assignment: policy defaults per piece tier; per-piece override lives in INFRA step
  const storage: Record<string, string> = {};
  if (det.engine !== "docker") {
    for (const piece of PIECES) {
      if (!on.has(piece.id) || piece.tier === "none") continue;
      storage[piece.id] = moduleStorage(piece) ?? "";
    }
  }
  const go = await selectInWindow(
    " Setup question · Confirm ",
    pc.bold("Infrastructure setup complete. What next?") + "\nYour choices are already saved. Nothing is installed yet.\nZero changes until your final confirm, in the final step.",
    [
      { value: "bricks", label: "Continue: configure the bricks too (Phase 2) (default)" },
      { value: "install", label: "Start installing the infrastructure now" },
    ],
    (frame) => renderChecks(frame, [nsDone, storageDone, modulesSection()]),
    () => renderChecks("◐", [nsDone, storageDone, modulesSection()]),
    true,
    false,
  );
  setupConfirmed = true; saveSetup();

  const survey = {
    version: VERSION,
    engine: det.engine,
    namespaces: { mode: nsMode, infra: nsInfra, services: nsServices },
    pieces: Object.fromEntries(PIECES.map((x) => [x.id, on.has(x.id) ? { mode: "install", storageClass: storage[x.id] ?? null } : { mode: x.id === "clamav" ? "disabled" : "byo", byo: byo[x.id] ?? null }])),
    credentials: "generated-cluster-secrets",
    savedAt: new Date().toISOString(),
  };
  writeFileSync(SAVE_FILE, JSON.stringify(survey, null, 2) + "\n");
  if (go === "bricks") {
    drawScreen(renderChecks("✔", [nsDone, storageDone, modulesSection()]) + "\n\n" + boxen(pc.bold("Phase 2 of 2 · PrimeBrick bricks") + "\n\nBrick configuration comes next. Your infrastructure choices are saved.", { title: " Setup question · Bricks ", titleAlignment: "left", padding: { top: 1, bottom: 1, left: 2, right: 2 }, margin: { left: 2 }, borderStyle: "round", borderColor: "#38bdf8", width: BOX_WIDTH }));
    return;
  }
  drawScreen(renderChecks("✔", [nsDone, storageDone, modulesSection()]) + "\n\n" + boxen(pc.bold("Installing the infrastructure") + "\n\nFinal confirm and installation happen in the final step.", { title: " Setup question · Install ", titleAlignment: "left", padding: { top: 1, bottom: 1, left: 2, right: 2 }, margin: { left: 2 }, borderStyle: "round", borderColor: "#38bdf8", width: BOX_WIDTH }));
}

const cmd = process.argv[2];
if (cmd === "reset") {
  for (const f of [SETUP_FILE, SAVE_FILE]) { try { unlinkSync(f); console.log(`Deleted ${f}`); } catch {} }
  console.log("Setup reset. Next run starts from zero.");
  process.exit(0);
}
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
