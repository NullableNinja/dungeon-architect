// E2/E2b · a first Overtime run feels like a win (DEMO-2, 2026-12-26: three D13 monsters lost floor 1 at once and banked
// 0). Floor 1 is never above the posted crew's level (`floorFrom`), and a run that holds nothing banks a floor-1
// consolation. Probe on the golden saves: the three strongest monsters, one per boss room, as a player would post them.
// @ts-ignore -- Node built-in test fixtures; the browser project has no Node type dependency.
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { CompanyState } from '../src/v04/engine/company';
import { decodeSave } from '../src/v04/engine/save';
import { setFeature } from '../src/v04/engine/features';
import type { Post } from '../src/v04/engine/dungeon';
import { openEndless, postToEndless, tierOf } from '../src/v04/engine/endless';
import { ENDLESS_RUN, autoPick, clockIn, floorFrom, playFloor, runInProgress, runOf } from '../src/v04/engine/endless/run';
import { floorPay } from '../src/v04/engine/endless/runPay';
import { farmOf, withFarm } from '../src/v04/engine/endless/runSource';
import { monsterPowerOf } from '../src/v04/engine/staffing';

beforeAll(() => setFeature('endless', true));
afterAll(() => setFeature('endless', null));
const BOSSES: Post[] = [{ kind: 'boss', gate: 'mini' }, { kind: 'boss', gate: 'mid' }, { kind: 'boss', gate: 'final' }];
function firstRun(name: string, pick: (c: CompanyState) => string[]) {
  let c: CompanyState = openEndless({ ...decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8')), raid: null, lastOutcome: null }, 0);
  pick(c).forEach((uid, i) => { c = postToEndless(c, uid, BOSSES[i % 3]!); });
  c = clockIn(c, 0);
  const start = c;
  for (let g = 0; g < 80 && runInProgress(c); g++) c = playFloor(autoPick(c));
  return { start, end: c, summary: farmOf(c)!.summary! };
}
const strongest = (n: number) => (c: CompanyState) => [...c.monsters].sort((a, b) => monsterPowerOf(c, b) - monsterPowerOf(c, a) || a.uid.localeCompare(b.uid)).slice(0, n).map(m => m.uid);

describe('a first run is a climb, not a wall', () => {
  for (const name of ['8h', '20h', 'v022-40h']) {
    it(`${name}: the three strongest monsters hold floor 1 and bank gold`, () => {
      const { summary, start } = firstRun(name, strongest(3));
      expect(summary.held).toBeGreaterThanOrEqual(3);
      expect(summary.paid.gold).toBeGreaterThan(0);
      expect(floorFrom(start, runOf(start)!)).toBeLessThanOrEqual(Math.max(1, tierOf(start) - ENDLESS_RUN.dungeonsBack));
    });
  }
  it('floor 1 is never above the crew: a low-level crew meets a low-level party', () => {
    const { start } = firstRun('20h', c => [[...c.monsters].sort((a, b) => a.level - b.level)[0]!.uid]);
    const lv = start.monsters.find(m => m.uid === runOf(start)!.crew[0])!.level;
    expect(1 + 4 * (floorFrom(start, runOf(start)!) - 1)).toBeLessThanOrEqual(Math.max(1, lv));
  });
});

describe('a run that holds nothing still pays', () => {
  it('a lost floor 1 banks the consolation: half floor 1’s gold and its souls', () => {
    // Force the loss: the run's crew starts floor 1 already down, so the party walks out.
    let c: CompanyState = openEndless({ ...decodeSave(readFileSync('tests/fixtures/saves/20h.json', 'utf8')), raid: null, lastOutcome: null }, 0);
    const uid = strongest(1)(c)[0]!;
    c = clockIn(postToEndless(c, uid, BOSSES[2]!), 0);
    c = withFarm(c, { ...farmOf(c)!, run: { ...runOf(c)!, crewHp: { [uid]: 0 } } });
    const goldBefore = c.gold;
    c = playFloor(autoPick(c));
    const summary = farmOf(c)!.summary!;
    const pay = floorPay(summary.tier, 1);
    expect(summary.held).toBe(0);
    expect(summary.paid.gold).toBe(Math.round((pay.gold * ENDLESS_RUN.consolationPct) / 100));
    expect(summary.paid.souls).toBe(pay.souls);
    expect(c.gold).toBe(goldBefore + summary.paid.gold);
    expect(farmOf(c)!.run!.last!.consolation).toBe(true);
  });
});
