/**
 * Redesign C, Step 1 (docs/98, the Mixer; behind `redesignC`): Pip's pick. One candidate is circled by hand instead of a
 * second red button (rule 1, one red: GO). The pick is the hire you can make right now that fills an open desk with the
 * most power, and its fit line says which desk ("Fits the Dungeon Heart · 412 power"). No affordable hire that would take a
 * desk: no pick (Pip doesn't circle anything for the break room).
 */
import type { CompanyState } from '../../engine/company';
import { hire } from '../../engine/actions';
import { abbreviate } from '../../engine/format';
import { featureOn } from '../../engine/features';
import { hireTier, tierQuote } from '../../engine/recruitTiers';
import { monsterPower } from '../../engine/staffing';
import { postingOf } from './model';

export interface PipsPick { index: number; fit: string }

export function pipsPick(c: CompanyState): PipsPick | null {
  if (c.raid?.stage === 'battle') return null;
  const tiers = featureOn('recruitTiers');
  let best: { index: number; power: number; place: string } | null = null;
  c.tavern.candidates.forEach((_, i) => {
    let next: CompanyState;
    try {
      if (tiers && !tierQuote(c, i).forSale) return;
      next = tiers ? hireTier(c, i, { place: true }) : hire(c, i); // throws when it can't be afforded or has no desk
    } catch { return; }
    const m = next.monsters.at(-1);
    const at = m && postingOf(next, m.uid);
    if (!m || !at) return; // it would wait in the break room
    const power = monsterPower(next, m);
    if (!best || power > best.power) best = { index: i, power, place: at.place };
  });
  const b = best as { index: number; power: number; place: string } | null;
  return b ? { index: b.index, fit: `Fits ${b.place.startsWith('The ') ? b.place : `the ${b.place}`} · ${abbreviate(b.power)} power` } : null;
}
