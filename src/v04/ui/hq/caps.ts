// S5 (doc 78): the rank card's cap lock (LANGUAGE §3b L1; doc 70 §3.6.5: "Rank cap 3 · rises at Dungeon 5").
// Built on E8's engine/caps.ts (claude/v1-e8, behind the caps switch). Until that lands on claude/v1-build, the
// stubs below stand in with E8's exact names and shapes and today's rule (no rank cap). The swap is one line:
//   import { capDungeon, capFor, capRow, rankCapped, whyCapped } from '../../engine/caps';
import type { CompanyState } from '../../engine/company';
import { MAX_RANK } from '../../engine/data';

// ---- stubs for E8's exports (caps off: Infinity, false, null) ----
const capFor = (_c: CompanyState, _kind: 'rank'): number => Infinity;
const rankCapped = (_c: CompanyState): boolean => false;
const whyCapped = (_c: CompanyState, _kind: 'rank'): string | null => null;
const capRow = (_n: number): { rank: number } => ({ rank: Infinity });
const capDungeon = (c: CompanyState): number => Math.max(1, c.dungeons.filter(d => d.cleared).length + 1);

/** E8's read-outs, injectable for tests. */
export interface CapSource { capFor: typeof capFor; rankCapped: typeof rankCapped; whyCapped: typeof whyCapped; capRow: typeof capRow; capDungeon: typeof capDungeon }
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
