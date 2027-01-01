/**
 * Economy v2 option C selectors (doc 78 E1b; doc 70; Tommy 2026-12-26). FROZEN CONTRACT: other streams code against
 * the four selectors and their result types below. Fields may be ADDED; none is renamed, retyped or removed without
 * the E1b owner telling I2 and the lead first.
 *
 *   levelCost(state, track, id, level)  the list gold price of reaching `level` on one track item
 *   softWall(state, track, id)          where that item stands against its dungeon's soft wall
 *   readyForNext(state)                 the smart "Ready for Dungeon N" prompt
 *   partnersEstimate(state)             the always-on partners chip and the live "sell now" estimate
 *
 * All four are pure: no state is written, no rng moves, no clock is read, and every number is finite.
 *
 * **Tracks and ids.** One curve is shared by six tracks. `id` names the item on the track:
 *   - `rank`:    a training attribute, a CoreId (`'str'` …); home = the frontier dungeon;
 *   - `trap`:    a board tile, `'<dungeon n>:<tile index>'` (rooms and traps); home = that dungeon;
 *   - `crew`:    a monster uid; home = the dungeon it is posted in, else the frontier;
 *   - `gear`:    an item uid; home = the frontier dungeon;
 *   - `branch`:  a Branch Office (supervisor), `'<dungeon n>'`; home = that dungeon;
 *   - `remodel`: a dungeon's floor plan, `'<dungeon n>'`; home = that dungeon.
 * An id that names nothing falls back to the frontier dungeon at level 1 (never a throw).
 *
 * **Levels.** `level` is the level being bought: `levelCost(…, 7)` is the price to go from 6 to 7. Level 1 is free.
 *
 * **The switch.** `ECON_V2.enabled` reads `featureOn('econV2')`. `levelCost` is always the game's own list price, so the
 * screens and these selectors never disagree: switch off it is today's price exactly, and switch on it is v2's (today's
 * Dungeon 1 price × the dungeon's magnitude step, with the soft wall on room and trap levels). It is 0 where no level
 * is sold for gold (crew levels come from XP; Remodel has no level). "List price" is before Strategy Board, career and
 * talent discounts, which the room's existing price functions apply on top. `curvePrice` is the abstract design
 * curve (Tommy's bands), kept for the guards.
 */
import { ECON_V2, decades } from './econV2';
import type { CompanyState } from './company';
import type { DungeonState } from './dungeon';
import { finiteCap } from './finite';
import { attributeCost, gearLevelCost } from './economy';
import { managerLevelCost, raidPot, upgradeCost } from './data05';
import { deepestCleared, newMarketLine, partnerRules } from './buyout';
import { boardScore, REMODEL_CHECK } from './remodel';
import { autoStaff, bringStars } from './staffing';
import { dungeonOf, emptyDesks } from './dungeon'; // H1 h1-047
import { hireUnplaced, tavernRarities } from './actions'; // H1 h1-047: the Ready read's affordable hires
import { hireCostFor } from './roster';
import { partnersView } from './partners';
import { CORES, type CoreId } from './types';

// ---------------------------------------------------------------- the contract

export type Track = 'rank' | 'trap' | 'crew' | 'gear' | 'branch' | 'remodel';
export const TRACKS: readonly Track[] = ['rank', 'trap', 'crew', 'gear', 'branch', 'remodel'];

/** Where one track item stands against its home dungeon's soft wall. */
export interface SoftWall {
  track: Track;
  id: string;
  /** The dungeon whose magnitude prices this item. */
  home: number;
  /** The item's level now (0 when the id names nothing yet, e.g. an empty branch). */
  level: number;
  /**
   * The soft-wall level (switch on, option D): the first level costing more than `wallHours` of raid income
   * (`raidsPerHour` raid-1 wins); about level 40 in every dungeon. Switch off, or a track with no gold price: `par`.
   * Levelling past it never stops, at the same ×1.10 a level.
   */
  wallLevel: number;
  /** `below` the wall, `near` it (from `nearAt` of the wall level), at or `past` it. */
  state: 'below' | 'near' | 'past';
  /** level ÷ wallLevel: 0…1 below the wall, over 1 past it. For a bar; clamp in the UI. */
  progress: number;
  /** The list price of the next level. */
  nextCost: number;
  /** nextCost ÷ the price of level 1 in the next dungeon: at or over 1, the gold is worth more one dungeon on. */
  vsNextDungeon: number;
  /** The dungeon to move on to when `state` is `past` (null below the wall, or when there is no next dungeon yet). */
  moveOn: number | null;
  /** Hours of raid income the next level costs (0 where there is no gold price). */
  hours: number;
  /**
   * The soft-wall line for the level button, '' when none: past the price wall with the next dungeon open, "Each level
   * now takes ~1 h · Dungeon 5 pays ×1,000"; past it before the next dungeon is open, "Each level now takes ~25 min ·
   * clear this dungeon to reach ×1,000"; or, whenever readyForNext is ready, "Dungeon 5 pays ×1,000 — time to move on".
   */
  line: string;
}

