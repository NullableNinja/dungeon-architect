/**
 * v1.0 Q2: S3's recruit tiers and free trial shifts (behind `recruitTiers`) played by the realistic player (marcus
 * `drive`, POLICIES.real), for the guards the lead signed off (2026-12-27). The engine's own `hire` keeps today's price
 * with the switch on (only the Recruit board uses the tiers, S3), so the study hires through `SimPolicy.hire`:
 * - a common candidate starts a free trial (`startTrial`, at most TRIAL_MAX at once); when the trial ends the player
 *   keeps it if the fee is affordable (S3's suggested policy) or sends it home;
 * - uncommon, rare and epic go through `hireTier` (the tier's gold, souls and level); legendary and up are not for sale.
 * Players: 'off' (the switch off, today's game), 'on' (tiers + trials, S3's keep policy), 'cycler' (trials started
 * and always sent home: the free-labour exploit), 'notrial' (tiers, never a trial). 'on' and 'cycler' also start a
 * trial on every common candidate whenever a trial slot is free, after each raid: a trial is free, so a player takes it.
 */
import { drive, POLICIES } from './marcus';
import type { CompanyState } from '../../src/v04/engine/company';
import { setFeature } from '../../src/v04/engine/features';
import { REAL_PLAYER, type SimPolicy } from '../../src/v04/engine/simulate';
import { monsterRarity } from '../../src/v04/engine/recruit';
import { emptyDesks, stationedIn } from '../../src/v04/engine/dungeon';
import { hireTier, tierQuote } from '../../src/v04/engine/recruitTiers';
import { TRIAL_MAX, keepTrial, sendHome, startTrial, trialsOf } from '../../src/v04/engine/trials';

export type TierPlayer = 'off' | 'on' | 'cycler' | 'notrial';
export interface TierRun {
  seed: string; player: TierPlayer; hours: number;
  hires: number; merges: number; hiresPerH: number; mergesPerH: number;
  /** Frontier desks filled (stationed ÷ stationed + empty): the mean of every sample in hour 7–8 and in the last hour. */
  desks8: number; desksEnd: number;
  /** The first hour a legendary appeared while merges rose (merge-made), and merge-made legendaries by the end. */
  firstMergeLegendaryH: number | null; mergeLegendaries: number;
  /** Deepest dungeon cleared at the end. */
  deepest: number;
  trialsStarted: number; trialsKept: number; trialsSent: number;
  /** Rare/epic hires refused for souls alone (gold was there). */
  soulBlocks: number;
}

const ID = 'recruitTiers' as Parameters<typeof setFeature>[0];
/** Desks filled at the frontier (the dungeon being raided; roaming crews leave older dungeons empty by design). */
const deskShare = (c: CompanyState) => {
  const d = c.dungeons.filter(x => !x.cleared).at(-1) ?? c.dungeons.at(-1)!;
  const filled = stationedIn(d).length, empty = emptyDesks(d, c);
  return filled + empty > 0 ? Math.round(1000 * filled / (filled + empty)) / 1000 : 1;
};
/**
 * S3's suggested keep policy: keep a finished trial when the fee is affordable and the recruit is merge fuel (another crew
 * monster of its type and rarity, not on trial) or fills an empty frontier desk; otherwise send it home.
 */
function worthKeeping(c: CompanyState, uid: string, fee: number): boolean {
  if (c.gold < fee) return false;
  const m = c.monsters.find(x => x.uid === uid);
  if (!m) return false;
  const trial = new Set(trialsOf(c).map(t => t.uid));
  const fuel = c.monsters.some(x => x.uid !== uid && !trial.has(x.uid) && x.type === m.type && monsterRarity(x) === monsterRarity(m));
  const d = c.dungeons.filter(x => !x.cleared).at(-1) ?? c.dungeons.at(-1)!;
  return fuel || emptyDesks(d, c) > 0;
}
const mean = (xs: number[]) => (xs.length ? Math.round(1000 * xs.reduce((a, b) => a + b, 0) / xs.length) / 1000 : 0);
const legendaries = (c: CompanyState) => c.monsters.filter(m => monsterRarity(m) === 'legendary').length;

export function tierStudy(seed: string, player: TierPlayer, hours = 40): TierRun {
  setFeature(ID, player !== 'off');
  let trialsStarted = 0, trialsKept = 0, trialsSent = 0, soulBlocks = 0;
  const policy: SimPolicy | undefined = player === 'off' ? undefined : {
    hirePrice: (c, i) => {
      const q = tierQuote(c, i);
      if (!q.forSale) return Infinity;
      if (q.tier === 'common') return player === 'notrial' ? Infinity : 0;
      return q.gold;
    },
    hire: (c, i) => {
      const q = tierQuote(c, i);
      if (q.tier === 'common') { const t = startTrial(c, i, { place: true }); trialsStarted += 1; return t; }
      if (c.gold >= q.gold && c.souls < q.souls) soulBlocks += 1;
      return hireTier(c, i, { place: true });
    },
  };
  const d8: number[] = [], dEnd: number[] = [];
  let firstMergeLegendaryH: number | null = null, mergeLegendaries = 0;
  let lastMerges = 0, lastLeg = 0, last: CompanyState | null = null;
  try {
    const r = drive(seed, {
      ...POLICIES.real!.o, sim: { ...REAL_PLAYER, ...(policy ? { policy } : {}) }, activeHours: hours,
      between: (c0, at) => {
        let c = c0;
        if (player !== 'off') for (const t of trialsOf(c)) {
          if (!t.ended) continue;
          if (player !== 'cycler' && worthKeeping(c, t.uid, t.fee)) { c = keepTrial(c, t.uid); trialsKept += 1; } else { c = sendHome(c, t.uid); trialsSent += 1; }
        }
        if (player === 'on' || player === 'cycler') {
          for (let i = 0; i < c.tavern.candidates.length && trialsOf(c).length < TRIAL_MAX; i++) {
            try { if (tierQuote(c, i).tier === 'common') { c = startTrial(c, i, { place: true }); trialsStarted += 1; i = -1; } } catch { /* a refused trial (the board, a desk): skip */ }
          }
        }
        const merges = c.stats?.merges ?? 0, leg = legendaries(c);
        if (leg > lastLeg && merges > lastMerges) { mergeLegendaries += leg - lastLeg; firstMergeLegendaryH ??= at.h; }
        lastMerges = merges; lastLeg = leg;
        if (at.h >= 7 && at.h < 8) d8.push(deskShare(c));
        if (at.h >= hours - 1) dEnd.push(deskShare(c));
        last = c;
        return c === c0 ? undefined : { company: c, seconds: 0 };
      },
    });
    const end = (last ?? null) as CompanyState | null;
    const hires = end?.stats?.hires ?? 0, merges = end?.stats?.merges ?? 0, h = r.activeHours;
    return {
      seed, player, hours: h, hires, merges, hiresPerH: hires / h, mergesPerH: merges / h,
      desks8: mean(d8), desksEnd: mean(dEnd),
      firstMergeLegendaryH, mergeLegendaries, deepest: r.final.deepest ?? 0,
      trialsStarted, trialsKept, trialsSent, soulBlocks,
    };
  } finally { setFeature(ID, null); }
}
