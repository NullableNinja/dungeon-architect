// Package B prototype 02 (the Crew roster, "Org Chart"): the pure part of the roster. Filters, sorts, groups and the
// small facts each tile shows, worked out once per company. Presentation only: nothing here changes the company.
import type { CompanyState } from '../../engine/company';
import { CAREER_UNLOCK_LEVEL, monsterLevelCap } from '../../engine/careers';
import { monsterText } from '../../engine/content';
import { roomName } from '../../engine/content07';
import { themeText } from '../../engine/content05';
import { MONSTERS } from '../../engine/data';
import { dungeonName } from '../../engine/data05';
import { dungeonOf, postOf } from '../../engine/dungeon';
import { divisionPostOf } from '../../engine/divisions';
import { monsterRarity, nextRarity, rarityIndex } from '../../engine/recruit';
import { monsterFrozen, whyCapped } from './caps'; // E8's names (stubs until engine/caps.ts lands)
import { lockedByRaid, mergeCeiling, onAuditCrew, promoteDonors, promotePreview, promotionTarget, type PromotePreview } from '../../engine/roster';
import { gateOpen, MIXER_GATES } from '../../engine/buildingGates'; // docs/92
import { filledDesks, monsterPower, promoteAndPlace } from '../../engine/staffing';
import { isUnlocked } from '../../engine/unlocks';
import { xpToNext } from '../../engine/actions';
import { abbreviate } from '../../engine/format';
import type { MonsterInstance, MonsterRarity, Role } from '../../engine/types';
import { ROLE_NAMES } from '../describe';

export const nameOf = (m: MonsterInstance) => m.name ?? monsterText(m.type).name;
/** Doc 70 §3.6.1: one ladder of number names, never raw and suffixed mixed: "599", "2.6K", "30.0K", "1.2aa". */
export const num = (v: number) => abbreviate(v);

const GATE = { final: 'Dungeon Heart', mid: 'Mid-boss room', mini: 'Mini-boss room' } as const;
export interface Posting { n: number; /** "Dungeon Heart", "The Copy Room" */ place: string; /** "The Basement" */ dungeon: string }
export function postingOf(c: CompanyState, uid: string): Posting | null {
  const at = postOf(c, uid);
  if (!at) return null;
  const d = dungeonOf(c, at.n);
  return { n: at.n, place: at.post.kind === 'boss' ? GATE[at.post.gate] : roomName(d, at.post.tile), dungeon: dungeonName(d.n, themeText(d.theme).name) };
}

export type Todo = 'merge' | 'career' | null;
export interface Row {
  m: MonsterInstance; uid: string; name: string; typeName: string; role: Role; rarity: MonsterRarity; power: number;
  post: Posting | null; pinned: boolean;
  /** Copies of the same type and rarity owned (this one included), toward a Merger of three; null when it can't merge up. */
  copies: number | null;
  todo: Todo;
  /** 0–1 of the way to the next level (1 at the cap). */
  xp: number; atCap: boolean;
  /**
   * v1.0 S3: the card's "why capped" line (stream E8, per-dungeon caps), e.g. "Capped at Lv 30 in D4". Null until E8
   * supplies it; when set it takes the card's footer in place of the posting line.
   */
  capNote: string | null;
}

/**
 * Every monster's tile facts, once per company. The "something to do" stamp: a Merger is ready for the keeper of each
 * three of a kind (the strongest, as auto-merge keeps), or a career can be chosen (Lv 10+, no path, careers open).
 */
export function rosterRows(c: CompanyState, power?: ReadonlyMap<string, number>): Row[] {
  const pw = (m: MonsterInstance) => power?.get(m.uid) ?? monsterPower(c, m);
  const merging = isUnlocked(c, 'merging'), careers = isUnlocked(c, 'careers');
  const groups = new Map<string, MonsterInstance[]>();
  for (const m of c.monsters) { const k = `${monsterRarity(m)}|${m.type}`; const g = groups.get(k); if (g) g.push(m); else groups.set(k, [m]); }
  const keepers = new Set<string>();
  if (merging) for (const g of groups.values()) {
    const ok = g.filter(m => !m.keepLoadout && !lockedByRaid(c, m.uid) && !onAuditCrew(c, m.uid) && mergeUp(c, monsterRarity(m)));
    if (ok.length < 3) continue;
    for (const m of [...ok].sort((a, b) => pw(b) - pw(a)).slice(0, Math.floor(ok.length / 3))) keepers.add(m.uid);
  }
  return c.monsters.map(m => {
    const rarity = monsterRarity(m), cap = monsterLevelCap(c, m), atCap = m.level >= cap;
    const todo: Todo = keepers.has(m.uid) ? 'merge' : careers && !m.career && m.level >= CAREER_UNLOCK_LEVEL ? 'career' : null;
    return {
      m, uid: m.uid, name: nameOf(m), typeName: monsterText(m.type).name, role: MONSTERS[m.type].role, rarity, power: pw(m),
      post: postingOf(c, m.uid), pinned: !!m.keepLoadout, copies: merging && mergeUp(c, rarity) ? groups.get(`${rarity}|${m.type}`)!.length : null,
      todo, xp: atCap ? 1 : Math.max(0, Math.min(1, m.xp / xpToNext(m.level))), atCap, capNote: capNoteOf(c, m, rarity, atCap),
    };
  });
}

