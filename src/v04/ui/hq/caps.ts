// S5 (doc 78): the rank card's cap lock (LANGUAGE §3b L1: lock icon, what, and the dungeon that lifts it).
// PLACEHOLDER for E8's `capFor` (new engine/caps.ts, per-dungeon caps on monster level, gear and rank). Until it lands
// on claude/v1-build this keeps today's rule: ranks run to MAX_RANK with no dungeon gate, so the lock only closes at the
// top of the ladder. When E8 lands, `rankCapInfo` reads `capFor(state, 'rank')` instead; the card does not change.
import type { CompanyState } from '../../engine/company';
import { MAX_RANK } from '../../engine/data';

export interface RankCapInfo {
  /** The highest rank this company can reach now. */
  cap: number;
  /** The dungeon whose clear lifts the cap (null when nothing lifts it: today's rule, or the top of the ladder). */
  risesAt: number | null;
  /** The player is at the cap, so promotion is locked. */
  capped: boolean;
  /** The chip: "Rank cap 7 · rises at Dungeon 6" (L1). */
  chip: string;
  /** One line on why, for the card and screen readers. */
  why: string;
}

export function rankCapInfo(c: CompanyState): RankCapInfo {
  const cap = MAX_RANK, risesAt: number | null = null; // today's rule (E8 replaces this line)
  const capped = c.rank >= cap;
  const chip = risesAt ? `Rank cap ${cap} · rises at Dungeon ${risesAt}` : capped ? `Rank cap ${cap} · the top of the ladder` : `Rank cap ${cap}`;
  const why = capped
    ? risesAt ? `You are at this dungeon’s rank cap. Clear Dungeon ${risesAt} to promote again.` : 'The top of the ladder: no higher rank.'
    : risesAt ? `Each dungeon caps your rank; Dungeon ${risesAt} lifts it past ${cap}.` : `Promote up to rank ${cap}.`;
  return { cap, risesAt, capped, chip, why };
}
