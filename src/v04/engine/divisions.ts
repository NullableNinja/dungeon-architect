import { createRng } from '../../engine/rng';
import { boardHit } from './data05'; // v0.10 R-006
import { isEarned, opensAtLabel } from './unlocks'; // v0.10 R-011
import { capacity, fitTemps, newDungeon, shapeFor, postOf, type BoardTile, type DungeonState, type Post } from './dungeon';
import { generateRaidParty, type Hero } from './heroes';
import { BOSS_GATES, DIVISION_TILE_IDS, type DivisionTileId, type TileId } from './types';
import type { CompanyState } from './company';
import type { RaidState } from './raid';
import { DIVISION_IDS, DIVISION_TEXT, type DivisionId } from './divisionsText';
import { divisionName } from './content07'; // v0.7 text: divisions.json names over the placeholders

export { DIVISION_IDS, DIVISION_TEXT, type DivisionId };

/**
 * v0.7b Expansion Divisions (design v0.7 §9). A Division is a parallel dungeon track that shares the crew, gear,
 * Directors and currencies with Headquarters.
 *
 * Model: `company.dungeons` is always the ACTIVE division's track, so every existing caller (dungeonOf, station,
 * raids, managers, the Home screen) keeps working unchanged. The other divisions' tracks are parked in
 * `company.divisions`; `company.division` names the active one (absent = 'hq', so old saves load into Headquarters).
 * Switching swaps the lists and is refused during a raid. A monster (and a Director) holds one post across ALL
 * divisions: stationing strips it from parked tracks, and a switch clears any stale double posting.
 */
export type BranchId = Exclude<DivisionId, 'hq'>;

/** Tuning (Claude calls, to be checked by the simulator). */
export const DIVISIONS: Record<BranchId, { difficultyOffset: number; tiles: Partial<Record<DivisionTileId, number>> }> = {
  // Party strength of division dungeon n = Headquarters dungeon n + offset (gold pot and hero gear follow it too).
  postal: { difficultyOffset: 1, tiles: { dead_letter: 2, sorting: 2 } },
  kitchen: { difficultyOffset: 2, tiles: { grill: 2, walk_in: 2 } },
};
/** One more of each division tile for every `extraTileEvery` tiles a board has beyond the 24-tile base. */
export const DIVISION_BOARD = { extraTileEvery: 8, baseSize: 24 } as const;
/** Parcels a postal party carries: base, +1 every `every` dungeons, capped; replays of a cleared dungeon carry `replay`. */
export const PARCELS = { base: 3, every: 3, max: 6, replay: 1, gemsEach: 1 } as const;
/** Hell's Kitchen heat: +perTurn every turn of the raid (skipped turns too); at `max` every battle starts in Overtime. */
export const HEAT = { perTurn: 5, max: 100 } as const;
/** Grill: every standing hero loses this percent of max HP (never below 1 HP) and carries burn into the next fight. */
export const GRILL = { scorchPct: 5 } as const;
/** Tiles that cost the party its next turn. */
export type SkipTile = Extract<DivisionTileId, 'sorting' | 'walk_in'>;
const SKIP_TILES: readonly SkipTile[] = ['sorting', 'walk_in'];

const fail = (message: string): never => { throw new Error(message); };
const isDivision = (id: unknown): id is DivisionId => typeof id === 'string' && (DIVISION_IDS as readonly string[]).includes(id);
export const isDivisionTile = (kind: TileId): kind is DivisionTileId => (DIVISION_TILE_IDS as readonly string[]).includes(kind);

