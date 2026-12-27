/**
 * Mechanics audit (docs/27_MECHANICS_AUDIT.md): seeded property/fuzz tests over the v0.6 engine API.
 *
 * Random action sequences (raids, staffing, hiring, gear, forge, treasury, supervisors, company) are applied to a
 * company; after EVERY step the invariants below must hold and a save round trip must be identical. A second part
 * mutates real saves (nulls, wrong types, negatives, deleted keys, truncation, old v1 saves) and requires that
 * decodeSave either refuses the save with an Error or returns a company that satisfies the same invariants.
 * Every run is seeded, so a failure message names the seed and step that reproduce it.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { setFeature } from '../src/v04/engine/features'; // v1.0 E9
import { autoCareers } from '../src/v04/engine/careerAuto'; // v1.0 automatic careers
import { introSync } from '../src/v04/engine/intro/progress'; // v0.36.1: the walkthrough is live, and the app syncs it after every action
import { createRng } from '../src/engine/rng';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import {
  addTrap, autoStation, newDungeon, capacity, upgradeTile, claimIncome, hireManager, levelUpManager, pendingIncome, postOf, station, unstation, type Post,
} from '../src/v04/engine/dungeon';
import {
  abandonRaid, chooseBuild, chooseMemo, choosePath, dismissOutcome, heroesAlive, pickOffer, resolveRaidBattle, rollDie, startRaid,
} from '../src/v04/engine/raid';
import {
  addXp, buyAttribute, buySoulLevel, equip, grantItem, hire, levelItem, mergeItems, promote, renameMonster, sellItem, toggleLock, unequip,
} from '../src/v04/engine/actions';
import { autoMerge, bulkSalvage, bulkSell, reforgeItem, salvageItem } from '../src/v04/engine/forge';
import { openChest, type ChestId } from '../src/v04/engine/treasury';
import { autoEquip, gearBadge } from '../src/v04/engine/equip';
import { monsterStats } from '../src/v04/engine/stats';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import { CONTENT, gearDef } from '../src/v04/engine/content';
import { MONSTER_LEVEL_CAP } from '../src/v04/engine/data';
import { GEAR_LEVEL_CEILING } from '../src/v04/engine/saveGuard'; // v1.0 QA V1-12: deep gear rolls past Lv 100
// v0.7 systems (merged while the audit ran): careers, roster promotion and contracts, directors, item audits,
// talents, divisions, buyout, case files and the daily briefing.
import { careerPaths, chooseCareer, renewCareer } from '../src/v04/engine/careers';
import { hireContract, promoteDonors, promoteMonster } from '../src/v04/engine/roster';
import { assignDirector, levelUpDirector } from '../src/v04/engine/directors';
import { cashOutAudit, closeAudit, defaultAuditCrew, fightAuditFloor, resolveAuditFloor, startAudit } from '../src/v04/engine/audit';
import { BRANCHES, buyTalent } from '../src/v04/engine/talents';
import { DIVISION_IDS, switchDivision } from '../src/v04/engine/divisions';
import { investorBuyout } from '../src/v04/engine/buyout';
import { shredDuplicates } from '../src/v04/engine/album';
import { claimObjective, ensureDaily } from '../src/v04/engine/daily';
import { BOSS_GATES, CORES, MONSTER_IDS, RARITY_IDS, SLOTS, SUBS, TRAP_IDS, type Slot } from '../src/v04/engine/types';

type Rng = { nextFloat(): number };
const int = (rng: Rng, n: number) => Math.floor(rng.nextFloat() * n);
const pick = <T,>(rng: Rng, list: readonly T[]): T | undefined => (list.length ? list[int(rng, list.length)] : undefined);
const H = 3_600_000;
const ENV: Record<string, string | undefined> = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env ?? {};

// ---------- invariants ----------
const CURRENCIES = ['gold', 'souls', 'bones', 'gems', 'gemDust', 'chestPity', 'chestsOpened'] as const;
const okNum = (n: unknown) => typeof n === 'number' && Number.isFinite(n) && n >= 0;
const uidNo = (uid: unknown) => (typeof uid === 'string' ? Number(uid.split(':')[1]) : NaN);

/** Every broken invariant of a company, as readable strings (empty = healthy). */
function violations(c: CompanyState): string[] {
  try { return check(c); } catch (e) { return [`invariant check crashed: ${(e as Error).message}`]; }
}
function check(c: CompanyState): string[] {
  const out: string[] = [];
  for (const k of CURRENCIES) if (!okNum(c[k])) out.push(`${k} is ${c[k]}`);
  if (!Number.isInteger(c.rank) || c.rank < 1) out.push(`rank ${c.rank}`);
  for (const k of ['raids', 'raidsWon', 'raidsLost', 'kills', 'promotions', 'laps'] as const) if (!okNum(c.counters[k])) out.push(`counters.${k} is ${c.counters[k]}`);
  for (const core of CORES) if (!okNum(c.attributes[core]) || !Number.isInteger(c.attributes[core])) out.push(`attribute ${core} is ${c.attributes[core]}`);
  for (const sub of SUBS) if (!okNum(c.soulLevels[sub]) || !Number.isInteger(c.soulLevels[sub])) out.push(`soul level ${sub} is ${c.soulLevels[sub]}`);
  // uids
  const itemIds = new Set<string>(), monsterIds = new Set<string>();
  for (const i of c.inventory) {
    if (typeof i.uid !== 'string') out.push(`item uid ${i.uid}`);
    if (itemIds.has(i.uid)) out.push(`duplicate item uid ${i.uid}`);
    itemIds.add(i.uid);
    if (!RARITY_IDS.includes(i.rarity)) out.push(`item ${i.uid} rarity ${i.rarity}`);
    if (!Number.isInteger(i.level) || i.level < 1 || i.level > GEAR_LEVEL_CEILING) out.push(`item ${i.uid} level ${i.level}`);
  }
  for (const m of c.monsters) {
    if (typeof m.uid !== 'string') out.push(`monster uid ${m.uid}`);
    if (monsterIds.has(m.uid)) out.push(`duplicate monster uid ${m.uid}`);
    monsterIds.add(m.uid);
    if (!MONSTER_IDS.includes(m.type)) out.push(`monster ${m.uid} type ${m.type}`);
    if (!Number.isInteger(m.level) || m.level < 1 || m.level > MONSTER_LEVEL_CAP(c.rank, m.renewals ?? 0)) out.push(`monster ${m.uid} level ${m.level}`);
    if (!okNum(m.xp)) out.push(`monster ${m.uid} xp ${m.xp}`);
  }
  if (!Number.isInteger(c.nextUid)) out.push(`nextUid ${c.nextUid}`);
  for (const uid of [...itemIds, ...monsterIds]) if (Number.isFinite(uidNo(uid)) && uidNo(uid) >= c.nextUid) out.push(`uid ${uid} not below nextUid ${c.nextUid}`);
  // gear
  const worn = new Map<string, string>();
  for (const m of c.monsters) for (const [slot, uid] of Object.entries(m.gear)) {
    if (!uid) continue;
    const item = c.inventory.find(i => i.uid === uid);
    if (!item) { out.push(`monster ${m.uid} wears missing item ${uid}`); continue; }
    if (gearDef(item.defId, slot as Slot).slot !== slot) out.push(`monster ${m.uid} wears ${uid} (${gearDef(item.defId).slot}) in its ${slot} slot`);
    if (worn.has(uid)) out.push(`item ${uid} worn by ${worn.get(uid)} and ${m.uid}`);
    worn.set(uid, m.uid);
  }
  // stations
  const posted = new Set<string>();
  const ns = new Set<number>();
  for (const d of c.dungeons) {
    if (ns.has(d.n)) out.push(`duplicate dungeon ${d.n}`);
    ns.add(d.n);
    if (!okNum(d.raidsWon) || !okNum(d.raidsLost) || !okNum(d.lastClaim)) out.push(`dungeon ${d.n} counters ${d.raidsWon}/${d.raidsLost}/${d.lastClaim}`);
    if (d.manager && (!Number.isInteger(d.manager.level) || d.manager.level < 1)) out.push(`dungeon ${d.n} manager level ${d.manager.level}`);
    if (d.itemDust !== undefined && !okNum(d.itemDust)) out.push(`dungeon ${d.n} itemDust ${d.itemDust}`);
    d.tiles.forEach((t, i) => { if (!Number.isInteger(t.level) || t.level < 1) out.push(`dungeon ${d.n} tile ${i} level ${t.level}`); });
    const posts: [Post, string[]][] = [
      ...BOSS_GATES.map(gate => [{ kind: 'boss', gate }, d.bosses[gate]] as [Post, string[]]),
      ...Object.entries(d.rooms).map(([k, v]) => [{ kind: 'room', tile: Number(k) }, v] as [Post, string[]]),
    ];
    for (const [post, uids] of posts) {
      if (post.kind === 'room' && d.tiles[post.tile]?.kind !== 'minion_room') { out.push(`dungeon ${d.n} room key ${post.tile} is not a minion room`); continue; }
      if (uids.length > capacity(d, post, c)) out.push(`dungeon ${d.n} ${JSON.stringify(post)} holds ${uids.length} > ${capacity(d, post, c)}`);
      for (const uid of uids) {
        if (!monsterIds.has(uid)) out.push(`dungeon ${d.n} posts missing monster ${uid}`);
        if (posted.has(uid)) out.push(`monster ${uid} posted twice`);
        posted.add(uid);
      }
    }
  }
  // v0.7b: parked division tracks count too: a monster holds one post across all divisions.
  for (const list of Object.values(c.divisions ?? {})) for (const d of list ?? []) {
    for (const uid of [...Object.values(d.rooms).flat(), ...BOSS_GATES.flatMap(g => d.bosses[g])]) {
      if (!monsterIds.has(uid)) out.push(`parked dungeon ${d.n} posts missing monster ${uid}`);
      if (posted.has(uid)) out.push(`monster ${uid} posted twice (parked division)`);
      posted.add(uid);
    }
  }
  // stats
  for (const m of c.monsters) {
    if (!MONSTER_IDS.includes(m.type)) continue;
    const s = monsterStats(c, m);
    for (const [k, v] of Object.entries(s)) if (!Number.isFinite(v)) out.push(`monster ${m.uid} stat ${k} is ${v}`);
  }
  // raid
  const r = c.raid;
  if (r) {
    const d = c.dungeons.find(x => x.n === r.dungeon);
    if (!d) out.push(`raid in missing dungeon ${r.dungeon}`);
    if (!heroesAlive(r).length) out.push('raid open with every hero down');
    if (d && (r.pos < 0 || r.pos >= d.tiles.length)) out.push(`raid pos ${r.pos}`);
    if (r.stage === 'battle' && (!r.battle || !r.context)) out.push('battle stage without battle/context');
    if (r.stage === 'pick' && !r.offer?.length) out.push('pick stage without offer');
    if (r.stage === 'build' && !r.build?.length) out.push('build stage without options');
    if (r.stage === 'memo' && !r.memo) out.push('memo stage without memo');
    if (r.stage === 'fork' && !r.fork?.options.length) out.push('fork stage without options');
    for (const [uid, hp] of Object.entries(r.monsterHp)) if (!okNum(hp)) out.push(`raid monsterHp ${uid} = ${hp}`);
    for (const h of r.heroes) if (!Number.isFinite(h.hp) || h.hp < 0 || h.hp > h.maxHp) out.push(`hero ${h.id} hp ${h.hp}/${h.maxHp}`);
    if (!okNum(r.pot) || !okNum(r.sack) || !okNum(r.paid)) out.push(`raid pot/sack/paid ${r.pot}/${r.sack}/${r.paid}`);
  }
  const o = c.lastOutcome;
  if (o) for (const k of ['gold', 'souls', 'xp', 'stolenGold', 'bones', 'gems'] as const) if (!okNum(o[k])) out.push(`outcome.${k} is ${o[k]}`);
  return out;
}

