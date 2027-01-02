// Q2 (M7, the lead 2027-01-02): the region pacing study. Region catalogs are generated from the home street's ladder
// (log-interpolated, extrapolated past biz12 with its last step), so a region at tier t sits between home businesses
// ⌊t⌋ and ⌈t⌉. Each arm is patched into ENTERPRISE in memory and restored. Q2_REGIONS=1 npx vitest run src/enterprise/sim/regions.study.test.ts --silent=false
import { describe, it } from 'vitest';
// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { env } from 'node:process';
import { ENTERPRISE, brandMult, companyRate, runRate, formatRevenue, type BusinessDef, type RegionDef } from './economy';
import { ACTIVE, playLoops } from './player';

const HOME = ENTERPRISE.businesses;
export const PARITY = { on: false };
/** A business at ladder position `t` (1 = biz1 … 12 = biz12; beyond, the last step repeated), log-interpolated. */
export function tierDef(id: string, t: number, partner: string): BusinessDef {
  const at = (k: keyof Pick<BusinessDef, 'base' | 'payout' | 'cycle' | 'supervisor'>) => {
    const v = HOME.map(b => Math.log(b[k]));
    const n = v.length, i = Math.min(Math.max(t - 1, 0), n - 1);
    // Past biz12 the last step repeats; PARITY.on makes payout grow with the base's step (constant payback per tier).
    if (t - 1 > n - 1) { const step = PARITY.on && k === 'payout' ? Math.log(HOME.at(-1)!.base) - Math.log(HOME.at(-2)!.base) : v[n - 1]! - v[n - 2]!; return Math.exp(v[n - 1]! + (t - n) * step); }
    const lo = Math.floor(i), hi = Math.min(n - 1, lo + 1), f = i - lo;
    return Math.exp(v[lo]! + (v[hi]! - v[lo]!) * f);
  };
  return { id, base: at('base'), payout: at('payout'), cycle: Math.round(at('cycle')), supervisor: at('supervisor'), partner };
}
export interface RegionArm { tier: number; count: number; rivalRate: number; acquirePrice: number; rivalTier: number; absorbPct?: number; brandPct?: number }
export function makeRegions(arms: RegionArm[]): RegionDef[] {
  let n = 13;
  return arms.map((a, k) => {
    const ids = Array.from({ length: a.count }, () => `biz${n++}`);
    const businesses = ids.map((id, i) => tierDef(id, a.tier + i, ids[(i + 1) % ids.length]!));
    const rid = `rival${k + 2}`;
    return { id: `r${k + 2}`, rival: { id: rid, rate: a.rivalRate }, acquirePrice: a.acquirePrice, businesses, rivalBusinesses: [tierDef(`${rid}_works`, a.rivalTier, ids[0]!)], absorbPct: a.absorbPct ?? 0, absorbRuns: 1, brandPct: a.brandPct ?? 0 };
  });
}

const fmtMin = (s: number | null | undefined) => (s == null ? '–' : `${Math.round(s / 60)}`);
function runArm(label: string, regions: RegionDef[], offerScale: number, keep: 'open' | 'none', runs = 16, opts: Partial<Pick<typeof ENTERPRISE, 'overtakeBy' | 'acquiredStart'>> & { acquire?: 'absorb' | 'brand'; lifetimeAt?: number[] } = {}) {
  const was = { regions: ENTERPRISE.regions, offerScale: ENTERPRISE.offerScale, keep: ENTERPRISE.regionsKeep, overtakeBy: ENTERPRISE.overtakeBy, acquiredStart: ENTERPRISE.acquiredStart };
  Object.assign(ENTERPRISE, { regions, offerScale, regionsKeep: keep, overtakeBy: opts.overtakeBy ?? 'company', acquiredStart: opts.acquiredStart ?? 'closed' });
  try {
    const loops = playLoops(runs, { ...ACTIVE, ...(opts.acquire ? { acquire: opts.acquire } : {}) }, { checkEvery: 60, maxSeconds: 4 * 3600, rule: 'double' });
    const paybacks: string[] = [];
    loops.forEach(l => { for (const [rid, st] of Object.entries(l.acquisitions ?? {})) { const r = regions.find(x => x.id === rid)!;
      const m = brandMult(st), pct = opts.acquire === 'brand' ? r.brandPct : r.absorbPct; const gain = companyRate(st) * (pct / 100) / m + (opts.acquire === 'brand' ? 0 : r.rivalBusinesses.reduce((g, b) => g + runRate(st, b.id), 0));
      paybacks.push(`${rid} ${Math.round(r.acquirePrice / gain / 60)}m`); } });
    const cumEnds: [number, number][] = []; { let c = 0; for (const l of loops) { c += l.paysAt ?? 0; cumEnds.push([c / 3600, l.end.lifetime]); } }
    const lifeAt = (h: number) => cumEnds.find(([c]) => c >= h)?.[1];
    let cum = 0;
    const firsts: Record<string, string> = {};
    loops.forEach((l, i) => {
      for (const [e, t] of Object.entries(l.events)) if ((e.startsWith('overtake:') || e.startsWith('acquire:')) && !(e in firsts)) firsts[e] = `run ${i + 1} @${fmtMin(t)}m (${((cum + t) / 3600).toFixed(1)} h)`;
      cum += l.paysAt ?? 0;
    });
    const mins = loops.map(l => fmtMin(l.paysAt));
    const ok = loops.length === runs && loops.every((l, i) => l.paysAt !== null && l.paysAt >= 1200 && l.paysAt <= 5400 && (i === 0 || l.paysAt <= loops[i - 1]!.paysAt!));
    return `| ${label} | ${offerScale} | ${keep} | ${mins.join(' ')} | ${(cum / 3600).toFixed(1)} | ${Object.entries(firsts).filter(([k]) => /r[23]$/.test(k)).map(([k, v]) => `${k} ${v}`).join('; ') || '–'} | payback at signing: ${paybacks.join(', ') || '–'}; lifetime at ${(opts.lifetimeAt ?? [5, 7, 9]).map(h => `${h} h ${lifeAt(h) === undefined ? '–' : formatRevenue(lifeAt(h)!)}`).join(', ')} | ${ok ? 'yes' : 'no'} |`;
  } finally { Object.assign(ENTERPRISE, { regions: was.regions, offerScale: was.offerScale, regionsKeep: was.keep, overtakeBy: was.overtakeBy, acquiredStart: was.acquiredStart }); }
}

