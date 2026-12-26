/**
 * Live events · the reward unit R (doc 72 §7.1, §10): R = frontierWinGold(company) = P(frontier) × (1 + 0.08(raid − 1))
 * × gold find, read at claim time. PLACEHOLDER until economy stream E1's selector lands in engine/progression.ts: today's
 * `raidPot` already has that shape. Swap it in one place with `setRewardUnit` (or edit `placeholderUnit`).
 */
import type { CompanyState } from '../company';
import { raidPot, RAID } from '../data05';
import type { DungeonState } from '../dungeon';
import { goldFind } from '../raid';

/** The Headquarters track (a division raid never counts as the frontier). */
export function hqTrack(c: CompanyState): DungeonState[] {
  return !c.division || c.division === 'hq' ? c.dungeons : c.divisions?.hq ?? c.dungeons;
}
/** The frontier: the newest uncleared Headquarters dungeon (the last one if every one is cleared). */
export function frontierDungeon(c: CompanyState): DungeonState | null {
  const track = hqTrack(c);
  return track.find(d => !d.cleared) ?? track.at(-1) ?? null;
}

export interface RewardUnit { gold(c: CompanyState): number; souls(c: CompanyState): number }
/** Today's curve: the frontier's pot for its next raid × gold find; souls of a won raid downing a party of four. */
export const placeholderUnit: RewardUnit = {
  gold(c) {
    const d = frontierDungeon(c); if (!d) return 0;
    const raid = Math.max(1, d.raidsWon + 1);
    const find = (() => { try { return goldFind(c, d); } catch { return 0; } })();
    return raidPot(d.n, raid, false) * (1 + find / 100);
  },
  souls(c) {
    const d = frontierDungeon(c); if (!d) return 0;
    return 4 * RAID.soulsPerHero * RAID.soulsDungeonGrowth ** (d.n - 1);
  },
};
let unit: RewardUnit = placeholderUnit;
/** Swap the reward unit (E1's selector, or a test's fixed R). */
export function setRewardUnit(next: RewardUnit | null): void { unit = next ?? placeholderUnit; }
export const frontierWinGold = (c: CompanyState): number => { const g = unit.gold(c); return Number.isFinite(g) && g > 0 ? g : 0; };
export const frontierWinSouls = (c: CompanyState): number => { const s = unit.souls(c); return Number.isFinite(s) && s > 0 ? s : 0; };
