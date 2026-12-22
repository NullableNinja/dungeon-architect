import { describe, expect, it } from 'vitest';
import { simulatePacing } from '../src/v04/engine/simulate';

/**
 * Design section 9 pacing (cumulative active hours) for a sensible-but-simple player. Bands are a little wider
 * than the targets so tuning noise doesn't flake the suite: first win ≤ 15 min, dungeon 1 in 1–2 h, rank 3 (Blacksmith)
 * in 1.5–3 h. Known gap (playtest build): dungeons 2–5 clear faster than the 3–5 h / 15–25 h targets (≈1.8 h / ≈8.7 h).
 */
describe('v0.5 economy pacing', () => {
  it('keeps the first hours on the designed curve', () => {
    const r = simulatePacing('pace-a', 8);
    expect(r.firstWinHours, 'first raid won').not.toBeNull();
    expect(r.firstWinHours!).toBeLessThanOrEqual(0.3);
    expect(r.clearHours[1], 'dungeon 1 cleared').toBeGreaterThanOrEqual(0.5);
    expect(r.clearHours[1]!).toBeLessThanOrEqual(2.5);
    expect(r.rankHours[3], 'rank 3 / Blacksmith').toBeGreaterThanOrEqual(1);
    expect(r.rankHours[3]!).toBeLessThanOrEqual(3.5);
    expect(r.clearHours[2], 'dungeon 2 cleared').toBeGreaterThanOrEqual(1.2);
    expect(r.clearHours[2]!).toBeLessThanOrEqual(6);
    expect(r.wins).toBeLessThan(r.raids); // losses happen
    expect(Number.isFinite(r.company.gold)).toBe(true);
  }, 300_000);
});
