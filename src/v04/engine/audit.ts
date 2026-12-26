import { CLASSES, RARITY_COST, RARITY_MULT, TUNING } from './data';
import { partiesToClear } from './data05';
import { gearDef } from './content';
import { generateRaidParty, heroResist } from './heroes';
import { buildCrew } from './shift';
import { postOf } from './dungeon';
import { monsterStats } from './stats';
import { effectiveLevel } from './forge';
import { simulateBattle, type BattleMods, type BattleResult, type Combatant } from './battle';
import type { CompanyState } from './company';
import { bonesHeld, currencyLabel, earnBones, payBones } from './currency'; // v1.0 E9 currency merge
import type { ItemInstance, Rarity, Stats } from './types';

/**
 * v0.7 Item Audits — the Item World (design 2026-12-23 §4). Dive into an item's own floors: each floor is one battle
 * against Internal Auditors; clearing it adds mastery to the item at once, so gains are kept however the run ends.
 * HP carries between floors with a 30% heal. Every 10th floor is a Senior Auditor (+3 mastery and bones).
 *
 * Raid rule (Claude call): an audit never runs beside a raid. It can't start while a raid is in progress, and its
 * floors can't be fought until that raid ends (cashing out is always allowed). The raid is never touched: the audit
 * keeps its own HP record and only writes the item's mastery and audit depth.
 */
export const AUDIT = {
  crewMax: 4, healPct: 30, seniorEvery: 10, floorMastery: 1, seniorMastery: 3,
  /**
   * Auditor scale on a generated dungeon-1 party: rarityMult × (1 + floorGrowth × floor) × effectiveLevel / levelPar
   * (× seniorMult on Senior floors). The effective level is read live, so each floor's mastery makes the next one
   * tougher too: runs settle around ten floors at every stage of a save (simulated).
   */
  floorGrowth: 0.15, levelPar: 20, seniorMult: 1.5, baseDungeon: 1,
  feeBase: 20, seniorBonesBase: 100,
};
export type AuditStage = 'ready' | 'battle' | 'done';
export interface AuditRun {
  /** The audited item's uid and the crew (monster uids in fighting order, 1–4). */
  item: string; crew: string[];
  /** The next floor to fight (1-based); after a fall it stays on the floor that ended the run. */
  floor: number;
  seed: string;
  /** Crew HP carried between floors (missing = full, 0 = down for the rest of the run). */
  hp: Record<string, number>;
  stage: AuditStage; battle: BattleResult | null;
  gained: { mastery: number; bones: number; floors: number };
  result: 'cashed' | 'fallen' | null;
  /** The last floor fought, for the floor card ("Floor 4 cleared: +1 mastery"). */
  last: { floor: number; won: boolean; mastery: number; bones: number } | null;
}

const fail = (message: string): never => { throw new Error(message); };
const NO_MODS: BattleMods = { lifesteal: 0, thorns: 0, doubleStrike: 0, shieldStart: 0, executeBelow: 0, reviveCharges: 0, reviveHpPct: TUNING.reviveHpPct };
const SCALED: (keyof Stats)[] = ['hp', 'atk', 'def', 'mag', 'res'];

export const isSeniorFloor = (floor: number) => floor > 0 && floor % AUDIT.seniorEvery === 0;
/** Bones to open an audit: round(20 × RARITY_COST × (1 + mastery / 10)). */
export const auditEntryFee = (item: Pick<ItemInstance, 'rarity' | 'mastery'>) => Math.round(AUDIT.feeBase * RARITY_COST[item.rarity] * (1 + (item.mastery ?? 0) / 10));
/** Bones a Senior Auditor floor pays (scales with depth). */
export const seniorBones = (rarity: Rarity, floor: number) => Math.round(AUDIT.seniorBonesBase * RARITY_COST[rarity] * floor / AUDIT.seniorEvery);
export const floorMastery = (floor: number) => (isSeniorFloor(floor) ? AUDIT.seniorMastery : AUDIT.floorMastery);
/** Multiplier on the reference party's scaling stats for `floor`. */
export const auditorScale = (item: Pick<ItemInstance, 'rarity' | 'level' | 'mastery'>, floor: number) =>
  RARITY_MULT[item.rarity] * (1 + AUDIT.floorGrowth * floor) * effectiveLevel(item) / AUDIT.levelPar * (isSeniorFloor(floor) ? AUDIT.seniorMult : 1);
/** "Audited to floor N", or null for an item never audited. */
export const auditLabel = (item: Pick<ItemInstance, 'auditDepth'>) => ((item.auditDepth ?? 0) > 0 ? `Audited to floor ${item.auditDepth}` : null);

