import { abbreviate } from '../../../engine/format';
import { COSMETIC_NAMES, dateKeyOf, type PassReward, type Paid } from '../../../engine/liveEvents/season';

/** Season copy (LANGUAGE.md v2: "page", never "set" or "collection"; plain ink, no red countdowns, no "last chance"). */
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const shortDate = (localDay: number): string => { const k = dateKeyOf(localDay); return `${Number(k.slice(8, 10))} ${MONTHS[Number(k.slice(5, 7)) - 1]}`; };
export const stars = (n: number): string => '★'.repeat(n);

export function rewardLabel(r: PassReward): string {
  switch (r.kind) {
    case 'gems': return `${r.n} gems`;
    case 'crate': return r.crate === 'supply' ? 'Supply Crate' : r.crate === 'rare' ? 'Rare Chest' : 'Legendary Chest';
    case 'expedite': return `Expedite · ${r.minutes} min of takings`;
    case 'swap_points': return `${r.n} Swap Points`;
    case 'cosmetic': return `Season ${COSMETIC_NAMES[r.cosmetic]}`;
    case 'layout_slot': return 'Extra Endless layout slot';
  }
}
/** One line for what a claim paid. */
export function paidLabel(p: Paid): string {
  if (p.gold !== undefined) return p.gold || p.souls ? `+${abbreviate(p.gold)} gold · +${abbreviate(p.souls ?? 0)} souls` : 'No supervisors on duty: nothing to expedite yet';
  if (p.items) return `${p.items.length} items in your gear`;
  if (p.gems) return `+${p.gems} gems`;
  if (p.swapPoints) return `+${p.swapPoints} Swap Points`;
  if (p.cosmetic) return 'Added to your wardrobe';
  return rewardLabel(p.reward);
}