/**
 * Invariants between two consecutive states. Worn and locked items never vanish; pinned loadouts only change by the
 * player's own equip/unequip; nobody leaves the company, loses levels, or un-clears a dungeon; ranks and tile levels
 * never drop; bones are only spent at the Forge.
 */
function transitionViolations(prev: CompanyState, next: CompanyState, action: string): string[] {
  const out: string[] = [];
  // A buyout is a deliberate reset (levels, dungeons, rank); its own tests cover what it keeps.
  if (action === 'buyout') return out;
  const has = new Set(next.inventory.map(i => i.uid));
  const worn = prev.monsters.flatMap(m => Object.values(m.gear)).filter((x): x is string => !!x);
  const manualGear = action === 'equip' || action === 'unequip';
  // v0.10 R-054 (Decision 13a): a lock no longer stops a thief, so a locked item a losing raid's statement names as stolen may go.
  const stolen = next.lastOutcome && next.lastOutcome !== prev.lastOutcome ? next.lastOutcome.stolenItem : null;
  // v1.0 QA V1-06 (20261225-claude-v1-perfqa-001): only gear worn at a post is safe from a thief; an item on a monster in
  // the break room that the statement names as stolen may go too.
  const postedWorn = new Set(prev.monsters.filter(m => postOf(prev, m.uid)).flatMap(m => Object.values(m.gear)));
  const named = (uid: string) => { const i = prev.inventory.find(x => x.uid === uid); return !!(i && stolen && stolen.defId === i.defId && stolen.level === i.level && stolen.rarity === i.rarity); };
  if (!['sell', 'salvage', 'bulk sell', 'bulk salvage'].includes(action)) for (const uid of worn) if (!has.has(uid) && (postedWorn.has(uid) || !named(uid))) out.push(`worn item ${uid} vanished`);
  for (const i of prev.inventory) if (i.locked && !has.has(i.uid) && !(stolen && stolen.defId === i.defId && stolen.level === i.level && stolen.rarity === i.rarity)) out.push(`locked item ${i.uid} vanished`);
  for (const m of prev.monsters) {
    const after = next.monsters.find(x => x.uid === m.uid);
    if (!after) { if (action !== 'promote monster') out.push(`monster ${m.uid} left the company`); continue; }
    // Career Renewal deliberately restarts the employee at level 1 (with a star).
    if (after.level < m.level && action !== 'renew') out.push(`monster ${m.uid} lost levels`);
    const thiefTook = (Object.values(m.gear) as string[]).filter(uid => !has.has(uid) && named(uid)); // V1-06: a pin does not stop a thief either
    const kept = Object.fromEntries(Object.entries(m.gear).filter(([, uid]) => !thiefTook.includes(uid as string)));
    if (m.keepLoadout && after.keepLoadout && !manualGear && JSON.stringify(after.gear) !== JSON.stringify(kept)) out.push(`pinned monster ${m.uid} gear changed ${JSON.stringify(m.gear)} → ${JSON.stringify(after.gear)}`);
  }
  if (next.rank < prev.rank) out.push('rank dropped');
  // Switching division parks the current track and brings another in, so dungeon-by-number checks don't apply.
  for (const d of action === 'switch division' ? [] : prev.dungeons) {
    const after = next.dungeons.find(x => x.n === d.n);
    if (!after) { out.push(`dungeon ${d.n} vanished`); continue; }
    if (d.cleared && !after.cleared) out.push(`dungeon ${d.n} un-cleared`);
    d.tiles.forEach((t, i) => { if ((after.tiles[i]?.level ?? 0) < t.level) out.push(`dungeon ${d.n} tile ${i} lost levels`); });
    if (d.manager && (!after.manager || after.manager.level < d.manager.level)) out.push(`dungeon ${d.n} supervisor lost`);
  }
  if (next.bones < prev.bones && !['level item', 'reforge', 'audit step'].includes(action)) out.push(`bones dropped on ${action}`);
  if (next.gems < prev.gems && !['open chest', 'contract', 'promote monster'].includes(action)) out.push(`gems dropped on ${action}`);
  if (next.souls < prev.souls && !['soul level', 'renew', 'career', 'talent', 'promote monster', 'level director'].includes(action)) out.push(`souls dropped on ${action}`);
  return out;
}

