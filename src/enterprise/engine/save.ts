/**
 * Dungeon Enterprise persistence (M3): its own isolated key (DA-060: Enterprise state isolated by design), checked on
 * read, never throwing. A business added after the save was written reads closed.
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
  const known = businessIds(), ops: Record<string, { level: number; auto: boolean; running: boolean; progress: number }> = {};
  for (const [id, b] of Object.entries(e.ops)) {
    if (!known.includes(id) || !isObj(b) || !int(b.level) || b.level > ENTERPRISE.maxLevel || typeof b.auto !== 'boolean' || typeof b.running !== 'boolean' || !num(b.progress) || b.progress >= 1) return { state: null, failure: 'shape' };
    ops[id] = { level: b.level, auto: b.auto, running: b.running, progress: b.progress };
  }
  for (const id of known) ops[id] ??= { level: 0, auto: false, running: false, progress: 0 };
  const econ = { cash: e.cash, earned: e.earned, lifetime: e.lifetime, investors: e.investors, restarts: e.restarts, runSeconds: e.runSeconds, totalSeconds: e.totalSeconds, ops };
  return { state: { v: 1, econ, lastSettled: o.lastSettled, seq: o.seq } };
}
