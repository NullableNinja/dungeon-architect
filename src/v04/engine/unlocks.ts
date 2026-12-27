// v0.8 tiered feature rollout (docs/35_FEATURE_ROLLOUT.md; Tommy, 2026-12-23: "tier the rollout of features").
// A presentation layer only: it decides which departments the player SEES and is told about, never what the engine
// allows. No price, rate or rule changes here, and nothing new is required in a save. Announcements and the "Show all
// features" switch ride on fields that already exist (`seen`, `prefs`), and an older save keeps everything it used.
import type { CompanyState } from './company';
import { deepestCleared } from './buyout';
import { BUYOUT } from './data07'; // a leaf module: staffing and advice import this file inside an import cycle
import { UNLOCKS } from './data';
import { monsterText } from './content';
import { monsterRarity } from './recruit';
import { promotionTarget } from './roster';
import { talentsOwned } from './talents';
import { tempCount } from './dungeon';
import type { MonsterId, MonsterRarity } from './types';
import { BUILDING_IDS, BUILDING_NAME, BUILDING_RULES, buildingLevel, buildingsOn, type BuildingId, type BuildingsState } from './buildings'; // H1 h1-035 docs/92

export const FEATURE_IDS = [
  // The core loop: open from the first minute.
  'hire', 'stations', 'raids', 'auto_equip', 'supervisor',
  // Tiered.
  'traps', 'treasury', 'forge', 'incidents', 'red_tape', 'daily_briefing', 'temp_agency', 'strategy_board', 'contracts', 'stances', 'room_levels', 'remodel', 'directors',
  'merging', 'buyout', 'divisions', 'careers', 'item_audits', 'case_files',
  'board_meetings', // v1.0 R-061 (docs/50): Board Meeting envelopes, at the Dungeon 3 clear
  'site_visits', // v1 (docs/54): Competitor Analysis, at the 3rd win in Dungeon 4
  // v1.0 B7 (docs/43 C6): systems that were always usable but never explained. Their memo explains; nothing is gated.
  'board_shapes', 'branch_offices', 'staffing_board', 'town',
] as const;
export type FeatureId = typeof FEATURE_IDS[number];

export type UnlockRule =
  | { kind: 'always' }
  /** The deepest Headquarters dungeon cleared is at least `dungeon` (or the company reached `orRank`). */
  | { kind: 'cleared'; dungeon: number; orRank?: number }
  /** Raids run, won or lost. */
  | { kind: 'raids'; raids: number }
  /** The company owns `count` monsters of one type at one rank that a Merger could still promote. */
  | { kind: 'duplicates'; count: number }
  /** Investor Buyouts completed. */
  | { kind: 'buyouts'; buyouts: number }
  /** v0.10 R-011 (Decision 12): any item in the stockroom has reached `level` (the Forge cap: Item Audits go past it). */
  | { kind: 'item_level'; level: number }
  /** v0.10 R-011: `wins` raids won in Headquarters dungeon `dungeon` (a mid-dungeon beat), or that dungeon cleared. */
  | { kind: 'wins'; dungeon: number; wins: number }
  /** H1 h1-035 (docs/92): a Town building at `level` or above. With `buildingLevels` on it replaces the table features' rules. */
  | { kind: 'building'; building: BuildingId; level: number };

/** Where a department lives, for "Show me" (the app maps it to a tab and, on Gear, a section). */
export type FeatureWhere = 'home' | 'crew' | 'gear' | 'gear:forge' | 'gear:treasury' | 'hire' | 'company' | /** v1.0 B7: the Town street */ 'town';

export interface FeatureUnlock {
  id: FeatureId;
  /** The department's name on the card and the chip. */
  name: string;
  rule: UnlockRule;
  where: FeatureWhere;
  /** One line on why it matters now, for the "New department opened" card. */
  line: string;
  /**
   * v1.0 B7 (docs/43 C6): usable from the start (nothing waits for it); the rule only picks the moment its memo
   * explains it. Never shown as "Opens after …", and an older save files it silently (see `EXPLAIN_MARK`).
   */
  explainOnly?: true;
}

