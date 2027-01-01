/**
 * K1, M1 accessibility pass: one sentence per step of the shift for the screen reader's single status line (App's
 * `data-announce`), and the focus target each phase hands the keyboard. The board, strip and slot keep their visible
 * words; only this line is live, so a step is read once.
 */
import { MUTATION_RULES } from '../engine/mutations';
import { tileAt } from '../engine/shift';
import type { Phase, ShiftState } from '../engine/types';
import { kindName } from './names';
import { TILE_NAME } from './views';

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const list = (names: string[]) => names.length <= 1 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
/** The engine's log line in words: " · " as commas, production ids as names. */
function logLine(s: ShiftState): string {
  const last = s.log[s.log.length - 1] ?? '';
  return last
    .replace(/^Recruited (\S+)/, (_, k: string) => `Recruited ${kindName(k)}`)
    .replace(/^Mutation: (\w+)/, (_, m: string) => `Mutation: ${MUTATION_RULES[m as keyof typeof MUTATION_RULES]?.name ?? m}`)
    .replace(/ · /g, ', ');
}

/** The status line for the shift as it now stands; `prev` is the phase it came from (undefined on open or resume). */
export function announcement(s: ShiftState, prev?: Phase['t']): string {
  const p = s.phase;
  switch (p.t) {
    case 'ready': {
      if (prev === 'landed') {
        const tile = TILE_NAME[tileAt(s, s.at)], line = logLine(s);
        return line.startsWith(tile) ? `Landed on ${line}.` : `Landed on ${tile}. ${line}.`;
      }
      if (prev === undefined) return `Lap ${Math.min(s.lap + 1, 5)} of 5. Roll when ready.`;
      return `${logLine(s)}.`;
    }
    case 'landed': return `Rolled ${p.roll}: moving ${plural(p.path.length, 'step')}.`;
    case 'fork': {
      const options = p.landings.map((at, i) => `${'AB'[i]}, ${TILE_NAME[tileAt(s, at)]}`);
      return `Rolled ${p.roll}, ${plural(p.stepsLeft, 'step')} left. Choose path ${options.join(', or ')}.`;
    }
    case 'offer': return p.offer.kind === 'mutation'
      ? `Mutation: choose one of ${p.offer.options.length}: ${list(p.offer.options.map(m => MUTATION_RULES[m].name))}.`
      : p.offer.options.includes('recruit') ? `Camp: recruit ${kindName(p.offer.recruit)}, or rest.` : 'Camp: rest.';
    case 'battle': {
      const foes = list(p.enemies.map(e => kindName(e.kind)));
      return p.kind === 'raid' ? `Raid: ${foes} ${p.enemies.length === 1 ? 'attacks' : 'attack'}.` : `Invasion, lap ${s.lap + 1} of 5: ${foes}.`;
    }
    case 'report': return `Shift ${p.won ? 'won' : 'lost'}. ${s.earned.gold} Gold and ${s.earned.ore} ore banked.`;
  }
}

/**
 * Where the keyboard goes when a phase starts. A decision takes focus (its first choice); otherwise focus stays where
 * it is, unless the control it was on has gone, when it moves to the next thing to press.
 */
export const FOCUS_DECISION: Partial<Record<Phase['t'], string>> = {
  fork: '[data-choice="0"]',
  offer: '.sh-offer button',
  report: '[data-report] button',
};
/** Tried in this order (not page order): the first that exists takes focus. */
export const FOCUS_FALLBACK = ['[data-roll]:not(:disabled)', '.sh-stage-end button', '.sh-stage [data-skip]', '[data-auto]'];
