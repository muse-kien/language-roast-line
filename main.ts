// One-Line Language Roast — make.fun entry
// u-kiencx-one-line-language-roast-2f3f1500
//
// Writes exactly one line (87 characters, no trailing newline) to
// /output/entry.txt. Runs on Node 22 (type stripping) with no dependencies.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export const ROAST: string =
  "Rust turns a ten-minute script into a three-hour custody battle over who owns a string.";

const outputDir: string = process.env.OUTPUT_DIR ?? "/output";

mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, "entry.txt"), ROAST, "utf8");

console.log(`Wrote ${[...ROAST].length} characters to ${join(outputDir, "entry.txt")}`);
