import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
// @ts-ignore -- Node built-in test fixture; the browser app deliberately has no Node type dependency.
import { readFileSync } from 'node:fs';
import { decodeSave } from '../src/v04/engine/save';
import type { CompanyState } from '../src/v04/engine/company';
import { setEconLiteR6 } from '../src/v04/engine/econ';
import { applyHires, hireMany, openDeskCount, idleCount, planHires, planStaffEveryDesk, quoteHires, staffEveryDesk } from '../src/v04/engine/bulk';
import { HiringBoard } from '../src/v04/ui/TavernScreen'; // v1.0 S3: monster hiring is the HiringBoard (the Mixer's Recruit; the Tavern is adventurers)
import { StaffingPlan } from '../src/v04/ui/StaffingPlan';
import type { Act } from '../src/v04/ui/act';
import { V2_ACTIVE } from './econGate';
// v0.36.1 (S3): this file tests the legacy Tavern board; Recruit tiers (live from v0.36.1) are tests/s3-recruit-tiers.test.tsx
import { afterAll as afterAllTiers, beforeAll as pinTiersOff } from 'vitest';
import { setFeature as setTiers } from '../src/v04/engine/features';
import { oldPrices } from './fixtures/oldPrices'; // S3: flatHires is live
pinTiersOff(() => setTiers('recruitTiers', false));
afterAllTiers(() => setTiers('recruitTiers', null));

/**
 * Package B step 4 (docs/proposals/pkg-B §3, §5, §6): Tavern bulk hiring ×1 / ×10 / Max with one reveal and the rate
 * card, and "Staff every desk" on Crew. Both need back-office hiring (R1, doc 44 §8): "×10 hire must not ship before R1",
 * so they show only with the flag on. These tests switch the flag on themselves.
 */
const act: Act = () => {};
const load = (name: string): CompanyState => decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8'))!;
let was = false;
beforeAll(() => { was = setEconLiteR6(true); });
afterAll(() => { setEconLiteR6(was); });

describe('Package B bulk hiring (needs R1)', () => {
  for (const save of ['8h', '20h']) {
    it.skipIf(V2_ACTIVE)(`${save}: the quote is exactly what the hires cost, and Max never over-hires`, () => {
      const c = { ...load(save), gold: 1e12 };
      const max = planHires(c, 'max');
      expect(max.n).toBe(Math.max(0, openDeskCount(c) - idleCount(c)));
      const run = hireMany(c, max.n, { place: false });
      expect(quoteHires(c, max.n)).toEqual({ n: run.hired.length, gold: run.gold, vouchers: run.vouchers });
      for (const size of ['1', '10'] as const) { const p = planHires(c, size); const r = applyHires(c, size); expect(r.gold).toBe(p.gold); expect(r.hired).toHaveLength(p.n); }
    });
  }
  it('×10 is all or nothing and says how short you are; vouchers pay first', () => {
    oldPrices(); // the old price ladder: flatHires off for this test
    const c = { ...load('8h'), exitVouchers: 2 };
    const poor = { ...c, gold: 300 };
    const p = planHires(poor, '10');
    expect(p.short).toBe(p.gold - poor.gold);
    expect(applyHires(poor, '10').hired).toHaveLength(0);
    const rich = applyHires({ ...c, gold: 1e7 }, '10');
    expect(rich.hired).toHaveLength(10);
    expect(rich.vouchers).toBe(2);
    expect(rich.company.exitVouchers).toBe(0);
  });
  it('Staff every desk posts the idle, then hires for the rest: every desk filled when the gold allows (8 h)', () => {
    const c = { ...load('8h'), gold: 1e7 };
    const plan = planStaffEveryDesk(c);
    const r = staffEveryDesk(c);
    expect(r.posted).toBe(plan.posted);
    expect(r.hired).toHaveLength(plan.hires.n);
    expect(r.gold).toBe(plan.hires.gold);
    expect(openDeskCount(r.company)).toBe(0);
  });
  it.skipIf(V2_ACTIVE)('the Tavern shows the rate card and the ×1 / ×10 / Max control; Crew\u2019s Staffing plan opens on Staff every desk', () => {
    oldPrices(); // the old price ladder: flatHires off for this test
    const c = load('8h');
    const tavern = renderToStaticMarkup(<HiringBoard company={c} act={act} />);
    expect(tavern).toContain('data-rate-card');
    expect(tavern).toContain('back-office');
    expect(tavern).toContain('data-bulk="tavern"');
    const plan = renderToStaticMarkup(<StaffingPlan company={c} act={act} variant="button" initialOpen />); // Crew's Staffing plan
    expect(plan).toContain('data-staff-every-desk');
    expect(plan).toContain("post 9 idle · hire 7 of 60 · 965 gold"); // 8 h: 1,167 gold pays 7 of the 60 hires
    setEconLiteR6(false);
    try {
      const off = renderToStaticMarkup(<HiringBoard company={c} act={act} />);
      expect(off).not.toContain('data-rate-card');
      expect(off).not.toContain('data-bulk="tavern"'); // "×10 hire must not ship before R1"
    } finally { setEconLiteR6(true); }
  });
});
