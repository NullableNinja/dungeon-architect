/**
 * v1.0 W2 R-074 (Decision 9, docs/41 and docs/43; change 20261225-claude-v1-backlog-004): the active-play streak bonus.
 * Time at the desk without a break: +1% raid gold every 6 minutes, up to +5% after half an hour (v1.0 C5, docs/44 §10; was +10% after an hour); 30 minutes with no action
 * cools it off; losses and Leaves never touch it. The long-horizon guards (LONG_GUARDS=1 tests/v10-balance.test.ts) cover
 * its effect on pacing; both simulators stamp presence the way the app does.
 */
import { describe, expect, it } from 'vitest';
import { ACTIVE_STREAK, repairActiveStreak, streakPct, streakPresence } from '../src/v04/engine/activeStreak';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { postsOf, station } from '../src/v04/engine/dungeon';
import { finishRaid, startRaid } from '../src/v04/engine/raid';
import { decodeSave, encodeSave } from '../src/v04/engine/save';

const MIN = 60_000;
function raiding(streak?: CompanyState['activeStreak']): CompanyState {
  let c: CompanyState = newCompany('streak');
  const room = postsOf(c.dungeons[0]!).find(p => p.kind === 'room')!;
  c = station({ ...c, monsters: [{ uid: 'g', type: 'goblin_grunt', level: 5, xp: 0, gear: {}, name: 'G', rarity: 'common' }] }, 1, room, ['g']);
  c = startRaid(c, 1);
  return streak ? { ...c, activeStreak: streak } : c;
}
/** Stamp presence every minute for `minutes` from `t0`. */
const sit = (c: CompanyState, t0: number, minutes: number) => Array.from({ length: minutes + 1 }, (_, k) => t0 + k * MIN).reduce(streakPresence, c);

describe('v1.0 R-074 active-play streak', () => {
  it('builds +1% every 6 minutes at the desk, up to +5% after half an hour; a 20-minute session tops out at +3%', () => {
    const c = newCompany('streak-a');
    expect(streakPct(c)).toBe(0);
    expect(streakPct(sit(c, 0, 5))).toBe(0);
    expect(streakPct(sit(c, 0, 6))).toBe(1);
    expect(streakPct(sit(c, 0, 20))).toBe(3);
    expect(streakPct(sit(c, 0, 29))).toBe(4);
    expect(streakPct(sit(c, 0, 30))).toBe(ACTIVE_STREAK.maxPct);
    expect(streakPct(sit(c, 0, 600))).toBe(5);
  });

  it('cools off after 30 minutes with no action, and stamps presence at most once a minute', () => {
    const c = sit(newCompany('streak-b'), 0, 60);
    const t = c.activeStreak!.at;
    expect(streakPct(streakPresence(c, t + 30 * MIN))).toBe(5);
    const back = streakPresence(c, t + 30 * MIN + 1);
    expect(back.activeStreak).toEqual({ since: t + 30 * MIN + 1, at: t + 30 * MIN + 1 });
    expect(streakPct(back)).toBe(0);
    expect(streakPresence(c, t + 59_000)).toBe(c); // same minute: no new object (no re-render, no save)
  });

  it('pays its percent on raid gold (win and consolation), not on a Leave, and the outcome says how much', () => {
    const at = { since: 0, at: 30 * MIN }; // half an hour at the desk: +5%
    const base = finishRaid(raiding(), true), boosted = finishRaid(raiding(at), true);
    expect(base.lastOutcome!.gold).toBeGreaterThan(0);
    expect(boosted.lastOutcome!.gold / base.lastOutcome!.gold).toBeCloseTo(1.05, 1);
    expect(boosted.lastOutcome!.streakPct).toBe(5);
    expect(base.lastOutcome!.streakPct).toBeUndefined();
    expect(finishRaid(raiding(at), false, true).lastOutcome!.streakPct).toBeUndefined();
    expect(boosted.activeStreak).toEqual(at); // a raid's end never changes the streak
  });

  it('saves: kept through a reload, repaired when bad, absent on old saves', () => {
    const c = { ...newCompany('streak-d'), activeStreak: { since: 100, at: 123 } };
    expect(decodeSave(encodeSave(c)).activeStreak).toEqual({ since: 100, at: 123 });
    expect(decodeSave(encodeSave(newCompany('streak-e')))).not.toHaveProperty('activeStreak');
    expect(repairActiveStreak({ since: 5, at: 4 })).toBeUndefined();
    expect(repairActiveStreak({ since: 'x', at: 4 })).toBeUndefined();
    expect(repairActiveStreak({ since: -1, at: 4 })).toBeUndefined();
    expect(repairActiveStreak({ since: 0, at: Infinity })).toBeUndefined();
    expect(repairActiveStreak(null)).toBeUndefined();
  });
});
