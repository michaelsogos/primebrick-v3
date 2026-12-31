// Content layer: the whole Phase 1 journey as one declared object.
// Steps, questions, options, subordinates, probes, error maps and
// Checks lines live here as data; the engine rebuilds every screen
// from this object alone. No drawing, no keys, no state decisions.
import pc from "picocolors"; import { blue, violet, greenVal, type Option } from "./render";
export type Piece = { id: string; tier: "hot" | "standard" | "none"; label: string; own?: string;
  version?: string; desc: string; byoFields: string[]; byoPort: number;
  options: Option[]; security?: { title: string; body: string; options: Option[]; key: string }; authFields?: (security: string) => string[];
  probe: "postgres" | "nats" | "redis" | "s3" | "oidc" | "none"; };
const installOpts = (own: string): Option[] => [ { value: "install", label: "Yes, install it for me (default)" }, { value: "change-storage", label: "Change the storage" },
  { value: "byo", label: `No, I provide my own ${own}` }, ];
export const PIECES: Piece[] = [ { id: "postgres", tier: "hot", label: "PostgreSQL", own: "PostgreSQL server", version: "18",
    desc: "It will install PostgreSQL 18 with the pgvector, pg_partman and pgcrypto extensions.", byoFields: ["Host", "Port", "User", "Password"], byoPort: 5432, probe: "postgres",
    options: installOpts("PostgreSQL server"), security: { key: "SslMode", title: " Setup question · PostgreSQL SSL ",
      body: pc.bold("How should PrimeBrick secure the connection to your PostgreSQL server?"), options: [
        { value: "verify-full", label: "Require SSL and verify the server certificate (best practice default)" },
        { value: "require", label: "Require SSL without certificate verification" }, { value: "disable", label: "No SSL, plain connection (not recommended)" } ] } },
  { id: "nats", tier: "hot", label: "NATS JetStream", own: "NATS JetStream server", version: "2.14.3", desc: "It will install NATS 2.14.3 with JetStream durable messaging.",
    byoFields: ["Host", "Port"], byoPort: 4222, probe: "nats", options: installOpts("NATS JetStream server"),
    security: { key: "Security", title: " Setup question · NATS JetStream security ", body: pc.bold("How should PrimeBrick secure the connection to your NATS JetStream server?")
        + "\n" + "PrimeBrick already encrypts every message payload.", options: [ { value: "none", label: "No authentication, private network (best practice default)" },
        { value: "auth", label: "Username and password" }, { value: "tls-auth", label: "TLS with username and password" } ] }, authFields: (s) => s === "none" ? [] : ["User", "Password"] },
  { id: "redis", tier: "hot", label: "Redis cache", own: "Redis cache server", version: "8.8.0", desc: "It will install Redis 8.8.0 as the PrimeBrick cache.",
    byoFields: ["Host", "Port"], byoPort: 6379, probe: "redis", options: installOpts("Redis cache server"), security: { key: "Security", title: " Setup question · Redis cache security ",
      body: pc.bold("How should PrimeBrick secure the connection to your Redis cache server?")
        + "\n" + "PrimeBrick does not support unencrypted Redis connections.", options: [ { value: "tls-password", label: "TLS with password (best practice default)" },
        { value: "tls", label: "TLS without password (not recommended)" } ] }, authFields: (s) => s === "tls-password" ? ["Password"] : [] },
  { id: "seaweed", tier: "standard", label: "S3 storage", own: "S3 storage", version: "4.56", desc: "It will install SeaweedFS 4.56 with the S3 object storage API.",
    byoFields: ["Endpoint", "Access key", "Secret key", "Bucket"], byoPort: 8333, probe: "s3", options: installOpts("S3 storage"),
    security: { key: "Security", title: " Setup question · S3 storage security ", body: pc.bold("How should PrimeBrick secure the connection to your S3 storage server?")
        + "\n" + "PrimeBrick requires HTTPS for S3 storage.", options: [ { value: "https", label: "HTTPS without certificate verification (best practice default)" },
        { value: "https-verify", label: "HTTPS and verify the server certificate (enterprise)" } ] } },
  { id: "identity", tier: "standard", label: "Identity", own: "identity provider", version: "26.2.0", desc: "It will install Ory Identity for identity and single sign-on.",
    byoFields: ["Issuer URL", "Client ID", "Client secret"], byoPort: 443, probe: "oidc", options: [ { value: "ory", label: "Ory Identity (PrimeBrick default best practice)" },
      { value: "ory-saml", label: "Ory Identity with SSO + SAML (enterprise best practice)" }, { value: "byo", label: "Your own identity provider (OIDC)" } ] },
  { id: "clamav", tier: "none", label: "ClamAV", desc: "It will install ClamAV antivirus scanning for uploaded files.", byoFields: [], byoPort: 0, probe: "none", options: [
      { value: "install", label: "Yes, install it for me (default)" }, { value: "disabled", label: "No, disable file scanning" } ] }, ];
