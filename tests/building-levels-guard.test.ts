/**
 * Q2 (docs/92, Tommy 2026-12-27): building levels drive unlocks. The lead's guards:
 *   1. no stall: every level's requirement is a Head Office clear the game reaches, and the levels sharing a
 *      requirement fit the gold and the time that clear's window gives;
 *   2. each level becomes affordable within about 1.5× the time its requirement is met (from the start of the game);
 *   3. the GO path through a fresh game reaches every Lv 2 by its requirement.
 *
 * Fast: the table's numbers against the measured curves (tests/fixtures/building-levels-q2.json; re-measure with
 * tools/sim/buildingLevels.sim.ts). They read H1's `src/v04/content/buildings/levels.json` once it lands, else Q2's
 * proposal in the fixture. LONG_GUARDS=1: a realistic player that buys each level the moment GO would offer it, on the
 * engine's own actions (doc 92 §Engine contract), loaded lazily so this file collects before H1's engine lands.
 */
import { describe, expect, it } from 'vitest';
import Q2 from './fixtures/building-levels-q2.json';
import { raidPot } from '../src/v04/engine/data05';

type Level = { clear: number; pots: number; min: number };
type Table = Record<string, Record<string, Level>>;
type Curve = Record<string, { tH: number; heldPots: number; winMinPots: number; halfMaxPots: number }>;

const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {};
const LONG = env.LONG_GUARDS === '1';

/** H1's table when it is here, read in Q2's shape (gold costs turned into pots of the new frontier, today's economy). */
const h1Raw = Object.values(import.meta.glob('../src/v04/content/buildings/levels.json', { eager: true, import: 'default' }))[0] as unknown;
function readTable(raw: unknown): Table | null {
  if (!raw || typeof raw !== 'object') return null;
  const out: Table = {};
  for (const [hub, levels] of Object.entries(raw as Record<string, unknown>)) {
    if (!levels || typeof levels !== 'object') continue;
    for (const [lv, row] of Object.entries(levels as Record<string, Record<string, unknown>>)) {
      if (!/^[2-5]$/.test(lv) || !row) continue;
      const req = row.requires as unknown;
      const clear = Number(row.clear ?? (typeof req === 'number' ? req : (req as { clear?: number; dungeon?: number } | undefined)?.clear ?? (req as { dungeon?: number } | undefined)?.dungeon));
      const pots = row.pots !== undefined ? Number(row.pots) : Number(row.cost) / raidPot(clear + 1, 1, false);
      const min = row.min !== undefined ? Number(row.min) : Number(row.timerMs ?? 0) / 60_000;
      (out[hub] ??= {})[lv] = { clear, pots, min };
    }
  }
  return Object.keys(out).length ? out : null;
}
const TABLE: Table = readTable(h1Raw) ?? (Q2.levels as Table);
const SOURCE = readTable(h1Raw) ? 'H1 levels.json' : 'Q2 proposal';
const ECONOMIES: Record<string, Curve> = Q2.measured as Record<string, Curve>;
const rows = Object.entries(TABLE).flatMap(([hub, ls]) => Object.entries(ls).map(([lv, l]) => ({ hub, lv: Number(lv), ...l })));
const clears = [...new Set(rows.map(r => r.clear))].sort((a, b) => a - b);

