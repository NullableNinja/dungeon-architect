// S4 (the six-buildings plan, Tommy 2026-12-27): the Blacksmith's Town card read-out, for S7's Town hub. Kept out of
// GearScreen so the Town does not load the Gear chunk. Engine reads only; no React.
import type { CompanyState } from '../engine/company';
import { autoEquip } from '../engine/equip';
import { applyForge, planForge } from '../engine/bulk';
import { currencyLabel, formatNumber } from '../engine/currency';

export interface BlacksmithCard {
  /** The card's status line, e.g. "200 / 200 items · 19 better spares". */
  status: string;
  /** The one-tap action on the card (rule 4, act where you see it), or null when there is nothing to do. */
  action: { label: string; apply: (c: CompanyState) => CompanyState } | null;
}

/**
 * Equip best when better spares are waiting (the diagnosed fix), else the best affordable upgrade (the Forge's Max:
 * better spares on first, then levels round the worn gear within the wallet), else nothing.
 */
export function blacksmithCard(c: CompanyState): BlacksmithCard {
  const items = c.inventory.length;
  let changes = 0;
  try { changes = c.raid ? 0 : autoEquip(c).changes.length; } catch { changes = 0; }
  if (changes) return {
    status: `${items} / 200 items · ${changes} better spare${changes === 1 ? '' : 's'}`,
    action: { label: `Equip best · ${changes}`, apply: x => autoEquip(x).company },
  };
  let levels = 0, price = '';
  try {
    const p = planForge(c, 'max', { optimise: true });
    levels = p.levels;
    price = p.bones ? `${formatNumber(p.bones)} ${currencyLabel('bones', { lower: true })} · ${formatNumber(p.gold)} ${currencyLabel('gold', { lower: true })}` : `${formatNumber(p.gold)} ${currencyLabel('gold', { lower: true })}`;
  } catch { levels = 0; }
  if (levels) return {
    status: `${items} / 200 items · ${levels} level${levels === 1 ? '' : 's'} affordable`,
    action: { label: `Upgrade +${levels} · ${price}`, apply: x => applyForge(x, 'max', { optimise: true }) },
  };
  return { status: `${items} / 200 items`, action: null };
}
