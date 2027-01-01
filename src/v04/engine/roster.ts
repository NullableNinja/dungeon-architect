import { bump } from './lifetime';
import { payContract } from './store/gemRules'; // E5 Store seam
import { ladderFactor, rankDungeon } from './econV2'; // E1b: economy v2, every sink on the ladder (×1 off)
import type { DungeonState } from './dungeon';
import { talentBonus } from './talents';
import { createRng } from '../../engine/rng';
import { MONSTERS, monsterTier } from './data';
import { CONTRACT, EXIT_INTERVIEW, FLAT_HIRE, MYTHIC_CONTRACT, PROMOTE, RARITY_HIRE_MULT, TAVERN_TIERS, tavernTierOdds } from './data07';
import { hireCost } from './economy';
import { hireDiscountPct } from './careers';
import { dungeonOf, stationedIn, withoutMonsters } from './dungeon';
import { deskCount, stationBest } from './staffing';
import { ECON, LITE_R6 } from './econFlag'; // Package B Lite + R6
import { raidPot } from './data05';
import { EMPLOYEE_NAMES, rollIdentity } from './names';
import { MONSTER_LOOKS } from './monsterLooks'; // v0.8 WP-07
import { MONSTER_LEVEL_CAP } from './data'; // v0.8 WP-07
import { monsterRarity, nextRarity, rarityIndex } from './recruit';
import type { CompanyState } from './company';
import { MONSTER_IDS, type MonsterId, type MonsterInstance, type MonsterRarity, type MonsterTier } from './types';
import { bestRank } from './milestones'; // v0.8
import { divisionPostOf } from './divisions'; // soak fix A: posts in parked divisions count
import { bestiaryOnHire, bestiaryOnMerge } from './bestiary/hooks'; // E4 (docs/75 §4): no-ops without the bestiary slice
import { endlessHolds } from './endless/hold'; // E2: monsters held by the Endless Dungeon are never merge donors
import { capFor, crewGradeOpen, whyCapped, type CapsShape } from './caps'; // v1 E8 caps
import { onTrial } from './trialState'; // v1.0 S3: trial recruits can't be merged until kept
import { gateAdded, gateOpen, MIXER_GATES } from './buildingGates'; // docs/92: legendary by merging at Mixer Lv 5
import { featureOn } from './features'; // S3: flatHires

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

/**
 * One tavern candidate: roll the tier by rank, then a type from that tier. At rank 1 no tier roll is drawn. v1 E8:
 * `tierCap` (the Tavern tier cap from caps.ts; undefined while off) brings a rolled tier down to it; same draws.
 */
export function rollTavernType(rank: number, rng: Rng, tierCap?: MonsterTier | 'mythic'): MonsterId {
  const odds = tavernTierOdds(rank);
  let tier: MonsterTier = 'common';
  if (odds.common < 100) {
    let roll = rng.nextFloat() * 100;
    for (const t of TAVERN_TIERS) { roll -= odds[t]; if (roll < 0) { tier = t; break; } }
  }
  if (tierCap !== undefined && rarityIndex(tier) > rarityIndex(tierCap)) tier = tierCap as MonsterTier; // v1 E8 caps
  const pool = tierPool(tier, rank).length ? tierPool(tier, rank) : tierPool('common', rank);
  return pool[Math.floor(rng.nextFloat() * pool.length)]!;
}

/** Gold to hire a recruit: the v0.4 staff-count price × the rarity multiplier, less Recruitment careers. */
/** The flat hire price by rarity (data07; Q2's change, behind `flatHires`). */
export { FLAT_HIRE };
export function hireCostFor(c: CompanyState, type: MonsterId, rarity?: MonsterRarity, owned = c.monsters.length): number {
  if (featureOn('flatHires')) return Math.round(FLAT_HIRE[monsterRarity({ type, rarity })] * priceContext(c).mult); // S3 (Q2's change): flat by rarity, commons free; keeps the careers / Strategy Board discount
  const now = headCountCost(c, type, rarity, owned);
  if (!ECON.liteR6) return now;
  // Package B R1, back-office hiring (Lite + R6): past the frontier's desks the price stops climbing with head count.
  const desks = frontierDesks(c);
  if (owned <= desks) return now;
  const floor = headCountCost(c, type, rarity, desks);
  return Math.min(now, Math.max(floor, backOfficeRate(c, type, rarity)));
}
const headCountCost = (c: CompanyState, type: MonsterId, rarity: MonsterRarity | undefined, owned: number) =>
  Math.round(hireCost(owned) * RARITY_HIRE_MULT[monsterRarity({ type, rarity })] * priceContext(c).mult); // careers + Strategy Board
