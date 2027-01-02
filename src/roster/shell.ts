/**
 * The roster for K1's shell (M5): one action type, one `applyRoster` that answers with the new state or the reason it
 * can't happen (the state untouched), one `rosterView` to render, and the roster's own save (`da:roster:1`).
 * Pure; the shell owns the KV (localStorage) and the clock.
 */
import { BLACKSMITH, EVOLUTIONS, GEAR_DEFS, JOB_IDS, RECIPES, ROSTER, TRAINING, type Rarity } from './engine/content';
import { craft, equip, gearStats, levelGear, mergeGear, unequip } from './engine/blacksmith';
import { boardRefresh, hire, hiringBoard, isFull, refreshBoard, type Candidate } from './engine/recruit';
import { evolve, newRoster, setInherit, switchForm, switchJob, xpFor } from './engine/roster';
import { ROSTER_KEY, readRoster, serializeRoster, type RosterFailure } from './engine/save';
import { buyTraining, trainingBonus, trainingPrice } from './engine/training';
import type { Faction, RosterState, Track } from './engine/types';
import { statModsOf, type StatMods } from './api';
import { crewFromRoster, settleShift } from './adapters/shift';
import { settleTrip, travelerFromRoster, travelerMaxHpFrom } from './adapters/expedition';
import { adventurersFromRoster, settleGuild } from './adapters/guild';
import type { ShiftState } from '../shift/engine/types';
import type { TripState } from '../expedition/engine/types';
import type { GuildState, Plan } from '../guild/engine/types';

export interface KV { getItem(k: string): string | null; setItem(k: string, v: string): void; removeItem(k: string): void }

export type RosterAction =
  | { t: 'hire'; slot: number }
  /** `now`: the real time (ms), for L-15's free daily refresh; without it the refresh is paid. */
  | { t: 'refresh'; now?: number }
  | { t: 'train'; faction: Faction; track: Track }
  | { t: 'equip'; uid: string; owner: string } | { t: 'unequip'; uid: string } | { t: 'levelGear'; uid: string }
  | { t: 'merge'; into: string; dup: string } | { t: 'craft'; recipe: string }
  | { t: 'evolve'; id: string; form: string } | { t: 'form'; id: string; form: string | null }
  | { t: 'job'; id: string; job: string } | { t: 'inherit'; id: string; from: string | null };
export type RosterResult = { ok: true; state: RosterState } | { ok: false; state: RosterState; reason: string };

const GOLD = 'Not enough Gold.';
function why(r: RosterState, a: RosterAction): string {
  switch (a.t) {
    case 'hire': return a.slot < 0 || a.slot >= ROSTER.boardSize ? 'No such candidate.' : isFull(r, hiringBoard(r)[a.slot]!.faction) ? 'Roster full.' : GOLD;
    case 'refresh': return GOLD;
    case 'train': return r.training[a.faction].counts[a.track] >= TRAINING.perTrack ? 'This track is full this cycle.' : GOLD;
    case 'equip': return r.gear.some(g => g.uid === a.uid) ? 'That gear doesn\'t fit.' : 'No such item.';
    case 'unequip': return 'Nothing to take off.';
    case 'levelGear': { const g = r.gear.find(x => x.uid === a.uid); return !g ? 'No such item.' : g.level >= BLACKSMITH.maxLevel ? 'Already at the top tier.' : GOLD; }
    case 'merge': return 'Those can\'t be merged (the same item and grade, neither equipped nor locked).';
    case 'craft': return 'Missing materials or Gold.';
    case 'evolve': return 'Not ready to evolve.';
    case 'form': return 'That form isn\'t unlocked.';
    case 'job': return 'Can\'t switch to that job.';
    case 'inherit': return r.monsters.some(m => m.id === a.id) ? 'Unlock that form first.' : 'Master that job further first.';
  }
}
function run(r: RosterState, a: RosterAction): RosterState {
  switch (a.t) {
    case 'hire': return hire(r, a.slot);
    case 'refresh': return refreshBoard(r, a.now);
    case 'train': return buyTraining(r, a.faction, a.track);
    case 'equip': return equip(r, a.uid, a.owner);
    case 'unequip': return unequip(r, a.uid);
    case 'levelGear': return levelGear(r, a.uid);
    case 'merge': return mergeGear(r, a.into, a.dup);
    case 'craft': return craft(r, a.recipe);
    case 'evolve': return evolve(r, a.id, a.form);
    case 'form': return switchForm(r, a.id, a.form);
    case 'job': return switchJob(r, a.id, a.job);
    case 'inherit': return setInherit(r, a.id, a.from);
  }
}
/** Apply one action: the new state, or the same state and the reason. */
export function applyRoster(r: RosterState, a: RosterAction): RosterResult {
  const next = run(r, a);
  return next === r ? { ok: false, state: r, reason: why(r, a) } : { ok: true, state: next };
}

