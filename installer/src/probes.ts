// Probes: engine detection + real connection checks. Every BYO
// verdict comes from speaking the service protocol, never a TCP ping.
import { execSync } from "node:child_process"; import { connect } from "node:net"; import { connect as tlsConnect } from "node:tls";
import { createHash, createHmac } from "node:crypto"; import Table from "cli-table3";
export function sh(cmd: string): string | null { try { return execSync(cmd, { encoding: "utf8", timeout: 15000, stdio: ["ignore", "pipe", "ignore"] }).trim(); }
  catch { return null; } }
export type EngineKind = "k3s" | "kubernetes" | "docker"; export interface Candidate { engine: EngineKind; label: string; }
export interface Detection { engine: EngineKind | null; engineLabel: string;
  storageClasses: { name: string; isDefault: boolean }[]; namespaces: string[]; existingInfra: boolean; }
// All engines present, priority order: k3s, kubernetes, docker.
export function detectCandidates(): Candidate[] { const out: Candidate[] = []; const k3s = sh("k3s --version");
  if (k3s) out.push({ engine: "k3s", label: `k3s ${k3s.split("\n")[0].replace("k3s version ", "")}` });
  const ctx = sh("kubectl version --client -o json") && sh("kubectl config current-context");
  const server = ctx ? sh("kubectl config view --minify -o jsonpath={.clusters[0].cluster.server}") ?? "" : "";
  if (ctx && !(k3s && /127\.0\.0\.1:6443|localhost:6443/.test(server))) out.push({ engine: "kubernetes", label: `kubernetes (${ctx})` });
  const docker = sh("docker --version"); if (docker && sh("docker version --format {{.Server.Version}}")) out.push({ engine: "docker", label: docker });
  return out; }
export function detectionFor(c?: Candidate): Detection { const storageClasses: Detection["storageClasses"] = [], namespaces: string[] = [];
  if (c && c.engine !== "docker") { const sc = sh("kubectl get storageclass -o json");
    if (sc) for (const item of JSON.parse(sc).items ?? [])
      storageClasses.push({ name: item.metadata.name, isDefault: item.metadata.annotations?.["storageclass.kubernetes.io/is-default-class"] === "true" });
    const ns = sh("kubectl get namespaces -o json");
    if (ns) for (const item of JSON.parse(ns).items ?? []) namespaces.push(item.metadata.name); }
  return { engine: c?.engine ?? null, engineLabel: c?.label ?? "none", storageClasses, namespaces, existingInfra: namespaces.includes("primebrick-infra") }; }
const tlsErr = (e: any) => /tls|ssl|handshake|certificate|wrong version|packet|record/i .test(String(e?.message ?? e) + String(e?.cause?.message ?? "") + String(e?.cause?.code ?? ""));
export async function s3Check(endpoint: string, verifyCa = false, ca?: string, accessKey = "", secretKey = "", bucket = ""):
  Promise<"ok" | "tls" | "unreachable" | "auth" | "bucket" | "nots3"> { try { const base = endpoint.startsWith("http") ? endpoint.replace(/\/$/, "") : `https://${endpoint}`;
    const url = new URL(`${base}/${encodeURIComponent(bucket)}`);
    const amzDate = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, ""); const dateStamp = amzDate.slice(0, 8);
    const payloadHash = createHash("sha256").update("").digest("hex"); const signedHeaders = "host;x-amz-content-sha256;x-amz-date";
    const canonicalRequest = ["HEAD", url.pathname, "", `host:${url.host}\nx-amz-content-sha256:${payloadHash}\nx-amz-date:${amzDate}\n`, signedHeaders, payloadHash].join("\n");
    const scope = `${dateStamp}/us-east-1/s3/aws4_request`;
    const stringToSign = ["AWS4-HMAC-SHA256", amzDate, scope, createHash("sha256").update(canonicalRequest).digest("hex")].join("\n");
    const h = (k: any, d: string) => createHmac("sha256", k).update(d).digest();
    const signature = createHmac("sha256", h(h(h(h(`AWS4${secretKey}`, dateStamp), "us-east-1"), "s3"), "aws4_request")) .update(stringToSign).digest("hex");
    const res = await fetch(url, { method: "HEAD", signal: AbortSignal.timeout(5000), tls: { rejectUnauthorized: verifyCa, ...(ca ? { ca } : {}) },
      headers: { "x-amz-content-sha256": payloadHash, "x-amz-date": amzDate,
        Authorization: `AWS4-HMAC-SHA256 Credential=${accessKey}/${scope}, SignedHeaders=${signedHeaders}, Signature=${signature}` } } as any);
    return res.status === 200 ? "ok" : res.status === 403 ? "auth" : res.status === 404 ? "bucket" : "nots3"; } catch (e: any) { return tlsErr(e) ? "tls" : "unreachable"; } }
