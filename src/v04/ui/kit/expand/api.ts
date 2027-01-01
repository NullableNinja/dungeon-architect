/**
 * K1, building levels (docs/92, Tommy approved 2026-12-27): the "Expand" section's side of H1's engine contract. The
 * section never imports the engine itself: the integration registers the engine (`registerBuildingLevels`) while the
 * `buildingLevels` switch is on, and every placed section renders nothing until then. So a page can place
 * `<BuildingExpand>` today, before the engine or the switch lands.
 */
import { useSyncExternalStore } from 'react';
import type { CompanyState } from '../../../engine/company';
import type { FeatureId } from '../../../engine/unlocks';
import type { HubId } from '../../town/hub';

/** Where a level's requirement is shown: the engine's own words, or the deepest Head Office clear it needs. */
export type LevelRequirement = string | { clear: number } | null | undefined;
/**
 * One row of the levels table (docs/92 "The table"): what the level opens, what it costs, how long it takes. H1 h1-049
 * (BL2 copy, the lead's text), all optional: the level's name (`title`, "Talent Agency", on the Lv chip and the card),
 * its "Opens …" line (`opens`) and one line of flavour (`flavour`) for the moment the player commits the gold.
 */
export interface BuildingLevelRow { level: number; unlocks: readonly FeatureId[]; cost: number; requires?: LevelRequirement; timerMs: number; title?: string; opens?: string; flavour?: string }
export type UpgradeCheck = { ok: true } | { ok: false; reason: string };
/** The building slice (docs/92 "Engine contract"). */
export interface BuildingSlice { level: number; upgrading?: { to: number; doneAt: number } }

/** H1's engine API as the section uses it (docs/92). `levels` and the finish-now pair are the section's additions. */
export interface BuildingLevelsApi {
  buildingLevel(c: CompanyState, id: HubId): number;
  nextBuildingLevel(c: CompanyState, id: HubId): BuildingLevelRow | null;
  canUpgradeBuilding(c: CompanyState, id: HubId, now: number): UpgradeCheck;
  startBuildingUpgrade(c: CompanyState, id: HubId, now: number): CompanyState;
  /** The whole track for the building, levels 1 to 5 (the table's rows). */
  buildingLevels(id: HubId): readonly BuildingLevelRow[];
  /** The upgrade in progress, if any (`c.buildings[id].upgrading`). */
  buildingUpgrade?(c: CompanyState, id: HubId): BuildingSlice['upgrading'] | undefined;
  /** "Finish now": its price in gems at the standard gem-skip rate, and the action. Leave both out for no button. */
  finishUpgradeCost?(c: CompanyState, id: HubId, now: number): number;
  finishBuildingUpgrade?(c: CompanyState, id: HubId, now: number): CompanyState;
}

let api: BuildingLevelsApi | null = null;
const listeners = new Set<() => void>();
/** The integration: register the engine while `buildingLevels` is on, or null to take every section away again. */
export function registerBuildingLevels(next: BuildingLevelsApi | null): void {
  if (next === api) return;
  api = next;
  for (const f of [...listeners]) f();
}
const subscribe = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };
const snapshot = () => api;
/** The registered engine, or null (the switch is off, or the engine has not landed). */
export const useBuildingLevels = (): BuildingLevelsApi | null => useSyncExternalStore(subscribe, snapshot, () => null);

/** A timer as a player reads it: "instant", "15 min", "1 h", "1 h 30 min". */
export function timerText(ms: number): string {
  if (ms <= 0) return 'instant';
  const min = Math.round(ms / 60_000);
  if (min < 60) return `${Math.max(1, min)} min`;
  const h = Math.floor(min / 60), m = min % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}
/** A countdown: "14:32", "1:02:03"; never below 0:00. */
export function countdownText(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  const two = (n: number) => String(n).padStart(2, '0');
  return h ? `${h}:${two(m)}:${two(sec)}` : `${m}:${two(sec)}`;
}
/** A requirement in words: the engine's string, or "Dungeon N cleared". */
export function requirementText(r: LevelRequirement): string | null {
  if (!r) return null;
  return typeof r === 'string' ? r : `Dungeon ${r.clear} cleared`;
}
