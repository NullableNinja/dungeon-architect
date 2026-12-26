#!/usr/bin/env node
// Economy v2 (docs/70): side-by-side per-dungeon table (one player, medians over seeds): minutes at the frontier,
// gold per minute there and its step over the previous dungeon, and the frontier win, for each variant.
//   node tools/sim/proposals/economy-v2/compare.mjs DIR PLAYER today A B C
import { readdirSync, readFileSync } from 'node:fs';
const [dir, player, ...vs] = process.argv.slice(2);
const runs = readdirSync(dir).filter(f => f.includes(`__${player}__`)).map(f => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')));
const med = xs => { const v = xs.filter(Number.isFinite).sort((a, b) => a - b); if (!v.length) return NaN; const m = v.length >> 1; return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2; };
const g = x => (x >= 1e5 ? x.toExponential(1) : Math.round(x).toLocaleString('en-US'));
const cell = (v, n) => {
  const rs = runs.filter(r => r.variant === v);
  const rows = rs.map(r => r.rows.find(x => x.n === n)).filter(x => x && x.clear !== null && Number.isFinite(x.enter));
  if (!rs.length || rows.length < Math.ceil(rs.length / 2)) return null;
  const min = med(rows.map(x => (x.clear - x.enter) * 60));
  const inc = med(rows.map(x => (x.raidIn + x.supIn + x.otherIn) / Math.max(1, (x.clear - x.enter) * 60)));
  let w = 0, t = 0; for (const x of rows) { w += x.frontierWins; t += x.frontierRaids; }
  return { min, inc, win: t ? (100 * w) / t : NaN };
};
const pick = [1, 3, 5, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 35, 38];
console.log(`| D | ${vs.map(v => `${v}: min · gold/min (×prev) · win`).join(' | ')} |`);
console.log(`|---|${vs.map(() => '---').join('|')}|`);
for (const n of pick) {
  const cells = vs.map(v => { const c = cell(v, n), p = cell(v, n - 1); return c ? `${Math.round(c.min)} · ${g(c.inc)}${p ? ` (×${(c.inc / p.inc).toFixed(2)})` : ''} · ${Math.round(c.win)}%` : '–'; });
  if (cells.every(c => c === '–')) continue;
  console.log(`| ${n} | ${cells.join(' | ')} |`);
}
