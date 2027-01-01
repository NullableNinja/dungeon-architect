/**
 * K1, M2 Expedition shell: one sentence per step of a trip for the single status line, and where focus goes (the M1
 * pattern, src/shift/ui/a11y.ts).
 */
import { GIFTS } from '../../../expedition/engine/gifts';
import type { Phase, TripState } from '../../../expedition/engine/types';
import { kindName } from '../names';
import { DAY_NAME, EVENT_TEXT } from './views';

const list = (names: string[]) => names.length <= 1 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
const lastLog = (s: TripState) => (s.log[s.log.length - 1] ?? '').replace(/ · /g, ', ');

export function tripAnnouncement(s: TripState, prev?: Phase['t']): string {
  const p = s.phase;
  switch (p.t) {
    case 'ready':
      if (prev === undefined) return s.day === 0 ? `Day 1 of ${s.days}. Roll when ready.` : `Day ${s.day} of ${s.days}. ${s.traveler.hp} of ${s.traveler.maxHp} HP. Roll when ready.`;
      return `${lastLog(s)}. ${s.traveler.hp} of ${s.traveler.maxHp} HP.`;
    case 'travel': return `Day ${p.day}: rolled ${p.roll}. ${DAY_NAME[p.kind]}.`;
    case 'fork': return `Day ${p.day}: rolled ${p.roll}, the road forks. Choose road ${p.kinds.map((k, i) => `${'AB'[i] ?? i + 1}, ${DAY_NAME[k]}`).join(', or ')}.`; // the engine's fork: kinds of the two landings
    case 'offer': return p.offer.kind === 'gift'
      ? `Shrine: choose a gift: ${list(p.offer.options.map(g => GIFTS[g]?.name ?? g))}.`
      : `${EVENT_TEXT[p.offer.id]?.title ?? 'Road event'}: ${list(p.offer.options.map(o => EVENT_TEXT[p.offer.kind === 'event' ? p.offer.id : '']?.options[o]?.name ?? o))}.`;
    case 'battle': return `${p.kind === 'boss' ? 'Guardian' : p.kind === 'elite' ? 'Elite ambush' : 'Ambush'}: ${list(p.foes.map(f => kindName(f.kind)))}.`;
    case 'report': {
      const gear = s.earned.gear?.length ?? 0;
      return `${p.result === 'clear' ? 'Trip cleared' : p.result === 'leave' ? 'Home early' : 'Trip lost'} on day ${s.day}. ${s.earned.gold} Gold and ${s.earned.xp} mastery XP banked${gear ? `, and ${gear} gear for the Blacksmith` : ''}.`;
    }
  }
}

export const TRIP_FOCUS_DECISION: Partial<Record<Phase['t'], string>> = { fork: '[data-choice="0"]', offer: '.sh-offer .sh-card', report: '[data-report] button' };
export const TRIP_FOCUS_FALLBACK = ['[data-roll]:not(:disabled)', '.sh-stage-end button', '.sh-stage [data-skip]', '[data-leave]:not(:disabled)', '[data-auto]'];
