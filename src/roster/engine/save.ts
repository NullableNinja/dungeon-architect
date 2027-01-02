/** The roster's own save (M5): an isolated key; every mode's save stays readable on its own. Never throws. */
import { GEAR_DEFS } from './content';
import type { RosterState } from './types';

export const ROSTER_KEY = 'da:roster:1';
export type RosterFailure = 'empty' | 'corrupt' | 'version' | 'shape';
export const serializeRoster = (r: RosterState): string => JSON.stringify(r);

const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
const num = (x: unknown, min = 0): x is number => typeof x === 'number' && Number.isFinite(x) && x >= min;
const int = (x: unknown, min = 0): x is number => num(x, min) && Number.isInteger(x);
const str = (x: unknown): x is string => typeof x === 'string' && x.length > 0;
const counts = (x: unknown) => isObj(x) && Object.values(x).every(v => num(v));
const trainingOk = (t: unknown) => isObj(t) && int(t.rank, 1) && int(t.cycle) && counts(t.counts) && counts(t.totals) && int(t.boosts);

export function readRoster(text: string | null | undefined): { state: RosterState | null; failure?: RosterFailure } {
  if (!text) return { state: null, failure: 'empty' };
  let o: unknown;
  try { o = JSON.parse(text); } catch { return { state: null, failure: 'corrupt' }; }
  if (!isObj(o)) return { state: null, failure: 'corrupt' };
  if (o.v !== 1) return { state: null, failure: 'version' };
  try {
    const ok = str(o.seed) && num(o.gold) && counts(o.materials) && int(o.seq)
      && Array.isArray(o.heroes) && o.heroes.every(h => isObj(h) && str(h.id) && str(h.classId) && int(h.level, 1) && num(h.xp) && str(h.job) && counts(h.mastery))
      && Array.isArray(o.monsters) && o.monsters.every(m => isObj(m) && str(m.id) && str(m.kind) && int(m.level, 1) && num(m.xp) && Array.isArray(m.forms) && str(m.rarity))
      && (o.heroes as Record<string, unknown>[]).every(h => str(h.rarity))
      && isObj(o.training) && trainingOk(o.training.hero) && trainingOk(o.training.monster)
      && Array.isArray(o.gear) && o.gear.every(g => isObj(g) && str(g.uid) && str(g.id) && !!GEAR_DEFS[g.id] && int(g.level, 1) && int(g.grade, 1) && typeof g.locked === 'boolean')
      && isObj(o.board) && int(o.board.refreshes) && Array.isArray(o.board.slots) && int(o.board.hires) && (o.board.freeDay === undefined || int(o.board.freeDay)) && Array.isArray(o.settled);
    return ok ? { state: o as unknown as RosterState } : { state: null, failure: 'shape' };
  } catch { return { state: null, failure: 'shape' }; }
}
