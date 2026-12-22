import { createRng } from '../../engine/rng';
import { CREW_SLOTS, DROP_RARITY_WEIGHTS, GEAR_MAX_LEVEL, MAX_RANK, MONSTERS, MONSTER_LEVEL_CAP, RARITY_MULT, SOUL_EFFECT, STAT_CAPS, TUNING, UNLOCKS } from './data';
import { CONTENT, gearDef } from './content';
import { attributeCost, canPromote, gearLevelCost, hireCost, promotionFloor, rankCap, soulCost } from './economy';
import { companyBonus, monsterStats } from './stats';
import { simulateBattle, type BattleMods } from './battle';
import { generateParty, waveKind } from './party';
import { buildCrew } from './shift';
import type { CompanyState, ShiftState } from './company';
import { MONSTER_IDS, RARITY_IDS, type CoreId, type ItemInstance, type MonsterId, type Rarity, type Slot, type SubId } from './types';

const fail = (message: string): never => { throw new Error(message); };
const spend = (c: CompanyState, gold: number): CompanyState => (c.gold < gold ? fail(`Not enough gold (${gold} needed).`) : { ...c, gold: c.gold - gold });

// ---------- company ----------
export function buyAttribute(c: CompanyState, core: CoreId): CompanyState {
  const next = c.attributes[core] + 1;
  if (next > rankCap(c.rank)) fail(`At the rank cap. File for promotion to raise it.`);
  const paid = spend(c, attributeCost(next, c.rank));
  return { ...paid, attributes: { ...c.attributes, [core]: next } };
}
export function promote(c: CompanyState): CompanyState {
  if (c.rank >= MAX_RANK) fail('Already at the top of the ladder.');
  if (!canPromote(c.attributes, c.rank)) fail('Every core attribute must reach the rank cap first.');
  if (c.floor.bestCleared < promotionFloor(c.rank)) fail(`Performance review: clear floor ${promotionFloor(c.rank)} first.`);
  return { ...c, rank: c.rank + 1, counters: { ...c.counters, promotions: c.counters.promotions + 1 } };
}
/** Highest useful soul level: crit and dodge are capped (100 / 60), so levels past that would waste souls. */
export function soulCap(sub: SubId): number | null {
  if (sub === 'crit') return Math.ceil(STAT_CAPS.crit / SOUL_EFFECT.crit);
  if (sub === 'dodge') return Math.ceil(STAT_CAPS.dodge / SOUL_EFFECT.dodge);
  return null;
}
export function buySoulLevel(c: CompanyState, sub: SubId): CompanyState {
  if (c.rank < UNLOCKS.soulTuning) fail(`Souls fine-tuning opens at rank ${UNLOCKS.soulTuning}.`);
  const cap = soulCap(sub);
  if (cap !== null && c.soulLevels[sub] >= cap) fail('That stat is already at its cap.');
  const cost = soulCost(c.soulLevels[sub] + 1);
  if (c.souls < cost) fail(`Not enough souls (${cost} needed).`);
  return { ...c, souls: c.souls - cost, soulLevels: { ...c.soulLevels, [sub]: c.soulLevels[sub] + 1 } };
}