// ---------- reading ----------
export const activeDivision = (c: Pick<CompanyState, 'division'>): DivisionId => (isDivision(c.division) ? c.division : 'hq');
/** v0.10 R-011 (Decision 12): Divisions open at the Dungeon 10 clear (was the first buyout), by the rollout's own rule. */
export const divisionsUnlocked = (c: CompanyState) => isEarned(c, 'divisions');
/** A division's dungeon track (the active one is `company.dungeons`); empty if it was never opened. */
export const divisionDungeons = (c: CompanyState, id: DivisionId): DungeonState[] => (id === activeDivision(c) ? c.dungeons : c.divisions?.[id] ?? []);
export const hqDungeons = (c: CompanyState) => divisionDungeons(c, 'hq');
/** Why switching to `id` is refused right now, or null. */
export function divisionBlock(c: CompanyState, id: DivisionId): string | null {
  if (!isDivision(id)) return 'Unknown division.';
  if (id !== 'hq' && !divisionsUnlocked(c)) return `${opensAtLabel('divisions')}.`;
  if (id === activeDivision(c)) return null;
  if (c.raid) return 'Finish the raid in progress first.';
  return null;
}
/** Where a monster is posted across every division (Crew screens: `postOf` only sees the active division). */
export function divisionPostOf(c: CompanyState, uid: string): { division: DivisionId; n: number; post: Post } | null {
  const here = postOf(c, uid);
  if (here) return { division: activeDivision(c), ...here };
  for (const id of DIVISION_IDS) {
    if (id === activeDivision(c)) continue;
    const at = postOf({ ...c, dungeons: c.divisions?.[id] ?? [] }, uid);
    if (at) return { division: id, ...at };
  }
  return null;
}
/** Switcher tabs: name, lock reason, opened dungeons and deepest cleared per division. */
export function divisionTabs(c: CompanyState): { id: DivisionId; name: string; short: string; active: boolean; block: string | null; opened: number; cleared: number }[] {
  return DIVISION_IDS.map(id => {
    const list = divisionDungeons(c, id);
    return { id, name: divisionName(id), short: DIVISION_TEXT[id].short, active: id === activeDivision(c), block: divisionBlock(c, id),
      opened: list.length, cleared: list.reduce((n, d) => (d.cleared ? Math.max(n, d.n) : n), 0) };
  });
}

// ---------- boards ----------
/** Tiles converted for the division tiles, most expendable first; each keeps at least `keep` of its kind. */
const SOURCES: { kind: TileId; keep: number }[] = [
  { kind: 'corridor', keep: 0 }, { kind: 'memo', keep: 1 }, { kind: 'card_shrine', keep: 1 }, { kind: 'build', keep: 1 }, { kind: 'shrine', keep: 1 }, { kind: 'campfire', keep: 1 },
];
/**
 * Dungeon n of a division: the Headquarters generator (own seed), then the division tiles replace corridors first, then
 * spare memos, card shrines, build sites, shrines and campfires. Minion rooms, traps, vaults and START never move.
 */
export function newDivisionDungeon(seed: string, division: DivisionId, n: number, now = 0): DungeonState {
  if (division === 'hq') return newDungeon(seed, n, now);
  if (!isDivision(division)) fail('Unknown division.');
  const base = newDungeon(`${seed}:${division}`, n, now, shapeFor(n, division)); // v0.12: the division's own board shape
  const extra = Math.max(0, Math.floor((base.tiles.length - DIVISION_BOARD.baseSize) / DIVISION_BOARD.extraTileEvery));
  const want = (Object.entries(DIVISIONS[division].tiles) as [DivisionTileId, number][]).flatMap(([kind, count]) => Array<DivisionTileId>(count + extra).fill(kind));
  const rng = createRng(seed, `v07b-division:${division}:${n}`);
  const tiles: BoardTile[] = base.tiles.map(t => ({ ...t }));
  for (const kind of want) {
    for (const source of SOURCES) {
      const at = tiles.map((t, i) => (i > 0 && t.kind === source.kind ? i : -1)).filter(i => i >= 0);
      if (at.length <= source.keep) continue;
      tiles[at[Math.floor(rng.nextFloat() * at.length)]!] = { kind, level: 1 };
      break;
    }
  }
  return { ...base, tiles };
}

