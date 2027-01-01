/**
 * H1 h1-040 (the lead: win back the entry bytes building levels added): the part of building levels the entry needs,
 * with no table. The ids and the slice (level, upgrade in progress, repair, the tick) live here; the level table, the
 * prices and every rule that reads them live in `buildings.ts`, a lazy chunk that registers itself here when loaded.
 * The app loads it before the first render only while `buildingLevels` is on (main.tsx), so with the switch off the
 * table never ships to the entry, and every hook here is a cheap no-op.
 */
import type { CompanyState } from './company';
import type { FeatureId } from './unlocks'; // type only
import { featureOn } from './features';

export const BUILDING_IDS = ['dungeons', 'mixer', 'tavern', 'blacksmith', 'headoffice', 'noticeboard'] as const;
export type BuildingId = typeof BUILDING_IDS[number];
export const MAX_BUILDING_LEVEL = 5;
export const buildingsOn = (): boolean => featureOn('buildingLevels');

export interface BuildingSlot { level: number; upgrading?: { to: number; doneAt: number } }
export type BuildingsState = Partial<Record<BuildingId, BuildingSlot>>;

/** What the lazy engine (buildings.ts) gives the entry once loaded: the unlock rules and the names. */
export interface BuildingsTable {
  rules: ReadonlyMap<FeatureId, { building: BuildingId; level: number }>;
  name: Readonly<Record<BuildingId, string>>;
  /** A save with no slice: the levels that keep what it opened open (unlocks.ts `grandfatherBuildings`). */
  grandfather: (c: CompanyState) => CompanyState;
  /** GO's two building tasks: a finished expansion to open (claim) and the cheapest ready one (upgrade). */
  tasks: (c: CompanyState, now: number) => { done: import('./nextTask').Task | null; expand: import('./nextTask').Task | null };
  /** GO's expansion: the cheapest building ready to level up, and its next level. */
  best: (c: CompanyState, now: number) => { id: BuildingId; next: { level: number; label: string; cost: number; timerMs: number } } | null;
  /** Pay and start it (throws a player-facing line on a no). */
  start: (c: CompanyState, id: BuildingId, now: number) => CompanyState;
  /** H1 h1-043: for callers in the entry (the walkthrough, the Town cards), so they need not import the table. */
  can: (c: CompanyState, id: BuildingId, now: number) => { ok: boolean };
  /** The next level (`title` is its BL2 name, for "Lv 3 · Casting Office"), or null at the top. */
  next: (c: CompanyState, id: BuildingId) => { level: number; cost: number; label: string; timerMs: number; title: string } | null;
  /** H1 h1-054 (S7's Lv chip): a level's name: the BL2 title for 2..5, the building's name at 1, the top level's past 5. */
  title: (id: BuildingId, level: number) => string;
  cardLine: (c: CompanyState, id: BuildingId, now: number) => string;
  /** H1 h1-049: the BL2 done memo of the level that opens department `id`, or null. */
  memo: (id: FeatureId) => string | null;
}
let table: BuildingsTable | null = null;
/** Called by buildings.ts when it loads. */
export function registerBuildingsTable(t: BuildingsTable | null): void { table = t; }
/** The table, when the engine is loaded (always, while the switch is on in the app; tests import buildings.ts). */
export const buildingsTable = (): BuildingsTable | null => table;

const slotOf = (c: CompanyState, id: BuildingId): BuildingSlot | undefined => c.buildings?.[id];
/** A building's level (1 when the slice or the building is absent). */
export const buildingLevel = (c: CompanyState, id: BuildingId): number => slotOf(c, id)?.level ?? 1;
/** The upgrade in progress on this building, or null. */
export const buildingUpgrading = (c: CompanyState, id: BuildingId): { to: number; doneAt: number } | null => slotOf(c, id)?.upgrading ?? null;
/** The building upgrading now, if any (at most one at a time). */
export const upgradingBuilding = (c: CompanyState): BuildingId | null => BUILDING_IDS.find(id => !!buildingUpgrading(c, id)) ?? null;
export const withSlot = (c: CompanyState, id: BuildingId, slot: BuildingSlot): CompanyState => ({ ...c, buildings: { ...(c.buildings ?? {}), [id]: slot } });

/** Finish every upgrade whose timer has run out (in the act tick and the catch-up). Identity when nothing is due. */
export function finishBuildingUpgrades(c: CompanyState, now: number): CompanyState {
  if (!c.buildings) return c;
  let out = c;
  for (const id of BUILDING_IDS) {
    const up = buildingUpgrading(out, id);
    if (up && up.doneAt <= now) out = withSlot(out, id, { level: up.to });
  }
  return out;
}
/** An upgrade whose timer ran out but that no tick has finished yet. */
export function dueUpgrade(c: CompanyState, now: number): BuildingId | null {
  if (!c.buildings) return null;
  return BUILDING_IDS.find(id => { const u = buildingUpgrading(c, id); return !!u && u.doneAt <= now; }) ?? null;
}

// H1 h1-043: table-free queries other systems gate on (the ladder, the hero roster), so they stay in the entry's part.
/** Tavern ladder classes open (Lv 1: 0, Lv 2: 2, Lv 3: 5, Lv 4: 8, Lv 5: 10); 10 with the switch off. */
export function ladderClassesOpen(c: CompanyState): number {
  if (!buildingsOn()) return 10;
  return [0, 0, 2, 5, 8, 10][buildingLevel(c, 'tavern')] ?? 10;
}
/** Extra hero roster slots from the Tavern (Lv 3: +2, Lv 4: +4); 0 with the switch off. */
export function heroRosterBonus(c: CompanyState): number {
  if (!buildingsOn()) return 0;
  const lv = buildingLevel(c, 'tavern');
  return lv >= 4 ? 4 : lv >= 3 ? 2 : 0;
}

/** The slice a new company starts with (the switch on): every building at Lv 1. */
export const newBuildings = (): BuildingsState => Object.fromEntries(BUILDING_IDS.map(id => [id, { level: 1 }])) as BuildingsState;
/** H1 h1-041: a new company, player's or simulated, starts with the slice while the switch is on (Q2: the sim's had none, so it bought nothing). */
export const seedBuildings = (c: CompanyState): CompanyState => (buildingsOn() && !c.buildings ? { ...c, buildings: newBuildings() } : c);

/** Save repair: a well-formed slice is kept (levels 1..5, a pending upgrade above the level); anything else drops. */
export function repairBuildings(raw: unknown): BuildingsState | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const out: BuildingsState = {};
  let busy = false;
  for (const id of BUILDING_IDS) {
    const s = (raw as Record<string, unknown>)[id] as { level?: unknown; upgrading?: { to?: unknown; doneAt?: unknown } } | undefined;
    if (!s || typeof s !== 'object') continue;
    const level = typeof s.level === 'number' && Number.isInteger(s.level) ? Math.min(MAX_BUILDING_LEVEL, Math.max(1, s.level)) : 1;
    const u = s.upgrading;
    const ok = !busy && !!u && typeof u.to === 'number' && u.to === level + 1 && u.to <= MAX_BUILDING_LEVEL && typeof u.doneAt === 'number' && Number.isFinite(u.doneAt);
    if (ok) busy = true;
    out[id] = ok ? { level, upgrading: { to: u!.to as number, doneAt: u!.doneAt as number } } : { level };
  }
  return out;
}
