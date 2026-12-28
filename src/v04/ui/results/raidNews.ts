// S5, redesign C (docs/98 Rule 3, "promotions fold into the Statement, not toasts"): what the act that ended a raid would
// have popped up by itself (level-up toasts; the rank ceremony only answers a tap, so it stays) is filed here under the outcome instead, and the Statement lists it.
// Memory only, like the raid journal: after a reload the Statement simply shows less. Kept tiny (V04App imports it).
import type { RaidOutcome } from '../../engine/raid';

export interface RaidNews { levels: { name: string; level: number }[] }
const filed = new Map<string, RaidNews>();
const keyOf = (o: Pick<RaidOutcome, 'dungeon' | 'raidNo' | 'partyName'>) => `${o.dungeon}:${o.raidNo}:${o.partyName}`;
/** File news under the outcome on screen (merged with anything already filed for it). */
export function fileRaidNews(o: RaidOutcome, news: Partial<RaidNews>): void {
  const k = keyOf(o), had = filed.get(k) ?? { levels: [] };
  filed.set(k, { levels: [...had.levels, ...(news.levels ?? [])] });
  while (filed.size > 4) filed.delete(filed.keys().next().value!);
}
export const raidNewsFor = (o: RaidOutcome): RaidNews | null => filed.get(keyOf(o)) ?? null;
