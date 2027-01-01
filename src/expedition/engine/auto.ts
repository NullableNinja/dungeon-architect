/**
 * Hero Expedition Auto (docs/103 M2 §12; H1 fh-h1-014, the lead's ruling): Auto rolls, resolves, walks forks and
 * fights. It never answers a road event, and never picks a gift unless the player turns on the "take the build match"
 * policy; at either it returns the state unchanged (the shell shows the choice). Pure: the combat port is passed in.
 * - Forks: low HP (below `lowHpPct`) heads for camp; otherwise treasure, then a fight, then camp.
 * - The build match: the option that plays with the most owned gifts (ties: the first, which the offer already puts first).
 */
import { interactsWith } from './gifts';
import { choose, fight, pick, resolve, roll, type MaxHpOf } from './trip';
import type { DayKind, TripCombatPort, TripState } from './types';

export interface AutoOptions { combat: TripCombatPort; buildMatch?: boolean; maxHpOf?: MaxHpOf; lowHpPct?: number }

/** The gift option that plays with the most of the build. */
export function bestMatch(s: TripState): number {
  if (s.phase.t !== 'offer') return 0;
  const opts = s.phase.offer.options;
  let best = 0, score = -1;
  opts.forEach((id, i) => { const n = interactsWith(id, s.gifts).length; if (n > score) { best = i; score = n; } });
  return best;
}

const low = (s: TripState, pct: number) => s.traveler.hp < s.traveler.maxHp * pct;
const FORK_ORDER: DayKind[] = ['treasure', 'battle', 'camp'];

/** Auto's branch at a fork: camp when HP is below `lowHpPct`, else treasure, then a fight, then camp (0 outside a fork). */
export function forkChoice(s: TripState, lowHpPct = 0.5): number {
  if (s.phase.t !== 'fork') return 0;
  const order: DayKind[] = low(s, lowHpPct) ? ['camp', ...FORK_ORDER.filter(k => k !== 'camp')] : FORK_ORDER;
  return s.phase.kinds.map(k => order.indexOf(k)).reduce((b, rank, k, all) => (rank >= 0 && (all[b]! < 0 || rank < all[b]!) ? k : b), 0);
}

/** One Auto step, or the same state when Auto must wait for the player (a gift offer without the policy; the report). */
export function autoStep(s: TripState, o: AutoOptions): TripState {
  const lowHp = o.lowHpPct ?? 0.5;
  switch (s.phase.t) {
    case 'ready': return roll(s);
    case 'travel': return resolve(s);
    case 'fork': return choose(s, forkChoice(s, lowHp));
    case 'offer': {
      const f = s.phase.offer;
      return f.kind === 'gift' && o.buildMatch ? pick(s, bestMatch(s), { maxHpOf: o.maxHpOf }) : s;
    }
    case 'battle': return fight(s, o.combat);
    default: return s;
  }
}
