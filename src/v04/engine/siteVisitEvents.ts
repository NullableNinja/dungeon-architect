// Competitor Analysis v2, phase P6 (docs/58 §4.2, §4.3, §7, §16): the event library as data
// (src/v04/content/siteVisit/siteVisitEvents.json: 91 events, plus Tommy's two Petty Cash prize games) and the pure pieces around
// it: the schema, conditions, the pools (Mystery: the rival's five 40%, the general pool 57%, rare 3% with +1% pity a
// Mystery, at most one rare a visit; each event once a visit, a share's weight moving to the general pool when it runs
// dry), the odds of a choice, and `prizeDraw`, the generic prize ladder the main game reuses. The op interpreter lives
// in siteVisit.ts, which owns the visit's state. No rng of its own: every draw comes from a stream the caller names.
import data from '../content/siteVisit/siteVisitEvents.json';
import type { SeededRng } from '../../engine/rng';
import { visitCard, VISIT_CARDS } from './siteVisitData';
import type { DayKind } from './siteVisitData';
import { RIVALS, copyPick } from './siteVisitRivals';
import { activeSlotsOf, isActiveCard } from './siteVisitCore';

export type EventKind = 'treasure' | 'shrine' | 'merchant' | 'mystery' | 'rare' | 'secret';
export const EVENT_KINDS: readonly EventKind[] = ['treasure', 'shrine', 'merchant', 'mystery', 'rare', 'secret'];
/** When a choice (or an event) can be taken. Every key must hold. */
export interface Cond {
  cashAtLeast?: number; hpBelow?: number; hpAbove?: number; redTapeAtLeast?: number; dayBefore?: number;
  hasActive?: boolean; hasPassive?: boolean; freeActive?: boolean; levelableActive?: boolean;
}
import { BUFF_KINDS, EVENT_IDS, PRIZE_TIER_IDS, type BuffKind } from './siteVisitIndex';
export { BUFF_KINDS, type BuffKind };
export type FoePreset = 'lite' | 'ambush_lite' | 'owner' | 'slime' | 'mimic' | 'clerk' | 'mirror';
export const FOE_PRESETS: readonly FoePreset[] = ['lite', 'ambush_lite', 'owner', 'slime', 'mimic', 'clerk', 'mirror'];
/** A pick op's minimum: Rare-or-better, an Epic hand, or (v2 P7) a Merger proposal if one is ready. */
export type Rarity = 'rare' | 'epic' | 'merger';
export type PrizeGame = 'envelopes' | 'slots';
/** One outcome op (docs/58 §7.1, and the ops the 91 events need). */
export type Op =
  | { op: 'heal'; pct: number } | { op: 'hurt'; pct: number } | { op: 'maxHp'; pct: number }
  | { op: 'cash'; n: number } | { op: 'xp'; n: number } | { op: 'intel'; n: number }
  | { op: 'pick'; min?: Rarity } | { op: 'card'; id: string } | { op: 'copyPassive' } | { op: 'levelActive'; dept?: string }
  | { op: 'tradePassive'; rarity: 'rare' | 'same' } | { op: 'sellPassive' } | { op: 'kit'; tier: 'common' | 'rare'; slot?: KitSlot }
  | { op: 'redTape'; n: number } | { op: 'reroll'; n: number } | { op: 'shred'; n: number } | { op: 'keycard'; n: number }
  | { op: 'fight'; foe: FoePreset; win: Op[] } | { op: 'reveal'; days: number } | { op: 'next'; kind: 'enemy' | 'treasure' | 'shrine' | 'ambush' }
  | { op: 'buff'; k: BuffKind; v: number; days?: number; fights?: number; uses?: number }
  | { op: 'later'; days: number } | { op: 'invest' } | { op: 'noPay' } | { op: 'noRerolls' } | { op: 'loseBuffs' } | { op: 'stapler'; n: number }
  | { op: 'defector' } | { op: 'revealCeo' } | { op: 'race' } | { op: 'gossip' } | { op: 'nonCompete' } | { op: 'line'; s: string }
  | { op: 'prize'; game: PrizeGame }
  /** v2 P7 (docs/58 §6.2): sign a pact card (never dealt at random; Auto never signs). */
  | { op: 'pact'; id: string };