// ---------- tavern & crew ----------
export function rollCandidates(c: CompanyState, refresh = c.tavern.refresh): MonsterId[] {
  const rng = createRng(c.seed, `v04-tavern:${refresh}`);
  const pool = MONSTER_IDS.filter(id => MONSTERS[id].unlockRank <= c.rank);
  return [0, 1, 2].map(() => pool[Math.floor(rng.nextFloat() * pool.length)]!);
}
export function hire(c: CompanyState, index: number): CompanyState {
  const type = c.tavern.candidates[index];
  if (!type) fail('No candidate in that spot.');
  const paid = spend(c, hireCost(c.monsters.length));
  const uid = `m:${c.nextUid}`;
  const monsters = [...c.monsters, { uid, type: type!, level: 1, xp: 0, gear: {} }];
  const lineup = c.lineup.length < CREW_SLOTS(c.rank) ? [...c.lineup, uid] : c.lineup;
  const replacement = createRng(c.seed, `v04-hire:${c.nextUid}`);
  const pool = MONSTER_IDS.filter(id => MONSTERS[id].unlockRank <= c.rank);
  const candidates = c.tavern.candidates.map((id, i) => (i === index ? pool[Math.floor(replacement.nextFloat() * pool.length)]! : id));
  return { ...paid, monsters, lineup, nextUid: c.nextUid + 1, tavern: { ...c.tavern, candidates } };
}
export function setLineup(c: CompanyState, uids: string[]): CompanyState {
  if (!uids.length) fail('The crew needs at least one monster.');
  if (uids.length > CREW_SLOTS(c.rank)) fail(`Only ${CREW_SLOTS(c.rank)} crew slots at this rank.`);
  if (new Set(uids).size !== uids.length || uids.some(uid => !c.monsters.some(m => m.uid === uid))) fail('Unknown or repeated monster in the crew.');
  return { ...c, lineup: [...uids] };
}
export const xpToNext = (level: number) => Math.round(20 * 1.15 ** (level - 1));
function addXp(c: CompanyState, uids: string[], xp: number): CompanyState {
  const cap = MONSTER_LEVEL_CAP(c.rank);
  return { ...c, monsters: c.monsters.map(m => {
    if (!uids.includes(m.uid)) return m;
    let { level, xp: have } = m; have += xp;
    while (level < cap && have >= xpToNext(level)) { have -= xpToNext(level); level += 1; }
    return { ...m, level, xp: level >= cap ? 0 : have };
  }) };
}

