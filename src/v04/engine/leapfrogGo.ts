/**
 * Leapfrog's GO row (H1's contract, 2026-12-27): eager and light, for nextTask. It reads only what the entry bundle
 * already holds (leapfrog.ts, caps.ts, milestones), never the hero roster or leapfrogView. At most one row, Market
 * Research first; null while `leapfrog` is off or before the first ladder trip. `level` is the rival ladder level that
 * lifts it (leapfrogView's lines name the same level). Its whole entry cost is about 290 B gzip.
 */
import type { CompanyState } from './company';
import { capFor } from './caps';
import { LEAPFROG, expansionHeld, leapfrogDungeon, leapfrogMonsterLevel, stepsAt } from './leapfrog';
import { bestCleared } from './milestones';

export interface LeapfrogGo { id: 'market-research' | 'ladder-trip'; title: string; sub: string; level: number }
/** The first ladder level that gives `s` hero steps (leapfrogHeroes `levelForSteps`). */
const levelFor = (s: number) => { let l = 0; while (l < 1000 && stepsAt(l) < s) l++; return l; };
export function leapfrogGo(c: CompanyState): LeapfrogGo | null {
  const lf = leapfrogDungeon(c);
  if (lf === null) return null;
  const base = c.rivalLadder!.lfBase!;
  const track = !c.division || c.division === 'hq' ? c.dungeons : c.divisions?.hq ?? [];
  const last = track.at(-1); // the track is kept in order (each new dungeon is appended)
  if (last?.cleared && expansionHeld(c, last.n)) {
    const n = levelFor(bestCleared(c) - LEAPFROG.slack - base);
    return { id: 'market-research', title: `Market Research: rival level ${n}`, sub: 'Expansion on hold', level: n };
  }
  // Monsters held by leapfrog's own cap (not E8's dungeon cap, which a ladder trip cannot lift).
  const x = capFor(c, 'monsterLevel');
  if (x === leapfrogMonsterLevel(lf) && c.monsters.some(m => m.level >= x + 25 * Math.max(0, Math.floor(m.renewals ?? 0)))) {
    const n = levelFor(lf - LEAPFROG.slack - base);
    return { id: 'ladder-trip', title: `Rival ladder: level ${n}`, sub: `Monsters held at level ${x}`, level: n };
  }
  return null;
}