export function redisCheck(host: string, port: number, password?: string): Promise<"ok" | "wrongpass" | "noauth" | "tls" | "unreachable" | "notredis"> { return new Promise((resolve) => {
    const sock = tlsConnect({ host, port, rejectUnauthorized: false, ...(/^[0-9.]+$/.test(host) ? {} : { servername: host }) });
    let buf = "", stage = password ? "auth" : "ping", done = false, secure = false, tcp = false;
    const finish = (r: any) => { if (!done) { done = true; sock.destroy(); resolve(r); } }; sock.setTimeout(5000);
    sock.once("connect", () => { tcp = true; }); sock.once("timeout", () => finish(secure ? "notredis" : tcp ? "tls" : "unreachable"));
    sock.once("error", (e: any) => { if (secure) return finish("notredis");
      finish(/ECONNREFUSED|ETIMEDOUT|EHOSTUNREACH|ENETUNREACH|ENOTFOUND|EAI_AGAIN/.test(String(e?.code ?? "")) ? "unreachable" : "tls"); });
    sock.once("secureConnect", () => { secure = true; sock.write(password ? `AUTH ${password}\r\n` : "PING\r\n"); });
    sock.on("data", (d) => { buf += d.toString();
      if (stage === "auth") { if (buf.startsWith("+OK")) { stage = "ping"; buf = ""; sock.write("PING\r\n"); }
        else if (/WRONGPASS|invalid password/i.test(buf)) finish("wrongpass");
        else if (/NOAUTH/i.test(buf)) finish("noauth");
        else if (buf.startsWith("-")) finish("wrongpass");
        else if (buf.length > 8) finish("notredis"); } else { if (buf.includes("+PONG")) finish("ok");
        else if (/NOAUTH/i.test(buf)) finish("noauth");
        else if (/WRONGPASS/i.test(buf)) finish("wrongpass");
        else if (buf.startsWith("-") || buf.length > 8) finish("notredis"); } }); }); }
export function natsCheck(host: string, port: number, security: string, user?: string, password?: string): Promise<"ok" | "auth" | "tls" | "unreachable" | "notnats" | "nojetstream"> {
  return new Promise((resolve) => { let buf = "", stage = "info", done = false;
    const finish = (r: any) => { if (!done) { done = true; try { sock.destroy(); } catch {} resolve(r); } };
    const sendConnect = () => { stage = "connect"; buf = ""; const opts: any = { verbose: false, pedantic: false, name: "primebrick-installer" };
      if (user) { opts.user = user; opts.pass = password ?? ""; }
      sock.write(`CONNECT ${JSON.stringify(opts)}\r\nPING\r\n`); };
    const onData = (d: Buffer) => { buf += d.toString();
      if (stage === "info") { if (buf.startsWith("INFO ")) { let info: any = {}; try { info = JSON.parse(buf.split("\r\n")[0].slice(5)); } catch {}
          if (security === "tls-auth" && !info.tls_required) return finish("tls");
          if (!info.jetstream) return finish("nojetstream");
          if (security === "tls-auth") { // NATS TLS is an upgrade after the plain INFO, not TLS from byte zero.
            stage = "tls"; buf = ""; sock.removeListener("data", onData);
            sock = tlsConnect({ socket: sock, rejectUnauthorized: false, ...(/^[0-9.]+$/.test(host) ? {} : { servername: host }) });
            sock.setTimeout(5000); sock.once("timeout", () => finish("unreachable"));
            sock.once("error", (e: any) => finish(tlsErr(e) ? "tls" : "unreachable")); sock.once("secureConnect", sendConnect);
            sock.on("data", onData); } else sendConnect(); } else if (buf.length > 8) finish("notnats"); } else if (stage === "connect") { if (buf.includes("PONG")) finish("ok");
        else if (buf.includes("-ERR")) finish("auth"); } }; let sock: any = connect({ host, port }); sock.setTimeout(5000);
    sock.once("timeout", () => finish("unreachable")); sock.once("error", (e: any) => finish(tlsErr(e) ? "tls" : "unreachable"));
    sock.on("data", onData); }); }
