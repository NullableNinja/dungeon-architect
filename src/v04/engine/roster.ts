import { bump } from './lifetime';
import type { DungeonState } from './dungeon';
import { talentBonus } from './talents';
import { createRng } from '../../engine/rng';
import { MONSTERS, monsterTier } from './data';
import { CONTRACT, MYTHIC_CONTRACT, PROMOTE, RARITY_HIRE_MULT, TAVERN_TIERS, tavernTierOdds } from './data07';
import { hireCost } from './economy';
import { hireDiscountPct } from './careers';
import { dungeonOf, stationedIn, withoutMonsters } from './dungeon';
import { stationBest } from './staffing';
import { rollIdentity } from './names';
import { monsterRarity, nextRarity, rarityIndex } from './recruit';
import type { CompanyState } from './company';
import { MONSTER_IDS, type MonsterId, type MonsterInstance, type MonsterRarity, type MonsterTier } from './types';

/**
 * v0.7 Expanded Roster (design §13) and ranked monsters (Tommy): tier-rolled tavern candidates, rarity-priced hires,
 * gem Hiring and Mythic Contracts, promotion by merging three of a kind, and a mythic grant hook for later rewards.
 */
type Rng = { nextFloat(): number };
const fail = (message: string): never => { throw new Error(message); };

/** Types the tavern can offer from one tier at this rank (common types keep their v0.4 unlock ranks). */
export const tierPool = (tier: MonsterTier, rank: number): MonsterId[] =>
  MONSTER_IDS.filter(id => monsterTier(id) === tier && MONSTERS[id].unlockRank <= rank);
export const LEGENDARY_IDS: MonsterId[] = MONSTER_IDS.filter(id => monsterTier(id) === 'legendary');

/** One tavern candidate: roll the tier by rank, then a type from that tier. At rank 1 no tier roll is drawn. */
export function rollTavernType(rank: number, rng: Rng): MonsterId {
  const odds = tavernTierOdds(rank);
  let tier: MonsterTier = 'common';
  if (odds.common < 100) {
    let roll = rng.nextFloat() * 100;
    for (const t of TAVERN_TIERS) { roll -= odds[t]; if (roll < 0) { tier = t; break; } }
  }
  const pool = tierPool(tier, rank).length ? tierPool(tier, rank) : tierPool('common', rank);
  return pool[Math.floor(rng.nextFloat() * pool.length)]!;
}

/** Gold to hire a recruit: the v0.4 staff-count price × the rarity multiplier, less Recruitment careers. */
export function hireCostFor(c: CompanyState, type: MonsterId, rarity?: MonsterRarity): number {
  const base = hireCost(c.monsters.length) * RARITY_HIRE_MULT[monsterRarity({ type, rarity })];
  return Math.round(base * (1 - hireDiscountPct(c) / 100) * talentBonus(c).hireCostMult); // careers + Strategy Board
}

