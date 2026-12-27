import type { CompanyState } from './company';
import { equip, exitVouchers, hireUnplaced, levelItem, levelItemCost, replacementFor, tavernRarities } from './actions';
import { gearDef } from './content';
import { stationedIn } from './dungeon';
import { hireCostFor } from './roster';
import { deskCount, idleMonsters, monsterPower, staffAll } from './staffing';
import { gearLevelCapFor } from './caps'; // v1 E8 caps (level 100 while off)
import { autoEquip } from './equip';
import { chestPrice, CHESTS, openChest, type ChestId } from './treasury';
import { MONSTER_RARITIES, SLOTS, type ItemInstance, type MonsterInstance, type Slot } from './types';
import { onTrial } from './trialState'; // v1.0 S3

/**
 * Package B bulk operations (docs/proposals/pkg-B §6, build order step 1): one order size (×1 / ×10 / Max / All) for the
 * Forge and the Treasury. No rule changes: every plan replays the engine's own single action (`levelItem`, `openChest`)
 * n times, so the total a screen shows before the tap is exactly what the tap does.
 */
export type BulkSize = '1' | '10' | 'max' | 'all';
export const BULK_LABEL: Record<BulkSize, string> = { 1: '×1', 10: '×10', max: 'Max', all: 'All' };

// ---------- the Forge ----------
/** Monster uids in Forge order: the frontier dungeon (Dungeon Heart, mid, mini, minion rooms), other dungeons newest first, then the rest by level. */
export function ownerPriority(c: CompanyState): string[] {
  const frontier = c.dungeons.filter(d => !d.cleared).at(-1) ?? c.dungeons.at(-1);
  const dungeons = frontier ? [frontier, ...c.dungeons.filter(d => d !== frontier).sort((a, b) => b.n - a.n)] : [];
  const seen = new Set<string>(), out: string[] = [];
  const add = (uid: string) => { if (!seen.has(uid)) { seen.add(uid); out.push(uid); } };
  for (const d of dungeons) {
    const rooms = Object.keys(d.rooms).map(Number).sort((a, b) => a - b).flatMap(t => d.rooms[String(t)] ?? []);
    for (const uid of [...d.bosses.final, ...d.bosses.mid, ...d.bosses.mini, ...rooms]) add(uid);
  }
  for (const m of [...c.monsters].sort((a, b) => b.level - a.level)) add(m.uid);
  return out;
}
/** Worn items in Forge order (front-line staff first, then slot order); with `owner`, only that monster's. */
export function wornInOrder(c: CompanyState, owner?: string): ItemInstance[] {
  const byUid = new Map(c.inventory.map(i => [i.uid, i]));
  const monsters = new Map(c.monsters.map(m => [m.uid, m]));
  const out: ItemInstance[] = [];
  for (const uid of owner === undefined ? ownerPriority(c) : [owner]) {
    const m = monsters.get(uid);
    if (!m) continue;
    for (const slot of ['weapon', 'armor', 'trinket'] as const) { const i = m.gear[slot] && byUid.get(m.gear[slot]!); if (i) out.push(i); }
  }
  return out;
}
export interface ForgePlan {
  /** Item uids to level, in order (one entry per level). */
  steps: string[];
  levels: number; items: number; bones: number; gold: number;
  /** Better spare gear put on first ("Optimise"). */
  swaps: number;
  /** For All: what is missing (0 when affordable). */
  shortBones: number; shortGold: number;
  /** Worn items still below the level cap. */
  upgradable: number;
}
/** "Optimise": put on better spare gear first (auto-equip), unless a raid is on. Returns the company and the number of swaps. */
export function optimise(c: CompanyState): { company: CompanyState; swaps: number } {
  if (c.raid) return { company: c, swaps: 0 };
  try { const r = autoEquip(c); return { company: r.company, swaps: r.changes.length }; } catch { return { company: c, swaps: 0 }; }
}
/** Forge options: `optimise` puts better spare gear on first; `owner` limits the plan to one monster (the monster file). */
export interface ForgeOptions { optimise?: boolean; owner?: string }

// ---------- one monster's gear (Package B prototype 03, the monster file) ----------
export interface GearOption { item: ItemInstance; slot: Slot; /** PWR change on this monster if it wore this item. */ delta: number; /** Uid of another monster wearing it now. */ holder?: string }
/**
 * Stockroom items that fit `slot` (or every slot) for one monster, each with the PWR change if this monster wore it
 * (monsterPower, the number the game shows), best first. Items another monster wears are included with their holder;
 * equipping one takes it off them (engine `equip`). The monster's own item in that slot is left out.
 */
