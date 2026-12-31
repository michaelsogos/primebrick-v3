// Rendering layer: pure draw functions. Receives ready data,
// returns text. No state decisions, no input, no persistence.
import pc from "picocolors"; import * as p from "@clack/prompts"; import boxen from "boxen"; import chalk from "chalk"; import { VERSION } from "./setup"; export const BOX_WIDTH = 78;
export const SPINNER = ["◐", "◓", "◑", "◒"]; export const spin = (frame: string) => chalk.hex("#fb923c")(frame);
export const greenVal = (v: string) => pc.green(pc.bold(v)); export const blue = (v: string) => `\x1b[38;5;81m${v}\x1b[0m`;
export const violet = (v: string) => `\x1b[38;5;105m${v}\x1b[0m`; let banner = ""; let lastDrawn = "";
export function drawScreen(screen: string) { const rows = process.stdout.rows || 45; let lines = (banner + screen).split("\n");
  if (lines.length > rows) lines = lines.slice(lines.length - rows); const full = lines.join("\n");
  if (full === lastDrawn) return; lastDrawn = full; process.stdout.write("\x1b[?2026h\x1b[H\x1b[2J\x1b[H" + full + "\x1b[?2026l"); }
export function enterScreen() { banner = bannerText(); process.stdout.write("\x1b[?1049h\x1b[H\x1b[J" + banner);
  process.on("exit", () => process.stdout.write("\x1b[?1049l")); }
export function leaveScreen() { process.stdout.write("\x1b[?1049l"); }
function gradientLogo(): string { const lines = [ "  ██████╗ ██████╗ ██╗███╗   ███╗███████╗██████╗ ██████╗ ██╗ ██████╗██╗  ██╗",
    "  ██╔══██╗██╔══██╗██║████╗ ████║██╔════╝██╔══██╗██╔══██╗██║██╔════╝██║ ██╔╝", "  ██████╔╝██████╔╝██║██╔████╔██║█████╗  ██████╔╝██████╔╝██║██║     █████╔╝",
    "  ██╔═══╝ ██╔══██╗██║██║╚██╔╝██║██╔══╝  ██╔══██╗██╔══██╗██║██║     ██╔═██╗", "  ██║     ██║  ██║██║██║ ╚═╝ ██║███████╗██████╔╝██║  ██║██║╚██████╗██║  ██╗",
    "  ╚═╝     ╚═╝  ╚═╝╚═╝╚═╝     ╚═╝╚══════╝╚═════╝ ╚═╝  ╚═╝╚═╝ ╚═════╝╚═╝  ╚═╝", ]; const steps = [81, 75, 69, 63, 99, 105];
  const out: string[] = [];
  lines.forEach((line, i) => { let s = "";
    [...line].forEach((ch, j) => { const t = Math.min((j / Math.max(line.length - 1, 1)) * 0.75 + (i / 5) * 0.25, 1);
      s += `\x1b[38;5;${steps[Math.min(Math.floor(t * steps.length), steps.length - 1)]}m${ch}`; }); out.push(s + "\x1b[0m"); });
  const [maj, min, pat] = VERSION.split(".");
  const ver = `\x1b[38;2;56;189;248m${maj}\x1b[0m.\x1b[38;2;99;102;241m${min}\x1b[0m.\x1b[38;2;129;140;248m${pat}\x1b[0m`;
  const link = `\x1b]8;;https://primebrick.dev\x07\x1b[38;2;56;189;248mhttps://primebrick.dev\x1b[0m\x1b]8;;\x07`;
  out.push(pc.bold("  PrimeBrick Installer") + `  v${ver}  ·  \x1b[38;2;255;255;255mPrimeBrick\x1b[0m  ·  ${link}`);
  return out.join("\n"); }
function bannerText(): string { return gradientLogo() + "\n\n"
    + "  " + pc.bold("\x1b[38;5;81mPhase 1 of 2\x1b[0m") + pc.dim("  ·  ")
    + pc.bold("PrimeBrick infrastructure installation") + "\n"
    + "  " + "\x1b[38;5;63m" + "─".repeat(BOX_WIDTH) + "\x1b[0m" + "\n"
    + pc.dim("  Ctrl+Alt+R  ·  reset everything and start over") + "\n\n"; }
