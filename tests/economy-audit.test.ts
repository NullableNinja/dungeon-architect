// @ts-ignore -- Node built-in for the manual audit harness; the browser app deliberately has no Node type dependency.
import { writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { TUNING } from '../src/v04/engine/data';
import { DESKS, RAID, TEMPS } from '../src/v04/engine/data05';
import { GOLD_IN, GOLD_OUT, raidMinutes, simulatePacing, type PacingReport, type SimOptions } from '../src/v04/engine/simulate';
import { newCompany, type CompanyState } from '../src/v04/engine/company';

/**
 * Economy audit harness (docs/26_ECONOMY_AUDIT.md). Skipped in the normal suite; run with
 *   ECONOMY_AUDIT=1 [AUDIT_VARIANTS=a,b] [AUDIT_HOURS=30,60] [AUDIT_SEEDS=pace-a,pace-b,pace-c] [AUDIT_OUT=file.json] npx vitest run tests/economy-audit.test.ts
 * Each variant mutates tuning in place for its runs and restores it afterwards.
 */
declare const process: { env: Record<string, string | undefined> };
type Tunables = { TUNING: typeof TUNING; RAID: typeof RAID; DESKS: typeof DESKS; TEMPS: typeof TEMPS };
const snapshot = (): string => JSON.stringify({ TUNING, RAID, DESKS, TEMPS });
const restore = (json: string) => {
  const s = JSON.parse(json) as Tunables;
  Object.assign(TUNING, s.TUNING); Object.assign(RAID, s.RAID); Object.assign(DESKS, s.DESKS); Object.assign(TEMPS, s.TEMPS);
};
const set = (target: object, patch: object) => Object.assign(target, patch);

const FEW_DESKS = () => set(DESKS, { boss: { mini: 1, mid: 2, final: 3 }, bossRanks: [3, 6], bossMax: 5, roomLevels: [1, 15], room: [1, 2] });
const CURRENT_DESKS = () => set(DESKS, { boss: { mini: 2, mid: 3, final: 3 }, bossRanks: [2, 5, 8], bossMax: 5, roomLevels: [1, 5, 15], room: [1, 2, 3] });

/** v0.6.1 as shipped (before this audit's package became the default): every variant starts from it. */
const SHIPPED = () => { CURRENT_DESKS(); set(TUNING, { hireBase: 30, hireGrowth: 1.45, freeHires: 5, crewStatMult: 1 }); set(TEMPS, { strength: 0.7, salaryPct: 4 }); set(RAID, { onRamp: [0.6, 0.7, 0.8, 0.85] }); };
interface Variant { name: string; note: string; apply: () => void; options: SimOptions }
const V = (name: string, note: string, apply: () => void, options: SimOptions = {}): Variant => ({ name, note, apply: () => { SHIPPED(); apply(); }, options });
const both = (name: string, note: string, apply: () => void, temps = false): Variant[] => [
  V(`${name}/roam`, note, apply, { crew: 'roaming', temps }), V(`${name}/sticky`, note, apply, { crew: 'sticky', temps }), V(`${name}/ded`, note, apply, { crew: 'dedicated', temps }),
];
const HIRE = (hireBase: number, hireGrowth: number) => () => set(TUNING, { hireBase, hireGrowth });
/**
 * The recommended package (docs/26_ECONOMY_AUDIT.md §5): hire 50 × 1.07^(n−5), fewer desks with crew stats ×1.3, temps at
 * 70% for 3% of a pot, and a dungeon 1 on-ramp. The audit grid ran with the 65/75/85/95 ramp; the shipped default is
 * 70/80/90/100 (calibrated afterwards on six seeds; it only moves the dungeon 1 clear).
 */
const PACKAGE = (salaryPct = 3, hireGrowth = 1.07, ramp = [0.65, 0.75, 0.85, 0.95]) => () => { FEW_DESKS(); set(TUNING, { hireBase: 50, hireGrowth, crewStatMult: 1.3 }); set(TEMPS, { strength: 0.7, salaryPct }); set(RAID, { onRamp: ramp }); };
const VARIANTS: Variant[] = [
  // A. Diagnosis: the shipped economy under three staffing habits.
  ...both('base', 'v0.6.1 as shipped', () => {}),
  // B. Single levers.
  V('hire50x105/sticky', 'hire 50 x 1.05', HIRE(50, 1.05), { crew: 'sticky' }),
  V('hire50x107/roam', 'hire 50 x 1.07', HIRE(50, 1.07), { crew: 'roaming' }),
  V('hire50x107/sticky', 'hire 50 x 1.07', HIRE(50, 1.07), { crew: 'sticky' }),
  V('hire50x110/sticky', 'hire 50 x 1.10', HIRE(50, 1.10), { crew: 'sticky' }),
  V('hire30x112/roam', 'hire 30 x 1.12', HIRE(30, 1.12), { crew: 'roaming' }),
  V('hire30x112/sticky', 'hire 30 x 1.12', HIRE(30, 1.12), { crew: 'sticky' }),
  V('desks130/roam', 'fewer desks, crew stats x1.3', () => { FEW_DESKS(); set(TUNING, { crewStatMult: 1.3 }); }, { crew: 'roaming' }),
  V('desks130/sticky', 'fewer desks, crew stats x1.3', () => { FEW_DESKS(); set(TUNING, { crewStatMult: 1.3 }); }, { crew: 'sticky' }),
  V('temps4/roam', 'temps 70%, 4% of pot each', () => set(TEMPS, { salaryPct: 4 }), { crew: 'roaming', temps: true }),
  V('temps4/sticky', 'temps 70%, 4% of pot each', () => set(TEMPS, { salaryPct: 4 }), { crew: 'sticky', temps: true }),
  V('temps2/sticky', 'temps 70%, 2% of pot each', () => set(TEMPS, { salaryPct: 2 }), { crew: 'sticky', temps: true }),
  // C. Packages.
  V('package/roam', 'hire 50x1.07 + fewer desks x1.3 + temps 3%', PACKAGE(), { crew: 'roaming', temps: true }),
  V('package/sticky', 'hire 50x1.07 + fewer desks x1.3 + temps 3%', PACKAGE(), { crew: 'sticky', temps: true }),
  V('package/ded', 'hire 50x1.07 + fewer desks x1.3 + temps 3%', PACKAGE(), { crew: 'dedicated', temps: true }),
  V('package-bosstemps/sticky', 'package, temps on boss desks only', PACKAGE(), { crew: 'sticky', temps: 'bosses' }),
  V('package-bosstemps/roam', 'package, temps on boss desks only', PACKAGE(), { crew: 'roaming', temps: 'bosses' }),
  V('package-notemps/roam', 'hire 50x1.07 + fewer desks x1.3, no temps', PACKAGE(), { crew: 'roaming' }),
  V('package-notemps/sticky', 'hire 50x1.07 + fewer desks x1.3, no temps', PACKAGE(), { crew: 'sticky' }),
  V('package-t2/sticky', 'package with temps at 2%', PACKAGE(2), { crew: 'sticky', temps: true }),
  V('package-t5/sticky', 'package with temps at 5%', PACKAGE(5), { crew: 'sticky', temps: true }),
  V('package-h110/sticky', 'package with hire growth 1.10', PACKAGE(3, 1.10), { crew: 'sticky', temps: true }),
  // D. Raid length and tier gating (Tommy's pacing question).
  V('long-raids/roam', 'boss alarms 12/24/36 (cap 18/36/54)', () => set(RAID, { alarmBase: [12, 24, 36], alarmMax: [18, 36, 54] }), { crew: 'roaming' }),
  V('short-raids/roam', 'boss alarms 6/12/18 (cap 9/18/27)', () => set(RAID, { alarmBase: [6, 12, 18], alarmMax: [9, 18, 27] }), { crew: 'roaming' }),
  V('more-raids/roam', 'raids to clear capped at 15 instead of 10', () => set(RAID, { partiesCap: 15 }), { crew: 'roaming' }),
  V('package+cap12/roam', 'package + raids to clear capped at 12', () => { PACKAGE()(); set(RAID, { partiesCap: 12 }); }, { crew: 'roaming', temps: true }),
  V('package+cap12/sticky', 'package + raids to clear capped at 12', () => { PACKAGE()(); set(RAID, { partiesCap: 12 }); }, { crew: 'sticky', temps: true }),
  // Calibration (short runs): desk compensation.
  V('desks100/roam', 'fewer desks, no compensation', FEW_DESKS, { crew: 'roaming' }),
  V('desks115/roam', 'fewer desks, crew stats x1.15', () => { FEW_DESKS(); set(TUNING, { crewStatMult: 1.15 }); }, { crew: 'roaming' }),
  V('desks145/roam', 'fewer desks, crew stats x1.45', () => { FEW_DESKS(); set(TUNING, { crewStatMult: 1.45 }); }, { crew: 'roaming' }),
  V('current-desks/roam', 'explicit v0.6.1 desks (control)', CURRENT_DESKS, { crew: 'roaming' }),
];
export const AUDIT_VARIANTS = VARIANTS;

const r2 = (x: number | undefined | null) => (x === undefined || x === null ? null : Math.round(x * 100) / 100);
function summarise(r: PacingReport) {
  const hours = r.perHour;
  const sum = (from: number, to: number, pick: (h: typeof hours[number]) => number) => hours.slice(from, to).reduce((t, h) => t + pick(h), 0);
  const window = (from: number, to: number) => {
    const secs = sum(from, to, h => h.seconds) || 1;
    const income = Object.fromEntries(GOLD_IN.map(k => [k, Math.round(sum(from, to, h => h.income[k]))]));
    const spend = Object.fromEntries(GOLD_OUT.map(k => [k, Math.round(sum(from, to, h => h.spend[k]))]));
    return { starved: r2(sum(from, to, h => h.starvedSeconds) / secs), unstaffed: r2(sum(from, to, h => h.unstaffed * h.seconds) / secs), empty: r2(sum(from, to, h => h.empty * h.seconds) / secs), temps: r2(sum(from, to, h => h.temps * h.seconds) / secs), income, spend };
  };
  const frontier = r.shapes.filter(s => s.n >= 2);
  const avg = (list: typeof r.shapes, f: (s: typeof r.shapes[number]) => number) => (list.length ? list.reduce((t, s) => t + f(s), 0) / list.length : 0);
  return {
    firstWin: r2(r.firstWinHours), clears: Object.fromEntries(Object.entries(r.clearHours).map(([k, v]) => [k, r2(v)])), ranks: Object.fromEntries(Object.entries(r.rankHours).map(([k, v]) => [k, r2(v)])),
    monsters: Object.fromEntries([13, 20, 25, 30, 40].map(k => [k, r2(r.monsterHours[k])])),
    owned: r.company.monsters.length, frontier: r.company.dungeons.filter(d => !d.cleared).at(-1)?.n ?? r.company.dungeons.length,
    raids: r.raids, wins: r.wins, stallMin: r2(r.longestStallMin), starvedMin: r2(r.longestStarvedMin),
    stalls: r.stalls.map(x => ({ at: r2(x.at), min: r2(x.min), n: x.n })), stalls30: r.stalls.filter(x => x.at < 30).length, stalls60: r.stalls.length,
    softStallMin: r2(r.longestSoftStallMin), soft30: r.softStalls.filter(x => x.at < 30).length, softStalls: r.softStalls.map(x => ({ at: r2(x.at), min: r2(x.min), n: x.n })),
    fill3h: r2(1 - sum(0, 3, h => h.unstaffed * h.seconds) / (sum(0, 3, h => h.desks * h.seconds) || 1)), fill10h: r2(1 - sum(0, 10, h => h.unstaffed * h.seconds) / (sum(0, 10, h => h.desks * h.seconds) || 1)),
    first3h: window(0, 3), h3to10: window(3, 10), h10to30: window(10, 30), h30to60: window(30, 60), all: window(0, hours.length),
    raidMin1x: r2(avg(frontier, s => raidMinutes(s.shape, 1))), raidMin2x: r2(avg(frontier, s => raidMinutes(s.shape, 2))),
    rolls: r2(avg(frontier, s => s.shape.rolls)), battles: r2(avg(frontier, s => s.shape.battles)), actions: r2(avg(frontier, s => s.shape.actions)),
    d1RaidMin1x: r2(avg(r.shapes.filter(s => s.n === 1), s => raidMinutes(s.shape, 1))),
    perHour: hours.map(h => ({ h: h.hour, f: h.frontier, rank: h.rank, mon: h.monsters, next: h.nextHire, gold: Math.round(h.gold), starved: r2(h.starvedSeconds / (h.seconds || 1)), unstaffed: r2(h.unstaffed), temps: r2(h.temps), inc: Object.fromEntries(GOLD_IN.map(k => [k, Math.round(h.income[k])])), out: Object.fromEntries(GOLD_OUT.map(k => [k, Math.round(h.spend[k])])) })),
  };
}

describe.skipIf(!process.env.ECONOMY_AUDIT)('economy audit (manual)', () => {
  it('simulates every variant', () => {
    const pick = process.env.AUDIT_VARIANTS?.split(',').filter(Boolean);
    const seeds = (process.env.AUDIT_SEEDS ?? 'pace-a,pace-b,pace-c').split(',');
    const hours = (process.env.AUDIT_HOURS ?? '60').split(',').map(Number);
    const out: Record<string, unknown> = {};
    const base = snapshot();
    for (const v of VARIANTS.filter(x => !pick || pick.includes(x.name))) for (const h of hours) for (const seed of seeds) {
      restore(base); v.apply();
      const t0 = Date.now();
      const report = simulatePacing(seed, h, v.options);
      out[`${v.name}|${h}|${seed}`] = { note: v.note, ms: Date.now() - t0, ...summarise(report) };
      restore(base);
      expect(Number.isFinite(report.company.gold)).toBe(true);
      writeFileSync(process.env.AUDIT_OUT ?? 'economy-audit.json', JSON.stringify(out, null, 1));
    }
    writeFileSync(process.env.AUDIT_OUT ?? 'economy-audit.json', JSON.stringify(out, null, 1));
  }, 3_600_000);
});

/**
 * Investor Buyout model (not an engine feature): run to the unlock clear, "sell" (reset gold, attributes, rank,
 * dungeons, supervisors and monster levels; keep monsters, gear, souls, bones and gems), apply the shares as
 * +2% each to crew stats, raid gold and raid XP, and time the second run. Run with ECONOMY_AUDIT_BUYOUT=1.
 */
function sellCompany(c: CompanyState): CompanyState {
  const fresh = newCompany(c.seed, 0);
  const monsters = c.monsters.map(m => ({ ...m, level: 1, xp: 0 }));
  const first = { ...fresh.dungeons[0]!, bosses: { mini: [], mid: [], final: monsters.slice(0, 3).map(m => m.uid) } };
  return { ...fresh, monsters, inventory: c.inventory, nextUid: c.nextUid, souls: c.souls, soulLevels: c.soulLevels, bones: c.bones, gems: c.gems, gemDust: c.gemDust, chestPity: c.chestPity, chestsOpened: c.chestsOpened, counters: c.counters, dungeons: [first] };
}
describe.skipIf(!process.env.ECONOMY_AUDIT_BUYOUT)('investor buyout model (manual)', () => {
  it('times a first and second run', () => {
    const seeds = (process.env.AUDIT_SEEDS ?? 'pace-a,pace-b,pace-c').split(',');
    const plans = [
      { name: 'unlock d8, (d-5)^2.2', unlock: 8, shares: (d: number) => Math.floor((d - 5) ** 2.2) },
      { name: 'unlock d6, 2x(d-3)^1.6', unlock: 6, shares: (d: number) => Math.floor(2 * (d - 3) ** 1.6) },
      { name: 'unlock d8, 5x(d-3)^1.6', unlock: 8, shares: (d: number) => Math.floor(5 * (d - 3) ** 1.6) },
    ];
    const pkg = process.env.AUDIT_PACKAGE !== '0';
    const out: Record<string, unknown> = {};
    const base = snapshot();
    for (const plan of plans) for (const seed of seeds) {
      restore(base); SHIPPED(); if (pkg) PACKAGE()();
      const options: SimOptions = pkg ? { crew: 'roaming', temps: true } : { crew: 'roaming' };
      const run1 = simulatePacing(seed, 40, { ...options, stopAtClear: plan.unlock });
      if (!run1.clearHours[plan.unlock]) { out[`${plan.name}|${seed}`] = { run1Hours: r2(run1.hours), unlocked: false }; continue; }
      const deepest = Math.max(0, ...run1.company.dungeons.filter(d => d.cleared).map(d => d.n));
      const shares = plan.shares(deepest), mult = 1 + 0.02 * shares;
      set(TUNING, { crewStatMult: TUNING.crewStatMult * mult });
      set(RAID, { potBase: RAID.potBase * mult, ticketBase: RAID.ticketBase * mult, xpPerRaid: RAID.xpPerRaid * mult });
      const run2 = simulatePacing(seed, Number(process.env.AUDIT_RUN2_HOURS ?? 20), { ...options, start: sellCompany(run1.company) });
      writeFileSync(process.env.AUDIT_OUT ?? 'buyout-audit.json', JSON.stringify(out, null, 1));
      out[`${plan.name}|${seed}`] = { run1Hours: r2(run1.hours), deepest, shares, run2: Object.fromEntries(Object.entries(run2.clearHours).map(([k, v]) => [k, r2(v)])), run2Frontier: run2.company.dungeons.length };
      restore(base);
    }
    writeFileSync(process.env.AUDIT_OUT ?? 'buyout-audit.json', JSON.stringify(out, null, 1));
  }, 3_600_000);
});