export const IDENTITY_FIELDS: Record<string, { prompt: string; initial?: string }[]> = { ory: [
    { prompt: "Type the Kratos database name (the component that stores user identities, passwords and login sessions):", initial: "kratos" },
    { prompt: "Type the Hydra database name (the component that issues OAuth2 and OpenID Connect tokens):", initial: "hydra" } ], "ory-saml": [
    { prompt: "Type the Kratos database name (the component that stores user identities, passwords and login sessions):", initial: "kratos" },
    { prompt: "Type the Hydra database name (the component that issues OAuth2 and OpenID Connect tokens):", initial: "hydra" },
    { prompt: "Type the Polis database name (the component that connects your SAML single sign-on provider):", initial: "polis" }, { prompt: "Type your company email domain:" },
    { prompt: "Paste the SAML metadata XML or type its URL:" } ], };
export const IDENTITY_FIELD_NAMES: Record<string, string[]> = { ory: ["Kratos database", "Hydra database"],
  "ory-saml": ["Kratos database", "Hydra database", "Polis database", "Domain", "SAML metadata"], };
// BYO error map: verdict -> dedicated error text + where Back lands.
// back: "security" re-asks the security question, "field" re-asks
// fields starting at the first named one present in byoFields.
export type ByoError = { head: (p: Piece, host: string, port: number) => string; detail: (p: Piece) => string; back: "security" | string[] };
const at = (p: Piece, host: string, port: number) => `${host}:${port}`;
export const BYO_ERRORS: Record<string, ByoError> = { wrongpass: { back: "security", head: (p, h, port) => `Your ${p.label} server at ${at(p, h, port)} rejected the password.`,
    detail: () => "Password not correct. Check the Redis password, then try again." }, noauth: { back: "security",
    head: (p, h, port) => `Your ${p.label} server at ${at(p, h, port)} requires a password.`,
    detail: () => "PrimeBrick connected over TLS, but the server refused commands without authentication. Choose TLS with password, then try again." },
  notredis: { back: ["Host", "Endpoint", "Issuer URL"], head: (_p, h, port) => `The server at ${h}:${port} is not a Redis server.`,
    detail: () => "It answered over TLS, but not with the Redis protocol. Check host and port, then try again." }, tls: { back: "security",
    head: (p, h, port) => `Your ${p.label} server at ${at(p, h, port)} did not complete the TLS handshake.`, detail: (p) => p.id === "seaweed"
      ? "TLS handshake failed. The server is reachable but is not speaking TLS/HTTPS. PrimeBrick requires HTTPS for S3 storage."
      : "TLS handshake failed. The server is reachable but is not speaking TLS, or its certificate is not trusted." }, nojetstream: { back: ["Host", "Endpoint", "Issuer URL"],
    head: (p, h, port) => `JetStream is not enabled on your ${p.label} server at ${at(p, h, port)}.`,
    detail: () => "PrimeBrick requires JetStream. Enable JetStream on the server, then try again." }, auth: { back: ["User", "Access key", "Client ID"],
    head: (p, h, port) => `Your ${p.label} server at ${at(p, h, port)} rejected the credentials.`, detail: (p) => p.id === "seaweed"
      ? "Access key or secret key not correct. Check them, then try again." : "Username or password not correct. Check them, then try again." },
  notnats: { back: ["Host", "Endpoint", "Issuer URL"], head: (_p, h, port) => `The server at ${h}:${port} is not a NATS server.`,
    detail: () => "It answered, but not with the NATS protocol. Check host and port, then try again." }, nots3: { back: ["Host", "Endpoint", "Issuer URL"],
    head: (_p, h, port) => `The server at ${h}:${port} is not an S3 storage server.`,
    detail: () => "It answered over HTTPS, but not with the S3 protocol. Check the endpoint, then try again." }, bucket: { back: ["Bucket"],
    head: (p, h, port) => `Bucket not found on your ${p.label} server at ${at(p, h, port)}.`, detail: () => "The bucket does not exist or is not accessible with these credentials." },
  notoidc: { back: ["Host", "Endpoint", "Issuer URL"], head: (_p, h) => `The server at ${h} is not an OIDC identity provider.`,
    detail: () => "It answered over HTTPS, but not with an OIDC discovery document. Check the issuer URL, then try again." }, badissuer: { back: ["Host", "Endpoint", "Issuer URL"],
    head: () => "Issuer mismatch.", detail: () => "The discovery document names a different issuer than the URL you typed. Check the issuer URL, then try again." },
  nojwks: { back: ["Host", "Endpoint", "Issuer URL"], head: () => "Cannot fetch the signing keys.",
    detail: () => "Discovery answered, but the JWKS endpoint did not. Check the issuer URL, then try again." }, unreachable: { back: ["Host", "Endpoint", "Issuer URL"],
    head: (p, h, port) => `Could not reach your ${p.label} server at ${at(p, h, port)}.`, detail: () => "Connection failed. Check the server is running and reachable, then try again." }, };
