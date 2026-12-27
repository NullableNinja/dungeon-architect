// @vitest-environment jsdom
// v1.0 S3: Recruit tiers at the Monster Mixer (doc 43, Tommy's model), behind the `recruitTiers` switch (on in preview,
// off live). The tier table is data (engine/recruitTiers.ts); prices start from today's Tavern price, so the switch
// moves nothing until E1/Q2 change a number.
import { act as reactAct, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
// @ts-ignore -- Node built-in test fixture; the browser app deliberately has no Node type dependency.
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import type { CompanyState } from '../src/v04/engine/company';
import { decodeSave } from '../src/v04/engine/save';
import { setFeature } from '../src/v04/engine/features';
import { hirePrice, hireUnplaced } from '../src/v04/engine/actions';
import { hireCostFor, recruitLevel } from '../src/v04/engine/roster';
import { postOf } from '../src/v04/engine/dungeon';
import { monsterLevelCap } from '../src/v04/engine/careers';
import { hireTier, RECRUIT_TIERS, tierQuote } from '../src/v04/engine/recruitTiers';
import type { MonsterRarity } from '../src/v04/engine/types';
import type { Act } from '../src/v04/ui/act';
import { HiringBoard } from '../src/v04/ui/TavernScreen';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
afterEach(() => { setFeature('recruitTiers', null); document.body.innerHTML = ''; });

const RARITIES: MonsterRarity[] = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic'];
/** The 20-hour save with one candidate of each rarity, plenty of gold and souls. */
function board(): CompanyState {
  const c = decodeSave(readFileSync('tests/fixtures/saves/20h.json', 'utf8'));
  const type = c.tavern.candidates[0]!;
  const candidates = RARITIES.map(() => type);
  return { ...c, gold: 1e15, souls: 1e6, tavern: { ...c.tavern, candidates, offers: undefined, rarities: [...RARITIES] } };
}

describe('the tier table (data for E1/Q2)', () => {
  it('lists the seven tiers in order, and only common to epic are for sale', () => {
    expect(RECRUIT_TIERS.map(t => t.id)).toEqual(['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic', 'absurd']);
    expect(RECRUIT_TIERS.filter(t => t.gold).map(t => t.id)).toEqual(['common', 'uncommon', 'rare', 'epic']);
    expect(RECRUIT_TIERS.find(t => t.id === 'legendary')!.line).toBe('Earned: events, the Store, or merge up');
    expect(RECRUIT_TIERS.filter(t => t.way === 'events').map(t => t.line)).toEqual(['Events only', 'Events only']);
  });
  it('quotes: common keeps for half the cheapest hire at level 1; uncommon at the common price; rare/epic at today’s price, +2/+4 levels, with souls', () => {
    const c = board(), type = c.tavern.candidates[0]!, base = recruitLevel(c, 'tavern');
    expect(tierQuote(c, 0)).toEqual({ tier: 'common', gold: Math.round(hirePrice(c) * 0.5), souls: 0, level: 1, forSale: true });
    expect(tierQuote(c, 1)).toEqual({ tier: 'uncommon', gold: hireCostFor(c, type, 'common'), souls: 0, level: base, forSale: true });
    expect(tierQuote(c, 2)).toEqual({ tier: 'rare', gold: hireCostFor(c, type, 'rare'), souls: 5, level: base + 2, forSale: true });
    expect(tierQuote(c, 3)).toEqual({ tier: 'epic', gold: hireCostFor(c, type, 'epic'), souls: 15, level: base + 4, forSale: true });
    expect(tierQuote(c, 4).forSale).toBe(false);
    expect(tierQuote(c, 5).forSale).toBe(false);
  });
});

describe('hireTier: today’s hire at the tier’s price and level', () => {
  it('a rare recruit: the seat refills as hireUnplaced does, gold and souls go, the level is the tier’s (never over the cap)', () => {
    const c = board(), q = tierQuote(c, 2);
    const next = hireTier(c, 2);
    const plain = hireUnplaced(c, 2);
    expect(next.tavern).toEqual(plain.tavern);
    expect(next.gold).toBe(c.gold - q.gold);
    expect(next.souls).toBe(c.souls - q.souls);
    const m = next.monsters.at(-1)!;
    expect(m.rarity).toBe('rare');
    expect(m.level).toBe(Math.min(q.level, monsterLevelCap(next, m)));
    expect(postOf(next, m.uid)).toBeNull(); // unplaced unless asked
    expect(postOf(hireTier(c, 2, { place: true }), m.uid)).not.toBeNull();
  });
  it('refuses legendary and mythic, and a short purse', () => {
    const c = board();
    expect(() => hireTier(c, 4)).toThrow(/not for sale\. Earned: events, the Store, or merge up/);
    expect(() => hireTier(c, 5)).toThrow(/Events only/);
    expect(() => hireTier({ ...c, souls: 0 }, 3)).toThrow(/souls/);
  });
});

describe('the Recruit board with the switch', () => {
  it('off (live): no tier strip, today’s prices', () => {
    setFeature('recruitTiers', false);
    expect(renderToStaticMarkup(<HiringBoard company={board()} act={() => {}} />)).not.toContain('data-recruit-tiers');
  });
  it('on: the seven-tier strip, a tier line on each card, legendary locked with Open Mergers, and a hire is hireTier', () => {
    setFeature('recruitTiers', true);
    const start = board();
    const live = { c: start };
    let mergers = 0;
    function Live() {
      const [c, setC] = useState(start);
      const act: Act = fn => setC(cur => { live.c = fn(cur); return live.c; });
      return <HiringBoard company={c} act={act} onMergers={() => { mergers++; }} />;
    }
    const host = document.createElement('div'); document.body.appendChild(host);
    const root = createRoot(host);
    reactAct(() => root.render(<Live />));
    expect([...host.querySelectorAll('[data-recruit-tiers] li')].map(li => li.getAttribute('data-tier'))).toEqual(RECRUIT_TIERS.map(t => t.id));
    expect(host.querySelector('[data-tier-of="rare"]')!.textContent).toContain('souls');
    const legend = host.querySelector('[data-rarity="legendary"]')!;
    expect(legend.querySelector('.v4-buy')).toBeNull();
    reactAct(() => legend.querySelector<HTMLButtonElement>('[data-tier-mergers]')!.click());
    expect(mergers).toBe(1);
    expect(host.querySelector('[data-rarity="mythic"] [data-tier-mergers]')).toBeNull();
    expect(host.querySelector('[data-tier-locked="mythic"]')!.textContent).toBe('Events only');
    reactAct(() => host.querySelector<HTMLButtonElement>('[data-rarity="epic"] .v4-buy')!.click());
    expect(live.c).toEqual(hireTier(start, 3, { place: true }));
    reactAct(() => root.unmount());
  });
});
