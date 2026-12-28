// Shared by the generator: solution layouts as 64-bit masks per piece.
import { readFileSync } from 'node:fs';
export const LETTERS = 'BNPWDYOKAL'; // same order as PIECES in the pages
export const NP = 10;
export function loadLayouts(path) {
  const sols = JSON.parse(readFileSync(path, 'utf8'));
  // masks[b][p] = BigInt of squares piece p covers in layout b (8 symmetries per solution)
  const masks = [];
  for (const str of sols) {
    for (let k = 0; k < 8; k++) {
      const m = new Array(NP).fill(0n);
      for (let i = 0; i < 64; i++) {
        let r = i >> 3, c = i & 7;
        if (k >= 4) c = 7 - c;
        for (let j = 0; j < k % 4; j++) [r, c] = [c, 7 - r];
        m[LETTERS.indexOf(str[i])] |= 1n << BigInt(r * 8 + c);
      }
      masks.push(m);
    }
  }
  return { sols, masks };
}
// How many layouts keep these pieces exactly where they are.
export function completions(masks, fixed) {
  let n = 0;
  for (const m of masks) if (fixed.every(([p, mask]) => m[p] === mask)) n++;
  return n;
}
