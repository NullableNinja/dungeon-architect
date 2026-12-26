#!/usr/bin/env node
/**
 * v1.0 C5 (docs/44 §10): pool tools/sim/c5.sim.ts dumps. Usage:
 *   node tools/sim/c5-report.mjs DIR TAG [seed,seed,…]
 * Reads DIR/TAG.POLICY.SEED.json. Prints, per policy, the pooled frontier win % at 8–12, 10–12 and 30–40 h (with the
 * per-seed spread), clears an hour at 8–12 and 30–40 h (median of seeds) and their ratio, best depth at 40 h, and the
 * D1/D2 first-clear times (minutes).
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const [dir, tag, seedArg] = process.argv.slice(2);
const want = seedArg ? new Set(seedArg.split(',')) : null;
const runs = readdirSync(dir).filter(f => f.startsWith(`${tag}.`) && f.endsWith('.json')).map(f => JSON.parse(readFileSync(join(dir, f), 'utf8')))
  .filter(r => !want || want.has(r.seed));
const median = xs => { const v = [...xs].sort((a, b) => a - b); return v.length ? v[Math.floor(v.length / 2)] : NaN; };
const r1 = x => Math.round(x * 10) / 10;
const win = (rs, a, b) => { let w = 0, n = 0; for (const r of rs) for (const h of r.hours.slice(a, b)) { w += h.fw; n += h.fr; } return { pct: n ? r1((100 * w) / n) : NaN, n }; };
const clears = (r, a, b) => Object.values(r.firstClear).filter(h => h >= a && h < b).length;
const out = {};
for (const policy of [...new Set(runs.map(r => r.policy))].sort()) {
  const rs = runs.filter(r => r.policy === policy).sort((a, b) => a.seed.localeCompare(b.seed));
  const per = (a, b) => rs.map(r => win([r], a, b).pct);
  const rate812 = median(rs.map(r => clears(r, 8, 12) / 4)), rate3040 = median(rs.map(r => clears(r, 30, 40) / 10));
  out[policy] = {
    seeds: rs.map(r => r.seed),
    win812: win(rs, 8, 12), win1012: win(rs, 10, 12), win3040: win(rs, 30, 40),
    per812: per(8, 12), per1012: per(10, 12), per3040: per(30, 40),
    rate812: r1(rate812 * 100) / 100, rate3040: r1(rate3040 * 100) / 100, ratio: rate812 ? Math.round((rate3040 / rate812) * 100) / 100 : NaN,
    best40: rs.map(r => r.bestByHour[39] ?? r.bestByHour.at(-1)), best40Median: median(rs.map(r => r.bestByHour[39] ?? r.bestByHour.at(-1))),
    d1min: rs.map(r => Math.round((r.firstClear[1] ?? NaN) * 60)), d2min: rs.map(r => Math.round((r.firstClear[2] ?? NaN) * 60)),
    realDaysMin: Math.min(...rs.map(r => r.realDays)), peakGoldDay35Max: Math.max(...rs.map(r => r.peakGoldDay35)),
  };
}
console.log(JSON.stringify(out, null, 1));
