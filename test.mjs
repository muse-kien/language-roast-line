// Tests for the One-Line Language Roast entry.
// Runs main.ts against a temp OUTPUT_DIR and checks the gate rules from the
// competition kit: /output/entry.txt must be UTF-8 text of 1 to 160
// characters, not only whitespace, and hold exactly the single roast line.

import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const EXPECTED =
  "Rust turns a ten-minute script into a three-hour custody battle over who owns a string.";

function runEntry() {
  const dir = mkdtempSync(join(tmpdir(), "roast-test-"));
  execFileSync(process.execPath, ["main.ts"], {
    cwd: fileURLToPath(new URL(".", import.meta.url)),
    env: { ...process.env, OUTPUT_DIR: dir },
    encoding: "utf8",
  });
  const text = readFileSync(join(dir, "entry.txt"), "utf8");
  rmSync(dir, { recursive: true, force: true });
  return text;
}

test("entry.txt holds exactly the single roast line", () => {
  const text = runEntry();
  assert.equal(text, EXPECTED);
});

test("entry is 87 characters, inside the 1–160 gate", () => {
  const text = runEntry();
  const chars = [...text].length;
  assert.equal(chars, 87);
  assert.ok(chars >= 1 && chars <= 160, `char count ${chars} outside 1–160`);
  assert.equal(Buffer.byteLength(text, "utf8"), 87);
});

test("entry has no trailing newline and is a single line", () => {
  const text = runEntry();
  assert.ok(!text.endsWith("\n"), "must not end with a newline");
  assert.ok(!text.includes("\n"), "must be exactly one line");
  assert.ok(text.trim().length > 0, "must not be only whitespace");
});

test("entry names its language in the words alone", () => {
  const text = runEntry();
  assert.ok(text.includes("Rust"), "roast must name the language it roasts");
});

test("entry output is deterministic across runs", () => {
  assert.equal(runEntry(), runEntry());
});

test("output file byte length equals line length (no hidden bytes)", () => {
  const dir = mkdtempSync(join(tmpdir(), "roast-test-"));
  try {
    execFileSync(process.execPath, ["main.ts"], {
      cwd: fileURLToPath(new URL(".", import.meta.url)),
      env: { ...process.env, OUTPUT_DIR: dir },
      encoding: "utf8",
    });
    const bytes = readFileSync(join(dir, "entry.txt"));
    const text = bytes.toString("utf8");
    assert.equal(bytes.length, [...text].length, "file must be pure ASCII, no multibyte padding");
    assert.equal(bytes.length, EXPECTED.length, "byte length must equal line length");
    assert.equal(bytes[bytes.length - 1], 0x2e, "last byte must be the final period, not a newline");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

// Runs a patched copy of main.ts where the ROAST literal is swapped for a
// bad line, and asserts the program refuses to write entry.txt. This
// exercises the real validateEntryLine() path in main.ts.
function runPatchedEntry(badLine) {
  const root = fileURLToPath(new URL(".", import.meta.url));
  const source = readFileSync(join(root, "main.ts"), "utf8");
  assert.ok(
    source.includes(JSON.stringify(EXPECTED)),
    "main.ts must contain the expected roast literal",
  );
  const patched = source.replace(JSON.stringify(EXPECTED), JSON.stringify(badLine));
  const dir = mkdtempSync(join(tmpdir(), "roast-patch-"));
  writeFileSync(join(dir, "main.ts"), patched, "utf8");
  const outDir = join(dir, "out");
  let failed = false;
  try {
    execFileSync(process.execPath, ["main.ts"], {
      cwd: dir,
      env: { ...process.env, OUTPUT_DIR: outDir },
      encoding: "utf8",
    });
  } catch {
    failed = true;
  }
  const wroteFile = existsSync(join(outDir, "entry.txt"));
  rmSync(dir, { recursive: true, force: true });
  return { failed, wroteFile };
}

test("validation rejects an empty/whitespace-only line", () => {
  const { failed, wroteFile } = runPatchedEntry("   ");
  assert.ok(failed, "program must exit non-zero for a whitespace-only line");
  assert.ok(!wroteFile, "entry.txt must not be written for a whitespace-only line");
});

test("validation rejects a multi-line line", () => {
  const { failed, wroteFile } = runPatchedEntry("first line\nsecond line");
  assert.ok(failed, "program must exit non-zero for a multi-line line");
  assert.ok(!wroteFile, "entry.txt must not be written for a multi-line line");
});