/**
 * JSON form for the round-trip comparison. Known divergence A-18 (DECISION, docs/27): an Item Audit whose item was
 * sold, salvaged, merged away or stolen stays open in the session ("The audited item is gone") but is dropped on
 * reload, and crew who left the company stay listed until a reload. Both sides are normalised the way repair does it,
 * so every other difference still fails.
 */
function normal(c: CompanyState): unknown {
  const json = JSON.parse(JSON.stringify(c)) as CompanyState;
  if (json.audit) {
    if (!json.inventory.some(i => i.uid === json.audit!.item)) json.audit = null;
    else {
      const crew = json.audit.crew.filter(uid => json.monsters.some(m => m.uid === uid));
      json.audit = { ...json.audit, crew, hp: Object.fromEntries(Object.entries(json.audit.hp).filter(([uid]) => crew.includes(uid))) };
    }
  }
  return json;
}

// ---------- the action fuzzer ----------
interface World { c: CompanyState; now: number }
type Action = [name: string, weight: number, run: (w: World, rng: Rng) => CompanyState];
const anyMonster = (c: CompanyState, rng: Rng) => pick(rng, c.monsters)?.uid ?? 'm:none';
const anyItem = (c: CompanyState, rng: Rng) => pick(rng, c.inventory)?.uid ?? 'i:none';
const anyDungeon = (c: CompanyState, rng: Rng) => pick(rng, c.dungeons)!;
function anyPost(c: CompanyState, rng: Rng): { n: number; post: Post } {
  const d = anyDungeon(c, rng);
  const rooms = Object.keys(d.rooms).map(Number);
  return rng.nextFloat() < 0.4 || !rooms.length ? { n: d.n, post: { kind: 'boss', gate: pick(rng, BOSS_GATES)! } } : { n: d.n, post: { kind: 'room', tile: pick(rng, rooms)! } };
}
function raidStep(c: CompanyState, rng: Rng): CompanyState {
  const r = c.raid;
  if (!r) return startRaid(dismissOutcome(c), anyDungeon(c, rng).n);
  switch (r.stage) {
    case 'roll': return rollDie(c);
    case 'battle': return resolveRaidBattle(c);
    case 'pick': return pickOffer(c, pick(rng, r.offer ?? [])!);
    case 'build': return chooseBuild(c, int(rng, r.build?.length ?? 1));
    case 'memo': return chooseMemo(c, int(rng, 2));
    case 'fork': return choosePath(c, pick(rng, r.fork?.options ?? [])!);
  }
}
const FEW_GEAR = SLOTS.map(slot => CONTENT.gear.find(g => g.slot === slot)!);
const ACTIONS: Action[] = [
  ['raid step', 40, ({ c }, rng) => raidStep(c, rng)],
  ['start raid', 4, ({ c }, rng) => startRaid(dismissOutcome(c), anyDungeon(c, rng).n)],
  ['abandon', 1, ({ c }) => abandonRaid(c)],
  ['station', 6, ({ c }, rng) => {
    const { n, post } = anyPost(c, rng);
    const uids = [...new Set(Array.from({ length: 1 + int(rng, 3) }, () => anyMonster(c, rng)))];
    return station(c, n, post, uids);
  }],
  ['unstation', 3, ({ c }, rng) => unstation(c, anyMonster(c, rng))],
  ['auto station', 1, ({ c }, rng) => autoStation(c, anyMonster(c, rng))],
  ['hire', 3, ({ c }, rng) => hire(c, int(rng, 3))],
  // Drops favour a few items and rarities so 3-of-a-kind merges happen.
  ['drop item', 5, ({ c }, rng) => grantItem(c, pick(rng, rng.nextFloat() < 0.7 ? FEW_GEAR : CONTENT.gear)!.id, pick(rng, rng.nextFloat() < 0.7 ? RARITY_IDS.slice(0, 2) : RARITY_IDS.slice(0, 6))!, 1 + int(rng, 20))],
  ['mass drop', 1, ({ c }, rng) => { let x = c; for (let i = 0; i < 40; i++) x = grantItem(x, pick(rng, FEW_GEAR)!.id, pick(rng, RARITY_IDS.slice(0, 3))!, 1); return x; }],
  ['equip', 4, ({ c }, rng) => equip(c, anyMonster(c, rng), anyItem(c, rng))],
  ['unequip', 2, ({ c }, rng) => unequip(c, anyMonster(c, rng), pick(rng, SLOTS)!)],
  ['merge', 3, ({ c }, rng) => mergeItems(c, anyItem(c, rng))],
  ['auto merge', 1, ({ c }) => autoMerge(c).company],
  ['sell', 2, ({ c }, rng) => sellItem(c, anyItem(c, rng))],
  ['salvage', 2, ({ c }, rng) => salvageItem(c, anyItem(c, rng))],
  ['bulk sell', 1, ({ c }, rng) => bulkSell(c, pick(rng, RARITY_IDS)!).company],
  ['bulk salvage', 1, ({ c }, rng) => bulkSalvage(c, pick(rng, RARITY_IDS)!).company],
  ['level item', 2, ({ c }, rng) => levelItem(c, anyItem(c, rng))],
  ['reforge', 1, ({ c }, rng) => reforgeItem(c, anyItem(c, rng))],
  ['lock', 2, ({ c }, rng) => toggleLock(c, anyItem(c, rng))],
  ['pin loadout', 1, ({ c }, rng) => { const uid = anyMonster(c, rng); return { ...c, monsters: c.monsters.map(m => (m.uid === uid ? { ...m, keepLoadout: !m.keepLoadout } : m)) }; }],
  ['auto equip', 2, ({ c }) => autoEquip(c).company],
  ['toggle auto equip', 1, ({ c }) => ({ ...c, prefs: { ...c.prefs, autoEquip: !c.prefs.autoEquip } })],
  ['open chest', 2, ({ c }, rng) => openChest(c, pick(rng, ['supply', 'rare', 'legendary'] as ChestId[])!).company],
  ['hire manager', 2, ({ c, now }, rng) => hireManager(c, anyDungeon(c, rng).n, now)],
  ['level manager', 2, ({ c }, rng) => levelUpManager(c, anyDungeon(c, rng).n)],
  ['collect', 3, ({ c, now }, rng) => claimIncome(c, anyDungeon(c, rng).n, now, addXp)],
  ['upgrade tile', 3, ({ c }, rng) => { const d = anyDungeon(c, rng); return upgradeTile(c, d.n, int(rng, d.tiles.length)); }],
  ['add trap', 2, ({ c }, rng) => { const d = anyDungeon(c, rng); return addTrap(c, d.n, int(rng, d.tiles.length), pick(rng, TRAP_IDS)!); }],
  ['buy attribute', 3, ({ c }, rng) => buyAttribute(c, pick(rng, CORES)!)],
  ['promote', 1, ({ c }) => promote(c)],
  ['soul level', 2, ({ c }, rng) => buySoulLevel(c, pick(rng, SUBS)!)],
  // v0.7
  ['career', 2, ({ c }, rng) => { const m = pick(rng, c.monsters); return chooseCareer(c, m?.uid ?? 'm:none', pick(rng, m ? careerPaths(m.type) : [])?.id ?? 'none'); }],
  ['renew', 1, ({ c }, rng) => renewCareer(c, anyMonster(c, rng))],
  ['promote monster', 2, ({ c }, rng) => { const uid = anyMonster(c, rng); return promoteMonster(c, uid, promoteDonors(c, uid).slice(0, 1 + int(rng, 3)).map(m => m.uid)); }],
  ['contract', 1, ({ c }) => hireContract(c, { artReady: () => true })], // v0.8 WP-07: pretend art is ready
  ['assign director', 1, ({ c }, rng) => assignDirector(c, anyDungeon(c, rng).n, pick(rng, [...(c.directors ?? []).map(d => d.id), null]) ?? null)],
  ['level director', 1, ({ c }, rng) => levelUpDirector(c, pick(rng, c.directors ?? [])?.id ?? 'none')],
  ['audit step', 4, ({ c }, rng) => {
    const run = c.audit;
    if (!run) { const uid = anyItem(c, rng); return startAudit(c, uid, defaultAuditCrew(c, uid)); }
    if (run.stage === 'battle') return resolveAuditFloor(c);
    if (run.stage === 'done') return closeAudit(c);
    return rng.nextFloat() < 0.75 ? fightAuditFloor(c) : cashOutAudit(c);
  }],
  ['talent', 2, ({ c }, rng) => buyTalent(c, pick(rng, BRANCHES)!.id)],
  ['switch division', 1, ({ c, now }, rng) => switchDivision(c, pick(rng, DIVISION_IDS)!, now)],
  ['buyout', 1, ({ c, now }) => investorBuyout(c, now)],
  ['shred', 1, ({ c }) => shredDuplicates(c)],
  ['daily', 1, ({ c }, rng) => claimObjective(ensureDaily(c, '2026-12-22'), int(rng, 3))],
  ['rename', 1, ({ c }, rng) => renameMonster(c, anyMonster(c, rng), pick(rng, ['Gary', '  ', 'A'.repeat(30), 'Ms. Fang'])!)],
];
const TOTAL_WEIGHT = ACTIONS.reduce((t, a) => t + a[1], 0);
function chooseAction(rng: Rng): Action {
  let roll = rng.nextFloat() * TOTAL_WEIGHT;
  for (const a of ACTIONS) { roll -= a[1]; if (roll < 0) return a; }
  return ACTIONS[0]!;
}
/** An engine rejection is a plain Error with a player-facing message; anything else (TypeError, RangeError…) is a bug. */
const isRejection = (e: unknown) => e instanceof Error && e.constructor === Error;

