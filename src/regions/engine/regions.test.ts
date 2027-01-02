// H1 fh-h1-032 (M7, DA-051–054, docs/109): the regions engine over Q2's region model (src/enterprise/sim/economy.ts,
// with its own pacing guards, L-14) and the M3 wall-clock engine: overtakes open at settle, an acquisition is a quote
// and then the player's confirm (re-checked at settlement, never while away), both DA-054 choices stored, and S7's view
// shapes (src/regions/ui/types.ts).
import { describe, expect, it } from 'vitest';
// @ts-ignore -- Node built-ins (the isolation test reads the engine's own sources)
import { readdirSync, readFileSync } from 'node:fs';
import { ENTERPRISE, autoRate, brandMult, businessIds, companyRate } from '../../enterprise/sim/economy';
import { buy, newEnterprise, restart, settle } from '../../enterprise/engine/enterprise';
import { readEnterprise, serializeEnterprise } from '../../enterprise/engine/save';
import type { Enterprise } from '../../enterprise/engine/types';
import { acquire, quoteFor, regionView } from './regions';
import { HOME } from './content';

const T0 = 5_000_000;
const sec = (n: number) => n * 1000;
const [r2, r3] = ENTERPRISE.regions as [typeof ENTERPRISE.regions[0], typeof ENTERPRISE.regions[0]];

/** A company whose home street runs supervised at `level`, with `cash` Revenue (no time settled yet). */
function strong(level: number, cash = 0): Enterprise {
  const s = newEnterprise(T0);
  const ops = Object.fromEntries(businessIds().map(id => [id, { level, auto: true, running: true, progress: 0 }]));
  return { ...s, econ: { ...s.econ, cash, ops } };
}
/** The smallest home level whose supervised rate passes r2's rival. */
const passing = (() => { for (let l = 1; l <= ENTERPRISE.maxLevel; l++) if (autoRate(strong(l).econ) >= r2.rival.rate) return l; throw new Error('no level passes r2'); })();
const withCash = (s: Enterprise, cash: number): Enterprise => ({ ...s, econ: { ...s.econ, cash } });

describe('the view (S7\'s RegionView)', () => {
  it('a new company: its own district, every rival ahead, each district locked at its rival\'s rating', () => {
    const v = regionView(newEnterprise(T0), T0);
    expect(v.you).toEqual({ name: HOME.company, rate: 0, cash: ENTERPRISE.openingCash });
    expect(v.rivals.map(r => r.rate)).toEqual(ENTERPRISE.regions.map(r => r.rival.rate));
    expect(v.districts[0]).toMatchObject({ id: 'home', status: 'yours' });
    expect(v.districts.slice(1).map(d => [d.id, d.status, d.rival, d.overtakeAt, d.value])).toEqual(
      ENTERPRISE.regions.map(r => [r.id, 'rival', r.rival.id, r.rival.rate, r.acquirePrice]));
    for (const d of v.districts) expect(d.art).toBeTruthy();
  });
  it('the view settles first: time run shows in the cash', () => {
    const s = strong(1);
    expect(regionView(s, T0 + sec(60)).you.cash).toBeGreaterThan(0);
  });
});

describe('overtaking', () => {
  it('passing a rival\'s supervised rating opens its district at the next settle; the next rival stays ahead', () => {
    const s = settle(strong(passing), T0 + sec(1)).state;
    expect(s.econ.regions?.open).toEqual(['r2']);
    for (const b of r2.businesses) expect(s.econ.ops[b.id]).toEqual({ level: 0, auto: false, running: false, progress: 0 });
    const v = regionView(s, T0 + sec(1));
    expect(v.districts.find(d => d.id === 'r2')).toMatchObject({ status: 'open', rival: r2.rival.id });
    expect(v.districts.find(d => d.id === 'r2')!.overtakeAt).toBeUndefined();
    expect(v.districts.find(d => d.id === 'r3')!.status).toBe('rival');
  });
  it('below the rating nothing opens', () => {
    expect(settle(strong(passing - 1), T0 + sec(1)).state.econ.regions?.open ?? []).toEqual([]);
  });
  it('an action that lifts the rate past a rival opens its district at once', () => {
    const s = withCash(strong(passing - 1), 1e30);
    const r = buy(s, businessIds()[0]!, 'max', T0);
    expect(r.ok).toBe(true);
    if (autoRate(r.state.econ) >= r2.rival.rate) expect(r.state.econ.regions?.open).toContain('r2');
  });
});

