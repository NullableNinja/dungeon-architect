import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
// @ts-ignore -- Node built-in test fixture; the browser app deliberately has no Node type dependency.
import { readFileSync } from 'node:fs';
import { decodeSave } from '../src/v04/engine/save';
import type { CompanyState } from '../src/v04/engine/company';
import { levelItem } from '../src/v04/engine/actions';
import { applyForge, CHEST_MAX, openChests, planChests, planForge, wornInOrder } from '../src/v04/engine/bulk';
import { chestPrice, openChest } from '../src/v04/engine/treasury';
import { crewPower, filledDesks, mergeLedger } from '../src/v04/engine/staffing';
import { GearScreen } from '../src/v04/ui/GearScreen';
import { AutoMergeButton } from '../src/v04/ui/StaffingPlan';
import { BulkControl } from '../src/v04/ui/bulk/BulkControl';
import type { Act } from '../src/v04/ui/act';
import { V2_ACTIVE } from './econGate';

/**
 * Package B build step 1 (docs/proposals/pkg-B §6–§8): the bulk kit, the Forge's "Optimise and upgrade" Max, Treasury ×10
 * and the merge preview totals. No rule changes: every bulk action is the engine's single action repeated, so these
 * tests check the plan against the single action run by hand.
 */
const act: Act = () => {};
const load = (name: string): CompanyState => decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8'))!;
const levels = (c: CompanyState) => c.inventory.reduce((t, i) => t + i.level, 0);

describe('Package B Forge bulk upgrade', () => {
  const c8 = load('8h');
  it.skipIf(V2_ACTIVE)('Max goes round the worn gear front-line first and spends what the plan says, no more', () => {
    const plan = planForge(c8, 'max');
    expect(plan.levels).toBeGreaterThan(10);
    expect(plan.bones).toBeLessThanOrEqual(c8.bones);
    const after = applyForge(c8, 'max');
    expect(after.bones).toBe(c8.bones - plan.bones);
    expect(after.gold).toBe(c8.gold - plan.gold);
    expect(levels(after) - levels(c8)).toBe(plan.levels);
    // Round-robin: the first item in Forge order is levelled before any item gets a second level.
    expect(plan.steps[0]).toBe(wornInOrder(c8)[0]!.uid);
    const firstRepeat = plan.steps.findIndex((u, i) => plan.steps.indexOf(u) !== i);
    if (firstRepeat >= 0) expect(new Set(plan.steps.slice(0, firstRepeat)).size).toBe(firstRepeat);
    // The same as tapping levelItem by hand, step by step.
    let byHand = c8;
    for (const uid of plan.steps) byHand = levelItem(byHand, uid);
    expect(byHand.inventory).toEqual(after.inventory);
  });
  it.skipIf(V2_ACTIVE)('×1 and ×10 stop at one and ten levels; All is +1 on every worn item and says how short you are', () => {
    expect(planForge(c8, '1').levels).toBe(1);
    expect(planForge(c8, '10').levels).toBe(10);
    const all = planForge(c8, 'all');
    expect(all.levels).toBe(wornInOrder(c8).length);
    expect(all.shortBones).toBe(Math.max(0, all.bones - c8.bones));
    expect(all.shortBones).toBeGreaterThan(0); // 755 bones don't cover +1 on every worn item at 8 h
    expect(applyForge(c8, 'all')).toBe(c8); // short: nothing is spent
    const rich = { ...c8, bones: 1e9, gold: 1e12 };
    expect(levels(applyForge(rich, 'all')) - levels(rich)).toBe(all.levels);
  });
  it('Optimise puts better spare gear on first; a raid skips it', () => {
    const p = planForge(c8, 'max', { optimise: true });
    expect(p.swaps).toBeGreaterThanOrEqual(0);
    expect(planForge({ ...c8, raid: { dungeon: 1 } as CompanyState['raid'] }, 'max', { optimise: true }).swaps).toBe(0);
  });
});

