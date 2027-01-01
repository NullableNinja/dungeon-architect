/**
 * S5 (Q3's M1 finding, the lead 2027-01-01): stage pacing. Invasions ran 26–47 s on average (up to 116 s) at 1×. Playback
 * only: the fight is already decided, so none of this changes the outcome or the final HP.
 * - `stageDelay`: the gap between beats at 1×, 2× and 4×.
 * - `paceBeats`: keep the opening (the first two rounds, at most HEAD_BEATS beats) as it is, then merge the rest into
 *   summary beats so the whole fight plays in about `capMs` at 1×. A summary beat holds every event of its run (HP, KOs
 *   and the strongest flash still show); the basic attacks are merged first, and the rest only when they alone overrun.
 * - `foregoneAt`: the first beat from which one side cannot come back (the stage offers Finish from there).
 */
import type { StageBattle, StageEvent } from './types';

export type StageSpeed = 1 | 2 | 4;
/** A played beat: one action and its effects, or (summary > 0) a run of that many actions merged into one. */
export interface PacedBeat { events: StageEvent[]; summary?: number }

const BASE_BEAT_MS = 950;
/** Gap between beats: 950 ms at 1×, 475 at 2×, 238 at 4× (an effect stays up its own 650 ms either way). */
export const stageDelay = (speed: number) => Math.max(200, Math.round(BASE_BEAT_MS / Math.max(1, speed)));
/** A stage fight's length at 1×, about 12 s (the lead: Defense invasions, then Expedition fights). */
export const INVASION_CAP_MS = 12_000;
/** The opening kept beat for beat: the first two rounds, but never more than this many beats. */
export const HEAD_BEATS = 5;

const actionOf = (b: PacedBeat) => b.events.find(e => e.kind === 'action');
/** A plain exchange: an action with no skill, mutation, gift, ultimate, rule and no knockout. */
export function isBasicBeat(b: PacedBeat): boolean {
  const a = actionOf(b);
  if (!a || a.special || (a.rule && a.rule.index > 0)) return false;
  return !b.events.some(e => e.kind === 'ko' || e.kind === 'end' || e.kind === 'start' || e.special || e.mutation || e.gift || e.ultimate);
}
const merge = (run: PacedBeat[]): PacedBeat => run.length === 1 ? run[0]!
  : { events: run.flatMap(b => b.events), summary: run.reduce((n, b) => n + (b.summary ?? (actionOf(b) ? 1 : 0)), 0) };
/** Split a run into `parts` contiguous, near-equal pieces and merge each. */
function split(run: PacedBeat[], parts: number): PacedBeat[] {
  const n = Math.max(1, Math.min(run.length, parts)), out: PacedBeat[] = [];
  for (let k = 0; k < n; k++) out.push(merge(run.slice(Math.floor((k * run.length) / n), Math.floor(((k + 1) * run.length) / n))));
  return out;
}

/** Beats for a fight that plays in about `capMs` at 1× (first gap `firstMs`). Short fights come back unchanged. */
export function paceBeats(beats: PacedBeat[], units: number, capMs: number, firstMs = 450): PacedBeat[] {
  const budget = Math.max(HEAD_BEATS + 2, Math.floor((capMs - firstMs) / BASE_BEAT_MS));
  if (beats.length <= budget) return beats;
  // The opening: through the end of the second round (2 × fighters actions), capped at HEAD_BEATS beats.
  let head = 0, acts = 0;
  while (head < beats.length && head < HEAD_BEATS && acts < 2 * units) { if (actionOf(beats[head]!)) acts++; head++; }
  const tail = beats.slice(head), room = budget - head;
  // 1) Merge each run of plain exchanges into one beat.
  const stepOne: PacedBeat[] = [];
  for (let i = 0; i < tail.length;) {
    if (!isBasicBeat(tail[i]!)) { stepOne.push(tail[i]!); i++; continue; }
    let j = i; while (j < tail.length && isBasicBeat(tail[j]!)) j++;
    stepOne.push(merge(tail.slice(i, j))); i = j;
  }
  // 2) Still over: merge the rest into `room` even runs (the flash picks the strongest rule in each).
  const paced = stepOne.length <= room ? stepOne : split(stepOne, room);
  return [...beats.slice(0, head), ...paced];
}

/** HP after each beat, and the first beat from which the loser can no longer come back (beats.length: never). */
export function foregoneAt(battle: StageBattle, beats: PacedBeat[]): number {
  const loser = battle.winner === 'crew' ? 'enemy' : 'crew';
  let hp = battle.units.map(u => u.maxHp);
  const share = (side: string) => {
    let now = 0, max = 0;
    battle.units.forEach((u, i) => { if (u.side === side) { now += Math.max(0, hp[i] ?? 0); max += u.maxHp; } });
    return max > 0 ? now / max : 0;
  };
  const standing = (side: string) => battle.units.filter((u, i) => u.side === side && (hp[i] ?? 0) > 0).length;
  const many = battle.units.filter(u => u.side === loser).length > 1;
  for (let b = 0; b < beats.length; b++) {
    for (const e of beats[b]!.events) if (e.hp?.length) hp = e.hp;
    const l = share(loser), w = share(battle.winner);
    // The last fighter standing, or a side worn to under a quarter of its HP while behind the other.
    if ((many && standing(loser) <= 1) || (l < 0.25 && w > l)) return b + 1;
  }
  return beats.length;
}