/**
 * The one ordered schedule. Order is the order a typical company meets them (and the order cards queue in); the merge
 * nudge has no fixed dungeon, so it sits where it usually lands (three of a kind around dungeons 4 and 5).
 */
export const FEATURE_UNLOCKS: readonly FeatureUnlock[] = [
  { id: 'hire', name: 'Hiring', rule: { kind: 'always' }, where: 'hire', line: 'Recruit monsters at the Monster Mixer.' },
  { id: 'stations', name: 'Staffing', rule: { kind: 'always' }, where: 'home', line: 'Post monsters in rooms and boss rooms.' },
  { id: 'raids', name: 'Raids', rule: { kind: 'always' }, where: 'home', line: 'Tap Defend and herd the party.' },
  { id: 'auto_equip', name: 'Gear', rule: { kind: 'always' }, where: 'gear', line: 'Loot goes straight onto your crew.' },
  { id: 'supervisor', name: 'Supervisors', rule: { kind: 'always' }, where: 'home', line: 'A cleared dungeon keeps earning.' },
  { id: 'traps', name: 'Trap building', rule: { kind: 'cleared', dungeon: 1 }, where: 'home',
    line: 'Empty corridors can hold traps now. Every hit softens a party before it reaches your bosses.' },
  { id: 'treasury', name: 'Treasury', rule: { kind: 'cleared', dungeon: 1 }, where: 'gear:treasury',
    line: 'Spare gold buys chests of gear. Handy when a dungeon starts hitting harder.' },
  // v0.9 (docs/38): the Forge opens with the Treasury at the Dungeon 1 clear (was Dungeon 2), for the WP-14 bones sink.
  { id: 'forge', name: 'The Forge', rule: { kind: 'cleared', dungeon: 1, orRank: UNLOCKS.blacksmith }, where: 'gear:forge',
    line: 'Bones from every raid now upgrade the gear your crew is wearing.' },
  // v0.10 battle controls (docs/40): a Workplace Incident every 5 battle turns, from Dungeon 2.
  { id: 'incidents', name: 'Workplace Incidents', rule: { kind: 'cleared', dungeon: 1 }, where: 'home',
    line: 'Fights get eventful: every 5 turns a Workplace Incident helps one side or the other, with a turn of warning.' },
  // v0.9 WP-02: Red Tape tokens bend a die roll by one (docs/38_V09_DECISIONS.md).
  { id: 'red_tape', name: 'Red Tape', rule: { kind: 'cleared', dungeon: 2 }, where: 'home',
    line: 'Paperwork bends the dice: spend a Red Tape token to move a roll one tile less or more.' },
  // v0.10 R-011 (Decision 12): Case Files open at the Dungeon 2 clear (was the first buyout), with NEW FILE arrivals.
  { id: 'case_files', name: 'Case Files', rule: { kind: 'cleared', dungeon: 2 }, where: 'company',
    line: 'Every hero you down is on file. Finish a page for a reward.' },
  { id: 'daily_briefing', name: 'Daily Briefing', rule: { kind: 'raids', raids: 10 }, where: 'home',
    line: 'Three small jobs a day, each with a reward. A nice reason to drop in.' },
  // v0.10 R-011 (MARCUS-10): Hiring Contracts open mid-Dungeon 3 (its 4th win), a beat in the long D2–D3 stretch.
  { id: 'contracts', name: 'Hiring Contracts', rule: { kind: 'wins', dungeon: 3, wins: 4 }, where: 'hire',
    line: 'Gems sign a Legendary monster, with a new type guaranteed before long.' },
  { id: 'temp_agency', name: 'Temp Agency', rule: { kind: 'cleared', dungeon: 3 }, where: 'home',
    line: 'More desks than monsters? Temps keep a dungeon running while you hire.' },
  { id: 'strategy_board', name: 'Strategy Board', rule: { kind: 'cleared', dungeon: 3 }, where: 'company',
    line: 'Souls buy permanent upgrades for traps, hiring, gold and skills.' },
  // v0.10 battle controls (docs/40): a stance per post, set in Manage or at the start of a fight.
  { id: 'stances', name: 'Battle stances', rule: { kind: 'cleared', dungeon: 3 }, where: 'home',
    line: 'Every post gets a stance: hold the line, go all-out, protect the boss or focus the healer. Set it in Manage.' },
  // v1.0 R-061 (Decision 10, docs/50): twice a day a sealed envelope on the HQ desk; it never expires.
  { id: 'board_meetings', name: 'Board Meetings', rule: { kind: 'cleared', dungeon: 3 }, where: 'company',
    line: 'Twice a day a sealed envelope from the Board waits on the HQ desk: one directive for your next 3 raids.' },
  // v0.10 R-011 (Decision 12, MARCUS-10): the Dungeon 4 bundle is split. The Board opens mid-Dungeon 4 (its 5th win,
  // with the three Lords beaten so far), room levels at the D4 clear, Remodel mid-Dungeon 5 (its 4th win).
  // v1 (docs/54 §7.1): Competitor Analysis at the 3rd win in Dungeon 4, when the Nemesis first visits ("Return the favour").
  { id: 'site_visits', name: 'Competitor Analysis', rule: { kind: 'wins', dungeon: 4, wins: 3 }, where: 'company',
    line: 'Head Office wants to know how the competition does it. Send a Case Files hero on a 30-day Site Visit.' },
  { id: 'directors', name: 'Board of Directors', rule: { kind: 'wins', dungeon: 4, wins: 5 }, where: 'company',
    line: 'The Lords you beat have joined your board. Seat one in a dungeon and it fights the final battle.' },
  { id: 'room_levels', name: 'Room levels', rule: { kind: 'cleared', dungeon: 4 }, where: 'home',
    line: 'Remodelling rooms pays off now: every room level makes the monsters posted there stronger.' },
  { id: 'merging', name: 'Mergers', rule: { kind: 'duplicates', count: 3 }, where: 'crew',
    line: 'Three of a kind at the same rank merge into one stronger, rarer employee.' },
  // v0.9 WP-12 (docs/38): the Franchise Builder. v0.10 R-011: mid-Dungeon 5 (its 4th win), after the Board.
  { id: 'remodel', name: 'Remodel', rule: { kind: 'wins', dungeon: 5, wins: 4 }, where: 'home',
    line: 'Redraw any dungeon between raids: move rooms and traps, spend permits, line tiles up for synergies.' },
  { id: 'buyout', name: 'Investor Buyout', rule: { kind: 'cleared', dungeon: BUYOUT.unlockDungeon }, where: 'company',
    line: 'Sell the company for shares: start over faster, for good. No rush.' },
  // v0.9 (docs/38): careers open at the Dungeon 5 clear (was the first buyout): monsters reach Lv 10 long before it.
  { id: 'careers', name: 'Careers', rule: { kind: 'cleared', dungeon: 5 }, where: 'crew',
    line: 'Monsters from level 10 pick a career path. Your veterans have been waiting: open one in Crew.' },
  // v0.10 R-011 (Decision 12, MARCUS-06): the three post-buyout departments open on the main track. A save that opened
  // them through a buyout keeps them (`item_level` and `wins` count as met after a buyout; announcements stay).
  { id: 'divisions', name: 'Divisions', rule: { kind: 'cleared', dungeon: 10 }, where: 'home',
    line: 'New divisions with their own boards open beside Headquarters.' },
  { id: 'item_audits', name: 'Item Audits', rule: { kind: 'item_level', level: 100 }, where: 'gear',
    line: 'Your first item has hit the Forge cap. Fight floors inside it for mastery that goes past level 100.' },  // v1.0 B7 (docs/43 C6): systems that were always usable but never explained. Kept last so the schedule order of the
  // departments that really open is unchanged; within its moment each shares the one memo with whatever opens then.
  // v1.0 B7 (docs/43 C6): Dungeon 2 is the first floor plan that is not the original ring (draft copy, narrative owner).
  { id: 'board_shapes', name: 'Floor plan shapes', rule: { kind: 'cleared', dungeon: 1 }, where: 'home', explainOnly: true,
    line: 'Dungeons come in shapes now. On a road the Heart waits at the end; on a loop the alarm calls the bosses.' },
  // v1.0 B7 (docs/43 C6): two cleared dungeons make two branches to run, and three floors of posts to arrange.
  { id: 'branch_offices', name: 'Branch Offices', rule: { kind: 'cleared', dungeon: 2 }, where: 'company', explainOnly: true,
    line: 'Two branches to run: level every supervisor from one desk, best value first.' },
  { id: 'staffing_board', name: 'Arrange posts', rule: { kind: 'cleared', dungeon: 2 }, where: 'home', explainOnly: true,
    line: 'Drag monsters onto posts, swap guards or bench them, and see the power change before you drop.' },
  // v1.0 B7 (docs/43 C6): the Town, explained once there is more on the street than the first three buildings.
  { id: 'town', name: 'The Town', rule: { kind: 'raids', raids: 10 }, where: 'town', explainOnly: true,
    line: 'Every building is a department. Red tags are free, ink tags are waiting, fenced lots open later.' },
];

