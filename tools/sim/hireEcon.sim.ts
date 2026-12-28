/**
 * Q2 hiring-economy study (the lead, from Tommy 2026-12-27: "so many things are competing for my gold… maybe hiring is
 * free but merging costs?"). Base: crews stay after a clear (Q2_CREW_STAYS=1: sticky crews, Pip free at the D1 clear)
 * and the Board's grant (the first five hires after the first D1 clear are free). Arms price a hire through the sim's
 * `SimPolicy.hirePrice` seam (used both to pick a candidate and to charge it); merging keeps today's Merger fee.
 *   today: the engine's price (×1.07 per monster owned, × rarity).
 *   V1:    every hire free.
 *   V2:    commons free; uncommon+ a flat price by rarity in pots of the frontier (no head-count growth).
 *   V2b:   commons free; uncommon+ hireBase × rarity, flat in head count, × ladderFactor in v2 (Q2's recommendation).
 *   ruled: the lead's ruling, commons free and uncommon+ hireBase × rarity (100/200/400/800), flat, no v2 ladder.
 *   V4:    today's curve, but counting the head count of the dungeon being staffed (its crew + the unposted), not every
 *          monster owned.
 *
 * Q2_HIRE_CREW=dedicated runs the arms on 'best forward' crews (every open dungeon keeps a full crew, the best defend the
 * raided one) instead of Q2_CREW_STAYS's sticky crews.
 *
 *   Q2_HIRE=1 Q2_CREW_STAYS=1 [Q2_SHIP=1] [Q2_DEMO=1] [Q2_ARMS="today V2 V4 V1"] [Q2_HOURS=24] [Q2_SEEDS=...] \
 *     npx vitest run --config tools/sim/vitest.config.ts tools/sim/hireEcon.sim.ts
 */
import { describe, it } from 'vitest';
// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { env } from 'node:process';
import { drive, POLICIES } from './marcus';
import { hireAt } from '../../src/v04/engine/simulate';
import { hireCostFor } from '../../src/v04/engine/roster';
import { hireCost } from '../../src/v04/engine/economy';
import { RARITY_HIRE_MULT } from '../../src/v04/engine/data07';
import { raidPot } from '../../src/v04/engine/data05';
import { TUNING } from '../../src/v04/engine/data';
import { ladderFactor } from '../../src/v04/engine/econV2';
import { tavernRarities } from '../../src/v04/engine/actions';
import { dungeonOf, postOf, stationedIn } from '../../src/v04/engine/dungeon';
import type { CompanyState } from '../../src/v04/engine/company';

const median = (xs: number[]) => { const v = [...xs].sort((a, b) => a - b); return v.length ? v[Math.floor(v.length / 2)]! : NaN; };
const r2 = (x: number) => Math.round(x * 100) / 100;
const frontierN = (c: CompanyState) => c.dungeons.filter(d => !d.cleared).at(-1)?.n ?? c.dungeons.length;
const newestN = (c: CompanyState) => c.dungeons.at(-1)!.n;
/** V2's flat price, in pots of the frontier (first raid's pot): flat in head count, on the economy's own scale. */
export const V2_POTS: Record<string, number> = { common: 0, uncommon: 0.25, rare: 1, epic: 4, legendary: 16, mythic: 64 };
type Price = (c: CompanyState, index: number) => number;
const ARMS: Record<string, Price> = {
  today: (c, i) => hireCostFor(c, c.tavern.candidates[i]!, tavernRarities(c)[i]),
  V1: () => 0,
  V2: (c, i) => Math.round((V2_POTS[tavernRarities(c)[i] ?? 'common'] ?? 0) * raidPot(frontierN(c), 1, false)),
  // Q2's recommendation: commons free; uncommon+ today's base × the rarity multiplier, flat in head count, on the economy v2
  // ladder (× ladderFactor(frontier), ×1 with v2 off), so v2 keeps today's relative price.
  V2b: (c, i) => { const r = tavernRarities(c)[i] ?? 'common'; return r === 'common' ? 0 : Math.round(TUNING.hireBase * RARITY_HIRE_MULT[r] * ladderFactor(frontierN(c))); },
  // The lead's ruling (2026-12-28): commons free; uncommon 100, rare 200, epic 400, legendary 800 gold, flat (no head-count
  // growth, no v2 ladder); the Merger fee unchanged. Careers and Strategy Board discounts are not modelled here.
  ruled: (c, i) => { const r = tavernRarities(c)[i] ?? 'common'; return r === 'common' ? 0 : TUNING.hireBase * RARITY_HIRE_MULT[r]; },
  V4: (c, i) => {
    const n = newestN(c), crew = stationedIn(dungeonOf(c, n)).length + c.monsters.filter(m => !postOf(c, m.uid)).length;
    return Math.round(hireCost(crew) * RARITY_HIRE_MULT[tavernRarities(c)[i] ?? 'common']);
  },
};