// ---------------------------------------------------------------- the view
export interface GearView { uid: string; id: string; slot: string; level: number; grade: number; locked: boolean; stats: ReturnType<typeof gearStats>; upgradePrice: number }
const gearView = (g: RosterState['gear'][number]): GearView => ({ uid: g.uid, id: g.id, slot: GEAR_DEFS[g.id]?.slot ?? 'trinket', level: g.level, grade: g.grade, locked: g.locked, stats: gearStats(g), upgradePrice: BLACKSMITH.levelPrice(g.level) });
export interface UnitCard { id: string; title: string; level: number; xp: number; xpToNext: number; rarity: Rarity; inherit: string | null; gear: GearView[]; stats: StatMods }
export interface HeroCard extends UnitCard { classId: string; job: string; jobs: { id: string; masteryXp: number; canInherit: boolean }[] }
export interface MonsterCard extends UnitCard { kind: string; form: string | null; forms: string[]; evolutions: { form: string; level: number; ready: boolean; unlocked: boolean }[] }
export interface RosterView {
  gold: number; materials: Record<string, number>;
  heroes: HeroCard[]; monsters: MonsterCard[];
  training: Record<Faction, { rank: number; cycle: number; counts: Record<Track, number>; perTrack: number; price: number; affordable: boolean; bonus: ReturnType<typeof trainingBonus> }>;
  board: Candidate[];
  /** L-15: the next refresh's price at the view's time (free once a day when nothing on the board can be hired), and
   *  which factions are at the roster cap. */
  refresh: { price: number; free: boolean; affordable: boolean };
  full: { hero: boolean; monster: boolean };
  blacksmith: { unequipped: GearView[]; recipes: { id: string; gear: string; affordable: boolean }[] };
}
/** `now`: the real time (ms), for the refresh price (without it, the paid price). */
export function rosterView(r: RosterState, now?: number): RosterView {
  const unit = (u: { id: string; title: string; level: number; xp: number; rarity: string; inherit: string | null }): UnitCard => ({
    id: u.id, title: u.title, level: u.level, xp: u.xp, xpToNext: Math.max(0, xpFor(u.level + 1) - u.xp), rarity: u.rarity as Rarity, inherit: u.inherit,
    gear: r.gear.filter(g => g.owner === u.id).map(gearView), stats: statModsOf(r, u.id),
  });
  const training = (f: Faction) => { const t = r.training[f], price = trainingPrice(r, f); return { rank: t.rank, cycle: t.cycle, counts: t.counts, perTrack: TRAINING.perTrack, price, affordable: r.gold >= price, bonus: trainingBonus(r, f) }; };
  return {
    gold: r.gold, materials: r.materials,
    heroes: r.heroes.map(h => ({ ...unit(h), classId: h.classId, job: h.job, jobs: JOB_IDS.map(id => ({ id, masteryXp: h.mastery[id] ?? 0, canInherit: (h.mastery[id] ?? 0) >= ROSTER.inheritAtXp })) })),
    monsters: r.monsters.map(m => ({ ...unit(m), kind: m.kind, form: m.form, forms: m.forms,
      evolutions: (EVOLUTIONS[m.kind] ?? []).map(f => ({ form: f.form, level: f.level, ready: m.level >= f.level && !m.forms.includes(f.form) && (!f.material || (r.materials[f.material.id] ?? 0) >= f.material.count), unlocked: m.forms.includes(f.form) })) })),
    training: { hero: training('hero'), monster: training('monster') },
    board: hiringBoard(r),
    refresh: (() => { const b = boardRefresh(r, now); return { ...b, affordable: r.gold >= b.price }; })(),
    full: { hero: isFull(r, 'hero'), monster: isFull(r, 'monster') },
    blacksmith: {
      unequipped: r.gear.filter(g => !g.owner).map(gearView),
      recipes: Object.entries(RECIPES).map(([id, rc]) => ({ id, gear: rc.gear, affordable: r.gold >= rc.gold && Object.entries(rc.materials).every(([k, v]) => (r.materials[k] ?? 0) >= v) })),
    },
  };
}