const power = (c: CompanyState, uid: string) => { const m = c.monsters.find(x => x.uid === uid); if (!m) return 0; const s = monsterStats(c, m); return s.hp / 4 + Math.max(s.atk, s.mag) + s.def + s.res; };
/** Default crew: the item's wearer, then the strongest monsters in the break room (unstationed), up to 4. */
export function defaultAuditCrew(c: CompanyState, itemUid: string): string[] {
  const wearer = c.monsters.find(m => Object.values(m.gear).includes(itemUid));
  const breakRoom = c.monsters.filter(m => m.uid !== wearer?.uid && !postOf(c, m.uid)).map(m => m.uid).sort((a, b) => power(c, b) - power(c, a));
  return [...(wearer ? [wearer.uid] : []), ...breakRoom].slice(0, AUDIT.crewMax);
}

/** The Internal Auditors on `floor` of an audit of `item` (deterministic per run seed, floor and the item's state). */
export function auditorParty(seed: string, item: Pick<ItemInstance, 'rarity' | 'level' | 'mastery'>, floor: number): Combatant[] {
  const n = AUDIT.baseDungeon;
  const { heroes } = generateRaidParty(`${seed}:f${floor}`, n, 1, partiesToClear(n), true);
  const scale = auditorScale(item, floor);
  const senior = isSeniorFloor(floor);
  return heroes.map((h, slot) => {
    const spec = CLASSES[h.classId];
    const stats = { ...h.stats };
    for (const key of SCALED) stats[key] = Math.round(stats[key] * scale * 10) / 10;
    const surname = h.name.split(' ').at(-1) ?? h.name;
    return { id: `a:${slot}`, side: 'enemy' as const, name: `${senior && slot === 0 ? 'Senior Auditor' : 'Auditor'} ${surname}`, kind: h.classId, slot,
      role: spec.role, attack: spec.attack, special: spec.special, taunt: spec.taunt, targetsBack: spec.targetsBack, stats, hp: Math.max(1, Math.round(stats.hp)),
      boss: senior && slot === 0, personality: h.personality, resist: heroResist(h.classId), look: h.look };
  });
}

const requireRun = (c: CompanyState, stage?: AuditStage): AuditRun => {
  const run = c.audit ?? fail('No audit in progress.');
  if (stage && run!.stage !== stage) fail(stage === 'ready' && run!.stage === 'battle' ? 'Finish the fight first.' : 'The audit is not waiting for that.');
  return run!;
};
const itemOf = (c: CompanyState, uid: string) => c.inventory.find(i => i.uid === uid);

/** Open an audit of `itemUid` with `crew` (1–4 monsters), paying the bones entry fee. */
export function startAudit(c: CompanyState, itemUid: string, crew: string[]): CompanyState {
  if (c.audit && c.audit.stage !== 'done') fail('An audit is already in progress. Cash out first.');
  if (c.raid) fail('Audits can’t start while a raid is in progress.');
  const item = itemOf(c, itemUid) ?? fail('No such item.');
  if (!crew.length) fail('Pick at least one monster for the audit crew.');
  if (crew.length > AUDIT.crewMax) fail(`An audit crew is at most ${AUDIT.crewMax} monsters.`);
  if (new Set(crew).size !== crew.length || crew.some(uid => !c.monsters.some(m => m.uid === uid))) fail('Unknown or repeated monster.');
  const fee = auditEntryFee(item!);
  if (bonesHeld(c) < fee) fail(`Not enough ${currencyLabel('bones', { lower: true })} (${fee} needed).`);
  const run: AuditRun = {
    item: itemUid, crew: [...crew], floor: 1, seed: `${c.seed}:audit:${c.auditsRun ?? 0}:${itemUid}`,
    hp: {}, stage: 'ready', battle: null, gained: { mastery: 0, bones: 0, floors: 0 }, result: null, last: null,
  };
  return { ...payBones(c, fee), audit: run, auditsRun: (c.auditsRun ?? 0) + 1 };
}

/** Fight the next floor: the battle is simulated now and stored on the run (stage 'battle') for the UI to play. */
export function fightAuditFloor(c: CompanyState): CompanyState {
  const run = requireRun(c, 'ready');
  if (c.raid) fail('Audits pause while a raid is in progress.');
  const item = itemOf(c, run.item) ?? fail('The audited item is no longer in the stockroom.');
  const crew = buildCrew(c, run.crew, [], run.hp);
  if (!crew.length) fail('The whole audit crew is down.');
  const battle = simulateBattle({ crew, enemies: auditorParty(run.seed, item!, run.floor), seed: `${run.seed}:b:${run.floor}`, mods: NO_MODS });
  return { ...c, audit: { ...run, stage: 'battle', battle } };
}

