// S5 for S7: Competitor Analysis's status as an entry-light leaf (ui/hq/competitorStatus.ts) for the Town's Tavern card.
// It must stay light (no ladder engine, no Site Visit agents or Farm) and agree with the full read in competitor.ts.
// @ts-ignore -- Node built-ins for reading the source
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import type { CompanyState } from '../src/v04/engine/company';
import { setFeature } from '../src/v04/engine/features';
import { LADDER, nextLadderLevel } from '../src/v04/engine/rivalLadder';
import { decodeSave } from '../src/v04/engine/save';
import * as full from '../src/v04/ui/hq/competitor';
import { LADDER_TOP, competitorStatus, ladderCard } from '../src/v04/ui/hq/competitorStatus';

const load = (name: string): CompanyState => decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8'));
afterEach(() => setFeature('rivalLadder', false));

describe('competitorStatus.ts (the Town card\'s leaf)', () => {
  it('imports nothing heavy: no rivalLadder, siteVisitAgents, siteVisitCore or rivalLadderFarm', () => {
    const imports = readFileSync('src/v04/ui/hq/competitorStatus.ts', 'utf8').split('\n').filter((l: string) => l.startsWith('import')).join('\n');
    for (const heavy of ['/rivalLadder', '/siteVisitAgents', '/siteVisitCore', '/rivalLadderFarm', "/siteVisit'", './competitor\'']) expect(imports, heavy).not.toContain(heavy);
  });
  it('is the same status competitor.ts re-exports', () => {
    expect(full.competitorStatus).toBe(competitorStatus);
    for (const name of ['fresh', 'v022-40h', 'v022-visit-roll', 'v022-visit-over']) expect(competitorStatus(load(name), Date.now()).stage, name).toBeTruthy();
  });
  it('ladderCard: null while the switch is off; else the level "Run Level N" plays and the farmed level', () => {
    const c = load('v022-40h');
    expect(ladderCard(c)).toBeNull();
    setFeature('rivalLadder', true);
    expect(LADDER_TOP).toBe(LADDER.top);
    for (const current of [undefined, 1, 7, 5000, NaN]) {
      const x = { ...c, rivalLadder: current === undefined ? undefined : { best: 3, current, farm: { level: 2, since: 0 } } } as CompanyState;
      expect(ladderCard(x)!.next, String(current)).toBe(nextLadderLevel(x));
      expect(ladderCard(x)!.farming).toBe(current === undefined ? null : 2);
    }
  });
});
