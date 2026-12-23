import { walk } from './board';
import type { CompanyState } from './company';
import { dungeonOf, layoutOf, type DungeonState } from './dungeon';
import { pendingDie, type RaidState } from './raid';
import { nudgesFor, redTapeTokens, type Nudge } from './redTape'; // v0.9 WP-02

/**
 * v0.7.2 (Tommy: "Does the AI ALWAYS take the shortcut?"): Auto-path's fork choice looks at where the party actually
 * LANDS with the rest of the roll, using the same walk as the fork buttons. Landing on a trap or a staffed minion room
 * (with a monster still standing) is good; landing on a campfire, vault or shrine is bad. Ties are broken by the tiles
 * passed on the way that hurt the party (traps) minus those that would help it, then by the first option.
 */
export type ForkLanding = { option: number; path: number[]; landing: number | null; score: number };

const HELPS = new Set(['campfire', 'vault', 'shrine']);
/** v0.8 WP-01 Burn-out: a campfire this raid already burnt out is cold ashes, so it neither helps nor hurts. */
const helps = (r: RaidState, tile: number, kind: string | undefined) => !!kind && HELPS.has(kind) && !(kind === 'campfire' && r.burnt?.includes(tile));
function landingScore(d: DungeonState, r: RaidState, tile: number): number {
  const t = d.tiles[tile];
  if (!t) return 0;
  if (t.kind === 'trap') return 4;
  if (t.kind === 'minion_room') { const alive = (d.rooms[String(tile)] ?? []).filter(uid => (r.monsterHp[uid] ?? 1) > 0).length; return alive ? 4 + alive : 0; }
  if (helps(r, tile, t.kind)) return -4;
  // v0.9 Remodel: the Furnace scorches the party; the Records Room strips blessings (worth it only if they carry some).
  if (t.kind === 'furnace') return 3;
  if (t.kind === 'records') return Object.values(r.buffs).some(v => v > 0) ? 2 : 0;
  return 0;
}
/** Every option of the fork the raid is paused at, scored (higher is better for the dungeon). */
export function forkLandings(c: CompanyState, r: RaidState): ForkLanding[] {
  if (!r.fork) return [];
  const d = dungeonOf(c, r.dungeon), layout = layoutOf(d);
  return r.fork.options.map(option => {
    const w = walk(layout, r.fork!.at, r.fork!.steps, option);
    // Stopping at another fork lands nowhere yet: no landing score, only what was passed.
    const landing = w.stop ? null : w.path.at(-1) ?? null;
    const passed = (landing === null ? w.path : w.path.slice(0, -1)).reduce((t, i) => {
      const kind = d.tiles[i]?.kind;
      return t + (kind === 'trap' ? 1 : helps(r, i, kind) ? -1 : 0);
    }, 0);
    return { option, path: w.path, landing, score: (landing === null ? 0 : landingScore(d, r, landing)) * 10 + passed };
  });
}
/** Which corridor Auto-path herds the party into at a fork. */
export function bestFork(c: CompanyState, r: RaidState): number {
  const scored = forkLandings(c, r);
  return scored.reduce((best, o) => (o.score > best.score ? o : best), scored[0] ?? { option: r.fork?.options[0] ?? 0, score: 0 } as ForkLanding).option;
}

// v0.9 WP-02 Red Tape: where each nudge of the next roll lands, through the same walk as the fork buttons.
/** One Red Tape option: `nudge` −1/0/+1, the steps walked, and its landing (`forks`: each corridor's landing at a fork). */
export type NudgeLanding = { nudge: Nudge; steps: number; path: number[]; landing: number | null; forks: { option: number; landing: number | null }[]; score: number };
/** Every nudge the next roll allows (as rolled included), scored like Auto-path's corridors (higher is better for you). */
export function nudgeLandings(c: CompanyState): NudgeLanding[] {
  const r = c.raid, die = pendingDie(c);
  if (!r || die === null) return [];
  const d = dungeonOf(c, r.dungeon), layout = layoutOf(d);
  return nudgesFor(die).map(nudge => {
    const steps = die + nudge, w = walk(layout, r.pos, steps);
    if (!w.stop) { const landing = w.path.at(-1) ?? r.pos; return { nudge, steps, path: w.path, landing, forks: [], score: landingScore(d, r, landing) }; }
    // A fork on the way: Auto-path will herd the party down the best corridor, so the move is worth that corridor.
    const forks = w.stop.options.map(option => { const rest = walk(layout, w.stop!.at, w.stop!.steps, option); return { option, landing: rest.stop ? null : rest.path.at(-1) ?? null }; });
    const score = Math.max(...forks.map(f => (f.landing === null ? 0 : landingScore(d, r, f.landing))));
    return { nudge, steps, path: w.path, landing: null, forks, score };
  });
}
/**
 * Auto-path's and Auto-continue's Red Tape use (brief WP-02: a trap or a staffed room beats an empty tile, which beats a
 * campfire): spend a token only when a nudge lands strictly better than the roll as it came. 0 = keep the roll.
 */
export function bestNudge(c: CompanyState): Nudge {
  const options = c.raid && redTapeTokens(c.raid) > 0 ? nudgeLandings(c) : [];
  const kept = options.find(o => o.nudge === 0);
  if (!kept) return 0;
  return options.reduce((best, o) => (o.score > best.score ? o : best), kept).nudge;
}
// end v0.9 WP-02
