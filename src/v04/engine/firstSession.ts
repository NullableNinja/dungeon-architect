// v0.8 WP-03: the first session hooks (designer brief 2026-12-23, WP-03).
// Only a NEW company gets this: `newCompany(seed, now, { firstSession: true })` marks its first dungeon. Existing saves
// carry no marks, so none of it applies to them.
import type { CompanyState } from './company';
import type { DungeonState } from './dungeon';
import type { MonsterInstance } from './types';
import { boardLayout } from './board';
import { managerCost } from './data05';

export const FIRST_SESSION = {
  /** Boss alarm turns of a new company's first raid (12 turns, about 12 taps). */
  gates: [4, 8, 12] as [number, number, number],
  /** Tiles (inclusive) that must hold a Spikes trap. */
  trapTiles: [2, 5] as [number, number],
  /** The Interim Supervisor earns this share of a level-1 supervisor's gold and souls (no gems, no gear, no XP). */
  interimPct: 25,
} as const;

/**
 * v1.0 readiness #2 (docs/44 §6.7, the first hour's two quit points): a company that has never sold meets a softer raid 3
 * at Dungeons 1 and 2 (the Pocket Patrol and the Rival Interns), and raid 4 of Dungeon 2 (where the D2 wall moved when
 * raid 3 alone was softened): heroes there have `hpPct`% HP and `atkPct`% attack and magic. Every later raid and dungeon, every replay and division, and every company after its first buyout is unchanged.
 */
export interface SoftRaid { dungeon: number; raid: number; hpPct: number; atkPct: number }
// v0.31 hotfix 007: raid 1 of Dungeon 1 is the staged teaching win. Its heroes (already at the tutorial's 0.45) were
// still beaten by the Heart's starters on a final-boss coin flip: 6% of first raids lost on Auto and up to 43% by hand.
// At 40% HP / 50% attack no first raid was lost in 9,000 (1,500 seeds × Auto and five hand-play policies).
export const FIRST_COMPANY: { soft: SoftRaid[]; mercy: { dungeon: number; fromRaid: number; stepPct: number; maxPct: number } } = {
  soft: [{ dungeon: 1, raid: 1, hpPct: 40, atkPct: 50 }, { dungeon: 1, raid: 3, hpPct: 80, atkPct: 90 }, { dungeon: 2, raid: 3, hpPct: 80, atkPct: 90 }, { dungeon: 2, raid: 4, hpPct: 85, atkPct: 90 }],
  // H1 (20261226-claude-h1-012, the lead's ruling on D1's wall): mercy on a first company's D1 raids from raid 2 (the
  // Champion is raid 5). Each D1 raid lost so far takes `stepPct` off the next party's HP and attack, up to `maxPct`. A
  // player who keeps winning never meets it (D1's pacing target holds); the walkthrough keeps its own table (introSoft).
  mercy: { dungeon: 1, fromRaid: 2, stepPct: 10, maxPct: 40 },
};
/** v1.0 readiness #2: the softening raid `raidNo` of HQ dungeon n gets for this company (null = none). */
export const firstCompanySoft = (c: Pick<CompanyState, 'buyouts'> & Partial<Pick<CompanyState, 'dungeons'>>, n: number, raidNo: number, replay: boolean, hq: boolean): SoftRaid | null => {
  if (!hq || replay || (c.buyouts ?? 0) > 0) return null;
  const row = FIRST_COMPANY.soft.find(x => x.dungeon === n && x.raid === raidNo) ?? null;
  const m = FIRST_COMPANY.mercy;
  const lost = n === m.dungeon && raidNo >= m.fromRaid ? Math.max(0, Math.trunc(c.dungeons?.find(d => d.n === n)?.raidsLost ?? 0)) : 0;
  const ease = Math.min(m.maxPct, lost * m.stepPct);
  if (!ease) return row;
  const base = row ?? { dungeon: n, raid: raidNo, hpPct: 100, atkPct: 100 };
  return { ...base, hpPct: Math.round(base.hpPct * (100 - ease) / 100), atkPct: Math.round(base.atkPct * (100 - ease) / 100) };
};

/** The Interim Supervisor is a `manager` flagged `interim`; `since` is when it clocked in (absent until the app stamps it). */
export type ManagerState = { level: number; interim?: true; since?: number };
const managerOf = (d: DungeonState) => d.manager as ManagerState | null;
export const isInterim = (d: DungeonState): boolean => managerOf(d)?.interim === true;
/** True during a new company's very first raid of dungeon 1 (no raid won or lost there yet). */
export const firstRaidPending = (d: DungeonState): boolean => d.firstSession === true && d.raidsWon + d.raidsLost === 0;
/** Income multiplier for this dungeon's supervisor: 0.25 for the Interim Supervisor, else 1. */
export const interimMult = (d: DungeonState): number => (isInterim(d) ? FIRST_SESSION.interimPct / 100 : 1);
/** An interim supervisor that has not clocked in yet earns nothing (the app stamps the time on the next action). */
export const interimWaiting = (d: DungeonState): boolean => isInterim(d) && !Number.isFinite(managerOf(d)!.since);

