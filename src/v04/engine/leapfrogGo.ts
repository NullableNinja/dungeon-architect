/**
 * Leapfrog's GO row, as a task source for nextTask (H1's contract, 2026-12-27: `setTaskSource(fn)` in nextTask.ts, h1-027).
 * Lazy: registered at boot with `import('./leapfrogGo').then(m => setTaskSource(m.leapfrogGo))` while the `leapfrog`
 * switch is on. At most one row, Market Research first; null while off, before the first ladder trip, or when nothing holds.
 */
import type { CompanyState } from './company';
import { clearanceLevel, gated, sideCaps } from './leapfrogView';
import { ladderLevelFor } from './leapfrogHeroes';
import { leapfrogDungeon } from './leapfrog';

/** H1's SourceTask (nextTask.ts), structurally: `go` routes like "File the report" does. */
export interface LeapfrogTask { id: 'market-research' | 'ladder-trip'; title: string; sub: string; why: string; go: { place: 'tavern' }; replacesPaid?: boolean }
export function leapfrogGo(c: CompanyState): LeapfrogTask | null {
  const s = sideCaps(c), why = s.line ?? '';
  if (gated(c)) return { id: 'market-research', title: `Market Research: rival level ${clearanceLevel(c)}`, sub: 'Expansion on hold', why, go: { place: 'tavern' } };
  const lf = leapfrogDungeon(c);
  if (s.capped.monsters && lf !== null) {
    return { id: 'ladder-trip', title: `Rival ladder: level ${ladderLevelFor(c, lf + 1)}`, sub: `Monsters held at level ${s.monsterCap}`, why, go: { place: 'tavern' }, replacesPaid: true };
  }
  return null;
}
export default leapfrogGo;
