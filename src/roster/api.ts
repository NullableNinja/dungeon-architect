/**
 * The roster's one small API for the modes (M5): what a mode reads about a unit, and the stat mods its combat adapter
 * applies (faction training plus equipped gear; an evolution form's percents). Pure.
 */
import { EVOLUTIONS, GEAR_DEFS, RARITY, type Rarity } from './engine/content';
import { gearStats } from './engine/blacksmith';
import { trainingBonus } from './engine/training';
import type { RosterState } from './engine/types';

export type StatKey = 'hp' | 'atk' | 'def' | 'mag' | 'res';
export interface StatMods { hpPct: number; atkPct: number; defPct: number; magPct: number; resPct: number; flat: Partial<Record<StatKey, number>> }
export interface UnitView { id: string; faction: 'hero' | 'monster'; level: number; classId?: string; kind?: string; job?: string; form?: string | null; inherit: string | null; gear: string[] }

export function unitView(r: RosterState, id: string): UnitView | null {
  const gear = r.gear.filter(g => g.owner === id).map(g => g.uid);
  const h = r.heroes.find(x => x.id === id);
  if (h) return { id, faction: 'hero', level: h.level, classId: h.classId, job: h.job, inherit: h.inherit, gear };
  const m = r.monsters.find(x => x.id === id);
  return m ? { id, faction: 'monster', level: m.level, kind: m.kind, form: m.form, inherit: m.inherit, gear } : null;
}

/** Apply stat mods to a stat block: flat first, then percent (hp, atk, def, mag, res); other stats as they were. */
export function applyStatMods<S extends Partial<Record<StatKey, number>>>(stats: S, mods: StatMods | undefined): S {
  if (!mods) return stats;
  const out = { ...stats } as Record<string, number>;
  const pct: Record<StatKey, number> = { hp: mods.hpPct, atk: mods.atkPct, def: mods.defPct, mag: mods.magPct, res: mods.resPct };
  for (const k of ['hp', 'atk', 'def', 'mag', 'res'] as StatKey[]) if (typeof out[k] === 'number') out[k] = (out[k]! + (mods.flat[k] ?? 0)) * (1 + pct[k] / 100);
  return out as S;
}
/** A mode's lookup of a unit's mods (the roster's `statModsOf`, or nothing). */
export type ModsOf = (id: string) => StatMods | undefined;

/** Stat mods for a unit: its faction's training (percent), its form (percent), its equipped gear (flat). */
export function statModsOf(r: RosterState, id: string): StatMods {
  const v = unitView(r, id);
  const out: StatMods = { hpPct: 0, atkPct: 0, defPct: 0, magPct: 0, resPct: 0, flat: {} };
  if (!v) return out;
  const t = trainingBonus(r, v.faction);
  out.hpPct += t.hpPct; out.atkPct += t.atkPct; out.defPct += t.defPct;
  const u = r.heroes.find(x => x.id === id) ?? r.monsters.find(x => x.id === id);
  const rp = RARITY[(u?.rarity ?? 'common') as Rarity]?.statPct ?? 0; // L-11: rarity's small edge
  out.hpPct += rp; out.atkPct += rp; out.defPct += rp;
  const form = v.kind && v.form ? EVOLUTIONS[v.kind]?.find(f => f.form === v.form) : undefined;
  for (const [k, p] of Object.entries(form?.stats ?? {})) out[`${k}Pct` as 'hpPct'] += p!;
  for (const g of r.gear) if (g.owner === id && GEAR_DEFS[g.id]) for (const [k, n] of Object.entries(gearStats(g))) out.flat[k as StatKey] = (out.flat[k as StatKey] ?? 0) + n!;
  return out;
}

/** The roster's mods as a mode's lookup (pass to `shiftCombatWith`, `expeditionCombatWith`, `guildCombatWith`). */
export const modsFrom = (r: RosterState): ModsOf => id => (unitView(r, id) ? statModsOf(r, id) : undefined);
