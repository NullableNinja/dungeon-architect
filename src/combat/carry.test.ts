// H1 fh-h1-036 (M8, docs/99): statuses carried across a combat adapter's cut, read from production's own events.
import { describe, expect, it } from 'vitest';
import { carryAfter, cleansed, statusesOf } from './carry';

const st = (target: string, special: string, actor = 'x') => ({ kind: 'status' as const, actor, target, special });
const dmg = (target: string, special: string) => ({ kind: 'damage' as const, actor: 'x', target, special });
const act = (actor: string) => ({ kind: 'action' as const, actor, target: 'y' });

describe('carryAfter', () => {
  it('a DoT lasts its ticks (burn 3, poison 4, bleed 3)', () => {
    expect(carryAfter([st('a', 'burn'), dmg('a', 'burn'), dmg('a', 'burn')])).toEqual({ a: { burn: 1 } });
    expect(carryAfter([st('a', 'burn'), dmg('a', 'burn'), dmg('a', 'burn'), dmg('a', 'burn')])).toEqual({});
    expect(carryAfter([st('a', 'poison'), dmg('a', 'poison')])).toEqual({ a: { poison: 3 } });
    expect(carryAfter([st('a', 'bleed')])).toEqual({ a: { bleed: 3 } });
  });
  it('shock wears off over the unit\'s own two turns; freeze on its frozen turn', () => {
    expect(carryAfter([st('a', 'shock'), act('a')])).toEqual({ a: { shock: 1 } });
    expect(carryAfter([st('a', 'shock'), act('a'), act('b'), act('a')])).toEqual({});
    expect(carryAfter([st('a', 'freeze'), act('b')])).toEqual({ a: { freeze: 1 } });
    expect(carryAfter([st('a', 'freeze'), { kind: 'status', actor: 'a', target: 'a', special: 'frozen' }])).toEqual({});
  });
  it('a knockout, a cleanse or a shatter clears what it should', () => {
    expect(carryAfter([st('a', 'burn'), st('a', 'shock'), { kind: 'ko', actor: 'x', target: 'a' }])).toEqual({});
    expect(carryAfter([st('a', 'poison'), st('a', 'cleanse')])).toEqual({});
    expect(carryAfter([st('a', 'burn'), st('a', 'poison'), st('a', 'shatter')])).toEqual({ a: { poison: 4 } });
  });
  it('reapplying refreshes to full; statuses carried in keep counting down', () => {
    expect(carryAfter([st('a', 'burn'), dmg('a', 'burn'), st('a', 'burn')])).toEqual({ a: { burn: 3 } });
    const mid = carryAfter([st('a', 'poison'), dmg('a', 'poison')]);
    expect(carryAfter([dmg('a', 'poison'), dmg('a', 'poison')], mid)).toEqual({ a: { poison: 1 } });
    expect(mid).toEqual({ a: { poison: 3 } }); // pure
  });
  it('a monster\'s poison special: its strike poisons for 3 ticks (even on a miss); later ticks count down', () => {
    const hit = [{ kind: 'action' as const, actor: 'm', target: 'a', special: 'poison' }, { kind: 'damage' as const, actor: 'm', target: 'a', special: 'poison' }];
    expect(carryAfter(hit)).toEqual({ a: { poison: 3 } });
    expect(carryAfter([hit[0]!, { kind: 'miss', actor: 'm', target: 'a', special: 'poison' }])).toEqual({ a: { poison: 3 } });
    expect(carryAfter([...hit, dmg('a', 'poison')])).toEqual({ a: { poison: 2 } });
    expect(carryAfter([...hit, { kind: 'ko', actor: 'm', target: 'a' }])).toEqual({});
  });
  it('other events and non-status specials change nothing', () => {
    expect(carryAfter([st('a', 'weaken'), st('a', 'marked'), { kind: 'heal', actor: 'x', target: 'a', special: 'burn' }, dmg('a', 'fire')])).toEqual({});
  });
});

describe('statusesOf and cleansed', () => {
  it('production\'s carried-in list, in STATUS_IDS order; none is undefined', () => {
    const c = carryAfter([st('a', 'poison'), st('a', 'burn')]);
    expect(statusesOf(c, 'a')).toEqual(['burn', 'poison']);
    expect(statusesOf(c, 'b')).toBeUndefined();
    expect(cleansed(c, 'a')).toEqual({});
    expect(cleansed(c, 'b')).toBe(c);
  });
});