export const featureUnlock = (id: FeatureId): FeatureUnlock => FEATURE_UNLOCKS.find(f => f.id === id)!;
/**
 * H1 h1-035 (docs/92): the rule in force. With `buildingLevels` on, a feature in the building table opens at its building
 * level (the old rule is ignored); every other feature, and everything with the switch off, keeps `f.rule`.
 */
export function ruleOf(id: FeatureId): UnlockRule {
  const f = featureUnlock(id);
  if (!buildingsOn()) return f.rule;
  const b = BUILDING_RULES.get(id);
  return b ? { kind: 'building', building: b.building, level: b.level } : f.rule;
}

const seenList = (c: CompanyState): readonly string[] => (Array.isArray(c.seen) ? c.seen : []);
const has = (c: CompanyState, id: string) => seenList(c).includes(id);
/** v0.9 WP-02: written to `seen` the first time a Red Tape nudge is spent (grandfathers the feature open). */
export const RED_TAPE_USED = 'red_tape:used';
/** Seen id of a department's "New department opened" card. */
export const announceMark = (id: FeatureId) => `unlock:${id}`;
/** Seen id written once the rollout has looked at a save (anything open by then opened silently). */
export const BASELINE_MARK = 'unlocks:baseline';

/** "Show all features" (Settings): every department visible, no cards. An optional pref; absent means off. */
export const showAllFeatures = (c: CompanyState): boolean => c.prefs?.showAllFeatures === true;
export function setShowAllFeatures(c: CompanyState, on: boolean): CompanyState {
  const { showAllFeatures: _old, ...rest } = c.prefs ?? { autoEquip: true };
  const next = { ...c, prefs: on ? { ...rest, showAllFeatures: true } : rest };
  // v0.8 review M-6: switching it off queues no flood of memos: whatever progress has opened by then counts as told.
  return on || !showAllFeatures(c) ? next : announceUnlocks(next, FEATURE_UNLOCKS.filter(f => f.rule.kind !== 'always' && isEarned(next, f.id)).map(f => f.id));
}

