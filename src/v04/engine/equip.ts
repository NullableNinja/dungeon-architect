import { gearDef } from './content';
import { itemStats } from './forge';
import { MONSTERS } from './data';
import { monsterStats } from './stats';
import { SLOTS, type MonsterInstance, type Slot } from './types';
import type { CompanyState } from './company';
import { onTrial } from './trialState'; // v1.0 S3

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
  return scoreFor(itemStats(item), monster, bareStats(c, monster), goldMatters);
}
// Scale by the monster's BARE stats (no gear), so the score never depends on what it already wears (review C1).
const bareStats = (c: CompanyState, monster: MonsterInstance) => monsterStats(c, { ...monster, gear: {} });
/** The itemScore formula on precomputed item and bare-monster stats (shared, so both paths give identical numbers). */
function scoreFor(s: ReturnType<typeof itemStats>, monster: MonsterInstance, base: ReturnType<typeof monsterStats>, goldMatters: boolean): number {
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
  // Perf audit: each monster's power once (it is pure), not twice per comparison. H1 (20261226-claude-h1-009): BARE
  // power (no gear), so equipping never reorders the break room and a second Equip best finds nothing to change.
  const powers = new Map<MonsterInstance, number>();
  const power = (m: MonsterInstance) => { let p = powers.get(m); if (p === undefined) { const s = bareStats(c, m); p = s.hp / 4 + s.atk + s.mag + s.def + s.res; powers.set(m, p); } return p; };
  for (const m of [...c.monsters].sort((a, b) => power(b) - power(a))) if (!seen.has(m.uid)) out.push({ uid: m.uid, frontier: false });
  return out;
}

export function autoEquip(c: CompanyState): { company: CompanyState; changes: EquipChange[] } {
  if (c.raid) throw new Error('Auto-equip is paused while a raid is in progress.');
  const pinned = new Set(c.monsters.filter(m => m.keepLoadout || onTrial(c, m.uid)).map(m => m.uid)); // v1.0 S3: and trial recruits
  const reserved = new Set(c.monsters.filter(m => pinned.has(m.uid)).flatMap(m => Object.values(m.gear)).filter((x): x is string => !!x));
  const taken = new Set<string>();
  const gear = new Map<string, Partial<Record<Slot, string>>>();
  // Performance audit (docs/32): item stats, slots and each monster's bare stats are computed once per call, not once
  // per (monster, slot, item) pair. Same formula (scoreFor), same scan order, so the result is identical; late game
  // (120 monsters, 268 items) went from ~100 ms to a few ms.
  const byUid = new Map(c.inventory.map(i => [i.uid, i]));
  const itemInfo = c.inventory.map(i => ({ uid: i.uid, slot: gearDef(i.defId).slot, stats: itemStats(i) }));
  const statsOf = new Map<string, ReturnType<typeof itemStats>>();
  for (const i of itemInfo) if (!statsOf.has(i.uid)) statsOf.set(i.uid, i.stats);
  const bySlot = new Map<Slot, typeof itemInfo>();
  for (const i of itemInfo) { const list = bySlot.get(i.slot); if (list) list.push(i); else bySlot.set(i.slot, [i]); }
  const monsterByUid = new Map<string, MonsterInstance>();
  for (const m of c.monsters) if (!monsterByUid.has(m.uid)) monsterByUid.set(m.uid, m);
  for (const { uid, frontier } of priority(c)) {
    const monster = monsterByUid.get(uid);
    if (!monster || pinned.has(uid)) continue;
    const base = bareStats(c, monster);
    const loadout: Partial<Record<Slot, string>> = {};
    for (const slot of SLOTS) {
      let best: string | undefined, bestScore = 0;
      for (const item of bySlot.get(slot) ?? []) {
        if (taken.has(item.uid) || reserved.has(item.uid)) continue;
        const score = scoreFor(item.stats, monster, base, frontier);
        if (score > bestScore) { best = item.uid; bestScore = score; }
      }
      // Keep the current item unless the best is clearly better (stops near-ties swapping back and forth).
      const current = monster.gear[slot];
      if (current && best !== current && !taken.has(current) && !reserved.has(current) && byUid.has(current)
          && bestScore <= scoreFor(statsOf.get(current)!, monster, base, frontier) * 1.02) best = current;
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