export const OP_NAMES = ['heal', 'hurt', 'maxHp', 'cash', 'xp', 'intel', 'pick', 'card', 'copyPassive', 'levelActive', 'tradePassive', 'sellPassive', 'kit', 'redTape', 'reroll', 'shred', 'keycard',
  'fight', 'reveal', 'next', 'buff', 'later', 'invest', 'noPay', 'noRerolls', 'loseBuffs', 'stapler', 'defector', 'revealCeo', 'race', 'gossip', 'nonCompete', 'line', 'prize', 'pact'] as const;
export type KitSlot = 'weapon' | 'armour' | 'trinket' | 'commute';
export interface Outcome { p: number; ops: Op[]; line?: string; good?: boolean }
export interface Choice { label: string; effect: string; outcomes: Outcome[]; cost?: { cash?: number; redTape?: number }; when?: Cond; walk?: boolean; pact?: boolean; odds?: string }
export interface VisitEvent {
  id: string; kind: EventKind; title: string; sub: string; choices: Choice[];
  rival?: string; weight?: number; base?: boolean; when?: Cond; multi?: boolean; family?: 'petty'; prize?: PrizeGame; art?: string;
  /** Auto's rules: the first whose `when` holds and whose choice can be taken (never a pact, never Red Tape). */
  auto?: { when?: Cond; choice: number }[];
  /** A secret room's Walk past (copy): the Bullseye door's walk-on button shows one, picked by `walkPast`. */
  pass?: { label: string; effect: string };
}
export interface PrizeTier { id: string; p: number; re: number }

// ---------------------------------------------------------------- the library, checked on load
const raw = data as unknown as { pools: { mystery: { rival: number; general: number; rare: number; pityPerMystery: number }; treasure: { petty: number; lost: number } };
  prizes: { tiers: PrizeTier[]; reels: string[]; names: Record<string, string> }; events: VisitEvent[] };
function bad(what: string): never { throw new Error(`siteVisitEvents.json: ${what}`); }
function checkOps(id: string, ops: Op[]) {
  for (const o of ops) {
    if (!(OP_NAMES as readonly string[]).includes(o.op)) bad(`${id}: unknown op ${o.op}`);
    if (o.op === 'card' && !visitCard(o.id)) bad(`${id}: unknown card ${o.id}`);
    if (o.op === 'pact' && visitCard(o.id)?.group !== 'pact') bad(`${id}: ${o.id} is not a pact`);
    if (o.op === 'pick' && o.min && !['rare', 'epic', 'merger'].includes(o.min)) bad(`${id}: pick ${o.min}`);
    if (o.op === 'buff' && !BUFF_KINDS.includes(o.k)) bad(`${id}: unknown buff ${o.k}`);
    if (o.op === 'fight') { if (!FOE_PRESETS.includes(o.foe)) bad(`${id}: unknown foe ${o.foe}`); checkOps(id, o.win); }
  }
}
export const EVENTS: readonly VisitEvent[] = raw.events.map(e => {
  if (!EVENT_KINDS.includes(e.kind)) bad(`${e.id}: kind ${e.kind}`);
  if (e.kind !== 'secret' && !e.choices.some(c => c.walk)) bad(`${e.id}: every event has a walk-past choice`);
  for (const c of e.choices) {
    const sum = c.outcomes.reduce((t, o) => t + o.p, 0);
    if (c.outcomes.length && Math.abs(sum - 1) > 1e-9) bad(`${e.id}: odds of "${c.label}" sum to ${sum}`);
    for (const o of c.outcomes) checkOps(e.id, o.ops);
  }
  for (const a of e.auto ?? []) if (!e.choices[a.choice]) bad(`${e.id}: auto choice ${a.choice}`);
  return e;
});
const BY_ID = new Map(EVENTS.map(e => [e.id, e]));
/**
 * The Bullseye door's Walk past: one of the secret rooms' pass lines, picked by a hash of the visit's seed and day
 * (never the game's rng, so the room behind the door and every replay are unchanged). Falls back to the mode's own line.
 */