// ---------------------------------------------------------------- filter
/**
 * A Merger up from this rarity is possible now: the ladder has a next step below Legendary, and (E8, behind the caps
 * switch) this dungeon's crew grade has opened it. E8's promotionTarget(rarity, c) folds in the grade cap.
 */
export const mergeUp = (c: CompanyState, rarity: MonsterRarity) => !!promotionTarget(rarity, c);
/** E8 (doc 70 §3.6.4–5): the card's cap line. "Frozen" when over this save's cap (grade reason first), else why the level cap holds. */
export function capNoteOf(c: CompanyState, m: MonsterInstance, rarity: MonsterRarity, atCap: boolean): string | null {
  // the grade first: whyCapped(c, 'crewGrade', rarity) is null when the grade is open, and the level line always has a
  // next opening, so it would hide the grade reason (E8's check: a legendary Lv 5 at D1 is frozen by grade, not level)
  if (monsterFrozen(c, m, rarity)) return `Frozen · ${whyCapped(c, 'crewGrade', rarity) ?? whyCapped(c, 'monsterLevel') ?? 'over this dungeon’s cap'}`;
  return atCap ? whyCapped(c, 'monsterLevel') : null;
}

export type Where = 'all' | 'duty' | 'break' | `d${number}`;
/** `todo`: true = a Merger or a career ready; 'career' = a career ready only (the Town's Careers place opens on it). */
export interface Filter { where: Where; role: Role | null; rarity: MonsterRarity | null; todo: boolean | 'career' }
export const NO_FILTER: Filter = { where: 'all', role: null, rarity: null, todo: false };
export const isFiltered = (f: Filter) => f.where !== 'all' || !!f.role || !!f.rarity || f.todo;
export function matches(r: Row, f: Filter): boolean {
  if (f.where === 'duty' ? !r.post : f.where === 'break' ? !!r.post : f.where !== 'all' && r.post?.n !== Number(f.where.slice(1))) return false;
  if (f.role && r.role !== f.role) return false;
  if (f.rarity && r.rarity !== f.rarity) return false;
  return f.todo === 'career' ? r.todo === 'career' : !f.todo || !!r.todo;
}
/** The filter chip's value: "All 33", "Break room 9", "D5 · Tanks 3". */
export function filterLabel(f: Filter, shown: number): string {
  const parts: string[] = [];
  if (f.where !== 'all') parts.push(f.where === 'duty' ? 'On duty' : f.where === 'break' ? 'Break room' : `D${f.where.slice(1)}`);
  if (f.role) parts.push(`${ROLE_NAMES[f.role]}s`);
  if (f.rarity) parts.push(RARITY_LABEL[f.rarity]);
  if (f.todo) parts.push(f.todo === 'career' ? 'Career ready' : 'To do');
  return `${parts.length ? parts.join(' · ') : 'All'} ${shown}`;
}
export const RARITY_LABEL: Record<MonsterRarity, string> = { common: 'Common', uncommon: 'Uncommon', rare: 'Rare', epic: 'Epic', legendary: 'Legendary', mythic: 'Mythic' };
export const ROLES: readonly Role[] = ['tank', 'bruiser', 'caster', 'support'];

