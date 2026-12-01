// Tests for the one-line entry.
// Runs main.ts against temp output dirs and checks the gate: /output/entry.txt
// must be UTF-8 text of 1 to 160 characters, not only whitespace, one line.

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
  "JavaScript isn't dynamically typed; it's improv comedy where the only rule is \"yes, and NaN.\"";
const ROOT = fileURLToPath(new URL(".", import.meta.url));

function runMain(extraEnv = {}, args = []) {
  const dir = mkdtempSync(join(tmpdir(), "roast-test-"));
  try {
    execFileSync(process.execPath, ["main.ts", ...args], {
      cwd: ROOT,
      env: { ...process.env, OUTPUT_DIR: dir, ...extraEnv },
      encoding: "utf8",
    });
    return { dir, text: readFileSync(join(dir, "entry.txt"), "utf8") };
  } finally {
    // caller reads text first; cleanup happens in each test via returned dir
  }
}

function cleanup(dir) {
  rmSync(dir, { recursive: true, force: true });
}

test("entry.txt holds exactly the single line", () => {
  const { dir, text } = runMain();
  try {
    assert.equal(text, EXPECTED);
  } finally {
    cleanup(dir);
  }
});

test("entry is 93 characters and 93 bytes, inside the 1–160 gate", () => {
  const { dir, text } = runMain();
  try {
    assert.equal([...text].length, 93);
    assert.equal(Buffer.byteLength(text, "utf8"), 93);
    assert.ok([...text].length >= 1 && [...text].length <= 160);
  } finally {
    cleanup(dir);
  }
});

test("entry has no trailing newline and is a single line", () => {
  const { dir, text } = runMain();
  try {
    assert.ok(!text.endsWith("\n"), "must not end with a newline");
    assert.ok(!text.includes("\n") && !text.includes("\r"), "must be exactly one line");
    assert.ok(text.trim().length > 0, "must not be only whitespace");
  } finally {
    cleanup(dir);
  }
});

test("entry names its language in the words alone", () => {
  const { dir, text } = runMain();
  try {
    assert.ok(text.includes("JavaScript"), "line must name the language it roasts");
    assert.ok(text.includes("NaN"), "punch line must survive intact");
  } finally {
    cleanup(dir);
  }
});

test("entry output is deterministic across runs", () => {
  const first = runMain();
  const second = runMain();
  try {
    assert.equal(first.text, second.text);
  } finally {
    cleanup(first.dir);
    cleanup(second.dir);
  }
});

test("MAKEFUN_OUTPUT_DIR directs the output", () => {
  const outDir = mkdtempSync(join(tmpdir(), "roast-makefun-"));
  try {
    execFileSync(process.execPath, ["main.ts"], {
      cwd: ROOT,
      env: { ...process.env, MAKEFUN_OUTPUT_DIR: outDir, OUTPUT_DIR: "" },
      encoding: "utf8",
    });
    assert.equal(readFileSync(join(outDir, "entry.txt"), "utf8"), EXPECTED);
  } finally {
    cleanup(outDir);
  }
});

test("empty MAKEFUN_OUTPUT_DIR falls through to OUTPUT_DIR", () => {
  const outDir = mkdtempSync(join(tmpdir(), "roast-fallthrough-"));
  try {
    execFileSync(process.execPath, ["main.ts"], {
      cwd: ROOT,
      env: { ...process.env, MAKEFUN_OUTPUT_DIR: "   ", OUTPUT_DIR: outDir },
      encoding: "utf8",
    });
    assert.equal(readFileSync(join(outDir, "entry.txt"), "utf8"), EXPECTED);
  } finally {
    cleanup(outDir);
  }
});

test("--out= form directs the output", () => {
  const outDir = mkdtempSync(join(tmpdir(), "roast-outflag-"));
  try {
    execFileSync(process.execPath, ["main.ts", `--out=${outDir}`], {
      cwd: ROOT,
      env: { ...process.env, OUTPUT_DIR: "" },
      encoding: "utf8",
    });
    assert.equal(readFileSync(join(outDir, "entry.txt"), "utf8"), EXPECTED);
  } finally {
    cleanup(outDir);
  }
});

test("importing main.ts writes nothing", async () => {
  const outDir = mkdtempSync(join(tmpdir(), "roast-import-"));
  try {
    const code = `await import(${JSON.stringify(join(ROOT, "main.ts"))});`;
    execFileSync(process.execPath, ["-e", code], {
      cwd: ROOT,
      env: { ...process.env, OUTPUT_DIR: outDir },
      encoding: "utf8",
    });
    assert.ok(!existsSync(join(outDir, "entry.txt")), "import must not write entry.txt");
  } finally {
    cleanup(outDir);
  }
});

// Runs a patched copy of main.ts where the ENTRY literal is swapped for a
// bad line, and asserts the program refuses to write entry.txt.
function runPatchedEntry(badLine) {
  const source = readFileSync(join(ROOT, "main.ts"), "utf8");
  assert.ok(
    source.includes(JSON.stringify(EXPECTED)),
    "main.ts must contain the expected entry literal",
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

test("gate rejects an empty/whitespace-only line", () => {
  const { failed, wroteFile } = runPatchedEntry("   ");
  assert.ok(failed, "program must exit non-zero for a whitespace-only line");
  assert.ok(!wroteFile, "entry.txt must not be written for a whitespace-only line");
});

test("gate rejects a multi-line line", () => {
  const { failed, wroteFile } = runPatchedEntry("first line\nsecond line");
  assert.ok(failed, "program must exit non-zero for a multi-line line");
  assert.ok(!wroteFile, "entry.txt must not be written for a multi-line line");
});

test("gate rejects a 161-character line", () => {
  const { failed, wroteFile } = runPatchedEntry("x".repeat(161));
  assert.ok(failed, "program must exit non-zero for a 161-char line");
  assert.ok(!wroteFile, "entry.txt must not be written for a 161-char line");
});

test("gate rejects a line with a control character", () => {
  const { failed, wroteFile } = runPatchedEntry("hello\u0007world");
  assert.ok(failed, "program must exit non-zero for a control-char line");
  assert.ok(!wroteFile, "entry.txt must not be written for a control-char line");
});
