// One-Line Language Roast — make.fun entry
// u-kiencx-one-line-language-roast-2f3f1500
//
// Writes exactly one line (87 characters, no trailing newline) to
// /output/entry.txt. Runs on Node 22 (type stripping) with no dependencies.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry line itself. Chosen because it roasts Rust through the one
// thing every Rust beginner hits first: the borrow checker. A ten-minute
// script ballooning into a three-hour fight over ownership is instantly
// recognizable to anyone who has written Rust, and the "custody battle"
// framing lands the joke without needing any setup.
export const ROAST: string =
  "Rust turns a ten-minute script into a three-hour custody battle over who owns a string.";

// Gate rules from the competition kit: entry.txt must be UTF-8 text of
// 1 to 160 characters, not only whitespace, and exactly one line.
export function validateEntryLine(line: string): void {
  if (line.trim().length === 0) {
    throw new Error("entry line must not be empty or whitespace-only");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("entry line must be a single line (no newline characters)");
  }
  if ([...line].length > 160) {
    throw new Error(
      `entry line is ${[...line].length} characters, over the 160 limit`,
    );
  }
}

export function writeEntry(line: string, outputDir: string): string {
  validateEntryLine(line);
  mkdirSync(outputDir, { recursive: true });
  const target = join(outputDir, "entry.txt");
  writeFileSync(target, line, "utf8");
  return target;
}

const outputDir: string = process.env.OUTPUT_DIR ?? "/output";
const target = writeEntry(ROAST, outputDir);

console.log(`Wrote ${[...ROAST].length} characters to ${target}`);