/** The deepest dungeon this company has ever cleared: a buyout resets the track, and only follows a D5 clear. */
export const everDeepest = (c: CompanyState) => Math.max(deepestCleared(c), (c.buyouts ?? 0) > 0 ? BUYOUT.unlockDungeon : 0);

/** The first type and rank with `count` monsters a Merger could still promote, or null. */
export function duplicateTrio(c: CompanyState, count = 3): { type: MonsterId; rarity: MonsterRarity } | null {
  const groups = new Map<string, number>();
  for (const m of c.monsters) {
    const rarity = monsterRarity(m);
    if (!promotionTarget(rarity, c)) continue; // v1 E8: c = the caps
    const key = `${m.type}|${rarity}`;
    const n = (groups.get(key) ?? 0) + 1;
    groups.set(key, n);
    if (n >= count) return { type: m.type, rarity };
  }
  return null;
}

/** Whether a rule is met. After a first buyout every pre-buyout rule counts as met (that company has seen D5). */
export function ruleMet(c: CompanyState, rule: UnlockRule): boolean {
  const postBuyout = (c.buyouts ?? 0) > 0;
  switch (rule.kind) {
    case 'always': return true;
    case 'cleared': return everDeepest(c) >= rule.dungeon || (rule.orRank !== undefined && c.rank >= rule.orRank);
    case 'raids': return postBuyout || (c.counters?.raids ?? 0) >= rule.raids;
    case 'duplicates': return postBuyout || duplicateTrio(c, rule.count) !== null;
    case 'buyouts': return (c.buyouts ?? 0) >= rule.buyouts;
    case 'item_level': return postBuyout || (c.inventory ?? []).some(i => (i?.level ?? 0) >= rule.level);
    case 'wins': return everDeepest(c) >= rule.dungeon || (hqTrack(c).find(d => d.n === rule.dungeon)?.raidsWon ?? 0) >= rule.wins;
    case 'building': return buildingLevel(c, rule.building) >= rule.level;
  }
}
/** v0.10: the Headquarters track, wherever the company is (a division keeps HQ parked in `divisions.hq`). */
const hqTrack = (c: CompanyState) => (!c.division || c.division === 'hq' ? c.dungeons : c.divisions?.hq ?? []);