// ---------- gear ----------
export const itemValue = (item: ItemInstance) => Math.round(8 * RARITY_MULT[item.rarity] ** 1.6 * (1 + 0.05 * (item.level - 1)));
const equippedBy = (c: CompanyState, uid: string) => c.monsters.find(m => Object.values(m.gear).includes(uid));
const withoutItems = (c: CompanyState, uids: string[]) => ({
  ...c,
  inventory: c.inventory.filter(i => !uids.includes(i.uid)),
  monsters: c.monsters.map(m => ({ ...m, gear: Object.fromEntries(Object.entries(m.gear).filter(([, uid]) => !uids.includes(uid!))) as Partial<Record<Slot, string>> })),
});
export function grantItem(c: CompanyState, defId: string, rarity: Rarity, level = 1): CompanyState {
  const item: ItemInstance = { uid: `i:${c.nextUid}`, defId, rarity, level };
  let next: CompanyState = { ...c, inventory: [...c.inventory, item], nextUid: c.nextUid + 1 };
  if (next.inventory.length > 200) {
    const junk = next.inventory.find(i => (i.rarity === 'common' || i.rarity === 'uncommon') && !i.locked && !equippedBy(next, i.uid) && i.uid !== item.uid);
    if (junk) next = { ...withoutItems(next, [junk.uid]), gold: next.gold + itemValue(junk) };
  }
  return next;
}
export function equip(c: CompanyState, monsterUid: string, itemUid: string): CompanyState {
  const item = c.inventory.find(i => i.uid === itemUid) ?? fail('No such item.');
  if (!c.monsters.some(m => m.uid === monsterUid)) fail('No such monster.');
  const slot = gearDef(item!.defId).slot;
  return { ...c, monsters: c.monsters.map(m => {
    const gear = Object.fromEntries(Object.entries(m.gear).filter(([, uid]) => uid !== itemUid)) as Partial<Record<Slot, string>>;
    return m.uid === monsterUid ? { ...m, gear: { ...gear, [slot]: itemUid } } : { ...m, gear };
  }) };
}
export function unequip(c: CompanyState, monsterUid: string, slot: Slot): CompanyState {
  return { ...c, monsters: c.monsters.map(m => {
    if (m.uid !== monsterUid) return m;
    const gear = { ...m.gear }; delete gear[slot]; return { ...m, gear };
  }) };
}
const requireSmith = (c: CompanyState) => { if (c.rank < UNLOCKS.blacksmith) fail(`The Blacksmith opens at rank ${UNLOCKS.blacksmith} (Manager).`); };
export function levelItem(c: CompanyState, itemUid: string): CompanyState {
  requireSmith(c);
  const item = c.inventory.find(i => i.uid === itemUid) ?? fail('No such item.');
  if (item!.level >= GEAR_MAX_LEVEL) fail('Already at level 100.');
  const paid = spend(c, gearLevelCost(item!.level, item!.rarity));
  return { ...paid, inventory: paid.inventory.map(i => (i.uid === itemUid ? { ...i, level: i.level + 1 } : i)) };
}
export function mergeCandidates(c: CompanyState, itemUid: string): ItemInstance[] {
  const item = c.inventory.find(i => i.uid === itemUid);
  if (!item) return [];
  return c.inventory
    // Copies another monster is wearing are never consumed (review I4): unequip them first to merge them.
    .filter(i => i.uid !== itemUid && i.defId === item.defId && i.rarity === item.rarity && !i.locked && !equippedBy(c, i.uid))
    .sort((a, b) => a.level - b.level)
    .slice(0, 2);
}
export function mergeItems(c: CompanyState, itemUid: string): CompanyState {
  requireSmith(c);
  const item = c.inventory.find(i => i.uid === itemUid) ?? fail('No such item.');
  const index = RARITY_IDS.indexOf(item!.rarity);
  if (index === RARITY_IDS.length - 1) fail('Absurd is as absurd as it gets.');
  const next = RARITY_IDS[index + 1]!;
  if (next === 'absurd' && c.rank < UNLOCKS.absurdMerge) fail(`Absurd merges unlock at rank ${UNLOCKS.absurdMerge}.`);
  const others = mergeCandidates(c, itemUid);
  if (others.length < 2) fail('Merging needs three copies of the same item and rarity that are unlocked and not worn by another monster.');
  const level = Math.max(item!.level, ...others.map(o => o.level));
  const merged = withoutItems(c, others.map(o => o.uid));
  return { ...merged, inventory: merged.inventory.map(i => (i.uid === itemUid ? { ...i, rarity: next, level } : i)) };
}
export const toggleLock = (c: CompanyState, itemUid: string): CompanyState =>
  ({ ...c, inventory: c.inventory.map(i => (i.uid === itemUid ? { ...i, locked: !i.locked } : i)) });
export function sellItem(c: CompanyState, itemUid: string): CompanyState {
  const item = c.inventory.find(i => i.uid === itemUid) ?? fail('No such item.');
  if (item!.locked) fail('Unlock the item before selling it.');
  if (equippedBy(c, itemUid)) fail('Unequip the item before selling it.');
  return { ...withoutItems(c, [itemUid]), gold: c.gold + itemValue(item!) };
}