/**
 * Package B perf: the parts of a hire price that depend only on the company (the careers discount reads every
 * monster's career, the frontier's desks every post), computed once per company object. States are immutable, so a
 * cached entry can never go stale; a bulk-hire quote prices hundreds of hires against one company.
 */
const PRICE_CONTEXT = new WeakMap<CompanyState, { mult: number; desks: number }>();
function priceContext(c: CompanyState): { mult: number; desks: number } {
  let ctx = PRICE_CONTEXT.get(c);
  if (!ctx) {
    const d = frontierDungeon(c);
    ctx = { mult: (1 - hireDiscountPct(c) / 100) * talentBonus(c).hireCostMult, desks: d ? deskCount(d, c) : 0 };
    PRICE_CONTEXT.set(c, ctx);
  }
  return ctx;
}
/** The frontier: the newest dungeon not yet cleared (else the newest). */
export const frontierDungeon = (c: CompanyState) => c.dungeons.filter(d => !d.cleared).at(-1) ?? c.dungeons.at(-1);
/** Package B R1: the desks of the frontier dungeon (where the combat crew works); hires past them are back-office. */
export const frontierDesks = (c: CompanyState) => priceContext(c).desks;
/** Package B R1: the flat back-office rate, 5% of the frontier's first-raid pot × the recruit's rarity multiplier. */
export const backOfficeRate = (c: CompanyState, type: MonsterId, rarity?: MonsterRarity) =>
  Math.round((LITE_R6.backOfficePotPct / 100) * raidPot(frontierDungeon(c)?.n ?? 1, 1, false) * RARITY_HIRE_MULT[monsterRarity({ type, rarity })]);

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
// v0.8 WP-07: recruits worth having. A type is pullable only once its art manifest has finished looks.
/** True when a monster type has finished art (at least one look in monsterLooks.json). */
export const hasFinishedArt = (type: MonsterId): boolean => (MONSTER_LOOKS[type]?.length ?? 0) > 0;
/** Legendary types a contract can roll: only those with finished art (none until doc 29 batch 1 lands). */
export const contractPool = (artReady: (type: MonsterId) => boolean = hasFinishedArt): MonsterId[] => LEGENDARY_IDS.filter(artReady);
/** Why contracts can't be signed right now regardless of gems (no legendary has art yet), or null. */
export const contractArtBlock = (artReady: (type: MonsterId) => boolean = hasFinishedArt): string | null =>
  contractPool(artReady).length ? null : 'New legendary recruits are still in the art department. Contracts open when their portraits arrive.';