export function walkPast(seed: string, day: number): { label: string; effect: string } {
  const passes = EVENTS.filter(e => e.kind === 'secret' && e.pass?.label).map(e => e.pass!);
  return copyPick(passes, `${seed}:d${day}:walk-past`) ?? { label: 'Walk on', effect: 'The door will not be here tomorrow. Doors rarely are.' };
}
if (BY_ID.size !== EVENTS.length) bad('duplicate ids');
for (const r of RIVALS) for (const id of r.events) if (BY_ID.get(id)?.rival !== r.id) bad(`${r.id}: signature ${id}`);
// The save repair checks ids against the light index (siteVisitIndex.json): it must name exactly this library.
if (EVENT_IDS.length !== EVENTS.length || EVENTS.some((e, i) => EVENT_IDS[i] !== e.id)) bad('siteVisitIndex.json is out of step with the library');
export const eventById = (id: string): VisitEvent | undefined => BY_ID.get(id);
export const isEventId = (id: unknown): id is string => typeof id === 'string' && BY_ID.has(id);
export const POOLS = raw.pools;
export const PRIZES = raw.prizes;
if (Math.abs(PRIZES.tiers.reduce((t, x) => t + x.p, 0) - 1) > 1e-9) bad('prize odds must sum to 1');
if (Math.abs(POOLS.mystery.rival + POOLS.mystery.general + POOLS.mystery.rare - 1) > 1e-9) bad('mystery pool shares must sum to 1');
if (Math.abs(POOLS.treasure.petty + POOLS.treasure.lost - 1) > 1e-9) bad('treasure shares must sum to 1');

// ---------------------------------------------------------------- the visit as the events see it
/** The part of a visit that conditions, pools and Auto read (SiteVisitState satisfies it). */
export interface EventView {
  day: number; chapter: number; hp: number; cash: number; redTape: number; owned: Record<string, number>;
  seen?: string[]; rarePity?: number; rareSeen?: boolean;
}
const passives = (owned: Record<string, number>) => Object.keys(owned).filter(id => { const c = visitCard(id); return c && !c.active && !c.hidden && !c.cls; });
const actives = (owned: Record<string, number>) => Object.keys(owned).filter(id => isActiveCard(visitCard(id)));
/** Whether a condition holds (`maxHp` is the visit's max HP now). */
export function holds(when: Cond | undefined, v: EventView, maxHp: number, activeSlots = activeSlotsOf(v.owned)): boolean {
  if (!when) return true;
  const pct = maxHp > 0 ? 100 * v.hp / maxHp : 0;
  if (when.cashAtLeast !== undefined && v.cash < when.cashAtLeast) return false;
  if (when.hpBelow !== undefined && !(pct < when.hpBelow)) return false;
  if (when.hpAbove !== undefined && !(pct > when.hpAbove)) return false;
  if (when.redTapeAtLeast !== undefined && v.redTape < when.redTapeAtLeast) return false;
  if (when.dayBefore !== undefined && !(v.day < when.dayBefore)) return false;
  if (when.hasActive && !actives(v.owned).length) return false;
  if (when.hasPassive && !passives(v.owned).length) return false;
  if (when.freeActive && !(actives(v.owned).length < activeSlots && VISIT_CARDS.some(c => c.active && v.owned[c.id] === undefined))) return false;
  if (when.levelableActive && !actives(v.owned).some(id => visitCard(id)?.active && (v.owned[id] ?? 0) < 5)) return false;
  return true;
}
/** Whether choice `i` can be taken now: its condition and its cost (`discount` is a Procurement price multiplier). */
export function canTake(e: VisitEvent, i: number, v: EventView, maxHp: number, taken: readonly number[] = [], discount = 1): boolean {
  const c = e.choices[i];
  if (!c) return false;
  if (e.multi && !c.walk && taken.includes(i)) return false;
  if (!holds(c.when, v, maxHp)) return false;
  if (c.cost?.cash && v.cash < priceOf(c, discount)) return false;
  if (c.cost?.redTape && v.redTape < c.cost.redTape) return false;
  return true;
}
export const priceOf = (c: Choice, discount = 1) => Math.round((c.cost?.cash ?? 0) * discount);