export function gearOptionsFor(c: CompanyState, uid: string, slot?: Slot): GearOption[] {
  const m = c.monsters.find(x => x.uid === uid);
  if (!m) return [];
  const holder = new Map<string, string>();
  for (const x of c.monsters) for (const s of SLOTS) { const i = x.gear[s]; if (i && x.uid !== uid) holder.set(i, x.uid); }
  const own = new Set(Object.values(m.gear));
  const base = monsterPower(c, m);
  const out: GearOption[] = [];
  for (const item of c.inventory) {
    if (own.has(item.uid)) continue;
    const s = gearDef(item.defId).slot;
    if (slot && s !== slot) continue;
    const delta = monsterPower(c, { ...m, gear: { ...m.gear, [s]: item.uid } }) - base;
    out.push({ item, slot: s, delta, ...(holder.has(item.uid) ? { holder: holder.get(item.uid)! } : {}) });
  }
  return out.sort((a, b) => Number(!!a.holder) - Number(!!b.holder) || b.delta - a.delta || b.item.level - a.item.level);
}
/**
 * "Optimise" for one monster: in each slot, the free stockroom item (nobody wears it) that raises its PWR most, put on
 * with the engine's own `equip`. Pinned monsters ("Keep my loadout") are left as they are, as auto-equip leaves them.
 */
export function optimiseFor(c: CompanyState, uid: string): { company: CompanyState; swaps: number } {
  const m = c.monsters.find(x => x.uid === uid);
  if (!m || m.keepLoadout || onTrial(c, uid) || c.raid) return { company: c, swaps: 0 }; // v1.0 S3: trial recruits too
  let swaps = 0;
  for (const slot of SLOTS) {
    const best = gearOptionsFor(c, uid, slot).find(o => !o.holder);
    if (best && best.delta > 0) { c = equip(c, uid, best.item.uid); swaps++; }
  }
  return { company: c, swaps };
}

/**
 * The Forge plan for an order size. ×1, ×10 and Max go round the worn items in Forge order, one level each pass, while
 * both the bones and the gold last (Max: until they run out). All is +1 on every worn item below the cap, whatever it
 * costs, and says how short you are.
 */
export function planForge(c: CompanyState, size: BulkSize, opts: ForgeOptions = {}): ForgePlan & { company: CompanyState } {
  const opt = opts.optimise ? (opts.owner === undefined ? optimise(c) : optimiseFor(c, opts.owner)) : { company: c, swaps: 0 };
  const worn = wornInOrder(opt.company, opts.owner).filter(i => i.level < gearLevelCapFor(opt.company, i));
  const have = { bones: opt.company.bones ?? 0, gold: opt.company.gold };
  const steps: string[] = [], touched = new Set<string>();
  let bones = 0, gold = 0;
  if (size === 'all') {
    for (const i of worn) { const cost = levelItemCost(i); bones += cost.bones; gold += cost.gold; steps.push(i.uid); touched.add(i.uid); }
  } else {
    const cap = size === '1' ? 1 : size === '10' ? 10 : Infinity;
    const level = new Map(worn.map(i => [i.uid, i.level]));
    for (let progress = true; progress && steps.length < cap;) {
      progress = false;
      for (const i of worn) {
        if (steps.length >= cap) break;
        const lv = level.get(i.uid)!;
        if (lv >= gearLevelCapFor(opt.company, i)) continue;
        const cost = levelItemCost({ level: lv, rarity: i.rarity });
        if (bones + cost.bones > have.bones || gold + cost.gold > have.gold) continue;
        bones += cost.bones; gold += cost.gold; level.set(i.uid, lv + 1); steps.push(i.uid); touched.add(i.uid); progress = true;
      }
    }
  }
  return { company: opt.company, steps, levels: steps.length, items: touched.size, bones, gold, swaps: opt.swaps,
    shortBones: Math.max(0, bones - have.bones), shortGold: Math.max(0, gold - have.gold), upgradable: worn.length };
}
/** Run a Forge plan: optimise (if asked), then `levelItem` once per step. Stops quietly at the first step that can't be paid. */
export function applyForge(c: CompanyState, size: BulkSize, opts: ForgeOptions = {}): CompanyState {
  const plan = planForge(c, size, opts);
  if (size === 'all' && (plan.shortBones > 0 || plan.shortGold > 0)) return c;
  let next = plan.company;
  for (const uid of plan.steps) { try { next = levelItem(next, uid); } catch { break; } }
  return next;
}

