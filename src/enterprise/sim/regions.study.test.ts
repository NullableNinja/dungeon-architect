// Q2 (M7, the lead 2027-01-02): the region pacing study. Region catalogs are generated from the home street's ladder
// (log-interpolated, extrapolated past biz12 with its last step), so a region at tier t sits between home businesses
// ⌊t⌋ and ⌈t⌉. Each arm is patched into ENTERPRISE in memory and restored. Q2_REGIONS=1 npx vitest run src/enterprise/sim/regions.study.test.ts --silent=false
import { describe, it } from 'vitest';
// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { env } from 'node:process';
import { ENTERPRISE, type BusinessDef, type RegionDef } from './economy';
import { ACTIVE, playLoops } from './player';

const HOME = ENTERPRISE.businesses;
/** A business at ladder position `t` (1 = biz1 … 12 = biz12; beyond, the last step repeated), log-interpolated. */
export function tierDef(id: string, t: number, partner: string): BusinessDef {
  const at = (k: keyof Pick<BusinessDef, 'base' | 'payout' | 'cycle' | 'supervisor'>) => {
    const v = HOME.map(b => Math.log(b[k]));
    const n = v.length, i = Math.min(Math.max(t - 1, 0), n - 1);
    if (t - 1 > n - 1) return Math.exp(v[n - 1]! + (t - n) * (v[n - 1]! - v[n - 2]!));
    const lo = Math.floor(i), hi = Math.min(n - 1, lo + 1), f = i - lo;
    return Math.exp(v[lo]! + (v[hi]! - v[lo]!) * f);
  };
  return { id, base: at('base'), payout: at('payout'), cycle: Math.round(at('cycle')), supervisor: at('supervisor'), partner };
}
export interface RegionArm { tier: number; count: number; rivalRate: number; acquirePrice: number; rivalTier: number }
export function makeRegions(arms: RegionArm[]): RegionDef[] {
  let n = 13;
  return arms.map((a, k) => {
    const ids = Array.from({ length: a.count }, () => `biz${n++}`);
    const businesses = ids.map((id, i) => tierDef(id, a.tier + i, ids[(i + 1) % ids.length]!));
    const rid = `rival${k + 2}`;
    return { id: `r${k + 2}`, rival: { id: rid, rate: a.rivalRate }, acquirePrice: a.acquirePrice, businesses, rivalBusinesses: [tierDef(`${rid}_works`, a.rivalTier, ids[0]!)] };
  });
}

const fmtMin = (s: number | null | undefined) => (s == null ? '–' : `${Math.round(s / 60)}`);
function runArm(label: string, regions: RegionDef[], offerScale: number, keep: 'open' | 'none', runs = 16) {
  const was = { regions: ENTERPRISE.regions, offerScale: ENTERPRISE.offerScale, keep: ENTERPRISE.regionsKeep };
  Object.assign(ENTERPRISE, { regions, offerScale, regionsKeep: keep });
  try {
    const loops = playLoops(runs, ACTIVE, { checkEvery: 60, maxSeconds: 4 * 3600, rule: 'double' });
    let cum = 0;
    const firsts: Record<string, string> = {};
    loops.forEach((l, i) => {
      for (const [e, t] of Object.entries(l.events)) if ((e.startsWith('overtake:') || e.startsWith('acquire:')) && !(e in firsts)) firsts[e] = `run ${i + 1} @${fmtMin(t)}m (${((cum + t) / 3600).toFixed(1)} h)`;
      cum += l.paysAt ?? 0;
    });
    const mins = loops.map(l => fmtMin(l.paysAt));
    const ok = loops.length === runs && loops.every((l, i) => l.paysAt !== null && l.paysAt >= 1200 && l.paysAt <= 5400 && (i === 0 || l.paysAt <= loops[i - 1]!.paysAt!));
    return `| ${label} | ${offerScale} | ${keep} | ${mins.join(' ')} | ${(cum / 3600).toFixed(1)} | ${Object.entries(firsts).map(([k, v]) => `${k} ${v}`).join('; ') || '–'} | ${ok ? 'yes' : 'no'} |`;
  } finally { Object.assign(ENTERPRISE, { regions: was.regions, offerScale: was.offerScale, regionsKeep: was.keep }); }
}

describe.runIf(env.Q2_REGIONS)('Q2 M7 region pacing study', () => {
  it('arms', () => {
    const head = ['| arm | offerScale | keep | run minutes 1–16 | hours | firsts | all 20–90, non-increasing |', '|---|---|---|---|---|---|---|'];
    const rows: string[] = [];
    rows.push(runArm('M3 alone', [], 2, 'open'));
    const A = makeRegions([
      { tier: 8.5, count: 3, rivalRate: 3e7, acquirePrice: 2e11, rivalTier: 7 },
      { tier: 11.5, count: 3, rivalRate: 3e12, acquirePrice: 5e16, rivalTier: 9 },
      { tier: 13.5, count: 4, rivalRate: 3e16, acquirePrice: 1e21, rivalTier: 11 },
    ]);
    for (const os of [2, 2.2, 2.4]) for (const keep of ['open', 'none'] as const) rows.push(runArm('A', A, os, keep));
    console.log([...head, ...rows].join('\n'));
  }, 3_600_000);
});
