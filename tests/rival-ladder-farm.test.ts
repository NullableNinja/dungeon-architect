// @ts-ignore -- Node built-in test fixtures; the browser project has no Node type dependency.
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { decodeSave, encodeSave } from '../src/v04/engine/save'; // first: the engine's import order
import type { CompanyState } from '../src/v04/engine/company';
import { setFeature } from '../src/v04/engine/features';
import { FARM, farmAway, farmHours, farmOnOpen, farmPay, setFarm } from '../src/v04/engine/rivalLadderFarm';
import { ladderAutoAllowed, ladderGold, ladderIntel } from '../src/v04/engine/rivalLadderGold';
import { awaySummary } from '../src/v04/engine/away';

const H = 3_600_000;
beforeEach(() => { setFeature('rivalLadder', true); });
afterEach(() => { setFeature('rivalLadder', null); });
/** The 20 h golden save (supervisors running) with a ladder cleared to `best`. */
const veteran = (best: number): CompanyState => {
  const c = decodeSave(readFileSync('tests/fixtures/saves/20h.json', 'utf8') as string);
  return { ...c, lastActive: 0, rivalLadder: { best, current: best + 1 }, siteVisits: { vouchers: 0, nextAt: null, started: 0, filed: 0, chapters: 1, best: {}, agents: {}, intel: 0, intelPoints: 0 } };
};

describe('rival ladder: Auto only after a clear', () => {
  it('a level at or below best may run on Auto; the frontier (a new best) is played by hand', () => {
    const c = veteran(12);
    expect(ladderAutoAllowed(c, 12)).toBe(true);
    expect(ladderAutoAllowed(c, 1)).toBe(true);
    expect(ladderAutoAllowed(c, 13)).toBe(false);
    expect(ladderAutoAllowed({}, 1)).toBe(false);
  });
});

describe('rival ladder: Farm mode', () => {
  it('farms only a cleared level, and stops on null', () => {
    expect(() => setFarm(veteran(0), 1, 0)).toThrow(/Clear a ladder level first/);
    expect(() => setFarm(veteran(5), 6, 0)).toThrow(/1–5/);
    const on = setFarm(veteran(5), 3, 1000);
    expect(on.rivalLadder?.farm).toEqual({ level: 3, since: 1000 });
    expect(setFarm(on, null, 0).rivalLadder?.farm).toBeUndefined();
  });
  it('pays a trip every 10 min while away, capped at 8 h, gold never above the supervisors over the same absence', () => {
    const c = setFarm(veteran(30), 30, 0);
    for (const hours of [0.5, 2, 8, 30]) {
      const now = hours * H;
      const p = farmPay(c, now);
      expect(p.hours).toBe(Math.min(FARM.maxHours, hours));
      expect(p.trips).toBe(Math.floor(p.hours * FARM.tripsPerHour + 1e-9));
      expect(p.gold).toBeLessThanOrEqual(awaySummary(c, now).gold);
      expect(p.gold).toBeLessThanOrEqual(p.trips * ladderGold(c.dungeons.filter(d => !d.cleared).at(-1)?.n ?? c.dungeons.at(-1)!.n, 30));
      expect(p.intel).toBe(p.trips * ladderIntel(30));
    }
  });
  it('the absence counts from the later of the farm clock and the last action; playing earns nothing extra', () => {
    const c = { ...setFarm(veteran(10), 10, 0), lastActive: 3 * H };
    expect(farmHours(c, 4 * H)).toBe(1);
    expect(farmHours(c, 2 * H)).toBe(0);
  });
  it('the credit pays the wallet and the Intel, records farmLast, and restarts the clock (no double pay)', () => {
    const c = setFarm(veteran(20), 20, 0);
    const now = 3 * H;
    const p = farmPay(c, now);
    const out = farmAway(c, now);
    expect(out.company.gold).toBe(c.gold + p.gold);
    expect(out.company.siteVisits!.intelPoints).toBe(p.intel);
    expect(out.company.rivalLadder?.farm?.since).toBe(now);
    expect(out.company.rivalLadder?.farmLast).toEqual({ at: now, hours: 3, trips: 18, gold: p.gold, intel: p.intel });
    expect(farmAway(out.company, now).trips).toBe(0);
  });
  it('on open (V04App, lazily): the pay measured on the save as loaded is credited onto the company as it is now', () => {
    const loaded = setFarm(veteran(20), 20, 0);
    const now = 3 * H;
    const p = farmPay(loaded, now);
    // By the time the lazy module arrives the open has stamped the player present (no absence left) and play may have moved on.
    const cur = { ...loaded, lastActive: now, gold: loaded.gold + 5 };
    expect(farmPay(cur, now).trips).toBe(0);
    const out = farmOnOpen(cur, loaded, now);
    expect(out.gold).toBe(cur.gold + p.gold);
    expect(out.rivalLadder?.farmLast).toEqual({ at: now, hours: 3, trips: 18, gold: p.gold, intel: p.intel });
    expect(farmOnOpen(out, out, now)).toBe(out);
  });
  it('the farm module stays out of the entry: V04App imports it lazily', () => {
    const app = readFileSync('src/v04/ui/V04App.tsx', 'utf8');
    expect(app).not.toMatch(/^import [^;]*rivalLadderFarm/m);
    expect(app).toMatch(/import\('\.\.\/engine\/rivalLadderFarm'\)/);
  });
  it('nothing with the switch off; the farm survives a save', () => {
    const c = setFarm(veteran(20), 20, 0);
    expect(decodeSave(encodeSave(c)).rivalLadder?.farm).toEqual({ level: 20, since: 0 });
    setFeature('rivalLadder', false);
    expect(farmPay(c, 3 * H)).toEqual({ hours: 0, trips: 0, gold: 0, intel: 0 });
    expect(farmAway(c, 3 * H).company).toBe(c);
  });
});
