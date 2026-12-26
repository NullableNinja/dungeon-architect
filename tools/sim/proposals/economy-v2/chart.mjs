#!/usr/bin/env node
// Economy v2 (docs/70): two static SVG charts from econv2.sim.ts runs (medians over seeds, one player).
//   node tools/sim/proposals/economy-v2/chart.mjs DIR PLAYER OUTDIR
// Colours: the first four categorical slots of the house chart palette (light), in fixed order: today, A, B2, C.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const [dir, player = 'roaming', outDir = 'docs/econ-v2'] = process.argv.slice(2);
const SERIES = [['today', 'Today', '#257de0'], ['A', 'A Raises', '#f47230'], ['B2', 'B2 Branch ladder', '#00b894'], ['C', 'C Full tycoon', '#f2a600']];
const runs = readdirSync(dir).filter(f => f.endsWith(`__${player}__${f.split('__')[2]}`) && f.includes(`__${player}__`)).map(f => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')));
const med = xs => { const v = xs.filter(Number.isFinite).sort((a, b) => a - b); if (!v.length) return NaN; const m = v.length >> 1; return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2; };
function curve(variant, metric) {
  const rs = runs.filter(r => r.variant === variant), pts = [];
  for (let n = 1; n <= 40; n++) {
    const rows = rs.map(r => r.rows.find(x => x.n === n)).filter(x => x && x.clear !== null && Number.isFinite(x.enter));
    if (rows.length < Math.ceil(rs.length / 2) || !rs.length) break;
    pts.push([n, med(rows.map(metric))]);
  }
  return pts;
}
const minutes = x => (x.clear - x.enter) * 60;
const incomePerMin = x => (x.raidIn + x.supIn + x.otherIn) / Math.max(1, minutes(x));
function svg(title, sub, metric, log, yFmt) {
  const W = 720, H = 400, L = 64, R = 130, T = 80, B = 44, pw = W - L - R, ph = H - T - B;
  const data = SERIES.map(([v, name, col]) => ({ name, col, pts: curve(v, metric) })).filter(s => s.pts.length);
  const xs = data.flatMap(s => s.pts.map(p => p[0])), ys = data.flatMap(s => s.pts.map(p => p[1])).filter(y => y > 0);
  const xMax = Math.max(...xs);
  const ty = log ? Math.log10 : y => y;
  const yLo = log ? Math.floor(ty(Math.min(...ys))) : 0, yHi = log ? Math.ceil(ty(Math.max(...ys))) : Math.ceil(Math.max(...ys) / 20) * 20;
  const X = n => L + ((n - 1) / (xMax - 1)) * pw, Y = y => T + ph - ((ty(y) - yLo) / (yHi - yLo)) * ph;
  const o = [`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" font-family="system-ui, sans-serif" font-size="12">`, `<rect width="${W}" height="${H}" fill="#ffffff"/>`,
    `<text x="${L}" y="22" font-size="15" font-weight="600" fill="#191919">${title}</text>`, `<text x="${L}" y="40" fill="#666666">${sub}</text>`];
  const ticks = log ? Array.from({ length: yHi - yLo + 1 }, (_, i) => 10 ** (yLo + i)) : Array.from({ length: yHi / 20 + 1 }, (_, i) => i * 20);
  for (const t of ticks) o.push(`<line x1="${L}" x2="${L + pw}" y1="${Y(t)}" y2="${Y(t)}" stroke="#e6e6e6"/>`, `<text x="${L - 8}" y="${Y(t) + 4}" text-anchor="end" fill="#666666">${yFmt(t)}</text>`);
  for (let n = 5; n <= xMax; n += 5) o.push(`<text x="${X(n)}" y="${T + ph + 18}" text-anchor="middle" fill="#666666">D${n}</text>`);
  o.push(`<text x="${L + pw / 2}" y="${H - 6}" text-anchor="middle" fill="#666666">Dungeon (first run, ${player} player, median of ${new Set(runs.map(r => r.seed)).size} seeds)</text>`);
  const ends = [];
  for (const s of data) {
    o.push(`<polyline fill="none" stroke="${s.col}" stroke-width="2" stroke-linejoin="round" points="${s.pts.map(([n, y]) => `${X(n).toFixed(1)},${Y(Math.max(y, 10 ** yLo)).toFixed(1)}`).join(' ')}"/>`);
    const [n, y] = s.pts.at(-1); ends.push({ s, x: X(n), y: Y(Math.max(y, 10 ** yLo)) });
    o.push(`<circle cx="${X(n)}" cy="${Y(Math.max(y, 10 ** yLo))}" r="4" fill="${s.col}" stroke="#ffffff" stroke-width="2"/>`);
  }
  ends.sort((a, b) => a.y - b.y); for (let i = 1; i < ends.length; i++) ends[i].y = Math.max(ends[i].y, ends[i - 1].y + 15);
  for (const e of ends) o.push(`<text x="${e.x + 8}" y="${e.y + 4}" fill="#191919">${e.s.name}</text>`);
  data.forEach((s, i) => o.push(`<rect x="${L + i * 130}" y="52" width="10" height="10" rx="2" fill="${s.col}"/>`, `<text x="${L + i * 130 + 16}" y="61" fill="#191919">${s.name}</text>`));
  o.push('</svg>');
  return o.join('\n');
}
mkdirSync(outDir, { recursive: true });
const fmtG = v => (v >= 1e3 ? `1e${Math.round(Math.log10(v))}` : String(v));
writeFileSync(`${outDir}/minutes-per-dungeon-${player}.svg`, svg('Minutes to clear each dungeon', 'Today every dungeon takes ~80 min. B2 and C smoke D9–D25, then hit the wall where selling pays', minutes, false, t => `${t}`));
writeFileSync(`${outDir}/income-per-dungeon-${player}.svg`, svg('Gold per minute while each dungeon is the frontier', 'Raids + supervisors / branches, log scale', incomePerMin, true, fmtG));
console.log('written', outDir);