/** Apply the floor's battle: on a win bank the mastery (and Senior bones), heal 30% and go down a floor; else the run ends. */
export function resolveAuditFloor(c: CompanyState): CompanyState {
  const run = requireRun(c, 'battle');
  const battle = run.battle ?? fail('No battle to resolve.');
  const hp = { ...run.hp };
  const crewUnits = battle!.units.filter(u => u.side === 'crew');
  for (const u of crewUnits) hp[u.id] = battle!.finalHp[u.id] ?? 0;
  const floor = run.floor;
  if (battle!.winner !== 'crew') {
    return { ...c, audit: { ...run, hp, stage: 'done', battle: null, result: 'fallen', last: { floor, won: false, mastery: 0, bones: 0 } } };
  }
  for (const u of crewUnits) if ((hp[u.id] ?? 0) > 0) hp[u.id] = Math.min(u.maxHp, hp[u.id]! + Math.round(u.maxHp * AUDIT.healPct / 100));
  const item = itemOf(c, run.item);
  const mastery = item ? floorMastery(floor) : 0, bones = item && isSeniorFloor(floor) ? seniorBones(item.rarity, floor) : 0;
  const inventory = c.inventory.map(i => (i.uid === run.item ? { ...i, mastery: (i.mastery ?? 0) + mastery, auditDepth: Math.max(i.auditDepth ?? 0, floor) } : i));
  const gained = { mastery: run.gained.mastery + mastery, bones: run.gained.bones + bones, floors: run.gained.floors + 1 };
  return { ...earnBones(c, bones), inventory,
    audit: { ...run, hp, floor: floor + 1, stage: 'ready', battle: null, gained, last: { floor, won: true, mastery, bones } } };
}

/** Walk out with what you have (mastery is already on the item). */
export function cashOutAudit(c: CompanyState): CompanyState {
  const run = requireRun(c);
  if (run.stage === 'done') return c;
  if (run.stage === 'battle') fail('Finish the fight first.');
  return { ...c, audit: { ...run, stage: 'done', result: 'cashed' } };
}
/** Close the result sheet. */
export function closeAudit(c: CompanyState): CompanyState {
  if (!c.audit) return c;
  if (c.audit.stage !== 'done') fail('Cash out before closing the audit.');
  return { ...c, audit: null };
}
/** Crew members still standing in the run. */
export const auditCrewStanding = (run: Pick<AuditRun, 'crew' | 'hp'>) => run.crew.filter(uid => run.hp[uid] === undefined || run.hp[uid]! > 0);

// ---------- save repair ----------
const whole = (n: unknown, min: number) => (typeof n === 'number' && Number.isFinite(n) ? Math.max(min, Math.floor(n)) : min);
/** Drop a malformed audit; keep a sound one so a reload mid-audit resumes it. */
export function repairAudit(c: CompanyState, raw: unknown): AuditRun | null {
  const run = raw as Partial<AuditRun> | null | undefined;
  if (!run || typeof run !== 'object' || typeof run.item !== 'string' || typeof run.seed !== 'string') return null;
  const item = c.inventory.find(i => i.uid === run.item);
  if (!item) return null;
  const crew = (Array.isArray(run.crew) ? run.crew : []).filter((uid, i, all): uid is string => typeof uid === 'string' && c.monsters.some(m => m.uid === uid) && all.indexOf(uid) === i).slice(0, AUDIT.crewMax);
  const hp: Record<string, number> = {};
  for (const [uid, v] of Object.entries(run.hp ?? {})) if (crew.includes(uid) && typeof v === 'number' && Number.isFinite(v)) hp[uid] = Math.max(0, v);
  let stage: AuditStage = run.stage === 'battle' || run.stage === 'done' ? run.stage : 'ready';
  const battle = stage === 'battle' && run.battle && Array.isArray(run.battle.units) && run.battle.finalHp ? run.battle : null;
  if (stage === 'battle' && !battle) stage = 'ready';
  const standing = auditCrewStanding({ crew, hp }).length > 0;
  const gained = { mastery: whole(run.gained?.mastery, 0), bones: whole(run.gained?.bones, 0), floors: whole(run.gained?.floors, 0) };
  const result = stage === 'done' ? (run.result === 'fallen' ? 'fallen' : 'cashed') : null;
  const fixed: AuditRun = {
    item: run.item, crew, floor: whole(run.floor, 1), seed: run.seed, hp, stage, battle, gained, result,
    last: run.last && typeof run.last === 'object' ? { floor: whole(run.last.floor, 1), won: !!run.last.won, mastery: whole(run.last.mastery, 0), bones: whole(run.last.bones, 0) } : null,
  };
  // A run whose whole crew has gone (or is down) between floors can't continue: it ends as a fall, gains kept.
  if (fixed.stage === 'ready' && (!crew.length || !standing)) return { ...fixed, stage: 'done', result: 'fallen' };
  return fixed;
}
/** Item names for messages. */
export const auditItemName = (item: Pick<ItemInstance, 'defId'>) => gearDef(item.defId).name;