/** The smart "Ready for Dungeon N" prompt. */
export interface ReadyForNext {
  /** Show the prompt. */
  ready: boolean;
  /** The dungeon the prompt points to (null when there is none to point to). */
  next: number | null;
  /**
   * `locked`: no dungeon cleared yet, the next one is not open, or the player has already raided it (no prompt); `building`: the next dungeon's read is under
   * `readyRead`, keep levelling; `ready`: a full-raid scratch read of the next dungeon wins `readyRead` (60%) or more.
   */
  reason: 'locked' | 'building' | 'ready';
  /** 0…1: the read ÷ readyRead, for a bar. */
  progress: number;
  /** The scratch read: share of 16 scratch raids of the next dungeon's next party won (null when locked). */
  read: number | null;
  /** Frontier items at or past the wall, and items counted. */
  atWall: number;
  counted: number;
  /** One line for the prompt or the building state, in LANGUAGE.md v2 voice; '' when locked. */
  text: string;
}

/** The partners chip and the live "sell now" estimate. */
export interface PartnersEstimate {
  /** Partners held now. */
  held: number;
  /** Partners a sale would bring now (0 before the unlock). */
  offer: number;
  /** Multipliers on gold, XP and monster stats now and after selling now. */
  multNow: number;
  multAfter: number;
  /** +% the sale adds over what is held now. */
  gainPct: number;
  /** The sale at least doubles the partners' bonus (v2's "good time to sell" moment). Off: today's +25% advice. */
  worthIt: boolean;
  /** The dungeon investors open at, and whether they are open. */
  unlockDungeon: number;
  unlocked: boolean;
  /** The first deeper dungeon where the offer doubles the bonus (null when it already does, or none within 60). */
  worthItAt: number | null;
  /** Header and wallet chip: "Partners 34 · +102%", "Partners 0 · offer +34", "Investors: D5". */
  chip: string;
  /** The estimate line: "Sell now: +34 partners → +102% on all gold, XP and monster stats (×2.02)". */
  sellNow: string;
  /** For the Buyout ceremony: "The new market: prices and pay now scale by dungeon." when this sale moves the company onto economy v2; '' otherwise. */
  newMarket: string;
}

// ---------------------------------------------------------------- the curve

const C = () => ECON_V2.curve;
const int = (x: unknown, d = 1) => (typeof x === 'number' && Number.isFinite(x) ? Math.floor(x) : d);

export { decades, magStep } from './econV2';
/** Dungeon n's magnitude (v2): the price of a weight-1 level 1 there. */
export const magnitude = (n: number) => finiteCap(10 ** decades(n));

/** The one curve (v2): the list price of level `level` of a `track` item at home dungeon `home`. */
export function curvePrice(track: Track, home: number, level: number): number {
  const c = C(), L = int(level);
  if (L <= 1) return 0;
  const steps = L - 1, below = Math.min(steps, c.par - 1), past = Math.max(0, steps - (c.par - 1));
  const w = c.weight[track] ?? 1;
  // In log space, so a deep dungeon's past-wall price is capped, never Infinity.
  const log10 = decades(home) + Math.log10(w) + below * Math.log10(c.levelGrowth) + past * Math.log10(c.levelGrowth * c.wallGrowth);
  return Math.round(finiteCap(10 ** Math.min(300, log10)));
}

// ---------------------------------------------------------------- reading the state

const frontier = (s: CompanyState) => Math.max(1, s.dungeons.at(-1)?.n ?? 1);
const dungeonN = (s: CompanyState, n: number): DungeonState | undefined => s.dungeons.find(d => d.n === n);
const postedIn = (s: CompanyState, uid: string) =>
  s.dungeons.find(d => Object.values(d.rooms).some(l => l.includes(uid)) || Object.values(d.bosses).some(l => l.includes(uid)))?.n;

interface Item { home: number; level: number; kind?: 'minion_room' | 'trap'; rarity?: Parameters<typeof gearLevelCost>[1] }