describe('the quote (S7\'s Quote) and the confirm', () => {
  const opened = () => settle(strong(passing), T0 + sec(1)).state;
  it('no quote for your own district, a rival not yet overtaken or an unknown district', () => {
    const s = opened();
    expect(quoteFor(s, 'home', T0 + sec(1))).toBeNull();
    expect(quoteFor(s, 'r3', T0 + sec(1))).toBeNull();
    expect(quoteFor(s, 'nope', T0 + sec(1))).toBeNull();
  });
  it('an overtaken rival: the price, what transfers, and both DA-054 choices with their numbers', () => {
    const q = quoteFor(opened(), 'r2', T0 + sec(1))!;
    expect(q.district).toBe('r2'); expect(q.rival).toBe(r2.rival.id); expect(q.cost).toBe(r2.acquirePrice);
    expect(q.gains.length).toBeGreaterThan(0);
    expect(q.choices.map(c => c.id)).toEqual(['absorb', 'brand']);
    expect(q.choices[0].effects.join(' ')).toContain(`+${r2.absorbPct}%`);
    expect(q.choices[1].effects.join(' ')).toContain(`+${r2.brandPct}%`);
    expect(q.choices[1].effects.join(' ')).toMatch(/investor restarts/);
    // L-16: absorb lasts the signing run and the next one.
    expect(q.choices[0].effects[0]).toBe(`A bigger boost now: +${r2.absorbPct}% to all Revenue this run and the next.`);
    expect(q.choices[1].effects[0]).toBe(`A lasting share: +${r2.brandPct}% to all Revenue, for good.`);
    for (const c of q.choices) { expect(c.label).toBeTruthy(); for (const e of c.effects) expect(e).toMatch(/[.%a-z]$/); }
  });
  it('confirming without the Revenue refuses with Q2\'s reason and changes nothing', () => {
    const s = opened(), r = acquire(s, 'r2', 'absorb', T0 + sec(1));
    expect(r.ok).toBe(false);
    expect(r.state).toBe(s);
    if (!r.ok) expect(r.reason).toMatch(/^Need .* more Revenue\.$/);
  });
  it('the quote is re-checked when confirming: Revenue spent after the quote refuses', () => {
    const s = withCash(opened(), r2.acquirePrice);
    expect(quoteFor(s, 'r2', T0 + sec(1))).not.toBeNull();
    const spent = buy(s, businessIds()[0]!, 'max', T0 + sec(1)).state;
    expect(spent.econ.cash).toBeLessThan(r2.acquirePrice);
    expect(acquire(spent, 'r2', 'brand', T0 + sec(1)).ok).toBe(false);
  });
  for (const choice of ['absorb', 'brand'] as const) it(`${choice}: pays the price, owns the district, stores the choice, lifts the rate`, () => {
    const s = withCash(opened(), r2.acquirePrice * 2), before = companyRate(settle(s, T0 + sec(2)).state.econ);
    const r = acquire(s, 'r2', choice, T0 + sec(2));
    expect(r.ok).toBe(true);
    expect(r.state.econ.regions?.kept?.r2).toBe(choice);
    expect(r.state.econ.regions?.acquired).toEqual(['r2']);
    expect(brandMult(r.state.econ)).toBeGreaterThan(1);
    expect(companyRate(r.state.econ)).toBeGreaterThan(before);
    const d = regionView(r.state, T0 + sec(2)).districts.find(x => x.id === 'r2')!;
    expect(d).toMatchObject({ status: 'owned', kept: choice });
    expect(quoteFor(r.state, 'r2', T0 + sec(2))).toBeNull();
    const again = acquire(r.state, 'r2', choice, T0 + sec(3));
    expect(again.ok).toBe(false); if (!again.ok) expect(again.reason).toBe('Already acquired.');
  });
  it('an unknown or locked district refuses in plain words', () => {
    const s = withCash(opened(), 1e40);
    for (const id of ['home', 'nope', 'r3']) { const r = acquire(s, id, 'absorb', T0 + sec(1)); expect(r.ok).toBe(false); expect(r.state).toBe(s); }
  });
});

describe('away and restarts', () => {
  it('nothing is ever acquired while away, however rich the company gets', () => {
    const s = withCash(strong(passing), 1e40), r = settle(s, T0 + sec(8 * 3600)).state;
    expect(r.econ.regions?.open).toContain('r2');
    expect(r.econ.regions?.acquired ?? []).toEqual([]);
  });
  it('an investor restart keeps the open districts and the deeds, and the brand\'s share', () => {
    const s = withCash(settle(strong(passing), T0 + sec(1)).state, r2.acquirePrice);
    const a = acquire(s, 'r2', 'brand', T0 + sec(1)).state;
    const rich = { ...a, econ: { ...a.econ, earned: 1e30 } };
    const r = restart(rich, T0 + sec(2));
    expect(r.ok).toBe(true);
    expect(r.state.econ.regions?.open).toContain('r2');
    expect(r.state.econ.regions?.kept?.r2).toBe('brand');
    expect(brandMult(r.state.econ)).toBeCloseTo(1 + r2.brandPct / 100);
    expect(regionView(r.state, T0 + sec(2)).districts.find(d => d.id === 'r2')).toMatchObject({ status: 'owned', kept: 'brand' });
  });
});

