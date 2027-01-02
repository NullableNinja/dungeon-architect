/**
 * S5, M5 (the lead 2027-01-01; placeholder-first over H1's src/roster engine): what the roster screens show, as typed
 * views, and the actions they take. The components read only these, so H1's shell API can replace `engineRosterActions`
 * without touching a component. Every cost is adventure Gold (L-05), never Revenue (DA-013). Role titles, never names.
 */
import { EVOLUTIONS, GEAR_DEFS, RARITY, ROSTER, TRAINING, BLACKSMITH, type Rarity } from '../engine/content';
import { gearStats } from '../engine/blacksmith';
import { applyRoster, type RosterAction } from '../shell';
import { trainingBonus, trainingPrice } from '../engine/training';
import { xpFor } from '../engine/roster';
import type { Faction, GearItem, RosterState, Track } from '../engine/types';
import { kindName } from '../../shift/ui/names';
import { jobName } from '../../expedition/ui/stage/copy';

export type Stat = 'hp' | 'atk' | 'def' | 'mag' | 'res';
export type Slot = 'weapon' | 'armor' | 'trinket';
export const SLOTS: Slot[] = ['weapon', 'armor', 'trinket'];
export const STAT_NAME: Record<Stat, string> = { hp: 'HP', atk: 'Attack', def: 'Defense', mag: 'Magic', res: 'Resist' };
export const SLOT_NAME: Record<Slot, string> = { weapon: 'Weapon', armor: 'Armor', trinket: 'Trinket' };
export const TRACK_NAME: Record<Track, string> = { atk: 'Attack', def: 'Defense', hp: 'HP' };
/** Adventure Gold, always with its unit: "1,250 Gold". */
export const gold = (n: number): string => `${Math.round(n).toLocaleString('en-US')} Gold`;
/** An id in words: "golden_parachute" → "Golden parachute". */
export const idName = (id: string): string => { const s = id.replace(/_/g, ' '); return s.charAt(0).toUpperCase() + s.slice(1); };
export const rarityName = (r: string): string => r.charAt(0).toUpperCase() + r.slice(1);
const num = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1));
/** Mastery ranks by XP: the inherit slot opens at rank 3 (ROSTER.inheritAtXp, 12 XP a rank). */
export const MASTERY_XP_PER_RANK = ROSTER.inheritAtXp / 3;

export interface StatChange { stat: Stat; from: number; to: number }
/** "Attack 8 → 8.8 · HP 20 → 22" (only stats that change; a stat that appears or goes shows 0). */
export function changeText(ch: StatChange[]): string {
  return ch.filter(c => c.from !== c.to).map(c => `${STAT_NAME[c.stat]} ${num(c.from)} → ${num(c.to)}`).join(' · ') || 'No stat change';
}
export function statDiff(a: Partial<Record<Stat, number>>, b: Partial<Record<Stat, number>>): StatChange[] {
  const keys = (Object.keys(STAT_NAME) as Stat[]).filter(k => (a[k] ?? 0) !== 0 || (b[k] ?? 0) !== 0);
  return keys.map(stat => ({ stat, from: a[stat] ?? 0, to: b[stat] ?? 0 }));
}

export interface GearView {
  uid: string; id: string; name: string; slot: Slot; tier: number; grade: number; owner: string | null; ownerName: string | null;
  locked: boolean; stats: Partial<Record<Stat, number>>; statsText: string;
}
export function gearView(r: RosterState, g: GearItem): GearView {
  const def = GEAR_DEFS[g.id], stats = gearStats(g) as Partial<Record<Stat, number>>;
  return {
    uid: g.uid, id: g.id, name: idName(g.id), slot: (def?.slot ?? 'trinket') as Slot, tier: g.level, grade: g.grade, owner: g.owner,
    ownerName: g.owner ? unitName(r, g.owner) : null, locked: g.locked, stats,
    statsText: (Object.entries(stats) as [Stat, number][]).map(([k, v]) => `${STAT_NAME[k]} +${num(v)}`).join(' · '),
  };
}

