// @vitest-environment jsdom
// Doc 33 C5 wiring (PR #41): Remodel's layout code feeds the share card: one chit per route tile (the code's glyph, a
// tone per kind), at most 40, and the card lays out from it with the code in its gold box.
import { describe, expect, it } from 'vitest';
import { newPlayerCompany } from '../src/v04/engine/newPlayer';
import { layoutString } from '../src/v04/engine/franchise';
import { shareTiles } from '../src/v04/ui/FranchiseEditor';
import { layoutShareCard } from '../src/v04/share/shareCard';

describe('the Remodel share card', () => {
  it('maps the floor plan to chits whose glyphs are the layout code', () => {
    const d = newPlayerCompany('share').dungeons[0]!;
    const chits = shareTiles(d.tiles);
    expect(chits.map(c => c.glyph).join('')).toBe(layoutString(d.tiles).slice(0, 40));
    expect(chits.every(c => c.label.length > 0)).toBe(true);
    expect(chits.find((_, i) => d.tiles[i]!.kind === 'trap')?.tone ?? 'trap').toBe('trap');
    const ops = layoutShareCard({ title: 'Dungeon 1', code: 'DA8-TEST-CODE', tiles: chits, stats: [{ label: 'Tiles', value: String(d.tiles.length) }] });
    expect(ops.length).toBeGreaterThan(chits.length);
  });
});
