/**
 * H1 (20261227-claude-h1-035, docs/92, Tommy 2026-12-27: "Implement it"): building levels drive unlocks. Every
 * department opens at a level of one of the six Town buildings; clears only decide when a building may level up.
 * Behind `buildingLevels` (preview only). With it off nothing here is read: no slice is created, `isUnlocked` keeps
 * the old schedule, GO offers no expansion, and `finishBuildingUpgrades` is the identity.
 *
 * The table is data (content/buildings/levels.json) so Q2 can tune costs and timers without touching code.
 */
import type { CompanyState } from './company';
import type { FeatureId } from './unlocks'; // type only: unlocks.ts imports this module
import { deepestCleared } from './buyout';
import { BUYOUT } from './data07';
import { raidPot } from './data05';
import { featureOn } from './features';
import { abbreviate } from './format';
import TABLE from '../content/buildings/levels.json';

export const BUILDING_IDS = ['dungeons', 'mixer', 'tavern', 'blacksmith', 'headoffice', 'noticeboard'] as const;
export type BuildingId = typeof BUILDING_IDS[number];
export const MAX_BUILDING_LEVEL = 5;
export const buildingsOn = (): boolean => featureOn('buildingLevels');

/** One step on a building's track (level 2..5). */
export interface BuildingLevelInfo {
  level: number;
  /** Departments it opens (FEATURE_UNLOCKS ids). */
  unlocks: FeatureId[];
  /** What it opens inside other systems (recruit tiers, ladder classes, gear tiers…), read by their owners. */
  extras: string[];
  /** The line on the card and the track ("Trap building, Floor plan shapes, Workplace Incidents"). */
  label: string;
  /** Gold. */
  cost: number;
  /** The deepest Head Office dungeon cleared it needs. */
  requires: { cleared: number };
  /** 0 = finishes at once. */
  timerMs: number;
}
export interface BuildingSlot { level: number; upgrading?: { to: number; doneAt: number } }
export type BuildingsState = Partial<Record<BuildingId, BuildingSlot>>;

interface RawLevel { clear: number; pots: number; min: number; unlocks: string[]; extras: string[]; label: string }
type RawBuilding = { name: string; base: string } & Partial<Record<'2' | '3' | '4' | '5', RawLevel>>;
const RAW = TABLE as unknown as { skipGemsPer5Min: number; level1: Partial<Record<BuildingId, string[]>> } & Record<BuildingId, RawBuilding>;

export const BUILDING_NAME: Record<BuildingId, string> = Object.fromEntries(BUILDING_IDS.map(id => [id, RAW[id].name])) as Record<BuildingId, string>;
/** What a building does at Lv 1 ("Raids, staffing, supervisors"). */
export const BUILDING_BASE: Record<BuildingId, string> = Object.fromEntries(BUILDING_IDS.map(id => [id, RAW[id].base])) as Record<BuildingId, string>;

/** A level's fixed part; its gold is read when asked (`levelGold`), so it follows the economy switch. */
interface TrackRow { level: number; unlocks: FeatureId[]; extras: string[]; label: string; pots: number; clear: number; timerMs: number }
const ROWS: Record<BuildingId, TrackRow[]> = Object.fromEntries(BUILDING_IDS.map(id => [id, (['2', '3', '4', '5'] as const).map(k => {
  const l = RAW[id][k]!;
  return { level: Number(k), unlocks: l.unlocks as FeatureId[], extras: [...l.extras], label: l.label, pots: l.pots, clear: l.clear, timerMs: l.min * 60_000 };
})])) as Record<BuildingId, TrackRow[]>;
/**
 * H1 h1-037 (the lead's ruling from Q2's measurement): a level costs `pots` first-raid pots of the new frontier, the
 * dungeon after its requirement (as hero training and forging price off the frontier), so one table fits both economies.
 */
export const levelGold = (pots: number, clear: number): number => Math.round(pots * raidPot(clear + 1, 1, false));
const info = (r: TrackRow): BuildingLevelInfo => ({ level: r.level, unlocks: r.unlocks, extras: r.extras, label: r.label, cost: levelGold(r.pots, r.clear), requires: { cleared: r.clear }, timerMs: r.timerMs });
const TRACKS = { get: (id: BuildingId) => ROWS[id].map(info) };

/** Levels 2..5 of a building, in order. */
export const buildingTrack = (id: BuildingId): readonly BuildingLevelInfo[] => TRACKS.get(id);

