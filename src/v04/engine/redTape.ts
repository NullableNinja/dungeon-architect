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
import { featureOn } from './features'; // v1.0 E9: the event tray folds into the wallet behind both switches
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

// ---------- E9 currency merge: Red Tape in the wallet (LANGUAGE §2b; doc 72 §5.1 and §9) ----------
/**
 * The merged set makes Red Tape one of the five currencies. The wallet field is `CompanyState.redTape` (absent = 0):
 * live events fill it (doc 72: a tray of +20 a day holding 60, track steps, prizes, Today's Job) and the event
 * Multiplier spends it (×2 costs 1, ×5 costs 4). The raid's own tokens above are unchanged: each raid still starts
 * with `RED_TAPE.start`, holds at most `RED_TAPE.max`, and loses its unused tokens at the end, so no raid, replay or
 * golden save moves. Gems never buy Red Tape (doc 73 T3).
 */
export const RED_TAPE_WALLET = { max: 9_999 } as const;
/** Red Tape held in the wallet (a whole number, 0 when absent or damaged). */
export const walletRedTape = (c: Pick<CompanyState, 'redTape'>): number =>
  (Number.isFinite(c.redTape) ? Math.max(0, Math.min(RED_TAPE_WALLET.max, Math.floor(c.redTape!))) : 0);
/** Add `n` Red Tape to the wallet (whole, capped). The field stays absent until something is earned. */
export function earnWalletRedTape<C extends Pick<CompanyState, 'redTape'>>(c: C, n: number): C {
  const add = Number.isFinite(n) ? Math.floor(Math.max(0, n)) : 0;
  return add ? { ...c, redTape: Math.min(RED_TAPE_WALLET.max, walletRedTape(c) + add) } : c;
}
/** Spend `n` Red Tape from the wallet; null when there is not enough (nothing is spent). */
export function spendWalletRedTape<C extends Pick<CompanyState, 'redTape'>>(c: C, n: number): C | null {
  const cost = Number.isFinite(n) ? Math.floor(Math.max(0, n)) : 0;
  const have = walletRedTape(c);
  return have >= cost ? { ...c, redTape: have - cost } : null;
}
/** Save repair for the wallet field: absent stays absent; anything else becomes a whole number 0–max. */
export const repairWalletRedTape = (raw: unknown): number | undefined =>
  (raw === undefined ? undefined : walletRedTape({ redTape: typeof raw === 'number' ? raw : 0 }));

// ---------- E9 × E3: the event Red Tape tray folds into the wallet (lead, 2026-12-26) ----------
/**
 * Live events (E3, doc 72 §5.1) keep a Red Tape tray in `liveEvents.redTape`: +20 a day, holding 60, paid by the track,
 * prizes and Today's Job, and spent on the Multiplier. With **both** `currencyMerge` and `liveEvents` on, there is one
 * Red Tape: the wallet (`CompanyState.redTape`). The tray's rules carry over as:
 * - the daily fill tops the wallet up toward 60 and never past it (a wallet already over 60 keeps what it has);
 * - track steps, prizes and jobs pay into the wallet in full (capped only at `RED_TAPE_WALLET.max`);
 * - the Multiplier spends from the wallet.
 * With either switch off, these functions act on the tray exactly as E3 shipped it. The raid's own per-raid tokens (above)
 * are unchanged either way. Typed on the slice's shape, so this module does not import the events engine.
 */
export const EVENT_TRAY = { perDay: 20, cap: 60 } as const;
type TrayHolder = { redTape?: number; liveEvents?: { redTape: number } };
/** Whether the event tray is the wallet (both switches on). */
export const eventTrayMerged = (): boolean => featureOn('currencyMerge') && featureOn('liveEvents');
const trayOf = (c: TrayHolder): number => (Number.isFinite(c.liveEvents?.redTape) ? Math.max(0, Math.floor(c.liveEvents!.redTape)) : 0);
const withTray = <C extends TrayHolder>(c: C, n: number): C => (c.liveEvents ? { ...c, liveEvents: { ...c.liveEvents, redTape: n } } : c);

/** Red Tape the Multiplier can spend: the wallet when merged, else the tray. */
export const eventRedTape = (c: TrayHolder): number => (eventTrayMerged() ? walletRedTape(c) : trayOf(c));
/**
 * Pay `n` event Red Tape (a track step, a prize, Today's Job). Returns the company and how much actually landed
 * (the tray stops at 60; the wallet at its max). A company without the events slice gains nothing unless merged.
 */
export function earnEventRedTape<C extends TrayHolder>(c: C, n: number, trayCap: number = EVENT_TRAY.cap): { company: C; added: number } {
  const want = Number.isFinite(n) ? Math.floor(Math.max(0, n)) : 0;
  if (!want) return { company: c, added: 0 };
  if (eventTrayMerged()) { const next = earnWalletRedTape(c, want); return { company: next, added: walletRedTape(next) - walletRedTape(c) }; }
  if (!c.liveEvents) return { company: c, added: 0 };
  const added = Math.max(0, Math.min(trayCap - trayOf(c), want));
  return { company: withTray(c, trayOf(c) + added), added };
}
/** The daily fill: +`n`, up to `cap` (60). Merged, it tops the wallet up toward 60 and never takes any away. */
export function fillEventTray<C extends TrayHolder>(c: C, n: number, cap: number = EVENT_TRAY.cap): C {
  const add = Number.isFinite(n) ? Math.floor(Math.max(0, n)) : 0;
  if (eventTrayMerged()) {
    const have = walletRedTape(c);
    return have >= cap || !add ? c : { ...c, redTape: Math.min(cap, have + add) };
  }
  return c.liveEvents ? withTray(c, Math.min(cap, trayOf(c) + add)) : c;
}
/** Spend `n` event Red Tape (the Multiplier). Null when there is not enough; nothing is spent. */
export function spendEventRedTape<C extends TrayHolder>(c: C, n: number): C | null {
  const cost = Number.isFinite(n) ? Math.floor(Math.max(0, n)) : 0;
  if (eventTrayMerged()) return spendWalletRedTape(c, cost);
  const have = trayOf(c);
  return have >= cost ? withTray(c, have - cost) : null;
}
/**
 * The one-time fold, pure and idempotent: wallet += tray, tray = 0. Nobody loses a token (the wallet is capped at 9,999,
 * far above the tray's 60). It does not read the switches; `applyEventTrayFold` is the load hook.
 */
export function foldEventTray<C extends TrayHolder>(c: C): C {
  const tray = trayOf(c);
  if (!tray) return c;
  return withTray(earnWalletRedTape(c, tray), 0);
}
/** The load hook: fold the tray when both switches are on, else return the save unchanged. */
export const applyEventTrayFold = <C extends TrayHolder>(c: C): C => (eventTrayMerged() ? foldEventTray(c) : c);