// Original Back rule: auth verdict on NATS/Redis returns to security.
export const backTarget = (piece: Piece, verdict: string): "security" | string[] => verdict === "auth" && (piece.id === "nats" || piece.id === "redis")
    ? "security" : (BYO_ERRORS[verdict] ?? BYO_ERRORS.unreachable).back;
// Checks suffix for a decided module: key=white, value=green.
export function checksSuffix(piece: Piece, mode: string, byo: Record<string, string>, nsInfra: string, storage: string | null): string | undefined { const b = byo ?? {};
  if (piece.id === "identity" && b["Path"]) { if (b["Path"] === "ory") return `idp=${greenVal("ory (PrimeBrick default)")}, components=${greenVal("kratos+hydra")}`;
    if (b["Path"] === "ory-saml") return `idp=${greenVal("ory-saml (enterprise best practice)")}, domain=${greenVal(b["Domain"] ?? "")}`;
    return `idp=${greenVal("byo-oidc")}, issuer=${greenVal(b["Issuer URL"] ?? "")}, client=${greenVal(b["Client ID"] ?? "")}`; }
  if (mode === "install")
    return `${piece.version && piece.id !== "clamav" ? `version=${greenVal(`v${piece.version} (PrimeBrick default)`)}, ` : ""}namespace=${greenVal(nsInfra)}${storage ? `, storage=${greenVal(storage)}` : ""}`;
  if (mode !== "byo") return undefined;
  const enc = piece.id === "postgres" && b["SslMode"] ? `encrypt=${greenVal(b["SslMode"] === "verify-full" ? "trusted" : b["SslMode"] === "require" ? "untrusted" : "none")}, `
    : piece.id === "nats" && b["Security"] ? `encrypt=${greenVal(b["Security"] === "tls-auth" ? "untrusted" : "none")}, auth=${greenVal(b["Security"] === "none" ? "none" : "password")}, `
    : piece.id === "redis" && b["Security"] ? `encrypt=${greenVal("untrusted")}, auth=${greenVal(b["Security"] === "tls-password" ? "password" : "none")}, `
    : piece.id === "seaweed" && b["Security"] ? `encrypt=${greenVal(b["Security"] === "https-verify" ? "trusted" : "untrusted")}, ` : "";
  const host = (b["Host"] ?? b["Endpoint"] ?? "") + (b["Port"] ? ":" + b["Port"] : "");
  return `${enc}host=${greenVal(host)}`
    + (b["Database"] ? `, database=${greenVal(b["Database"])}${b["CreateDatabase"] === "true" ? " (new)" : ""}` : "")
    + (b["Bucket"] ? `, bucket=${greenVal(b["Bucket"])}` : ""); }
