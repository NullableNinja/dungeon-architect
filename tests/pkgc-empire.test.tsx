// @vitest-environment jsdom
// Package C (docs/proposals/pkg-C), step 1 on today's rules: the bulk plan, Branch Offices and Level all, Silent
// Partners, the Career layout and the promotion's "What you got". Change 20261225-claude-pkgC-build-001.
// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { buyAttribute } from '../src/v04/engine/actions';
import { addXp } from '../src/v04/engine/actions';
import { buyoutShares, shareMult } from '../src/v04/engine/buyout';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { managerLevelCost, SUPERVISOR_INCOME } from '../src/v04/engine/data05';
import { claimIncome, dungeonOf, levelUpManager } from '../src/v04/engine/dungeon';
import { bulkPlan, runPlan } from '../src/v04/engine/empireBulk';
import { branchRate, branchRows, cycleSeconds, levelAllPlan, levelStep, nextMilestone, supervisorRuleText, totalTakings } from '../src/v04/engine/branches';
import { offerAt, partnersView } from '../src/v04/engine/partners';
import { careerView, nextUnlock, promotionGains, trainToPromotion } from '../src/v04/engine/promotion';
import { attributeCost } from '../src/v04/engine/economy';
import { CORES } from '../src/v04/engine/types';
import { decodeSave } from '../src/v04/engine/save';
import { BranchOffices } from '../src/v04/ui/empire/BranchOffices';
import { SilentPartners } from '../src/v04/ui/Buyout';
import { PromotionGains } from '../src/v04/ui/empire/PromotionGains';
import { Career, coreStep } from '../src/v04/ui/empire/Career';
import { recommendNode } from '../src/v04/ui/StrategyBoard';
import { V2_ACTIVE } from './econGate';

const load = (name: string): CompanyState => decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8') as string);
const act = () => {};
const NOW = 1_800_000_000_000;
/** The 20 h golden save with every supervisor just collected at NOW. */
const at20 = (): CompanyState => { const c = load('20h'); return { ...c, lastActive: NOW, dungeons: c.dungeons.map(d => ({ ...d, lastClaim: NOW })) }; };

describe('Package C bulk plan (×1 / ×10 / Next / Max)', () => {
  const c = { ...newCompany('pkgc-bulk'), gold: 50_000 };
  it('prices each mode as the sum of the engine’s own prices and runs as that many engine calls', () => {
    for (const [mode, want] of [['x1', 1], ['x10', 10]] as const) {
      const plan = bulkPlan(c, coreStep('might'), mode, 7);
      expect(plan.count).toBe(want);
      let sum = 0; for (let l = c.attributes.might + 1; l <= c.attributes.might + want; l++) sum += attributeCost(l, c.rank);
      expect(plan.cost).toBe(sum);
      let manual = c; for (let i = 0; i < want; i++) manual = buyAttribute(manual, 'might');
      expect(runPlan(c, coreStep('might'), plan.count)).toEqual(manual);
    }
    expect(bulkPlan(c, coreStep('might'), 'next', 7).count).toBe(7);
  });
  it('Max buys as many as the wallet covers and stops at the cap; ×10 is priced in full even when short', () => {
    const max = bulkPlan(c, coreStep('might'), 'max');
    expect(max.affordable).toBe(true);
    expect(max.cost).toBeLessThanOrEqual(c.gold);
    expect(max.after.attributes.might).toBe(10); // the rank-1 cap
    const poor = { ...c, gold: 0, attributes: { ...c.attributes, might: 3 } };
    const ten = bulkPlan(poor, coreStep('might'), 'x10');
    expect(ten.count).toBe(7); // up to the cap
    expect(ten.cost).toBeGreaterThan(0);
    expect(ten.affordable).toBe(false);
    expect(bulkPlan(poor, coreStep('might'), 'max').count).toBe(0);
  });
});

describe('Package C Branch Offices on today’s rules', () => {
  it('a row per cleared dungeon with the rate the next Collect pays, the next ×2 and a bulk price', () => {
    const c = at20();
    const rows = branchRows(c, 'next', NOW);
    expect(rows.length).toBe(c.dungeons.filter(d => d.cleared || d.manager).length);
    for (const r of rows) if (r.state === 'supervised') {
      expect(r.milestone.at % 10).toBe(0);
      expect(r.milestone.at).toBeGreaterThan(r.level);
      expect(r.plan!.count).toBe(r.milestone.at - r.level); // Next = up to the next ×2
      expect(r.cycle).toBe(cycleSeconds(r.n));
    }
    // The row's rate is what an hour of present play banks (claimIncome, share bonus included).
    const d = c.dungeons.find(x => x.manager && !('interim' in x.manager))!;
    const later = claimIncome({ ...c, lastActive: NOW + 3_600_000 }, d.n, NOW + 3_600_000, addXp);
    expect(Math.abs((later.gold - c.gold) - branchRate(c, d)) / branchRate(c, d)).toBeLessThan(0.01);
    expect(totalTakings(c)).toBeGreaterThan(0);
  });
  it('a level step is the engine’s own levelUpManager after banking the branch', () => {
    const c = { ...at20(), gold: 1e12 };
    const d = c.dungeons.find(x => x.manager)!;
    const step = levelStep(d.n, NOW)(c)!;
    expect(step.cost).toBe(managerLevelCost(d.n, d.manager!.level));
    expect(step.next).toEqual(levelUpManager(claimIncome(c, d.n, NOW, addXp), d.n));
  });
  it.skipIf(V2_ACTIVE)('Level all never buys outside its window, best value first, and is the same as making those buys by hand', () => {
    const c = { ...at20(), gold: 5e6 };
    for (const w of [0.25, 1, 8]) {
      const plan = levelAllPlan(c, w, NOW);
      expect(plan.buys.length).toBeGreaterThan(0);
      for (const b of plan.buys) expect(b.payback).toBeLessThanOrEqual(w);
      expect(plan.after.gold).toBeGreaterThanOrEqual(0);
      expect(plan.after.gold).toBe(c.gold - plan.cost);
      expect(levelAllPlan(c, w, NOW)).toEqual(plan); // deterministic
    }
    expect(levelAllPlan(c, 8, NOW).buys.length).toBeGreaterThanOrEqual(levelAllPlan(c, 1, NOW).buys.length);
    const none = levelAllPlan({ ...c, gold: 0 }, 1, NOW);
    expect(none.buys).toEqual([]);
    expect(none.reason).toBe('Not enough gold yet');
    expect(levelAllPlan(newCompany('pkgc-none'), 1, NOW).reason).toBe('Hire a supervisor first');
  });
  it('the C-13 copy names the real per-level rate (15% past Dungeon 4)', () => {
    expect(supervisorRuleText(2)).toContain(`${SUPERVISOR_INCOME.levelPct}%`);
    expect(supervisorRuleText(5)).toContain(`${SUPERVISOR_INCOME.lateLevelPct}%`);
    expect(nextMilestone(17)).toBe(20);
  });
  it('renders the strip, the rows and Level all with its plan priced', () => {
    const html = renderToStaticMarkup(<BranchOffices company={{ ...at20(), gold: 5e6 }} act={act} now={() => NOW} />);
    expect(html).toContain('Takings, every branch');
    expect(html.match(/class="em-row"/g)!.length).toBeGreaterThan(5);
    expect(html).toContain('Level all, best value first');
    expect(html).toMatch(/\+\d+ Lv/);
    expect(html).toContain('Pays back in');
  });
});

