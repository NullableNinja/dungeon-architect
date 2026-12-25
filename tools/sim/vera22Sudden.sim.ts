/**
 * v0.22 QA (Vera, change 20261225-claude-qa-vera-003; docs/audits/2026-12-25-v022-qa-vera.md §5–6): sudden death and heals. Report only; changes no rule.
 * For the company partway into a frontier dungeon (balance.ts `midFrontier`, REAL_PLAYER), every fight of `raids` paired
 * frontier raids: how many time out (a timeout is the crew's loss), how much the heroes heal after SUDDEN DEATH, the
 * biggest single hero heal as a share of that hero's max HP, and the raid win %. Skipped unless VERA22_SUDDEN=1:
 *   VERA22_SUDDEN=1 VERA22_N=13 npx vitest run --config tools/sim/vitest.config.ts tools/sim/vera22Sudden.sim.ts
 * VERA22_BOTH=1 also plays each company with sudden death's ×6 not applied to heals. It needs a one-line local change
 * that is NOT in the engine: in battle.ts, `healScale` multiplies by
 * `((globalThis as { __VERA22_NO_SD_HEAL?: boolean }).__VERA22_NO_SD_HEAL ? 1 : sudden())` instead of `sudden()`.
 * Without that change both rows are the shipped rule.
 */
import { it } from 'vitest';
import { REAL_PLAYER, arrange, playRaid, simulatePacing } from '../../src/v04/engine/simulate';
import { frontierOf, midFrontier } from './balance';
import type { BattleResult } from '../../src/v04/engine/battle';

declare const process: { env: Record<string, string | undefined> };
const ON = !!process.env.VERA22_SUDDEN;
const SEEDS = (process.env.VERA22_SEEDS ?? 'pace-a,pace-b,pace-c,pace-d').split(',');
const DUNGEONS = (process.env.VERA22_N ?? '8,13,20').split(',').map(Number);
const RAIDS = Number(process.env.VERA22_RAIDS ?? 24);

it.skipIf(!ON)('sudden death and hero heals at the frontier', { timeout: 6 * 3600_000 }, () => {
  for (const n of DUNGEONS) for (const seed of SEEDS) {
    const c0 = midFrontier(seed, n);
    if (!c0) { console.log(`VERA22SD ${JSON.stringify({ seed, n, skipped: true })}`); continue; }
    const f = frontierOf(c0);
    let fights = 0, capped = 0, sdFights = 0, cappedWithSdHeal = 0, wins = 0, biggest = 0, biggestPct = 0, heroSdHeal = 0, crewSdHeal = 0, heroSdDamageTaken = 0;
    const visit = (b: BattleResult) => {
      fights++; if (b.retreat) capped++;
      const sd = b.events.findIndex(e => e.special === 'sudden_death');
      if (sd < 0) return;
      sdFights++;
      const side = new Map(b.units.map(u => [u.id, u.side] as const)), maxHp = new Map(b.units.map(u => [u.id, u.maxHp] as const));
      let healedHere = 0;
      // Hero ids: units on the enemy side. The event's hp array follows the battle's unit order; use target ids from heals.
      for (const e of b.events.slice(sd)) {
        if (e.kind === 'heal' && e.target && e.amount) {
          if (side.get(e.target) === 'enemy') { heroSdHeal += e.amount; healedHere += e.amount; if (e.amount > biggest) { biggest = e.amount; biggestPct = Math.round(100 * e.amount / (maxHp.get(e.target) ?? 1)); } } else crewSdHeal += e.amount;
        }
        if (e.kind === 'damage' && e.amount && e.target && side.get(e.target) === 'enemy') heroSdDamageTaken += e.amount;
      }
      if (b.retreat && healedHere > 0) cappedWithSdHeal++;
    };
    for (const noSd of process.env.VERA22_BOTH ? [false, true] : [false]) {
    (globalThis as { __VERA22_NO_SD_HEAL?: boolean }).__VERA22_NO_SD_HEAL = noSd;
    fights = 0; capped = 0; sdFights = 0; cappedWithSdHeal = 0; wins = 0; biggest = 0; biggestPct = 0; heroSdHeal = 0; crewSdHeal = 0; heroSdDamageTaken = 0;
    for (let k = 0; k < RAIDS; k++) {
      const c = arrange({ ...c0, raid: null, lastOutcome: null, counters: { ...c0.counters, raids: c0.counters.raids + k } }, f);
      wins += playRaid(c, f, undefined, 'random', 'off', visit).won ? 1 : 0;
    }
    console.log(`VERA22SD ${JSON.stringify({ seed, n: f, noSdHealScale: noSd, raids: RAIDS, raidWin: Math.round(1000 * wins / RAIDS) / 10, fights, cappedPct: Math.round(1000 * capped / Math.max(1, fights)) / 10, sdFights, cappedWithHeroSdHeal: cappedWithSdHeal, heroSdHeal, crewSdHeal, heroSdDamageTaken, healShareOfDamage: Math.round(100 * heroSdHeal / Math.max(1, heroSdDamageTaken)) / 100, biggestHeroHeal: biggest, biggestHeroHealPctMaxHp: biggestPct })}`);
    }
    (globalThis as { __VERA22_NO_SD_HEAL?: boolean }).__VERA22_NO_SD_HEAL = false;
  }
});

/**
 * The first hours of a fresh company (REAL_PLAYER, 4 h): when D1 and D2 clear, D2 raids and wins by 90 min, the raid
 * clock, and the D2 attempts per party. Skipped unless VERA22_FIRST=1.
 */
it.skipIf(!process.env.VERA22_FIRST)('first hours: why D2 is not cleared by 90 minutes', { timeout: 3600_000 }, () => {
  for (const seed of SEEDS) {
    const r = simulatePacing(seed, 4, REAL_PLAYER);
    const d2 = Object.entries(r.trace).filter(([k]) => k.startsWith('2:')).map(([k, [a, w]]) => `${k}=${w}/${a}`);
    const h1 = r.perHour[0]!, h2 = r.perHour[1]!;
    console.log(`VERA22FIRST ${JSON.stringify({ seed, clearMin: Object.fromEntries(Object.entries(r.clearHours).map(([n, h]) => [n, Math.round(h * 60)])), rank: Object.fromEntries(Object.entries(r.rankHours).map(([n, h]) => [n, Math.round(h * 60)])),
      d2, raidsH1: h1.raids, winsH1: h1.wins, secPerRaidH1: Math.round(h1.seconds / Math.max(1, h1.raids)), raidsH2: h2.raids, winsH2: h2.wins, secPerRaidH2: Math.round(h2.seconds / Math.max(1, h2.raids)), monsters60: Object.entries(r.monsterHours).filter(([, h]) => h <= 1).length, monsters90: Object.entries(r.monsterHours).filter(([, h]) => h <= 1.5).length })}`);
  }
});
