// v1.0 polish (R-026, PRIYA-06): the shift report. A play session ("shift") ends when the app has been hidden for over
// SHIFT_END_MS, or when the player taps Clock out (Settings or Company HQ). The next time the app is opened, one card sums
// up the shift that ended: raids won and lost, the best moment (a promotion, a dungeon clear, a merger, else the biggest
// win), the gold earned, and the one thing to do next (engine/nextStep.ts, read when the card shows).
//
// Like the v1 juice play counters (R-067, juice/playStats.ts) this lives in this browser's localStorage only, under its own
// key: never in the company save, never sent anywhere. Pure functions over a small store, plus the browser glue below.
import type { CompanyState } from '../../engine/company';
import { rankTitle } from '../../engine/content';
import { themeText } from '../../engine/content05';
import { dungeonName } from '../../engine/data05';
import { abbreviate } from '../../engine/format';
import { midSentence } from '../ux2/copy'; // v1.0 UX pass 2 (#13): "Repelled a quartet", not "Repelled A quartet"

export const SHIFT_KEY = 'dungeon-architect:v04:shift';
/** Hidden (or silent) this long and the shift is over; the next open shows its report. */
export const SHIFT_END_MS = 2 * 60_000;
/** While visible, the shift notes it is still running this often (so a closed tab reads as ended on the next open). */
export const SHIFT_BEAT_MS = 30_000;
/** v1.0 QA V1-08: the longest shift a report states (a clock that jumped ahead while the tab was open is clamped to it). */
export const SHIFT_MAX_MS = 24 * 3_600_000;

/** The company counters a shift compares, start against end. */
export interface ShiftCounts { won: number; lost: number; merges: number; rank: number; cleared: number; downed: number }
export type MomentKind = 'promotion' | 'clear' | 'merge' | 'win';
export interface Moment { kind: MomentKind; text: string; /** a win's gold, to keep the biggest */ gold?: number }
export interface Shift {
  company: string; startedAt: number; lastSeen: number; hiddenAt: number | null;
  start: ShiftCounts; gold: number; lastGold: number; best: Moment | null;
}
export interface ShiftReport {
  company: string; startedAt: number; endedAt: number;
  won: number; lost: number; gold: number; downed: number; best: Moment | null;
  /** Clocked out: wait for the next open (a return to the app or a reload) before showing. */
  held?: boolean;
}
export interface ShiftStore { v: 1; current: Shift | null; report: ShiftReport | null }
export const emptyShiftStore = (): ShiftStore => ({ v: 1, current: null, report: null });

const MOMENT_RANK: Record<MomentKind, number> = { promotion: 4, clear: 3, merge: 2, win: 1 };
const fin = (n: unknown) => (typeof n === 'number' && Number.isFinite(n) ? n : 0);
const clearedCount = (c: CompanyState) => c.dungeons.filter(d => d.cleared).length;
export function countsOf(c: CompanyState): ShiftCounts {
  return { won: fin(c.counters.raidsWon), lost: fin(c.counters.raidsLost), merges: fin(c.stats?.merges), rank: fin(c.rank), cleared: clearedCount(c), downed: fin(c.stats?.heroesDowned) };
}
export function startShift(c: CompanyState, now: number): Shift {
  return { company: c.seed, startedAt: now, lastSeen: now, hiddenAt: null, start: countsOf(c), gold: 0, lastGold: fin(c.gold), best: null };
}
/** The better of two moments: a promotion beats a clear beats a merger beats a win; a bigger win beats a smaller one. */
export function better(a: Moment | null, b: Moment | null): Moment | null {
  if (!a || !b) return a ?? b;
  const d = MOMENT_RANK[b.kind] - MOMENT_RANK[a.kind];
  if (d !== 0) return d > 0 ? b : a;
  return a.kind === 'win' ? ((b.gold ?? 0) > (a.gold ?? 0) ? b : a) : b; // the latest promotion, clear or merger count
}
/** What changed between the shift's last look and `c`: gold earned (rises only) and the best moment so far. */
export function trackShift(s: Shift, c: CompanyState, now: number): Shift {
  if (c.seed !== s.company) return s;
  const gold = fin(c.gold);
  const earned = Math.max(0, gold - s.lastGold);
  const was = countsOf(c);
  let best = s.best;
  if (was.rank > s.start.rank) best = better(best, { kind: 'promotion', text: `Promoted to ${rankTitle(was.rank)}` });
  if (was.cleared > s.start.cleared) {
    const d = c.dungeons.filter(x => x.cleared).at(-1);
    const k = was.cleared - s.start.cleared;
    best = better(best, { kind: 'clear', text: k > 1 ? `Cleared ${k} dungeons` : `Cleared ${d ? dungeonName(d.n, themeText(d.theme).name) : 'a dungeon'}` });
  }
  if (was.merges > s.start.merges) { const k = was.merges - s.start.merges; best = better(best, { kind: 'merge', text: k > 1 ? `Signed ${k} mergers` : 'Signed a merger' }); }
  const o = c.lastOutcome;
  if (o?.won && fin(o.gold) > 0) best = better(best, { kind: 'win', text: `Repelled ${midSentence(o.partyName)} for +${abbreviate(o.gold)} gold`, gold: fin(o.gold) });
  return { ...s, gold: s.gold + earned, lastGold: gold, best, lastSeen: Math.max(s.lastSeen, now) };
}
/**
 * v1.0 QA V1-08 (the R-080 `restampRewound` rule for supervisors, applied to the shift): after the device clock is
 * corrected backwards, a shift whose last sign of life is ahead of the clock is moved back so that sign of life is now.
 * Its length is kept; nothing is ever stamped in the future. Returns `s` itself when nothing is ahead.
 */
