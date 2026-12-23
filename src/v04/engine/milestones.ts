import type { CompanyState } from './company';

/**
 * v0.8 exploit fix X-07: lifetime high-water marks for the one-time milestone gems, kept across Investor Buyouts the
 * way Director tenure is (review I2, `tenureN`). First-clear and champion gems pay only for an HQ dungeon deeper than
 * any cleared before; promotion gems only for a rank above any reached before. Shares stay the reason to buy out.
 * Optional on the save: absent means nothing recorded yet (older saves recover the clear mark from Directors' tenure).
 */
export interface Milestones { cleared?: number; rank?: number }

const whole = (n: unknown) => (typeof n === 'number' && Number.isFinite(n) && n > 0 ? Math.floor(n) : 0);
type Shape = Pick<CompanyState, 'dungeons' | 'directors' | 'division' | 'divisions'> & { milestones?: Milestones };
const hqTrack = (c: Shape) => (c.division && c.division !== 'hq' ? c.divisions?.hq ?? [] : c.dungeons);

/** The deepest HQ dungeon whose milestone gems were already paid (this run or an earlier one). */
export function bestCleared(c: Shape): number {
  return Math.max(whole(c.milestones?.cleared), ...hqTrack(c).filter(d => d.cleared).map(d => d.n), ...(c.directors ?? []).map(d => whole(d.tenureN)), 0);
}
/** The highest rank whose promotion gems were already paid. */
export const bestRank = (c: Pick<CompanyState, 'rank'> & { milestones?: Milestones }) => Math.max(c.rank, whole(c.milestones?.rank));
/** Record a milestone on the company (only ever raises a mark). */
export function recordMilestone<T extends { milestones?: Milestones }>(c: T, mark: keyof Milestones, value: number): T {
  const now = whole(c.milestones?.[mark]);
  return value > now ? { ...c, milestones: { ...c.milestones, [mark]: Math.floor(value) } } : c;
}
/** Save repair: whole positive marks only; absent when there are none (fresh and pre-v0.8 saves round-trip unchanged). */
export function repairMilestones(raw: unknown): Milestones | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const m = raw as Record<string, unknown>;
  const out: Milestones = { ...(whole(m.cleared) ? { cleared: whole(m.cleared) } : {}), ...(whole(m.rank) ? { rank: whole(m.rank) } : {}) };
  return Object.keys(out).length ? out : undefined;
}