// ---------- the Treasury ----------
/** Most crates one Max opens (20 crates = 40 items: well inside the 200-item stockroom). */
export const CHEST_MAX = 20;
export interface ChestPlan { n: number; cost: number; price: number; short: number; currency: 'gold' | 'gems' }
/** How many chests an order size opens and what they cost. ×10 is ten or nothing (with how short you are); Max is as many as you can pay for, up to CHEST_MAX. */
export function planChests(c: CompanyState, id: ChestId, size: BulkSize): ChestPlan {
  const def = CHESTS.find(x => x.id === id)!;
  const price = chestPrice(c, id), have = def.currency === 'gold' ? c.gold : c.gems ?? 0;
  const afford = price > 0 ? Math.floor(have / price) : CHEST_MAX;
  const n = size === '1' ? 1 : size === '10' ? 10 : Math.max(0, Math.min(CHEST_MAX, afford));
  const cost = n * price;
  return { n, cost, price, short: Math.max(0, cost - have), currency: def.currency };
}
/** Open `n` chests in a row (each one exactly as `openChest`: its own seed, price and pity). Stops at the first one that can't be paid. */
export function openChests(c: CompanyState, id: ChestId, n: number): { company: CompanyState; items: ItemInstance[]; opened: number } {
  const items: ItemInstance[] = [];
  let opened = 0;
  for (let k = 0; k < n; k++) {
    try { const r = openChest(c, id); c = r.company; items.push(...r.items); opened++; } catch { break; }
  }
  // At the 200-item cap a later chest can sell an earlier common: list only what is still in the stockroom.
  const still = new Set(c.inventory.map(i => i.uid));
  return { company: c, items: items.filter(i => still.has(i.uid)), opened };
}

// ---------- the Tavern (Package B §5: needs back-office hiring, "×10 hire must not ship before R1") ----------
/** Desks with no real monster on them (a temp's desk counts as open), skipping a dungeon whose fight is on. */
export function openDeskCount(c: CompanyState): number {
  const owned = new Set(c.monsters.map(m => m.uid));
  const fighting = c.raid?.stage === 'battle' ? c.raid.dungeon : null;
  return c.dungeons.reduce((t, d) => (d.n === fighting ? t : t + Math.max(0, deskCount(d, c) - stationedIn(d).filter(uid => owned.has(uid)).length)), 0);
}
/** Break-room monsters that could take an open desk right now. */
export const idleCount = (c: CompanyState) => idleMonsters(c).length;
/** The seat a bulk hire takes next: the cheapest candidate on offer, then the left-most. */
/** v1.0 S3 (the lead, after Tommy's "why can't I bulk buy anymore?"): with Recruit tiers live, a bulk order is plain hires
 * only (common and uncommon). Rare and up stay one at a time on their cards, at their tier's price and level gate. */
const PLAIN_TOP = 1; // rarityIndex('uncommon')
const seatOk = (plain: boolean | undefined, rarity: string | undefined) => !plain || MONSTER_RARITIES.indexOf((rarity ?? 'common') as never) <= PLAIN_TOP;
export function cheapestSeat(c: CompanyState, plain?: boolean): number {
  const r = tavernRarities(c);
  let best = -1, price = Infinity;
  c.tavern.candidates.forEach((t, i) => { if (!seatOk(plain, r[i])) return; const p = hireCostFor(c, t, r[i]); if (p < price) { price = p; best = i; } });
  return best;
}
export interface HirePlan { n: number; gold: number; vouchers: number; short: number; openDesks: number; idle: number; target: number }
interface HireRun { company: CompanyState; hired: MonsterInstance[]; gold: number; vouchers: number }
/**
 * Hire `n` times, each the engine's own hire on the cheapest seat (a held voucher pays first), then post the whole batch
 * once (`staffAll`: the strongest recruit to the most important open desk). Stops when it can't pay. `place: false`
 * skips the posting (a plan only needs the prices).
 */
