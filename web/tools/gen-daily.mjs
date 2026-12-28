// Builds daily.json: one puzzle a day from START, each a few fixed pieces
// taken from a real solution, with how many ways there are to finish it.
// Run from web/: node tools/gen-daily.mjs
import { writeFileSync } from 'node:fs';
import { loadLayouts, completions, NP } from './lib.mjs';

const START = '2026-12-28'; // puzzle #1
const DAYS = 3 * 366;
// By weekday (0 = Sunday): pieces fixed and the allowed number of solutions.
const RULES = {
  1: { k: 3, min: 7, max: 9 }, // Monday, easiest
  2: { k: 3, min: 5, max: 6 },
  3: { k: 3, min: 3, max: 4 },
  4: { k: 2, min: 3, max: 5 },
  5: { k: 2, min: 2, max: 2 },
  6: { k: 2, min: 1, max: 1 },
  0: { k: 2, min: 1, max: 1 }, // Sunday, hardest
};

const { masks } = loadLayouts(new URL('../solutions.json', import.meta.url).pathname);
let seed = 20261228;
const rnd = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
const cells = m => [...Array(64).keys()].filter(i => (m >> BigInt(i)) & 1n);

const used = new Set();
const out = [];
const [y, mo, d] = START.split('-').map(Number);
for (let i = 0; i < DAYS; i++) {
  const day = new Date(Date.UTC(y, mo - 1, d + i));
  const rule = RULES[day.getUTCDay()];
  for (;;) {
    const b = Math.floor(rnd() * masks.length);
    if (used.has(b >> 3)) continue; // a fresh solution every day
    const ps = [...Array(NP).keys()].sort(() => rnd() - 0.5).slice(0, rule.k).sort((a, b) => a - b);
    const fixed = ps.map(p => [p, masks[b][p]]);
    const n = completions(masks, fixed);
    if (n < rule.min || n > rule.max) continue;
    used.add(b >> 3);
    out.push({ fixed: fixed.map(([p, m]) => [p, cells(m)]), count: n });
    break;
  }
}
writeFileSync(new URL('../daily.json', import.meta.url),
  '[\n' + out.map(o => JSON.stringify(o)).join(',\n') + '\n]\n');
console.log(`${out.length} puzzles from ${START}`);
