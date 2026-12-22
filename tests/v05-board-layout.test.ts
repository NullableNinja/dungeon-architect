import { describe, expect, it } from 'vitest';
import { boardGrid, hopPath } from '../src/v04/ui/boardLayout';

describe('board layout', () => {
  it('places every tile of every board size on a unique perimeter cell', () => {
    for (let n = 24; n <= 40; n += 2) {
      const g = boardGrid(n);
      expect(g.cells.length, `size ${n}`).toBe(n);
      expect(new Set(g.cells.map(c => `${c.x},${c.y}`)).size).toBe(n);
      expect(g.rows).toBeGreaterThanOrEqual(g.cols);
      for (const c of g.cells) expect(c.x === 0 || c.y === 0 || c.x === g.cols - 1 || c.y === g.rows - 1).toBe(true);
      // Consecutive tiles are neighbours, including the wrap back to START.
      for (let i = 0; i < n; i++) { const a = g.cells[i]!, b = g.cells[(i + 1) % n]!; expect(Math.abs(a.x - b.x) + Math.abs(a.y - b.y)).toBe(1); }
    }
  });
  it('hops forward and wraps', () => {
    expect(hopPath(22, 4, 24)).toEqual([23, 0, 1, 2]);
  });
});