// ---------- contracts ----------
const pityOf = (n: number | undefined) => Math.max(0, Math.floor(n ?? 0));
export const contractPity = (c: CompanyState) => pityOf(c.contractPity);
export const mythicPity = (c: CompanyState) => pityOf(c.mythicPity);
const ownedTypes = (c: CompanyState, atRarity?: MonsterRarity) => new Set(c.monsters.filter(m => !atRarity || monsterRarity(m) === atRarity).map(m => m.type));
/** True when the next Hiring Contract guarantees a legendary type not yet on staff (if any remain). */
export function contractGuaranteesNew(c: CompanyState): boolean {
  const owned = ownedTypes(c);
  return contractPity(c) >= CONTRACT.pity - 1 && LEGENDARY_IDS.some(id => !owned.has(id));
}
/** True when the next Mythic Contract guarantees a type you have no mythic of yet. */
export function mythicGuaranteesNew(c: CompanyState): boolean {
  const owned = ownedTypes(c, 'mythic');
  return mythicPity(c) >= MYTHIC_CONTRACT.pity - 1 && LEGENDARY_IDS.some(id => !owned.has(id));
}
function signContract(c: CompanyState, kind: 'legendary' | 'mythic'): CompanyState {
  const terms = kind === 'mythic' ? MYTHIC_CONTRACT : CONTRACT;
  if ((c.gems ?? 0) < terms.gems) fail(`A ${kind === 'mythic' ? 'Mythic' : 'Hiring'} Contract costs ${terms.gems} gems.`);
  const rng = createRng(c.seed, `v07-${kind}-contract:${c.nextUid}`);
  const owned = ownedTypes(c, kind === 'mythic' ? 'mythic' : undefined);
  const guarantee = kind === 'mythic' ? mythicGuaranteesNew(c) : contractGuaranteesNew(c);
  const pool = guarantee ? LEGENDARY_IDS.filter(id => !owned.has(id)) : LEGENDARY_IDS;
  const type = pool[Math.floor(rng.nextFloat() * pool.length)]!;
  const uid = `m:${c.nextUid}`;
  const recruit: MonsterInstance = { uid, type, level: 1, xp: 0, gear: {}, ...rollIdentity(type, `${c.seed}:${kind}-contract:${c.nextUid}`), rarity: kind };
  const pity = owned.has(type) ? (kind === 'mythic' ? mythicPity(c) : contractPity(c)) + 1 : 0;
  const next: CompanyState = { ...c, gems: (c.gems ?? 0) - terms.gems, monsters: [...c.monsters, recruit], nextUid: c.nextUid + 1, ...(kind === 'mythic' ? { mythicPity: pity } : { contractPity: pity }) };
  return stationBest(bump(next, 'hires'), uid); // review M5: contract recruits count as hires
}
/**
 * Hiring Contract: 150 gems for a guaranteed legendary recruit (a legendary type), seeded by the company seed and
 * nextUid so a reload gives the same recruit. Pity: the third contract in a row without a new type guarantees one.
 */
export const hireContract = (c: CompanyState): CompanyState => signContract(c, 'legendary');
/** Mythic Contract: 600 gems for a mythic recruit of a legendary type; same pity rule, counted on mythic types owned. */
export const mythicContract = (c: CompanyState): CompanyState => signContract(c, 'mythic');
/** Engine hook for later rewards (buyouts, events, the album): raise one employee to mythic. */
export function grantMythic(c: CompanyState, uid: string): CompanyState {
  const m = c.monsters.find(x => x.uid === uid) ?? fail('No such monster.');
  if (monsterRarity(m!) === 'mythic') fail('Already mythic.');
  return { ...c, monsters: c.monsters.map(x => (x.uid === uid ? { ...x, rarity: 'mythic' as const } : x)) };
}

// ---------- promotion by merge ----------
/** Gold fee to promote from `rarity` to the next one. */
export const promoteFee = (c: Pick<CompanyState, 'rank'>, rarity: MonsterRarity) =>
  Math.round(PROMOTE.feeBase * PROMOTE.feeTierGrowth ** rarityIndex(rarity) * PROMOTE.feeRankGrowth ** (c.rank - 1));
