#!/usr/bin/env node
// Economy v2 (docs/70): pool econv2.sim.ts runs into the doc's tables.
//   node tools/sim/proposals/economy-v2/report.mjs DIR [variant ...] > table.md
import { readdirSync, readFileSync } from 'node:fs';
const [dir, ...want] = process.argv.slice(2);
const runs = readdirSync(dir).filter(f => f.endsWith('.json')).map(f => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')));
const by = new Map();
for (const r of runs) { if (want.length && !want.includes(r.variant)) continue; const k = `${r.variant}|${r.player}`; if (!by.has(k)) by.set(k, []); by.get(k).push(r); }
const med = xs => { const v = xs.filter(Number.isFinite).sort((a, b) => a - b); if (!v.length) return NaN; const m = v.length >> 1; return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2; };
const f = (x, d = 1) => (Number.isFinite(x) ? (Math.abs(x) >= 1e5 ? x.toExponential(1) : (Math.round(x * 10 ** d) / 10 ** d).toLocaleString('en-US')) : '–');
const win = (rs, a, b) => { let w = 0, n = 0; for (const r of rs) for (const h of r.hourly.slice(a, b)) { w += h.fw; n += h.fr; } return n ? (100 * w) / n : NaN; };
const bestAt = (r, h) => r.bestByHour[h - 1] ?? r.bestByHour.at(-1) ?? 0;
const clearsIn = (r, a, b) => Object.values(r.firstClear).filter(h => h >= a && h < b).length;
const out = [];
const keys = [...by.keys()].sort();
out.push('## Windows', '', '| Variant | Player | Seeds | Win 1–2 h | Win 8–12 h | Win 10–12 h | Win 30–40 h | Best D10/20/30/40 h | Clears/h 8–12 → 30–40 | D5 clear h | Peak gold (day 35) | Finite |', '|---|---|---|---|---|---|---|---|---|---|---|---|');
for (const k of keys) {
  const rs = by.get(k), [v, p] = k.split('|');
  const c812 = med(rs.map(r => clearsIn(r, 8, 12) / 4)), c3040 = med(rs.map(r => clearsIn(r, 30, 40) / 10));
  out.push(`| ${v} | ${p} | ${rs.length} | ${f(win(rs, 1, 2))}% | ${f(win(rs, 8, 12))}% | ${f(win(rs, 10, 12))}% | ${f(win(rs, 30, 40))}% | D${[10, 20, 30, 40].map(h => f(med(rs.map(r => bestAt(r, h))))).join(' / ')} | ${f(c812, 2)} → ${f(c3040, 2)} | ${f(med(rs.map(r => r.firstClear[5])))} | ${f(Math.max(...rs.map(r => r.peakGoldDay35)))} | ${rs.every(r => r.allFinite) ? 'yes' : '**no**'} |`);
}
out.push('', '## Buyout', '', '| Variant | Player | Seeds unlocked (D5) | Unlock h (median) | First "good time to sell" h (median, at D) | Sales by 40 h (median) | First sale: h, D, +shares | Shares at 40 h (median) |', '|---|---|---|---|---|---|---|---|');
for (const k of keys) {
  const rs = by.get(k), [v, p] = k.split('|');
  const first = rs.map(r => r.buyout.sales[0]).filter(Boolean);
  out.push(`| ${v} | ${p} | ${rs.filter(r => r.buyout.unlockH !== null).length}/${rs.length} | ${f(med(rs.map(r => r.buyout.unlockH ?? NaN)))} | ${f(med(rs.map(r => r.buyout.firstSellAdviceH ?? NaN)))} (D${f(med(rs.map(r => r.buyout.firstSellAdviceAt ?? NaN)), 0)}) | ${f(med(rs.map(r => r.buyout.sales.length)), 0)} | ${first.length ? `${f(med(first.map(s => s.h)))} h, D${f(med(first.map(s => s.at)), 0)}, +${f(med(first.map(s => s.shares)), 0)}` : '–'} | ${f(med(rs.map(r => r.hourly.at(-1)?.shares ?? 0)), 0)} |`);
}
// Per-dungeon (non-sellers): medians over seeds of each dungeon's row.
for (const k of keys) {
  const rs = by.get(k), [v, p] = k.split('|');
  if (p.includes('seller')) continue;
  out.push('', `## Per dungeon: ${v}, ${p} (${rs.length} seeds, medians)`, '', '| D | Min at frontier | Own raid gold / raid | Own raid gold / min | ×prev | Own supervisor gold / h | Income / min while frontier (raids + sup) | ×prev | Spent while frontier | Minutes of income it costs | Frontier win |', '|---|---|---|---|---|---|---|---|---|---|---|');
  const maxN = Math.max(...rs.flatMap(r => r.rows.map(x => x.n)));
  let prevOwn = NaN, prevInc = NaN;
  for (let n = 1; n <= maxN; n++) {
    const rows = rs.map(r => ({ r, x: r.rows.find(x => x.n === n) })).filter(o => o.x && o.x.clear !== null && Number.isFinite(o.x.enter));
    if (rows.length < Math.ceil(rs.length / 2)) break;
    const mins = med(rows.map(o => (o.x.clear - o.x.enter) * 60));
    const own = med(rows.map(o => o.x.ownRaidGold / Math.max(1, o.x.ownRaids)));
    const ownMin = med(rows.map(o => o.x.ownRaidGold / Math.max(1, o.x.ownRaidSec / 60)));
    const sup = med(rows.map(o => (o.x.ownSupFirst === null ? NaN : o.x.ownSupGold / Math.max(0.25, o.r.hours - o.x.ownSupFirst))));
    const inc = med(rows.map(o => (o.x.raidIn + o.x.supIn + o.x.otherIn) / Math.max(1, (o.x.clear - o.x.enter) * 60)));
    const spent = med(rows.map(o => Object.values(o.x.spent).reduce((a, b) => a + b, 0)));
    const cost = med(rows.map(o => Object.values(o.x.spent).reduce((a, b) => a + b, 0) / Math.max(1e-9, (o.x.raidIn + o.x.supIn + o.x.otherIn) / Math.max(1, (o.x.clear - o.x.enter) * 60))));
    let w = 0, t = 0; for (const o of rows) { w += o.x.frontierWins; t += o.x.frontierRaids; }
    out.push(`| ${n} | ${f(mins, 0)} | ${f(own, 0)} | ${f(ownMin, 0)} | ${f(ownMin / prevOwn, 2)} | ${f(sup, 0)} | ${f(inc, 0)} | ${f(inc / prevInc, 2)} | ${f(spent, 0)} | ${f(cost, 0)} | ${t ? f((100 * w) / t) : '–'}% |`);
    prevOwn = ownMin; prevInc = inc;
  }
}
console.log(out.join('\n'));
