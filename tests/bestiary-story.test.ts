// @ts-ignore -- Node built-in test fixtures; the browser project has no Node type dependency.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { decodeSave } from '../src/v04/engine/save';
import { backfillStory, markStoryShown, pendingStory, repairStory, rereadable, storyMomentFor, storySoFar } from '../src/v04/engine/bestiary/story';
import content from '../src/v04/engine/bestiary/content.json';

const cleared = (c: CompanyState, n: number): CompanyState => ({
  ...c,
  lastOutcome: { dungeon: n, raidNo: 5, won: true, abandoned: false, partyName: 'x', line: '', gold: 0, souls: 0, xp: 0, items: [], stolenGold: 0, stolenItem: null, cleared: true, newDungeon: n + 1, bones: 0, gems: 0 },
});
const golden = (name: string): CompanyState => decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8')) as CompanyState;

describe('story spine (docs/75 §6)', () => {
  it('maps dungeons to memos in cycle one and minutes after, with a full beat on each top floor', () => {
    expect(storyMomentFor(1)).toEqual({ kind: 'memo', n: 1, theme: 'basement', cycle: 1, floor: 1 });
    expect(storyMomentFor(13)).toMatchObject({ kind: 'memo', theme: 'executive', cycle: 1, floor: 13 });
    expect(storyMomentFor(14)).toMatchObject({ kind: 'minute', theme: 'basement', cycle: 2, floor: 1 });
    expect(storyMomentFor(26)).toMatchObject({ kind: 'memo', theme: 'executive', cycle: 2, floor: 13 });
    expect(storyMomentFor(27)).toMatchObject({ kind: 'minute', cycle: 3, floor: 1 });
    // A pre-doc-57 save: D7 is Basement II, so it is a minute, not the Level B13 memo.
    expect(storyMomentFor(7, 'basement')).toMatchObject({ kind: 'minute', theme: 'basement', cycle: 2, floor: 1 });
  });

  it('has a drafted beat for every cycle-one floor, in theme order', () => {
    const beats = content.story.beats;
    expect(beats.map(b => b.dungeon)).toEqual(Array.from({ length: 13 }, (_, i) => i + 1));
    for (const b of beats) {
      expect(storyMomentFor(b.dungeon).theme).toBe(b.theme);
      expect(b.memo.length).toBeGreaterThanOrEqual(3);
      expect(b.memo.length).toBeLessThanOrEqual(5);
      expect(b.next.length).toBeGreaterThan(0);
    }
  });

  it('is due once, after a first clear, and never on a replay, a loss or a branch office', () => {
    const c = newCompany('story-a');
    expect(pendingStory(c)).toBeNull();
    const after = cleared(c, 1);
    expect(pendingStory(after)).toMatchObject({ kind: 'memo', n: 1 });
    const read = markStoryShown(after, 1);
    expect(pendingStory(read)).toBeNull();
    expect(markStoryShown(read, 1)).toBe(read); // idempotent
    expect(pendingStory({ ...after, lastOutcome: { ...after.lastOutcome!, cleared: false } })).toBeNull();
    expect(pendingStory({ ...after, division: 'north' as CompanyState['division'] })).toBeNull();
  });

  it('keeps the rest of the bestiary slice when it records a beat', () => {
    const c = { ...cleared(newCompany('story-b'), 2), bestiary: { v: 1, seen: { 'monster:goblin_grunt': true } } } as unknown as CompanyState;
    const out = markStoryShown(c, 2) as unknown as { bestiary: { v: number; seen: object; story: { shown: number[] } } };
    expect(out.bestiary.v).toBe(1);
    expect(out.bestiary.seen).toEqual({ 'monster:goblin_grunt': true });
    expect(out.bestiary.story.shown).toEqual([2]);
  });

  it('repairs junk to whole, unique, sorted dungeon numbers', () => {
    expect(repairStory(undefined)).toEqual({ shown: [] });
    expect(repairStory({ shown: [3, 1, 1, -2, 2.5, 'x', NaN, 7] })).toEqual({ shown: [1, 3, 7] });
    expect(repairStory({ shown: 'nope' })).toEqual({ shown: [] });
  });

  it('backfills a veteran save so no old memo ambushes them, and keeps every clear rereadable', () => {
    for (const name of ['fresh', '1h', '3h', '8h', '20h']) {
      const c = golden(name);
      const clearedNs = c.dungeons.filter(d => d.cleared).map(d => d.n);
      expect(backfillStory(c).shown).toEqual(clearedNs);
      expect(storySoFar(c).map(m => m.n)).toEqual(clearedNs);
      for (const d of c.dungeons.filter(x => x.cleared)) expect(rereadable(c, d.theme).map(m => m.n)).toContain(d.n);
    }
  });
});

describe('the Nemesis mid-raid aside rotates (v1 W7 line-pool rule)', () => {
  it('walks six lines as raids against it accumulate, with no repeat in a row of six', async () => {
    const { nemesisLines } = await import('../src/v04/engine/nemesis');
    const lines = Array.from({ length: 6 }, (_, k) => nemesisLines({ seed: 'n-1', nemesis: { met: 1, at: 3, beaten: 0, escaped: k } }, true).midLine);
    expect(new Set(lines).size).toBe(6);
    expect(nemesisLines({ seed: 'n-1' }, false).midLine).toContain('noting the boss room');
    for (const l of lines) { expect(l).not.toMatch(/!/); expect(l.toLowerCase()).not.toContain('bones'); }
  });
});