/** Average level of the company's five highest-level monsters (1 with nobody on staff). */
export function topFiveAverage(c: Pick<CompanyState, 'monsters'>): number {
  const top = c.monsters.map(m => m.level).sort((a, b) => b - a).slice(0, 5);
  return top.length ? top.reduce((t, l) => t + l, 0) / top.length : 1;
}
/** Starting level of a recruit: contracts join at the top-5 average, tavern hires at half of it; both at least 1, capped at the rank cap. */
export function recruitLevel(c: Pick<CompanyState, 'monsters' | 'rank'> & Partial<CapsShape>, kind: 'contract' | 'tavern'): number {
  const avg = topFiveAverage(c);
  const level = kind === 'contract' ? Math.round(avg) : Math.floor(0.5 * avg);
  return Math.max(1, Math.min(MONSTER_LEVEL_CAP(c.rank, 0), capFor(c, 'monsterLevel'), level)); // v1 E8: and the dungeon's level cap
}
/** A name no current employee has (the rolled one if it's free, else the next free one in the catalogue). */
export function uniqueName(c: Pick<CompanyState, 'monsters'>, name: string): string {
  const taken = new Set(c.monsters.map(m => m.name).filter(Boolean));
  if (!taken.has(name)) return name;
  const start = Math.max(0, EMPLOYEE_NAMES.indexOf(name));
  for (let k = 1; k <= EMPLOYEE_NAMES.length; k++) { const next = EMPLOYEE_NAMES[(start + k) % EMPLOYEE_NAMES.length]!; if (!taken.has(next)) return next; }
  for (let k = 2; ; k++) if (!taken.has(`${name} ${k}`)) return `${name} ${k}`;
}
export interface ContractOptions { artReady?: (type: MonsterId) => boolean }
function signContract(c: CompanyState, kind: 'legendary' | 'mythic', opts: ContractOptions = {}): CompanyState {
  const artPool = contractPool(opts.artReady); // v0.8 WP-07
  if (!artPool.length) fail(contractArtBlock(opts.artReady)!);
  if (!crewGradeOpen(c, kind)) fail(whyCapped(c, 'crewGrade', kind)!); // v1 E8: legendary crew open at D9, mythic at D11
  const paid = payContract(c, kind); // E5 Store seam: gems today; souls (and Mythic from D11) with FEATURES.store on
  const rng = createRng(c.seed, `v07-${kind}-contract:${c.nextUid}`);
  const owned = ownedTypes(c, kind === 'mythic' ? 'mythic' : undefined);
  const guarantee = kind === 'mythic' ? mythicGuaranteesNew(c) : contractGuaranteesNew(c);
  const fresh = artPool.filter(id => !owned.has(id));
  const pool = guarantee && fresh.length ? fresh : artPool;
  const type = pool[Math.floor(rng.nextFloat() * pool.length)]!;
  const uid = `m:${c.nextUid}`;
  const identity = rollIdentity(type, `${c.seed}:${kind}-contract:${c.nextUid}`);
  // v0.8 WP-07: joins at the top-five average level with a name nobody on staff has.
  const recruit: MonsterInstance = { uid, type, level: recruitLevel(c, 'contract'), xp: 0, gear: {}, ...identity, name: uniqueName(c, identity.name), rarity: kind };
  const pity = owned.has(type) ? (kind === 'mythic' ? mythicPity(c) : contractPity(c)) + 1 : 0;
  const next: CompanyState = { ...paid, monsters: [...c.monsters, recruit], nextUid: c.nextUid + 1, ...(kind === 'mythic' ? { mythicPity: pity } : { contractPity: pity }) };
  return stationBest(bestiaryOnHire(bump(next, 'hires'), type), uid); // review M5: contract recruits count as hires; E4; E5 payContract
}
/**
 * Hiring Contract: 150 gems for a guaranteed legendary recruit (a legendary type), seeded by the company seed and
 * nextUid so a reload gives the same recruit. Pity: the third contract in a row without a new type guarantees one.
 */
export const hireContract = (c: CompanyState, opts?: ContractOptions): CompanyState => signContract(c, 'legendary', opts);
/** Mythic Contract: 600 gems for a mythic recruit of a legendary type; same pity rule, counted on mythic types owned. */
export const mythicContract = (c: CompanyState, opts?: ContractOptions): CompanyState => signContract(c, 'mythic', opts);
/** Engine hook for later rewards (buyouts, events, the album): raise one employee to mythic. */
export function grantMythic(c: CompanyState, uid: string): CompanyState {
  const m = c.monsters.find(x => x.uid === uid) ?? fail('No such monster.');
  if (monsterRarity(m!) === 'mythic') fail('Already mythic.');
  if (!crewGradeOpen(c, 'mythic')) fail(whyCapped(c, 'crewGrade', 'mythic')!); // v1 E8: rewards and events obey the cap too
  return { ...c, monsters: c.monsters.map(x => (x.uid === uid ? { ...x, rarity: 'mythic' as const } : x)) };
}

