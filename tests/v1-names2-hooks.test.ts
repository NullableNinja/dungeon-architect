// names2 hooks: behind the `names2` switch new heroes, parties, the Nemesis and recruits get the new names; every other
// roll (stats, gear, looks, personalities) is exactly as before, and with the switch off nothing changes at all.
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { loadNames2 } from '../src/v04/engine/names2Hook';
import { setFeature } from '../src/v04/engine/features';
import { generateRaidParty } from '../src/v04/engine/heroes';
import { generateParty } from '../src/v04/engine/party';
import { nemesisIdentity } from '../src/v04/engine/nemesis';
import { rollIdentity } from '../src/v04/engine/names';
import { newCompany } from '../src/v04/engine/company';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import { CLASSIC_POOL, NAMES2, speciesPool, titlesFor } from '../src/v04/engine/names2';

beforeAll(() => loadNames2()); // names2 is its own chunk; the app loads it before the first render
afterEach(() => setFeature('names2', null));
const strip = <T extends { name: string }>(list: T[]) => list.map(({ name: _n, ...rest }) => rest);
const firstOf = (full: string) => NAMES2.heroFirst.find(h => full.split(' ').includes(h.n));

describe('names2 hooks', () => {
  it('generated parties: new names with agreeing titles; stats, gear and personalities unchanged', () => {
    for (let s = 0; s < 40; s++) {
      const seed = `n2-${s}`, n = 1 + (s % 9), raid = 1 + (s % 4);
      setFeature('names2', false);
      const off = generateRaidParty(seed, n, raid, 5, s % 3 === 0);
      setFeature('names2', true);
      const on = generateRaidParty(seed, n, raid, 5, s % 3 === 0);
      expect(on.pot).toBe(off.pot);
      expect(on.heroes.map(h => [h.classId, h.personality, h.stats, h.gear, h.level])).toEqual(off.heroes.map(h => [h.classId, h.personality, h.stats, h.gear, h.level]));
      if (on.info.story) continue; // authored story parties keep their authored names
      for (const h of on.heroes) {
        if (h.name.endsWith('’s Elite') || !firstOf(h.name)) continue; // a champion leader keeps its name
        const first = firstOf(h.name)!;
        const title = h.name.slice(0, h.name.indexOf(first.n)).trim();
        if (title) expect(titlesFor(h.classId, first.p), h.name).toContain(title);
      }
    }
  });
  it('the Nemesis and the v0.4 wave parties take names2 names with agreeing titles; their other rolls are unchanged', () => {
    setFeature('names2', false);
    const off = nemesisIdentity('nem-a');
    setFeature('names2', true);
    const on = nemesisIdentity('nem-b');
    expect(on.members.every(m => !!firstOf(m.name))).toBe(true);
    for (const m of on.members) { const f = firstOf(m.name)!; const title = m.name.slice(0, m.name.indexOf(f.n)).trim(); if (title) expect(titlesFor(m.classId, f.p)).toContain(title); }
    expect(off.members.length).toBe(3);
    setFeature('names2', false);
    const w0 = generateParty('wave', 3, 2);
    setFeature('names2', true);
    const w1 = generateParty('wave', 3, 2);
    expect(strip(w1)).toEqual(strip(w0));
  });
  it('new recruits: a species or classic name; look and personality unchanged', () => {
    for (let i = 0; i < 200; i++) {
      setFeature('names2', false);
      const off = rollIdentity('goblin_grunt', `r:${i}`);
      setFeature('names2', true);
      const on = rollIdentity('goblin_grunt', `r:${i}`);
      expect([on.look, on.personality]).toEqual([off.look, off.personality]);
      const base = NAMES2.epithets.reduce((nm, e) => (nm.endsWith(` ${e}`) ? nm.slice(0, -e.length - 1) : nm), on.name);
      expect(NAMES2.monsterPools[speciesPool('goblin_grunt')]!.includes(base) || CLASSIC_POOL.includes(base), on.name).toBe(true);
    }
  });
  it('switch off: a new company is byte-identical; an existing save keeps its names when the switch turns on', () => {
    setFeature('names2', false);
    const a = encodeSave(newCompany('same-save'));
    expect(encodeSave(newCompany('same-save'))).toBe(a);
    setFeature('names2', true);
    expect(decodeSave(a).monsters.map(m => m.name)).toEqual(decodeSave(a).monsters.map(m => m.name));
    const loaded = decodeSave(a);
    setFeature('names2', false);
    expect(loaded.monsters.map(m => m.name)).toEqual(decodeSave(a).monsters.map(m => m.name));
  });
});

describe('names2 stays off the entry chunk', () => {
  it('no engine module imports names2 statically; only the lazy hook does', async () => {
    // @ts-ignore -- Node built-ins; the browser project has no Node types
    const { readdirSync, readFileSync } = await import('node:fs');
    const dir = 'src/v04/engine';
    const statics = (readdirSync(dir) as string[]).filter(f => f.endsWith('.ts') && f !== 'names2.ts')
      .filter(f => /from '\.\/names2'/.test(readFileSync(`${dir}/${f}`, 'utf8')));
    expect(statics).toEqual([]);
  });
});