/**
 * A starting company for fuzz seed `seed`: fresh (35%), a rich mid-game company, or a late company with several
 * dungeons already cleared (some with supervisors) and an over-powered crew that wins raids.
 */
function startFor(seed: string): CompanyState {
  const rng = createRng(seed, 'audit-start');
  const c = newCompany(seed, 0);
  const roll = rng.nextFloat();
  if (roll < 0.35) return c;
  const rank = roll < 0.7 ? 1 + int(rng, 12) : 3 + int(rng, 10);
  const rich: CompanyState = {
    ...c, rank, gold: 10 ** (3 + int(rng, 6)), souls: 10 ** int(rng, 5), bones: 10 ** int(rng, 6), gems: int(rng, 500),
    attributes: Object.fromEntries(CORES.map(k => [k, int(rng, 10 * rank + 1)])) as CompanyState['attributes'],
    monsters: c.monsters.map(m => ({ ...m, level: 1 + int(rng, 20 * rank) })),
  };
  if (roll < 0.7) return rich;
  // Late game: dungeons 1..k−1 cleared, some managed; a crew strong enough to win.
  const k = 2 + int(rng, 6);
  const dungeons = Array.from({ length: k }, (_, i) => {
    const d = i === 0 ? rich.dungeons[0]! : newDungeon(seed, i + 1, 0);
    return i < k - 1 ? { ...d, cleared: true, raidsWon: 10, manager: rng.nextFloat() < 0.5 ? { level: 1 + int(rng, 15) } : null } : d;
  });
  // Same-type coworkers (for v0.7 merge promotion) and one employee at the level cap (for Career Renewal).
  const twins = Array.from({ length: 4 }, (_, i) => ({ ...rich.monsters[0]!, uid: `m:${rich.nextUid + i}`, name: `Twin ${i}`, gear: {} }));
  return {
    ...rich, gold: 1e12, gems: 5000, dungeons, counters: { ...rich.counters, raidsWon: 200 }, attributes: Object.fromEntries(CORES.map(core => [core, 10 * rank])) as CompanyState['attributes'],
    monsters: [...rich.monsters, ...twins].map((m, i) => ({ ...m, level: i === 1 ? MONSTER_LEVEL_CAP(rank) : 20 * rank })), nextUid: rich.nextUid + twins.length,
  };
}