// --- Checks: the one systemic renderer for every screen. ---
export type CheckChild = { label: string; state: "done" | "current" | "off"; value?: string; suffix?: string; detail?: string };
export type CheckSection = { label: string; state: "done" | "current"; summary?: string; children?: CheckChild[] };
const vis = (t: string) => t.replace(/\x1b\[[0-9;]*m/g, "").length;
function wrapLine(line: string): string[] { if (vis(line) <= 70) return [line]; const indent = line.match(/^ */)?.[0] ?? "";
  const out: string[] = []; let cur = "";
  for (const w of line.trimStart().split(" ")) { if (cur && vis(indent + cur + " " + w) > 70) { out.push(indent + cur); cur = w; }
    else cur = cur ? cur + " " + w : w; }
  if (cur) out.push(indent + cur);
  return out; }
export function checksBox(checkLines: string[], frame: string, sections: CheckSection[] = []): string { const lines = [...checkLines];
  for (const sec of sections) { if (sec.state === "done") { lines.push(`   ${pc.green("✔")}  ${sec.label}${sec.summary ? `: ${sec.summary}` : ""}`); } else {
      lines.push(`   ${spin(frame)}  ${sec.label}`);
      for (const c of sec.children ?? []) { if (c.state === "done") {
          lines.push(`       ${pc.green("✔")}  ${c.label}${c.value ? `: ${greenVal(c.value)}` : ""}${c.suffix ? `${c.value ? ", " : ": "}${c.suffix}` : ""}`);
          if (c.detail) lines.push(`          ${c.detail}`); } else if (c.state === "off") {
          lines.push(`       ${pc.red("✘")}  ${c.label}${c.value ? `: ${pc.red(pc.bold(c.value))}` : ""}`); } else lines.push(`       ${spin(frame)}  ${c.label}`); } } }
  return boxen(lines.flatMap(wrapLine).join("\n"), { title: " Checks ", titleAlignment: "left", padding: { top: 1, bottom: 1, left: 2, right: 2 }, margin: { left: 2 },
    borderStyle: "round", borderColor: "#22c55e", width: BOX_WIDTH, }); }
const windowBox = (title: string, body: string, borderColor = "#38bdf8") => boxen(body, { title, titleAlignment: "left", padding: { top: 1, bottom: 1, left: 2, right: 2 },
  margin: { left: 2 }, borderStyle: "round", borderColor, width: BOX_WIDTH, }); export type Option = { value: string; label: string };
export function selectBox(title: string, body: string, options: Option[], idx: number): string { const lines = [body, ""];
  options.forEach((o, i) => { if (o.value === "__header") lines.push(pc.dim(`  ${o.label}`));
    else if (o.value === "__back") lines.push(i === idx ? chalk.hex("#c084fc").bold(`← ${o.label}`) : `  ${o.label}`);
    else lines.push(i === idx ? chalk.hex("#fb923c").bold(`❯ ${o.label}`) : `  ${o.label}`); });
  return windowBox(title, lines.join("\n")); }
export function textBox(title: string, body: string, shown: string, hint: string, error: string): string { const lines = [body, "", "  Back to the previous question",
    `${chalk.hex("#38bdf8").bold("»")}  ${shown}`, "", pc.dim(hint)];
  if (error) lines.push(pc.red(`✘  ${error}`));
  return windowBox(title, lines.join("\n")); }
export function shownValue(value: string, initial: string, placeholder: string, secret: boolean): string { const mask = (v: string) => secret ? "•".repeat(v.length) : v;
  if (value) return chalk.hex("#38bdf8").bold(mask(value)) + chalk.hex("#38bdf8")("_");
  if (initial) return chalk.hex("#64748b")(mask(initial)) + chalk.hex("#38bdf8")("_");
  return chalk.hex("#64748b")(placeholder) + chalk.hex("#38bdf8")("_"); }
export const workingBox = (title: string, body: string, frame: string) => windowBox(title, `${chalk.hex("#fb923c").bold(frame)} ${body}`);
export const connectedBox = (title: string, body: string) => windowBox(title, `${chalk.green("✔")} ${pc.bold(body)}`, "green");
export const fatalBox = (body: string) => windowBox(" Checks ", body, "red");
export const infoBox = (title: string, body: string) => windowBox(title, body);

// Re-run gate exactly as the original: clack select, Review first,
// Go to bricks preselected, cancel aborts. Returns true to stop.
export async function rerunGate(checksText: string): Promise<boolean> { console.log(checksText);
  const again = await p.select({ message: "INFRA already exists. What now?",
    options: [{ value: "review", label: "Review INFRA" }, { value: "bricks", label: "Go to bricks" }], initialValue: "bricks" });
  if (p.isCancel(again)) { p.cancel("Aborted."); process.exit(1); }
  if (again === "bricks") { p.outro(pc.green("INFRA ready. Bricks phase is next: primebrick-installer run")); return true; }
  return false; }
