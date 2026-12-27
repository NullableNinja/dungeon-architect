// H1 (20261226-claude-h1-020, the lead's perf ruling on h1-016): the odds never block a paint. Q3's A/B and S2's profile:
// the raid HUD replayed 4 whole scratch raids on every raid step (20 h longest task 189–210 ms at 4× CPU), and the loss
// advice ran ~7 odds reads in the statement's first paint (1–1.7 s at 4×).
// @ts-ignore -- Node built-ins for the fixtures; the browser project has no Node types.
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import { getStronger } from '../src/v04/engine/advice';
import { nextRaidOdds, oddsVersion, raidOddsLive, raidOddsStep, setOddsBudget, subscribeOdds } from '../src/v04/engine/odds';
import { dismissOutcome, rollDie, startRaid } from '../src/v04/engine/raid';
import { decodeSave } from '../src/v04/engine/save';
import type { CompanyState } from '../src/v04/engine/company';

const load = (f: string) => decodeSave(readFileSync(`tests/fixtures/saves/${f}.json`, 'utf8'))!;
const frontier = (c: CompanyState) => c.dungeons.filter(d => !d.cleared).at(-1)!.n;
const settled = () => new Promise<void>(resolve => { const off = subscribeOdds(() => { off(); resolve(); }); });
afterEach(() => setOddsBudget(null));

describe('live raid odds', () => {
  it('the read depends on the number of scratch raids (a 1-raid read never answers a 4-raid one)', () => {
    const c = startRaid(dismissOutcome(load('3h')), frontier(load('3h')));
    const one = raidOddsLive(c, 1), four = raidOddsLive(c, 4);
    const fresh = raidOddsLive({ ...startRaid(dismissOutcome(load('3h')), frontier(load('3h'))) }, 4);
    expect(four).toEqual(fresh);
    expect(one).not.toBeUndefined();
  });
  it('the read is kept per fight state: a step that only moves the party reuses it; at the doors it is Defend\'s own read', () => {
    const base = dismissOutcome(load('8h')), n = frontier(base);
    const doors = nextRaidOdds(base, n);
    const started = startRaid(base, n);
    expect(raidOddsStep(started, 0)).toEqual({ odds: doors, pending: false }); // no scratch raid needed at the doors
    const moved = rollDie(started, 0);
    const fightSame = moved.raid!.gatesDone === started.raid!.gatesDone && JSON.stringify(moved.raid!.heroes) === JSON.stringify(started.raid!.heroes);
    expect(fightSame, 'a plain roll changes no fight input here').toBe(true);
    expect(raidOddsStep(moved, 0)).toEqual({ odds: doors, pending: false });
  });
});

describe('a budgeted read is finished in idle time, and equals the full read', () => {
  it('nextRaidOdds: null now, the full read once the odds are in', async () => {
    const c = dismissOutcome(load('20h')), n = frontier(c);
    const full = nextRaidOdds({ ...c, monsters: [...c.monsters] }, n); // own crew objects: no read shared with the next
    setOddsBudget(0);
    const scratch = { ...c, monsters: [...c.monsters] };
    const v = oddsVersion();
    expect(nextRaidOdds(scratch, n)).toBeNull();
    await settled();
    expect(oddsVersion()).toBe(v + 1);
    expect(nextRaidOdds(scratch, n)).toEqual(full);
  });
  it('getStronger after a loss: the cheap order now, the odds order once settled (and never cached unfinished)', async () => {
    const c = load('8h'), n = c.lastOutcome!.dungeon;
    const full = getStronger({ ...c, monsters: [...c.monsters] }, n).map(a => a.title);
    setOddsBudget(0);
    const scratch = { ...c, monsters: [...c.monsters] };
    getStronger(scratch, n);
    for (let i = 0; i < 6; i++) { const t = getStronger(scratch, n).map(a => a.title); if (JSON.stringify(t) === JSON.stringify(full)) break; await settled(); }
    expect(getStronger(scratch, n).map(a => a.title)).toEqual(full);
  }, 60_000);
});