/** "Rogue · Lockpick": the kind and the role title (no personal names). */
export function unitName(r: RosterState, id: string): string {
  const h = r.heroes.find(x => x.id === id);
  if (h) return `${kindName(h.classId)} · ${h.title}`;
  const m = r.monsters.find(x => x.id === id);
  return m ? `${m.form ? idName(m.form) : kindName(m.kind)} · ${m.title}` : id;
}

export interface CardView {
  id: string; faction: Faction; kind: string; name: string; title: string; level: number;
  /** XP into this level and the level's span on the shared curve. */
  xp: { into: number; span: number };
  rarity: string; rarityPct: number;
  form: { current: string | null; name: string; stats: string } | null;
  job: { id: string; name: string; rank: number; xp: number; toInherit: number } | null;
  mastery: { job: string; name: string; xp: number; rank: number }[];
  inherit: string | null;
  gear: { slot: Slot; item: GearView | null }[];
  training: { atkPct: number; defPct: number; hpPct: number };
  /** Evolution: branches exist for this kind (the picker opens from the card). */
  canEvolve: boolean;
}
export function cardView(r: RosterState, id: string): CardView | null {
  const h = r.heroes.find(x => x.id === id), m = h ? undefined : r.monsters.find(x => x.id === id);
  const u = h ?? m;
  if (!u) return null;
  const faction: Faction = h ? 'hero' : 'monster';
  const mine = r.gear.filter(g => g.owner === id);
  const gear = SLOTS.map(slot => { const g = mine.find(x => GEAR_DEFS[x.id]?.slot === slot); return { slot, item: g ? gearView(r, g) : null }; });
  const formDef = m?.form ? EVOLUTIONS[m.kind]?.find(f => f.form === m.form) : undefined;
  const rank = (xp: number) => Math.floor(xp / MASTERY_XP_PER_RANK);
  return {
    id, faction, kind: h ? h.classId : m!.kind, name: kindName(h ? h.classId : m!.kind), title: u.title, level: u.level,
    xp: { into: u.xp - xpFor(u.level), span: xpFor(u.level + 1) - xpFor(u.level) },
    rarity: u.rarity, rarityPct: RARITY[u.rarity as Rarity]?.statPct ?? 0,
    form: m ? { current: m.form, name: m.form ? idName(m.form) : 'Base form', stats: formDef ? pctText(formDef.stats) : '' } : null,
    job: h ? { id: h.job, name: jobName(h.job), rank: rank(h.mastery[h.job] ?? 0), xp: h.mastery[h.job] ?? 0, toInherit: Math.max(0, ROSTER.inheritAtXp - (h.mastery[h.job] ?? 0)) } : null,
    mastery: h ? Object.entries(h.mastery).map(([job, xp]) => ({ job, name: jobName(job), xp, rank: rank(xp) })).sort((a, b) => b.xp - a.xp) : [],
    inherit: u.inherit,
    gear, training: trainingBonus(r, faction), canEvolve: !!m && (EVOLUTIONS[m.kind]?.length ?? 0) > 0,
  };
}
const pctText = (s: Partial<Record<Stat, number>>) => (Object.entries(s) as [Stat, number][]).map(([k, v]) => `${STAT_NAME[k]} +${v}%`).join(' · ');

