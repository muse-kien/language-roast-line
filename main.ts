// Writes one line to /output/entry.txt. Node 22, no dependencies.

import { mkdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const ENTRY: string =
  "JavaScript's type system only throws an error when a customer screenshots \"Hi undefined, your total is $NaN.\"";

export const MAX_CHARS = 160;

export function gateProblems(line: string): string[] {
  const problems: string[] = [];
  if (!line.isWellFormed()) {
    problems.push("entry line must be well-formed UTF-16");
  }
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
  const bytes = Buffer.byteLength(line, "utf8");
  if (bytes > MAX_CHARS) {
    problems.push(`entry line is ${bytes} bytes, over the ${MAX_CHARS}-byte cap`);
  }
  for (const ch of line) {
    const code = ch.codePointAt(0) ?? 0;
    if (code <= 0x1f || (code >= 0x7f && code <= 0x9f) || code === 0x2028 || code === 0x2029) {
      problems.push("entry line must not contain control characters");
      break;
    }
  }
  return problems;
}

// Trims a directory value; empty, whitespace-only, or flag-like values
// (starting with "-") count as unset so a flag can never be mistaken
// for an output directory.
function cleanDir(value: string | undefined): string | undefined {
  if (value === undefined) return undefined;
  const trimmed = value.trim();
  if (trimmed.length === 0 || trimmed.startsWith("-")) return undefined;
  return trimmed;
}

// Output directory, in priority order: an explicit --out / --output-dir
// / --output / -o flag, then MAKEFUN_OUTPUT_DIR, then OUTPUT_DIR, then
// /output. Bare positional arguments are deliberately NOT accepted: an
// unknown flag with a separate value (for example "--seed 42") must never
// be treated as the output directory.
export function resolveOutputDir(argv: string[] = process.argv.slice(2)): string {
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--out" || arg === "--output-dir" || arg === "--output" || arg === "-o") {
      const next = cleanDir(argv[i + 1]);
      if (next !== undefined) return next;
    }
    if (arg.startsWith("--out=") || arg.startsWith("--output=") || arg.startsWith("-o=")) {
      const value = cleanDir(arg.slice(arg.indexOf("=") + 1));
      if (value !== undefined) return value;
    }
    if (arg.startsWith("--output-dir=")) {
      const value = cleanDir(arg.slice("--output-dir=".length));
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

// True only when this file is the script the process was started with.
// fileURLToPath decodes percent-encoding in import.meta.url, so a working
// directory containing spaces still compares correctly. Extension
// probing (for an extensionless invocation such as `node main`) runs
// only when the script path does not resolve as given, so importing
// this file from a same-basename .js/.mjs file never counts as direct.
export function isDirectInvocation(argv: string[] = process.argv): boolean {
  const rawScript = argv[1];
  if (rawScript === undefined || rawScript.startsWith("-")) return false;
  const script = rawScript.startsWith("file://")
    ? fileURLToPath(rawScript)
    : rawScript;
  const self = realpathSync(fileURLToPath(import.meta.url));
  try {
    return realpathSync(resolve(script)) === self;
  } catch {
    const base = resolve(script);
    for (const ext of [".ts", ".js", ".mjs"]) {
      try {
        if (realpathSync(base + ext) === self) return true;
      } catch {
        // Candidate path does not exist; try the next one.
      }
    }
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