export function restampShift(s: Shift, now: number): Shift {
  if (!Number.isFinite(now) || s.lastSeen <= now) return s;
  const back = s.lastSeen - now;
  return { ...s, startedAt: Math.min(s.startedAt - back, now), lastSeen: now, hiddenAt: s.hiddenAt === null ? null : Math.min(s.hiddenAt - back, now) };
}
/** Whether the shift is over at `now`: hidden for SHIFT_END_MS, or no sign of life for that long (the tab was closed). */
export const shiftEnded = (s: Shift, now: number): boolean => (s.hiddenAt !== null && now - s.hiddenAt >= SHIFT_END_MS) || now - s.lastSeen >= SHIFT_END_MS;
/** The report of a shift that ended at `endedAt`, read against the company as it was left. */
export function reportOf(s: Shift, c: CompanyState, endedAt: number): ShiftReport {
  const end = countsOf(c);
  // v1.0 QA V1-08: a length is never negative and never more than SHIFT_MAX_MS, whatever the clock did.
  const startedAt = Math.min(endedAt, Math.max(s.startedAt, endedAt - SHIFT_MAX_MS));
  return { company: s.company, startedAt, endedAt, won: Math.max(0, end.won - s.start.won), lost: Math.max(0, end.lost - s.start.lost),
    gold: s.gold, downed: Math.max(0, end.downed - s.start.downed), best: s.best };
}
/** A shift worth a card: at least one raid finished, or a big moment. */
export const worthReporting = (r: ShiftReport): boolean => r.won + r.lost > 0 || (!!r.best && r.best.kind !== 'win');

/**
 * The app opened, or came back to the foreground. A shift that ended becomes the report (if worth one) and a new shift
 * starts; a shift still running carries on. A clocked-out report waiting for this open is released.
 */
export function openShift(store: ShiftStore, c: CompanyState, now: number): ShiftStore {
  let { current, report } = store;
  if (report?.held) report = { ...report, held: false };
  // v1.0 QA V1-08: a clock corrected backwards by more than the end window means the old shift is over (its tab was
  // closed, or the player was away while the clock was fast): it ends now instead of when real time catches up. A
  // smaller correction just re-stamps the running shift.
  const skewed = !!current && current.lastSeen > now + SHIFT_END_MS;
  if (current) current = restampShift(current, now);
  if (current && current.company === c.seed && !skewed && !shiftEnded(current, now)) return { v: 1, report, current: { ...trackShift(current, c, now), hiddenAt: null, lastSeen: Math.max(current.lastSeen, now) } };
  if (current && current.company === c.seed) {
    const ended = reportOf(trackShift(current, c, current.lastSeen), c, current.hiddenAt ?? current.lastSeen);
    if (worthReporting(ended)) report = ended;
  }
  if (report && report.company !== c.seed) report = null;
  return { v: 1, report, current: startShift(c, now) };
}
/** The app went to the background. */
export function hideShift(store: ShiftStore, now: number): ShiftStore {
  if (!store.current) return store;
  const cur = restampShift(store.current, now); // v1.0 QA V1-08
  return { ...store, current: { ...cur, hiddenAt: cur.hiddenAt ?? now, lastSeen: Math.max(cur.lastSeen, now) } };
}
/** Clock out: the shift ends now; its report waits for the next open. Returns whether there was anything to report. */
export function clockOut(store: ShiftStore, c: CompanyState, now: number): { store: ShiftStore; reported: boolean } {
  const cur = store.current && store.current.company === c.seed ? trackShift(store.current, c, now) : null;
  const r = cur ? reportOf(cur, c, now) : null;
  const reported = !!r && worthReporting(r);
  return { store: { v: 1, current: startShift(c, now), report: reported ? { ...r!, held: true } : store.report }, reported };
}
/** The report to show now for company `c`, if any. */
export const dueReport = (store: ShiftStore, c: CompanyState): ShiftReport | null => (store.report && !store.report.held && store.report.company === c.seed ? store.report : null);
/** The report was read: file it. */
export const fileReport = (store: ShiftStore): ShiftStore => ({ ...store, report: null });

// ---------- storage (best effort, like the play counters) ----------
type Store = Pick<Storage, 'getItem' | 'setItem'>;
export function readShiftStore(storage: Store | undefined): ShiftStore {
  try {
    const raw = storage?.getItem(SHIFT_KEY);
    const s = raw ? JSON.parse(raw) as Partial<ShiftStore> : null;
    if (!s || s.v !== 1) return emptyShiftStore();
    const okShift = (x: unknown): x is Shift => !!x && typeof (x as Shift).company === 'string' && Number.isFinite((x as Shift).startedAt) && Number.isFinite((x as Shift).lastSeen) && !!(x as Shift).start;
    const okReport = (x: unknown): x is ShiftReport => !!x && typeof (x as ShiftReport).company === 'string' && Number.isFinite((x as ShiftReport).won) && Number.isFinite((x as ShiftReport).lost);
    return { v: 1, current: okShift(s.current) ? s.current : null, report: okReport(s.report) ? s.report : null };
  } catch { return emptyShiftStore(); }
}
export function writeShiftStore(storage: Store | undefined, s: ShiftStore): void {
  try { storage?.setItem(SHIFT_KEY, JSON.stringify(s)); } catch { /* storage full: the report is best effort */ }
}
