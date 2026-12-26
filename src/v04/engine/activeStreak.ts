import type { CompanyState } from './company';
import { OFFLINE } from './data05';

/**
 * v1.0 W2 (R-074, Decision 9 in docs/41 and docs/43): the active-play streak bonus, paired with the offline taper.
 * MARCUS-07: short sessions out-earned continuous play per active hour; the taper reined in the offline side, and this
 * rewards staying at the desk. Decision 9 names the bonus without numbers, so these are the lead's (delegated) small
 * values, logged in docs/43:
 *
 * - the streak is time spent playing without a break: every `stepMinutes` of it adds `perStepPct`% to raid gold (the
 *   win pot and the consolation), up to `maxPct` (half an hour at the desk: +5%; v1.0 C5, docs/44 §10: was +10% after
 *   an hour, which put the roaming player's 8–12 h frontier win at 71.3% on 48 seeds, over doc 41's 55–70% band);
 * - it cools off after `gapHours` with no action at all (the offline taper's own full-pay window). Losses and Leaves
 *   never touch it, and nothing is ever taken away: it only adds while you play.
 *
 * A 20-minute session tops out at +3%, so the bonus leans toward long sittings, which is the point (session parity).
 * Pure: the app stamps presence on every action (`streakPresence`, beside `markPresent`) and the simulators stamp their
 * own clock the same way. No rng is drawn.
 */
export const ACTIVE_STREAK = { perStepPct: 1, stepMinutes: 6, maxPct: 5, gapHours: OFFLINE.fullHours } as const;
export interface ActiveStreak { /** When this stretch of play began (ms). */ since: number; /** When the player was last seen (ms), at 1-minute resolution. */ at: number }

const STAMP_MS = 60_000;
/** The raid gold bonus (%) the streak gives right now. */
export function streakPct(c: Pick<CompanyState, 'activeStreak'>): number {
  const s = c.activeStreak;
  if (!s) return 0;
  const steps = Math.floor(Math.max(0, s.at - s.since) / (ACTIVE_STREAK.stepMinutes * 60_000));
  return Math.min(ACTIVE_STREAK.maxPct, steps * ACTIVE_STREAK.perStepPct);
}

/** The player is here at `now`: a stretch starts (or restarts after `gapHours` away); otherwise its clock moves once a minute. */
export function streakPresence(c: CompanyState, now: number): CompanyState {
  if (!Number.isFinite(now) || now < 0) return c;
  const s = c.activeStreak;
  if (!s || now < s.since || now - s.at > ACTIVE_STREAK.gapHours * 3_600_000) return { ...c, activeStreak: { since: now, at: now } };
  if (now - s.at < STAMP_MS && now >= s.at) return c;
  return { ...c, activeStreak: { since: s.since, at: Math.max(s.at, now) } };
}

/** Save repair: two finite, non-negative times in order, else absent (a new stretch starts on the next action). */
export function repairActiveStreak(v: unknown): ActiveStreak | undefined {
  if (!v || typeof v !== 'object') return undefined;
  const o = v as { since?: unknown; at?: unknown };
  const ok = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x) && x >= 0;
  return ok(o.since) && ok(o.at) && o.at >= o.since ? { since: o.since, at: o.at } : undefined;
}
