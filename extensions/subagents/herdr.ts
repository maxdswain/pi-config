import { execFile, execFileSync } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

export function createSurface(_name: string): string {
  const output = execFileSync("herdr", ["pane", "split", "--current", "--direction", "right", "--no-focus"], { encoding: "utf8" });
  const pane = JSON.parse(output)?.result?.pane?.pane_id;
  if (typeof pane !== "string" || !pane.trim()) throw new Error("Herdr split returned no pane id");
  return pane;
}

export function sendCommand(surface: string, command: string): void {
  execFileSync("herdr", ["pane", "run", surface, command], { encoding: "utf8" });
}

function readArgs(surface: string, lines: number): string[] {
  return ["pane", "read", surface, "--source", "recent-unwrapped", "--lines", String(Math.max(1, lines)), "--raw"];
}

export function readScreen(surface: string, lines: number): string {
  return execFileSync("herdr", readArgs(surface, lines), { encoding: "utf8" });
}

export async function readScreenAsync(surface: string, lines: number): Promise<string> {
  return (await execFileAsync("herdr", readArgs(surface, lines), { encoding: "utf8" })).stdout;
}

export function closeSurface(surface: string): void {
  execFileSync("herdr", ["pane", "close", surface], { encoding: "utf8" });
}

export const herdr = { createSurface, sendCommand, readScreen, readScreenAsync, closeSurface };
