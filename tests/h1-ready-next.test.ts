// H1 (20261227-claude-h1-047, Q2-084; h1-050 best forward, Q2-087): the "Ready for the next dungeon" read no longer moves the cleared
// dungeon's crew in (a cleared dungeon keeps it under its supervisor, h1-045). It reads the next dungeon with its own
// crew, the break room, and the hires affordable right now. Before, it predicted with the Basement's team moved in;
// players then raided with fresh hires and won the first raid 45% of the time (Q2's G3 wants ≥ 85%).
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { newPlayerCompany } from '../src/v04/engine/newPlayer';
import { playRaid } from '../src/v04/engine/simulate';
import { dismissOutcome } from '../src/v04/engine/raid';
import { getStronger } from '../src/v04/engine/advice';
import { FEATURE_DEFAULTS, featureOn, setFeature } from '../src/v04/engine/features';
import { stationedIn } from '../src/v04/engine/dungeon';
import { readyForNext, scratchRead } from '../src/v04/engine/progression';
import { hirePrice } from '../src/v04/engine/actions';
import { relocateTeam } from '../src/v04/engine/staffing';
import type { CompanyState } from '../src/v04/engine/company';

function d1Clear(): CompanyState {
  // The fixture is the same save whatever the live default: played to the clear with flatHires pinned off (h1-058).
  const was = featureOn('flatHires'); // restored after: a describe's own pin must survive the fixture
  setFeature('intro', false); setFeature('flatHires', false);
  try {
    let c = newPlayerCompany('h1-clear');
    for (let k = 0; k < 40 && !c.dungeons[0]!.cleared; k++) { const r = playRaid(c, 1); c = dismissOutcome(r.company); if (!r.won) { const t = getStronger(c, 1)[0]; if (t && t.kind !== 'replay') c = t.apply(c); } }
    return c;
  } finally { setFeature('intro', null); setFeature('flatHires', was === FEATURE_DEFAULTS.flatHires ? null : was); }
}

describe('Ready for the next dungeon reads it as the player will staff it', () => {
  // h1-047's reads are the switch-off (paid-hire) flow: pinned off, so they hold once flatHires ships live (h1-058). The
  // best-forward case below turns it on itself.
  beforeEach(() => setFeature('flatHires', false));
  afterEach(() => setFeature('flatHires', null));
  const c = d1Clear();
  it('the D1-clear save: the Basement staffed, Dungeon 2 empty, and no hire affordable at 0 gold', () => {
    expect(c.dungeons[0]!.cleared).toBe(true);
    expect(stationedIn(c.dungeons[1]!)).toHaveLength(0);
    expect(hirePrice({ ...c, gold: 0 })).toBeGreaterThan(0); // no free hire left: "no new hires" really means none
  });
  // flatHires off (today): the read never moves the cleared crew (h1-047).
  it('with the Basement crew left in place and no hires: not Ready (an empty Dungeon 2 reads 0)', () => {
    const poor: CompanyState = { ...c, gold: 0 };
    expect(scratchRead(poor, 2)).toBe(0);
    expect(readyForNext(poor).ready).toBe(false);
  });
  it('the read never changes the company: the Basement\'s posts are what they were', () => {
    const poor: CompanyState = { ...c, gold: 0 };
    const before = JSON.stringify(poor.dungeons);
    scratchRead(poor, 2);
    expect(JSON.stringify(poor.dungeons)).toBe(before);
  });
  it('affordable hires count: with gold, Dungeon 2 reads above 0 (fresh hires, still not Ready)', () => {
    const rich: CompanyState = { ...c, gold: 1e9 };
    expect(scratchRead(rich, 2)).toBeGreaterThan(0);
    expect(readyForNext(rich).ready).toBe(false);
  });
  // h1-050/h1-051 (Q2-087, "best forward", behind flatHires): the read brings the company's stars in, as GO will.
  it('flatHires on: read best forward, the D1-clear company is Ready for Dungeon 2 (even at 0 gold)', () => {
    setFeature('flatHires', true);
    try {
      const poor: CompanyState = { ...c, gold: 0 };
      expect(scratchRead(poor, 2)).toBeGreaterThan(0.6);
      expect(readyForNext(poor).ready).toBe(true);
      const weakest = [...c.monsters].sort((a, b) => a.level - b.level)[0]!;
      const weak: CompanyState = { ...c, gold: 0, monsters: [weakest], dungeons: c.dungeons.map(d => ({ ...d, bosses: { final: [], mid: [], mini: [] }, rooms: Object.fromEntries(Object.keys(d.rooms).map(k => [k, []])) })) };
      expect(readyForNext(weak).ready).toBe(false);
    } finally { setFeature('flatHires', null); }
  });
  it('once Dungeon 2 has a crew that can win posted there: Ready (it reads the crew Dungeon 2 really has)', () => {
    // A strong crew moved in by hand (the manual move stays) stands in for a Dungeon 2 crew that has grown.
    const staffed = relocateTeam({ ...c, gold: 0 }, 1, 2, 0);
    expect(stationedIn(staffed.dungeons[1]!).length).toBeGreaterThan(0);
    const r = readyForNext(staffed);
    expect(r.ready, `read ${r.read}`).toBe(true);
  });
});