const pgTls = (sslMode: string, ca?: string) => sslMode === "disable" ? false : sslMode === "verify-full" ? { rejectUnauthorized: true, ...(ca ? { ca } : {}) }
  : { rejectUnauthorized: false };
const pgSql = (host: string, port: number, user: string, password: string, sslMode: string, ca?: string) => new (Bun as any).SQL({ hostname: host, port, username: user, password,
    database: "postgres", connectionTimeout: 5, tls: pgTls(sslMode, ca) });
export async function postgresCheck(host: string, port: number, user: string, password: string, sslMode: string, ca?: string): Promise<"ok" | "auth" | "tls" | "unreachable"> { try {
    const sql = pgSql(host, port, user, password, sslMode, ca);
    await sql`SELECT 1`; await sql.close();
    return "ok"; } catch (e: any) { const m = String(e?.message ?? e) + String(e?.cause?.message ?? "");
    if (/password authentication failed|no pg_hba|role .* does not exist|authentication/i.test(m)) return "auth";
    if (/ssl|tls|certificate|self.signed|unable to verify|issuer/i.test(m)) return "tls";
    return "unreachable"; } }
export async function pgDatabases(host: string, port: number, user: string, password: string, sslMode: string, ca?: string): Promise<string[]> {
  const sql = pgSql(host, port, user, password, sslMode, ca);
  const rows = await sql`SELECT datname FROM pg_database WHERE datistemplate = false ORDER BY datname`;
  await sql.close();
  return rows.map((r: any) => r.datname); }
export async function oidcCheck(issuer: string): Promise<"ok" | "tls" | "unreachable" | "notoidc" | "badissuer" | "nojwks"> { const base = issuer.replace(/\/+$/, "");
  let disc: any;
  try { const r = await fetch(base + "/.well-known/openid-configuration", { signal: AbortSignal.timeout(8000) });
    if (!r.ok) return "notoidc";
    disc = await r.json(); } catch (e: any) { return /ssl|tls|certificate|self.signed|unable to verify/i.test(String(e?.message ?? e) + String(e?.cause?.message ?? ""))
      ? "tls" : "unreachable"; }
  if (!disc?.issuer || !disc?.jwks_uri) return "notoidc";
  if (String(disc.issuer).replace(/\/+$/, "") !== base) return "badissuer";
  try { const r = await fetch(disc.jwks_uri, { signal: AbortSignal.timeout(8000) });
    if (!r.ok) return "nojwks";
    const j: any = await r.json();
    return Array.isArray(j?.keys) && j.keys.length ? "ok" : "nojwks"; } catch { return "nojwks"; } }
// Mounted paths on this node, as table-labelled options (storage create path).
export function mountOptions(tier: string): { value: string; label: string }[] { try {
    const out = execSync("lsblk -J -o name,mountpoint,rota,model,serial,size,fsavail", { encoding: "utf8" }); const rows: any[] = [];
    const walk = (devs: any[], model = "", serial = "") => { for (const d of devs ?? []) { const m = d.model || model, s = d.serial || serial;
        if (d.mountpoint?.startsWith("/") && !d.mountpoint.startsWith("/boot"))
          rows.push({ mount: d.mountpoint, dev: d.name, rota: !!d.rota, serial: s, size: d.size ?? "", free: d.fsavail ?? "" });
        walk(d.children, m, s); } }; walk(JSON.parse(out).blockdevices);
    rows.sort((a, b) => tier === "fast" ? Number(a.rota) - Number(b.rota) : Number(b.rota) - Number(a.rota));
    const table = new Table({ head: ["PATH", "DEVICE", "TYPE", "SIZE", "FREE", "S/N"].map((content) => ({ content, hAlign: "left" as const })),
      colAligns: ["left", "left", "left", "left", "left", "left"], colWidths: [17, 9, 4, 6, 6, 16], wordWrap: true,
      chars: { top: "", "top-mid": "", "top-left": "", "top-right": "", bottom: "", "bottom-mid": "", "bottom-left": "", "bottom-right": "", left: "", "left-mid": "", mid: "", "mid-mid": "", right: "", "right-mid": "", middle: "  " },
      style: { head: [], border: [], "padding-left": 0, "padding-right": 0 }, });
    for (const r of rows) table.push([r.mount, r.dev, r.rota ? "HDD" : "SSD", r.size, r.free, r.serial]);
    const lines = table.toString().split("\n").map((l) => l.trimEnd());
    return [{ value: "__header", label: lines[0] }, ...rows.map((r, i) => ({ value: r.mount, label: lines[i + 1] }))]; } catch { return []; } }
