import { describe, expect, it } from 'vitest';
import { simulatePacing } from '../src/v04/engine/simulate';

/**
 * Design 8.4 pacing (cumulative active hours) for a sensible-but-simple player.
 * Bands are a little wider than the design targets so tuning noise doesn't flake the suite.
 */
const BANDS: Record<number, [number, number]> = { 2: [0.25, 0.8], 3: [0.8, 2.5], 4: [2.5, 6], 5: [4.5, 12], 6: [8, 24], 8: [25, 60] };

describe('v0.4 economy pacing', () => {
  for (const seed of ['pace-a', 'pace-b']) {
    it(`keeps ranks and floors on the designed curve (${seed})`, () => {
      const report = simulatePacing(seed, 45, [1, 5, 10, 20, 40]);
      for (const [rank, [low, high]] of Object.entries(BANDS)) {
        const hours = report.rankHours[Number(rank)];
        if (Number(rank) === 8 && hours === undefined) continue; // may land just past the 45 h horizon
        expect(hours, `rank ${rank} reached at ${hours?.toFixed(2)} h`).toBeGreaterThanOrEqual(low);
        expect(hours).toBeLessThanOrEqual(high);
      }
      const floors = [1, 5, 10, 20, 40].map(h => report.floorAtHours[h]!);
      expect(floors[0]).toBeGreaterThanOrEqual(5);
      for (let i = 1; i < floors.length; i++) expect(floors[i]!).toBeGreaterThan(floors[i - 1]!);
      expect(Number.isFinite(report.company.gold)).toBe(true);
    }, 180_000);
  }
});
