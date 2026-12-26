// @ts-ignore -- Node built-in test fixtures; the browser project has no Node type dependency.
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import { V2_AWAY, v2AwayFloor, withAwayFloor } from '../src/v04/engine/awayPay';
import type { CompanyState } from '../src/v04/engine/company';
import { raidIncomePerHour } from '../src/v04/engine/data05';
import { pendingIncome, type DungeonState } from '../src/v04/engine/dungeon';
import { ECON_V2, resetEconV2Override } from '../src/v04/engine/econV2';
import { decodeSave } from '../src/v04/engine/save';

/**
 * Q1-025 guard: under economy v2 (`econ: 2`), one hour away pays 30–100% of an hour of active play at the same frontier,
 * D2–D20, for a company that keeps a permanent supervisor in every cleared dungeon. Off, away pay is today's exactly.
 */
const load = (f: string) => decodeSave(readFileSync(`tests/fixtures/saves/${f}.json`, 'utf8'));
const HOUR = 3_600_000;
afterEach(() => resetEconV2Override());

/** Gold one hour away pays (offline from `base`, every supervisor last claimed at `base`). */
function hourAway(c: CompanyState): number {
  const base = 1_000 * HOUR, now = base + HOUR, away = { ...c, lastActive: base };
  return c.dungeons.reduce((t, d) => t + (d.manager ? pendingIncome(away, { ...d, lastClaim: base }, now).gold : 0), 0);
}
/** A company at frontier `f`: dungeons 1…f − 1 cleared, each with a staffed permanent level-1 supervisor; f unsupervised. */
function atFrontier(f: number): CompanyState {
  const c = load('20h');
  const tpl = c.dungeons.find(d => d.manager && d.manager.level === 1 && !(d.manager as { interim?: boolean }).interim) ?? c.dungeons.find(d => d.manager)!;
  const sup = (n: number): DungeonState => ({ ...tpl, n, cleared: true, manager: { ...tpl.manager!, level: 1 } });
  return { ...c, dungeons: [...Array.from({ length: f - 1 }, (_, k) => sup(k + 1)), { ...tpl, n: f, cleared: false, manager: null }] };
}

describe('Q1-025: away pay under economy v2', () => {
  it('off: the floor is 0 and every rate passes through unchanged', () => {
    ECON_V2.enabled = false;
    const c = load('8h');
    for (const d of c.dungeons) expect(v2AwayFloor(c, d)).toBe(0);
    for (const r of [0, 1, 0.5, 123.456, 1e20]) expect(withAwayFloor(c, c.dungeons[0]!, r)).toBe(r);
  });
  it('off: away pay on every early golden save is today’s exactly', () => {
    for (const f of ['0.5h', '1h', '3h', '8h', '20h']) {
      ECON_V2.enabled = false;
      const off = hourAway(load(f));
      resetEconV2Override(); // the shipped default: switch off
      expect(hourAway(load(f))).toBe(off);
    }
  });
  it.each(Array.from({ length: 19 }, (_, k) => k + 2))('v2, frontier D%i: an hour away is 30–100% of an hour of frontier play', f => {
    ECON_V2.enabled = true;
    const ratio = hourAway(atFrontier(f)) / raidIncomePerHour(f);
    expect(ratio).toBeGreaterThanOrEqual(0.3);
    expect(ratio).toBeLessThanOrEqual(1);
  });
  it('v2: golden saves whose newest cleared dungeon has a supervisor land in the band (they were 0.1–0.6%)', () => {
    ECON_V2.enabled = true;
    for (const f of ['0.5h', '1h', '3h', '8h']) {
      const c = load(f), front = (c.dungeons.filter(d => !d.cleared).at(-1) ?? c.dungeons.at(-1))!.n;
      const r = hourAway(c) / raidIncomePerHour(front);
      expect(r, f).toBeGreaterThanOrEqual(0.3);
      expect(r, f).toBeLessThanOrEqual(1);
    }
  });
  it('v2: leaving the newest dungeons unsupervised pays little; hiring the newest supervisor lifts it into the band', () => {
    ECON_V2.enabled = true;
    const c = load('20h'); // frontier D13, supervisors only in D1–D9 of 12 cleared
    expect(hourAway(c) / raidIncomePerHour(13)).toBeLessThan(0.3);
    const tpl = c.dungeons.find(d => d.manager)!;
    const hired = { ...c, dungeons: c.dungeons.map(d => (d.n === 12 ? { ...d, manager: { ...tpl.manager!, level: 1 }, rooms: tpl.rooms, bosses: tpl.bosses } : d)) };
    const r = hourAway(hired) / raidIncomePerHour(13);
    expect(r).toBeGreaterThanOrEqual(0.3);
    expect(r).toBeLessThanOrEqual(1);
  });
  it('v2: the floor follows the frontier, not the supervisor level (cheap old levels buy nothing)', () => {
    ECON_V2.enabled = true;
    const c = atFrontier(6);
    const d1 = c.dungeons[0]!, high = { ...d1, manager: { ...d1.manager!, level: 50 } };
    const base = 1_000 * HOUR, away = { ...c, lastActive: base };
    expect(pendingIncome(away, { ...high, lastClaim: base }, base + HOUR).gold).toBe(pendingIncome(away, { ...d1, lastClaim: base }, base + HOUR).gold);
    // Half for the dungeon just behind the frontier, a quarter for the one before.
    expect(v2AwayFloor(c, c.dungeons[4]!)).toBeCloseTo(V2_AWAY.share * raidIncomePerHour(6) / 2);
    expect(v2AwayFloor(c, c.dungeons[3]!)).toBeCloseTo(V2_AWAY.share * raidIncomePerHour(6) / 4);
  });
  it('v2: a supervisor that earns nothing (no staff) is not lifted', () => {
    ECON_V2.enabled = true;
    const c = atFrontier(4);
    expect(withAwayFloor(c, c.dungeons[2]!, 0)).toBe(0);
  });
});
