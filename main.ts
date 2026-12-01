// Writes one line to /output/entry.txt. Node 22, no dependencies.

import { mkdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export const ENTRY: string =
  "JavaScript isn't dynamically typed; it's improv comedy where the only rule is \"yes, and NaN.\"";

export const MAX_CHARS = 160;

export function gateProblems(line: string): string[] {
  const problems: string[] = [];
  if (line.trim().length === 0) {
    problems.push("entry line must not be empty or whitespace-only");
  }
  if (line.includes("\n") || line.includes("\r")) {
    problems.push("entry line must be a single line (no newline characters)");
  }
  const chars = [...line].length;
  if (chars < 1 || chars > MAX_CHARS) {
    problems.push(`entry line is ${chars} characters, outside the 1-${MAX_CHARS} gate`);
  }
  for (const ch of line) {
    const code = ch.codePointAt(0) ?? 0;
    if (code <= 0x1f || code === 0x7f || code === 0x85 || code === 0x2028 || code === 0x2029) {
      problems.push("entry line must not contain control characters");
      break;
    }
  }
  return problems;
}

function cleanDir(value: string | undefined): string | undefined {
  if (value === undefined) return undefined;
  const trimmed = value.trim();
  return trimmed.length === 0 ? undefined : trimmed;
}

export function resolveOutputDir(argv: string[] = process.argv.slice(2)): string {
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--out" || arg === "--output-dir") {
      const next = cleanDir(argv[i + 1]);
      if (next !== undefined) return next;
    }
    if (arg.startsWith("--out=")) {
      const value = cleanDir(arg.slice("--out=".length));
      if (value !== undefined) return value;
    }
    if (arg.startsWith("--output-dir=")) {
      const value = cleanDir(arg.slice("--output-dir=".length));
      if (value !== undefined) return value;
    }
  }
  for (const arg of argv) {
    if (!arg.startsWith("-")) {
      const value = cleanDir(arg);
      if (value !== undefined) return value;
    }
  }
  return (
    cleanDir(process.env.MAKEFUN_OUTPUT_DIR) ??
    cleanDir(process.env.OUTPUT_DIR) ??
    "/output"
  );
}

export function outputPath(dir: string): string {
  return join(dir, "entry.txt");
}

export function writeEntry(line: string, dir: string): string {
  const problems = gateProblems(line);
  if (problems.length > 0) {
    throw new Error(problems.join("; "));
  }
  mkdirSync(dir, { recursive: true });
  const target = outputPath(dir);
  writeFileSync(target, line, "utf8");
  return target;
}

export function isDirectInvocation(): boolean {
  const script = process.argv[1];
  if (script === undefined) return false;
  try {
    const entryFile = new URL(import.meta.url).pathname;
    if (realpathSync(script) === realpathSync(entryFile)) return true;
    const base = script.replace(/\.(ts|js|mjs)$/, "");
    for (const ext of [".ts", ".js", ".mjs"]) {
      try {
        if (realpathSync(base + ext) === realpathSync(entryFile)) return true;
      } catch {
        // candidate path does not exist; try the next one
      }
    }
    return false;
  } catch {
    return false;
  }
}

if (isDirectInvocation()) {
  const dir = resolveOutputDir();
  const target = writeEntry(ENTRY, dir);
  const written = readFileSync(target, "utf8");
  if (written !== ENTRY) {
    throw new Error(`read-back mismatch in ${target}`);
  }
  console.log(`Wrote ${[...ENTRY].length} characters to ${target}`);
}
