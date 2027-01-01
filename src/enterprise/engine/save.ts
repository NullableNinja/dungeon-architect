/**
 * Dungeon Enterprise persistence (M3): its own isolated key (DA-060: Enterprise state isolated by design), checked on
 * read, never throwing. A business added after the save was written reads at level 0.
 */
import { BUSINESSES, BUSINESS_ORDER } from './content';
import type { BusinessState, EnterpriseState } from './types';

export const ENTERPRISE_KEY = 'da:enterprise:1';
export const ENTERPRISE_VERSION = 1;
export type EnterpriseFailure = 'empty' | 'corrupt' | 'version' | 'shape';

export const serializeEnterprise = (s: EnterpriseState): string => JSON.stringify(s);

const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
const num = (x: unknown, min = 0): x is number => typeof x === 'number' && Number.isFinite(x) && x >= min;
const int = (x: unknown, min = 0): x is number => num(x, min) && Number.isInteger(x);

export function readEnterprise(text: string | null | undefined): { state: EnterpriseState | null; failure?: EnterpriseFailure } {
  if (!text) return { state: null, failure: 'empty' };
  let o: unknown;
  try { o = JSON.parse(text); } catch { return { state: null, failure: 'corrupt' }; }
  if (!isObj(o)) return { state: null, failure: 'corrupt' };
  if (o.v !== ENTERPRISE_VERSION) return { state: null, failure: 'version' };
  if (!num(o.revenue) || !num(o.earnedRun) || !num(o.earnedTotal) || !int(o.investors) || !int(o.restarts) || !num(o.lastSettled) || !int(o.seq) || !isObj(o.businesses)) return { state: null, failure: 'shape' };
  const businesses: Record<string, BusinessState> = {};
  for (const [id, b] of Object.entries(o.businesses)) {
    if (!BUSINESSES[id] || !isObj(b) || !int(b.level) || !num(b.progressMs) || typeof b.running !== 'boolean' || typeof b.supervisor !== 'boolean') return { state: null, failure: 'shape' };
    businesses[id] = { level: b.level, progressMs: b.progressMs, running: b.running, supervisor: b.supervisor };
  }
  for (const id of BUSINESS_ORDER) businesses[id] ??= { level: 0, progressMs: 0, running: false, supervisor: false };
  return { state: { ...(o as unknown as EnterpriseState), businesses } };
}
