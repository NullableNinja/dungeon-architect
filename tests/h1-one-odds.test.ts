// H1 (20261226-claude-h1-016, the lead's ruling "one odds read everywhere"): the statement's forecast, the Defend read
// (and Home's frontier read), the raid HUD at the doors and the advice all show the band of the same whole-raid read.
// @ts-ignore -- Node built-ins for the fixtures; the browser project has no Node types.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { CompanyState } from '../src/v04/engine/company';
import { nextForecast } from '../src/v04/engine/forecast';
import { nextRaidOdds, oddsLevel } from '../src/v04/engine/odds';
import { dismissOutcome, startRaid } from '../src/v04/engine/raid';
import { decodeSave } from '../src/v04/engine/save';
import { previewRaid } from '../src/v04/ui/defend';
import { nextGateRead, oddsN8 } from '../src/v04/ui/raid/odds';

const save = (f: string) => decodeSave(readFileSync(`tests/fixtures/saves/${f}.json`, 'utf8'))!;
/** Tommy's company (the lead's brief): an old save at rank 5, D1-D4 cleared, D5 the frontier, attributes Lv 40-41, 121 crew. */
function tommy(): CompanyState {
  const c = save('8h');
  const dungeons = c.dungeons.filter(d => d.n <= 5).map(d => (d.n === 5 ? { ...d, cleared: false, raidsWon: 0, raidsLost: 0, manager: null } : d));
  const extra = Array.from({ length: 121 - c.monsters.length }, (_, i) => ({ ...c.monsters[i % c.monsters.length]!, uid: `tx:${i}`, gear: {}, keepLoadout: false }));
  return { ...c, rank: 5, gold: 26000, raid: null, lastOutcome: null, attributes: { might: 41, grit: 40, hustle: 41, luck: 40, sorcery: 40 }, monsters: [...c.monsters, ...extra], dungeons, nextUid: c.nextUid + 200 };
}
const N8_LEVEL = { easy: 'favoured', fair: 'even', risky: 'risky', long: 'risky', empty: 'unstaffed' } as const;

describe('one odds read everywhere', () => {
  const cases: [string, CompanyState][] = [['3h', save('3h')], ['8h', save('8h')], ['20h', save('20h')], ['Tommy D5', tommy()]];
  it.each(cases)('%s: forecast, Defend and the HUD at the doors show the band of the whole-raid read', (_name, c0) => {
    const c = c0.lastOutcome ? dismissOutcome(c0) : c0;
    const n = c.dungeons.filter(d => !d.cleared).at(-1)?.n ?? c.dungeons.at(-1)!.n;
    const odds = nextRaidOdds(c, n)!;
    expect(odds).toBeTruthy();
    const band = oddsLevel(odds.win);
    expect(nextForecast(c, n)!.level, 'statement forecast').toBe(band);
    const defend = previewRaid(c, n)!.threat;
    if (defend !== 'unstaffed') expect(defend, 'Defend').toBe(band);
    const read = nextGateRead(startRaid(c, n));
    if (read?.staffed) expect(N8_LEVEL[oddsN8(read).id], 'raid HUD').toBe(band);
  });
  it('Tommy\'s next raid at D5 no longer reads Long odds (the board-blind read said 0%)', () => {
    const c = tommy();
    const odds = nextRaidOdds(c, 5)!;
    expect(odds.win).toBeGreaterThanOrEqual(0.5);
    expect(nextForecast(c, 5)!.label).not.toBe('Long odds');
    expect(previewRaid(c, 5)!.threat).not.toBe('risky');
  });
});