interface Trace { c: CompanyState; log: string[]; snapshots: CompanyState[] }
/** Run `steps` random actions from seed, checking invariants and save round trips after each one. */
function fuzz(seed: string, steps: number, opts: { roundTrip?: boolean; snapshotEvery?: number } = {}): Trace {
  const rng = createRng(seed, 'audit-actions');
  const w: World = { c: startFor(seed), now: 0 };
  const log: string[] = [];
  const snapshots: CompanyState[] = [];
  for (let step = 0; step < steps; step++) {
    w.now += int(rng, 3 * H);
    const [name, , run] = chooseAction(rng);
    let next: CompanyState;
    // v1.0 automatic careers: the app gives a due monster its first path after every action (V04App `act`), so do the same.
    // v0.36.1 (intro live): `act` also runs introSync, which files an established company as past the orientation offer
    // (quietVeterans, as decodeSave does on load), so the fuzzer does the same before its round trip.
    try { next = autoCareers(introSync(run(w, rng))); } catch (e) {
      if (!isRejection(e)) throw new Error(`seed ${seed} step ${step} (${name}) crashed: ${(e as Error).stack}\nlog: ${log.slice(-12).join(' | ')}`);
      log.push(`${name}✗`);
      continue;
    }
    log.push(name);
    const broken = [...violations(next), ...transitionViolations(w.c, next, name)];
    if (broken.length) throw new Error(`seed ${seed} step ${step} (${name}) broke invariants: ${broken.slice(0, 6).join('; ')}\nlog: ${log.slice(-12).join(' | ')}`);
    if (opts.roundTrip !== false) {
      const back = decodeSave(encodeSave(next));
      expect(normal(back), `seed ${seed} step ${step} (${name}) save round trip`).toEqual(normal(next));
    }
    if (opts.snapshotEvery && step % opts.snapshotEvery === 0) snapshots.push(next);
    w.c = next;
  }
  return { c: w.c, log, snapshots };
}

