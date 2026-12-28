import { describe, expect, it } from 'vitest';
import { GOLD_OUT, hireAt, simulatePacing } from '../src/v04/engine/simulate';
import { newCompany } from '../src/v04/engine/company';
import { hireCostFor } from '../src/v04/engine/roster';
import { tavernRarities } from '../src/v04/engine/actions';
import { oldPrices } from './fixtures/oldPrices'; // S3: flatHires is live

/** Recruiting-economy study (docs/36): the simulator's policy hooks are off by default and change nothing when empty. */
describe('simulator policy hooks', () => {
  it('an empty policy plays exactly like the shipped policy player', () => {
    const a = simulatePacing('hooks-a', 0.75);
    const b = simulatePacing('hooks-a', 0.75, { policy: {} });
    expect(b.raids).toBe(a.raids);
    expect(b.company.gold).toBe(a.company.gold);
    expect(b.company.monsters.map(m => m.uid)).toEqual(a.company.monsters.map(m => m.uid));
  });
  it('books Merger fees as their own sink and lets onBook see every amount', () => {
    expect(GOLD_OUT).toContain('merge');
    let seen = 0;
    simulatePacing('hooks-b', 0.25, { policy: { onBook: (_k, amount) => { seen += Math.abs(amount); } } });
    expect(seen).toBeGreaterThan(0);
  });
  it('hireAt charges the policy price and otherwise hires as the engine does', () => {
    oldPrices(); // the old price ladder: flatHires off for this test
    let c = newCompany('hooks-c', 0);
    while (c.monsters.length < 6) c = hireAt({ ...c, gold: 1e6 }, 0); // past the free hires
    c = { ...c, gold: 1000 };
    const engine = hireCostFor(c, c.tavern.candidates[0]!, tavernRarities(c)[0]);
    expect(engine).toBeGreaterThan(0);
    const cheap = hireAt(c, 0, 1);
    expect(cheap.gold).toBe(999);
    expect(cheap.monsters.length).toBe(c.monsters.length + 1);
    expect(hireAt(c, 0).gold).toBe(1000 - engine);
    expect(() => hireAt({ ...c, gold: 0 }, 0, 5)).toThrow();
  });
});
