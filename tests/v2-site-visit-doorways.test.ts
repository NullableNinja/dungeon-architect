// The walk's doorway layer (docs/58 AV-1b; the P11 hand-back): which stops get a door, what draws it, and that CA-2 to
// CA-5 doors draw by manifest id alone (src/v04/ui/siteVisit/doorways.ts, standIns.ts `doors`).
import { describe, expect, it } from 'vitest';
import { DOOR_X, doorArt, doorKindAt, doorwaysIn } from '../src/v04/ui/siteVisit/doorways';
import { STAND_INS } from '../src/v04/ui/siteVisit/standIns';
import { DAY_W } from '../src/v04/ui/siteVisit/visitArt';
import type { DayKind } from '../src/v04/engine/siteVisitData';

const view = (day: number, stage: string, kinds: DayKind[], extra: object = {}) => ({ day, stage, kinds, chapter: 2, ...extra }) as unknown as Parameters<typeof doorKindAt>[0];

describe('the doorway layer', () => {
  it('a door at every event room walked, none at a fight, a start or an unrolled day', () => {
    const v = view(6, 'dusk', ['start', 'enemy', 'treasure', 'shrine', 'merchant', 'mystery']);
    expect([1, 2, 3, 4, 5, 6].map(d => doorKindAt(v, d))).toEqual([null, null, 'event', 'event', 'event', 'event']);
    // Today before the roll is unknown (a rolled day), unless it is fixed: the CEO's door is known ahead.
    const morning = view(7, 'morning', ['start', 'enemy', 'treasure', 'shrine', 'merchant', 'mystery']);
    expect(doorKindAt(morning, 7)).toBeNull();
    expect(doorKindAt(morning, 30)).toBe('ceo');
    expect(doorKindAt(morning, 60)).toBe('ceo');
    expect(doorKindAt(morning, 15)).toBe('event'); // the fixed Lost Property (C11)
    expect(doorKindAt(morning, 10)).toBeNull(); // an elite is a fight, not a door
  });
  it('the Bullseye: a secret door today at the door stage, and on every day a secret room was opened', () => {
    const at = view(5, 'door', ['start', 'enemy', 'enemy', 'enemy', 'enemy']);
    expect(doorKindAt(at, 5)).toBe('secret');
    const later = view(9, 'dusk', ['start', 'enemy', 'mystery', 'enemy', 'enemy'], { secretDays: [3] });
    expect(doorKindAt(later, 3)).toBe('secret');
  });
  it('doors sit just past the agent on their day, in the strip on screen only', () => {
    const v = view(30, 'morning', Array.from({ length: 29 }, (_, i) => (i === 27 ? 'treasure' : 'enemy') as DayKind));
    const list = doorwaysIn(v, 27 * DAY_W - 400, 31 * DAY_W);
    expect(list.map(d => [d.day, d.kind])).toEqual([[28, 'event'], [30, 'ceo']]);
    for (const d of list) expect(d.x).toBe((d.day - 1) * DAY_W + DOOR_X);
    expect(doorwaysIn(v, 0, 3 * DAY_W)).toEqual([]);
  });
  it('the art: CA-1 to CA-5 doors draw; a biome without art gets the stand-in; a new manifest id draws with no code', () => {
    expect(doorArt('event', 'sewer', 'undertow')?.art).toBe('sewer_door');
    expect(doorArt('ceo', 'postal', 'undertow')?.url).toMatch(/postal_door/);
    expect(doorArt('event', 'kitchen', 'brimstone')?.art).toBe('kitchen_door'); // CA-4 (20261226-claude-h1-002)
    expect(doorArt('event', 'nowhere', 'brimstone')).toBeNull();
    // Undertow (chapter 2) walks the sewer then the postal floor: every door there has CA-1 art.
    const v = view(30, 'morning', Array.from({ length: 29 }, () => 'mystery' as DayKind));
    for (const d of doorwaysIn(v, 0, 31 * DAY_W)) expect(d.art, `day ${d.day} ${d.biome}`).toBe(`${d.biome}_door`);
    // Data-driven: the layer reads only STAND_INS. Every kind tries the biome door, and every day kind it maps is a real one.
    expect(Object.keys(STAND_INS.doors.art).sort()).toEqual(['ceo', 'event', 'secret']);
    expect(Object.keys(STAND_INS.doors.days).sort()).toEqual(['boss', 'merchant', 'mystery', 'shrine', 'treasure']);
  });
});
