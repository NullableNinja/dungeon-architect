// v1.0 S3 bundle split (K1 and S7's proposal, scheduled by I1): the Temp Agency's idle line is a leaf module, and the
// Staffing plan has a lazy wrapper (K1's ManageDrawerLazy pattern) for DungeonChips and HomeScreen to switch to.
import { describe, expect, it } from 'vitest';
import { Suspense } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { newCompany } from '../src/v04/engine/company';
import { idleLine } from '../src/v04/ui/staffingLines';
import { idleLine as fromPlan, StaffingPlan } from '../src/v04/ui/StaffingPlan';
import { prefetchScreens, StaffingPlanLazy } from '../src/v04/ui/lazyScreens';
import type { Act } from '../src/v04/ui/act';

describe('S3 bundle split', () => {
  it('the idle line lives in a leaf module; StaffingPlan re-exports the same function', () => {
    expect(idleLine(1)).toBe('1 idle monster: staff them first');
    expect(idleLine(3)).toBe('3 idle monsters: staff them first');
    expect(fromPlan).toBe(idleLine);
  });
  it('StaffingPlanLazy: a closed plan with no button of its own renders nothing; once loaded it renders as the eager one', async () => {
    const company = newCompany('s3-split'), act: Act = () => {};
    expect(renderToStaticMarkup(<StaffingPlanLazy company={company} act={act} variant="none" open={false} />)).toBe('');
    prefetchScreens(run => run()); // starts every chunk, the Staffing plan's included
    await import('../src/v04/ui/StaffingPlan');
    await new Promise(r => setTimeout(r, 0));
    const lazy = renderToStaticMarkup(<Suspense fallback={<i>loading</i>}><StaffingPlanLazy company={company} act={act} /></Suspense>);
    expect(lazy).toBe(renderToStaticMarkup(<StaffingPlan company={company} act={act} />));
  });
});