/** The item an id names, its home dungeon and level (unknown ids: the frontier at level 0). */
function item(s: CompanyState, track: Track, id: string): Item {
  const f = frontier(s), none: Item = { home: f, level: 0 };
  switch (track) {
    case 'rank': return CORES.includes(id as CoreId) ? { home: f, level: s.attributes[id as CoreId] ?? 1 } : none;
    case 'trap': {
      const [ns, is] = id.split(':'); const n = int(Number(ns), 0), d = dungeonN(s, n), t = d?.tiles[int(Number(is), -1)];
      return d && t && (t.kind === 'trap' || t.kind === 'minion_room') ? { home: n, level: t.level, kind: t.kind } : none;
    }
    case 'crew': { const m = s.monsters.find(x => x.uid === id); return m ? { home: postedIn(s, id) ?? f, level: m.level } : none; }
    case 'gear': { const g = s.inventory.find(x => x.uid === id); return g ? { home: f, level: g.level, rarity: g.rarity } : none; }
    case 'branch': { const n = int(Number(id), 0), d = dungeonN(s, n); return d ? { home: n, level: d.manager?.level ?? 0 } : none; }
    case 'remodel': { const n = int(Number(id), 0), d = dungeonN(s, n); return d ? { home: n, level: 1 } : none; }
  }
}

// ---------------------------------------------------------------- the four selectors

/** Today's (or, switch on, v2's) list price of level L of an item at home dungeon `home`; 0 where no gold price exists. */
function listPrice(state: CompanyState, track: Track, it: Item, L: number, home = it.home): number {
  if (L <= 1) return 0;
  switch (track) {
    case 'rank': return finiteCap(attributeCost(L, state.rank));
    case 'trap': return finiteCap(upgradeCost(it.kind ?? 'trap', L - 1, home));
    case 'gear': return it.rarity ? finiteCap(gearLevelCost(L - 1, it.rarity)) : 0;
    case 'branch': return finiteCap(managerLevelCost(home, L - 1));
    case 'crew': case 'remodel': return 0;
  }
}
/** The price of starting the same track one dungeon on (level 2 there); 0 where the track has no per-dungeon price. */
function nextDungeonPrice(state: CompanyState, track: Track, it: Item): number {
  switch (track) {
    case 'rank': return finiteCap(attributeCost(2, state.rank + 1)); // moving on = the next rank's magnitude
    case 'trap': case 'branch': return listPrice(state, track, it, 2, it.home + 1);
    default: return 0;
  }
}

/** The list gold price of reaching `level` on `track` item `id` (level 1 free; see the header for ids and the switch). */
export function levelCost(state: CompanyState, track: Track, id: string, level: number): number {
  return listPrice(state, track, item(state, track, id), int(level));
}

/** Gold an hour of raid income that prices the soft wall for an item: its own dungeon's, or the frontier's. */
function hourlyFor(state: CompanyState, track: Track, it: Item): number {
  const n = track === 'trap' || track === 'branch' || track === 'remodel' ? it.home : frontier(state);
  return C().raidsPerHour * raidPot(n, 1, false);
}
/** "×100", "×1,000", "×10", "×1.42": what the next dungeon pays over this one. */
export function paysLabel(from: number, to: number): string {
  const r = raidPot(to, 1, false) / Math.max(1, raidPot(from, 1, false));
  return r >= 9.5 ? `×${(Math.round(r / 10 ** Math.floor(Math.log10(r))) * 10 ** Math.floor(Math.log10(r))).toLocaleString('en-US')}` : `×${r.toFixed(2)}`;
}
const hoursText = (h: number) => (h < 1 ? `~${Math.max(1, Math.round(h * 60))} min` : h < 1000 ? `~${Math.round(h)} h` : 'days');

/**
 * Where `track` item `id` stands against its soft wall (see `SoftWall.wallLevel`). Lead ruling 2026-12-26: the line
 * also shows on every item while `readyForNext` is ready ("Dungeon 5 pays ×1,000 — time to move on"), so the nudge
 * appears at the moment the player is ready even below the price wall.
 */
