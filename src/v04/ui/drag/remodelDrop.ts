// Drag-and-drop Remodel (change 20261225-claude-remodel-drag-001): the words for a drop verdict, shared by the fit
// badge, the ghost's chip, each slot's accessible name and the announcer. Copy is functional prototype copy.
import { SYNERGIES } from '../../engine/franchise';
import { abbreviate } from '../../engine/format';
import type { DropVerdict } from '../../engine/remodel';

const plural = (k: number, word: string) => `${k} ${word}${k === 1 ? '' : 's'}`;
const synergyName = (id: string) => SYNERGIES[id as keyof typeof SYNERGIES]?.name ?? id;

/** What a legal drop costs or gives back, at the usual Remodel prices ("3 permits", "2 permits back + 40 gold back", "free"). */
export function dropCost(v: Pick<DropVerdict, 'permits' | 'gold' | 'action' | 'pastAllowance'>): string {
  const parts: string[] = [];
  if (v.permits > 0) parts.push(plural(v.permits, 'permit'));
  if (v.gold > 0) parts.push(`${abbreviate(v.gold)} gold`);
  const spend = parts.join(' + ');
  const back = [v.permits < 0 ? plural(-v.permits, 'permit') : '', v.gold < 0 ? `${abbreviate(-v.gold)} gold` : ''].filter(Boolean).join(' + ');
  if (!spend && !back) return v.action === 'sell' ? 'nothing back: standard equipment' : 'free';
  return [spend, back ? `${back} back` : ''].filter(Boolean).join(' · ') + (v.pastAllowance ? ' (past the allowance)' : '');
}
/** The short chip on the ghost while it hovers a place ("free", "3 permits", "no"). */
export function dropChip(v: DropVerdict | null | undefined, idle: string): string {
  if (!v) return idle;
  if (!v.ok) return 'no';
  const c = dropCost(v);
  return c.startsWith('nothing back') ? 'sell' : c.replace(' (past the allowance)', '');
}
/** The fit badge: a title ("Swap with Card Shrine", or the reason it is refused) and a line (cost, synergies, staff). */
export function dropLines(v: DropVerdict, carried: string, there: string): { title: string; line: string } {
  if (!v.ok) return { title: v.reason ?? 'Not allowed here.', line: 'Not allowed here' };
  const title = v.action === 'swap' ? `Swap with ${there}` : v.action === 'move' ? 'Move to this corridor'
    : v.action === 'buy' ? `Buy ${carried} here` : v.action === 'replace' ? `Replace ${there} with ${carried}` : `Sell ${carried}`;
  const extras = [
    ...v.gained.map(id => `+${synergyName(id)}`),
    ...v.lost.map(id => `−${synergyName(id)}`),
    v.toBreakRoom ? `${plural(v.toBreakRoom, 'monster')} to the break room` : '',
  ].filter(Boolean);
  return { title, line: [dropCost(v), ...extras].join(' · ') };
}
/** The same verdict as one sentence, for a slot's name and the announcer. */
export function dropSays(v: DropVerdict, carried: string, there: string): string {
  const { title, line } = dropLines(v, carried, there);
  return v.ok ? `${title}: ${line}` : `Not here: ${title.replace(/\.$/, '')}`;
}
/** A drop's tone on the board: gold for legal, amber past the allowance, red hatching where refused. */
export const dropTone = (v: DropVerdict): 'ok' | 'warn' | 'bad' => (!v.ok ? 'bad' : v.pastAllowance ? 'warn' : 'ok');