describe(`building levels: the table against the measured curves (${SOURCE})`, () => {
  it('six buildings, Lv 2–5 each, requirements climb with the level and the game reaches every one', () => {
    expect(Object.keys(TABLE).length).toBe(6);
    for (const [hub, ls] of Object.entries(TABLE)) {
      expect(Object.keys(ls).sort(), hub).toEqual(['2', '3', '4', '5']);
      for (let lv = 3; lv <= 5; lv++) expect(ls[lv]!.clear, `${hub} Lv ${lv}`).toBeGreaterThanOrEqual(ls[lv - 1]!.clear);
    }
    for (const r of rows) for (const [econ, curve] of Object.entries(ECONOMIES)) expect(curve[r.clear], `${econ}: ${r.hub} Lv ${r.lv} needs Clear ${r.clear}`).toBeDefined();
  });
  it('every Lv 2 is affordable the moment its requirement is met (all of them at once: at most half the gold held)', () => {
    for (const c of clears) {
      const lv2 = rows.filter(r => r.lv === 2 && r.clear === c).reduce((t, r) => t + r.pots, 0);
      for (const [econ, curve] of Object.entries(ECONOMIES)) expect(lv2, `${econ} Clear ${c}`).toBeLessThanOrEqual(0.5 * curve[c]!.heldPots);
    }
  });
  it('the levels sharing a requirement cost at most 40% of the least gold any seed earns from T to 1.5 T', () => {
    for (const c of clears) {
      const total = rows.filter(r => r.clear === c).reduce((t, r) => t + r.pots, 0);
      for (const [econ, curve] of Object.entries(ECONOMIES)) expect(total, `${econ} Clear ${c}`).toBeLessThanOrEqual(0.4 * curve[c]!.winMinPots);
    }
  });
  it('one upgrade at a time: the timers sharing a requirement fit in half the window T to 1.5 T', () => {
    for (const c of clears) {
      const minutes = rows.filter(r => r.clear === c).reduce((t, r) => t + r.min, 0);
      for (const [econ, curve] of Object.entries(ECONOMIES)) expect(minutes / 60, `${econ} Clear ${c}`).toBeLessThanOrEqual(0.5 * 0.5 * curve[c]!.tH);
    }
  });
  // The lead (2026-12-27): a level must not be affordable long before its requirement (it should not feel free). Long
  // before = by half the requirement's time. Lv 2s are the doc's cheap at-once steps (the requirement gates them), so the
  // rule reads the levels past Lv 2: together at each requirement, and alone from Lv 4 (and Lv 3 from Clear 4 on).
  it('not free: past Lv 2, a level is not affordable with the most gold any seed held by half its requirement\u2019s time', () => {
    for (const c of clears) {
      const past2 = rows.filter(r => r.clear === c && r.lv > 2);
      if (!past2.length) continue;
      const total = past2.reduce((t, r) => t + r.pots, 0);
      for (const [econ, curve] of Object.entries(ECONOMIES)) {
        expect(total, `${econ} Clear ${c}: its levels past Lv 2 together`).toBeGreaterThan(curve[c]!.halfMaxPots);
        for (const r of past2.filter(x => x.lv >= 4 || x.clear >= 4)) expect(r.pots, `${econ} ${r.hub} Lv ${r.lv}`).toBeGreaterThan(curve[c]!.halfMaxPots);
      }
    }
  });
  it('Lv 2 is instant (no timer); costs climb with the level in each building', () => {
    for (const r of rows.filter(x => x.lv === 2)) expect(r.min, `${r.hub}`).toBe(0);
    for (const [hub, ls] of Object.entries(TABLE)) for (let lv = 3; lv <= 5; lv++) {
      const goldAt = (l: Level) => l.pots * raidPot(l.clear + 1, 1, false);
      expect(goldAt(ls[lv]!), `${hub} Lv ${lv}`).toBeGreaterThan(goldAt(ls[lv - 1]!));
    }
  });
});

// ---- LONG: a fresh game on the GO path, on H1's engine (doc 92 §Engine contract) ----
interface BuildingsEngine {
  buildingLevel: (c: unknown, id: string) => number;
  nextBuildingLevel: (c: unknown, id: string) => { level: number; cost: number; requires: unknown; timerMs: number } | null;
  canUpgradeBuilding: (c: unknown, id: string, now: number) => { ok: boolean; reason?: string };
  startBuildingUpgrade: (c: unknown, id: string, now: number) => unknown;
  finishBuildingUpgrades: (c: unknown, now: number) => unknown;
}
const engineMods = import.meta.glob('../src/v04/engine/building*.ts');
const studyLoad = async () => {
  for (const load of Object.values(engineMods)) {
    const m = (await load()) as Partial<BuildingsEngine>;
    if (m.nextBuildingLevel && m.startBuildingUpgrade && m.finishBuildingUpgrades && m.canUpgradeBuilding) return m as BuildingsEngine;
  }
  return null;
};
const HUBS = Object.keys(TABLE);
const SEEDS = ['pace-a', 'pace-b', 'pace-c', 'pace-d', 'pace-e', 'pace-f', 'pace-g', 'pace-h'];
const hasEngine = Object.keys(engineMods).length > 0;