/** The odds of a choice now: an "odds" buff (the Lost Badge) moves `bonus` points to the good outcomes. */
export function oddsOf(c: Choice, bonus = 0): number[] {
  const ps = c.outcomes.map(o => o.p);
  const good = c.outcomes.map(o => !!o.good);
  if (!bonus || !good.some(Boolean) || good.every(Boolean)) return ps;
  const g = ps.reduce((t, p, i) => t + (good[i] ? p : 0), 0), b = 1 - g;
  const add = Math.min(b, bonus / 100);
  return ps.map((p, i) => (good[i] ? p + add * (p / g) : p - add * (p / b)));
}
/** One weighted draw (`weights` need not sum to 1); one rng draw always. */
export function weighted(rng: SeededRng, weights: readonly number[]): number {
  const total = weights.reduce((t, w) => t + Math.max(0, w), 0);
  let r = rng.nextFloat() * total;
  for (let i = 0; i < weights.length; i++) { r -= Math.max(0, weights[i]!); if (r < 0) return i; }
  return Math.max(0, weights.length - 1);
}

// ---------------------------------------------------------------- dealing (docs/58 §4.2 [C3])
export const eligible = (e: VisitEvent, v: EventView, maxHp: number) => !(v.seen ?? []).includes(e.id) && holds(e.when, v, maxHp);
/** A kind's own events (the base variant repeats once the rest are seen). */
function dealFrom(list: VisitEvent[], v: EventView, maxHp: number, rng: SeededRng): VisitEvent {
  const fresh = list.filter(e => e.base ? holds(e.when, v, maxHp) : eligible(e, v, maxHp));
  const pool = fresh.length ? fresh : list.filter(e => e.base);
  return pool[weighted(rng, pool.map(e => e.weight ?? 1))] ?? list[0]!;
}
/** The rare share now: 3% plus 1% for every Mystery without a rare; none once a rare was seen this visit. */
export const rareShare = (v: Pick<EventView, 'rarePity' | 'rareSeen'>) => (v.rareSeen ? 0 : Math.min(1, POOLS.mystery.rare + POOLS.mystery.pityPerMystery * (v.rarePity ?? 0)));
/** The Mystery shares now (rival, general, rare), with a dry share's weight moved to the general pool. */
export function mysteryShares(v: EventView, rival: string, maxHp: number): { rival: number; general: number; rare: number } {
  const rare = rareShare(v);
  const rivalLeft = EVENTS.some(e => e.kind === 'mystery' && e.rival === rival && eligible(e, v, maxHp));
  const rareLeft = EVENTS.some(e => e.kind === 'rare' && eligible(e, v, maxHp));
  const r = rivalLeft ? POOLS.mystery.rival : 0, k = rareLeft ? rare : 0;
  return { rival: r, rare: k, general: 1 - r - k };
}
/** Deal today's event for a rolled kind (a fixed day-15 Lost Property too). */
export function dealEvent(kind: Extract<DayKind, 'treasure' | 'shrine' | 'merchant' | 'mystery'>, v: EventView, rival: string, maxHp: number, rng: SeededRng): VisitEvent {
  if (kind === 'treasure') {
    const petty = rng.nextFloat() < POOLS.treasure.petty;
    return dealFrom(EVENTS.filter(e => e.kind === 'treasure' && (e.family === 'petty') === petty), v, maxHp, rng);
  }
  if (kind === 'shrine' || kind === 'merchant') return dealFrom(EVENTS.filter(e => e.kind === kind), v, maxHp, rng);
  const s = mysteryShares(v, rival, maxHp);
  const share = weighted(rng, [s.rival, s.general, s.rare]);
  const list = share === 0 ? EVENTS.filter(e => e.kind === 'mystery' && e.rival === rival) : share === 2 ? EVENTS.filter(e => e.kind === 'rare') : EVENTS.filter(e => e.kind === 'mystery' && !e.rival);
  return dealFrom(list, v, maxHp, rng);
}
/** A Bullseye's secret room (docs/58 §4.3, §7.5): one of five, once a visit while any is unseen. */
export function dealSecret(v: EventView, rng: SeededRng): VisitEvent {
  const all = EVENTS.filter(e => e.kind === 'secret');
  const fresh = all.filter(e => !(v.seen ?? []).includes(e.id));
  const pool = fresh.length ? fresh : all;
  return pool[Math.floor(rng.nextFloat() * pool.length)]!;
}