describe('Package C Silent Partners on today’s shares', () => {
  it.skipIf(V2_ACTIVE)('the offer, what it makes, the forecasts and the advice in numbers', () => {
    const c = at20();
    const v = partnersView(c);
    expect(v.offer).toBe(buyoutShares(c));
    expect(v.multAfter).toBeCloseTo(shareMult({ shares: (c.shares ?? 0) + v.offer }), 10);
    expect(v.forecasts[0]!.offer).toBe(v.offer);
    expect(v.forecasts[1]!.offer).toBeGreaterThanOrEqual(2 * v.offer);
    expect(v.forecasts[2]!.at).toBeGreaterThanOrEqual(15);
    expect(offerAt(5)).toBe(3); // today's first offer: +6%
    const first = partnersView({ ...newCompany('pkgc-d5'), dungeons: Array.from({ length: 6 }, (_, i) => ({ ...newCompany('pkgc-d5').dungeons[0]!, n: i + 1, cleared: i < 5 })) });
    expect(first.offer).toBe(3);
    expect(first.advice.tone).toBe('wait'); // C-21: +6% resets rank and training; the screen says to wait
    expect(first.advice.text).toMatch(/At D\d+ .* the offer is \d+ shares/);
    const html = renderToStaticMarkup(<SilentPartners company={c} act={act} onNotice={act} onDone={act} />);
    for (const s of ['Offer on the table', 'You keep', 'Starts over', 'Sell the company', `+${v.offer}`]) expect(html).toContain(s);
  });
});

describe('Package C Career layout and the promotion’s What you got', () => {
  it('Train to the promotion buys every attribute to the cap, cheapest first, as engine calls', () => {
    const c = { ...newCompany('pkgc-train'), gold: 1e7 };
    const t = trainToPromotion(c);
    expect(t.complete).toBe(true);
    for (const k of CORES) expect(t.after.attributes[k]).toBe(10);
    expect(c.gold - t.after.gold).toBe(t.cost);
    const full = trainToPromotion({ ...c, gold: 0 }, true);
    expect(full.levels).toBe(t.levels);
    expect(full.cost).toBe(t.cost);
    expect(careerView(t.after).done).toBe(50);
  });
  it('the ceremony lists every number a promotion changes, read from the rules', () => {
    const r4 = promotionGains(4).map(g => g.id);
    expect(r4).toEqual(expect.arrayContaining(['stats', 'gems', 'training', 'levels', 'directors', 'offline', 'tier:rare']));
    expect(promotionGains(3).map(g => g.id)).toEqual(expect.arrayContaining(['desks', 'forge']));
    expect(promotionGains(2).map(g => g.id)).toEqual(expect.arrayContaining(['tuning', 'slots']));
    expect(nextUnlock(1)).toEqual({ rank: 2, text: expect.any(String) });
    const html = renderToStaticMarkup(<PromotionGains rank={5} />);
    expect(html).toContain('What you got');
    expect(html).toContain('+15% all crew stats');
    expect(html).toContain('+20 gems');
  });
  it('the Career shows the title, the next promotion, five tiles and one primary', () => {
    const html = renderToStaticMarkup(<Career company={{ ...newCompany('pkgc-career'), gold: 500 }} act={act} />);
    expect(html.match(/class="em-tile"/g)).toHaveLength(5);
    expect(html).toContain('This rank: 0 of 50 training levels');
    expect(html.match(/class="em-primary/g)).toHaveLength(1);
  });
  it('the Strategy Board recommends the closest milestone', () => {
    expect(recommendNode(newCompany('pkgc-rec'))).not.toBeNull();
    const full = { ...newCompany('pkgc-full'), talents: { operations: 10, hr: 10, finance: 10, rnd: 10 } };
    expect(recommendNode(full)).toBeNull();
  });
  it('the board, the roster and the dungeon numbers are untouched (no save field, no rule)', () => {
    const c = at20();
    expect(dungeonOf(c, 1).manager).toEqual(load('20h').dungeons[0]!.manager);
  });
});