/**
 * Grandfathering: a save that already USED a department keeps it open, whatever the schedule says. Every signal is a
 * field older saves already carry; the department's first-time explainer having been read also counts.
 */
export function usedBefore(c: CompanyState, id: FeatureId): boolean {
  const tiles = c.dungeons.flatMap(d => d.tiles);
  const stats = c.stats;
  switch (id) {
    case 'traps': return (stats?.upgrades ?? 0) > 0 || tiles.some(t => t.kind === 'trap' && t.level > 1);
    case 'treasury': return (c.chestsOpened ?? 0) > 0 || (stats?.chestsOpened ?? 0) > 0 || has(c, 'treasury');
    case 'forge': return c.inventory.some(i => i.level > 1 || (i.reforges ?? 0) > 0) || has(c, 'blacksmith');
    case 'daily_briefing': return !!c.daily && (c.daily.streak > 0 || !!c.daily.lastComplete || c.daily.claimed.some(Boolean)) || has(c, 'daily_briefing');
    case 'temp_agency': return c.dungeons.some(d => tempCount(d, c) > 0);
    case 'strategy_board': return talentsOwned(c) > 0 || has(c, 'strategy_board');
    case 'contracts': return (c.contractPity ?? 0) > 0 || (c.mythicPity ?? 0) > 0 || c.monsters.some(m => ['legendary', 'mythic'].includes(monsterRarity(m)));
    case 'room_levels': return tiles.some(t => t.kind === 'minion_room' && t.level > 1);
    // v0.9 WP-12: a floor plan was ever edited (the franchise record is written on the first edit), parked divisions included.
    case 'remodel': return [...c.dungeons, ...Object.values(c.divisions ?? {}).flatMap(list => list ?? [])].some(d => !!d.franchise);
    case 'directors': return c.dungeons.some(d => typeof d.director === 'string') || (c.directors ?? []).some(d => d.level > 1) || has(c, 'directors');
    case 'merging': return (stats?.merges ?? 0) > 0 || has(c, 'ranked_monsters');
    case 'buyout': return (c.buyouts ?? 0) > 0 || (c.shares ?? 0) > 0 || has(c, 'buyout');
    case 'divisions': return (c.buyouts ?? 0) > 0 || (!!c.division && c.division !== 'hq');
    case 'careers': return c.monsters.some(m => !!m.career || (m.renewals ?? 0) > 0) || has(c, 'careers');
    case 'item_audits': return (c.auditsRun ?? 0) > 0 || !!c.audit || c.inventory.some(i => (i.mastery ?? 0) > 0) || has(c, 'item_audits');
    case 'case_files': return (c.albumClaimed ?? []).length > 0 || has(c, 'case_files');
    // v0.9 WP-02: a raid already running with Red Tape, or a nudge ever spent (`seen` mark written by the engine).
    case 'red_tape': return c.raid?.redTape !== undefined || has(c, RED_TAPE_USED);
    // v0.10 battle controls: a raid already running with incidents; any post already given a stance.
    case 'incidents': return c.raid?.incidents !== undefined;
    case 'stances': return c.dungeons.some(d => Object.values(d.stances ?? {}).some(st => st !== 'balanced'));
    case 'board_meetings': return !!c.boardMeeting; // v1.0 R-061
    case 'site_visits': return !!c.siteVisit || !!c.siteVisits; // v1 docs/54
    default: return false;
  }
}

