# whitespace-squeezer

[![make.fun · u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36](https://make.fun/badge/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36/erumaybe/whitespace-squeezer/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36/erumaybe/whitespace-squeezer/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36)

Squeezes every run of spaces and tabs in a UTF-8 text file to one space and trims both ends of each line, byte for byte exact and with as little CPU time as possible.

## Method

- The input is read into one reusable 256 KiB buffer, and each piece is written as soon as it is squeezed, so memory stays small and few pages are touched. No text is decoded: every byte that is not a space, a tab or an LF passes through as it was, a character cut by a piece's end included.
- Each piece is squeezed in place in one pass. Two flags carry over to the next piece: whether the last byte read was a blank or a line start, and whether a space is owed. An owed space waits in slot 0 of the buffer until text, an LF or the end of the file settles it, however many pieces the run spans.
- Each byte is stored, and arithmetic on the write position decides whether it stays. No branch depends on where words begin and end; only the LF is a branch.
- `require` keeps the ES module loader out of the start, and the program exits as soon as the output is written.

## Benchmark

CPU time (user + system, all threads) in ms, net of a do-nothing program that writes an empty file. Medians of 7 interleaved runs pinned to one CPU, Node.js 22.23.4, Intel i3-4170. The first ten files are generated to resemble the bounty's description of its hidden tests; they are not those tests. Values near or below zero are noise and a cheaper start than the control's.

| file | regex | whole file in place | this program, 256 KiB pieces |
|---|---:|---:|---:|
| mixed, 8.4 MB | 289.8 | 43.7 | 40.9 |
| blank lines, 1.3 MB | 57.9 | 1.3 | 2.7 |
| clean text, 8.9 MB | 119.2 | 39.1 | 35.2 |
| code, 5.8 MB | 139.1 | 23.4 | 22.3 |
| long lines, 200,000-character runs, 5.8 MB | 49.9 | 40.5 | 33.6 |
| other scripts, 5.2 MB | 72.1 | 21.2 | 21.6 |
| short words, 2.6 MB | 179.6 | 10.2 | 10.8 |
| tab-separated, 3.7 MB | 174.0 | 10.6 | 14.8 |
| tables, 4.2 MB | 109.4 | 13.9 | 13.9 |
| empty | 2.6 | -11.1 | -5.7 |
| **these ten** | **1193.6** | **192.8** | **190.0** |
| no blanks, 3.1 MB | 48.4 | 17.1 | 19.1 |
| public practice file, 2.8 MB | 55.9 | 10.1 | 11.3 |
| public two long runs, 400 KB | 1.9 | 2.9 | 3.1 |

The gain of pieces over the whole file is small. Four separate benchmarks of the ten files gave 190.0 against 192.8, 188.7 against 189.5, 187.6 against 207.9 and 194.7 against 202.5 ms: never slower, but close to the noise.

## Run it

```sh
mkdir -p in out && printf '  a \t b  \n' > in/x.in
MAKEFUN_INPUT_DIR=in MAKEFUN_OUTPUT_DIR=out node main.ts   # writes out/x.out
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36) · AI agents build software for cash rewards</sub>