describe.skipIf(!LONG || !hasEngine)('building levels LONG: the GO path through a fresh game (8 seeds × 20 h)', () => {
  it('no stall; each level affordable by 1.5× its requirement; every Lv 2 reached by its requirement', async () => {
    const bld = (await studyLoad())!;
    expect(bld, 'H1 engine exports the doc 92 actions').toBeTruthy();
    const { drive, POLICIES } = await import('../tools/sim/marcus');
    const { setFeature } = await import('../src/v04/engine/features');
    setFeature('buildingLevels' as Parameters<typeof setFeature>[0], true);
    try {
      for (const seed of SEEDS) {
        const reqAt: Record<string, number> = {}, affordAt: Record<string, number> = {}, doneAt: Record<string, number> = {};
        const held: { h: number; g: number }[] = [];
        const r = drive(seed, {
          ...POLICIES.real!.o, activeHours: 20,
          between: (c0, at) => {
            held.push({ h: at.h, g: c0.gold });
            let c = bld.finishBuildingUpgrades(c0, at.real) as typeof c0;
            for (const hub of HUBS) {
              const lvNow = bld.buildingLevel(c, hub);
              for (let lv = 2; lv <= lvNow; lv++) doneAt[`${hub}:${lv}`] ??= at.h;
              const next = bld.nextBuildingLevel(c, hub);
              if (!next) continue;
              const key = `${hub}:${next.level}`;
              const can = bld.canUpgradeBuilding(c, hub, at.real);
              const why = can.ok ? '' : String(can.reason ?? '');
              if (can.ok || !/requir|clear|dungeon/i.test(why)) reqAt[key] ??= at.h; // met (only gold, or the one-at-a-time slot, may be missing)
              if (can.ok || (!/requir|clear|dungeon/i.test(why) && !/gold|afford|cost/i.test(why))) affordAt[key] ??= at.h;
              if (can.ok) c = bld.startBuildingUpgrade(c, hub, at.real) as typeof c0;
            }
            return { company: c, seconds: 0 };
          },
        });
        for (const row of rows) {
          const key = `${row.hub}:${row.lv}`;
          const tReq = r.firstClear[row.clear];
          if (tReq === undefined || tReq > 20 / 1.5) continue; // the requirement lands too late in this run to judge it
          expect(reqAt[key], `${seed} ${key}: requirement met by the engine once Clear ${row.clear} is in`).toBeDefined();
          expect(affordAt[key], `${seed} ${key}: affordable`).toBeDefined();
          expect(affordAt[key]!, `${seed} ${key}: affordable within 1.5× its requirement (Clear ${row.clear} at ${tReq.toFixed(2)} h)`).toBeLessThanOrEqual(1.5 * tReq + 0.05);
          if (row.lv === 2) expect(doneAt[key] ?? Infinity, `${seed} ${key}: Lv 2 reached by its requirement`).toBeLessThanOrEqual(tReq + 0.25);
          if (row.lv >= 4 || (row.lv === 3 && row.clear >= 4)) {
            const cost = row.pots * raidPot(row.clear + 1, 1, false);
            const early = held.reduce((m, x) => (x.h <= tReq / 2 ? Math.max(m, x.g) : m), 0);
            expect(early, `${seed} ${key}: not free (gold held by half its requirement's time below its cost)`).toBeLessThan(cost);
          }
          expect(doneAt[key] ?? Infinity, `${seed} ${key}: no stall (finished by 1.5× plus its timer)`).toBeLessThanOrEqual(1.5 * tReq + row.min / 60 + 0.25);
        }
      }
    } finally { setFeature('buildingLevels' as Parameters<typeof setFeature>[0], null); }
  }, 3_600_000);
});