/** The Blacksmith on one item: upgrade (next tier), merges (a duplicate of the same id and grade), equip targets. */
export interface SmithView {
  item: GearView;
  upgrade: { price: number; to: number; change: StatChange[]; text: string; affordable: boolean } | null;
  /** Why there is no upgrade (the top tier), when `upgrade` is null. */
  maxed: boolean;
  merges: { dup: string; dupText: string; to: number; change: StatChange[]; text: string }[];
  /** Why no merge: the item is at its top grade, or equipped duplicates are protected, or none held. */
  mergeNote: string | null;
  /** `gain`: 'up' when every stat holds or rises and one rises (a real upgrade: the primary action), 'same' when nothing
   *  changes, 'trade' when some rise and some fall, 'down' when none rise (Q3: only real upgrades are primary). */
  equip: { owner: string; name: string; current: GearView | null; change: StatChange[]; text: string; wearing: boolean; gain: 'up' | 'same' | 'trade' | 'down'; faction: Faction }[];
}
export function smithView(r: RosterState, uid: string): SmithView | null {
  const g = r.gear.find(x => x.uid === uid), def = g && GEAR_DEFS[g.id];
  if (!g || !def) return null;
  const item = gearView(r, g), now = item.stats;
  const maxed = g.level >= BLACKSMITH.maxLevel;
  let upgrade: SmithView['upgrade'] = null;
  if (!maxed) {
    const price = BLACKSMITH.levelPrice(g.level), next = gearStats({ ...g, level: g.level + 1 }) as Partial<Record<Stat, number>>;
    const change = statDiff(now, next);
    upgrade = { price, to: g.level + 1, change, text: changeText(change), affordable: r.gold >= price };
  }
  // Merge: mergeGear's rule (same id and grade, the duplicate neither equipped nor locked, the target not equipped).
  const dups = r.gear.filter(x => x.uid !== uid && x.id === g.id && x.grade === g.grade);
  const merges = g.owner || g.grade >= BLACKSMITH.maxGrade ? [] : dups.filter(d => !d.owner && !d.locked).map(d => {
    const after = gearStats({ ...g, grade: g.grade + 1, level: Math.max(g.level, d.level) }) as Partial<Record<Stat, number>>;
    const change = statDiff(now, after);
    return { dup: d.uid, dupText: `Tier ${d.level} · grade ${d.grade}`, to: g.grade + 1, change, text: changeText(change) };
  });
  const mergeNote = merges.length ? null : g.grade >= BLACKSMITH.maxGrade ? `Grade ${g.grade} is the top grade.`
    : g.owner ? 'Take it off to merge a duplicate into it.' : dups.some(d => d.owner || d.locked) ? 'The duplicate is equipped or locked (protected).'
    : `Merge needs a second ${item.name} at grade ${g.grade}.`;
  const units = [...r.heroes.map(h => ({ id: h.id, f: 'hero' as Faction })), ...r.monsters.map(m => ({ id: m.id, f: 'monster' as Faction }))]
    .filter(u => def.faction === 'any' || def.faction === u.f);
  const equipList = units.map(u => {
    const cur = r.gear.find(x => x.owner === u.id && GEAR_DEFS[x.id]?.slot === def.slot);
    const curView = cur ? gearView(r, cur) : null;
    const change = cur?.uid === uid ? [] : statDiff(curView?.stats ?? {}, now);
    const up = change.some(c => c.to > c.from), down = change.some(c => c.to < c.from);
    const gain = up && !down ? 'up' as const : up ? 'trade' as const : down ? 'down' as const : 'same' as const;
    return { owner: u.id, name: unitName(r, u.id), current: curView, change, text: cur?.uid === uid ? 'Wearing it' : changeText(change), wearing: cur?.uid === uid, gain, faction: u.f };
  });
  return { item, upgrade, maxed, merges, mergeNote, equip: equipList };
}

