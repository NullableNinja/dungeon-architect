// v1.0 names2 (lead, from Tommy 2026-12-27): the new name pools: schema, counts, lengths, no duplicates, the title rule.
import { describe, expect, it } from 'vitest';
import { CLASS_IDS, MONSTER_IDS } from '../src/v04/engine/types';
import { CONTENT } from '../src/v04/engine/content';
import { CLASSIC_POOL, LOOK_PRESENTATION, NAMES2, parseLookPresentation, PRESENTATIONS, fits, heroName2, monsterName2, speciesPool, titlesFor, type Presentation } from '../src/v04/engine/names2';

const dupes = (list: readonly string[]) => list.filter((x, i) => list.indexOf(x) !== i);
const OLD = { heroFirst: 60, surnames: 6, monster: 300 };

describe('names2 content', () => {
  it('hero first names: about 200, tagged f/m/n about 40/40/20, unique, ≤ 16 characters', () => {
    const h = NAMES2.heroFirst;
    expect(h.length).toBeGreaterThanOrEqual(Math.ceil(OLD.heroFirst * 1.5));
    expect(h.length).toBeGreaterThanOrEqual(190);
    for (const x of h) { expect(PRESENTATIONS).toContain(x.p); expect(x.n.length).toBeGreaterThan(0); expect(x.n.length).toBeLessThanOrEqual(16); }
    expect(dupes(h.map(x => x.n))).toEqual([]);
    const share = (p: Presentation) => h.filter(x => x.p === p).length / h.length;
    expect(share('f')).toBeGreaterThan(0.3); expect(share('m')).toBeGreaterThan(0.3); expect(share('n')).toBeGreaterThan(0.15);
  });
  it('surnames: 15 for every personality, unique, ≤ 16 characters, keeping today’s six', () => {
    for (const p of CONTENT.adventurers.personalities) {
      const list = NAMES2.surnames[p.id]!;
      expect(list.length).toBeGreaterThanOrEqual(15);
      expect(dupes(list)).toEqual([]);
      for (const s of list) expect(s.length).toBeLessThanOrEqual(16);
      for (const old of p.surnames) expect(list).toContain(old);
    }
  });
  it('titles: every class has f, m and neutral options', () => {
    for (const c of CLASS_IDS) for (const p of PRESENTATIONS) {
      expect(NAMES2.titles[c]?.[p]?.length, `${c}.${p}`).toBeGreaterThan(0);
      for (const t of NAMES2.titles[c]![p]) expect(t.length).toBeLessThanOrEqual(16);
    }
  });
  it('monster pools: about 500 names (+50% on 300) in species pools, classic kept, every species mapped, no duplicates within a pool', () => {
    const pools = NAMES2.monsterPools;
    const total = Object.values(pools).reduce((t, l) => t + l.length, 0);
    expect(total + CLASSIC_POOL.length).toBeGreaterThanOrEqual(OLD.monster * 1.5);
    expect(total).toBeGreaterThanOrEqual(400);
    expect(CLASSIC_POOL.length).toBeGreaterThanOrEqual(OLD.monster);
    for (const [pool, list] of Object.entries(pools)) {
      expect(list.length, pool).toBeGreaterThanOrEqual(40);
      expect(dupes(list), pool).toEqual([]);
      for (const n of list) expect(n.length, `${pool}: ${n}`).toBeLessThanOrEqual(16);
    }
    for (const id of MONSTER_IDS) {
      const pool = speciesPool(id);
      expect(pool === 'classic' || pool in pools, `${id} → ${pool}`).toBe(true);
      expect(NAMES2.species[id], `${id} is mapped`).toBeDefined();
    }
  });
  it('epithets: about 60, unique', () => {
    expect(NAMES2.epithets.length).toBeGreaterThanOrEqual(55);
    expect(dupes(NAMES2.epithets)).toEqual([]);
  });
});

