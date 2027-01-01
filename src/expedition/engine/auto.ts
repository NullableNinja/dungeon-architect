/**
 * Hero Expedition Auto (docs/103 M2 §12; H1 fh-h1-014): Auto rolls, resolves, walks forks, answers road events and
 * fights, but never picks a gift unless the player turns on the "take the build match" policy. Without it Auto stops at
 * a gift offer and returns the state unchanged (the shell shows the offer). Pure: the combat port is passed in.
 * - Forks: low HP (below `lowHpPct`) heads for camp; otherwise treasure, then a fight, then camp.
 * - Road events: low HP takes the largest heal; otherwise the first option without a heal.
 * - The build match: the option that plays with the most owned gifts (ties: the first, which the offer already puts first).
 */
import { EVENTS } from './content';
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

/** One Auto step, or the same state when Auto must wait for the player (a gift offer without the policy; the report). */
export function autoStep(s: TripState, o: AutoOptions): TripState {
  const lowHp = o.lowHpPct ?? 0.5;
  switch (s.phase.t) {
    case 'ready': return roll(s);
    case 'travel': return resolve(s);
    case 'fork': {
      const l = s.phase.landings;
      const order: DayKind[] = low(s, lowHp) ? ['camp', ...FORK_ORDER.filter(k => k !== 'camp')] : FORK_ORDER;
      const i = l.map(k => order.indexOf(k)).reduce((b, rank, k, all) => (rank >= 0 && (all[b]! < 0 || rank < all[b]!) ? k : b), 0);
      return choose(s, i);
    }
    case 'offer': {
      const f = s.phase.offer;
      if (f.kind === 'gift') return o.buildMatch ? pick(s, bestMatch(s), { maxHpOf: o.maxHpOf }) : s;
      const ev = EVENTS[f.id]!.options;
      const heal = ev.reduce((b, x, k) => ((x.heal ?? 0) > (ev[b]!.heal ?? 0) ? k : b), 0);
      const other = Math.max(0, ev.findIndex(x => !x.heal));
      return pick(s, low(s, 0.6) ? heal : other, { maxHpOf: o.maxHpOf });
    }
    case 'battle': return fight(s, o.combat);
    default: return s;
  }
}
