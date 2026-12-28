import { shareMult } from './buyout';
import { createRng } from '../../engine/rng';
import { GEAR_MAX_LEVEL, MAX_RANK, RARITY_MULT, SOUL_EFFECT, STAT_CAPS, UNLOCKS } from './data';
import { GEMS, reviewRaids } from './data05';
import { gearDef } from './content';
import { attributeCost, canPromote, gearLevelCost, hireCost, rankCap, soulCost } from './economy';
import { fullAmount } from './format'; // v0.10-int
import { hireCostFor, recruitLevel, rollTavernType } from './roster';
import { deskWaiting, stationBest } from './staffing';
import { bonesLevelCost, rescaleAffix, rollAffix } from './forge';
import { bonesHeld, currencyLabel, mergedPrice, payBones } from './currency'; // v1.0 E9 currency merge
import type { CompanyState } from './company';
import { bump } from './lifetime';
import { recordMilestone } from './milestones'; // v0.8 X-07
import { talentBonus } from './talents';
import { rollIdentity, type MonsterIdentity } from './names';
import { monsterRarity, recruitRarity } from './recruit';
import { bestiaryOnHire } from './bestiary/hooks'; // E4 (docs/75 §4): no-op without the bestiary slice
import { capFor, capsOn, clampGearGrade, crewGradeCap, crewGradeOpen, gearGradeOpen, gearLevelCapFor, rankCapped, tavernTierCap, whyCapped, type CapsShape } from './caps'; // v1 E8 caps
import { monsterLevelCap } from './careers'; // v1 E8 caps
import { RARITY_IDS, type MonsterRarity, type Affix, type CoreId, type ItemInstance, type MonsterId, type Rarity, type Slot, type SubId } from './types';
import { onTrial } from './trialState'; // v1.0 S3
import { featureOn } from './features'; // S3: flatHires

const fail = (message: string): never => { throw new Error(message); };
// v0.10-int: a price that is not a finite, non-negative number is refused (it used to pass `gold < NaN` and charge NaN);
// the message stays readable past 2^53 (fullAmount, not "1e+21").
const spend = (c: CompanyState, gold: number): CompanyState => (!(Number.isFinite(gold) && gold >= 0) ? fail('That price is off the books. Nothing was charged.')
  : c.gold < gold ? fail(`Not enough gold (${fullAmount(gold)} needed).`) : { ...c, gold: c.gold - gold });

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
  if (c.counters.raidsWon < reviewRaids(c.rank)) fail(`Performance review: win ${reviewRaids(c.rank)} raids first (${c.counters.raidsWon} so far).`);
  if (rankCapped(c)) fail(whyCapped(c, 'rank') ?? 'Your rank is at this dungeon\'s cap.'); // v1 E8 caps
  // v0.6: every promotion pays a gem bonus (design §17.1). v0.8 X-07: once per rank for the company's lifetime.
  const rank = c.rank + 1, paid = rank > (c.milestones?.rank ?? 0);
  return recordMilestone({ ...c, rank, gems: (c.gems ?? 0) + (paid ? GEMS.promotion : 0), counters: { ...c.counters, promotions: c.counters.promotions + 1 } }, 'rank', rank);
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
  // v0.7 roster: each candidate's tier is rolled by rank, then a type of that tier (rank 1 rolls commons exactly as before).
  return [0, 1, 2].map(() => rollTavernType(c.rank, rng, tavernTierCap(c))); // v1 E8: undefined while the caps are off
}
/** The exact identities on offer in the tavern (older saves without stored offers get them derived once). */
export function tavernOffers(c: CompanyState): MonsterIdentity[] {
  const stored = c.tavern.offers;
  return c.tavern.candidates.map((type, i) => stored?.[i] ?? rollIdentity(type, `${c.seed}:tavern:${c.tavern.refresh}:${i}`));
}
/** v0.7: the rarity of each recruit on offer (never below the type's tier; older saves derive it from the same key). */
export function tavernRarities(c: CompanyState): MonsterRarity[] {
  const stored = c.tavern.rarities;
  return c.tavern.candidates.map((type, i) => monsterRarity({ type, rarity: stored?.[i] ?? recruitRarity(type, c.rank, `${c.seed}:tavern:${c.tavern.refresh}:${i}`, crewGradeCap(c)) }));
}
/** New faces in the tavern (after each raid). */
export function refreshTavern(c: CompanyState, refresh = c.tavern.refresh + 1): CompanyState['tavern'] {
  const candidates = rollCandidates(c, refresh);
  return { candidates, refresh, offers: candidates.map((type, i) => rollIdentity(type, `${c.seed}:tavern:${refresh}:${i}`)),
    rarities: candidates.map((type, i) => recruitRarity(type, c.rank, `${c.seed}:tavern:${refresh}:${i}`, crewGradeCap(c))) };
}
/** v0.7: gold for the next hire, after the Strategy Board HR discount. */
/** Cheapest hire on offer right now (for badges); each candidate's own price is hireCostFor. */
export const hirePrice = (c: CompanyState) => { const offers = c.tavern.candidates.map((t, i) => hireCostFor(c, t, tavernRarities(c)[i])); return offers.length ? Math.min(...offers) : Math.round(hireCost(c.monsters.length) * talentBonus(c).hireCostMult); };
/** v0.8 recruiting D2: Exit Interview vouchers held (a free tavern hire each). */
export const exitVouchers = (c: Pick<CompanyState, 'exitVouchers'>) => c.exitVouchers ?? 0;
/**
 * Hire tavern candidate `index`. With `{ voucher: true }` (v0.8 recruiting D2) one Exit Interview voucher pays instead of
 * gold; the recruit is otherwise a normal hire (same level, counts toward head count, stationed at the best open desk).
 */