// ---------- switching ----------
/** Clear posts in `list` that are unknown monsters or held elsewhere, and Director chairs held elsewhere. */
function sanitize(c: CompanyState, list: DungeonState[], others: DungeonState[]): DungeonState[] {
  const owned = new Set(c.monsters.map(m => m.uid));
  const taken = new Set(others.flatMap(d => [...Object.values(d.rooms).flat(), ...BOSS_GATES.flatMap(g => d.bosses[g])]));
  const chairs = new Set(others.map(d => d.director).filter((x): x is string => typeof x === 'string'));
  const ok = (uid: string) => owned.has(uid) && !taken.has(uid);
  return list.map(d => {
    const fixed: DungeonState = { ...d, rooms: Object.fromEntries(Object.entries(d.rooms).map(([k, v]) => [k, v.filter(ok)])),
      bosses: { mini: d.bosses.mini.filter(ok), mid: d.bosses.mid.filter(ok), final: d.bosses.final.filter(ok) } };
    if (fixed.director !== undefined && chairs.has(fixed.director)) { const { director: _held, ...rest } = fixed; return rest; }
    return fixed;
  });
}
/** Make `id` the active division: its track becomes `company.dungeons` (opening dungeon 1 the first time). */
export function switchDivision(c: CompanyState, id: DivisionId, now = 0): CompanyState {
  const block = divisionBlock(c, id); if (block) fail(block);
  const from = activeDivision(c);
  if (id === from) return c;
  const parked: Partial<Record<DivisionId, DungeonState[]>> = { ...(c.divisions ?? {}), [from]: c.dungeons };
  delete parked[id];
  const stored = c.divisions?.[id];
  const incoming = stored?.length ? stored : [newDivisionDungeon(c.seed, id, 1, now)];
  const others = Object.values(parked).flat();
  // Rex fuzz F1: a track coming back keeps only the temps its desks still have room for.
  return { ...c, division: id, dungeons: sanitize(c, incoming, others).map(d => fitTemps(d, c)), divisions: parked };
}

// ---------- raids ----------
export const difficultyOf = (division: DivisionId, n: number) => n + (division === 'hq' ? 0 : DIVISIONS[division].difficultyOffset);
export const parcelsFor = (n: number, replay: boolean) => (replay ? PARCELS.replay : Math.min(PARCELS.max, PARCELS.base + Math.floor((n - 1) / PARCELS.every)));
/**
 * A division raid's party: generated (never Headquarters' story parties or champions, which belong to HQ canon) at
 * the division's difficulty. A raid slot that has not been won yet always brings the same party, as in HQ.
 */