/** Breadth-first route distance from START over the floor plan. */
function routeDistance(d: DungeonState): number[] {
  const layout = boardLayout(d.tiles.length, d.chords ?? 0, d.shape ?? 'ring');
  const dist = Array<number>(d.tiles.length).fill(Infinity);
  dist[0] = 0;
  const queue = [0];
  while (queue.length) {
    const at = queue.shift()!;
    for (const to of layout.links[at] ?? []) if (dist[to] === Infinity) { dist[to] = dist[at]! + 1; queue.push(to); }
  }
  return dist;
}

/**
 * Stage a new company's first dungeon: a Spikes trap on tiles 2–5 (moved there from elsewhere on the board, so the
 * tile counts stay the same), the starter Goblin Grunt in the minion room closest to START along the route, and the
 * other starters at the Dungeon Heart.
 */
export function stageFirstDungeon(d0: DungeonState, monsters: MonsterInstance[]): DungeonState {
  const tiles = d0.tiles.map(t => ({ ...t }));
  const [lo, hi] = FIRST_SESSION.trapTiles;
  let at = tiles.findIndex((t, i) => i >= lo && i <= hi && t.kind === 'trap');
  if (at < 0) {
    // Swap a trap from outside 2–5 with the first plain tile inside it (corridor first, never a minion room).
    const from = tiles.findIndex((t, i) => (i < lo || i > hi) && t.kind === 'trap');
    const inside = [...Array(hi - lo + 1).keys()].map(k => k + lo);
    const to = inside.find(i => tiles[i]!.kind === 'corridor') ?? inside.find(i => tiles[i]!.kind !== 'minion_room') ?? lo;
    if (from >= 0) [tiles[from], tiles[to]] = [tiles[to]!, tiles[from]!];
    else tiles[to] = { kind: 'trap', level: 1 };
    at = to;
  }
  tiles[at] = { ...tiles[at]!, kind: 'trap', trap: 'spikes', level: 1 };
  // Rooms follow their tiles.
  const rooms: Record<string, string[]> = {};
  tiles.forEach((t, i) => { if (t.kind === 'minion_room') rooms[String(i)] = []; });
  const dist = routeDistance({ ...d0, tiles });
  const nearest = Object.keys(rooms).map(Number).sort((a, b) => dist[a]! - dist[b]! || a - b)[0];
  const grunt = monsters.find(m => m.type === 'goblin_grunt');
  if (grunt && nearest !== undefined) rooms[String(nearest)] = [grunt.uid];
  const posted = grunt && nearest !== undefined ? grunt.uid : null;
  return { ...d0, tiles, rooms, bosses: { ...d0.bosses, final: monsters.map(m => m.uid).filter(uid => uid !== posted) }, firstSession: true };
}
/** The minion room closest to START along the route (the Grunt's post in a first session). */
export const firstRoomTile = (d: DungeonState): number | null => {
  const dist = routeDistance(d);
  const rooms = Object.keys(d.rooms).map(Number).sort((a, b) => dist[a]! - dist[b]! || a - b);
  return rooms[0] ?? null;
};

/**
 * Called by finishRaid for a dungeon staged by `stageFirstDungeon`. The first raid WON there hires the Interim
 * Supervisor (unless a supervisor is already on duty) and ends the first session; a loss changes nothing (later
 * raids use the normal alarm turns because `firstRaidPending` is over).
 */
export function afterFirstSessionRaid(c: CompanyState, n: number, won: boolean): CompanyState {
  const d = c.dungeons.find(x => x.n === n);
  if (!d || !d.firstSession || !won) return c;
  const { firstSession: _done, ...rest } = d;
  const next: DungeonState = rest.manager ? rest : { ...rest, manager: { level: 1, interim: true } as ManagerState };
  return { ...c, dungeons: c.dungeons.map(x => (x.n === n ? next : x)) };
}

/** Clock the Interim Supervisor in: from now on it accrues. Idempotent; the app calls it after every action. */
export function stampInterim(c: CompanyState, now: number): CompanyState {
  if (!Number.isFinite(now) || !c.dungeons.some(interimWaiting)) return c;
  return {
    ...c,
    dungeons: c.dungeons.map(d => (interimWaiting(d)
      ? { ...d, manager: { ...(d.manager as ManagerState), since: now }, lastClaim: now, staffAtClaim: Object.values(d.rooms).flat().concat(d.bosses.mini, d.bosses.mid, d.bosses.final).filter(uid => c.monsters.some(m => m.uid === uid)).length }
      : d)),
  };
}

/**
 * v0.31 hotfix 006: clock the Interim Supervisor in when the company is opened (load, restore, import), not on the next
 * tap. It was seated by an action no later than the last one on record (`lastActive`), so its clock starts there, which
 * never pays for time before the seat; with no activity on record (or one from the future) it starts now.
 */
export function clockInOnOpen(c: CompanyState, now: number): CompanyState {
  if (!Number.isFinite(now)) return c;
  const last = c.lastActive;
  return stampInterim(c, typeof last === 'number' && Number.isFinite(last) && last >= 0 && last <= now ? last : now);
}

/** "Make it permanent": what hiring this dungeon's supervisor costs (free while the Interim Supervisor holds the post). */
export const hireCost = (d: DungeonState): number => (isInterim(d) ? 0 : managerCost(d.n));
// end v0.8 WP-03
