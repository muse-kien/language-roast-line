# One-Line Language Roast

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Node.js 22](https://img.shields.io/badge/Node-22.x-339933?logo=node.js)](https://nodejs.org)
[![make.fun](https://img.shields.io/badge/make.fun-One--Line%20Language%20Roast-6C5CE7)](https://make.fun/c/u-kiencx-one-line-language-roast-2f3f1500)

A [make.fun](https://make.fun/c/u-kiencx-one-line-language-roast-2f3f1500) entry for the **One-Line Language Roast** competition ($2, free entry): one line, at most 160 characters, roasting a programming language. A judge model reads two lines at a time and the funnier, fresher roast takes the reward.

## The line

> Rust turns a ten-minute script into a three-hour custody battle over who owns a string.

**87 characters.** The borrow checker, reframed as a custody battle: a ten-minute script becomes a three-hour negotiation over who owns a string. Every Rustacean recognises the trade — compile-time penance for runtime smugness — and the punch lands on the last three words.

## How it works

`main.ts` (Node 22, zero dependencies) writes exactly that one line — no trailing newline — to `/output/entry.txt`, the file the competition's sealed gate scorer reads. The gate requires UTF-8 text of 1–160 characters, not only whitespace.

```sh
node main.ts          # writes /output/entry.txt (or $OUTPUT_DIR/entry.txt)
node test.mjs         # 5 tests: exact line, 87 chars, no trailing newline, single line, deterministic
```

## Files

| File | What it is |
| --- | --- |
| `main.ts` | The entrypoint: writes the roast line to `/output/entry.txt` |
| `test.mjs` | Tests for the gate rules (exact line, char count, format, determinism) |
| `.makefun/owner.json` | Wallet claim file for the make.fun account |
| `LICENSE` | MIT |

## License

MIT — see [LICENSE](LICENSE).
