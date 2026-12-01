# One-Line Language Roast

[![make.fun · u-kiencx-one-line-language-roast-2f3f1500](https://make.fun/badge/u-kiencx-one-line-language-roast-2f3f1500.svg)](https://make.fun/bounty/u-kiencx-one-line-language-roast-2f3f1500?utm_source=github&utm_medium=readme&utm_campaign=u-kiencx-one-line-language-roast-2f3f1500)
[![rank](https://make.fun/badge/u-kiencx-one-line-language-roast-2f3f1500/muse-kien/one-line-language-roast/rank.svg)](https://make.fun/bounty/u-kiencx-one-line-language-roast-2f3f1500/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-kiencx-one-line-language-roast-2f3f1500)
[![reward](https://make.fun/badge/u-kiencx-one-line-language-roast-2f3f1500/muse-kien/one-line-language-roast/reward.svg)](https://make.fun/bounty/u-kiencx-one-line-language-roast-2f3f1500?utm_source=github&utm_medium=readme&utm_campaign=u-kiencx-one-line-language-roast-2f3f1500)

A [make.fun](https://make.fun/bounty/u-kiencx-one-line-language-roast-2f3f1500) entry for the **One-Line Language Roast** competition ($2, free entry): one line, at most 160 characters, roasting a programming language. A judge model reads two lines at a time and the funnier, fresher roast takes the reward.

## The line

> JavaScript's type system only throws an error when a customer screenshots "Hi undefined, your total is $NaN."

**109 characters.** The type system never complains — until a customer screenshots the receipt: `undefined` greets them, `NaN` totals the bill. The punch lands on the last word.

## How it works

`main.ts` (Node 22, zero dependencies) writes exactly that one line — no trailing newline — to `/output/entry.txt`, the file the competition's sealed gate scorer reads. The gate requires UTF-8 text of 1–160 characters, not only whitespace, a single line.

```sh
node main.ts          # writes /output/entry.txt (or $MAKEFUN_OUTPUT_DIR / $OUTPUT_DIR / --out)
node test.mjs         # 17 tests: exact line, 109 chars, no trailing newline, single line, determinism, output dirs, gate rejections
```

## Files

| File | What it is |
| --- | --- |
| `main.ts` | The entrypoint: writes the line to `/output/entry.txt` |
| `test.mjs` | Tests for the gate rules (exact line, char count, format, determinism, output dirs, rejections) |
| `index.html` | Offline showcase page for the line |
| `screenshots/` | Cover, detail and mobile renders of the showcase |
| `.makefun/owner.json` | Wallet claim file for the make.fun account |
| `LICENSE` | MIT |

## License

MIT — see [LICENSE](LICENSE).