// v1.0 E9 (lead, 2026-12-26): this file guards the switch-off rule (bones as their own currency), so it runs with the
// currency merge off even when a run forces it on (Q2's ship config); tests/currency-merge.test.ts covers the merge.
beforeEach(() => { setFeature('currencyMerge', false); });
afterEach(() => { setFeature('currencyMerge', null); });

describe('audit: random action sequences keep the company consistent', () => {
  // AUDIT_SEEDS / AUDIT_STEPS deepen the soak (passes at 200 seeds × 500 steps as of the audit).
  const SEEDS = Array.from({ length: Number(ENV.AUDIT_SEEDS ?? 24) }, (_, i) => `audit-${i}`);
  const STEPS = Number(ENV.AUDIT_STEPS ?? 260);
  for (const seed of SEEDS) {
    it(`seed ${seed}: invariants and save round trip hold after every step`, () => {
      const { log } = fuzz(seed, STEPS);
      // The run must actually exercise the engine (not only rejections).
      expect(log.filter(x => !x.endsWith('✗')).length).toBeGreaterThan(60);
    }, 60_000);
  }
  it('the same seed and actions give the same company (determinism)', () => {
    for (const seed of ['audit-det-1', 'audit-det-2', 'audit-det-3']) {
      const a = fuzz(seed, 220, { roundTrip: false }).c, b = fuzz(seed, 220, { roundTrip: false }).c;
      expect(encodeSave(a)).toBe(encodeSave(b));
    }
  }, 60_000);
  it('the fuzzer really exercises raids, the Forge, supervisors and the v0.7 systems (not only rejections)', () => {
    const logs = SEEDS.slice(0, 12).flatMap(seed => fuzz(seed, STEPS, { roundTrip: false }).log);
    const ok = (name: string) => logs.filter(x => x === name).length;
    if (DEBUG) console.log(Object.fromEntries(ACTIONS.map(([name]) => [name, `${ok(name)} ok / ${logs.filter(x => x === `${name}✗`).length} refused`])));
    expect(ok('raid step')).toBeGreaterThan(200);
    for (const name of ['merge', 'auto merge', 'open chest', 'collect', 'hire manager', 'level manager', 'promote monster', 'audit step', 'talent', 'career']) expect(ok(name), name).toBeGreaterThan(0);
  }, 60_000);
});

