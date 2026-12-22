import { describe, expect, it } from 'vitest';
import { boardLayout, reachableTiles, walk, BOARD_ASPECT } from '../src/v04/engine/board';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { layoutOf, newDungeon } from '../src/v04/engine/dungeon';
import { choosePath, rollDie, startRaid } from '../src/v04/engine/raid';
import { decodeSave, encodeSave } from '../src/v04/engine/save';

describe('dungeon floor plan', () => {
  it('has an outer loop and two shortcut corridors that fork and rejoin, with every tile reachable from START', () => {
    for (const count of [24, 30, 40]) {
      const l = boardLayout(count, 3);
      expect(l.pos).toHaveLength(count);
      expect(l.chords).toHaveLength(2);
      for (const ch of l.chords) {
        expect(l.links[ch.fork]).toContain(ch.nodes[0]);
        expect(l.links[ch.nodes.at(-1)!]).toEqual([ch.join]);
        expect(ch.fork).not.toBe(0);
      }
      const seen = new Set([0]); let frontier = [0];
      for (let i = 0; i < count * 2; i++) frontier = frontier.flatMap(n => l.links[n]!).filter(n => !seen.has(n) && (seen.add(n), true));
      expect(seen.size).toBe(count);
      for (const p of l.pos) { expect(p.x).toBeGreaterThan(0); expect(p.x).toBeLessThan(1); expect(p.y).toBeGreaterThan(0); expect(p.y).toBeLessThan(BOARD_ASPECT); }
    }
  });
  it('keeps old ring-only boards working (no corridors)', () => {
    const l = boardLayout(24, 0);
    expect(l.chords).toHaveLength(0);
    expect(walk(l, 22, 4)).toEqual({ path: [23, 0, 1, 2], stop: null });
  });
  it('stops a move at a fork, then continues down the chosen corridor', () => {
    const l = boardLayout(24, 3);
    const fork = l.chords[0]!.fork;
    const stopped = walk(l, fork - 1, 4);
    expect(stopped.path).toEqual([fork]);
    expect(stopped.stop).toEqual({ at: fork, options: l.links[fork], steps: 3 });
    const shortcut = walk(l, fork, 3, l.chords[0]!.nodes[0]);
    expect(shortcut.path).toEqual(l.chords[0]!.nodes);
    expect(reachableTiles(l, fork - 1).get(l.chords[0]!.nodes[0]!)).toBe(2);
  });
  it('raids pause at forks, accept a choice, and survive reload mid-fork', () => {
    let c: CompanyState = startRaid(newCompany('forks'), 1);
    const l = layoutOf(c.dungeons[0]!);
    const fork = l.chords[0]!.fork;
    c = { ...c, raid: { ...c.raid!, pos: fork - 1 } };
    let found: CompanyState | null = null;
    for (let t = 0; t < 40 && !found; t++) {
      const tried = rollDie({ ...c, raid: { ...c.raid!, turn: t, pos: fork - 1 } });
      if (tried.raid?.stage === 'fork') found = tried;
    }
    expect(found).not.toBeNull();
    const reloaded = decodeSave(encodeSave(found!));
    expect(reloaded.raid!.fork).toEqual(found!.raid!.fork);
    const went = choosePath(reloaded, l.chords[0]!.nodes[0]!);
    expect(went.raid?.stage === 'fork').toBe(false);
    expect(() => choosePath(found!, 9999)).toThrow();
  });
  it('new dungeons have corridors', () => {
    expect(newDungeon('s', 3).chords).toBe(3);
  });
});