// ---------- promotion by merge ----------
/** Gold fee to promote from `rarity` to the next one. */
/** v0.8 (doc 34 minor): the fee follows the best rank the company ever reached, so it doesn't drop right after a buyout. */
export const promoteFee = (c: Pick<CompanyState, 'rank' | 'milestones'> & { dungeons?: readonly Pick<DungeonState, 'n'>[] }, rarity: MonsterRarity) =>
  Math.round(Math.min(1e300, PROMOTE.feeBase * PROMOTE.feeTierGrowth ** rarityIndex(rarity) * PROMOTE.feeRankGrowth ** (bestRank(c) - 1) * ladderFactor(Math.max(rankDungeon(bestRank(c)), c.milestones?.cleared ?? 1, ...(c.dungeons ?? []).map(d => d.n))))); // E1b: economy v2 ladder at the deepest dungeon open (doc 70 §3.6.3; ×1 off)
/**
 * Rarity a merge would reach, or null when this rarity can't be promoted by merging (epic and above). v1 E8: given the
 * company, also null when the caps hold that grade back (whyCapped(c, 'crewGrade') says where it opens).
 */
export function promotionTarget(rarity: MonsterRarity, c?: Omit<CapsShape, 'rank'>): MonsterRarity | null {
  const up = nextRarity(rarity);
  return up && rarityIndex(up) <= rarityIndex(mergeCeiling(c)) && (!c || crewGradeOpen(c, up)) ? up : null;
}
/** The rarest a Merger reaches: epic (PROMOTE), or legendary once building levels open it at Monster Mixer Lv 5 (docs/92). */
export const mergeCeiling = (c?: object): MonsterRarity =>
  (c && gateAdded(c as CompanyState, MIXER_GATES.legendaryMerge) ? 'legendary' : PROMOTE.maxRarity);
