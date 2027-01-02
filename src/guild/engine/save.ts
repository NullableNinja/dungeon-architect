/**
 * Adventurer's Guild persistence (M4): its own isolated key, checked on read, never throwing.
 */
import { GUILD, PRESETS, ROUTES } from './content';
import type { GuildState, PresetId } from './types';

export const GUILD_KEY = 'da:guild:1';
export type GuildFailure = 'empty' | 'corrupt' | 'version' | 'shape';
export const serializeGuild = (g: GuildState): string => JSON.stringify(g);

const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
const num = (x: unknown, min = 0): x is number => typeof x === 'number' && Number.isFinite(x) && x >= min;
/** M8 audit: counts are bounded, so a corrupt huge number can't stall or overflow the engine. */
const int = (x: unknown, min = 0, max = 1e9): x is number => num(x, min) && Number.isInteger(x) && x <= max;
const MAX_LEVEL = 999, MAX_FLOOR = 1e6;
const str = (x: unknown): x is string => typeof x === 'string' && x.length > 0;
const strs = (x: unknown): x is string[] => Array.isArray(x) && x.every(str);
const counts = (x: unknown) => isObj(x) && Object.values(x).every(v => num(v));

const validMods = (x: unknown): boolean => isObj(x) && ['hpPct', 'atkPct', 'defPct', 'magPct', 'resPct'].every(k => num(x[k], -Infinity)) && isObj(x.flat) && Object.values(x.flat).every(v => num(v, -Infinity));

function validSortie(s: unknown, party: string[]): boolean {
  if (!isObj(s) || !str(s.id) || !isObj(s.route) || !Array.isArray(s.snapshot) || s.snapshot.length !== 4) return false;
  if (!validRoute(s.route)) return false;
  if (!['once', 'until_target', 'retreat_on_knockout', 'push'].includes(s.policy as string) || !int(s.floor, 1, MAX_FLOOR) || !num(s.clockMs) || (s.clockMs as number) >= GUILD.floorMs || !int(s.wipes) || !int(s.runs) || !int(s.floorsCleared) || !int(s.deepest, 0, MAX_FLOOR) || !num(s.dispatchedAt, -Infinity) || !int(s.fought) || !int(s.clears)) return false;
  if (!s.snapshot.every(m => isObj(m) && str(m.id) && str(m.classId) && int(m.level, 1, MAX_LEVEL) && num(m.maxHp) && (m.maxHp as number) > 0 && (m.maxHp as number) <= 1e9 && str(m.stance) && Array.isArray(m.rules) && (m.mods === undefined || validMods(m.mods)))) return false;
  if (!Array.isArray(s.hp) || !Array.isArray(s.energy) || s.hp.length !== 4 || s.energy.length !== 4 || !s.hp.every((v, i) => num(v) && (v as number) <= ((s.snapshot as { maxHp: number }[])[i]?.maxHp ?? 0)) || !s.energy.every(v => num(v) && (v as number) <= 100)) return false;
  if (!isObj(s.loot) || !num(s.loot.gold) || !counts(s.loot.materials) || !Array.isArray(s.log)) return false;
  return party.length === 4;
}

const validRoute = (r: unknown): boolean => isObj(r) && (r.kind === 'regional' ? str(r.id) && !!ROUTES[r.id] : r.kind === 'endless' && int(r.start, 1, MAX_FLOOR));
const STOPS = ['done', 'target', 'knockout', 'wipe', 'two_wipes', 'recalled'];
/** The last return's report (M8 audit: the return beat and the roster's banking read every field). */
function validReport(x: unknown): boolean {
  if (x === null) return true;
  if (!isObj(x) || !validRoute(x.route) || !STOPS.includes(x.stop as string) || !int(x.floor, 0, MAX_FLOOR) || !int(x.floorsCleared, 0, 1e7) || !int(x.deepest, 0, MAX_FLOOR)) return false;
  if (!isObj(x.loot) || !num(x.loot.gold) || !counts(x.loot.materials) || typeof x.text !== 'string' || (x.note !== undefined && typeof x.note !== 'string')) return false;
  if (!num(x.awayMs) || !num(x.xp) || !Array.isArray(x.levelUps) || !x.levelUps.every(u => isObj(u) && str(u.id) && int(u.from, 1, MAX_LEVEL) && int(u.to, 1, MAX_LEVEL))) return false;
  return true;
}

/** A preset that is not an engine id (an old label such as "Balanced", or junk) reads back as the matching id, else balanced. */
function presetOf(p: unknown): PresetId {
  if (typeof p === 'string' && p in PRESETS) return p as PresetId;
  const byName = (Object.keys(PRESETS) as PresetId[]).find(id => PRESETS[id].name === p);
  return byName ?? 'balanced';
}
const repairPlans = (o: Record<string, unknown>): GuildState => {
  const g = o as unknown as GuildState;
  return g.roster.some(a => !(a.plan.preset in PRESETS)) ? { ...g, roster: g.roster.map(a => (a.plan.preset in PRESETS ? a : { ...a, plan: { ...a.plan, preset: presetOf(a.plan.preset) } })) } : g;
};

export function readGuild(text: string | null | undefined): { state: GuildState | null; failure?: GuildFailure } {
  if (!text) return { state: null, failure: 'empty' };
  let o: unknown;
  try { o = JSON.parse(text); } catch { return { state: null, failure: 'corrupt' }; }
  if (!isObj(o)) return { state: null, failure: 'corrupt' };
  if (o.v !== 1) return { state: null, failure: 'version' };
  try {
    const ok = Array.isArray(o.roster) && o.roster.length > 0 && o.roster.every(a => isObj(a) && str(a.id) && str(a.classId) && str(a.role) && int(a.level, 1, MAX_LEVEL) && num(a.xp) && (a.xp as number) <= 1e12 && isObj(a.plan))
      && strs(o.party) && (o.party.length === 0 || (o.party.length === 4 && new Set(o.party).size === 4 && o.party.every(id => (o.roster as { id: string }[]).some(a => a.id === id))))
      && (o.sortie === null || validSortie(o.sortie, o.party as string[])) && validReport(o.lastReport ?? null)
      && isObj(o.records) && int(o.records.endlessBest, 0, MAX_FLOOR) && int(o.records.endlessCheckpoint, 1, (o.records.endlessBest as number) + 1) && strs(o.records.firstClears)
      && str(o.seed) && num(o.gold) && counts(o.materials) && num(o.lastSettled, -Infinity) && int(o.seq) && int(o.sorties);
    return ok ? { state: repairPlans(o) } : { state: null, failure: 'shape' };
  } catch { return { state: null, failure: 'shape' }; }
}
