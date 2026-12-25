// Package A balance-runner guards (docs/44 §8): the new soul, gear, crate and gold sources (Performance Stars' reviews
// and star chests, Special Projects' crates and bank, Petty Cash) measured against raid income over the realistic
// player's 40 h run on the four pace seeds. The doc 44 guards themselves (frontier win bands, idle ratio, gold by day
// 35) run in tests/v10-balance.test.ts with these sources on: the simulator's player takes every review, opens every
// star chest and spends every project ticket (`spend` in src/v04/engine/simulate.ts). Run with LONG_GUARDS=1.
// @ts-ignore -- Node built-in (the browser project has no Node type dependency).
import { env } from 'node:process';
import { describe, expect, it } from 'vitest';
import type { CompanyState } from '../src/v04/engine/company';
import { STARS, chestSoulsAt, chestsOpened, reviewsTaken } from '../src/v04/engine/stars';

/** Items in each chest tier (treasury.ts CHESTS) and the share caps the guard holds. */
const ITEMS: Record<string, number> = { supply: 2, rare: 3, legendary: 4 };
export const PKG_A_CAPS = { pettyGoldPct: 4, soulsPct: 50, itemsPct: 45 } as const;

export interface PkgASources { raidGold: number; raidSouls: number; raidItems: number; pettyGold: number; starItems: number; starSouls: number; projectItems: number; projectSouls: number }
export function sourcesOf(c: CompanyState, raid: { gold: number; souls: number; items: number }): PkgASources {
  let starItems = 0, starSouls = 0;
  for (const [key] of Object.entries(c.stars?.d ?? {})) {
    const n = Number(key);
    for (let k = 0; k < reviewsTaken(c, n); k++) starItems += ITEMS[STARS.reviewCrates[Math.min(STARS.reviewCrates.length - 1, k)]!]!;
    for (let k = 0; k < chestsOpened(c, n); k++) { starItems += ITEMS[STARS.chestTiers[k]!]!; starSouls += chestSoulsAt(n, k); }
  }
  const paid = (c as { projects?: { paid?: { crates: number; souls: number } } }).projects?.paid;
  return { raidGold: raid.gold, raidSouls: raid.souls, raidItems: raid.items, pettyGold: c.pettyCash?.paid ?? 0, starItems, starSouls, projectItems: (paid?.crates ?? 0) * 3 /* crates of 2–4 items: 3 on average */, projectSouls: paid?.souls ?? 0 };
}

describe.skipIf(!env.LONG_GUARDS)('Package A: the new sources stay a share of raid income (40 h, realistic player)', () => {
  it(`Petty Cash ≤ ${PKG_A_CAPS.pettyGoldPct}% of raid gold; stars and projects ≤ ${PKG_A_CAPS.soulsPct}% of raid souls and ≤ ${PKG_A_CAPS.itemsPct}% of raid gear`, async () => {
    const { drive, POLICIES } = await import('../tools/sim/marcus');
    const rows: (PkgASources & { seed: string })[] = [];
    for (const seed of ['pace-a', 'pace-b', 'pace-c', 'pace-d']) {
      const raid = { gold: 0, souls: 0, items: 0 };
      let last: CompanyState | null = null;
      drive(seed, { ...POLICIES.real!.o, activeHours: 40, onRaid: c => { const o = c.lastOutcome; if (o) { raid.gold += o.gold; raid.souls += o.souls ?? 0; raid.items += o.items.length; } last = c; } });
      rows.push({ seed, ...sourcesOf(last!, raid) });
    }
    const sum = (k: keyof PkgASources) => rows.reduce((t, r) => t + r[k], 0);
    const pct = (a: number, b: number) => Math.round((1000 * a) / Math.max(1, b)) / 10;
    const report = { pettyGoldPct: pct(sum('pettyGold'), sum('raidGold')), soulsPct: pct(sum('starSouls') + sum('projectSouls'), sum('raidSouls')), itemsPct: pct(sum('starItems') + sum('projectItems'), sum('raidItems')), rows };
    console.log('[pkgA sources]', JSON.stringify(report));
    expect(report.pettyGoldPct).toBeLessThanOrEqual(PKG_A_CAPS.pettyGoldPct);
    expect(report.soulsPct).toBeLessThanOrEqual(PKG_A_CAPS.soulsPct);
    expect(report.itemsPct).toBeLessThanOrEqual(PKG_A_CAPS.itemsPct);
    expect(sum('pettyGold')).toBeGreaterThan(0); // the sources are really on in the run
    expect(sum('starItems')).toBeGreaterThan(0);
  }, 3_600_000);
});
