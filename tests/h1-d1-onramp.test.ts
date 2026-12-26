// H1 (20261226-claude-h1-012, the lead's ruling): D1 raids 2-5 (the Champion last) get mercy for a first company that
// is not on the walkthrough: each D1 loss so far softens the next party. A player who takes only the loss statement's
// top fix clears D1 within 10 raids on every seed; a player who wins keeps today's pacing; the walkthrough is unchanged.
import { describe, expect, it } from 'vitest';
import { getStronger } from '../src/v04/engine/advice';
import { FEATURES, setFeature } from '../src/v04/engine/features';
import { FIRST_COMPANY } from '../src/v04/engine/firstSession';
import { introStaged } from '../src/v04/engine/intro/staging';
import { newPlayerCompany } from '../src/v04/engine/newPlayer';
import { dismissOutcome, startRaid } from '../src/v04/engine/raid';
import { playRaid } from '../src/v04/engine/simulate';

const SEEDS = ['q1-baseline', 'h1-a', 'h1-b', 'h1-c', 'h1-d', 'h1-e', 'h1-f', 'h1-g'];
describe('D1 on-ramp for a first company', () => {
  it('normal build: taking only the top fix after each loss clears D1 within 10 raids on every seed', { timeout: 120_000 }, () => {
    for (const seed of SEEDS) {
      let c = newPlayerCompany(seed), k = 0;
      for (; k < 14 && !c.dungeons[0]!.cleared; k++) {
        const r = playRaid(c, 1); c = r.company;
        if (!r.won) { const top = getStronger(c, 1)[0]; if (top && top.kind !== 'replay') c = top.apply(c); }
        c = dismissOutcome(c);
      }
      expect(c.dungeons[0]!.cleared, seed).toBe(true);
      expect(k, seed).toBeLessThanOrEqual(10);
    }
  });
  it('the walkthrough\'s raids are unchanged: with it staging D1, three losses in, the party is the same with mercy on or off', () => {
    for (const id of Object.keys(FEATURES) as (keyof typeof FEATURES)[]) setFeature(id, true);
    const max = FIRST_COMPANY.mercy.maxPct;
    try {
      const c0 = newPlayerCompany('h1-walk');
      for (const won of [1, 2, 3, 4]) {
        const c = { ...c0, dungeons: [{ ...c0.dungeons[0]!, raidsWon: won, raidsLost: 3 }] };
        expect(introStaged(c, 1, false), `raid ${won + 1} is staged`).toBe(true);
        const withMercy = startRaid(c, 1).raid!.heroes.map(h => [h.maxHp, h.stats.atk]);
        FIRST_COMPANY.mercy.maxPct = 0;
        const without = startRaid(c, 1).raid!.heroes.map(h => [h.maxHp, h.stats.atk]);
        FIRST_COMPANY.mercy.maxPct = max;
        expect(withMercy, `raid ${won + 1}`).toEqual(without);
      }
    } finally {
      FIRST_COMPANY.mercy.maxPct = max;
      for (const id of Object.keys(FEATURES) as (keyof typeof FEATURES)[]) setFeature(id, null);
    }
  });
  it('off the walkthrough, mercy grows with D1 losses (10% each, at most 40%) and never touches raid 1 or D2', async () => {
    const { firstCompanySoft } = await import('../src/v04/engine/firstSession');
    const c0 = newPlayerCompany('h1-mercy');
    const at = (lost: number, n = 1, raid = 4) => firstCompanySoft({ ...c0, dungeons: [{ ...c0.dungeons[0]!, n, raidsLost: lost }] }, n, raid, false, true);
    expect(at(0)).toBeNull();
    expect(at(2)).toMatchObject({ hpPct: 80, atkPct: 80 });
    expect(at(9)).toMatchObject({ hpPct: 60, atkPct: 60 });
    expect(at(2, 1, 3)).toMatchObject({ hpPct: 64, atkPct: 72 }); // raid 3 keeps its 80/90 trim, then mercy
    expect(at(5, 1, 1)).toMatchObject({ hpPct: 40, atkPct: 50 }); // raid 1: the teaching table only
    expect(at(5, 2, 4)).toMatchObject({ hpPct: 85, atkPct: 90 }); // D2: unchanged
  });
});