export function softWall(state: CompanyState, track: Track, id: string): SoftWall {
  const w = softWallCore(state, track, id);
  if (w.state === 'past' && w.line) return w;
  const r = readyForNext(state);
  if (!r.ready || r.next === null) return w;
  return { ...w, moveOn: r.next, line: `Dungeon ${r.next} pays ${paysLabel(r.next - 1, r.next)} — time to move on` };
}
/** The price wall alone (no Ready check): readyForNext counts walls with it, so the two never recurse. */
function softWallCore(state: CompanyState, track: Track, id: string): SoftWall {
  const c = C(), it = item(state, track, id);
  const nextFirst = nextDungeonPrice(state, track, it);
  const hourly = hourlyFor(state, track, it), budget = hourly * (it.home <= c.earlyWallUntil ? c.earlyWallHours : c.wallHours);
  let wallLevel = c.par;
  if (ECON_V2.enabled && listPrice(state, track, it, 2) > 0) {
    let lo = 2, hi = 2;
    while (hi < 1e6 && listPrice(state, track, it, hi) <= budget) { lo = hi; hi *= 2; }
    while (lo < hi) { const mid = Math.floor((lo + hi) / 2); if (listPrice(state, track, it, mid) > budget) hi = mid; else lo = mid + 1; }
    wallLevel = Math.max(1, hi - 1); // the level whose NEXT level costs more than an hour of income
  }
  const progress = it.level / wallLevel;
  const st: SoftWall['state'] = it.level >= wallLevel ? 'past' : progress >= c.nearAt ? 'near' : 'below';
  const nextCost = listPrice(state, track, it, it.level + 1);
  const vsNextDungeon = nextFirst > 0 ? finiteCap(nextCost / nextFirst) : 0;
  const hours = hourly > 0 && nextCost > 0 ? finiteCap(nextCost / hourly) : 0;
  const hasNext = frontier(state) > it.home || cleared(state, it.home);
  const moveOn = st === 'past' && hasNext ? it.home + 1 : null;
  // Lead ruling (Q2 G2, option b): past the wall before the next dungeon is open, the line points at the clear.
  const line = !(st === 'past' && hours > 0) ? ''
    : moveOn ? `Each level now takes ${hoursText(hours)} · Dungeon ${moveOn} pays ${paysLabel(it.home, moveOn)}`
    : `Each level now takes ${hoursText(hours)} · clear this dungeon to reach ${paysLabel(it.home, it.home + 1)}`;
  return { track, id, home: it.home, level: it.level, wallLevel, state: st, progress, nextCost, vsNextDungeon, moveOn, hours, line };
}

const cleared = (s: CompanyState, n: number) => !!dungeonN(s, n)?.cleared;

/** The frontier's levelled items: training, its rooms and traps, its posted crew, its branch. */
function frontierItems(s: CompanyState): [Track, string][] {
  const f = frontier(s), d = dungeonN(s, f), out: [Track, string][] = CORES.map(k => ['rank', k]);
  if (!d) return out;
  d.tiles.forEach((t, i) => { if (t.kind === 'trap' || t.kind === 'minion_room') out.push(['trap', `${f}:${i}`]); });
  for (const m of s.monsters) if (postedIn(s, m.uid) === f) out.push(['crew', m.uid]);
  if (d.manager) out.push(['branch', String(f)]);
  return out;
}

/** Full-raid scratch reads, cached per company state (a state is immutable, so a read never goes stale). */
const readCache = new WeakMap<CompanyState, Map<number, number>>();
/**
 * The company as it would walk into dungeon n (a scratch copy, never saved): the company's stars brought in (h1-050),
 * the break room on its empty desks, then the hires the player can afford right now (cheapest first, free hires and any hire grant counted by
 * `hireCostFor`) on the desks still empty.
 * H1 h1-047 (Q2-084, the lead): this used to move in the team "Relocate team" would move, the previous dungeon's crew,
 * which a cleared dungeon now keeps under its supervisor (h1-045). Ready then predicted with a crew the player never
 * moves, and its first raid was won 45% of the time (G3 wants ≥ 85%). It now reads what GO's post-clear steps give.
 */
function staffedFor(state: CompanyState, n: number): CompanyState {
  let x = state;
  // H1 h1-050 (Q2-087, "best forward"): read it as the player will staff it: the company's stars brought in (GO's
  // "Bring your stars"), then the break room and the affordable hires on any desk still empty.
  try { x = bringStars(x, n, 0); } catch { x = state; }
  try { x = autoStaff(x, n); } catch { /* keep the posting as it stands */ }
  try {
    for (let k = 0; k < 24 && emptyDesks(dungeonOf(x, n), x) > 0; k++) {
      const rar = tavernRarities(x);
      let best = -1, bestCost = Infinity;
      x.tavern.candidates.forEach((t, i) => { const cost = hireCostFor(x, t, rar[i]); if (cost <= x.gold && cost < bestCost) { best = i; bestCost = cost; } });
      if (best < 0) break;
      x = autoStaff(hireUnplaced(x, best), n);
    }
  } catch { /* the hires that fit so far */ }
  return x;
}
/** Share of `REMODEL_CHECK.raids` scratch raids of dungeon n's next party the company wins, crewed for n (doc 70 §3.6.6). */
export function scratchRead(state: CompanyState, n: number): number {
  let m = readCache.get(state);
  if (!m) { m = new Map(); readCache.set(state, m); }
  const hit = m.get(n);
  if (hit !== undefined) return hit;
  let read = 0;
  try { read = Math.floor(boardScore(staffedFor(state, n), n) / 1000) / REMODEL_CHECK.raids; } catch { read = 0; }
  m.set(n, read);
  return read;
}
const deepestOnTrack = (s: CompanyState) => s.dungeons.reduce((k, d) => (d.cleared ? Math.max(k, d.n) : k), 0);