export const Q = { resume: (n: number, file: string) => ({ title: " Setup question · Resume ", body: pc.bold("We found a previous setup in progress.")
      + `\n${n} answers saved in ${file}.\nResume where you left off, or start over?`, options: [ { value: "resume", label: "Resume where I left off (default)" },
      { value: "reset", label: "Start over (delete the saved setup)" } ] }), engineChoice: (cands: { engine: string; label: string }[]) => ({ title: " Setup question · Engine ",
    body: pc.bold("We found more than one infra engine on this machine.") + "\nWhere should PrimeBrick be installed?",
    options: cands.map((c, i) => ({ value: c.engine, label: c.label + (i === 0 ? " (default)" : "") })) }),
  namespaces: (engine: string | null) => { const docker = engine === "docker", what = docker ? "groups" : "namespaces", where = docker ? "Docker" : engine === "k3s" ? "k3s" : "Kubernetes";
    return { title: " Setup question ", body: `${pc.bold(`We need to create ${what} on your ${where}.`)}\nWe suggest these names: ${blue("primebrick-infra")} and ${blue("primebrick-services")}.\nCan we create them for you, or do you want to specify them yourself?`,
      options: [ { value: "create", label: "Yes, create them for me (default)" }, { value: "reuse", label: `No, reuse existing ${what}` },
        { value: "rename", label: "No, I specify different names" } ] }; }, storagePolicy: (fastSc?: string, defaultSc?: string) => ({ title: " Setup question · Storage ",
    body: pc.bold("Where should PrimeBrick data live?"), options: [ { value: "best-practice", label: fastSc ? `Use PrimeBrick best practice (${fastSc} + ${defaultSc}) (default)`
        : `Create PrimeBrick best practice (fast path + ${defaultSc}) (default)` }, { value: "default", label: `Use the easy way (${defaultSc} for everything)` } ] }), modulesGate: (engine: string | null) => ({
    title: " Setup question · Modules ",
    body: `${pc.bold("Do you want the small server, all-in-one full optional?")}\nAll modules installed for you, inside your ${engine === "docker" ? "Docker" : engine === "k3s" ? "k3s" : "Kubernetes"}:\n${PIECES.map((x) => x.label).join(", ")}.`, options: [
      { value: "all", label: "Yes, small server all-in-one (default)" }, { value: "choose", label: "No, I choose my modules one by one" } ] }),
  module: (piece: Piece, i: number, ns: string, sc: string | null) => ({ title: ` Setup question · Modules ${i + 1} of ${PIECES.length} `,
    body: `${pc.bold(`Should we install the ${piece.label} module for you?`)}\n${piece.desc}\n\nNamespace: ${blue(ns)}${sc ? `\nStorage: ${violet(sc)}` : ""}`, options: piece.options }),
  confirm: { title: " Setup question · Confirm ", body: pc.bold("Infrastructure setup complete. What next?")
      + "\nYour choices are already saved. Nothing is installed yet."
      + "\nZero changes until your final confirm, in the final step.", options: [ { value: "bricks", label: "Continue with Phase 2 (configure the bricks)" },
      { value: "exit", label: "Exit for now, I will continue later" } ] }, scim: { title: " Setup question · Identity SCIM ",
    body: pc.bold("Enable SCIM user provisioning from your identity provider?"), options: [ { value: "no", label: "No, users are created on first login (best practice default)" },
      { value: "yes", label: "Yes, enable SCIM provisioning" } ] }, };
// The whole journey as one encoded object, compiled into the binary.
// Never an external file: nobody edits the stepper by hand.
export const JOURNEY = { pieces: PIECES, questions: Q, identityFields: IDENTITY_FIELDS,
  identityFieldNames: IDENTITY_FIELD_NAMES, byoErrors: BYO_ERRORS };
