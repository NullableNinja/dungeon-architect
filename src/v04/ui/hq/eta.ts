// S5 (Tommy, 2026-12-26: "can't upgrade"): when something is not affordable, say when it will be, at the company's own
// gold rate (Branch Offices takings an hour): "in 4 min at 84K/h". Pure.
import type { CompanyState } from '../../engine/company';
import { totalTakings } from '../../engine/branches';
import { abbreviate } from '../../engine/format';

/** "in 4 min at 84K/h", "in 2.5 h at 84K/h", "raid to earn it" (no takings), or null when the wallet covers it. */
export function etaText(c: CompanyState, cost: number): string | null {
  const short = cost - c.gold;
  if (!(short > 0)) return null;
  const rate = totalTakings(c);
  if (!(rate > 0)) return 'raid to earn it';
  const h = short / rate;
  const when = h < 1 / 60 ? 'in under a minute' : h < 1 ? `in ${Math.ceil(h * 60)} min` : h < 48 ? `in ${Math.round(h * 10) / 10} h` : `in ${Math.round(h / 24)} days`;
  return `${when} at ${abbreviate(rate)}/h`;
}