// ---------- save fuzzing ----------
type Json = null | boolean | number | string | Json[] | { [k: string]: Json };
function paths(value: Json, at: (string | number)[] = [], out: (string | number)[][] = []): (string | number)[][] {
  out.push(at);
  if (Array.isArray(value)) value.forEach((v, i) => paths(v, [...at, i], out));
  else if (value && typeof value === 'object') for (const [k, v] of Object.entries(value)) paths(v, [...at, k], out);
  return out;
}
const MUTANTS: Json[] = [null, -1, -0.5, 0, 1e308, 'x', '', true, [], {}, 1.5, 999999];
function mutate(root: Json, rng: Rng): Json {
  const copy = JSON.parse(JSON.stringify(root)) as Json;
  const all = paths(copy).filter(p => p.length > 1);
  for (let k = 0; k < 1 + int(rng, 3); k++) {
    const p = pick(rng, all)!;
    let parent = copy as { [k: string]: Json } | Json[];
    for (const key of p.slice(0, -1)) parent = (parent && typeof parent === 'object' ? (parent as Record<string, Json>)[key as string] : null) as typeof parent;
    if (!parent || typeof parent !== 'object') continue;
    const key = p.at(-1)!;
    if (rng.nextFloat() < 0.25 && !Array.isArray(parent)) delete (parent as Record<string, Json>)[key as string];
    else (parent as Record<string, Json>)[key as string] = structuredClone(pick(rng, MUTANTS)!);
  }
  return copy;
}
/** Mutated saves per run (kept small so the suite stays fast); AUDIT_MUTATIONS=40000 for a deep soak (passes as of the audit). */
const MUTATIONS = Number(ENV.AUDIT_MUTATIONS ?? 1000);
const DEBUG = ENV.AUDIT_DEBUG;
function diffPaths(a: unknown, b: unknown, at = ''): string[] {
  if (JSON.stringify(a) === JSON.stringify(b)) return [];
  if (a && b && typeof a === 'object' && typeof b === 'object') return [...new Set([...Object.keys(a), ...Object.keys(b)])].flatMap(k => diffPaths((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k], `${at}.${k}`));
  return [`${at}: ${JSON.stringify(a)?.slice(0, 40)} -> ${JSON.stringify(b)?.slice(0, 40)}`];
}
/** A decoded save must be playable: invariants hold and the everyday engine calls don't crash. */
function playable(c: CompanyState): string[] {
  const broken = violations(c);
  const tryCall = (name: string, fn: () => unknown) => { try { fn(); } catch (e) { if (!isRejection(e)) broken.push(`${name} crashed: ${(e as Error).message}`); } };
  tryCall('gearBadge', () => gearBadge(c));
  for (const d of c.dungeons) tryCall('pendingIncome', () => { const { dust, ...inc } = pendingIncome(c, d, 10 * H); for (const v of [...Object.values(inc), ...Object.values(dust ?? {})]) if (!okNum(v)) broken.push(`income ${v}`); });
  if (!c.raid) tryCall('autoEquip', () => autoEquip(c));
  if (c.raid) tryCall('raid step', () => { let x = c; for (let i = 0; i < 30 && x.raid; i++) x = raidStep(x, createRng('step', String(i))); broken.push(...violations(x)); });
  else tryCall('start raid', () => startRaid(c, c.dungeons[0]!.n));
  for (const m of c.monsters) tryCall('postOf', () => postOf(c, m.uid));
  return broken;
}