export interface TrainingView {
  faction: Faction; rank: number; cycle: number; cyclesToPromote: number; boosts: number; price: number; affordable: boolean;
  tracks: { track: Track; name: string; count: number; of: number; total: number; pct: number; full: boolean }[];
  bonus: { atkPct: number; defPct: number; hpPct: number };
  /** What completing all three tracks gives. */
  boostText: string;
}
export function trainingView(r: RosterState, f: Faction): TrainingView {
  const t = r.training[f], bonus = trainingBonus(r, f), price = trainingPrice(r, f);
  const pct = { atk: bonus.atkPct, def: bonus.defPct, hp: bonus.hpPct };
  return {
    faction: f, rank: t.rank, cycle: t.cycle, cyclesToPromote: t.rank, boosts: t.boosts, price, affordable: r.gold >= price,
    tracks: TRAINING.tracks.map(track => ({ track, name: TRACK_NAME[track], count: t.counts[track], of: TRAINING.perTrack, total: t.totals[track], pct: pct[track], full: t.counts[track] >= TRAINING.perTrack })),
    bonus, boostText: `Fill all three tracks: +${TRAINING.boostPct}% Attack, Defense and HP for every ${f === 'hero' ? 'hero' : 'monster'}.`,
  };
}

export interface EvolutionView {
  id: string; kind: string; level: number; current: string | null;
  branches: { form: string; name: string; level: number; stats: string; material: string | null; state: 'current' | 'unlocked' | 'ready' | 'locked'; why: string | null }[];
}
export function evolutionView(r: RosterState, id: string): EvolutionView | null {
  const m = r.monsters.find(x => x.id === id);
  if (!m) return null;
  const branches = (EVOLUTIONS[m.kind] ?? []).map(f => {
    const need = f.material, haveMat = !need || (r.materials[need.id] ?? 0) >= need.count;
    const state = m.form === f.form ? 'current' as const : m.forms.includes(f.form) ? 'unlocked' as const : m.level >= f.level && haveMat ? 'ready' as const : 'locked' as const;
    const why = state !== 'locked' ? null : m.level < f.level ? `Unlocks at level ${f.level} (now ${m.level})` : `Needs ${need!.count} ${idName(need!.id)} (have ${r.materials[need!.id] ?? 0})`;
    return { form: f.form, name: idName(f.form), level: f.level, stats: pctText(f.stats), material: need ? `${need.count} ${idName(need.id)}` : null, state, why };
  });
  return { id, kind: m.kind, level: m.level, current: m.form, branches };
}

/** What an action returns: whether it happened, or (H1's `applyRoster`) a refusal with its reason, one short sentence. */
export type ActionOutcome = boolean | { ok: boolean; reason?: string };
export const outcome = (o: ActionOutcome): { ok: boolean; reason: string } =>
  typeof o === 'boolean' ? { ok: o, reason: o ? '' : 'Nothing changed.' } : { ok: o.ok, reason: o.ok ? '' : o.reason || 'Nothing changed.' };
/** The screens' actions. H1's `rosterActions` (src/roster/shell.ts, booleans) fits as it is; these return the reasons. */
export interface RosterActions {
  upgrade(uid: string): ActionOutcome;
  merge(into: string, dup: string): ActionOutcome;
  equip(uid: string, owner: string): ActionOutcome;
  train(f: Faction, track: Track): ActionOutcome;
  evolve(id: string, form: string): ActionOutcome;
  switchForm(id: string, form: string | null): ActionOutcome;
}
/** The actions over H1's `applyRoster`: each sets the new state only when the engine accepted, and returns its reason
 *  when it refused ("Not enough Gold."). */
export function engineRosterActions(get: () => RosterState, set: (r: RosterState) => void): RosterActions {
  const go = (a: RosterAction) => { const res = applyRoster(get(), a); if (res.ok) set(res.state); return res.ok ? { ok: true } : { ok: false, reason: res.reason }; };
  return {
    upgrade: uid => go({ t: 'levelGear', uid }),
    merge: (into, dup) => go({ t: 'merge', into, dup }),
    equip: (uid, owner) => go({ t: 'equip', uid, owner }),
    train: (f, track) => go({ t: 'train', faction: f, track }),
    evolve: (id, form) => go({ t: 'evolve', id, form }),
    switchForm: (id, form) => go({ t: 'form', id, form }),
  };
}
