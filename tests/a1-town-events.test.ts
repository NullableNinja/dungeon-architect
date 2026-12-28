// A1 (#144, S7 2026-12-27): the Events facade's shredder cels shred only while rewards wait ('busy'), resting on frame 1
// otherwise; reduced motion stills every part (town.css).
import { describe, expect, it } from 'vitest';
import { partMotion, townPiece } from '../src/v04/ui/town/buildings';

describe('the Town Events facade', () => {
  it('ships its shredder as a part, and the part is busy-only', () => {
    expect(townPiece('events')?.parts?.shred?.frames).toBe(3);
    expect(partMotion('shred').motion).toBe('busy');
  });
});
