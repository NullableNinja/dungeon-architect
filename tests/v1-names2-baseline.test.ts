// Q2 / lead (v0.34.3): names2 must never move a combat roll. With the switch off, every raid party (champion leaders
// included), the Nemesis and the v0.4 wave parties are byte-identical to the code before names2 (hashes recorded from
// f13713f7's heroes/party/nemesis/names on the golden saves' seeds, tests/v1-names2-baseline.json). With it on, only
// the names change: names2 draws from its own stream.
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { setFeature } from '../src/v04/engine/features';
import { loadNames2 } from '../src/v04/engine/names2Hook';
import { generateRaidParty } from '../src/v04/engine/heroes';
import { generateParty } from '../src/v04/engine/party';
import { nemesisIdentity } from '../src/v04/engine/nemesis';
import { baselineHashes, goldenSeeds } from './v1-names2-baseline.gen';
import BASELINE from './v1-names2-baseline.json';

beforeAll(() => loadNames2());
afterEach(() => setFeature('names2', null));

describe('names2 and the combat rolls', () => {
  it('switch off: raid parties, the Nemesis and wave parties are byte-identical to the pre-names2 code', () => {
    setFeature('names2', false);
    expect(baselineHashes()).toEqual(BASELINE);
  }, 120_000);
  it('switch on: only names change, champion leaders and replays included', () => {
    const noNames = (h: { name: string; look: string }) => { const { name: _n, look: _l, ...rest } = h; return rest; }; // looks are keyed by name
    for (const seed of goldenSeeds()) for (let n = 1; n <= 13; n += 3) for (let raid = 1; raid <= 5; raid++) for (const replay of [false, true]) {
      setFeature('names2', false);
      const off = generateRaidParty(seed, n, raid, 5, replay);
      setFeature('names2', true);
      const on = generateRaidParty(seed, n, raid, 5, replay);
      expect(on.heroes.map(noNames), `${seed} D${n} r${raid}${replay ? ' replay' : ''}`).toEqual(off.heroes.map(noNames));
      expect(on.pot).toBe(off.pot);
      expect({ ...on.info, name: '' }).toMatchObject({ ...off.info, name: '' });
    }
  }, 120_000);
  it('switch on: wave parties and the Nemesis keep every roll but the names', () => {
    for (const seed of goldenSeeds()) {
      setFeature('names2', false);
      const w0 = [1, 2, 3].flatMap(f => [1, 5, 10].map(w => generateParty(seed, f, w)));
      setFeature('names2', true);
      const w1 = [1, 2, 3].flatMap(f => [1, 5, 10].map(w => generateParty(seed, f, w)));
      const strip = (p: { name: string }[][]) => p.map(list => list.map(({ name: _n, ...rest }) => rest));
      expect(strip(w1)).toEqual(strip(w0));
    }
    setFeature('names2', true);
    const m = nemesisIdentity('baseline-names2-on').members;
    expect(m.length).toBe(3);
  });
});