// ---------------------------------------------------------------- the save
/** The saved roster, or a new one and why (never throws). */
export function loadRoster(kv: KV, seed: string): { state: RosterState; failure?: RosterFailure } {
  const r = readRoster(kv.getItem(ROSTER_KEY));
  return r.state ? { state: r.state } : { state: newRoster(seed), failure: r.failure! };
}
export const saveRoster = (kv: KV, r: RosterState): void => kv.setItem(ROSTER_KEY, serializeRoster(r));

// ---------------------------------------------------------------- the modes
/**
 * Bank every finished mode report into the roster (the one wallet, XP, gear), each once: a Defense shift at its report,
 * an Expedition trip at its report, the Guild's last return. Pass what the shell has; unfinished runs are skipped.
 */
export function settleAll(r: RosterState, from: { shift?: ShiftState | null; trip?: TripState | null; guild?: GuildState | null }): RosterState {
  let out = r;
  if (from.shift) out = settleShift(out, from.shift);
  if (from.trip) out = settleTrip(out, from.trip);
  if (from.guild) out = settleGuild(out, from.guild);
  return out;
}
/** What each mode's prep reads from the roster: the Defense crew, a traveler (with its max HP rule), the Guild's roster. */
export function prepFromRoster(r: RosterState, guildPlans: Record<string, Plan> = {}) {
  return {
    defenseCrew: crewFromRoster(r),
    traveler: (heroId: string) => travelerFromRoster(r, heroId),
    travelerMaxHp: (heroId: string) => travelerMaxHpFrom(r, heroId),
    guildRoster: adventurersFromRoster(r, guildPlans),
  };
}

/** S5's screens' actions (src/roster/ui): each applies through `applyRoster` and says whether it happened. */
export interface RosterActions {
  upgrade(uid: string): boolean; merge(into: string, dup: string): boolean; equip(uid: string, owner: string): boolean;
  train(faction: Faction, track: Track): boolean; evolve(id: string, form: string): boolean; switchForm(id: string, form: string | null): boolean;
}
export function rosterActions(get: () => RosterState, set: (r: RosterState) => void): RosterActions {
  const go = (a: RosterAction) => { const res = applyRoster(get(), a); if (res.ok) set(res.state); return res.ok; };
  return {
    upgrade: uid => go({ t: 'levelGear', uid }), merge: (into, dup) => go({ t: 'merge', into, dup }), equip: (uid, owner) => go({ t: 'equip', uid, owner }),
    train: (faction, track) => go({ t: 'train', faction, track }), evolve: (id, form) => go({ t: 'evolve', id, form }), switchForm: (id, form) => go({ t: 'form', id, form }),
  };
}
