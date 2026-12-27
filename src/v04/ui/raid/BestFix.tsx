// S2 (I1, urgent from Tommy's playtest): "Defend reads Risky with no next step". Whenever the read is Risky or worse, the
// single best fix is the loud button: the advice engine's Get Stronger ranking (engine/advice.ts, the same rows the
// statement's fix and the pause card use), then the batch extras (vouchers, desks, a training round, the cheapest
// level). One tap does it; a raid in progress keeps its turn. Reused by the first-raid card here, and offered to the
// Defend tab (K1) and the Dungeons list (S7).
import { useOddsVersion } from '../useOddsVersion'; // H1 h1-020: read the advice again once its odds are in
import { useMemo } from 'react';
import type { CompanyState } from '../../engine/company';
import { getStronger } from '../../engine/advice';
import type { Act } from '../act';
import { armTapShield } from '../shell/tapShield';
import { strongerExtras } from '../ux2/batch';
import { KitButton } from '../kit';
import { kitNum } from '../kit';

export interface BestFixRow { title: string; cost: string; apply: (c: CompanyState) => CompanyState }

/** The one fix that helps dungeon `n` most now, or null when there is nothing to do but play. */
export function bestFix(c: CompanyState, n: number): BestFixRow | null {
  try {
    const row = getStronger(c, n).find(a => a.kind !== 'replay');
    if (row) return { title: row.title, cost: row.cost?.gold ? `${kitNum(row.cost.gold)} gold` : row.cost?.souls ? `${kitNum(row.cost.souls)} souls` : 'Free', apply: row.apply };
  } catch { /* fall through */ }
  try {
    const x = strongerExtras(c, n)[0];
    if (x) return { title: x.title, cost: x.cost ?? 'Free', apply: x.apply };
  } catch { /* nothing */ }
  return null;
}

/** The read is bad enough to lead with a fix: Risky, Long odds or an empty boss room. */
export const needsFix = (read: string | null | undefined) => read === 'risky' || read === 'long' || read === 'empty' || read === 'unstaffed';

/**
 * The loud fix button: "Best fix: Train Grit Lv 8 → 9 · 70 gold". Renders nothing when there is no fix. `primary`
 * (default) makes it the screen's one red primary; pass false where another primary must stay.
 */
export function BestFix({ company, act, n, primary = true, onDone }: { company: CompanyState; act: Act; n: number; primary?: boolean; onDone?: () => void }) {
  const oddsV = useOddsVersion(); // H1 h1-020
  const fix = useMemo(() => bestFix(company, n), [company, n, oddsV]);
  if (!fix) return null;
  return <KitButton variant={primary ? 'primary' : 'secondary'} wide className="s2-best-fix" data-best-fix sub={`${fix.cost} · makes this raid safer`}
    onClick={() => { act(fix.apply, 'level'); armTapShield(); onDone?.(); }}>Best fix: {fix.title}</KitButton>;
}
