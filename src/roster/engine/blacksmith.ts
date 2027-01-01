/** The shared Blacksmith (DA-008, DESIGN §9): gear the modes drop, levelled with Gold, merged by grade, equipped by faction. */
import { BLACKSMITH, GEAR_DEFS, RECIPES } from './content';
import { bump } from './roster';
import type { GearItem, RosterState } from './types';

/** Bank gear drops (the Expedition's `earned.gear`), each once (by trip and day). Unknown ids are skipped. */
export function bankGear(r: RosterState, drops: readonly { id: string; day: number; from: string; trip: string }[]): RosterState {
  let gear = r.gear, settled = r.settled, changed = false;
  for (const d of drops) {
    const key = `gear:${d.trip}:${d.day}:${d.id}`;
    if (settled.includes(key) || !GEAR_DEFS[d.id]) continue;
    gear = [...gear, { uid: `g${r.seq}-${gear.length}`, id: d.id, level: 1, grade: 1, owner: null, locked: false, from: d.from }];
    settled = [...settled, key].slice(-500); changed = true;
  }
  return changed ? bump(r, { gear, settled }) : r;
}
const item = (r: RosterState, uid: string) => r.gear.find(g => g.uid === uid);
const withItem = (r: RosterState, g: GearItem) => r.gear.map(x => (x.uid === g.uid ? g : x));

/** Craft a recipe from banked materials and Gold. */
export function craft(r: RosterState, recipe: string): RosterState {
  const rc = RECIPES[recipe];
  if (!rc || r.gold < rc.gold || Object.entries(rc.materials).some(([k, v]) => (r.materials[k] ?? 0) < v)) return r;
  const materials = { ...r.materials };
  for (const [k, v] of Object.entries(rc.materials)) materials[k] = materials[k]! - v;
  return bump(r, { gold: r.gold - rc.gold, materials, gear: [...r.gear, { uid: `g${r.seq}-${r.gear.length}`, id: rc.gear, level: 1, grade: 1, owner: null, locked: false, from: `craft:${recipe}` }] });
}
/** Level an item with Gold. */
export function levelGear(r: RosterState, uid: string): RosterState {
  const g = item(r, uid);
  if (!g || g.level >= BLACKSMITH.maxLevel) return r;
  const price = BLACKSMITH.levelPrice(g.level);
  if (r.gold < price) return r;
  return bump(r, { gold: r.gold - price, gear: withItem(r, { ...g, level: g.level + 1 }) });
}
/** Merge a duplicate (same id and grade) into an item: the grade rises, the higher level stays. Equipped or locked
 *  duplicates are protected (DESIGN §9.2). */
export function mergeGear(r: RosterState, into: string, dup: string): RosterState {
  const a = item(r, into), b = item(r, dup);
  if (!a || !b || a === b || a.id !== b.id || a.grade !== b.grade || a.grade >= BLACKSMITH.maxGrade || b.owner || b.locked || a.owner) return r;
  return bump(r, { gear: r.gear.filter(x => x.uid !== dup).map(x => (x.uid === into ? { ...a, grade: a.grade + 1, level: Math.max(a.level, b.level) } : x)) });
}
/** Equip an item on a hero or monster (its faction must fit; one item a slot: the old one comes off). */
export function equip(r: RosterState, uid: string, owner: string): RosterState {
  const g = item(r, uid), def = g && GEAR_DEFS[g.id];
  const faction = r.heroes.some(h => h.id === owner) ? 'hero' : r.monsters.some(m => m.id === owner) ? 'monster' : null;
  if (!g || !def || !faction || (def.faction !== 'any' && def.faction !== faction)) return r;
  const gear = r.gear.map(x => (x.uid === uid ? { ...x, owner } : x.owner === owner && GEAR_DEFS[x.id]?.slot === def.slot ? { ...x, owner: null } : x));
  return bump(r, { gear });
}
export function unequip(r: RosterState, uid: string): RosterState {
  const g = item(r, uid);
  return g && g.owner ? bump(r, { gear: withItem(r, { ...g, owner: null }) }) : r;
}
/** An item's flat stats at its level and grade. */
export function gearStats(g: GearItem): Partial<Record<'hp' | 'atk' | 'def' | 'mag' | 'res', number>> {
  const def = GEAR_DEFS[g.id];
  if (!def) return {};
  const mult = (1 + BLACKSMITH.perLevel * (g.level - 1)) * (1 + BLACKSMITH.perGrade * (g.grade - 1));
  return Object.fromEntries(Object.entries(def.stats).map(([k, v]) => [k, Math.round(v! * mult * 10) / 10]));
}