/** Monsters guarding the dungeon under raid can't be consumed (it covers boss rooms during a battle). */
export const lockedByRaid = (c: CompanyState, uid: string) => !!c.raid && stationedIn(dungeonOf(c, c.raid.dungeon)).includes(uid);
/** Soak fix B (docs/audits/soak/2026-12-25-4c8f199): the open Item Audit's crew is never consumed by a Merger. */
export const onAuditCrew = (c: Pick<CompanyState, 'audit'>, uid: string) => !!c.audit && c.audit.crew.includes(uid);
/** Least-invested first: no renewals, no career, lowest level. */
const investment = (m: MonsterInstance) => (m.renewals ?? 0) * 1e6 + (m.career ? 1e4 : 0) + m.level;
/** Same-type, same-rarity coworkers that could be consumed to promote `keepUid` (pinned ones only when asked). */
export function promoteDonors(c: CompanyState, keepUid: string, opts: { includePinned?: boolean } = {}): MonsterInstance[] {
  const keep = c.monsters.find(m => m.uid === keepUid);
  if (!keep) return [];
  const rarity = monsterRarity(keep);
  return c.monsters
    .filter(m => m.uid !== keepUid && m.type === keep.type && monsterRarity(m) === rarity && !lockedByRaid(c, m.uid) && !endlessHolds(c, m.uid) && !onAuditCrew(c, m.uid) && !onTrial(c, m.uid) && (opts.includePinned || !m.keepLoadout))
    .sort((a, b) => investment(a) - investment(b));
}
export interface PromotePreview { keep: MonsterInstance; donors: MonsterInstance[]; from: MonsterRarity; to: MonsterRarity; level: number; fee: number; result: MonsterInstance }
/** What a promotion would do (throws a readable error when it can't happen). */
export function promotePreview(c: CompanyState, keepUid: string, donorUids: readonly string[], opts: { includePinned?: boolean } = {}): PromotePreview {
  const keep = c.monsters.find(m => m.uid === keepUid) ?? fail('No such monster.');
  const from = monsterRarity(keep!);
  const up = nextRarity(from);
  const to = up && rarityIndex(up) <= rarityIndex(mergeCeiling(c)) ? up
    : fail(from === 'epic' && gateOpen(c, MIXER_GATES.legendaryMerge) === false ? 'A Merger reaches epic until the Monster Mixer is Lv 5.' : 'A Merger reaches epic at most. Legendary and mythic come from contracts.');
  if (!crewGradeOpen(c, to!)) fail(whyCapped(c, 'crewGrade', to!)!); // v1 E8 caps
  if (onTrial(c, keepUid)) fail(`${keep!.name ?? 'That recruit'} is on a trial shift. Keep them first.`); // v1.0 S3
  const ids = [...new Set(donorUids)];
  if (ids.length !== 2 || ids.includes(keepUid)) fail('A Merger takes the kept employee plus two others.') /* v0.8 WP-14 */;
  const donors = ids.map(uid => c.monsters.find(m => m.uid === uid) ?? fail('No such monster.'));
  for (const d of donors) {
    if (d.type !== keep!.type || monsterRarity(d) !== from) fail('All three must be the same type and rarity.');
    if (lockedByRaid(c, d.uid)) fail(`${d.name ?? 'That employee'} is defending the dungeon under raid.`);
    if (endlessHolds(c, d.uid)) fail(`${d.name ?? 'That employee'} works in the Endless Dungeon. Give notice there first.`); // E2
    if (onAuditCrew(c, d.uid)) fail(`${d.name ?? 'That employee'} is on the Item Audit crew. Finish the audit first.`);
    if (onTrial(c, d.uid)) fail(`${d.name ?? 'That recruit'} is on a trial shift. Keep them first.`); // v1.0 S3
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
  if (c.gold < preview.fee) fail(`The Merger paperwork costs ${preview.fee} gold.`) /* v0.8 WP-14 */;
  const gone = preview.donors.map(d => d.uid);
  // Critic review: a promotion must not silently empty a post. If the kept employee has no post of its own, it steps
  // into the post of the first donor that had one (same type, now stronger).
  // Soak fix A (docs/audits/soak/2026-12-25-4c8f199): "posted" means a post in ANY division track, active or parked.
  // A keeper already posted in a parked division must not also take a donor's active post (a reload dropped one).
  const posted = (uid: string) => !!divisionPostOf(c, uid);
  const postedHere = (uid: string) => c.dungeons.some(d => stationedIn(d).includes(uid));
  const heir = posted(keepUid) ? null : gone.find(postedHere) ?? null;
  const inherit = (d: DungeonState): DungeonState => heir === null ? d : {
    ...d,
    rooms: Object.fromEntries(Object.entries(d.rooms).map(([k, v]) => [k, v.map(u => (u === heir ? keepUid : u))])),
    bosses: { mini: d.bosses.mini.map(u => (u === heir ? keepUid : u)), mid: d.bosses.mid.map(u => (u === heir ? keepUid : u)), final: d.bosses.final.map(u => (u === heir ? keepUid : u)) },
  };
  // v0.9.2 R-055 (MARCUS-16): a monster Merger counts toward the lifetime merge counter, so the Daily Briefing's merge
  // objective (which the rollout's Merger nudge points at) counts it too.
  // Package B R2 (Lite + R6): the two who leave refer a replacement, one free-hire voucher a Merger (held up to the cap).
  const vouchers = ECON.liteR6 ? { exitVouchers: Math.min(EXIT_INTERVIEW.cap, (c.exitVouchers ?? 0) + LITE_R6.mergerVouchers) } : {};
  return bestiaryOnMerge({ // E4: `merged` +1 on the result's type
    ...bump(c, 'merges'), gold: c.gold - preview.fee, ...vouchers,
    dungeons: c.dungeons.map(d => withoutMonsters(inherit(d), gone)),
    // Mechanics audit A-19: donors also leave any post in a parked division's track (as station() does).
    ...(c.divisions ? { divisions: Object.fromEntries(Object.entries(c.divisions).map(([id, list]) => [id, list?.map(d => withoutMonsters(d, gone))])) } : {}),
    monsters: c.monsters.filter(m => !gone.includes(m.uid)).map(m => (m.uid === keepUid ? preview.result : m)),
  }, preview.keep.type);
}