/** Opened by play: the schedule, grandfathering, or an announcement already made (so nothing ever closes again). */
export function isEarned(c: CompanyState, id: FeatureId): boolean {
  return ruleMet(c, ruleOf(id)) || usedBefore(c, id) || has(c, announceMark(id));
}
/**
 * H1 h1-039 (the lead's ruling, the earned-progress rule the ladder uses): a save with no `buildings` slice (any save
 * from before `buildingLevels`, a real player's once it ships) gets, per building, the lowest level that keeps every
 * department it opened under the old rules open. Nothing a player ever opened closes. Identity with the switch off,
 * or when the slice is there (a new company is created with it, at Lv 1).
 */
export function grandfatherBuildings(c: CompanyState): CompanyState {
  if (c.buildings || !buildingsOn()) return c;
  const level = Object.fromEntries(BUILDING_IDS.map(id => [id, 1])) as Record<BuildingId, number>;
  for (const f of FEATURE_UNLOCKS) {
    const b = BUILDING_RULES.get(f.id);
    // The level follows what the old schedule opened: its rule met, or its memo read. A department open only because it
    // was used (`usedBefore`, e.g. a room upgraded before Room levels were taught) stays open at any level through
    // `isEarned`, so it does not lift its building (and open that level's other departments with it).
    if (b && (ruleMet(c, f.rule) || has(c, announceMark(f.id)))) level[b.building] = Math.max(level[b.building], b.level);
  }
  return { ...c, buildings: Object.fromEntries(BUILDING_IDS.map(id => [id, { level: level[id] }])) as BuildingsState };
}
/**
 * Whether the player sees this department now (`showAllFeatures` opens everything). Presentation only: v0.9.2 R-051
 * (VERA-03) made "Show all features" view-only, so every engine rule reads `isEarned` instead (Red Tape, temps, Remodel).
 */
export function isUnlocked(c: CompanyState, id: FeatureId): boolean {
  return showAllFeatures(c) || isEarned(c, id);
}
/** v0.9.2 R-051: shown only because of "Show all features" (visible, but locked until the real schedule opens it). */
export const previewOnly = (c: CompanyState, id: FeatureId): boolean => showAllFeatures(c) && !isEarned(c, id);

/** Departments open in `next` that were not in `prev`, in schedule order (always-open ones never count). */
export function newlyUnlocked(prev: CompanyState, next: CompanyState): FeatureId[] {
  return FEATURE_UNLOCKS.filter(f => f.rule.kind !== 'always' && isEarned(next, f.id) && !isEarned(prev, f.id)).map(f => f.id);
}

/** Whether the rollout still has to look at this save (see `baselineUnlocks`). */
export const needsBaseline = (c: CompanyState) => !has(c, BASELINE_MARK);
/**
 * v1.0 B7 (docs/43 C6): written once the explain-only memos (`explainOnly`) have looked at this save. A save from
 * before them (it has the baseline but not this mark) files the ones already open silently, as the first baseline did:
 * a veteran is not handed a card about the Town. Until it is written those memos wait; every other memo is unaffected.
 */
