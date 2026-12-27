// v1.0 E6 docs/74 §6, I2 wiring in raid.ts: with the walkthrough on, the staged Dungeon 1 raid 1 is still won on every
// legal input (both herding choices, 12 seeds), alarms once, and steals nothing; with it off nothing changes.
import { afterEach, describe, expect, it } from 'vitest';
import { setFeature } from '../src/v04/engine/features';
import { newPlayerCompany, rehearseFirstRaid } from '../src/v04/engine/newPlayer';
import { finishRaid, startRaid } from '../src/v04/engine/raid';
import { INTRO_D1 } from '../src/v04/engine/intro/staging';

const SEEDS = Array.from({ length: 12 }, (_, i) => `i2-intro-${i}`);
afterEach(() => setFeature('intro', null));

describe('E6 staging wired into the raid', () => {
  it('raid 1 is won on every legal input with the walkthrough on', () => {
    setFeature('intro', true);
    for (const seed of SEEDS) for (const path of ['outer', 'landing'] as const) {
      const c = newPlayerCompany(seed);
      expect(c.intro, seed).toBeTruthy();
      const run = rehearseFirstRaid(c, path);
      expect(run.won, `${seed} ${path}`).toBe(true);
    }
  }, 30_000); // 24 new-player companies, each up to a 48-seed search: about 0.3 s alone, but the 5 s default can trip under full-suite load (E6, DEMO-1 v0.34.2)
  it('a staged raid starts with one alarm left, a loss pays the flat consolation and steals nothing', () => {
    setFeature('intro', true);
    const c = newPlayerCompany('i2-intro-loss');
    const started = startRaid(c, 1);
    expect(started.raid!.gatesDone).toBe(2);
    const lost = finishRaid(started, false);
    expect(lost.gold - started.gold).toBe(INTRO_D1.lossGold);
    expect(lost.lastOutcome?.stolenGold ?? 0).toBe(0);
  });
  it('with the switch off the raid starts exactly as before', () => {
    setFeature('intro', false);
    const c = newPlayerCompany('i2-intro-off');
    expect(c.intro).toBeUndefined();
    expect(startRaid(c, 1).raid!.gatesDone).toBe(0);
  });
});
