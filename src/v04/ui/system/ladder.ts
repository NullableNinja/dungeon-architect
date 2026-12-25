// The reward ladder (Package D §7, prototype 05): every ceremony picks one of four tiers, so a ceremony's size follows
// the reward's size. Commons get shorter but keep their chits and their sound; rares and epics get bigger.
//
//   tier  example                          total   skip from   blocks              sound · haptic
//   S     a trap hit "+27"                 700     never       never               tick (only if the player caused it)
//   M     Raid repelled, a common crate    1,200   300         never under Auto    claim + ticks · medium
//         (common rarity: "M-short")        800
//   B     a rare or epic crate             2,200   500         briefly             rise, burst, foil · success
//   H     legendary and up, a promotion    3,600   800         the first time      stamp, fanfare · fanfare
//
// Rarity picks the tier; an amount worth more than 10 minutes of income steps it up one; a ceremony the game started
// (not the player) gets at most one B or H per 60 s and steps down to M after that. Presentation only.
//
// ---------------------------------------------------------------------------------------------------------------------
// API (for Package A's review letter, star chests and Petty Cash, and for every older ceremony):
//   tierFor({ rarity, amount, incomePerMin, floor, cap })  → Tier          pure; unit-tested
//   ladderGate(tier, { caused, now })                       → Tier          the 60 s cap on game-started B/H
//   LADDER[tier]                                            → TierSpec      totals, skip, blocks, cues, haptic, chits
//   ladderMs(tier, { short })                               → number        the tier's total (M-short for commons)
//   ladderBeats(tier, { items, amounts, short })            → LadderBeats   when items deal, the tally runs, it is done
//   ladderCues(tier, beats, rarity)                         → CuePlan       for juice/sfx.ts useCues
//   useLadder(tier, { key, short, instant, onDone, el })    → { done, skipped, canSkip, skip(), tap(), beats }
//   ladderRoot(tier)                                        → props         className "ds-ladder", data-tier, --lad-ms
//   paceCss(el, natural, target)                                            rescales an element's own CSS animations
// Where it plugs in: reward/RewardReveal.tsx (contracts, Mergers, chests, claims, collects), LootCeremony.tsx (the
// statement's vault and sack), V04App's promotion Ceremony; Package A's ceremonies call useLadder + ladderRoot.
// ---------------------------------------------------------------------------------------------------------------------
import { useCallback, useEffect, useRef, useState } from 'react';
import type { SfxOptions, SfxRarity } from '../../audio/paperSfx';
import type { Sfx } from '../sound';
import { haptic, reducedMotion, type Haptic } from './feel';
import './feel.css';

export type Tier = 'S' | 'M' | 'B' | 'H';
export const TIERS: readonly Tier[] = ['S', 'M', 'B', 'H'];
export interface TierSpec {
  total: number;
  /** ms before a tap may skip (null: never skippable, it is too short to need it) */
  skipFrom: number | null;
  /** does it hold the screen: never, briefly (until skippable), or the first time only */
  blocks: 'never' | 'brief' | 'first';
  haptic: Haptic | null;
  /** chits that fly to the wallet when the tier pays gold */
  chits: number;
  /** paper confetti pieces */
  confetti: number;
}
export const LADDER: Readonly<Record<Tier, TierSpec>> = {
  S: { total: 700, skipFrom: null, blocks: 'never', haptic: 'tick', chits: 4, confetti: 0 },
  M: { total: 1200, skipFrom: 300, blocks: 'never', haptic: 'medium', chits: 10, confetti: 0 },
  B: { total: 2200, skipFrom: 500, blocks: 'brief', haptic: 'success', chits: 10, confetti: 20 },
  H: { total: 3600, skipFrom: 800, blocks: 'first', haptic: 'fanfare', chits: 12, confetti: 80 },
};
/** A common reward's M tier is short: 0.8 s instead of 1.2 (it keeps its chits and its sound). */
export const M_SHORT_MS = 800;
/** Game-started ceremonies get at most one B or H in this window. */
export const BIG_TIER_WINDOW_MS = 60_000;

const RARITY_TIER: Readonly<Record<string, Tier>> = {
  common: 'M', uncommon: 'M', rare: 'B', epic: 'B', legendary: 'H', mythic: 'H', absurd: 'H',
};
const up = (t: Tier): Tier => TIERS[Math.min(TIERS.length - 1, TIERS.indexOf(t) + 1)]!;
const rank = (t: Tier) => TIERS.indexOf(t);

