import { describe, expect, it } from 'vitest';
import { simulatePacing, type PacingReport } from '../src/v04/engine/simulate';

/**
 * Design section 9 pacing (cumulative active hours) for a sensible-but-simple player. Bands are a little wider
 * than the targets so tuning noise doesn't flake the suite: first win ≤ 15 min, dungeon 1 in 30–45 min across
 * seeds (v0.9, docs/38: the 10-seed median ≈ 35 min is guarded in tests/v09-decisions.test.tsx), rank 3 (Blacksmith) in 1.5–3 h.
 * Economy audit (docs/26_ECONOMY_AUDIT.md): hire 50 × 1.07^(owned − 5), fewer and stronger desks, the Temp Agency
 * and a gentler dungeon 1 on-ramp. Before it, the 20th monster arrived at ≈ 7.4 h and the player had desks it
 * could not afford to staff 100% of the first 3 h; the staffing bands below guard that fix.
 */
const firstHours = (r: PacingReport, hours: number) => {
  const h = r.perHour.slice(0, hours), secs = h.reduce((t, x) => t + x.seconds, 0) || 1;
  return {
    starved: h.reduce((t, x) => t + x.starvedSeconds, 0) / secs,
    fill: 1 - h.reduce((t, x) => t + x.unstaffed * x.seconds, 0) / (h.reduce((t, x) => t + x.desks * x.seconds, 0) || 1),
    empty: h.reduce((t, x) => t + x.empty * x.seconds, 0) / secs,
  };
};

describe('v0.5 economy pacing', () => {
  it('keeps the first hours on the designed curve', () => {
    const r = simulatePacing('pace-a', 8);
    expect(r.firstWinHours, 'first raid won').not.toBeNull();
    expect(r.firstWinHours!).toBeLessThanOrEqual(0.3);
    expect(r.clearHours[1], 'dungeon 1 cleared').toBeGreaterThanOrEqual(0.4);
    expect(r.clearHours[1]!).toBeLessThanOrEqual(1.5);
    expect(r.rankHours[3], 'rank 3 / Blacksmith').toBeGreaterThanOrEqual(1);
    expect(r.rankHours[3]!).toBeLessThanOrEqual(3.5);
    expect(r.clearHours[2], 'dungeon 2 cleared').toBeGreaterThanOrEqual(1.2);
    expect(r.clearHours[2]!).toBeLessThanOrEqual(6);
    expect(r.wins).toBeLessThan(r.raids); // losses happen
    expect(Number.isFinite(r.company.gold)).toBe(true);
    // Staffing (audit): the 20th monster within 3 h (was 7.4 h); desks it wants but can't afford ≤ 25% of the first 3 h
    // (was 100%); no unbroken gold-starved stretch over 20 minutes (was the whole first 3 h).
    // v0.9 ruling (lead): Remodel synergies on every board moved the 20th hire to 3.01 h on this seed set; 36 s over a
    // 3 h target is noise, so the guard allows 3.05 h. Re-tighten if it drifts further.
    // Lead ruling 2026-12-26 (H1's finding; Q2 change 20261226-claude-v1-q2-024): the simulated player seats a short crew as the game does (coverFirst: every boss room guarded first, simulate.ts seatPosts), no longer stacking the Heart: H1's trial read 3.14 h, so the guard is 3.2 h.
    expect(r.monsterHours[20], 'monster #20').toBeLessThanOrEqual(3.2);
    const early = firstHours(r, 3);
    expect(early.starved).toBeLessThanOrEqual(0.25);
    expect(early.fill).toBeGreaterThanOrEqual(0.9);
    expect(r.longestStarvedMin).toBeLessThanOrEqual(20);
  }, 300_000);

  it('lets a player who never moves old crews staff each new dungeon with hires and temps', () => {
    // Tommy's habit: a monster stays where it was first posted, so every new dungeon starts empty.
    const r = simulatePacing('pace-a', 8, { crew: 'sticky', temps: true });
    expect(r.clearHours[2], 'dungeon 2 cleared').toBeLessThanOrEqual(4);
    expect(r.clearHours[3], 'dungeon 3 cleared').toBeLessThanOrEqual(6);
    expect(r.monsterHours[20], 'monster #20').toBeLessThanOrEqual(3);
    const early = firstHours(r, 3);
    expect(early.empty, 'temps cover every empty desk').toBe(0);
    expect(early.fill, 'most desks hold real hires').toBeGreaterThanOrEqual(0.6);
  }, 300_000);
});