/** Every department a building level opens, as the unlock rule `isUnlocked` reads with the switch on. */
export const BUILDING_RULES: ReadonlyMap<FeatureId, { building: BuildingId; level: number }> = new Map([
  ...BUILDING_IDS.flatMap(b => (RAW.level1[b] ?? []).map(f => [f as FeatureId, { building: b, level: 1 }] as const)),
  ...BUILDING_IDS.flatMap(b => ROWS[b].flatMap(l => l.unlocks.map(f => [f, { building: b, level: l.level }] as const))),
]);

const slotOf = (c: CompanyState, id: BuildingId): BuildingSlot | undefined => c.buildings?.[id];
/** A building's level (1 when the slice or the building is absent). */
export const buildingLevel = (c: CompanyState, id: BuildingId): number => slotOf(c, id)?.level ?? 1;
/** The upgrade in progress on this building, or null. */
export const buildingUpgrading = (c: CompanyState, id: BuildingId): { to: number; doneAt: number } | null => slotOf(c, id)?.upgrading ?? null;
/** The building upgrading now, if any (at most one at a time). */
export const upgradingBuilding = (c: CompanyState): BuildingId | null => BUILDING_IDS.find(id => !!buildingUpgrading(c, id)) ?? null;
/** The next level on the track, or null at Lv 5. */
export function nextBuildingLevel(c: CompanyState, id: BuildingId): BuildingLevelInfo | null {
  const lv = buildingLevel(c, id);
  const row = ROWS[id].find(l => l.level === lv + 1);
  return row ? info(row) : null;
}
/** Whether an extra (`'rare_recruits'`, `'ladder_5'`, `'gear_tier_3'`…) is open; with the switch off, always true. */
export function buildingExtra(c: CompanyState, extra: string): boolean {
  if (!buildingsOn()) return true;
  return BUILDING_IDS.some(b => ROWS[b].some(l => l.extras.includes(extra) && buildingLevel(c, b) >= l.level));
}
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

/** The deepest Head Office clear a company has ever made (a buyout counts as the buyout dungeon; as `everDeepest`). */
const deepestEver = (c: CompanyState) => Math.max(deepestCleared(c), (c.buyouts ?? 0) > 0 ? BUYOUT.unlockDungeon : 0);

export type UpgradeReason = 'off' | 'max' | 'busy' | 'requires' | 'gold';
export type UpgradeCheck = { ok: true } | { ok: false; reason: UpgradeReason; line: string };
/** Whether `id` can start its next level now, with the one line that says why not. */
export function canUpgradeBuilding(c: CompanyState, id: BuildingId, _now: number): UpgradeCheck {
  if (!buildingsOn()) return { ok: false, reason: 'off', line: 'Building levels are not open yet.' };
  const next = nextBuildingLevel(c, id);
  if (!next) return { ok: false, reason: 'max', line: `${BUILDING_NAME[id]} is at its top level.` };
  // The reason that matters most first: a requirement or the price still missing outranks the one-at-a-time slot.
  if (buildingUpgrading(c, id)) return { ok: false, reason: 'busy', line: `${BUILDING_NAME[id]} is already expanding.` };
  if (deepestEver(c) < next.requires.cleared) return { ok: false, reason: 'requires', line: `Lv ${next.level} needs Dungeon ${next.requires.cleared} cleared` };
  if (c.gold < next.cost) return { ok: false, reason: 'gold', line: `Lv ${next.level} costs ${abbreviate(next.cost)} gold` };
  const busy = upgradingBuilding(c);
  if (busy) return { ok: false, reason: 'busy', line: `${BUILDING_NAME[busy]} is expanding. One building at a time.` };
  return { ok: true };
}

const withSlot = (c: CompanyState, id: BuildingId, slot: BuildingSlot): CompanyState => ({ ...c, buildings: { ...(c.buildings ?? {}), [id]: slot } });

/** Pay for `id`'s next level and start it. An instant level finishes at once. Throws when `canUpgradeBuilding` says no. */
export function startBuildingUpgrade(c: CompanyState, id: BuildingId, now: number): CompanyState {
  const check = canUpgradeBuilding(c, id, now);
  if (!check.ok) throw new Error(check.line);
  const next = nextBuildingLevel(c, id)!;
  const paid = { ...c, gold: c.gold - next.cost };
  return next.timerMs <= 0 ? withSlot(paid, id, { level: next.level }) : withSlot(paid, id, { level: buildingLevel(c, id), upgrading: { to: next.level, doneAt: now + next.timerMs } });
}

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