describe.skipIf(!env.Q2_HIRE)('Q2 hiring economy (crews stay + the Board grant)', () => {
  it('measures', () => {
    const seeds = (env.Q2_SEEDS ?? 'pace-a pace-b pace-c pace-d pace-e pace-f pace-g pace-h').split(/\s+/);
    const hours = Number(env.Q2_HOURS ?? 24);
    const arms = (env.Q2_ARMS ?? 'today V2 V4 V1').split(/\s+/);
    const out: Record<string, unknown> = {};
    for (const arm of arms) {
      const clears: Record<number, number[]> = {}, deep: number[] = [], heads: number[] = [], win812: number[] = [];
      const spend3: Record<string, number> = {}, spend1: Record<string, number> = {};
      for (const seed of seeds) {
        let ownedAtD1: number | null = null;
        const price: Price = (c, i) => {
          const d1 = c.dungeons.find(d => d.n === 1);
          if (d1?.cleared && ownedAtD1 === null) ownedAtD1 = c.monsters.length;
          if (ownedAtD1 !== null && c.monsters.length < ownedAtD1 + 5) return 0; // the Board's grant: five free hires
          return ARMS[arm]!(c, i);
        };
        // Q2_HIRE_LEVEL=0.8 (a strength lever for crews that stay): a fresh hire arrives at that share of the company's
        // median monster level (never below its own).
        const lvl = Number(env.Q2_HIRE_LEVEL ?? 0);
        const hireHook = lvl > 0 ? (c: CompanyState, i: number): CompanyState => {
          const out = hireAt(c, i, price(c, i));
          const fresh = out.monsters.find(m => !c.monsters.some(x => x.uid === m.uid));
          if (!fresh) return out;
          const target = Math.floor(lvl * median(c.monsters.map(m => m.level)));
          return target > fresh.level ? { ...out, monsters: out.monsters.map(m => (m.uid === fresh.uid ? { ...m, level: target } : m)) } : out;
        } : undefined;
        const base = POLICIES.real!.o;
        const r = drive(seed, {
          ...base, activeHours: hours, sim: { ...(base.sim ?? {}), ...(env.Q2_HIRE_CREW ? { crew: env.Q2_HIRE_CREW as 'dedicated' } : {}), policy: { hirePrice: price, ...(hireHook ? { hire: hireHook } : {}) } },
          onBook: (kind, amount, at) => {
            if (amount <= 0 || !['theft', 'salary', 'hire', 'merge', 'build', 'forge', 'training', 'supervisors'].includes(kind)) return;
            if (at.h < 3) spend3[kind] = (spend3[kind] ?? 0) + amount;
            if (at.h < 1) spend1[kind] = (spend1[kind] ?? 0) + amount;
          },
        });
        for (let n = 1; n <= 8; n++) (clears[n] ??= []).push(r.firstClear[n] ?? Infinity);
        deep.push(r.bestByHour.at(-1) ?? 0); heads.push(r.final.monsters);
        const hs = r.hours.slice(8, 12), fr = hs.reduce((t, h) => t + h.frontierRaids, 0), fw = hs.reduce((t, h) => t + h.frontierWins, 0);
        if (fr) win812.push((100 * fw) / fr);
      }
      const share = (m: Record<string, number>) => { const t = Object.values(m).reduce((a, b) => a + b, 0) || 1; return Object.fromEntries(Object.entries(m).sort((a, b) => b[1] - a[1]).map(([k, v]) => [k, Math.round((100 * v) / t)])); };
      out[arm] = {
        clears: Object.fromEntries(Object.entries(clears).map(([n, xs]) => { const f = xs.filter(Number.isFinite); return [n, f.length === xs.length ? r2(median(xs)) : `${r2(median(f))} (${xs.length - f.length} missing)`]; })),
        depthAtEnd: median(deep), monsters: median(heads), frontierWin8to12: win812.length ? r2(median(win812)) : null,
        goldShare3h: share(spend3), goldShare1h: share(spend1),
      };
    }
    console.log(`hours ${hours}, seeds ${seeds.length}`);
    console.log(JSON.stringify(out, null, 1));
  }, 7_200_000);
});
