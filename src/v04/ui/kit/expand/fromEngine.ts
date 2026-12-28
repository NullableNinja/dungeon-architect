/**
 * K1, building levels (docs/92): H1's engine (src/v04/engine/buildings.ts) as the Expand section's api. The section's
 * interface (api.ts) is the one the page owners and S7's Town cards already use, unchanged; this maps H1's functions
 * onto it, so the integration needs one call, made where the engine is loaded lazily (h1-040: buildings.ts is a lazy
 * chunk; a static import from the entry brings the building table back and fails the bundle test's MUST_STAY_LAZY):
 *   if (featureOn('buildingLevels')) void import('../engine/buildings').then(BL => registerBuildingsEngine(BL));
 * This file takes the engine as an argument and imports it as a type only, so importing it costs the entry nothing.
 * It also registers H1's `buildingExtra` and sets the Treasury chests' rarity cap from the Blacksmith's gear tiers.
 */
import type { CompanyState } from '../../../engine/company';
import type { FeatureId } from '../../../engine/unlocks';
import type { HubId } from '../../town/hub';
import { setBuildingChestCap } from '../../../engine/treasury';
import { registerBuildingLevels, type BuildingLevelRow, type BuildingLevelsApi } from './api';

type BuildingId = Exclude<HubId, 'store'>;
/** One track step as H1's engine returns it (BuildingLevelInfo). */
export interface EngineLevel { level: number; unlocks: readonly FeatureId[]; extras: readonly string[]; label: string; cost: number; requires: { cleared: number }; timerMs: number;
  /** H1 h1-049 (BL2 copy): the level's name, its "Opens …" line, the Expand line and the done memo (optional until it lands). */
  title?: string; opens?: string; flavour?: string; done?: string }
/** The part of H1's engine the shell reads (its own names). */
export interface BuildingsEngine {
  BUILDING_BASE: Record<BuildingId, string>;
  buildingTrack(id: BuildingId): readonly EngineLevel[];
  buildingLevel(c: CompanyState, id: BuildingId): number;
  buildingUpgrading(c: CompanyState, id: BuildingId): { to: number; doneAt: number } | null;
  nextBuildingLevel(c: CompanyState, id: BuildingId): EngineLevel | null;
  canUpgradeBuilding(c: CompanyState, id: BuildingId, now: number): { ok: true } | { ok: false; reason: string; line: string };
  startBuildingUpgrade(c: CompanyState, id: BuildingId, now: number): CompanyState;
  buildingSkipCost(c: CompanyState, id: BuildingId, now: number): number;
  finishBuildingNow(c: CompanyState, id: BuildingId, now: number): CompanyState;
  buildingExtra(c: CompanyState, extra: string): boolean;
}

const isBuilding = (id: HubId): id is BuildingId => id !== 'store';

/** H1's engine as the section's api. */
export function buildingLevelsFrom(e: BuildingsEngine): BuildingLevelsApi {
  const track = (id: HubId): BuildingLevelRow[] => (isBuilding(id)
    ? [{ level: 1, unlocks: [e.BUILDING_BASE[id] as FeatureId], cost: 0, requires: null, timerMs: 0 }, ...e.buildingTrack(id).map(labelRow)]
    : []);
  return {
    buildingLevel: (c, id) => (isBuilding(id) ? e.buildingLevel(c, id) : 1),
    buildingLevels: track,
    nextBuildingLevel: (c, id) => { if (!isBuilding(id)) return null; const n = e.nextBuildingLevel(c, id); return n ? labelRow(n) : null; },
    canUpgradeBuilding: (c, id, now) => { if (!isBuilding(id)) return { ok: false, reason: 'Fully expanded' }; const k = e.canUpgradeBuilding(c, id, now); return k.ok ? k : { ok: false, reason: k.line }; },
    startBuildingUpgrade: (c, id, now) => (isBuilding(id) ? e.startBuildingUpgrade(c, id, now) : c),
    buildingUpgrade: (c, id) => (isBuilding(id) ? e.buildingUpgrading(c, id) ?? undefined : undefined),
    finishUpgradeCost: (c, id, now) => (isBuilding(id) ? e.buildingSkipCost(c, id, now) : 0),
    finishBuildingUpgrade: (c, id, now) => (isBuilding(id) ? e.finishBuildingNow(c, id, now) : c),
  };
}
/**
 * A track step in the section's terms. The section names each entry of `unlocks` (a department by its id, anything
 * else as written), so the step carries H1's own one-line label as its single entry: "Rare recruits, Careers".
 */
function labelRow(l: EngineLevel): BuildingLevelRow {
  return { level: l.level, unlocks: [l.label as FeatureId], cost: l.cost, requires: l.requires.cleared > 0 ? { clear: l.requires.cleared } : null, timerMs: l.timerMs,
    ...(l.title ? { title: l.title } : {}), ...(l.opens ? { opens: l.opens } : {}), ...(l.flavour ? { flavour: l.flavour } : {}) };
}

let extra: ((c: CompanyState, id: string) => boolean) | null = null;
/** Is a building extra open ('gear_tier_3' …)? True while the engine is not registered (the switch is off). */
export const buildingExtraOpen = (c: CompanyState, id: string): boolean => (extra ? extra(c, id) : true);
/** The integration's one call: H1's engine while `buildingLevels` is on, or null. */
export function registerBuildingsEngine(e: BuildingsEngine | null): void {
  extra = e ? (c, id) => e.buildingExtra(c, id) : null;
  // the Blacksmith's gear tiers as the Treasury chests' rarity cap (engine/treasury.ts; the lead's definition)
  setBuildingChestCap(e ? c => (e.buildingLevel(c, 'blacksmith') >= 5 ? null : e.buildingExtra(c, 'gear_tier_4') ? 'epic' : e.buildingExtra(c, 'gear_tier_3') ? 'rare' : 'uncommon') : null);
  registerBuildingLevels(e ? buildingLevelsFrom(e) : null);
}
