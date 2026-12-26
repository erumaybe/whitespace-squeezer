const { readdirSync, openSync, readSync, writeSync } = require('node:fs');

const PIECE = 262144;
// Slot 0 is kept for a space held back from the piece before; input is read from slot 1.
const buffer = new Uint8Array(PIECE + 1);
const norm = new Uint8Array(256);
for (let c = 0; c < 256; c++) norm[c] = c;
norm[9] = 32; // a tab counts as a space

// All that is carried from one piece to the next.
let gap = 1; // 1 after a blank and at the start of a line
let held = 0; // 1 when a space is owed, if text follows it on its line

// Squeezes the n bytes at b[1..n] in place, to b[0..], and returns the length to write.
// The write position never passes the read position. Every byte is stored; only the
// step of the write position says whether it stays, so the loop has no branch that
// depends on where words begin and end.
function squeeze(b, norm, n) {
  let g = gap;
  let j = held; // a held space is the first byte of this piece's output
  b[0] = 32;
  for (let i = 1; i <= n; i++) {
    const c = norm[b[i]];
    if (c === 10) {
      if (g === 1 && j > 0 && b[j - 1] === 32) j--; // blank before the LF
      b[j++] = 10;
      g = 1;
    } else {
      const blank = ((c ^ 32) - 1) >>> 31;
      b[j] = c;
      j += 1 - (blank & g);
      g = blank;
    }
  }
  gap = g;
  held = j > 0 && b[j - 1] === 32 ? 1 : 0;
  return j - held;
}

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = readdirSync(inDir).find((f) => f.endsWith('.in'));
const input = openSync(inDir + '/' + name, 'r');
const output = openSync(outDir + '/' + name.slice(0, -3) + '.out', 'w');

for (let n; (n = readSync(input, buffer, 1, PIECE, null)) > 0; ) {
  const length = squeeze(buffer, norm, n);
  for (let p = 0; p < length; ) p += writeSync(output, buffer, p, length - p);
}
// A space still held here ends the last line, so it is dropped.

// Everything is written: leave without tearing the runtime down.
process.reallyExit(0);
