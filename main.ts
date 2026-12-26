const { readdirSync, openSync, fstatSync, readSync, writeSync } = require('node:fs');

// Squeezes the first n bytes of b in place and returns the new length. The write
// position never passes the read position, so no second buffer is needed.
// Every byte is stored; only the step of the write position says whether it stays,
// so the loop has no branch that depends on where words begin and end.
function squeeze(b, n) {
  const norm = new Uint8Array(256);
  for (let c = 0; c < 256; c++) norm[c] = c;
  norm[9] = 32; // a tab counts as a space

  let j = 0;
  let gap = 1; // 1 after a blank and at the start of a line
  for (let i = 0; i < n; i++) {
    const c = norm[b[i]];
    if (c === 10) {
      if (gap === 1 && j > 0 && b[j - 1] === 32) j--; // blank before the LF
      b[j++] = 10;
      gap = 1;
    } else {
      const blank = ((c ^ 32) - 1) >>> 31;
      b[j] = c;
      j += 1 - (blank & gap);
      gap = blank;
    }
  }
  return j > 0 && b[j - 1] === 32 ? j - 1 : j; // blank before the end of the file
}

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = readdirSync(inDir).find((f) => f.endsWith('.in'));

const input = openSync(inDir + '/' + name, 'r');
const size = fstatSync(input).size;
const bytes = new Uint8Array(size);
let got = 0;
while (got < size) {
  const k = readSync(input, bytes, got, size - got, null);
  if (k === 0) break;
  got += k;
}

const length = squeeze(bytes, got);
const output = openSync(outDir + '/' + name.slice(0, -3) + '.out', 'w');
for (let p = 0; p < length; ) p += writeSync(output, bytes, p, length - p);

// Everything is written: leave without tearing the runtime down.
process.reallyExit(0);
