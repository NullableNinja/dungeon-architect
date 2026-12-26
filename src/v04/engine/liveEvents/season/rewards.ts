import type { CompanyState } from '../../company';
import { pendingIncome } from '../../dungeon';
import { openChest } from '../../treasury';
import type { ItemInstance } from '../../types';
import { themeOf } from './calendar';
import { cosmeticId } from './content';
import type { PassReward } from './content';
import { getSeason, withSeason } from './state';

/** What one reward actually paid, for the UI's receipt. */
export interface Paid { reward: PassReward; gems?: number; gold?: number; souls?: number; items?: ItemInstance[]; swapPoints?: number; cosmetic?: string }

/**
 * An Expedite: `minutes` of supervisor takings at full rate, paid now (doc 73 §11: 30 min each on the Payroll Track).
 * Gold and souls only (no gear, XP or gems), from every supervised dungeon, without touching its claim clock.
 */
export function expediteTakings(c: CompanyState, minutes: number, now: number): { gold: number; souls: number } {
  if (!Number.isFinite(now)) return { gold: 0, souls: 0 };
  const ms = minutes * 60_000;
  const present = { ...c, lastActive: now };
  let gold = 0, souls = 0;
  for (const d of c.dungeons) {
    if (!d.manager) continue;
    const inc = pendingIncome(present, { ...d, lastClaim: now - ms, clockDebtMs: 0, incomeDust: { gold: 0, souls: 0, xp: 0 } }, now);
    gold += Math.max(0, inc.gold); souls += Math.max(0, inc.souls);
  }
  return { gold: Math.floor(gold), souls: Math.floor(souls) };
}

/** Pay one season reward into the company. `season` names the cosmetic's theme. Pure apart from `now`. */
export function payReward(c: CompanyState, reward: PassReward, season: number, now: number): { company: CompanyState; paid: Paid } {
  switch (reward.kind) {
    case 'gems': return { company: { ...c, gems: (c.gems ?? 0) + reward.n }, paid: { reward, gems: reward.n } };
    case 'crate': { const r = openChest(c, reward.crate, { free: true }); return { company: r.company, paid: { reward, items: r.items } }; }
    case 'expedite': { const t = expediteTakings(c, reward.minutes, now); return { company: { ...c, gold: c.gold + t.gold, souls: c.souls + t.souls }, paid: { reward, gold: t.gold, souls: t.souls } }; }
    case 'swap_points': { const s = getSeason(c); if (!s) return { company: c, paid: { reward } }; return { company: withSeason(c, { ...s, swapPoints: s.swapPoints + reward.n }), paid: { reward, swapPoints: reward.n } }; }
    case 'cosmetic': case 'layout_slot': {
      const s = getSeason(c); if (!s) return { company: c, paid: { reward } };
      const id = reward.kind === 'cosmetic' ? cosmeticId(themeOf(season).id, reward.cosmetic) : `${themeOf(season).id}:layout_slot`;
      const cosmetics = s.cosmetics.includes(id) ? s.cosmetics : [...s.cosmetics, id];
      return { company: withSeason(c, { ...s, cosmetics }), paid: { reward, cosmetic: id } };
    }
  }
}