describe('audit: damaged and old saves never load into a broken company', () => {
  // Real saves from fuzzed play (some mid-raid, some with gear, managers and several dungeons).
  // (A few hundred fuzzed steps; built once per file.)
  const sources = ['audit-0', 'audit-3', 'audit-5', 'audit-9'].flatMap(seed => fuzz(seed, 200, { roundTrip: false, snapshotEvery: 40 }).snapshots);
  it('has varied source saves', () => {
    expect(sources.length).toBeGreaterThan(10);
    expect(sources.some(c => c.raid)).toBe(true);
  });
  it('random field mutations either refuse the save or repair it into a playable company', () => {
    const rng = createRng('audit-save-fuzz', 'mutations');
    const failures: string[] = [];
    for (let k = 0; k < MUTATIONS && failures.length < 8; k++) {
      const source = sources[k % sources.length]!;
      const text = JSON.stringify(mutate(JSON.parse(encodeSave(source)) as Json, rng));
      let c: CompanyState;
      try { c = decodeSave(text); } catch (e) { if (!(e instanceof Error)) failures.push(`#${k} threw a non-Error`); continue; }
      const broken = playable(c);
      if (broken.length) failures.push(`#${k}: ${broken.slice(0, 3).join('; ')}`);
      if (broken.length && DEBUG) console.log(text.length, JSON.stringify(diffPaths(JSON.parse(encodeSave(source)), JSON.parse(text))));
    }
    expect(failures).toEqual([]);
  }, 600_000);
  it('truncated saves are refused cleanly', () => {
    const text = encodeSave(sources.at(-1)!);
    for (let cut = 0; cut < text.length; cut += Math.max(1, Math.floor(text.length / 97))) {
      expect(() => decodeSave(text.slice(0, cut))).toThrow(Error);
    }
  });
  it('mutated v0.4 (version 1) saves either refuse or migrate into a playable company', () => {
    const v1: Json = { format: 'dungeon-architect-v04', version: 1, company: {
      version: 1, seed: 'old', gold: 1234, souls: 9, rank: 3, attributes: { might: 20, grit: 20, hustle: 20, luck: 20, sorcery: 20 },
      soulLevels: { atk: 1, critdmg: 0, hp: 0, def: 0, spd: 0, dodge: 0, crit: 0, goldfind: 0, mag: 0, res: 0 },
      monsters: [{ uid: 'm:1', type: 'goblin_grunt', level: 9, xp: 3, gear: { weapon: 'i:5' } }, { uid: 'm:2', type: 'slime_intern', level: 4, xp: 0, gear: {} }],
      lineup: ['m:2', 'm:1'], inventory: [{ uid: 'i:5', defId: 'x', rarity: 'rare', level: 7 }],
      tavern: { candidates: ['goblin_grunt', 'goblin_grunt', 'goblin_grunt'], refresh: 2 }, nextUid: 10,
      counters: { shifts: 12, waves: 80, kills: 200, promotions: 2 },
    } };
    const rng = createRng('audit-v1-fuzz', 'mutations');
    const failures: string[] = [];
    for (let k = 0; k < MUTATIONS / 4 && failures.length < 8; k++) {
      let c: CompanyState;
      try { c = decodeSave(JSON.stringify(mutate(v1, rng))); } catch (e) { if (!(e instanceof Error)) failures.push(`#${k} threw a non-Error`); continue; }
      const broken = playable(c);
      if (broken.length) failures.push(`#${k}: ${broken.slice(0, 3).join('; ')}`);
    }
    expect(failures).toEqual([]);
  }, 600_000);
});
