// Setup persistence + input layer. Knows nothing about questions:
// it stores answers keyed by title|body (same key as the original,
// so an existing setup file resumes in the new engine), and turns
// raw stdin bytes into key events for the engine.
import { writeFileSync, readFileSync, unlinkSync } from "node:fs"; import { spawnSync } from "node:child_process"; export const VERSION = "0.1.8";
export const SAVE_FILE = "primebrick-installer.json"; export const SETUP_FILE = "primebrick-installer-setup.json";
export type SetupAnswer = { step: string; question: string; answer: string; secret?: boolean };
const strip = (s: string) => s.replace(/\x1b\[[0-9;]*m/g, "");
export const setupKey = (title: string, body: string) => (title + "|" + body).replace(/\x1b\[[0-9;]*m/g, "").replace(/\s+/g, " ").trim();
export class Setup { answers: SetupAnswer[] = []; confirmed = false; replaying = false; suppress = false;
  load() { try { const s = JSON.parse(readFileSync(SETUP_FILE, "utf8")); this.answers = s.answers ?? []; this.confirmed = !!s.confirmed; } catch { this.answers = []; } }
  save() { try { writeFileSync(SETUP_FILE, JSON.stringify( { version: VERSION, confirmed: this.confirmed, answers: this.answers }, null, 2) + "\n"); } catch {} }
  saved(title: string, body: string): string | undefined { const a = this.answers.find((x) => x.step === setupKey(title, body));
    if (!a) return undefined;
    return a.secret && a.answer.startsWith("b64:") ? Buffer.from(a.answer.slice(4), "base64").toString() : a.answer; }
  record(title: string, body: string, answer: string, secret = false) { if (this.suppress) return;
    if (answer === "__back") { this.replaying = false; return; }
    const step = setupKey(title, body);
    const entry: SetupAnswer = { step, question: strip(body), answer: secret ? "b64:" + Buffer.from(answer).toString("base64") : answer, ...(secret ? { secret: true } : {}), };
    const i = this.answers.findIndex((a) => a.step === step);
    if (i >= 0) this.answers[i] = entry; else this.answers.push(entry); this.save(); }
  clear() { this.answers = []; this.confirmed = false;
    try { unlinkSync(SETUP_FILE); } catch {} } }
export function resetFiles() { for (const f of [SETUP_FILE, SAVE_FILE]) { try { unlinkSync(f); } catch {} } }
// Ctrl+Alt+R: delete the setup and restart at the first question.
export function resetNow(): never { resetFiles(); process.stdout.write("\x1b[?1049l");
  const child = spawnSync(process.argv[0], process.argv.slice(1), { stdio: "inherit" }); process.exit(child.status ?? 0); }
// --- Input: one raw-mode listener per question, keys as events. ---
export type KeyEvent = "up" | "down" | "enter" | "back" | "reset" | "quit" | { text: string } | "erase";
export function listenKeys(mode: "select" | "text", onKey: (k: KeyEvent) => void): () => void { const stdin = process.stdin;
  stdin.setRawMode?.(true); stdin.resume();
  const onData = (buf: Buffer) => { const s = buf.toString();
    if (s === "\x1b[A" || (mode === "select" && s === "k")) onKey("up");
    else if (s === "\x1b[B" || (mode === "select" && s === "j")) onKey("down");
    else if (s === "\r" || s === "\n") onKey("enter");
    else if (s === "\x1br" || s === "\x1bR" || s === "\x1b\x12") onKey("reset");
    else if (s === "\x1b" || s === "\x1b[D") onKey("back");
    else if (s === "\x03") onKey("quit");
    else if (s === "\x7f" || s === "\b") onKey("erase");
    else if (/^[\x20-\x7e]+$/.test(s)) onKey({ text: s }); }; stdin.on("data", onData);
  return () => { stdin.setRawMode?.(false); stdin.pause(); stdin.off("data", onData); }; }