/** Gems to finish `id`'s upgrade now: `skipGemsPer5Min` per started 5 minutes left (0 when nothing is upgrading). */
export function buildingSkipCost(c: CompanyState, id: BuildingId, now: number): number {
  const up = buildingUpgrading(c, id);
  if (!up) return 0;
  const left = Math.max(0, up.doneAt - now);
  return left <= 0 ? 0 : Math.ceil(left / 300_000) * RAW.skipGemsPer5Min;
}
/** Pay the gems and finish `id`'s upgrade now. Throws when nothing is upgrading or the gems are short. */
export function finishBuildingNow(c: CompanyState, id: BuildingId, now: number): CompanyState {
  const up = buildingUpgrading(c, id);
  if (!up) throw new Error(`${BUILDING_NAME[id]} is not expanding.`);
  const gems = buildingSkipCost(c, id, now);
  if (c.gems < gems) throw new Error(`Finishing now costs ${gems} gems`);
  return withSlot({ ...c, gems: c.gems - gems }, id, { level: up.to });
}

/** The Town card's one line: "Lv 2 → Lv 3 opens Rare recruits, Careers · 90K gold", the missing requirement, or the timer. */
export function buildingCardLine(c: CompanyState, id: BuildingId, now: number): string {
  const lv = buildingLevel(c, id);
  const up = buildingUpgrading(c, id);
  if (up) return `Lv ${lv} → Lv ${up.to} · ${timeLeft(up.doneAt - now)} left`;
  const next = nextBuildingLevel(c, id);
  if (!next) return `Lv ${lv} · top level`;
  if (deepestEver(c) < next.requires.cleared) return `Lv ${lv} · Lv ${next.level} needs Dungeon ${next.requires.cleared} cleared`;
  return `Lv ${lv} → Lv ${next.level} opens ${next.label} · ${abbreviate(next.cost)} gold`;
}
function timeLeft(ms: number): string {
  const min = Math.max(1, Math.ceil(ms / 60_000));
  return min >= 60 ? `${Math.floor(min / 60)} h${min % 60 ? ` ${min % 60} min` : ''}` : `${min} min`;
}

/** The slice a new company starts with (the switch on): every building at Lv 1. */
export const newBuildings = (): BuildingsState => Object.fromEntries(BUILDING_IDS.map(id => [id, { level: 1 }])) as BuildingsState;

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

/** The next expansion GO offers: the cheapest building ready to level up now, or null (switch off, one already running). */
export function bestExpansion(c: CompanyState, now: number): { id: BuildingId; next: BuildingLevelInfo } | null {
  if (!buildingsOn() || !c.buildings) return null;
  let best: { id: BuildingId; next: BuildingLevelInfo } | null = null;
  for (const id of BUILDING_IDS) {
    if (!canUpgradeBuilding(c, id, now).ok) continue;
    const next = nextBuildingLevel(c, id)!;
    if (!best || next.cost < best.next.cost) best = { id, next };
  }
  return best;
}
/** An upgrade whose timer ran out but that no tick has finished yet. */
export function dueUpgrade(c: CompanyState, now: number): BuildingId | null {
  if (!c.buildings) return null;
  return BUILDING_IDS.find(id => { const u = buildingUpgrading(c, id); return !!u && u.doneAt <= now; }) ?? null;
}

// H1 h1-036: the names K1's Expand section (ui/kit/expand/api.ts `BuildingLevelsApi`) codes against.
/** The whole track, Lv 1 (the start: what the building does, free, nothing required) to Lv 5. */
export const buildingLevels = (id: BuildingId): readonly BuildingLevelInfo[] => [
  { level: 1, unlocks: (RAW.level1[id] ?? []) as FeatureId[], extras: [], label: BUILDING_BASE[id], cost: 0, requires: { cleared: 0 }, timerMs: 0 },
  ...TRACKS.get(id),
];
/** The upgrade in progress, or undefined (as `buildingUpgrading`, which returns null). */
export const buildingUpgrade = (c: CompanyState, id: BuildingId): { to: number; doneAt: number } | undefined => buildingUpgrading(c, id) ?? undefined;
/** "Finish now" gems (as `buildingSkipCost`). */
export const finishUpgradeCost = buildingSkipCost;
/** Pay the gems and finish now (as `finishBuildingNow`). */
export const finishBuildingUpgrade = finishBuildingNow;
