// S5 with S2: the floor change (a lap, the lift back to the lobby) reads as one line on the banner and the ticker.
import { describe, expect, it } from 'vitest';
import type { Landing } from '../src/v04/engine/raid';
import { cardsForEntry } from '../src/v04/ui/events/eventCards';
import { floorLine, floorText } from '../src/v04/ui/events/floor';

const lap = (over: Partial<Landing> = {}) => ({ turn: 7, roll: 3, tile: 0, kind: 'start', text: 'x', lap: true, gold: 40, ...over }) as Landing;

describe('floorLine', () => {
  it('names the floor and the dungeon; one wording for the banner and the ticker', () => {
    expect(floorLine(2, 'Crypt Annex')).toEqual({ title: 'Floor 2', sub: 'Deeper into Crypt Annex' });
    expect(floorText(floorLine(3, 'Crypt Annex'))).toBe('Floor 3 · Deeper into Crypt Annex');
    expect(floorText(floorLine(2))).toBe('Floor 2 · Deeper in');
  });
  it('the lap card takes the floor line, with the ticket gold and the heroes\' lap power, and no stamp', () => {
    const [card] = cardsForEntry(lap(), 'k', { floor: 3, name: 'Crypt Annex' });
    expect(card!.headline).toBe('Floor 3 · Deeper into Crypt Annex');
    expect(card!.why).toContain('+40 ticket gold');
    expect(card!.why).toContain('10% harder');
    expect(card!.stamp).toBeUndefined();
  });
  it('no lap, no floor card', () => {
    expect(cardsForEntry(lap({ lap: false }), 'k', { floor: 2 }).some(c => c.headline.startsWith('Floor'))).toBe(false);
  });
});
