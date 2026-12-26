// H1, Q1-015 (20261226-claude-h1-005): "New Title: Associate" popped on a Vice President's 20h save. Associate is also the
// company's rank-2 title, so it read as a demotion, and it was a first-time card long after careers were in use.
// @ts-ignore -- Node built-in fixture read; the browser project has no Node types.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../src/v04/engine/content';
import { decodeSave } from '../src/v04/engine/save';
import { EXPLAINERS } from '../src/v04/ui/help/handbookCore';
import { explainerDue } from '../src/v04/ui/help/seen';

describe('Q1-015: the careers card', () => {
  it('its title says careers, not a bare title name that reads as the company rank', () => {
    expect(EXPLAINERS.careers.title).not.toMatch(/associate|new title/i);
    expect(EXPLAINERS.careers.title).toMatch(/career/i);
    for (const rank of CONTENT.company.ranks) expect(EXPLAINERS.careers.title).not.toContain(rank.title);
  });
  it('a save whose monsters already follow career paths never gets the first-time card', () => {
    const c = decodeSave(readFileSync('tests/fixtures/saves/20h.json', 'utf8'))!;
    expect(c.monsters.some(m => m.career)).toBe(true);
    expect(explainerDue(c, 'careers')).toBe(false);
    // Without any path picked, a monster at Associate level still brings the card.
    const fresh = { ...c, monsters: c.monsters.map(m => { const { career: _c, ...rest } = m; return rest; }) };
    expect(explainerDue(fresh, 'careers')).toBe(true);
  });
});