export interface TierInput {
  /** the reward's best rarity (gear or monster) */
  rarity?: string | null;
  /** what it pays, in gold */
  amount?: number;
  /** the company's gold per minute (supervisors and the like); with `amount` it can step the tier up */
  incomePerMin?: number;
  /** never below this tier (a dungeon clear is at least M) */
  floor?: Tier;
  /** never above this tier (a repeat hire stays M) */
  cap?: Tier;
}
/** The tier a reward earns: rarity first (no rarity: S for a small amount, else M), one step up past 10 min of income. */
export function tierFor({ rarity, amount = 0, incomePerMin = 0, floor = 'S', cap = 'H' }: TierInput): Tier {
  let t: Tier = rarity && RARITY_TIER[rarity] ? RARITY_TIER[rarity]! : amount > 0 && incomePerMin > 0 && amount < incomePerMin ? 'S' : 'M';
  if (incomePerMin > 0 && amount > incomePerMin * 10) t = up(t);
  if (rank(t) < rank(floor)) t = floor;
  if (rank(t) > rank(cap)) t = cap;
  return t;
}
/** Is this the M-short beat (a common or uncommon reward)? */
export const isShort = (tier: Tier, rarity?: string | null) => tier === 'M' && (!rarity || rarity === 'common' || rarity === 'uncommon');

let lastBig = -Infinity;
/**
 * The 60 s cap: a B or H the game started (not the player) within a minute of the last one steps down to M. A
 * ceremony the player caused (opening a chest, signing a contract) always keeps its tier.
 */
export function ladderGate(tier: Tier, { caused = true, now = Date.now() }: { caused?: boolean; now?: number } = {}): Tier {
  if (rank(tier) < rank('B')) return tier;
  if (!caused && now - lastBig < BIG_TIER_WINDOW_MS) return 'M';
  lastBig = now;
  return tier;
}
/** Tests: forget the last big ceremony. */
export function resetLadderGate(): void { lastBig = -Infinity; }

export const ladderMs = (tier: Tier, { short = false }: { short?: boolean } = {}) => (short && tier === 'M' ? M_SHORT_MS : LADDER[tier].total);

export interface LadderBeats {
  total: number; skipFrom: number | null;
  /** B: the burst; H: the seal slam */ burstAt: number;
  itemsAt: number; step: number; tallyAt: number; tallyStep: number; tallyRun: number; done: number; confettiAt: number;
}
/** When each beat of a tier starts (ms). Items deal `step` apart; the tally counts up after them (or first, on S and M). */
export function ladderBeats(tier: Tier, { items = 0, amounts = 0, short = false }: { items?: number; amounts?: number; short?: boolean } = {}): LadderBeats {
  const total = ladderMs(tier, { short });
  const spec = LADDER[tier];
  switch (tier) {
    case 'S': return { total, skipFrom: null, burstAt: 0, itemsAt: 0, step: 90, tallyAt: 0, tallyStep: 80, tallyRun: 400, done: total, confettiAt: 0 };
    case 'M': {
      const tallyAt = short ? 120 : 180, tallyStep = short ? 100 : 140, tallyRun = short ? 360 : 480;
      const itemsAt = amounts ? tallyAt + amounts * tallyStep : 150, step = short ? 110 : 150;
      return { total, skipFrom: spec.skipFrom, burstAt: 0, itemsAt, step, tallyAt, tallyStep, tallyRun, done: Math.max(total, itemsAt + items * step + 200), confettiAt: 0 };
    }
    case 'B': {
      const itemsAt = 800, step = 150, tallyAt = itemsAt + items * step + 100;
      return { total, skipFrom: spec.skipFrom, burstAt: 800, itemsAt, step, tallyAt, tallyStep: 150, tallyRun: 650, done: Math.max(total, tallyAt + amounts * 150 + 650), confettiAt: 820 };
    }
    case 'H': {
      const itemsAt = 1300, step = 200, tallyAt = Math.max(1900, itemsAt + items * step + 100);
      return { total, skipFrom: spec.skipFrom, burstAt: 520, itemsAt, step, tallyAt, tallyStep: 180, tallyRun: 1100, done: Math.max(total, tallyAt + amounts * 180 + 1100), confettiAt: 640 };
    }
  }
}

