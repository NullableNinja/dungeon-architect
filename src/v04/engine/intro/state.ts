// v1.0 E6 (docs/74 §7, §9): the walkthrough's save slice. Only a brand-new company gets one (newPlayerCompany, behind
// the `intro` switch). An absent slice means "never started": every save made before this, and every test or
// simulator company, runs exactly as before and hides nothing.
import { BEAT_IDS, COACH_MARKS, BEAT_CARDS, POST_CLEAR_IDS, isBeatId, type BeatId } from './beats';

export interface IntroState {
  /** The furthest beat reached (never moves back). */
  beat: BeatId;
  /** Coach marks and beat cards already shown and closed, by id (`b1.roll`, `b0.premise` …). */
  marks?: string[];
  /** The walkthrough reached its end (Dungeon 2 entered). */
  done?: true;
  /** The player skipped the tour: everything Dungeon 1 would have shown is open. */
  skipped?: true;
}

export const newIntro = (): IntroState => ({ beat: 'b0' });

const KNOWN_MARKS = new Set<string>([...COACH_MARKS.map(m => m.id), ...POST_CLEAR_IDS, ...Object.values(BEAT_CARDS)]); // the post-clear marks load lazily (postClear.ts)

/**
 * Repair a loaded slice (pure; the lead registers it in the save repair). Absent or not an object → absent. An unknown
 * beat counts as finished, so a damaged slice can only open things, never hide them. Unknown marks are dropped.
 */
export function repairIntro(raw: unknown): IntroState | undefined {
  if (raw === undefined || raw === null || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const o = raw as Record<string, unknown>;
  const beat = isBeatId(o.beat) ? o.beat : BEAT_IDS[BEAT_IDS.length - 1]!;
  const marks = Array.isArray(o.marks) ? [...new Set(o.marks.filter((m): m is string => typeof m === 'string' && KNOWN_MARKS.has(m)))] : [];
  const done = o.done === true || !isBeatId(o.beat);
  return { beat, ...(marks.length ? { marks } : {}), ...(done ? { done: true as const } : {}), ...(o.skipped === true ? { skipped: true as const } : {}) };
}
