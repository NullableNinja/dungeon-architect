/** The hero roster's save repair (heroRoster.ts): a leaf with no engine imports, called from rivalLadderGold.ts. */
import type { CompanyState } from './company';
import { RARITY_IDS, SLOTS, type ItemInstance, type Rarity, type Slot } from './types';

type Ladder = NonNullable<CompanyState['rivalLadder']>;
type HeroRecord = NonNullable<Ladder['heroes']>[string];
const MAX_LEVEL = 100;
/** Repair the hero records and hero gear (called from rivalLadderGold.ts `repairRivalLadder`). */
export function repairHeroes(rawHeroes: unknown, rawGear: unknown): Pick<Ladder, 'heroes' | 'heroGear'> {
  const gear: ItemInstance[] = [];
  if (Array.isArray(rawGear)) for (const g of rawGear) {
    if (!g || typeof g !== 'object') continue;
    const r = g as Record<string, unknown>;
    if (typeof r.uid !== 'string' || typeof r.defId !== 'string' || !RARITY_IDS.includes(r.rarity as Rarity) || gear.some(x => x.uid === r.uid)) continue;
    const level = typeof r.level === 'number' && Number.isFinite(r.level) ? Math.max(1, Math.min(MAX_LEVEL, Math.floor(r.level))) : 1;
    gear.push({ uid: r.uid, defId: r.defId, rarity: r.rarity as Rarity, level });
  }
  const heroes: Record<string, HeroRecord> = {};
  if (rawHeroes && typeof rawHeroes === 'object') for (const [card, v] of Object.entries(rawHeroes as Record<string, unknown>)) {
    if (!v || typeof v !== 'object') continue;
    const r = v as Record<string, unknown>;
    const trained = typeof r.trained === 'number' && Number.isFinite(r.trained) && r.trained >= 1 ? Math.min(10_000, Math.floor(r.trained)) : 0;
    const worn: Partial<Record<Slot, string>> = {};
    if (r.gear && typeof r.gear === 'object') for (const slot of SLOTS) {
      const uid = (r.gear as Record<string, unknown>)[slot];
      if (typeof uid === 'string' && gear.some(i => i.uid === uid) && !Object.values(heroes).some(h => Object.values(h.gear ?? {}).includes(uid))) worn[slot] = uid;
    }
    if (trained || Object.keys(worn).length) heroes[card] = { ...(trained ? { trained } : {}), ...(Object.keys(worn).length ? { gear: worn } : {}) };
  }
  return { ...(Object.keys(heroes).length ? { heroes } : {}), ...(gear.length ? { heroGear: gear } : {}) };
}