/** Rarity a merge would reach, or null when this rarity can't be promoted by merging (epic and above). */
export function promotionTarget(rarity: MonsterRarity): MonsterRarity | null {
  const up = nextRarity(rarity);
  return up && rarityIndex(up) <= rarityIndex(PROMOTE.maxRarity) ? up : null;
}
/** Monsters guarding the dungeon under raid can't be consumed (it covers boss rooms during a battle). */
export const lockedByRaid = (c: CompanyState, uid: string) => !!c.raid && stationedIn(dungeonOf(c, c.raid.dungeon)).includes(uid);
/** Least-invested first: no renewals, no career, lowest level. */
const investment = (m: MonsterInstance) => (m.renewals ?? 0) * 1e6 + (m.career ? 1e4 : 0) + m.level;
/** Same-type, same-rarity coworkers that could be consumed to promote `keepUid` (pinned ones only when asked). */
export function promoteDonors(c: CompanyState, keepUid: string, opts: { includePinned?: boolean } = {}): MonsterInstance[] {
  const keep = c.monsters.find(m => m.uid === keepUid);
  if (!keep) return [];
  const rarity = monsterRarity(keep);
  return c.monsters
    .filter(m => m.uid !== keepUid && m.type === keep.type && monsterRarity(m) === rarity && !lockedByRaid(c, m.uid) && (opts.includePinned || !m.keepLoadout))
    .sort((a, b) => investment(a) - investment(b));
}
export interface PromotePreview { keep: MonsterInstance; donors: MonsterInstance[]; from: MonsterRarity; to: MonsterRarity; level: number; fee: number; result: MonsterInstance }
/** What a promotion would do (throws a readable error when it can't happen). */
export function promotePreview(c: CompanyState, keepUid: string, donorUids: readonly string[], opts: { includePinned?: boolean } = {}): PromotePreview {
  const keep = c.monsters.find(m => m.uid === keepUid) ?? fail('No such monster.');
  const from = monsterRarity(keep!);
  const to = promotionTarget(from) ?? fail('Merging reaches epic at most. Legendary and mythic come from contracts.');
  const ids = [...new Set(donorUids)];
  if (ids.length !== 2 || ids.includes(keepUid)) fail('Promotion takes the kept employee plus two others.');
  const donors = ids.map(uid => c.monsters.find(m => m.uid === uid) ?? fail('No such monster.'));
  for (const d of donors) {
    if (d.type !== keep!.type || monsterRarity(d) !== from) fail('All three must be the same type and rarity.');
    if (lockedByRaid(c, d.uid)) fail(`${d.name ?? 'That employee'} is defending the dungeon under raid.`);
    if (d.keepLoadout && !opts.includePinned) fail(`${d.name ?? 'That employee'} is pinned. Choose them explicitly to merge them.`);
  }
  const level = Math.max(keep!.level, ...donors.map(d => d.level));
  const top = [keep!, ...donors].find(m => m.level === level)!;
  return { keep: keep!, donors, from, to: to!, level, fee: promoteFee(c, from), result: { ...keep!, rarity: to!, level, xp: top.xp } };
}
/**
 * Promote by merge: three of the same type and rarity become one of the next rarity (up to epic). The kept employee
 * keeps name, look, personality, career, renewals and gear; its level becomes the highest of the three. The two others
 * leave the company: they are unstationed and their gear goes back to the stockroom.
 */
export function promoteMonster(c: CompanyState, keepUid: string, donorUids: readonly string[], opts: { includePinned?: boolean } = {}): CompanyState {
  const preview = promotePreview(c, keepUid, donorUids, opts);
  if (c.gold < preview.fee) fail(`The promotion paperwork costs ${preview.fee} gold.`);
  const gone = preview.donors.map(d => d.uid);
  // Critic review: a promotion must not silently empty a post. If the kept employee has no post of its own, it steps
  // into the post of the first donor that had one (same type, now stronger).
  const posted = (uid: string) => c.dungeons.some(d => Object.values(d.rooms).some(r => r.includes(uid)) || Object.values(d.bosses).some(b => b.includes(uid)));
  const heir = posted(keepUid) ? null : gone.find(posted) ?? null;
  const inherit = (d: DungeonState): DungeonState => heir === null ? d : {
    ...d,
    rooms: Object.fromEntries(Object.entries(d.rooms).map(([k, v]) => [k, v.map(u => (u === heir ? keepUid : u))])),
    bosses: { mini: d.bosses.mini.map(u => (u === heir ? keepUid : u)), mid: d.bosses.mid.map(u => (u === heir ? keepUid : u)), final: d.bosses.final.map(u => (u === heir ? keepUid : u)) },
  };
  return {
    ...c, gold: c.gold - preview.fee,
    dungeons: c.dungeons.map(d => withoutMonsters(inherit(d), gone)),
    // Mechanics audit A-19: donors also leave any post in a parked division's track (as station() does).
    ...(c.divisions ? { divisions: Object.fromEntries(Object.entries(c.divisions).map(([id, list]) => [id, list?.map(d => withoutMonsters(d, gone))])) } : {}),
    monsters: c.monsters.filter(m => !gone.includes(m.uid)).map(m => (m.uid === keepUid ? preview.result : m)),
  };
}
