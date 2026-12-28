/**
 * S5 (the lead's ruling for Tommy, 2026-12-27): "the raid-won moment". A won raid is confetti plus a banner that leaves by
 * itself, not a statement to dismiss. The statement stays modal (full screen) only where it teaches or explains:
 * - the first raid result (the walkthrough's b2 card, or a company's first raid ever): it teaches loot;
 * - a loss or an abandoned raid: it must say why and what to fix;
 * - a dungeon clear: the Grand Opening ceremony runs from it.
 * Under Auto-continue the statement plays itself (its countdown starts the next raid), so nothing changes there.
 * The outcome stays on the company until the next raid starts (GO's Defend files it), so Petty Cash and the full
 * statement are still one tap away (the banner).
 */
import type { CompanyState } from '../../engine/company';
import { cardDue } from '../../engine/intro/progress';

export function quietWin(c: CompanyState, autopilot: string = 'off'): boolean {
  const o = c.lastOutcome;
  if (!o || !o.won || o.abandoned || o.cleared) return false;
  if (autopilot !== 'off') return false;
  if ((c.counters?.raids ?? 0) <= 1 || cardDue(c, 'results')) return false;
  return true;
}
/** A stable key for one outcome (the banner shows once per raid result). */
export const outcomeKey = (c: CompanyState): string => {
  const o = c.lastOutcome;
  return o ? `${o.dungeon}:${o.raidNo}:${c.counters?.raids ?? 0}` : '';
};