describe('saves', () => {
  it('a company with open districts, a deed and absorbed businesses round-trips', () => {
    const s = withCash(settle(strong(passing), T0 + sec(1)).state, r2.acquirePrice);
    const a = acquire(s, 'r2', 'absorb', T0 + sec(1)).state;
    expect(readEnterprise(serializeEnterprise(a)).state).toEqual(a);
  });
  it('mis-shaped region records read as a shape failure, never throwing', () => {
    const s = settle(strong(passing), T0 + sec(1)).state;
    const bad = (regions: unknown) => readEnterprise(JSON.stringify({ ...s, econ: { ...s.econ, regions } })).failure;
    expect(bad({ open: ['nowhere'], acquired: [] })).toBe('shape');
    expect(bad({ open: ['r2'], acquired: ['r3'] })).toBe('shape');
    expect(bad({ open: ['r2'], acquired: ['r2'], kept: { r2: 'merge' } })).toBe('shape');
    expect(bad({ open: ['r2'], acquired: [], absorbing: { r2: -1 } })).toBe('shape');
    expect(bad('r2')).toBe('shape');
    expect(readEnterprise(JSON.stringify({ ...s, econ: { ...s.econ, ops: { ...s.econ.ops, [r3.businesses[0]!.id]: { level: 0, auto: false, running: false, progress: 0 } } } })).failure).toBe('shape');
  });
  it('a save from before regions reads with none open', () => {
    const s = newEnterprise(T0), { regions: _r, ...econ } = s.econ;
    expect(readEnterprise(JSON.stringify({ ...s, econ })).state!.econ.regions).toBeUndefined();
  });
});

describe('isolation', () => {
  it('Revenue only: no imports outside Enterprise and the regions UI\'s types, and no Gold in code', () => {
    const dir = new URL('.', import.meta.url).pathname;
    const allowed = ['../ui/types', '../../enterprise/sim/economy', '../../enterprise/engine/enterprise', '../../enterprise/engine/types'];
    for (const f of readdirSync(dir).filter((x: string) => x.endsWith('.ts') && !x.endsWith('.test.ts'))) {
      const src: string = readFileSync(dir + f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
      const imports = [...src.matchAll(/from '([^']+)'/g)].map(m => m[1]!);
      expect(imports.filter(i => !i.startsWith('./') && !allowed.includes(i)), f).toEqual([]);
      expect(src, f).not.toMatch(/\bgold\b/i);
    }
  });
});

// H1 fh-h1-043 (Q3's full pass, item 5, via the lead): the quote's payback reads as a duration people read, never raw
// minutes: minutes under 2 h, hours under 48 h, then days, and "more than a year" beyond.
describe('payback in words', () => {
  it('minutes, hours, days, more than a year', async () => {
    const { paybackText } = await import('./regions');
    expect(paybackText(0.2)).toBe('Pays back in about 1 min.');
    expect(paybackText(45)).toBe('Pays back in about 45 min.');
    expect(paybackText(119)).toBe('Pays back in about 119 min.');
    expect(paybackText(120)).toBe('Pays back in about 2 h.');
    expect(paybackText(324)).toBe('Pays back in about 5 h.');
    expect(paybackText(1102)).toBe('Pays back in about 18 h.');
    expect(paybackText(48 * 60)).toBe('Pays back in about 2 days.');
    expect(paybackText(300 * 24 * 60)).toBe('Pays back in about 300 days.');
    expect(paybackText(2_300_503)).toBe('Pays back in more than a year.');
    expect(paybackText(Infinity)).toBeNull();
  });
  it('the quote uses it (no raw minutes above two hours)', () => {
    const s = withCash(settle(strong(passing), T0 + sec(1)).state, 0);
    for (const c of quoteFor(s, 'r2', T0 + sec(1))!.choices) for (const e of c.effects) {
      const m = /about (\d+) min/.exec(e);
      if (m) expect(Number(m[1])).toBeLessThan(120);
    }
  });
});

// H1 fh-h1-044 (the lead, from K1's capture): with no supervised rate (or no gain), the quote omits the payback line
// rather than divide by next to nothing.
describe('no payback line without a rate', () => {
  it('an open district while nothing is supervised: the quote has no payback line', () => {
    const s = withCash(settle(strong(passing), T0 + sec(1)).state, r2.acquirePrice);
    const idle = { ...s, econ: { ...s.econ, ops: Object.fromEntries(Object.entries(s.econ.ops).map(([id, o]) => [id, { ...o, auto: false, running: false }])) } };
    const q = quoteFor(idle, 'r2', T0 + sec(1))!;
    expect(q).not.toBeNull();
    for (const c of q.choices) expect(c.effects.some(e => /Pays back/.test(e)), c.id).toBe(false);
    // With a rate, the line is there.
    expect(quoteFor(s, 'r2', T0 + sec(1))!.choices.some(c => c.effects.some(e => /Pays back/.test(e)))).toBe(true);
  });
});
