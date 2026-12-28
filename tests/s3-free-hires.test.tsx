// S3 (the lead, Tommy's ask and Q2's study, 2026-12-28), behind `freeHires`: commons hire free and only open desks limit
// them; uncommon 100, rare 200, epic 400, legendary 800 gold, flat, with no head-count growth. The Merger fee is unchanged.
// With the switch off, every price is as before.
import { afterEach, describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
// @ts-ignore -- Node built-in test fixture; the browser app deliberately has no Node type dependency.
import { readFileSync } from 'node:fs';
import type { CompanyState } from '../src/v04/engine/company';
import { decodeSave } from '../src/v04/engine/save';
import { setFeature } from '../src/v04/engine/features';
import { FLAT_HIRE_PRICE, PROMOTE } from '../src/v04/engine/data07';
import { hireCostFor, promoteFee } from '../src/v04/engine/roster';
import { hireUnplaced } from '../src/v04/engine/actions';
import { applyHires, idleCount, openDeskCount, planHires } from '../src/v04/engine/bulk';
import { autoContinuePrep, deskWaiting } from '../src/v04/engine/staffing';
import { tierQuote } from '../src/v04/engine/recruitTiers';
import type { MonsterRarity } from '../src/v04/engine/types';
import { HiringBoard } from '../src/v04/ui/TavernScreen';

afterEach(() => { setFeature('freeHires', null); setFeature('recruitTiers', null); });

const save = (name: string): CompanyState => decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8'));
const RARITIES: MonsterRarity[] = ['common', 'uncommon', 'rare', 'epic', 'legendary'];
/** Every desk taken: the company's idle monsters cover all open desks (here: duplicate the crew into the break room). */
const deskless = (c: CompanyState): CompanyState => {
  const extra = Array.from({ length: openDeskCount(c) + 2 }, (_, i) => ({ ...c.monsters[0]!, uid: `m:idle${i}`, gear: {} }));
  return { ...c, monsters: [...c.monsters, ...extra] };
};

describe('freeHires: hire costs by rarity, flat', () => {
  it('common 0, uncommon 100, rare 200, epic 400, legendary 800, whatever the head count', () => {
    setFeature('freeHires', true);
    const c = save('8h'), type = 'goblin_grunt' as const; // a common-tier type, so 'common' is its real rarity
    expect(RARITIES.map(r => FLAT_HIRE_PRICE[r])).toEqual([0, 100, 200, 400, 800]);
    for (const owned of [0, 5, 40, 400]) expect(RARITIES.map(r => hireCostFor(c, type, r, owned)), `owned ${owned}`).toEqual([0, 100, 200, 400, 800]);
  });
  it('off: today’s prices, which still grow with head count', () => {
    const c = save('8h'), type = 'goblin_grunt' as const;
    expect(hireCostFor(c, type, 'common', 400)).toBeGreaterThan(hireCostFor(c, type, 'common', 6));
  });
  it('the Merger fee is unchanged by the switch', () => {
    const c = save('8h');
    const off = promoteFee(c, 'common');
    setFeature('freeHires', true);
    expect(promoteFee(c, 'common')).toBe(off);
    expect(PROMOTE.maxRarity).toBe('epic');
  });
  it('with Recruit tiers, an uncommon pays its own flat price (not the now-free common one)', () => {
    setFeature('freeHires', true); setFeature('recruitTiers', true);
    const c0 = save('8h');
    const c = { ...c0, tavern: { ...c0.tavern, rarities: ['uncommon', ...c0.tavern.rarities!.slice(1)] as MonsterRarity[] } };
    expect(tierQuote(c, 0).gold).toBe(100);
  });
});

describe('freeHires: desks still cap free commons', () => {
  it('a free common needs an open desk the break room can’t fill', () => {
    setFeature('freeHires', true);
    const c0 = save('3h');
    const c = { ...c0, tavern: { ...c0.tavern, rarities: ['common', ...c0.tavern.rarities!.slice(1)] as MonsterRarity[] } };
    expect(deskWaiting(c)).toBe(true);
    expect(() => hireUnplaced(c, 0)).not.toThrow();
    const full = deskless(c);
    expect(deskWaiting(full)).toBe(false);
    expect(() => hireUnplaced(full, 0)).toThrow('A free hire needs an open desk.');
  });
  it('bulk ×1, ×10 and Max never order more than the open desks the break room can’t fill', () => {
    setFeature('freeHires', true);
    for (const name of ['3h', '8h']) {
      const c = { ...save(name), gold: 1e12 };
      const room = Math.max(0, openDeskCount(c) - idleCount(c));
      for (const size of ['1', '10', 'max'] as const) {
        const p = planHires(c, size);
        expect(p.target, `${name} ×${size}`).toBeLessThanOrEqual(room);
        expect(applyHires(c, size).hired.length).toBeLessThanOrEqual(room);
      }
      expect(planHires(deskless(c), '10').target).toBe(0);
    }
  });
  it('Auto-continue takes free commons only up to the desks, and never throws', () => {
    setFeature('freeHires', true);
    const c = save('3h');
    const n = c.dungeons.at(-1)!.n;
    expect(() => autoContinuePrep(deskless(c), n)).not.toThrow();
    const after = autoContinuePrep(deskless(c), n);
    expect(after.monsters.length).toBe(deskless(c).monsters.length); // no desk, no hire
  });
});

describe('freeHires: the board', () => {
  it('commons read "Hire · Free"; with every desk taken they say so and are disabled; no "next from" price note', () => {
    setFeature('freeHires', true);
    const c0 = save('8h');
    const c = { ...c0, tavern: { ...c0.tavern, rarities: ['common', 'common', 'rare'] as MonsterRarity[], candidates: c0.tavern.candidates.slice(0, 3) } };
    const html = renderToStaticMarkup(<HiringBoard company={c} act={() => {}} />);
    expect(html).toContain('Hire · Free');
    expect(html).not.toContain('next from');
    expect(html).not.toContain('Why this price?');
    const full = renderToStaticMarkup(<HiringBoard company={deskless(c)} act={() => {}} />);
    expect(full).toContain('No open desk');
  });
});
