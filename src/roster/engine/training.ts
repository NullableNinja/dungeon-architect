/** DESIGN §6.4 / DA-028–029: permanent Attack, Defense and HP training, shared by each faction. */
import { TRAINING } from './content';
import { bump } from './roster';
import type { Faction, RosterState, Track } from './types';

const bought = (r: RosterState, f: Faction) => TRAINING.tracks.reduce((t, k) => t + r.training[f].totals[k], 0);
export const trainingPrice = (r: RosterState, f: Faction): number => TRAINING.price(bought(r, f));

/** Buy one upgrade on a track; completing all three tracks gives the cycle's boost once and resets the counters; rank r
 *  needs r cycles, then the faction promotes. */
export function buyTraining(r: RosterState, f: Faction, track: Track): RosterState {
  const t = r.training[f], price = trainingPrice(r, f);
  if (t.counts[track] >= TRAINING.perTrack || r.gold < price) return r;
  let next = { ...t, counts: { ...t.counts, [track]: t.counts[track] + 1 }, totals: { ...t.totals, [track]: t.totals[track] + 1 } };
  if (TRAINING.tracks.every(k => next.counts[k] >= TRAINING.perTrack)) {
    const cycle = next.cycle + 1, promote = cycle >= next.rank;
    next = { ...next, counts: { atk: 0, def: 0, hp: 0 }, boosts: next.boosts + 1, cycle: promote ? 0 : cycle, rank: promote ? next.rank + 1 : next.rank };
  }
  return bump(r, { gold: r.gold - price, training: { ...r.training, [f]: next } });
}

/** The faction's training as stat percents (every member, current and future recruits alike). */
export function trainingBonus(r: RosterState, f: Faction): { atkPct: number; defPct: number; hpPct: number } {
  const t = r.training[f], boost = t.boosts * TRAINING.boostPct;
  return { atkPct: t.totals.atk * TRAINING.perUpgradePct + boost, defPct: t.totals.def * TRAINING.perUpgradePct + boost, hpPct: t.totals.hp * TRAINING.perUpgradePct + boost };
}