// ---------------------------------------------------------------- sort and group
export type Sort = 'power' | 'level' | 'rarity' | 'type' | 'post' | 'name';
export const SORTS: readonly { id: Sort; label: string; line: string }[] = [
  { id: 'power', label: 'Power', line: 'Strongest first' },
  { id: 'level', label: 'Level', line: 'Highest level first' },
  { id: 'rarity', label: 'Rarity', line: 'Mythic to common' },
  { id: 'type', label: 'Type', line: 'Duplicates side by side' },
  { id: 'post', label: 'Dungeon', line: 'Frontier first, break room last' },
  { id: 'name', label: 'Name', line: 'A to Z' },
];
const byPower = (a: Row, b: Row) => b.power - a.power || (a.uid < b.uid ? -1 : a.uid > b.uid ? 1 : 0);
const COMPARE: Record<Sort, (a: Row, b: Row) => number> = {
  power: byPower,
  level: (a, b) => b.m.level - a.m.level || byPower(a, b),
  rarity: (a, b) => rarityIndex(b.rarity) - rarityIndex(a.rarity) || byPower(a, b),
  type: (a, b) => a.typeName.localeCompare(b.typeName) || rarityIndex(b.rarity) - rarityIndex(a.rarity) || byPower(a, b),
  post: (a, b) => (b.post?.n ?? 0) - (a.post?.n ?? 0) || byPower(a, b),
  name: (a, b) => a.name.localeCompare(b.name) || byPower(a, b),
};
export const sortRows = (rows: readonly Row[], sort: Sort): Row[] => [...rows].sort(COMPARE[sort]);
/** Type and Dungeon sorts are grouped (the Org Chart's departments); the rest are one flat grid. */
export const grouped = (sort: Sort) => sort === 'type' || sort === 'post';
/** The group a row belongs to under a grouped sort: its key and heading. */
export function groupOf(r: Row, sort: Sort): { key: string; title: string } {
  if (sort === 'type') return { key: `${r.m.type}|${r.rarity}`, title: `${r.typeName} · ${RARITY_LABEL[r.rarity]}` };
  return r.post ? { key: `d${r.post.n}`, title: `D${r.post.n} · ${r.post.dungeon}` } : { key: 'break', title: 'Break room' };
}
export type Item = { kind: 'head'; key: string; title: string; count: number } | { kind: 'tile'; row: Row };
/**
 * The first `limit` rows of the sorted list, with a heading before each group under a grouped sort. Headings count the
 * whole group (not only the rows shown), so paging never changes them.
 */
export function layout(rows: readonly Row[], sort: Sort, limit: number): Item[] {
  if (!grouped(sort)) return rows.slice(0, limit).map(row => ({ kind: 'tile', row }));
  const counts = new Map<string, number>();
  for (const r of rows) { const k = groupOf(r, sort).key; counts.set(k, (counts.get(k) ?? 0) + 1); }
  const out: Item[] = [];
  let last = '';
  for (const row of rows.slice(0, limit)) {
    const g = groupOf(row, sort);
    if (g.key !== last) { out.push({ kind: 'head', key: g.key, title: g.title, count: counts.get(g.key)! }); last = g.key; }
    out.push({ kind: 'tile', row });
  }
  return out;
}

// ---------------------------------------------------------------- Mergers (prototype 03's Merge tab, the select bar)
export interface MergePlan {
  keep: MonsterInstance; donors: MonsterInstance[]; preview: PromotePreview;
  /** PWR before and after, the keeper alone, and the three together before. */
  keepBefore: number; keepAfter: number; threeBefore: number; donorPower: number;
  /** Desks that go empty (the engine's own promoteAndPlace, run on a copy). */
  emptied: number; vouchers: number; gearBack: number; includePinned: boolean;
}
export type MergeVerdict = { plan: MergePlan } | { reason: string };
/** The merge preview for a keeper and two donors: everything comes from running the engine's own promotion on a copy. */
export function mergePlan(c: CompanyState, keepUid: string, donorUids: readonly string[], includePinned = false): MergeVerdict {
  let preview: PromotePreview;
  try { preview = promotePreview(c, keepUid, donorUids, { includePinned }); } catch (e) { return { reason: (e as Error).message }; }
  let after: CompanyState;
  try { after = promoteAndPlace({ ...c, gold: Math.max(c.gold, preview.fee) }, keepUid, donorUids, { includePinned }); } catch (e) { return { reason: (e as Error).message }; }
  const keepBefore = monsterPower(c, preview.keep);
  const keepAfter = monsterPower(after, after.monsters.find(m => m.uid === keepUid)!);
  const donorPower = preview.donors.reduce((t, d) => t + monsterPower(c, d), 0);
  return { plan: {
    keep: preview.keep, donors: preview.donors, preview, keepBefore, keepAfter, threeBefore: keepBefore + donorPower, donorPower,
    emptied: Math.max(0, filledDesks(c) - filledDesks(after)), vouchers: (after.exitVouchers ?? 0) - (c.exitVouchers ?? 0),
    gearBack: preview.donors.reduce((t, d) => t + Object.values(d.gear).filter(Boolean).length, 0), includePinned,
  } };
}
const posted = (c: CompanyState, uid: string) => !!divisionPostOf(c, uid);
/**
 * The Merger this monster is part of, picked as auto-merge picks (Package B, lead-approved): of its three of a kind the
 * strongest stays (then the posted one, then the most invested), and the two least invested others leave.
 */