export function divisionParty(c: CompanyState, division: BranchId, n: number, raidNo: number, total: number, replay: boolean, raidSeed: string) {
  return generateRaidParty(replay ? raidSeed : `${c.seed}:${division}:d${n}`, difficultyOf(division, n), raidNo, total, true, raidSeed); // v0.8 X-02: gear by attempt
}
/** Per-raid division state for a new raid in the active division (nothing for Headquarters). */
export function divisionRaidFields(division: DivisionId, n: number, replay: boolean): Partial<RaidState> {
  if (division === 'postal') return { division, parcels: parcelsFor(n, replay), parcelsStolen: 0 };
  if (division === 'kitchen') return { division, heat: 0 };
  return {};
}
/** The start of every raid turn: Hell's Kitchen heats up. */
export const heatTick = (r: RaidState): RaidState => (r.division === 'kitchen' ? { ...r, heat: Math.min(HEAT.max, (r.heat ?? 0) + HEAT.perTurn) } : r);
/** Battle mods from the division: a full-heat kitchen starts every fight in Overtime. */
export const divisionBattleMods = (r: RaidState): { overtimeFrom?: number } => (r.division === 'kitchen' && (r.heat ?? 0) >= HEAT.max ? { overtimeFrom: 0 } : {});
export const SKIP_TEXT: Record<SkipTile, string> = {
  sorting: 'The party is still queueing at the Sorting Office. Turn lost.',
  walk_in: 'The party is frozen solid in the walk-in. Turn lost.',
};
/** Land on a division tile: the raid after the tile's effect and the log line. */
export function divisionLanding(r: RaidState, kind: DivisionTileId): { raid: RaidState; text: string } {
  switch (kind) {
    case 'sorting':
      return { raid: { ...r, skipTurn: 'sorting' }, text: 'Sorting Office! Every parcel needs a stamp. The party loses its next turn.' };
    case 'walk_in':
      return { raid: { ...r, skipTurn: 'walk_in' }, text: 'Walk-in Freezer! The door slams shut. The party is frozen and skips its next turn.' };
    case 'dead_letter': {
      const parcels = r.parcels ?? 0;
      if (parcels <= 0) return { raid: r, text: 'Dead Letter Office. The party has no parcels left to lose.' };
      const stolen = (r.parcelsStolen ?? 0) + 1;
      return { raid: { ...r, parcels: parcels - 1, parcelsStolen: stolen },
        text: `Dead Letter Office! Your crew marks a parcel undeliverable and keeps it (${stolen} stolen, ${stolen * PARCELS.gemsEach} gem${stolen * PARCELS.gemsEach === 1 ? '' : 's'} at raid end once your crew fights them).` };
    }
    case 'grill': {
      const heroes = r.heroes.map((h): Hero => {
        if (h.hp <= 0) return h;
        const hp = Math.max(1, boardHit(h.hp, h.maxHp, Math.max(1, Math.round(h.maxHp * GRILL.scorchPct / 100)), r.dungeon)); // v0.10 R-006 (never below 1 HP, as before)
        return { ...h, hp, pending: h.pending.includes('burn') ? h.pending : [...h.pending, 'burn'] };
      });
      return { raid: { ...r, heroes }, text: 'Grill Station! The party gets seared and keeps smouldering into the next fight.' };
    }
  }
}
/**
 * Gems the stolen parcels pay when the raid ends. v0.8 exploit fix X-01: only once your crew has fought the party, and
 * never on a Leave (a lone Heart guard herding parties past Dead Letter Offices and leaving pays nothing).
 */
export const parcelGems = (r: Pick<RaidState, 'parcelsStolen'> & Partial<Pick<RaidState, 'fought'>>, abandoned = false) =>
  abandoned || !(r.fought?.length) ? 0 : Math.max(0, Math.floor(r.parcelsStolen ?? 0)) * PARCELS.gemsEach;

// ---------- buyout ----------
/** Investor Buyout: every division track restarts (opened again from dungeon 1 on the next visit) and the company returns to HQ. */
export const divisionsAfterBuyout = (c: Pick<CompanyState, 'division' | 'divisions'>): Partial<Pick<CompanyState, 'division' | 'divisions'>> =>
  (c.division !== undefined || c.divisions !== undefined ? { division: 'hq', divisions: {} } : {});

// ---------- save repair ----------
const whole = (n: unknown, max = Number.MAX_SAFE_INTEGER) => (typeof n === 'number' && Number.isFinite(n) ? Math.min(max, Math.max(0, Math.floor(n))) : 0);
const dungeonShaped = (d: unknown): d is DungeonState => {
  const x = d as DungeonState;
  return !!x && typeof x === 'object' && Number.isInteger(x.n) && x.n >= 1 && Array.isArray(x.tiles) && x.tiles.length > 0 && x.tiles.every(t => t && typeof t.kind === 'string');
};
/**
 * Called at the end of save repair (after the active track is repaired). Absent fields stay absent (old saves load into
 * Headquarters); a bad `division` is dropped; parked tracks are rebuilt safely (unknown or doubly posted monsters
 * removed, slots capped, Director chairs unique across divisions); division raid fields are clamped.
 */
