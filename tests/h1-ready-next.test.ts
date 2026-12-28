// H1 (20261227-claude-h1-047, Q2-084, the lead): the "Ready for the next dungeon" read no longer moves the cleared
// dungeon's crew in (a cleared dungeon keeps it under its supervisor, h1-045). It reads the next dungeon with its own
// crew, the break room, and the hires affordable right now. Before, it predicted with the Basement's team moved in;
// players then raided with fresh hires and won the first raid 45% of the time (Q2's G3 wants ≥ 85%).
import { describe, expect, it } from 'vitest';
import { newPlayerCompany } from '../src/v04/engine/newPlayer';
import { playRaid } from '../src/v04/engine/simulate';
import { dismissOutcome } from '../src/v04/engine/raid';
import { getStronger } from '../src/v04/engine/advice';
import { setFeature } from '../src/v04/engine/features';
import { stationedIn } from '../src/v04/engine/dungeon';
import { readyForNext, scratchRead } from '../src/v04/engine/progression';
import { hirePrice } from '../src/v04/engine/actions';
import { relocateTeam } from '../src/v04/engine/staffing';
import type { CompanyState } from '../src/v04/engine/company';

function d1Clear(): CompanyState {
  setFeature('intro', false);
  try {
    let c = newPlayerCompany('h1-clear');
    for (let k = 0; k < 40 && !c.dungeons[0]!.cleared; k++) { const r = playRaid(c, 1); c = dismissOutcome(r.company); if (!r.won) { const t = getStronger(c, 1)[0]; if (t && t.kind !== 'replay') c = t.apply(c); } }
    return c;
  } finally { setFeature('intro', null); }
}

describe('Ready for the next dungeon reads it as the player will staff it', () => {
  const c = d1Clear();
  it('the D1-clear save: the Basement staffed, Dungeon 2 empty, and no hire affordable at 0 gold', () => {
    expect(c.dungeons[0]!.cleared).toBe(true);
    expect(stationedIn(c.dungeons[1]!)).toHaveLength(0);
    expect(hirePrice({ ...c, gold: 0 })).toBeGreaterThan(0); // no free hire left: "no new hires" really means none
  });
  it('with the Basement crew left in place and no hires: not Ready (an empty Dungeon 2 reads 0)', () => {
    const poor: CompanyState = { ...c, gold: 0 };
    expect(scratchRead(poor, 2)).toBe(0);
    const r = readyForNext(poor);
    expect(r.ready).toBe(false);
    expect(r.reason).toBe('building');
  });
  it('the read never moves the cleared crew: the Basement\'s posts are what they were', () => {
    // scratchRead works on a copy; this checks the input is untouched and the read does not rely on the Basement team.
    const poor: CompanyState = { ...c, gold: 0 };
    const before = JSON.stringify(poor.dungeons[0]);
    scratchRead(poor, 2);
    expect(JSON.stringify(poor.dungeons[0])).toBe(before);
  });
  it('affordable hires count: with gold, Dungeon 2 reads above 0 (fresh Lv 3 hires, still not Ready)', () => {
    const rich: CompanyState = { ...c, gold: 1e9 };
    // 12 hires fill every Dungeon 2 desk at the recruits' level; against the Basement crew's Lv 4–8 they read ~6%, so
    // Ready honestly waits for the new crew to grow (the old read moved the Basement team in and said 100%).
    expect(scratchRead(rich, 2)).toBeGreaterThan(0);
    expect(readyForNext(rich).ready).toBe(false);
  });
  it('once Dungeon 2 has a crew that can win posted there: Ready (it reads the crew Dungeon 2 really has)', () => {
    // A strong crew moved in by hand (the manual move stays) stands in for a Dungeon 2 crew that has grown.
    const staffed = relocateTeam({ ...c, gold: 0 }, 1, 2, 0);
    expect(stationedIn(staffed.dungeons[1]!).length).toBeGreaterThan(0);
    const r = readyForNext(staffed);
    expect(r.ready, `read ${r.read}`).toBe(true);
  });
});
