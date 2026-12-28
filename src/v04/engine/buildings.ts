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
import { BUILDING_IDS, buildingLevel, buildingUpgrading, buildingsOn, dueUpgrade, finishBuildingUpgrades, registerBuildingsTable, upgradingBuilding, withSlot, type BuildingId, type BuildingsState } from './buildingsCore';
import { announceMark, FEATURE_UNLOCKS, ruleMet } from './unlocks';
import type { Task } from './nextTask';
import { abbreviate } from './format';
import { registerBuildingGates } from './buildingGates'; // S3 s3-059 via I2 (see the end of this file)
import TABLE from '../content/buildings/levels.json';

// H1 h1-040: the ids, the slice and the tick live in buildingsCore.ts (the entry); this module is the table and its rules.
export { BUILDING_IDS, MAX_BUILDING_LEVEL, buildingsOn, buildingLevel, buildingUpgrading, upgradingBuilding, finishBuildingUpgrades, dueUpgrade, newBuildings, repairBuildings, ladderClassesOpen, heroRosterBonus } from './buildingsCore';
export type { BuildingId, BuildingSlot, BuildingsState } from './buildingsCore';

/** One step on a building's track (level 2..5). */
export interface BuildingLevelInfo {
  level: number;
  /** H1 h1-049 (BL2 copy, the lead's text): the level's name ("Talent Agency"), for the Lv chip and the card title. */
  title: string;
  /** "Opens Rare recruits and Careers": the Lv N line and GO's reason. */
  opens: string;
  /** One dry line for the Expand confirmation. */
  flavour: string;
  /** The memo when the level completes ("Rare recruits can now appear. …"). */
  done: string;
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

interface RawLevel { clear: number; pots: number; min: number; unlocks: string[]; extras: string[]; label: string; title: string; opens: string; flavour: string; done: string }
type RawBuilding = { name: string; base: string } & Partial<Record<'2' | '3' | '4' | '5', RawLevel>>;
const RAW = TABLE as unknown as { skipGemsPer5Min: number; level1: Partial<Record<BuildingId, string[]>> } & Record<BuildingId, RawBuilding>;

export const BUILDING_NAME: Record<BuildingId, string> = Object.fromEntries(BUILDING_IDS.map(id => [id, RAW[id].name])) as Record<BuildingId, string>;
/** What a building does at Lv 1 ("Raids, staffing, supervisors"). */
export const BUILDING_BASE: Record<BuildingId, string> = Object.fromEntries(BUILDING_IDS.map(id => [id, RAW[id].base])) as Record<BuildingId, string>;

/** A level's fixed part; its gold is read when asked (`levelGold`), so it follows the economy switch. */
interface TrackRow { level: number; unlocks: FeatureId[]; extras: string[]; label: string; pots: number; clear: number; timerMs: number; title: string; opens: string; flavour: string; done: string }
const ROWS: Record<BuildingId, TrackRow[]> = Object.fromEntries(BUILDING_IDS.map(id => [id, (['2', '3', '4', '5'] as const).map(k => {
  const l = RAW[id][k]!;
  return { level: Number(k), unlocks: l.unlocks as FeatureId[], extras: [...l.extras], label: l.label, pots: l.pots, clear: l.clear, timerMs: l.min * 60_000, title: l.title, opens: l.opens, flavour: l.flavour, done: l.done };
})])) as Record<BuildingId, TrackRow[]>;
/**
 * H1 h1-037 (the lead's ruling from Q2's measurement): a level costs `pots` first-raid pots of the new frontier, the
 * dungeon after its requirement (as hero training and forging price off the frontier), so one table fits both economies.
 */
export const levelGold = (pots: number, clear: number): number => Math.round(pots * raidPot(clear + 1, 1, false));
const info = (r: TrackRow): BuildingLevelInfo => ({ level: r.level, title: r.title, opens: r.opens, flavour: r.flavour, done: r.done, unlocks: r.unlocks, extras: r.extras, label: r.label, cost: levelGold(r.pots, r.clear), requires: { cleared: r.clear }, timerMs: r.timerMs });
const TRACKS = { get: (id: BuildingId) => ROWS[id].map(info) };

/** Levels 2..5 of a building, in order. */
export const buildingTrack = (id: BuildingId): readonly BuildingLevelInfo[] => TRACKS.get(id);

/** Every department a building level opens, as the unlock rule `isUnlocked` reads with the switch on. */
export const BUILDING_RULES: ReadonlyMap<FeatureId, { building: BuildingId; level: number }> = new Map([
  ...BUILDING_IDS.flatMap(b => (RAW.level1[b] ?? []).map(f => [f as FeatureId, { building: b, level: 1 }] as const)),
  ...BUILDING_IDS.flatMap(b => ROWS[b].flatMap(l => l.unlocks.map(f => [f, { building: b, level: l.level }] as const))),
]);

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


/** Pay for `id`'s next level and start it. An instant level finishes at once. Throws when `canUpgradeBuilding` says no. */
export function startBuildingUpgrade(c: CompanyState, id: BuildingId, now: number): CompanyState {
  const check = canUpgradeBuilding(c, id, now);
  if (!check.ok) throw new Error(check.line);
  const next = nextBuildingLevel(c, id)!;
  const paid = { ...c, gold: c.gold - next.cost };
  return next.timerMs <= 0 ? withSlot(paid, id, { level: next.level }) : withSlot(paid, id, { level: buildingLevel(c, id), upgrading: { to: next.level, doneAt: now + next.timerMs } });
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
  return `Lv ${lv} → Lv ${next.level} ${lcFirst(next.opens)} · ${abbreviate(next.cost)} gold`; // h1-049: the BL2 "Opens …" line
}
const lcFirst = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);
function timeLeft(ms: number): string {
  const min = Math.max(1, Math.ceil(ms / 60_000));
  return min >= 60 ? `${Math.floor(min / 60)} h${min % 60 ? ` ${min % 60} min` : ''}` : `${min} min`;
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
// H1 h1-036: the names K1's Expand section (ui/kit/expand/api.ts `BuildingLevelsApi`) codes against.
/** The whole track, Lv 1 (the start: what the building does, free, nothing required) to Lv 5. */
export const buildingLevels = (id: BuildingId): readonly BuildingLevelInfo[] => [
  { level: 1, title: BUILDING_NAME[id], opens: BUILDING_BASE[id], flavour: '', done: '', unlocks: (RAW.level1[id] ?? []) as FeatureId[], extras: [], label: BUILDING_BASE[id], cost: 0, requires: { cleared: 0 }, timerMs: 0 },
  ...TRACKS.get(id),
];
/** The upgrade in progress, or undefined (as `buildingUpgrading`, which returns null). */
export const buildingUpgrade = (c: CompanyState, id: BuildingId): { to: number; doneAt: number } | undefined => buildingUpgrading(c, id) ?? undefined;
/** "Finish now" gems (as `buildingSkipCost`). */
export const finishUpgradeCost = buildingSkipCost;
/** Pay the gems and finish now (as `finishBuildingNow`). */
export const finishBuildingUpgrade = finishBuildingNow;

// H1 h1-039 (moved here in h1-040): the earned-progress rule for a save from before the switch (unlocks.ts calls it).
function grandfather(c: CompanyState): CompanyState {
  if (c.buildings || !buildingsOn()) return c;
  const rules = BUILDING_RULES;
  const level = Object.fromEntries(BUILDING_IDS.map(id => [id, 1])) as Record<BuildingId, number>;
  for (const f of FEATURE_UNLOCKS) {
    const b = rules.get(f.id);
    // The level follows what the old schedule opened: its rule met, or its memo read. A department open only because it
    // was used (`usedBefore`, e.g. a room upgraded before Room levels were taught) stays open at any level through
    // `isEarned`, so it does not lift its building (and open that level's other departments with it).
    if (b && (ruleMet(c, f.rule) || (Array.isArray(c.seen) && c.seen.includes(announceMark(f.id))))) level[b.building] = Math.max(level[b.building], b.level);
  }
  return { ...c, buildings: Object.fromEntries(BUILDING_IDS.map(id => [id, { level: level[id] }])) as BuildingsState };
}

/** H1 h1-035 (moved here in h1-040): GO's two building tasks (nextTask ranks them). */
function tasks(c: CompanyState, now: number): { done: Task | null; expand: Task | null } {
  let done: Task | null = null, expand: Task | null = null;
  const due = dueUpgrade(c, now);
  if (due) { const to = buildingUpgrading(c, due)!.to; const t = `Open the ${BUILDING_NAME[due]} Lv ${to}`; done = { id: `building-done:${due}`, text: t, title: t, why: 'The expansion is finished.', cost: 'Free', free: true, go: { apply: true }, apply: x => finishBuildingUpgrades(x, Date.now()), sub: 'Free', tier: 'claim' }; }
  const grow = bestExpansion(c, now);
  if (grow) {
    const t = `Expand the ${BUILDING_NAME[grow.id]} → Lv ${grow.next.level}: ${grow.next.title}`, id = grow.id, gold = `${abbreviate(grow.next.cost)} gold`; // h1-049: the level's BL2 name
    const min = Math.round(grow.next.timerMs / 60_000);
    expand = { id: `expand:${id}`, text: t, title: t, why: `${grow.next.opens}.`, cost: gold, free: false, go: { apply: true }, apply: x => { try { return startBuildingUpgrade(x, id, Date.now()); } catch { return x; } },
      sub: `${gold}${min > 0 ? ` · ${min >= 60 ? `${Math.round(min / 60)} h` : `${min} min`}` : ''}`, tier: 'upgrade' };
  }
  return { done, expand };
}

/** H1 h1-049: the BL2 done memo of the level that opens department `id` (null for a department no level opens). */
export function levelDoneMemo(id: FeatureId): string | null {
  const r = BUILDING_RULES.get(id);
  if (!r || r.level < 2) return null;
  return ROWS[r.building].find(l => l.level === r.level)?.done ?? null;
}
/** H1 h1-049: the levels that completed between `prev` and `next`, with their BL2 copy (for a level-done note when a
 *  level opens no department: Rare recruits, ladder classes, gear tiers…). In building order. */
export function levelsCompleted(prev: CompanyState, next: CompanyState): { building: BuildingId; level: number; title: string; done: string; opensDepartment: boolean }[] {
  const out: { building: BuildingId; level: number; title: string; done: string; opensDepartment: boolean }[] = [];
  for (const b of BUILDING_IDS) for (let lv = buildingLevel(prev, b) + 1; lv <= buildingLevel(next, b); lv++) {
    const r = ROWS[b].find(x => x.level === lv);
    if (r) out.push({ building: b, level: lv, title: r.title, done: r.done, opensDepartment: r.unlocks.length > 0 });
  }
  return out;
}

// H1 h1-040: loaded, the table opens the entry's hooks (unlock rules, names, the grandfather rule, GO's tasks).
/** H1 h1-054: a level's name (the Lv chip): the BL2 title for levels 2..5, the building's own name at level 1. */
export function levelTitle(id: BuildingId, level: number): string {
  if (level <= 1) return BUILDING_NAME[id];
  const rows = ROWS[id];
  return (rows.find(r => r.level === level) ?? rows[rows.length - 1]!).title;
}
registerBuildingsTable({ rules: BUILDING_RULES, name: BUILDING_NAME, grandfather, tasks, best: bestExpansion, start: startBuildingUpgrade, can: canUpgradeBuilding, next: nextBuildingLevel, cardLine: buildingCardLine, memo: levelDoneMemo, title: levelTitle });

// DEMO-1 (v0.36.5 merge): I2's registration of S3's Mixer gates (buildingGates.ts) moved here from V04App, so the table
// stays a lazy chunk (h1-040/043): the gates register when this module loads (main.tsx, while `buildingLevels` is on).
// Off: never loaded, and gateOpen stays true, as before.
registerBuildingGates({ on: buildingsOn, extra: buildingExtra });