describe('names2 picks', () => {
  it('the title always agrees with the name’s tag', () => {
    for (let i = 0; i < 2000; i++) {
      const classId = CLASS_IDS[i % CLASS_IDS.length]!;
      const h = heroName2(`t:${i}`, classId, 'SMUG');
      expect(titlesFor(classId, h.p)).toContain(h.title);
      if (h.p !== 'n') expect(NAMES2.titles[classId]![h.p === 'f' ? 'm' : 'f'].filter(t => !NAMES2.titles[classId]![h.p].includes(t) && !NAMES2.titles[classId]!.n.includes(t))).not.toContain(h.title);
      expect(NAMES2.surnames.SMUG).toContain(h.surname);
    }
  });
  it('a tagged look decides: name and title fit it, every time', () => {
    for (const look of PRESENTATIONS) {
      LOOK_PRESENTATION[`test-${look}`] = look;
      for (let i = 0; i < 600; i++) {
        const classId = CLASS_IDS[i % CLASS_IDS.length]!;
        const h = heroName2(`look:${look}:${i}`, classId, 'LAZY', () => `test-${look}`);
        expect(fits(look, h.p, classId, h.title), `${look}: ${h.full}`).toBe(true);
      }
      delete LOOK_PRESENTATION[`test-${look}`];
    }
    for (const look of PRESENTATIONS) for (const c of CLASS_IDS) {
      for (const t of NAMES2.titles[c]!.n) expect(fits(look, look === 'n' ? 'n' : look, c, t)).toBe(true);
      if (look !== 'n') for (const t of NAMES2.titles[c]![look === 'f' ? 'm' : 'f'].filter(x => !NAMES2.titles[c]![look].includes(x))) expect(fits(look, look, c, t)).toBe(false);
    }
  });
  it('deterministic per key, and monster names come from the species or classic pool (epithets ≤ 20 characters)', () => {
    expect(heroName2('same', 'knight', 'GREEDY')).toEqual(heroName2('same', 'knight', 'GREEDY'));
    expect(monsterName2('slime_intern', 'k')).toBe(monsterName2('slime_intern', 'k'));
    let epithets = 0, classic = 0;
    for (let i = 0; i < 3000; i++) {
      const name = monsterName2('slime_intern', `m:${i}`);
      expect(name.length).toBeLessThanOrEqual(NAMES2.mix.epithetMaxLen);
      const epithet = NAMES2.epithets.find(e => name.endsWith(` ${e}`));
      const base = epithet ? name.slice(0, -epithet.length - 1) : name;
      if (epithet) epithets++;
      if (CLASSIC_POOL.includes(base) && !NAMES2.monsterPools.slime!.includes(base)) classic++;
      expect(NAMES2.monsterPools.slime!.includes(base) || CLASSIC_POOL.includes(base), name).toBe(true);
    }
    expect(epithets / 3000).toBeGreaterThan(0.04); expect(epithets / 3000).toBeLessThan(0.14);
    expect(classic / 3000).toBeGreaterThan(0.12); expect(classic / 3000).toBeLessThan(0.28);
  });
});

describe('A1’s look tags', () => {
  it('reads the { schemaVersion, looks } file and a flat table; ignores anything but f/m/n', () => {
    expect(parseLookPresentation({ schemaVersion: 1, note: 'x', looks: { a: 'f', b: 'm', c: 'n', d: 'x' } })).toEqual({ a: 'f', b: 'm', c: 'n' });
    expect(parseLookPresentation({ a: 'm' })).toEqual({ a: 'm' });
    expect(parseLookPresentation(undefined)).toEqual({});
  });
});

describe('a look keyed by the name (heroes.ts) still ends up agreeing', () => {
  it('when every candidate name brings its own tagged look, the final name and title fit the final look', () => {
    const looks = ['x-f', 'x-m', 'x-n'] as const;
    LOOK_PRESENTATION['x-f'] = 'f'; LOOK_PRESENTATION['x-m'] = 'm'; LOOK_PRESENTATION['x-n'] = 'n';
    const lookOf = (full: string) => looks[[...full].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7) % 3]!;
    for (let i = 0; i < 3000; i++) {
      const classId = CLASS_IDS[i % CLASS_IDS.length]!;
      const h = heroName2(`keyed:${i}`, classId, 'HYPER', lookOf);
      expect(fits(LOOK_PRESENTATION[lookOf(h.full)]!, h.p, classId, h.title), `${h.full} → ${lookOf(h.full)}`).toBe(true);
    }
    for (const l of looks) delete LOOK_PRESENTATION[l];
  });
});
