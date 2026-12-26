import { afterEach, describe, expect, it } from 'vitest';
import { setFeature } from '../src/v04/engine/features';
import { capFor, capsOn, rankCapped } from '../src/v04/engine/caps';

// Lead ruling (Tommy's playtest, 2026-12-26): with economy v2 on, the caps apply only to a company on the new market.
const old = { rank: 5, dungeons: [{ n: 4 }, { n: 5 }] } as never;
const fresh = { rank: 5, econ: 2, dungeons: [{ n: 4 }, { n: 5 }] } as never;
afterEach(() => { setFeature('caps', null); setFeature('econV2', null); });

describe('caps follow economy v2', () => {
  it('an old save (no econ flag) is never capped when both switches are on', () => {
    setFeature('caps', true); setFeature('econV2', true);
    expect(capsOn(old)).toBe(false);
    expect(rankCapped(old)).toBe(false);
    expect(capFor(old, 'rank')).toBe(Infinity);
  });
  it('a new-market company is capped when both switches are on', () => {
    setFeature('caps', true); setFeature('econV2', true);
    expect(capsOn(fresh)).toBe(true);
    expect(rankCapped(fresh)).toBe(true); // rank 5 at D5: cap max(2, 1+ceil(5/2)) = 4
  });
  it('with economy v2 off, the caps switch alone decides (unchanged)', () => {
    setFeature('caps', true); setFeature('econV2', false);
    expect(capsOn(old)).toBe(true);
  });
});