export function repairDivisions(c: CompanyState): CompanyState {
  let next: CompanyState = c;
  if (c.division !== undefined && !isDivision(c.division)) { const { division: _bad, ...rest } = next; next = rest; }
  const active = activeDivision(next);
  if (next.divisions !== undefined) {
    const raw = next.divisions as unknown;
    const owned = new Set(next.monsters.map(m => m.uid));
    const seen = new Set(next.dungeons.flatMap(d => [...Object.values(d.rooms).flat(), ...BOSS_GATES.flatMap(g => d.bosses[g])]));
    const chairs = new Set(next.dungeons.map(d => d.director).filter((x): x is string => typeof x === 'string'));
    const joined = new Set<string>((next.directors ?? []).map(d => d.id));
    const slotsFor = { rank: next.rank, talents: next.talents };
    const keep = (uids: unknown) => (Array.isArray(uids) ? uids : []).filter((uid): uid is string => typeof uid === 'string' && owned.has(uid) && !seen.has(uid) && (seen.add(uid), true));
    const parked: Partial<Record<DivisionId, DungeonState[]>> = {};
    if (raw && typeof raw === 'object' && !Array.isArray(raw)) for (const id of DIVISION_IDS) {
      const list = (raw as Record<string, unknown>)[id];
      if (id === active || !Array.isArray(list) || !list.length || !list.every(dungeonShaped)) continue;
      parked[id] = list.map(d => {
        const { director, ...rest } = d;
        const fixed: DungeonState = { ...rest, bosses: { mini: [], mid: [], final: [] }, rooms: {}, lastClaim: Number.isFinite(d.lastClaim) && d.lastClaim >= 0 ? d.lastClaim : 0 };
        for (const gate of BOSS_GATES) fixed.bosses[gate] = keep(d.bosses?.[gate]).slice(0, capacity(fixed, { kind: 'boss', gate }, slotsFor));
        d.tiles.forEach((t, i) => { if (t.kind === 'minion_room') fixed.rooms[String(i)] = keep(d.rooms?.[String(i)]).slice(0, capacity(fixed, { kind: 'room', tile: i }, slotsFor)); });
        if (fixed.itemDust !== undefined) fixed.itemDust = Number.isFinite(fixed.itemDust) && fixed.itemDust >= 0 ? Math.min(0.999999, fixed.itemDust) : 0; // v0.9.2 R-003
        if (fixed.clockDebtMs !== undefined && !(Number.isFinite(fixed.clockDebtMs) && fixed.clockDebtMs > 0)) delete fixed.clockDebtMs; // v0.8 X-08
        if (fixed.clockForfeitMs !== undefined && !(Number.isFinite(fixed.clockForfeitMs) && fixed.clockForfeitMs > 0)) delete fixed.clockForfeitMs; // v0.8 review M-1
        if (typeof director === 'string' && joined.has(director) && !chairs.has(director)) { chairs.add(director); fixed.director = director; }
        return fitTemps(fixed, slotsFor); // Rex fuzz F1: temps fit the desks left free
      });
    }
    next = { ...next, divisions: parked };
  }
  const r = next.raid;
  if (r && (r.division !== undefined || r.parcels !== undefined || r.parcelsStolen !== undefined || r.heat !== undefined || r.skipTurn !== undefined)) {
    if (r.division !== undefined && r.division !== active) return { ...next, raid: null };
    const { skipTurn, parcels, parcelsStolen, heat, ...rest } = r;
    next = { ...next, raid: {
      ...rest,
      ...(parcels !== undefined ? { parcels: whole(parcels, PARCELS.max) } : {}),
      ...(parcelsStolen !== undefined ? { parcelsStolen: whole(parcelsStolen, PARCELS.max) } : {}),
      ...(heat !== undefined ? { heat: whole(heat, HEAT.max) } : {}),
      ...(skipTurn === null || (SKIP_TILES as readonly unknown[]).includes(skipTurn) ? { skipTurn } : {}),
    } };
  }
  return next;
}
