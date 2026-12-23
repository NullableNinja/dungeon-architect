/**
 * v0.9 WP-02 Red Tape: dice you can bend (designer brief WP-02; lead decision docs/38_V09_DECISIONS.md).
 * The die stays random: `nextDie` still decides the roll from the raid seed. A Red Tape token then moves the party one
 * tile less or more than rolled (never outside 1–6). The nudge changes the steps walked, never the rng stream.
 *
 * Rules (brief WP-02, with the lead's defaults where it is silent):
 * - each raid starts with 1 token once Red Tape is open (the Dungeon 2 clear); hold at most 3; unused tokens vanish
 *   when the raid ends, so there is nothing to carry out of a Leave or a replay;
 * - sources: the Pizza Party memo's "Share with heroes" (strictly worse) becomes "+1 Red Tape", and every build site
 *   adds "File paperwork: +2 Red Tape (this raid)" while there is room under the cap;
 * - one nudge per roll; with no token (or on a turn with no die: a boss alarm, a net, a skipped turn) nothing pauses;
 * - boss gates are alarm-timed (turns), not tiles, and a nudge never changes the turn count, so it cannot skip a gate;
 * - Auto-roll never spends; Auto-path and Auto-continue spend by `bestNudge` (forkChoice.ts).
 * Not shipped (lead decision, docs/38): the brief's R&D node 6 swap (random starting skill → +1 starting token), since it
 * would change a talent players already bought. Red Tape stays a decision layer.
 */
import type { CompanyState } from './company';
import { isEarned } from './unlocks';
import type { RaidState } from './raid';

export const RED_TAPE = { start: 1, max: 3, memo: 1, paperwork: 2 } as const;
export type Nudge = -1 | 0 | 1;
export const NUDGES: readonly Nudge[] = [-1, 0, 1];

/** Whether raids started now carry Red Tape (the rollout's `red_tape` department: Dungeon 2 clear, or grandfathered). */
export const redTapeOpen = (c: CompanyState) => isEarned(c, 'red_tape'); // v0.9.2 R-051: the real schedule, not Show all
/** Whether this raid runs with Red Tape (decided once, at the start, so a raid never changes its rules midway). */
export const redTapeRaid = (r: RaidState) => r.redTape !== undefined;
/** Tokens the party's paperwork holds right now (0–3). */
export const redTapeTokens = (r: RaidState) => (redTapeRaid(r) && Number.isFinite(r.redTape) ? Math.max(0, Math.min(RED_TAPE.max, Math.floor(r.redTape!))) : 0);
/** Add tokens, capped at 3 (a raid without Red Tape gains nothing). */
export const gainRedTape = (r: RaidState, n: number): RaidState => (redTapeRaid(r) ? { ...r, redTape: Math.min(RED_TAPE.max, redTapeTokens(r) + Math.max(0, n)) } : r);
/** The nudges a die of `die` allows (the result stays within 1–6). */
export const nudgesFor = (die: number): Nudge[] => NUDGES.filter(n => die + n >= 1 && die + n <= 6);
