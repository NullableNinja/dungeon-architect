// Building levels on the Town (docs/92, Tommy approved 2026-12-27; S7's part): each card's sign carries "Lv N" and one
// line, the next level's unlock and cost, the requirement still missing, or the countdown while it upgrades. A ready
// level-up becomes the card's one-tap action ("Expand · 90K") unless a raid waits to resume. It reads H1's engine only
// through K1's registry (kit/expand/api.ts), so with the `buildingLevels` switch off nothing here runs.
import type { CompanyState } from '../../engine/company';
import { abbreviate } from '../../engine/format';
import { featureUnlock } from '../../engine/unlocks';
import { countdownText, requirementText, type BuildingId, type BuildingLevelsApi } from '../kit/expand/api';
import type { HubAction, HubCard } from './hub';

export interface HubLevel {
  level: number;
  /** "Lv 3 opens Rare recruits · 90K", "Lv 3 needs Dungeon 3 cleared", "Lv 3 in 14:32", or "Top level". */
  line: string;
}

const unlockName = (ids: readonly string[]): string => {
  const names = ids.map(id => { try { return featureUnlock(id as never).name; } catch { return null; } }).filter(Boolean) as string[];
  return names.length ? names.slice(0, 2).join(' and ') : 'more';
};

/** Each building card with its level and line; a ready level-up takes the card's action (Dungeons keeps Resume). */
export function withLevels(cards: readonly HubCard[], c: CompanyState, now: number, api: BuildingLevelsApi): HubCard[] {
  return cards.map(h => {
    if (h.id === 'store' || h.locked || h.hidden) return h;
    const id = h.id as BuildingId; // 'store' returned above
    let level = 1, next = null as ReturnType<BuildingLevelsApi['nextBuildingLevel']>, up: { to: number; doneAt: number } | undefined, check: ReturnType<BuildingLevelsApi['canUpgradeBuilding']> = { ok: false, reason: 'off', line: '' };
    try { level = api.buildingLevel(c, id); next = api.nextBuildingLevel(c, id); up = api.buildingUpgrading(c, id) ?? undefined; check = api.canUpgradeBuilding(c, id, now); } catch { return h; }
    const line = up ? `Lv ${up.to} in ${countdownText(up.doneAt - now)}`
      : !next ? 'Top level'
      : check.ok ? `Lv ${next.level} opens ${unlockName(next.unlocks)}`
      // Not ready: short of gold says the price; otherwise the requirement is what's missing (another upgrade running included).
      : c.gold < next.cost ? `Lv ${next.level} opens ${unlockName(next.unlocks)} · ${abbreviate(next.cost)}`
      : `Lv ${next.level} needs ${requirementText(next.requires) ?? ((!check.ok && check.line) || 'more progress')}`;
    const expand: HubAction | null = !up && next && check.ok ? { kind: 'run', label: 'Expand', price: abbreviate(next.cost), run: (x, t) => api.startBuildingUpgrade(x, id, t), sound: 'rankup' } : null;
    const keep = h.action?.kind === 'defend' && h.action.label === 'Resume';
    return { ...h, lv: { level, line }, action: expand && !keep ? expand : h.action };
  });
}
