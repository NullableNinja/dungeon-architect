// S5 (doc 78): the rank card's cap lock (LANGUAGE §3b L1; doc 70 §3.6.5: "Rank cap 3 · rises at Dungeon 5").
// Built on E8's engine/caps.ts (behind featureOn('caps'); with caps off capFor is Infinity, so the card shows today's
// rule: no dungeon cap below the top of the ladder).
import type { CompanyState } from '../../engine/company';
import { MAX_RANK } from '../../engine/data';
import { capDungeon, capFor, capRow, rankCapped, whyCapped } from '../../engine/caps'; // E8 (engine/caps.ts, behind featureOn('caps'))

/** E8's read-outs, injectable for tests. */
export interface CapSource { capFor: (c: CompanyState, kind: 'rank') => number; rankCapped: (c: CompanyState) => boolean; whyCapped: (c: CompanyState, kind: 'rank') => string | null; capRow: (n: number) => { rank: number }; capDungeon: (c: CompanyState) => number }
const E8: CapSource = { capFor, rankCapped, whyCapped, capRow, capDungeon };

export interface RankCapInfo {
  /** The highest rank this company can reach now (MAX_RANK while caps are off). */
  cap: number;
  /** The first deeper dungeon whose cap row allows a higher rank (null when nothing lifts it). */
  risesAt: number | null;
  /** The next rank is blocked by the dungeon cap, or this is the top of the ladder. */
  capped: boolean;
  /** The chip: "Rank cap 3 · rises at Dungeon 5" (L1). */
  chip: string;
  /** One line on why (E8's whyCapped when capped). */
  why: string;
}

export function rankCapInfo(c: CompanyState, src: CapSource = E8): RankCapInfo {
  const cap = Math.min(MAX_RANK, src.capFor(c, 'rank'));
  let risesAt: number | null = null;
  if (cap < MAX_RANK) { const here = src.capDungeon(c); for (let d = here + 1; d <= here + 60; d++) if (src.capRow(d).rank > cap) { risesAt = d; break; } }
  const blocked = src.rankCapped(c), top = c.rank >= MAX_RANK;
  const chip = risesAt ? `Rank cap ${cap} · rises at Dungeon ${risesAt}` : top ? `Rank cap ${MAX_RANK} · the top of the ladder` : `Rank cap ${cap}`;
  const why = blocked ? src.whyCapped(c, 'rank') ?? (risesAt ? `Your rank is at this dungeon’s cap. Dungeon ${risesAt} lifts it.` : 'Your rank is at this dungeon’s cap.')
    : top ? 'The top of the ladder: no higher rank.' : risesAt ? `Each dungeon caps your rank; Dungeon ${risesAt} lifts it past ${cap}.` : `Promote up to rank ${cap}.`;
  return { cap, risesAt, capped: blocked || top, chip, why };
}
