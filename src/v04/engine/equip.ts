import { gearDef } from './content';
import { itemStats } from './forge';
import { MONSTERS } from './data';
import { monsterStats } from './stats';
import { SLOTS, type MonsterInstance, type Slot } from './types';
import type { CompanyState } from './company';

/**
 * Auto-equip (Tommy, v0.6 design §7 and §11): put the best available gear on the crew where it matters most.
 * Order: the frontier dungeon's Dungeon Heart, mid-boss, mini-boss, then minion rooms; then other dungeons newest
 * first; then the break room. Monsters pinned with "Keep my loadout" are never touched, nor is the gear they wear.
 */
export interface EquipChange { uid: string; slot: Slot; from?: string; to: string }

/** Combat value an item adds to this monster (gold-find counts when the monster guards the dungeon being raided). */
export function itemScore(c: CompanyState, monster: MonsterInstance, itemUid: string, goldMatters: boolean): number {
  const item = c.inventory.find(i => i.uid === itemUid);
  if (!item) return 0;
  // Scale by the monster's BARE stats (no gear), so the score never depends on what it already wears (review C1).
  return scoreWith(monster, monsterStats(c, { ...monster, gear: {} }), item, goldMatters);
}
/** itemScore with the monster's bare stats already worked out (auto-equip scores every item for every monster). */
function scoreWith(monster: MonsterInstance, base: ReturnType<typeof monsterStats>, item: CompanyState['inventory'][number], goldMatters: boolean): number {
  const s = itemStats(item);
  const magic = MONSTERS[monster.type].attack === 'magic';
  const main = Math.max(1, magic ? base.mag : base.atk);
  const points = (s.crit ?? 0) + (s.critdmg ?? 0) + (s.dodge ?? 0);
  return (s.hp ?? 0) / 4 + (magic ? s.mag ?? 0 : s.atk ?? 0) + (s.def ?? 0) / 2 + (s.res ?? 0) / 2 + (s.spd ?? 0) / 2
    + points * main / 20 + (s.goldfind ?? 0) * main / (goldMatters ? 25 : 2500);
}

/** Monster uids in auto-equip priority order, with the frontier dungeon's staff flagged. */
function priority(c: CompanyState): { uid: string; frontier: boolean }[] {
  const frontier = c.dungeons.filter(d => !d.cleared).at(-1) ?? c.dungeons.at(-1);
  const dungeons = frontier ? [frontier, ...c.dungeons.filter(d => d !== frontier).sort((a, b) => b.n - a.n)] : [];
  const seen = new Set<string>();
  const out: { uid: string; frontier: boolean }[] = [];
  for (const d of dungeons) {
    const rooms = Object.keys(d.rooms).map(Number).sort((a, b) => a - b).flatMap(t => d.rooms[String(t)] ?? []);
    for (const uid of [...d.bosses.final, ...d.bosses.mid, ...d.bosses.mini, ...rooms]) {
      if (!seen.has(uid)) { seen.add(uid); out.push({ uid, frontier: d === frontier }); }
    }
  }
  const power = new Map(c.monsters.map(m => { const s = monsterStats(c, m); return [m.uid, s.hp / 4 + s.atk + s.mag + s.def + s.res]; }));
  for (const m of [...c.monsters].sort((a, b) => power.get(b.uid)! - power.get(a.uid)!)) if (!seen.has(m.uid)) out.push({ uid: m.uid, frontier: false });
  return out;
}

export function autoEquip(c: CompanyState): { company: CompanyState; changes: EquipChange[] } {
  if (c.raid) throw new Error('Auto-equip is paused while a raid is in progress.');
  const pinned = new Set(c.monsters.filter(m => m.keepLoadout).map(m => m.uid));
  const reserved = new Set(c.monsters.filter(m => pinned.has(m.uid)).flatMap(m => Object.values(m.gear)).filter((x): x is string => !!x));
  const taken = new Set<string>();
  const gear = new Map<string, Partial<Record<Slot, string>>>();
  // Same scores as itemScore, computed once per monster (bare stats) and per item (lookup) instead of per pair.
  const items = new Map(c.inventory.map(i => [i.uid, i]));
  const slotOf = new Map(c.inventory.map(i => [i.uid, gearDef(i.defId).slot]));
  for (const { uid, frontier } of priority(c)) {
    const monster = c.monsters.find(m => m.uid === uid);
    if (!monster || pinned.has(uid)) continue;
    const bare = monsterStats(c, { ...monster, gear: {} });
    const loadout: Partial<Record<Slot, string>> = {};
    for (const slot of SLOTS) {
      let best: string | undefined, bestScore = 0;
      for (const item of c.inventory) {
        if (taken.has(item.uid) || reserved.has(item.uid) || slotOf.get(item.uid) !== slot) continue;
        const score = scoreWith(monster, bare, item, frontier);
        if (score > bestScore) { best = item.uid; bestScore = score; }
      }
      // Keep the current item unless the best is clearly better (stops near-ties swapping back and forth).
      const current = monster.gear[slot];
      const held = current ? items.get(current) : undefined;
      if (current && held && best !== current && !taken.has(current) && !reserved.has(current)
          && bestScore <= scoreWith(monster, bare, held, frontier) * 1.02) best = current;
      if (best) { loadout[slot] = best; taken.add(best); }
    }
    gear.set(uid, loadout);
  }
  const changes: EquipChange[] = [];
  const monsters = c.monsters.map(m => {
    const next = gear.get(m.uid);
    if (!next) return m;
    for (const slot of SLOTS) if (next[slot] && next[slot] !== m.gear[slot]) changes.push({ uid: m.uid, slot, from: m.gear[slot], to: next[slot]! });
    return { ...m, gear: next };
  });
  return { company: { ...c, monsters }, changes };
}

/** Cheap "something to equip" check for the Gear tab badge (review I1): an unpinned monster has an empty slot that a free item could fill. */
export function gearBadge(c: CompanyState): boolean {
  if (c.raid) return false;
  const worn = new Set(c.monsters.flatMap(m => Object.values(m.gear)).filter((x): x is string => !!x));
  const freeSlots = new Set<Slot>();
  for (const item of c.inventory) if (!worn.has(item.uid)) freeSlots.add(gearDef(item.defId).slot);
  if (!freeSlots.size) return false;
  return c.monsters.some(m => !m.keepLoadout && SLOTS.some(slot => !m.gear[slot] && freeSlots.has(slot)));
}
