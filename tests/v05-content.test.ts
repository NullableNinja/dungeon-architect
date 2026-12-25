import { describe, expect, it } from 'vitest';
import { CONTENT05, PLACEHOLDER05, validateContent05 } from '../src/v04/engine/content05';
import { SKILL_IDS, THEME_IDS, TILE_IDS, TRAP_IDS, STATUS_IDS } from '../src/v04/engine/types';

describe('v0.5 content contract', () => {
  it('ships valid placeholders for all six new files', () => {
    for (const name of ['dungeons', 'parties', 'skills', 'board', 'memos', 'heroEvents'] as const) {
      expect(validateContent05(name, PLACEHOLDER05[name]), name).toEqual([]);
    }
  });
  it('covers every fixed id', () => {
    expect(PLACEHOLDER05.dungeons.themes.map(t => t.id).sort()).toEqual([...THEME_IDS].sort());
    expect(PLACEHOLDER05.skills.map(s => s.id).sort()).toEqual([...SKILL_IDS].sort());
    expect(PLACEHOLDER05.board.tiles.map(t => t.id).sort()).toEqual([...TILE_IDS].sort());
    expect(PLACEHOLDER05.board.traps.map(t => t.id).sort()).toEqual([...TRAP_IDS].sort());
    expect(PLACEHOLDER05.board.statuses.map(t => t.id).sort()).toEqual([...STATUS_IDS].sort());
  });
  it('needs a first and a champion story for dungeons 1-3', () => {
    const noChampion = { ...PLACEHOLDER05.parties, story: PLACEHOLDER05.parties.story.filter(s => s.slot !== 'champion') };
    expect(validateContent05('parties', noChampion).join()).toMatch(/champion/);
  });
  it('rejects memos with unknown effects and parties with unknown classes', () => {
    const badMemo = [{ ...PLACEHOLDER05.memos[0]!, choices: [{ label: 'x', effect: 'nuke', value: 3 }, PLACEHOLDER05.memos[0]!.choices[1]] }];
    expect(validateContent05('memos', badMemo).length).toBeGreaterThan(0);
    const badParty = { ...PLACEHOLDER05.parties, story: [{ ...PLACEHOLDER05.parties.story[0]!, members: [{ name: 'X', classId: 'necromancer', personalityId: 'LAZY', line: 'hi' }] }, ...PLACEHOLDER05.parties.story.slice(1)] };
    expect(validateContent05('parties', badParty).length).toBeGreaterThan(0);
  });
  it('loads placeholders when no ChatGPT files exist', () => {
    expect(CONTENT05.dungeons.themes.length).toBe(13); // doc 57: six originals and seven new dungeons
    expect(['chatgpt', 'placeholder']).toContain(CONTENT05.source.parties);
  });
});