export type CuePlan = readonly (readonly [number, Sfx, SfxOptions?])[];
/** The tier's own sound plan (the ceremony adds its card flips and the like on top). */
export function ladderCues(tier: Tier, b: LadderBeats, rarity: SfxRarity = 'common', { caused = true, gold = false }: { caused?: boolean; gold?: boolean } = {}): CuePlan {
  switch (tier) {
    case 'S': return caused ? [[0, 'coin_tick']] : [];
    case 'M': {
      const plan: [number, Sfx, SfxOptions?][] = [[0, 'claim', { rarity }]];
      const ticks = gold ? 5 : 2;
      for (let k = 0; k < ticks; k++) plan.push([b.tallyAt + Math.round((k * b.tallyRun) / ticks), 'coin_tick', { pitch: k }]);
      return plan;
    }
    case 'B': return [[0, 'paper_rustle'], [b.burstAt - 120, 'chest_open', { rarity }], [b.burstAt, 'foil_flash', { rarity }], [b.tallyAt, 'coin_tick', { pitch: 2 }], [b.tallyAt + 300, 'coin_tick', { pitch: 4 }]];
    case 'H': return [[0, 'paper_rustle'], [b.burstAt, 'review_stamp'], [b.burstAt + 120, 'stamp', { rarity }], [b.confettiAt + 120, 'jackpot'], [b.tallyAt, 'coin_tick', { pitch: 3 }], [b.tallyAt + 400, 'coin_tick', { pitch: 6 }]];
  }
}

/** The root props of a ceremony on the ladder: `className="ds-ladder"`, `data-tier`, and `--lad-ms` for its CSS. */
export function ladderRoot(tier: Tier, short = false): { className: string; 'data-tier': Tier; style: Record<string, string> } {
  return { className: 'ds-ladder', 'data-tier': tier, style: { '--lad-ms': `${ladderMs(tier, { short })}ms` } };
}

/**
 * Rescale an element's own CSS animations (and every descendant's) from their natural length to the tier's, by playback
 * rate: an older ceremony's keyframes and delays keep their shape and land on the ladder's total. No-op without the
 * Web Animations API (jsdom) or under reduced motion.
 */
export function paceCss(el: Element | null, natural: number, target: number): number {
  if (!el || !natural || !target || reducedMotion()) return 1;
  const all = (el as Element & { getAnimations?: (o?: { subtree?: boolean }) => Animation[] }).getAnimations?.({ subtree: true });
  if (!all) return 1;
  const rate = natural / target;
  for (const a of all) a.playbackRate = rate;
  return rate;
}

export interface LadderRun { done: boolean; skipped: boolean; canSkip: boolean; skip: () => void; /** a tap: skip once skippable, else nothing */ tap: () => boolean; beats: LadderBeats }
/**
 * Drive one ceremony on the ladder: fires the tier's haptic on `el` when it starts, marks it skippable at `skipFrom`
 * and done at the end; `instant` (reduced motion, tests) starts at the end state. Restart with a new `key`.
 */
export function useLadder(tier: Tier, { key, short = false, instant = false, items = 0, amounts = 0, onDone, el }: { key: string; short?: boolean; instant?: boolean; items?: number; amounts?: number; onDone?: () => void; /** where the haptic's stand-in plays (a function is read when the ceremony starts) */ el?: Element | null | (() => Element | null) }): LadderRun {
  const beats = ladderBeats(tier, { items, amounts, short });
  const still = instant || reducedMotion();
  const [done, setDone] = useState(still);
  const [skipped, setSkipped] = useState(still);
  const [canSkip, setCanSkip] = useState(still || beats.skipFrom === 0);
  const finished = useRef(onDone); finished.current = onDone;
  useEffect(() => {
    setDone(still); setSkipped(still); setCanSkip(still || beats.skipFrom === 0);
    if (LADDER[tier].haptic && !still) haptic(LADDER[tier].haptic!, (typeof el === 'function' ? el() : el) ?? null);
    if (still) { finished.current?.(); return; }
    const timers = [window.setTimeout(() => { setDone(true); finished.current?.(); }, beats.done)];
    if (beats.skipFrom !== null) timers.push(window.setTimeout(() => setCanSkip(true), beats.skipFrom));
    return () => timers.forEach(t => window.clearTimeout(t));
  }, [key, tier]); // eslint-disable-line react-hooks/exhaustive-deps
  const skip = useCallback(() => { setSkipped(true); setDone(true); setCanSkip(true); finished.current?.(); }, []);
  const tap = useCallback(() => { if (!canSkip || done) return false; skip(); return true; }, [canSkip, done, skip]);
  return { done, skipped, canSkip, skip, tap, beats };
}
