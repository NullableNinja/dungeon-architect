// H1 fh-h1-039 (M8, K1's walk item 16 via the lead): hiring-board titles never repeat a title already on the roster or
// on the board; when a kind's titles run out, a numeral is added ("Night runner II").
import { describe, expect, it } from 'vitest';
import { ROSTER, TITLES } from './content';
import { newRoster } from './roster';
import { hire, hiringBoard, refreshBoard } from './recruit';
import type { RosterState } from './types';

const titles = (r: RosterState) => [...r.heroes, ...r.monsters].map(u => u.title);
const rich = (seed: string): RosterState => ({ ...newRoster(seed), gold: 1e9 });

describe('hiring-board titles', () => {
  it('no candidate shares a title with the roster or another candidate, over many boards', () => {
    for (const seed of ['a', 'b', 'c']) {
      let r = rich(seed);
      for (let k = 0; k < 60; k++) {
        const b = hiringBoard(r), board = b.map(c => c.title), held = new Set(titles(r));
        expect(new Set(board).size, `${seed}:${k}`).toBe(board.length);
        for (const t of board) expect(held.has(t), `${seed}:${k} ${t}`).toBe(false);
        r = k % 3 === 0 ? hire(r, k % ROSTER.boardSize) : refreshBoard(r);
      }
      // What was hired keeps the board's title, and the roster stays free of repeats.
      expect(new Set(titles(r)).size).toBe(titles(r).length);
    }
  });
  it('when a kind\'s titles are all taken, the next gets a numeral', () => {
    let r = rich('numerals');
    const rogue = TITLES.rogue!;
    r = { ...r, heroes: [...r.heroes, ...rogue.map((t, i) => ({ ...r.heroes[1]!, id: `hx${i}`, classId: 'rogue', title: t }))] };
    for (let k = 0; k < 200; k++) {
      const c = hiringBoard(r).find(x => x.key === 'rogue');
      if (c) { expect(c.title).toMatch(new RegExp(`^(${rogue.join('|')}) (II|III|IV|V)$`)); return; }
      r = refreshBoard(r);
    }
    throw new Error('no rogue on 200 boards');
  });
  it('a hire keeps the title shown, and the other candidates keep theirs', () => {
    const r = rich('stable'), before = hiringBoard(r), after = hire(r, 0);
    const ids = new Set([...r.heroes, ...r.monsters].map(u => u.id)), hired = [...after.heroes, ...after.monsters].find(u => !ids.has(u.id))!;
    expect(hired.title).toBe(before[0]!.title);
    expect(hiringBoard(after).slice(1).map(c => c.title)).toEqual(before.slice(1).map(c => c.title));
  });
});