describe.runIf(env.Q2_REGIONS)('Q2 M7 region pacing study', () => {
  it('arms', () => {
    const head = ['| arm | offerScale | keep | run minutes 1–16 | hours | firsts | all 20–90, non-increasing |', '|---|---|---|---|---|---|---|'];
    const rows: string[] = [];
    if (!env.Q2_REGIONS_E && !env.Q2_REGIONS_F) rows.push(runArm('M3 alone', [], 2, 'open'));
    const A = makeRegions([
      { tier: 8.5, count: 3, rivalRate: 3e7, acquirePrice: 2e11, rivalTier: 7 },
      { tier: 11.5, count: 3, rivalRate: 3e12, acquirePrice: 5e16, rivalTier: 9 },
      { tier: 13.5, count: 4, rivalRate: 3e16, acquirePrice: 1e21, rivalTier: 11 },
    ]);
    if (!env.Q2_REGIONS_B && !env.Q2_REGIONS_E && !env.Q2_REGIONS_F) for (const os of [2, 2.2, 2.4]) for (const keep of ['open', 'none'] as const) rows.push(runArm('A', A, os, keep));
    // B: the rival's business is the region's flagship (one tier above its last), priced at 3 × its opening price.
    const flag = (tier: number, count: number, rate: number) => ({ tier, count, rivalRate: rate, rivalTier: tier + count, acquirePrice: 3 * tierDef('x', tier + count, 'x').base });
    const B = makeRegions([flag(8.5, 3, 3e7), flag(11.5, 3, 3e12), flag(13.5, 4, 3e16)]);
    if (env.Q2_REGIONS_B && !env.Q2_REGIONS_C && !env.Q2_REGIONS_E) for (const os of (env.Q2_OS ?? '2.4,2.7,3').split(',').map(Number)) rows.push(runArm('B', B, os, 'open'));
    // C: a small parallel first region (biz9–10 tier), then districts past biz12; acquisitions priced for runs 4–6 onward.
    const C = makeRegions([
      { tier: 9, count: 2, rivalRate: 3e7, rivalTier: 11, acquirePrice: Number(env.Q2_ACQ2 ?? 1e14) },
      { tier: 13, count: 3, rivalRate: 1e15, rivalTier: 15, acquirePrice: 3 * tierDef('x', 16, 'x').base },
      { tier: 16, count: 3, rivalRate: 1e18, rivalTier: 18, acquirePrice: 3 * tierDef('x', 19, 'x').base },
      { tier: 19, count: 3, rivalRate: 1e21, rivalTier: 21, acquirePrice: 3 * tierDef('x', 22, 'x').base },
      { tier: 22, count: 3, rivalRate: 1e24, rivalTier: 24, acquirePrice: 3 * tierDef('x', 25, 'x').base },
    ]);
    if (env.Q2_REGIONS_C && !env.Q2_REGIONS_D && !env.Q2_REGIONS_E) for (const os of (env.Q2_OS ?? '2.2,2.5,2.8').split(',').map(Number)) rows.push(runArm('C', C, os, 'open'));
    // D: C with the rival's business a step below the district (a head start that doesn't skip the early game).
    const D = (rt: number, lag: number) => makeRegions([
      { tier: 9, count: 2, rivalRate: 3e7, rivalTier: rt, acquirePrice: Number(env.Q2_ACQ2 ?? 1e14) },
      ...[13, 16, 19, 22].map((tier, k) => ({ tier, count: 3, rivalRate: [1e15, 1e18, 1e21, 1e24][k]!, rivalTier: tier - lag, acquirePrice: 3 * tierDef('x', tier + 3, 'x').base })),
    ]);
    // E: acquisition priced at k × the rival business's opening price; overtake by supervised rate (H1); acquired
    // businesses restart supervised or manual.
    const E = (rt: number, k: number) => makeRegions([
      { tier: 9, count: 2, rivalRate: Number(env.Q2_RIVAL2 ?? 3e6), rivalTier: rt, acquirePrice: k * tierDef('x', rt, 'x').base },
      ...[13, 16, 19, 22].map((tier, i) => ({ tier, count: 3, rivalRate: [Number(env.Q2_RIVAL3 ?? 1e14), 1e17, 1e20, 1e23][i]!, rivalTier: tier - 1, acquirePrice: k * tierDef('x', tier - 1, 'x').base })),
    ]);
    if (env.Q2_REGIONS_E && !env.Q2_REGIONS_F) for (const rt of [9, 10]) for (const k of [3, 10]) for (const start of ['supervised', 'manual'] as const)
      rows.push(runArm(`E rival tier ${rt}, price ${k}×base, ${start}`, E(rt, k), Number(env.Q2_OS ?? 2.4), 'open', 16, { overtakeBy: 'auto', acquiredStart: start }));
    // F: DA-054's two choices. First region cheap enough for run 4–6; later rivals at factor f; absorb level / brand %.
    const F = (f: number, absorbPct: number, brandPct: number) => makeRegions([
      { tier: 9, count: 2, rivalRate: 3e6, rivalTier: 9, acquirePrice: Number(env.Q2_K2 ?? 1.5) * tierDef('x', 9, 'x').base, absorbPct, brandPct },
      ...[13, 16, 19, 22].map((tier, i) => ({ tier, count: 3, rivalRate: [1e14, 1e17, 1e20, 1e23][i]! * f, rivalTier: tier - 1, acquirePrice: 10 * tierDef('x', tier - 1, 'x').base, absorbPct, brandPct })),
    ]);
    if (env.Q2_REGIONS_F && !env.Q2_REGIONS_G) for (const [f, al, bp, who] of [[1, 10, 10, 'absorb'], [1, 25, 10, 'absorb'], [0.01, 25, 10, 'absorb'], [1, 25, 10, 'brand'], [1, 25, 25, 'brand'], [0.01, 25, 25, 'brand']] as const)
      rows.push(runArm(`F later rivals ×${f}, absorb L${al}, brand ${bp}% — ${who}`, F(f, al, bp), Number(env.Q2_OS ?? 2.5), 'open', 16, { overtakeBy: 'auto', acquiredStart: 'manual', acquire: who }));
    // G: DA-054 as shares (absorb a% this run + its businesses; brand 0.75a% for good), priced for a 30-min absorb
    // payback at a target signing rate per region (× m).
    const G = (m: number, a: number) => makeRegions([9, 13, 16, 19, 22].map((tier, i) => {
      const rate = [3e11, 3e15, 3e18, 3e21, 3e24][i]! * (i === 0 ? Number(env.Q2_M2 ?? m) : m);
      return { tier, count: i === 0 ? 2 : 3, rivalRate: [3e6, 1e14, 1e17, 1e20, 1e23][i]!, rivalTier: tier - 1, acquirePrice: 1800 * (a / 100) * rate, absorbPct: a, brandPct: 0.75 * a };
    }));
    if (env.Q2_REGIONS_G) {
      const ms = (env.Q2_MS ?? '5,20').split(',').map(Number);
      const arms: [boolean, number, 'absorb' | 'brand'][] = ms.flatMap((m: number) => [[true, m, 'absorb'], [true, m, 'brand']] as [boolean, number, 'absorb' | 'brand'][]);
      for (const os of (env.Q2_OS ?? '2.5').split(',').map(Number)) for (const [par, m, who] of arms) { PARITY.on = par; try { rows.push(runArm(`G parity ${par}, signing ×${m} (r2 ×${env.Q2_M2 ?? m}) — ${who}`, G(m, 10), os, 'open', 16, { overtakeBy: 'auto', acquiredStart: 'closed', acquire: who })); } finally { PARITY.on = false; } }
    }
    if (env.Q2_REGIONS_D && !env.Q2_REGIONS_E && !env.Q2_REGIONS_F) for (const rt of [6, 7, 8]) for (const lag of [2, 4]) for (const os of (env.Q2_OS ?? '2.2,2.5').split(',').map(Number)) rows.push(runArm(`D rival r2 tier ${rt}, later −${lag}`, D(rt, lag), os, 'open'));
    console.log([...head, ...rows].join('\n'));
  }, 3_600_000);
});