describe('Package B Treasury ×10', () => {
  const c = { ...load('8h'), gold: 1e7 };
  it.skipIf(V2_ACTIVE)('opens ten crates exactly as ten single openings (same seeds, same price, same pity)', () => {
    const price = chestPrice(c, 'supply');
    const ten = openChests(c, 'supply', 10);
    let one = c;
    for (let k = 0; k < 10; k++) one = openChest(one, 'supply').company;
    expect(ten.opened).toBe(10);
    expect(ten.company).toEqual(one);
    expect(ten.company.gold).toBe(c.gold - 10 * price);
    expect(ten.items).toHaveLength(20);
    expect(planChests(c, 'supply', '10')).toMatchObject({ n: 10, cost: 10 * price, short: 0 });
  });
  it.skipIf(V2_ACTIVE)('Max opens what the gold pays for, up to the cap; ×10 says how short you are', () => {
    const price = chestPrice(c, 'supply');
    const poor = { ...c, gold: price * 3 + 1 };
    expect(planChests(poor, 'supply', 'max').n).toBe(3);
    expect(planChests(poor, 'supply', '10').short).toBe(10 * price - poor.gold);
    expect(planChests(c, 'supply', 'max').n).toBe(CHEST_MAX);
    expect(openChests(poor, 'supply', 10).opened).toBe(3); // stops at the first crate it can't pay for
  });
  it('the Treasury card shows the size control with the total', () => {
    const html = renderToStaticMarkup(<GearScreen company={{ ...c, prefs: { ...c.prefs, showAllFeatures: true } }} act={act} initialTab="treasury" />);
    expect(html).toContain('data-bulk="chest-supply"');
    expect(html).toMatch(/data-bulk-size="10"/);
  });
});

describe('Package B merge preview totals (8 h golden save)', () => {
  const c = { ...load('8h'), gold: 1e7 }; // after Collect all and then some: every Merger can be paid for
  it.skipIf(V2_ACTIVE)('the ledger is the engine’s own auto-merge: who leaves, desks emptied, crew power before and after', () => {
    const L = mergeLedger(c);
    expect(L.merges).toHaveLength(6);
    expect(L.staffBefore - L.staffAfter).toBe(12);
    expect(L.leave).toBe(12);
    expect(L.filledBefore).toBe(filledDesks(c));
    expect(L.filledAfter).toBe(filledDesks(L.company));
    expect(L.powerBefore).toBe(crewPower(c));
    expect(L.powerAfter).toBe(crewPower(L.company));
    expect(L.fees).toBe(6 * 429);
    expect(L.merges.every(m => m.resultPower! > m.keepPower!)).toBe(true);
  });
  it.skipIf(V2_ACTIVE)('the sheet puts the totals first and one row per Merger', () => {
    const html = renderToStaticMarkup(<AutoMergeButton company={c} act={act} onNotice={() => {}} initialOpen />);
    expect(html).toContain('data-merge-ledger');
    expect(html).toContain('12 leave');
    expect(html).toContain('Desks filled');
    expect(html).toContain('Crew power');
    expect(html.indexOf('data-merge-ledger')).toBeLessThan(html.indexOf('data-merge-preview'));
    expect(html).toContain('Confirm · 6 mergers');
  });
});

describe('Package B bulk control', () => {
  it('shows every size, the total line and a commit that carries its reason when it cannot act', () => {
    const html = renderToStaticMarkup(<BulkControl room="t" sizes={['1', '10', 'max', 'all']} initial="max" label="How many" onCommit={() => {}}
      quote={s => ({ line: `line ${s}`, commit: `go ${s}`, reason: s === 'max' ? 'Need 5 more bones' : null })} />);
    for (const s of ['×1', '×10', 'Max', 'All']) expect(html).toContain(s);
    expect(html).toContain('line max');
    expect(html).toMatch(/data-bulk-commit="true" disabled/);
    expect(html).toContain('Need 5 more bones');
    expect(html).toMatch(/aria-checked="true"[^>]*data-bulk-size="max"/);
  });
  it('the Forge opens on Max: "Optimise and upgrade", with the per-item rows folded and the plain explanation', () => {
    const c = load('8h');
    const html = renderToStaticMarkup(<GearScreen company={{ ...c, prefs: { ...c.prefs, showAllFeatures: true } }} act={act} initialTab="forge" />);
    expect(html).toContain('Optimise and upgrade');
    expect(html).toContain('data-forge-one');
    expect(html).toContain('data-forge-explain');
  });
});
