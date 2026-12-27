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

/** H1's building ids (docs/92; HubId minus 'store'). */
export type BuildingId = Exclude<HubId, 'store'>;
/** One step of the track (H1's BuildingLevelInfo): the level it reaches, what it opens, cost, requirement, timer. */
export interface BuildingLevelInfo {
  level: number; unlocks: readonly FeatureId[]; extras: readonly string[]; label: string; cost: number;
  requires: { cleared: number }; timerMs: number;
}
export type UpgradeCheck = { ok: true } | { ok: false; reason: 'off' | 'max' | 'busy' | 'requires' | 'gold'; line: string };

/** H1's engine (src/v04/engine/buildings.ts) as the section uses it: register that module as is. */
export interface BuildingLevelsApi {
  buildingTrack(id: BuildingId): readonly BuildingLevelInfo[]; // Lv 2..5
  buildingLevel(c: CompanyState, id: BuildingId): number;
  buildingUpgrading(c: CompanyState, id: BuildingId): { to: number; doneAt: number } | null;
  nextBuildingLevel(c: CompanyState, id: BuildingId): BuildingLevelInfo | null;
  canUpgradeBuilding(c: CompanyState, id: BuildingId, now: number): UpgradeCheck;
  startBuildingUpgrade(c: CompanyState, id: BuildingId, now: number): CompanyState;
  buildingSkipCost(c: CompanyState, id: BuildingId, now: number): number;
  finishBuildingNow(c: CompanyState, id: BuildingId, now: number): CompanyState;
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
/** A requirement in words: "Dungeon N cleared". */
export const requirementText = (r: { cleared: number } | null | undefined): string | null => (r && r.cleared > 0 ? `Dungeon ${r.cleared} cleared` : null);
