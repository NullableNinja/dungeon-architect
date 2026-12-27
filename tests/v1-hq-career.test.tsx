// @vitest-environment jsdom
// S5 (doc 78): the Career sheet (Lane 4 prototype `hq`): the ladder, what the next rank gives, five attributes with what
// each raises and a ×1 / ×10 / Max chip, Upgrade toward promotion, and a promotion button that is always there.
import { act as rAct } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it } from 'vitest';
import type { CompanyState } from '../src/v04/engine/company';
import { newCompany } from '../src/v04/engine/company';
import { MAX_RANK } from '../src/v04/engine/data';
import { rankCap } from '../src/v04/engine/economy';
import { promotionGains } from '../src/v04/engine/promotion';
import { CORES } from '../src/v04/engine/types';
import { CareerSheet } from '../src/v04/ui/hq/CareerSheet';
import { setBulkMode } from '../src/v04/ui/empire/BulkControl';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
async function render(c: CompanyState) {
  const host = document.createElement('div'); document.body.appendChild(host);
  const root = createRoot(host);
  const calls: ((c: CompanyState) => CompanyState)[] = [];
  await rAct(async () => root.render(<CareerSheet company={c} act={fn => { calls.push(fn); }} />));
  return { host, calls, done: async () => { await rAct(async () => root.unmount()); host.remove(); } };
}
const ready = (): CompanyState => {
  const c = newCompany('s5-ready');
  return { ...c, attributes: Object.fromEntries(CORES.map(k => [k, rankCap(1)])) as CompanyState['attributes'], counters: { ...c.counters, raidsWon: 99 } };
};

describe('the Career sheet', () => {
  it('a fresh company: twelve rungs, what rank 2 gives, five attributes, the walkthrough hook on Might only', async () => {
    const r = await render(newCompany('s5-fresh'));
    expect(r.host.querySelectorAll('.hq-ladder > li')).toHaveLength(MAX_RANK);
    expect(r.host.querySelector('.hq-ladder > [aria-current="step"]')!.textContent).toBe('1');
    const gives = r.host.querySelector('[data-next-rank="2"]')!;
    for (const g of promotionGains(2).filter(g => g.id !== 'training')) expect(gives.textContent).toContain(g.text);
    expect(gives.textContent).toContain(`Upgrade cap Lv ${rankCap(1)} → ${rankCap(2)}`);
    expect(r.host.querySelectorAll('.hq-attr')).toHaveLength(5);
    expect(r.host.querySelectorAll('[data-intro="hq-might"]')).toHaveLength(1);
    expect(r.host.querySelector('[data-core="might"] [data-intro="hq-might"]')).not.toBeNull();
    expect(r.host.querySelector('[data-core="might"]')!.textContent).toContain('Attack and crit damage');
    await r.done();
  });
  it('the promotion button is always there: disabled with the reason until ready, then it files the promotion', async () => {
    const a = await render(newCompany('s5-not'));
    const btn = a.host.querySelector<HTMLButtonElement>('[data-promote]')!;
    expect(btn.getAttribute('aria-disabled')).toBe('true');
    expect(btn.textContent).toMatch(/Upgrade 50 more levels/);
    await rAct(async () => btn.click());
    expect(a.calls).toHaveLength(0);
    await a.done();
    const b = await render(ready());
    const go = b.host.querySelector<HTMLButtonElement>('[data-promote]')!;
    expect(go.getAttribute('aria-disabled')).toBeNull();
    expect(go.textContent).toContain('Rank 2');
    await rAct(async () => go.click());
    expect(b.calls).toHaveLength(1);
    expect(b.calls[0]!(ready()).rank).toBe(2);
    await b.done();
  });
  it('the ×10 chip buys ten levels a tap (the engine’s own purchase)', async () => {
    setBulkMode('training', 'x10');
    const c = { ...newCompany('s5-x10'), gold: 1e9 };
    const r = await render(c);
    expect(r.host.querySelector('.k-chip[aria-pressed="true"]')!.textContent).toBe('×10');
    await rAct(async () => r.host.querySelector<HTMLButtonElement>('[data-core="grit"] .hq-attr-buy')!.click());
    expect(r.calls[0]!(c).attributes.grit).toBe(10);
    setBulkMode('training', 'x1');
    await r.done();
  });
  it('at the top of the ladder: no next rank, no promotion button', async () => {
    const r = await render({ ...newCompany('s5-top'), rank: MAX_RANK });
    expect(r.host.querySelector('[data-promote]')).toBeNull();
    expect(r.host.querySelector('[data-top]')).not.toBeNull();
    await r.done();
  });
});

describe('the promotion ceremony on the kit (PromotionCard)', () => {
  it('says the rank, the new title, every changed number but the cap (which is the lock chip), and the next goal', async () => {
    const { renderToStaticMarkup } = await import('react-dom/server');
    const { PromotionCardBody: PromotionCard } = await import('../src/v04/ui/hq/PromotionCardBody'); // the card (PromotionCard.tsx is its lazy shell)
    const { rankTitle } = await import('../src/v04/engine/content');
    const html = renderToStaticMarkup(<PromotionCard rank={8} still />);
    expect(html).toContain(`Promoted · rank 8 of ${MAX_RANK}`);
    expect(html).toContain(rankTitle(8));
    for (const g of promotionGains(8).filter(g => g.id !== 'training')) expect(html).toContain(g.text.replace(/&/g, '&amp;'));
    expect(html).toContain(`Upgrade cap Lv ${rankCap(7)} → ${rankCap(8)}`);
    expect(html).toContain('class="hq-promo-badge v1-ceremony-seal"'); // the reward ladder anchors here
    expect(html).not.toContain('confetti'); // still: no burst
  });
});

describe('the Career sheet on E8\'s caps', () => {
  it('caps on, a fresh company: "Rank cap 2 · rises at Dungeon 3" sits under "Rank 2 gives"', async () => {
    const { setFeature } = await import('../src/v04/engine/features');
    setFeature('caps', true);
    try {
      const r = await render(newCompany('s5-caps'));
      expect(r.host.querySelector('[data-next-rank] [data-rank-cap-chip]')!.textContent).toBe('Rank cap 2 · rises at Dungeon 3');
      await r.done();
    } finally { setFeature('caps', false); }
    const off = await render(newCompany('s5-caps-off'));
    expect(off.host.querySelector('[data-rank-cap-chip]')).toBeNull(); // caps off: today's rule, no dungeon cap
    await off.done();
  });
});

describe('Max affordable by default (Tommy: "+9 · 145K gold" with 25.9K in the wallet)', () => {
  it('with too little gold for one level, the button shows one level\'s price, disabled, and when it will be affordable', async () => {
    setBulkMode('training', 'max');
    const base = newCompany('s5-poor');
    const c = { ...base, gold: 1, attributes: { ...base.attributes, might: 5 } };
    const r = await render(c);
    const might = r.host.querySelector('[data-core="might"]')!;
    const btn = might.querySelector<HTMLButtonElement>('.hq-attr-buy')!;
    expect(btn.querySelector('.k-btn-label')!.textContent).toBe('+1');
    expect(btn.querySelector('.k-btn-sub')!.textContent).toMatch(/ gold$/);
    expect(btn.getAttribute('aria-disabled')).toBe('true');
    expect(might.querySelector('[data-wait]')!.textContent).toMatch(/^(raid to earn it|in .+ at .+\/h)$/);
    await r.done();
  });
});