/**
 * The smart "Ready for Dungeon N" prompt (doc 70 §3.6.6): fires once Dungeon N − 1 is cleared and a full-raid scratch
 * read of Dungeon N's next party wins `readyRead` (60%) or more. Measured on 8 seeds: Ready raids are won 94–96%.
 * Costs 16 scratch raids the first time it is read for a state (cached after).
 */
export function readyForNext(state: CompanyState): ReadyForNext {
  const c = C(), deep = deepestOnTrack(state), next = deep + 1;
  const items = frontierItems(state);
  const atWall = items.filter(([t, id]) => softWallCore(state, t, id).state === 'past').length, counted = items.length;
  const nd = dungeonN(state, next);
  // The prompt invites a move: once the player has raided the next dungeon it is moot (Q2, in play: a read taken
  // after two D2 wins predicted D2's easy third party, not the dungeon).
  if (deep < 1 || !nd || nd.raidsWon + nd.raidsLost > 0 || state.raid) return { ready: false, next: null, reason: 'locked', progress: 0, read: null, atWall, counted, text: '' };
  const read = scratchRead(state, next), ready = read >= c.readyRead;
  return {
    ready, next, reason: ready ? 'ready' : 'building', progress: Math.min(1, read / c.readyRead), read, atWall, counted,
    text: ready ? `Ready for Dungeon ${next} · it pays ${paysLabel(deep, next)}` : `Dungeon ${next} isn't ready yet. Keep levelling, then try again.`,
  };
}

export { partnerRules };
const offerAtV = (deep: number) => { const p = partnerRules(); return deep < p.unlockDungeon ? 0 : Math.floor(Math.max(0, deep - p.base) ** p.power); };
const multV = (shares: number) => 1 + (partnerRules().sharePct * Math.max(0, shares)) / 100;
/** The doubling rule: (1 + p·(held + offer)) ≥ 2·(1 + p·held). */
const doubles = (held: number, offer: number) => offer > 0 && multV(held + offer) >= 2 * multV(held);
const fmtPct = (x: number) => `${Math.round(x).toLocaleString('en-US')}%`;

/** The partners chip and the live "sell now" estimate. */
export function partnersEstimate(state: CompanyState): PartnersEstimate {
  const p = partnerRules(), held = Math.max(0, int(state.shares, 0)), deep = deepestCleared(state);
  const unlocked = deep >= p.unlockDungeon, offer = offerAtV(deep);
  const multNow = multV(held), multAfter = multV(held + offer), gainPct = Math.round((multAfter / multNow - 1) * 100);
  const worthIt = ECON_V2.enabled ? doubles(held, offer) : unlocked && partnersView(state).advice.tone === 'sell';
  let worthItAt: number | null = null;
  if (!worthIt) for (let d = Math.max(deep + 1, p.unlockDungeon); d <= deep + 60; d++) if (doubles(held, offerAtV(d))) { worthItAt = d; break; }
  const bonus = Math.round((multNow - 1) * 100);
  const chip = !unlocked && held === 0 ? `Investors: D${p.unlockDungeon}` : held === 0 ? `Partners 0 · offer +${offer}` : `Partners ${held.toLocaleString('en-US')} · +${fmtPct(bonus)}`;
  const sellNow = offer > 0 ? `Sell now: +${offer.toLocaleString('en-US')} partners → +${fmtPct((multAfter - 1) * 100)} on all gold, XP and monster stats (×${multAfter.toFixed(2)})` : `Investors make an offer once Dungeon ${p.unlockDungeon} is cleared.`;
  return { held, offer, multNow, multAfter, gainPct, worthIt, unlockDungeon: p.unlockDungeon, unlocked, worthItAt, chip, sellNow, newMarket: newMarketLine(state) };
}
