import { describe, expect, it } from 'vitest';
import { CONTENT, validateContent } from '../src/v04/engine/content';
import monsters from '../src/v04/content/monsters.json';
import adventurers from '../src/v04/content/adventurers.json';
import gear from '../src/v04/content/gear.json';
import cards from '../src/v04/content/cards.json';
import company from '../src/v04/content/company.json';
import floors from '../src/v04/content/floors.json';

/** ChatGPT's v0.4 delivery (codex/v04-content-art) must validate and be what the game actually loads. */
describe('ChatGPT v0.4 content delivery', () => {
  const files = { monsters, adventurers, gear, cards, company, floors } as Record<string, unknown>;
  for (const [name, data] of Object.entries(files)) {
    it(`${name}.json passes the content contract`, () => expect(validateContent(name, data)).toEqual([]));
  }
  it('is loaded instead of the placeholders', () => {
    expect(Object.values(CONTENT.source).every(s => s === 'chatgpt')).toBe(true);
  });
  it('has 60 gear items, 20 per slot, each with a unique icon cell', () => {
    expect(CONTENT.gear).toHaveLength(60);
    for (const slot of ['weapon', 'armor', 'trinket']) expect(CONTENT.gear.filter(g => g.slot === slot)).toHaveLength(20);
    expect(new Set(CONTENT.gear.map(g => `${g.icon.sheet}-${g.icon.cell}`)).size).toBe(60);
  });
});