export const EXPLAIN_MARK = 'unlocks:explain';
/** Whether the explain-only memos still have to look at this save. */
export const needsExplainBaseline = (c: CompanyState) => !has(c, EXPLAIN_MARK);
/** Whether the app should run `baselineUnlocks` on this save. */
export const needsAnyBaseline = (c: CompanyState) => needsBaseline(c) || needsExplainBaseline(c);
/**
 * The first time the rollout sees a save, whatever is already open opened silently: an existing company is not
 * buried under a stack of cards for departments it has used for weeks. A brand-new company has nothing open yet.
 * v1.0 B7: the same for the explain-only memos on a save that predates them (their marks go before `EXPLAIN_MARK`).
 */
export function baselineUnlocks(c: CompanyState): CompanyState {
  if (!needsAnyBaseline(c)) return c;
  const first = needsBaseline(c);
  const marks = FEATURE_UNLOCKS.filter(f => f.rule.kind !== 'always' && (first || f.explainOnly) && isEarned(c, f.id)).map(f => announceMark(f.id));
  return { ...c, seen: [...new Set([...seenList(c), ...marks, ...(first ? [BASELINE_MARK] : []), EXPLAIN_MARK])] };
}
/** Departments due a "New department opened" card, in schedule order. None while "Show all features" is on. */
export function pendingAnnouncements(c: CompanyState): FeatureId[] {
  if (showAllFeatures(c) || needsBaseline(c)) return [];
  const explainWait = needsExplainBaseline(c); // v1.0 B7
  return FEATURE_UNLOCKS.filter(f => f.rule.kind !== 'always' && !(explainWait && f.explainOnly) && isEarned(c, f.id) && !has(c, announceMark(f.id))).map(f => f.id);
}
/** True while `id`'s memo is still due: its first-time explainer waits, so the memo always comes first. */
export const announcementPending = (c: CompanyState, id: FeatureId) => pendingAnnouncements(c).includes(id);
/** Mark the cards for `ids` read (idempotent). */
export function announceUnlocks(c: CompanyState, ids: readonly FeatureId[]): CompanyState {
  const add = ids.map(announceMark).filter(m => !has(c, m));
  return add.length ? { ...c, seen: [...seenList(c), ...add] } : c;
}

/** The quiet chip text for a locked department ("Opens after Dungeon 3"). */
export function opensAtLabel(id: FeatureId): string {
  const rule = ruleOf(id);
  switch (rule.kind) {
    case 'building': return `Opens at ${BUILDING_NAME[rule.building]} Lv ${rule.level}`;
    case 'always': return 'Open';
    case 'cleared': return `Opens after Dungeon ${rule.dungeon}`;
    case 'raids': return `Opens after ${rule.raids} raids`;
    case 'duplicates': return `Opens with ${rule.count} of a kind`;
    case 'buyouts': return rule.buyouts === 1 ? 'Opens after your first buyout' : `Opens after ${rule.buyouts} buyouts`;
    case 'item_level': return `Opens with your first level ${rule.level} item`;
    case 'wins': return `Opens after ${rule.wins} wins in Dungeon ${rule.dungeon}`;
  }
}
/** The next department still closed among `ids` (schedule order), for one quiet "coming up" chip per screen. */
export function nextLocked(c: CompanyState, ids: readonly FeatureId[]): FeatureId | null {
  return FEATURE_UNLOCKS.find(f => ids.includes(f.id) && !f.explainOnly && !isUnlocked(c, f.id))?.id ?? null; // v1.0 B7: explain-only ones are open already
}
/** The merge nudge: which three monsters could merge now ("You have three Goblin Grunts at Common"). */
export function mergeNudge(c: CompanyState): string | null {
  const trio = duplicateTrio(c);
  if (!trio) return null;
  const rarity = trio.rarity.charAt(0).toUpperCase() + trio.rarity.slice(1);
  return `You have three ${rarity} ${monsterText(trio.type).name}s. Open one in Crew and merge the other two into it.`;
}
