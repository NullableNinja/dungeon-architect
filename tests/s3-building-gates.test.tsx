// v1.0 S3 × docs/92 building levels: the Monster Mixer's level gates the recruit tiers. Commons always, rare recruits at
// Mixer Lv 3, epic at Lv 4, legendary by merging at Lv 5 (gems and events unchanged). H1's engine (claude/v1-h1, behind
// `buildingLevels`) is wired by I2 through engine/buildingGates.ts. Unregistered or switched off, nothing changes.
import { afterEach, describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
// @ts-ignore -- Node built-in test fixture; the browser app deliberately has no Node type dependency.
import { readFileSync } from 'node:fs';
import type { CompanyState } from '../src/v04/engine/company';
import { decodeSave } from '../src/v04/engine/save';
import { setFeature } from '../src/v04/engine/features';
import { registerBuildingGates } from '../src/v04/engine/buildingGates';
import { hireTier, tierQuote } from '../src/v04/engine/recruitTiers';
import { mergeCeiling, promotePreview, promotionTarget } from '../src/v04/engine/roster';
import type { MonsterRarity } from '../src/v04/engine/types';
import { HiringBoard } from '../src/v04/ui/TavernScreen';

afterEach(() => { registerBuildingGates(null); setFeature('recruitTiers', null); });

const RARITIES: MonsterRarity[] = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic'];
function board(): CompanyState {
  const c = decodeSave(readFileSync('tests/fixtures/saves/20h.json', 'utf8'));
  const type = c.tavern.candidates[0]!;
  return { ...c, gold: 1e15, souls: 1e6, tavern: { ...c.tavern, candidates: RARITIES.map(() => type), offers: undefined, rarities: [...RARITIES] } };
}
/** H1's extras on the Mixer track (content/buildings/levels.json on claude/v1-h1). */
const AT: Record<string, number> = { rare_recruits: 3, epic_recruits: 4, legendary_merging: 5 };
/** Register a stand-in for H1's engine: building levels `on`, the Mixer at `mixer`. */
const wire = (mixer: number, on = true) => registerBuildingGates({ on: () => on, extra: (_c, x) => mixer >= (AT[x] ?? 99) });
const forSale = (c: CompanyState) => RARITIES.map((_, i) => tierQuote(c, i).forSale);

describe('nothing changes until building levels are on', () => {
  it('unregistered: rare and epic for sale; a Merger tops out at epic', () => {
    const c = board();
    expect(forSale(c)).toEqual([true, true, true, true, false, false]);
    expect(mergeCeiling(c)).toBe('epic');
    expect(promotionTarget('epic', c)).toBeNull();
  });
  it('registered but switched off: the same', () => {
    wire(1, false);
    const c = board();
    expect(forSale(c)).toEqual([true, true, true, true, false, false]);
    expect(mergeCeiling(c)).toBe('epic');
  });
});

describe('the Mixer level gates the tiers (building levels on)', () => {
  it('Lv 1–2: commons and uncommons only; rare and epic say which level opens them', () => {
    for (const lv of [1, 2]) {
      wire(lv);
      const c = board();
      expect(forSale(c), `Lv ${lv}`).toEqual([true, true, false, false, false, false]);
      expect(tierQuote(c, 2).locked).toBe('Opens at Monster Mixer Lv 3');
      expect(tierQuote(c, 3).locked).toBe('Opens at Monster Mixer Lv 4');
      expect(() => hireTier(c, 2)).toThrow(/Rare recruits: opens at monster mixer lv 3/);
    }
  });
  it('Lv 3: rare recruits open; epic still waits', () => {
    wire(3);
    expect(forSale(board())).toEqual([true, true, true, false, false, false]);
  });
  it('Lv 4: epic recruits open too; a Merger still tops out at epic', () => {
    wire(4);
    const c = board();
    expect(forSale(c)).toEqual([true, true, true, true, false, false]);
    expect(mergeCeiling(c)).toBe('epic');
    expect(promotionTarget('epic', c)).toBeNull();
  });
  it('Lv 5: legendary by merging (an epic Merger makes a legendary); legendary is still never bought', () => {
    wire(5);
    const c = board();
    expect(mergeCeiling(c)).toBe('legendary');
    expect(promotionTarget('epic', c)).toBe('legendary');
    expect(promotionTarget('legendary', c)).toBeNull(); // mythic stays events only
    expect(tierQuote(c, 4).forSale).toBe(false);
  });
  it('the board shows the closed tier’s level line and no Hire or voucher button on it', () => {
    setFeature('recruitTiers', true);
    wire(2);
    const html = renderToStaticMarkup(<HiringBoard company={{ ...board(), exitVouchers: 2 }} act={() => {}} />);
    const card = (r: string) => html.split('<article').find(x => x.includes(`data-rarity="${r}" class="v4-candidate`))!.split('</article>')[0]!;
    expect(card('rare')).toContain('Opens at Monster Mixer Lv 3');
    expect(card('rare')).not.toContain('class="v4-buy"');
    expect(card('rare')).not.toContain('data-voucher-hire');
    expect(card('uncommon')).toContain('class="v4-buy"');
  });
});

describe('legendary by merging, end to end', () => {
  /** Three bare epics of one type on the 20h save. */
  const trio = (): CompanyState => {
    const c = board(), base = c.monsters[0]!;
    const epics = [0, 1, 2].map(i => ({ ...base, uid: `m:e${i}`, rarity: 'epic' as const, level: 60 + i, gear: {}, keepLoadout: false, career: undefined, renewals: 0 }));
    return { ...c, monsters: [...c.monsters, ...epics] };
  };
  it('Lv 4: an epic Merger is refused with the Mixer level; Lv 5: it makes a legendary', () => {
    wire(4);
    expect(() => promotePreview(trio(), 'm:e0', ['m:e1', 'm:e2'])).toThrow('A Merger reaches epic until the Monster Mixer is Lv 5.');
    wire(5);
    const p = promotePreview(trio(), 'm:e0', ['m:e1', 'm:e2']);
    expect(p.to).toBe('legendary');
    expect(p.result.rarity).toBe('legendary');
  });
  it('switched off: the old refusal, unchanged', () => {
    expect(() => promotePreview(trio(), 'm:e0', ['m:e1', 'm:e2'])).toThrow('A Merger reaches epic at most. Legendary and mythic come from contracts.');
  });
});