/** A Merger can lift this rarity at all (the ceiling: epic, or legendary at Monster Mixer Lv 5 with building levels). */
const liftable = (c: CompanyState, r: MonsterRarity) => { const up = nextRarity(r); return !!up && rarityIndex(up) <= rarityIndex(mergeCeiling(c)); };
const ceilingWhy = (c: CompanyState, r: MonsterRarity) => (r === 'epic' && !gateOpen(c, MIXER_GATES.legendaryMerge)
  ? 'Epic: a Merger reaches Legendary at Monster Mixer Lv 5.' : `${RARITY_LABEL[r]}: a Merger reaches ${RARITY_LABEL[mergeCeiling(c)]} at most. Legendary and Mythic come from contracts.`);

export function mergeFor(c: CompanyState, uid: string): MergeVerdict {
  const m = c.monsters.find(x => x.uid === uid);
  if (!m) return { reason: 'No such monster.' };
  const rarity = monsterRarity(m);
  if (!liftable(c, rarity)) return { reason: ceilingWhy(c, rarity) };
  if (!mergeUp(c, rarity)) return { reason: whyCapped(c, 'crewGrade', nextRarity(rarity) ?? undefined) ?? `${RARITY_LABEL[nextRarity(rarity)!]} crew are not open in this dungeon yet.` };
  if (m.keepLoadout) return { reason: `${nameOf(m)} is pinned. Unpin to merge (auto-merge leaves pinned monsters alone).` };
  if (lockedByRaid(c, uid)) return { reason: `${nameOf(m)} is defending the dungeon under raid.` };
  if (onAuditCrew(c, uid)) return { reason: `${nameOf(m)} is on the Item Audit crew. Finish the audit first.` };
  const group = [m, ...promoteDonors(c, uid)];
  if (group.length < 3) return { reason: `A Merger takes 3 ${monsterText(m.type).name}s of the same rarity (${RARITY_LABEL[rarity]}). You have ${group.length} that can merge.` };
  const order = new Map(c.monsters.map((x, i) => [x.uid, i]));
  const invest = (x: MonsterInstance) => (x.renewals ?? 0) * 1e6 + (x.career ? 1e4 : 0) + x.level;
  const pwr = new Map(group.map(x => [x.uid, monsterPower(c, x)]));
  const keep = [...group].sort((a, b) => pwr.get(b.uid)! - pwr.get(a.uid)! || Number(posted(c, b.uid)) - Number(posted(c, a.uid)) || invest(b) - invest(a) || order.get(a.uid)! - order.get(b.uid)!)[0]!;
  const donors = promoteDonors(c, keep.uid).filter(x => group.some(g => g.uid === x.uid));
  // This monster always takes part: as the keeper, or as one of the two who leave.
  const two = keep.uid === uid || donors.slice(0, 2).some(d => d.uid === uid) ? donors.slice(0, 2) : [donors[0]!, m];
  return mergePlan(c, keep.uid, two.map(d => d.uid));
}
/** The select bar's Merge: exactly three of one type and rarity; the strongest stays. */
export function mergeOfThree(c: CompanyState, uids: readonly string[]): MergeVerdict {
  const ms = uids.map(u => c.monsters.find(m => m.uid === u)).filter((m): m is MonsterInstance => !!m);
  if (ms.length !== 3) return { reason: 'A Merger takes 3 of the same type and rarity.' };
  if (ms.some(m => m.type !== ms[0]!.type || monsterRarity(m) !== monsterRarity(ms[0]!))) return { reason: 'All three must be the same type and rarity.' };
  if (liftable(c, monsterRarity(ms[0]!)) && !mergeUp(c, monsterRarity(ms[0]!))) return { reason: whyCapped(c, 'crewGrade', nextRarity(monsterRarity(ms[0]!)) ?? undefined) ?? 'That grade is not open in this dungeon yet.' };
  const keep = [...ms].sort((a, b) => monsterPower(c, b) - monsterPower(c, a))[0]!;
  return mergePlan(c, keep.uid, ms.filter(m => m !== keep).map(m => m.uid), ms.some(m => m.keepLoadout));
}