export function hireMany(c: CompanyState, n: number, opts: { place?: boolean; plain?: boolean } = {}): HireRun {
  const start = c.gold, before = new Set(c.monsters.map(m => m.uid));
  let vouchers = 0;
  for (let k = 0; k < n; k++) {
    const seat = cheapestSeat(c, opts.plain);
    if (seat < 0) break;
    const cost = hireCostFor(c, c.tavern.candidates[seat]!, tavernRarities(c)[seat]);
    const voucher = cost > 0 && exitVouchers(c) > 0;
    if (!voucher && c.gold < cost) break;
    try { c = hireUnplaced(c, seat, { voucher }); } catch { break; }
    if (voucher) vouchers++;
  }
  const hired = c.monsters.filter(m => !before.has(m.uid));
  if (opts.place !== false && hired.length) c = staffAll(c, { uids: hired.map(m => m.uid) }).company;
  return { company: c, hired, gold: start - c.gold, vouchers };
}
/**
 * The prices of `n` bulk hires without making them: the same seat choice, voucher use and seeded replacements as
 * `hireMany` (a test holds them equal), at a fraction of the cost, for a total shown on every render.
 */
export function quoteHires(c: CompanyState, n: number, plain?: boolean): { n: number; gold: number; vouchers: number } {
  const cands = [...c.tavern.candidates], rars: (string | undefined)[] = [...tavernRarities(c)];
  let gold = c.gold, held = exitVouchers(c), spent = 0, used = 0, k = 0;
  for (; k < n && cands.length; k++) {
    let seat = -1, cost = Infinity;
    cands.forEach((t, i) => { if (!seatOk(plain, rars[i])) return; const p = hireCostFor(c, t, rars[i] as never, c.monsters.length + k); if (p < cost) { cost = p; seat = i; } });
    if (seat < 0) break; // no plain seat left on the board
    const voucher = cost > 0 && held > 0;
    if (!voucher && gold < cost) break;
    if (voucher) { held--; used++; } else { gold -= cost; spent += cost; }
    const next = replacementFor(c, c.nextUid + k);
    cands[seat] = next.type; rars[seat] = next.rarity;
  }
  return { n: k, gold: spent, vouchers: used };
}
/**
 * The Tavern's order sizes. Max fills the open desks the break room can't (it never over-hires) as far as the gold goes;
 * ×10 is ten hires or a reason (how short you are); ×1 is one.
 */
export function planHires(c: CompanyState, size: BulkSize, opts: { plain?: boolean } = {}): HirePlan {
  const openDesks = openDeskCount(c), idle = idleCount(c);
  const target = size === '1' ? 1 : size === '10' ? 10 : Math.max(0, openDesks - idle);
  if (size === 'max') return { ...quoteHires(c, target, opts.plain), short: 0, openDesks, idle, target };
  const rich = quoteHires({ ...c, gold: c.gold + 1e15 }, target, opts.plain); // what the whole order costs, to say how short you are
  return { ...rich, short: Math.max(0, rich.gold - c.gold), openDesks, idle, target };
}
/** Run a Tavern order (×10 is all or nothing). */
export function applyHires(c: CompanyState, size: BulkSize, opts: { plain?: boolean } = {}): HireRun {
  const p = planHires(c, size, opts);
  if (p.short > 0) return { company: c, hired: [], gold: 0, vouchers: 0 };
  return hireMany(c, p.n, { plain: opts.plain });
}
/** "Staff every desk" (Package B §3): post every idle monster, then hire for the desks still open, as far as the gold goes. */
export function staffEveryDesk(c: CompanyState): { posted: number; company: CompanyState; hired: MonsterInstance[]; gold: number } {
  const staffed = staffAll(c);
  const target = Math.max(0, openDeskCount(staffed.company) - idleCount(staffed.company));
  const run = hireMany(staffed.company, target);
  return { posted: staffed.moves.length, company: run.company, hired: run.hired, gold: run.gold };
}
/** What "Staff every desk" will do, cheaply enough for every render: idle monsters to post, then the hires and their gold. */
export function planStaffEveryDesk(c: CompanyState): { posted: number; hires: HirePlan } {
  const openDesks = openDeskCount(c), idle = idleCount(c), posted = Math.min(idle, openDesks), target = openDesks - posted;
  return { posted, hires: { ...quoteHires(c, target), short: 0, openDesks, idle, target } };
}
