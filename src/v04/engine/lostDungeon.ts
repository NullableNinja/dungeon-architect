import type { CompanyState } from './company';

/**
 * H1 (20261226-claude-h1-018, the lead's ruling): the dungeon a loss waits on. The report's, while it is on the board;
 * once it is filed ("Back to the dungeon"), the frontier, while `lossStreak` still counts the losses (a win clears it).
 * Null with no loss waiting or a raid running. Light on purpose: the Menu reads it without loading the advice engine.
 */
export function lostDungeon(c: CompanyState): number | null {
  if (c.raid) return null;
  const o = c.lastOutcome;
  if (o) return !o.won && !o.abandoned ? o.dungeon : null;
  if ((c.lossStreak ?? 0) <= 0) return null;
  return (c.dungeons.filter(d => !d.cleared).at(-1) ?? c.dungeons.at(-1))?.n ?? null;
}
