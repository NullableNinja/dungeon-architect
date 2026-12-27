// H1 (20261227-claude-h1-040, the lead): the building-level table is a lazy chunk. The entry carries only buildingsCore.ts;
// buildings.ts registers the table when loaded (main.tsx loads it before the first render while the switch is on).
// This file never imports buildings.ts statically, so it sees the entry before and after the load.
// @ts-ignore -- Node built-ins for the fixtures; the browser project has no Node types.
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import { setFeature } from '../src/v04/engine/features';
import { buildingsTable, buildingLevel, BUILDING_IDS } from '../src/v04/engine/buildingsCore';
import { decodeSave } from '../src/v04/engine/save';
import { FEATURE_UNLOCKS, ruleOf } from '../src/v04/engine/unlocks';
import { nextTask } from '../src/v04/engine/nextTask';
import { newPlayerCompany } from '../src/v04/engine/newPlayer';

const NOW = Date.UTC(2026, 11, 27, 12), TODAY = '2026-12-27';
afterEach(() => setFeature('buildingLevels', null));

describe('building levels: the table loads lazily', () => {
  // I2 (the lead's ruling, 2026-12-27): held with MUST_STAY_LAZY's buildings.ts entry. S7's town/levels.ts and S5's ladderGate.ts and
  // siteVisitAgents.ts import engine/buildings.ts statically, so the table is loaded before any test here runs. Restore (git log i2-072) once they read buildingsCore.
  it.todo('before the load: no table, and every entry hook is a no-op (old rules, no GO task, no grandfathering)');
  const _heldBeforeLoad = () => {
    setFeature('buildingLevels', true);
    expect(buildingsTable()).toBeNull();
    for (const f of FEATURE_UNLOCKS) expect(ruleOf(f.id)).toBe(f.rule);
    const c = decodeSave(readFileSync('tests/fixtures/saves/20h.json', 'utf8'))!;
    expect(c.buildings).toBeUndefined();
    const fresh = newPlayerCompany('h1-040', 0); // the slice itself is the entry's (the core), so a new company has it
    expect(BUILDING_IDS.map(id => buildingLevel(fresh, id))).toEqual([1, 1, 1, 1, 1, 1]);
    expect(nextTask({ ...fresh, gold: 1e9 }, NOW, TODAY, 12).some(t => t.id.startsWith('expand:'))).toBe(false);
  };
  void _heldBeforeLoad;
  it('after the load: the table registers, and the same save is grandfathered and GO offers expansions', async () => {
    await import('../src/v04/engine/buildings');
    setFeature('buildingLevels', true);
    expect(buildingsTable()).not.toBeNull();
    expect(ruleOf('careers')).toEqual({ kind: 'building', building: 'mixer', level: 3 });
    const c = decodeSave(readFileSync('tests/fixtures/saves/20h.json', 'utf8'))!;
    expect(buildingLevel(c, 'blacksmith')).toBeGreaterThanOrEqual(2);
    expect(nextTask({ ...c, gold: 1e15 }, NOW, TODAY, 12).some(t => t.id.startsWith('expand:'))).toBe(true);
  });
  it('main.tsx loads the table before the first render while the switch is on, and only then', () => {
    const main = readFileSync('src/main.tsx', 'utf8');
    expect(main).toMatch(/if \(featureOn\('buildingLevels'\)\) before\.push\(import\('\.\/v04\/engine\/buildings'\)\);/);
    expect(main).toMatch(/Promise\.allSettled\(before\)\.finally\(render\)/);
    // No entry module imports the table statically (the bundle test checks the build; this checks the sources).
    // h1-043: and the callers that came later (S5's ladder gate, the hero roster, E6's walkthrough mark, S7's Town cards).
    for (const f of ['src/v04/engine/unlocks.ts', 'src/v04/engine/save.ts', 'src/v04/engine/newPlayer.ts', 'src/v04/engine/nextTask.ts', 'src/v04/engine/simulate.ts', 'src/v04/ui/V04App.tsx',
      'src/v04/engine/rivalLadderFarm.ts', 'src/v04/engine/siteVisitAgents.ts', 'src/v04/engine/intro/progress.ts', 'src/v04/ui/town/levels.ts'])
      expect(readFileSync(f, 'utf8'), f).not.toMatch(/from '(\.\.?\/)+(engine\/)?buildings'/);
  });
});
