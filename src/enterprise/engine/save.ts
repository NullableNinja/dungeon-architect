/**
 * Dungeon Enterprise persistence (M3): its own isolated key (DA-060: Enterprise state isolated by design), checked on
 * read, never throwing. A business added after the save was written reads closed. M7: Q2's region record (open,
 * acquired, kept, absorbing) is checked against the catalog, and a region's businesses are kept only once it is open.
 */
import { ENTERPRISE, businessIds } from '../sim/economy';
import type { Enterprise } from './types';

export const ENTERPRISE_KEY = 'da:enterprise:1';
export const ENTERPRISE_VERSION = 1;
export type EnterpriseFailure = 'empty' | 'corrupt' | 'version' | 'shape';

export const serializeEnterprise = (s: Enterprise): string => JSON.stringify(s);

const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
const num = (x: unknown, min = 0): x is number => typeof x === 'number' && Number.isFinite(x) && x >= min;
const int = (x: unknown, min = 0): x is number => num(x, min) && Number.isInteger(x);

export function readEnterprise(text: string | null | undefined): { state: Enterprise | null; failure?: EnterpriseFailure } {
  if (!text) return { state: null, failure: 'empty' };
  let o: unknown;
  try { o = JSON.parse(text); } catch { return { state: null, failure: 'corrupt' }; }
  if (!isObj(o)) return { state: null, failure: 'corrupt' };
  if (o.v !== ENTERPRISE_VERSION) return { state: null, failure: 'version' };
  const e = o.econ;
  if (!num(o.lastSettled, -Infinity) || !int(o.seq) || !isObj(e)) return { state: null, failure: 'shape' };
  if (!num(e.cash) || !num(e.earned) || !num(e.lifetime) || !int(e.investors) || !int(e.restarts) || !num(e.runSeconds) || !num(e.totalSeconds) || !isObj(e.ops)) return { state: null, failure: 'shape' };
  const regions = readRegions(e.regions);
  if (regions === false) return { state: null, failure: 'shape' };
  const open = regions?.open ?? [], acquired = regions?.acquired ?? [];
  const known = [...businessIds(), ...ENTERPRISE.regions.flatMap(r => [...(open.includes(r.id) ? r.businesses : []), ...(acquired.includes(r.id) ? r.rivalBusinesses : [])].map(b => b.id))];
  const ops: Record<string, { level: number; auto: boolean; running: boolean; progress: number }> = {};
  for (const [id, b] of Object.entries(e.ops)) {
    if (!known.includes(id) || !isObj(b) || !int(b.level) || b.level > ENTERPRISE.maxLevel || typeof b.auto !== 'boolean' || typeof b.running !== 'boolean' || !num(b.progress) || b.progress >= 1) return { state: null, failure: 'shape' };
    ops[id] = { level: b.level, auto: b.auto, running: b.running, progress: b.progress };
  }
  for (const id of businessIds()) ops[id] ??= { level: 0, auto: false, running: false, progress: 0 };
  const econ = { cash: e.cash, earned: e.earned, lifetime: e.lifetime, investors: e.investors, restarts: e.restarts, runSeconds: e.runSeconds, totalSeconds: e.totalSeconds, ops, ...(regions ? { regions } : {}) };
  return { state: { v: 1, econ, lastSettled: o.lastSettled, seq: o.seq } };
}

type Regions = NonNullable<Enterprise['econ']['regions']>;
/** Q2's region record, checked: undefined when absent, false when mis-shaped. Acquired regions are open ones. */
function readRegions(x: unknown): Regions | undefined | false {
  if (x === undefined) return undefined;
  const ids = ENTERPRISE.regions.map(r => r.id);
  const list = (v: unknown): v is string[] => Array.isArray(v) && v.every(i => typeof i === 'string' && ids.includes(i)) && new Set(v).size === v.length;
  if (!isObj(x) || !list(x.open) || !list(x.acquired)) return false;
  const open = x.open, acquired = x.acquired;
  if (!acquired.every(id => open.includes(id))) return false;
  if (x.kept !== undefined && (!isObj(x.kept) || !Object.entries(x.kept).every(([id, c]) => acquired.includes(id) && (c === 'absorb' || c === 'brand')))) return false;
  if (x.absorbing !== undefined && (!isObj(x.absorbing) || !Object.entries(x.absorbing).every(([id, n]) => acquired.includes(id) && int(n)))) return false;
  return { open: [...open], acquired: [...acquired], ...(x.kept ? { kept: { ...(x.kept as Regions['kept']) } } : {}), ...(x.absorbing ? { absorbing: { ...(x.absorbing as Regions['absorbing']) } } : {}) };
}
