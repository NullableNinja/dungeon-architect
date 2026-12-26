// E2 test helper: open the Endless Dungeon on a golden save and post the crew of its deepest staffed Headquarters
// dungeon there (boss rooms by gate, then minion rooms in order, as desks allow): the board Overtime walks before E2.
import type { CompanyState } from '../src/v04/engine/company';
import { capacity, type Post } from '../src/v04/engine/dungeon';
import { endlessDungeon, endlessOpen, openEndless, postBlock, postToEndless } from '../src/v04/engine/endless';
import { BOSS_GATES } from '../src/v04/engine/types';

export function withEndless(c0: CompanyState, now = 0): CompanyState {
  if (!c0.endless && !endlessOpen(c0)) return c0;
  let c = c0.endless ? c0 : openEndless(c0, now);
  const src = [...c.dungeons].reverse().find(d => BOSS_GATES.some(g => d.bosses[g].length));
  if (!src) return c;
  const d = endlessDungeon(c)!;
  const rooms = Object.keys(d.rooms).map(Number).sort((a, b) => a - b);
  const plan: [Post, string[]][] = [
    ...BOSS_GATES.map(g => [{ kind: 'boss', gate: g } as Post, [...src.bosses[g]]] as [Post, string[]]),
  ];
  const roomCrew = Object.keys(src.rooms).map(Number).sort((a, b) => a - b).flatMap(k => src.rooms[String(k)] ?? []);
  for (const tile of rooms) { const post: Post = { kind: 'room', tile }; plan.push([post, roomCrew.splice(0, capacity(d, post, c))]); }
  for (const [post, uids] of plan) for (const uid of uids) if (!postBlock(c, uid, post)) c = postToEndless(c, uid, post);
  return c;
}
