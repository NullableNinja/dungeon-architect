// docs/92 (building levels) in the Dungeon 1 walkthrough: the first expansion (Blacksmith Lv 2 at the D1 clear, "The Forge
// is open") is taught by one coach mark on GO, whose top row is H1's expansion; and the Tavern's b11 mark waits while the
// acts keep the Tavern closed (C3).
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { CompanyState } from '../src/v04/engine/company';
import { newPlayerCompany } from '../src/v04/engine/newPlayer';
import { setFeature } from '../src/v04/engine/features';
import { BEAT_CARDS, COACH_LINE_MAX, coachMark, dueCoaches, introBeat } from '../src/v04/engine/intro';
import { buildingLevel, nextBuildingLevel, startBuildingUpgrade } from '../src/v04/engine/buildings';
import { introSelectors } from '../src/v04/ui/intro/api';
import '../src/v04/engine/intro/postClear'; // E6: the post-clear marks (lazy in the app, with IntroLayer)

/** A walkthrough company at b11: Dungeon 1 cleared, its clear card and story memo closed, with `gold`. */
const atB11 = (gold: number): CompanyState => {
  const c = newPlayerCompany('intro-forge');
  return {
    ...c, gold,
    // the post-clear sequence done: Pip runs the Basement (permanent); no empty Dungeon 2 waiting
    dungeons: c.dungeons.map(d => (d.n === 1 ? { ...d, cleared: true, manager: { level: 1 } } : d)),
    intro: { ...c.intro!, beat: 'b11', marks: [BEAT_CARDS.clear, BEAT_CARDS.story, 'b9.supervisor'] },
  };
};
const due = (c: CompanyState) => dueCoaches(c).map(m => m.id);

beforeEach(() => { setFeature('intro', true); });
afterEach(() => { setFeature('intro', null); setFeature('buildingLevels', null); setFeature('acts', null); });

describe('the first expansion (docs/92)', () => {
  it('the mark is one short line on GO', () => {
    const m = coachMark('b11.forge')!;
    expect(m).toMatchObject({ beat: 'b11', target: 'go-bar', closeOn: 'target', waits: true });
    expect(m.line.length).toBeLessThanOrEqual(COACH_LINE_MAX);
    expect(m.line).toMatch(/The Forge is open/);
    // only GO's Blacksmith expansion row answers it, never another GO task
    expect(introSelectors('go-bar')).toEqual(['[data-intro="go-bar"]', 'nav.k-gobar .k-gobar-go[data-go="expand:blacksmith"]']);
  });
  it('building levels off: never shown', () => {
    setFeature('buildingLevels', false);
    const c = atB11(10_000);
    expect(introBeat(c)).toBe('b11');
    expect(due(c)).not.toContain('b11.forge');
  });
  it('on: shown at b11 while the Blacksmith is Lv 1 and Lv 2 is affordable; gone once it is Lv 2', () => {
    setFeature('buildingLevels', true);
    const cost = nextBuildingLevel(atB11(0), 'blacksmith')!.cost;
    expect(due(atB11(cost - 1))).not.toContain('b11.forge'); // not affordable yet: GO cannot offer it
    const c = atB11(cost + 500);
    expect(due(c)).toContain('b11.forge');
    const up = startBuildingUpgrade(c, 'blacksmith', 0); // Lv 2 is instant
    expect(buildingLevel(up, 'blacksmith')).toBe(2);
    expect(due(up)).not.toContain('b11.forge');
  });
  it('not before the clear', () => {
    setFeature('buildingLevels', true);
    const c = { ...atB11(10_000), dungeons: newPlayerCompany('intro-forge').dungeons, intro: { beat: 'b8' as const } };
    expect(due(c)).not.toContain('b11.forge');
  });
});

describe('the Tavern mark and the acts (C3)', () => {
  it('Act 1 keeps the Tavern closed, so its mark waits; without the acts it shows at b11', () => {
    setFeature('buildingLevels', false);
    setFeature('acts', true);
    const c = { ...atB11(0), acts: { act: 1 as const, seen: [] } };
    expect(due(c)).not.toContain('b11.heroes');
    expect(due({ ...c, acts: { act: 2 as const, seen: [] } })).toContain('b11.heroes');
    setFeature('acts', false);
    expect(due(c)).toContain('b11.heroes');
  });
});