// ---------------------------------------------------------------- Auto (doc 54 §4.3, docs/58 §4.2)
/** Auto's choice: the first rule that holds and can be taken; never a pact, never Red Tape; else walk past. */
export function autoChoice(e: VisitEvent, v: EventView, maxHp: number, taken: readonly number[] = [], discount = 1): number {
  for (const a of e.auto ?? []) {
    const c = e.choices[a.choice]!;
    if (c.pact || c.cost?.redTape) continue;
    if (holds(a.when, v, maxHp) && canTake(e, a.choice, v, maxHp, taken, discount)) return a.choice;
  }
  const walk = e.choices.findIndex(c => c.walk);
  return walk >= 0 ? walk : 0;
}

// ---------------------------------------------------------------- prizes (Tommy's Petty Cash games)
/**
 * The generic prize ladder: one draw from `table` (its odds sum to 1). With `pity.lastBlank` a blank cannot follow a
 * blank: the draw renormalises over the other tiers. One rng draw always, so the stream never shifts. The main game
 * reuses this for its Petty Cash envelope after raid wins.
 */
export function prizeDraw(rng: SeededRng, table: readonly PrizeTier[], pity: { lastBlank?: boolean } = {}): PrizeTier {
  const blank = (t: PrizeTier) => t.re <= 0;
  const weights = table.map(t => (pity.lastBlank && blank(t) ? 0 : t.p));
  return table[weighted(rng, weights)]!;
}
export const PRIZE_TIERS: readonly PrizeTier[] = PRIZES.tiers;
if (PRIZE_TIERS.map(t => t.id).join() !== PRIZE_TIER_IDS.join()) bad('prize tiers out of step with siteVisitIndex.ts');
export const REELS = PRIZES.reels;
/** How a drawn tier shows (deterministic from the same stream): three reels, or the other two envelopes. */
export function prizeFaces(game: PrizeGame, tier: PrizeTier, rng: SeededRng): string[] {
  const reels = REELS, top = reels[reels.length - 1]!, rest = reels.slice(0, -1);
  if (game === 'envelopes') {
    // The two envelopes you did not pick: two other tiers off the ladder (never the jackpot twice).
    const others = PRIZE_TIERS.filter(t => t.id !== tier.id);
    const a = others[weighted(rng, others.map(t => t.p))]!;
    const b2 = others.filter(t => t.id !== a.id);
    const b = b2[weighted(rng, b2.map(t => t.p))]!;
    return [tier.id, a.id, b.id];
  }
  const any = () => rest[Math.floor(rng.nextFloat() * rest.length)]!;
  if (tier.id === 'large') return [top, top, top];
  if (tier.id === 'medium') { const r = any(); return [r, r, r]; }
  if (tier.id === 'small') { const r = any(); let s = reels[Math.floor(rng.nextFloat() * reels.length)]!; if (s === r) s = reels[(reels.indexOf(r) + 1) % reels.length]!; const k = Math.floor(rng.nextFloat() * 3); const f = [r, r, r]; f[k] = s; return f; }
  return ['jam', 'jam', 'jam'];
}
