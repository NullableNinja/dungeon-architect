import type { CompanyState } from './company';
import { levelItem, levelItemCost } from './actions';
import { GEAR_MAX_LEVEL } from './data';
import { autoEquip } from './equip';
import { chestPrice, CHESTS, openChest, type ChestId } from './treasury';
import type { ItemInstance } from './types';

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
/** Worn items in Forge order (front-line staff first, then slot order). */
export function wornInOrder(c: CompanyState): ItemInstance[] {
  const byUid = new Map(c.inventory.map(i => [i.uid, i]));
  const monsters = new Map(c.monsters.map(m => [m.uid, m]));
  const out: ItemInstance[] = [];
  for (const uid of ownerPriority(c)) {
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
/**
 * The Forge plan for an order size. ×1, ×10 and Max go round the worn items in Forge order, one level each pass, while
 * both the bones and the gold last (Max: until they run out). All is +1 on every worn item below the cap, whatever it
 * costs, and says how short you are.
 */
export function planForge(c: CompanyState, size: BulkSize, opts: { optimise?: boolean } = {}): ForgePlan & { company: CompanyState } {
  const opt = opts.optimise ? optimise(c) : { company: c, swaps: 0 };
  const worn = wornInOrder(opt.company).filter(i => i.level < GEAR_MAX_LEVEL);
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
        if (lv >= GEAR_MAX_LEVEL) continue;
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
export function applyForge(c: CompanyState, size: BulkSize, opts: { optimise?: boolean } = {}): CompanyState {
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