// ---------- shifts ----------
function cardMods(s: ShiftState): BattleMods {
  const sum = (type: string) => s.cards.filter(e => e.type === type).reduce((t, e) => t + e.value, 0);
  const revive = s.cards.filter(e => e.type === 'revive_once').reduce((m, e) => Math.max(m, e.value), 0);
  return { lifesteal: sum('lifesteal'), thorns: sum('thorns'), doubleStrike: sum('double_strike_chance'), shieldStart: sum('shield_start'),
    executeBelow: s.cards.filter(e => e.type === 'execute_below').reduce((m, e) => Math.max(m, e.value), 0), reviveCharges: s.revivesLeft, reviveHpPct: revive || TUNING.reviveHpPct };
}
function prepare(c: CompanyState, s: ShiftState): ShiftState {
  const crew = buildCrew(c, s.cards, s.crewHp);
  if (!crew.length) fail('The crew needs at least one monster.');
  const battle = simulateBattle({ crew, enemies: generateParty(s.seed, s.floor, s.wave), seed: `${s.seed}:${s.floor}:${s.wave}`, mods: cardMods(s) });
  return { ...s, stage: 'battle', battle, offer: null };
}
export function startShift(c: CompanyState, floor: number): CompanyState {
  if (c.shift) fail('A shift is already in progress.');
  if (!Number.isInteger(floor) || floor < 1 || floor > c.floor.unlocked) fail('That floor is still locked.');
  const shift: ShiftState = {
    seed: `${c.seed}:shift:${c.counters.shifts}`, floor, wave: 1, stage: 'battle', cardIds: [], cards: [], crewHp: {}, revivesLeft: 0,
    battle: null, offer: null, earned: { gold: 0, souls: 0, xp: 0, items: [], kills: 0, waves: 0 }, lastReward: null,
  };
  const started = { ...c, counters: { ...c.counters, shifts: c.counters.shifts + 1 } };
  return { ...started, shift: prepare(started, shift) };
}
export function goldFind(c: CompanyState): number {
  return companyBonus(c).goldfind + c.lineup.reduce((t, uid) => {
    const m = c.monsters.find(x => x.uid === uid); return t + (m ? monsterStats(c, m).goldfind : 0);
  }, 0);
}
export function waveGold(floor: number, wave: number): number {
  const kind = waveKind(wave);
  return TUNING.goldPerWave * TUNING.goldFloorGrowth ** (floor - 1) * (1 + 0.05 * (wave - 1)) * (kind === 'champion' ? 6 : kind === 'elite' ? 2.5 : 1);
}
export function drawCards(s: ShiftState): string[] {
  const rng = createRng(s.seed, `v04-cards:${s.wave}`);
  const weights = { common: 70, rare: 25, epic: 5 };
  const picks: string[] = [];
  for (let guard = 0; picks.length < Math.min(3, CONTENT.cards.length) && guard < 200; guard++) {
    const roll = rng.nextFloat() * 100;
    const rarity = roll < weights.epic ? 'epic' : roll < weights.epic + weights.rare ? 'rare' : 'common';
    const pool = CONTENT.cards.filter(card => card.rarity === rarity && !picks.includes(card.id));
    const fallback = CONTENT.cards.filter(card => !picks.includes(card.id));
    const from = pool.length ? pool : fallback;
    picks.push(from[Math.floor(rng.nextFloat() * from.length)]!.id);
  }
  return picks;
}
function rollDrop(c: CompanyState, s: ShiftState): { defId: string; rarity: Rarity } | null {
  const kind = waveKind(s.wave);
  const rng = createRng(s.seed, `v04-drop:${s.wave}`);
  const chance = kind === 'champion' ? 1 : kind === 'elite' ? TUNING.eliteDropChance : TUNING.dropChance;
  if (rng.nextFloat() >= chance) return null;
  const boost = 1 + c.attributes.luck * 0.03 + s.floor * 0.01 + (kind === 'champion' ? 1 : 0);
  const weights = RARITY_IDS.map(r => DROP_RARITY_WEIGHTS[r] * (r === 'common' ? 1 : boost));
  let roll = rng.nextFloat() * weights.reduce((a, b) => a + b, 0);
  let rarity: Rarity = 'common';
  for (let i = 0; i < weights.length; i++) { roll -= weights[i]!; if (roll < 0) { rarity = RARITY_IDS[i]!; break; } }
  const gear = CONTENT.gear;
  return { defId: gear[Math.floor(rng.nextFloat() * gear.length)]!.id, rarity };
}
export function resolveBattle(c: CompanyState): CompanyState {
  const s = c.shift;
  if (!s || s.stage !== 'battle' || !s.battle) fail('There is no battle to resolve.');
  const shift = s!, result = shift.battle!;
  const cardSum = (type: string) => shift.cards.filter(e => e.type === type).reduce((t, e) => t + e.value, 0);
  const kind = waveKind(shift.wave);
  const souls = Math.round((result.kills + (kind === 'champion' && result.winner === 'crew' && !result.retreat ? 4 : 0)) * TUNING.soulsPerKill * (1 + (shift.floor - 1) * 0.15) * (1 + cardSum('souls_pct') / 100));
  let next: CompanyState = { ...c, souls: c.souls + souls, counters: { ...c.counters, kills: c.counters.kills + result.kills } };
  const earned = { ...shift.earned, souls: shift.earned.souls + souls, kills: shift.earned.kills + result.kills };
  if (result.winner !== 'crew') {
    return { ...next, shift: { ...shift, stage: 'lost', battle: null, earned, lastReward: { gold: 0, souls, xp: 0 } } };
  }
  const base = waveGold(shift.floor, shift.wave);
  let gold = Math.round(base * (1 + goldFind(c) / 100) * (1 + cardSum('gold_pct') / 100) * (result.retreat ? 0.5 : 1) + base * 0.25 * result.bonusGold);
  const floorClear = shift.wave === 10;
  if (floorClear) gold += Math.round(base * 2);
  const xp = Math.round(TUNING.xpPerWave * TUNING.xpFloorGrowth ** (shift.floor - 1) * (kind === 'champion' ? 3 : kind === 'elite' ? 1.5 : 1));
  next = addXp({ ...next, gold: next.gold + gold, counters: { ...next.counters, waves: next.counters.waves + 1 } }, next.lineup, xp);
  const drop = rollDrop(c, shift);
  let itemUid: string | undefined;
  if (drop) { itemUid = `i:${next.nextUid}`; next = grantItem(next, drop.defId, drop.rarity); }
  // Recover between waves: knocked-out monsters stand back up at 25%, everyone heals.
  const heal = TUNING.waveHealPct + cardSum('heal_after_wave');
  const crewHp: Record<string, number> = {};
  for (const unit of result.units.filter(u => u.side === 'crew')) {
    const hp = result.crewHp[unit.id] ?? unit.maxHp;
    const standing = hp > 0 ? hp : Math.round(unit.maxHp * TUNING.reviveHpPct / 100);
    crewHp[unit.id] = Math.min(unit.maxHp, Math.round(standing + unit.maxHp * heal / 100));
  }
  const reward = { gold, souls, xp, item: itemUid, floorClear };
  const doneEarned = { ...earned, gold: earned.gold + gold, xp: earned.xp + xp, waves: earned.waves + 1, items: itemUid ? [...earned.items, itemUid] : earned.items };
  const revivesLeft = Math.max(0, shift.revivesLeft - result.revivesUsed);
  if (floorClear) {
    return { ...next, floor: { unlocked: Math.max(next.floor.unlocked, shift.floor + 1), bestCleared: Math.max(next.floor.bestCleared, shift.floor) },
      shift: { ...shift, stage: 'won', battle: null, crewHp, revivesLeft, earned: doneEarned, lastReward: reward } };
  }
  const picking: ShiftState = { ...shift, stage: 'pick', battle: null, crewHp, revivesLeft, earned: doneEarned, lastReward: reward };
  return { ...next, shift: { ...picking, offer: drawCards(picking) } };
}
export function pickCard(c: CompanyState, cardId: string): CompanyState {
  const s = c.shift;
  if (!s || s.stage !== 'pick' || !s.offer?.includes(cardId)) fail('That card is not on offer.');
  const card = CONTENT.cards.find(x => x.id === cardId) ?? fail('Unknown card.');
  const shift: ShiftState = { ...s!, cardIds: [...s!.cardIds, cardId], cards: [...s!.cards, card!.effect], wave: s!.wave + 1,
    revivesLeft: s!.revivesLeft + (card!.effect.type === 'revive_once' ? 1 : 0) };
  return { ...c, shift: prepare(c, shift) };
}
export function endShift(c: CompanyState): CompanyState {
  if (!c.shift) fail('No shift in progress.');
  const refresh = c.tavern.refresh + 1;
  return { ...c, shift: null, tavern: { refresh, candidates: rollCandidates(c, refresh) } };
}
/** Leave mid-shift: keep everything already paid; an unresolved battle pays nothing. */
export const abandonShift = endShift;