export function hire(c: CompanyState, index: number, opts: { voucher?: boolean } = {}): CompanyState {
  return stationBest(hireUnplaced(c, index, opts), `m:${c.nextUid}`);
}
/** `hire` without the posting step (Package B bulk hire posts the whole batch once, with `staffAll`). */
export function hireUnplaced(c: CompanyState, index: number, opts: { voucher?: boolean } = {}): CompanyState {
  const type = c.tavern.candidates[index];
  if (!type) fail('No candidate in that spot.');
  // v0.7 roster: the price follows the recruit's rarity (×1 / ×2 / ×4 / ×8), and the recruit keeps that rarity.
  const identity = tavernOffers(c)[index]!, rarity = tavernRarities(c)[index]!;
  if (!crewGradeOpen(c, rarity)) fail(whyCapped(c, 'crewGrade', rarity)!); // v1 E8: an offer an older save kept over the cap
  const cost = hireCostFor(c, type!, rarity);
  if (opts.voucher && exitVouchers(c) <= 0) fail('No Exit Interview voucher to use.');
  if (opts.voucher && cost === 0) fail('This hire is already free. Keep the voucher.');
  // S3 (flatHires, the lead's desk rule): a 0-price hire needs an open desk the break room can't fill.
  if (featureOn('flatHires') && cost === 0 && !deskWaiting(c)) fail('A free hire needs an open desk.');
  const paid = bump(opts.voucher ? { ...c, exitVouchers: exitVouchers(c) - 1 } : spend(c, cost), 'hires');
  const uid = `m:${c.nextUid}`;
  const monsters = [...c.monsters, { uid, type: type!, level: recruitLevel(c, 'tavern'), xp: 0, gear: {}, ...identity, rarity }]; // v0.8 WP-07: half the top-5 average
  const next = replacementFor(c);
  const candidates = c.tavern.candidates.map((id, i) => (i === index ? next.type : id));
  const offers = tavernOffers(c).map((o, i) => (i === index ? rollIdentity(candidates[i]!, `${c.seed}:hire:${c.nextUid}`) : o));
  const rarities = tavernRarities(c).map((r, i) => (i === index ? next.rarity : r));
  return bestiaryOnHire({ ...paid, monsters, nextUid: c.nextUid + 1, tavern: { ...c.tavern, candidates, offers, rarities } }, type!); // E4
}
/** The recruit who takes a hired candidate's seat: seeded by the hire's uid number, so a reload offers the same one. */
export function replacementFor(c: Pick<CompanyState, 'seed' | 'rank' | 'nextUid'> & Partial<CapsShape>, uidNo = c.nextUid): { type: MonsterId; rarity: MonsterRarity } {
  const type = rollTavernType(c.rank, createRng(c.seed, `v04-hire:${uidNo}`), tavernTierCap(c));
  return { type, rarity: recruitRarity(type, c.rank, `${c.seed}:hire:${uidNo}`, crewGradeCap(c)) };
}
export const xpToNext = (level: number) => Math.round(20 * 1.15 ** (level - 1));
export function addXp(c: CompanyState, uids: string[], xp: number): CompanyState {
  return { ...c, monsters: c.monsters.map(m => {
    if (!uids.includes(m.uid)) return m;
    // v0.7 careers: 25 levels per rank plus 25 per Career Renewal star. v1 E8: and the dungeon cap (frozen over it).
    const cap = monsterLevelCap(c, m);
    let { level, xp: have } = m; have += Math.round(xp * shareMult(c));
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
export function grantItem(c: CompanyState, defId: string, rarity: Rarity, level = 1, affix?: Affix): CompanyState {
  // v1 E8: every new item (drops, chests, supervisors, rewards) obeys the gear grade and level caps. Off: unchanged.
  if (capsOn(c) && (!gearGradeOpen(c, rarity) || level > capFor(c, 'gearLevel'))) {
    rarity = clampGearGrade(c, rarity); level = Math.max(1, Math.min(level, capFor(c, 'gearLevel')));
    affix = rarity === 'common' || !affix ? undefined : rescaleAffix({ uid: '', defId, rarity, level, affix }).affix;
  }
  const item: ItemInstance = { uid: `i:${c.nextUid}`, defId, rarity, level, ...(affix ? { affix } : {}) };
  let next: CompanyState = { ...c, inventory: [...c.inventory, item], nextUid: c.nextUid + 1 };
  if (next.inventory.length > 200) {
    // Mechanics audit A-03: sell the least valuable junk (oldest on a tie), never a levelled uncommon ahead of a fresh common.
    const worn = new Set(next.monsters.flatMap(m => Object.values(m.gear))); // Q2 perf: one pass, not equippedBy per item (same test)
    const junk = next.inventory.filter(i => (i.rarity === 'common' || i.rarity === 'uncommon') && !i.locked && !worn.has(i.uid) && i.uid !== item.uid && next.audit?.item !== i.uid && !(i.mastery ?? 0)) // review I1: never the audited or a mastered item
      .reduce<ItemInstance | undefined>((best, i) => (!best || itemValue(i) < itemValue(best) ? i : best), undefined);
    if (junk) next = { ...withoutItems(next, [junk.uid]), gold: next.gold + itemValue(junk) };
  }
  return next;
}
export function equip(c: CompanyState, monsterUid: string, itemUid: string): CompanyState {
  const item = c.inventory.find(i => i.uid === itemUid) ?? fail('No such item.');
  if (!c.monsters.some(m => m.uid === monsterUid)) fail('No such monster.');
  if (onTrial(c, monsterUid)) fail('Trial recruits work in their own clothes. Keep them first.'); // v1.0 S3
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
  if (c.rank < UNLOCKS.forgeUpgrade) fail(`Forge upgrades open at rank ${UNLOCKS.forgeUpgrade}.`); // v0.8 WP-14: rank-1 bones sink
  const item = c.inventory.find(i => i.uid === itemUid) ?? fail('No such item.');
  if (item!.level >= GEAR_MAX_LEVEL) fail('Already at level 100.');
  if (item!.level >= gearLevelCapFor(c, item!)) fail((gearGradeOpen(c, item!.rarity) ? whyCapped(c, 'gearLevel') : whyCapped(c, 'gearGrade', item!.rarity)) ?? 'At this dungeon\'s gear level cap.'); // v1 E8
  const { gold, bones } = levelItemCost(item!);
  if (bonesHeld(c) < bones) fail(`Not enough ${currencyLabel('bones', { lower: true })} (${bones} needed).`);
  const paid = payBones(spend(c, gold), bones);
  return { ...paid, inventory: paid.inventory.map(i => (i.uid === itemUid ? rescaleAffix({ ...i, level: i.level + 1 }) : i)) };
}
/**
 * v0.6 Forge price of one upgrade: bones plus half the v0.5 gold price (design §17.3). v1.0 E9: with the currency merge
 * on, the whole price is gold (gold + bones at 1:1) and `bones` is 0.
 */
export function levelItemCost(item: Pick<ItemInstance, 'level' | 'rarity'>): { gold: number; bones: number } {
  return mergedPrice(levelItemParts(item));
}
/** The upgrade price in its two shipped parts, whatever the switch (the simulator ranks gear by the gold part). */
export function levelItemParts(item: Pick<ItemInstance, 'level' | 'rarity'>): { gold: number; bones: number } {
  return { gold: Math.round(gearLevelCost(item.level, item.rarity) / 2), bones: bonesLevelCost(item.level, item.rarity) };
}
export function mergeCandidates(c: CompanyState, itemUid: string): ItemInstance[] {
  const item = c.inventory.find(i => i.uid === itemUid);
  if (!item) return [];
  if (inAudit(c, itemUid)) return [];
  return c.inventory
    .filter(i => !inAudit(c, i.uid))
    // Copies another monster is wearing are never consumed (review I4): unequip them first to merge them.
    .filter(i => i.uid !== itemUid && i.defId === item.defId && i.rarity === item.rarity && !i.locked && !equippedBy(c, i.uid))
    .sort((a, b) => a.level - b.level)
    .slice(0, 2);
}
/**
 * v0.8 exploit fix X-09 (doc 34): the level a merged item keeps at its new rarity. Upgrades cost more at higher
 * rarities, so carrying a cheap copy's level up the ladder was a discount (a common levelled to 100 merged into a
 * legendary L100 for 34% of the price). The merged item keeps the highest level whose upgrade gold at the new rarity
 * is no more than the kept copy's upgrade gold at the old one (never above the old level).
 */
export function carriedLevel(level: number, from: Rarity, to: Rarity): number {
  const top = Math.max(1, Math.floor(level));
  let spent = 0;
  for (let l = 1; l < top; l++) spent += levelItemParts({ level: l, rarity: from }).gold;
  let at = 1, paid = 0;
  while (at < top) { const step = levelItemParts({ level: at, rarity: to }).gold; if (paid + step > spent) break; paid += step; at++; }
  return at;
}
export function mergeItems(c: CompanyState, itemUid: string): CompanyState {
  requireSmith(c);
  const item = c.inventory.find(i => i.uid === itemUid) ?? fail('No such item.');
  const index = RARITY_IDS.indexOf(item!.rarity);
  if (index === RARITY_IDS.length - 1) fail('Absurd is as absurd as it gets.');
  const next = RARITY_IDS[index + 1]!;
  if (next === 'absurd' && c.rank < UNLOCKS.absurdMerge) fail(`Absurd merges unlock at rank ${UNLOCKS.absurdMerge}.`);
  if (!gearGradeOpen(c, next)) fail(whyCapped(c, 'gearGrade', next)!); // v1 E8 caps
  const others = mergeCandidates(c, itemUid);
  if (others.length < 2) fail('Merging needs three copies of the same item and rarity that are unlocked and not worn by another monster.');
  const level = carriedLevel(Math.max(item!.level, ...others.map(o => o.level)), item!.rarity, next); // v0.8 X-09
  // v0.6: the kept copy keeps its affix (or inherits one from a consumed copy); reaching rare+ guarantees one.
  const affix = item!.affix ?? others.find(o => o.affix)?.affix ?? rollAffix(`${c.seed}:merge:${itemUid}:${next}`, next, level);
  const merged = bump(withoutItems(c, others.map(o => o.uid)), 'merges');
  // v0.7 Item Audits: the merged item keeps the best mastery and the deepest audit of the three.
  const all = [item!, ...others];
  const mastery = Math.max(...all.map(i => i.mastery ?? 0)), auditDepth = Math.max(...all.map(i => i.auditDepth ?? 0));
  const audit = { ...(mastery > 0 ? { mastery } : {}), ...(auditDepth > 0 ? { auditDepth } : {}) };
  return { ...merged, inventory: merged.inventory.map(i => (i.uid === itemUid ? rescaleAffix({ ...i, rarity: next, level, ...(affix ? { affix } : {}), ...audit }) : i)) };
}
export const toggleLock = (c: CompanyState, itemUid: string): CompanyState =>
  ({ ...c, inventory: c.inventory.map(i => (i.uid === itemUid ? { ...i, locked: !i.locked } : i)) });
/** Lead-dev ruling A-18: an item out for audit is untouchable until the audit closes. */
export const inAudit = (c: Pick<CompanyState, 'audit'>, uid: string) => c.audit?.item === uid;
export function sellItem(c: CompanyState, itemUid: string): CompanyState {
  const item = c.inventory.find(i => i.uid === itemUid) ?? fail('No such item.');
  if (inAudit(c, itemUid)) fail('That item is out for audit. Close the audit first.');
  if (item!.locked) fail('Unlock the item before selling it.');
  if (equippedBy(c, itemUid)) fail('Unequip the item before selling it.');
  return { ...withoutItems(c, [itemUid]), gold: c.gold + itemValue(item!) };
}

// ---------- v0.6.1 rename (Tommy: "rename demons, for a fee of course, because business") ----------
/** Name-change paperwork fee: grows with company rank. */
export const renameFee = (c: Pick<CompanyState, 'rank'>) => Math.round(150 * 1.6 ** (c.rank - 1));
export const NAME_MAX = 24;
export function renameMonster(c: CompanyState, uid: string, raw: string): CompanyState {
  const name = raw.replace(/[\u0000-\u001f\u007f]/g, '').replace(/\s+/g, ' ').trim();
  if (!name) fail('A name needs at least one character.');
  if (name.length > NAME_MAX) fail(`Names are at most ${NAME_MAX} characters.`);
  if (!c.monsters.some(m => m.uid === uid)) fail('No such monster.');
  const fee = renameFee(c);
  if (c.gold < fee) fail(`The name-change form costs ${fee} gold.`);
  return { ...c, gold: c.gold - fee, monsters: c.monsters.map(m => (m.uid === uid ? { ...m, name } : m)) };
}
