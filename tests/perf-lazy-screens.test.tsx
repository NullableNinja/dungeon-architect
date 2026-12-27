import { describe, expect, it } from 'vitest';
import { Suspense } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { newCompany } from '../src/v04/engine/company';
import { prefetchScreens, TavernPageScreen } from '../src/v04/ui/lazyScreens';
import { TavernPage as EagerTavern } from '../src/v04/ui/hq/TavernPage'; // v1.0 S3: the Tavern is S5's page
import { isBaked, bakedAttr } from '../src/v04/ui/paperBaked';
import { MONSTER_LOOKS, STAFF } from '../src/v04/engine/monsterLooks';
import type { Act } from '../src/v04/ui/act';

/** Performance audit (docs/32): per-tab code splitting and the baked papercraft outline manifest. */
describe('lazy tab screens', () => {
  it('prefetches once, and a prefetched screen renders without suspending, identical to the eager one', async () => {
    const runs: (() => void)[] = [];
    prefetchScreens(run => runs.push(run));
    prefetchScreens(run => runs.push(run)); // idempotent
    expect(runs).toHaveLength(1);
    runs[0]!();
    await import('../src/v04/ui/hq/TavernPage'); // the chunk the prefetch started
    await new Promise(r => setTimeout(r, 0));
    const company = newCompany('lazy-screens');
    const act: Act = () => {};
    const html = renderToStaticMarkup(<Suspense fallback={<i>loading</i>}><TavernPageScreen company={company} act={act} now={() => 0} /></Suspense>);
    expect(html).not.toContain('loading');
    // v1.0 W7 second pass: the recruiter's cameo says a new line on every visit (mount), so the quote is left out.
    const noQuote = (h: string) => h.replace(/<q>[^<]*<\/q>/g, '<q></q>');
    expect(noQuote(html)).toBe(noQuote(renderToStaticMarkup(<EagerTavern company={company} act={act} now={() => 0} />)));
  });
});

describe('baked papercraft outline manifest', () => {
  it('lists the processed hero and combat-monster sprites but no office staff', () => {
    expect(isBaked('v05/characters', 'knight_a_01')).toBe(true);
    for (const looks of Object.values(MONSTER_LOOKS)) for (const look of looks) expect(isBaked('v05/monsters', look)).toBe(true);
    for (const staff of STAFF) expect(isBaked('v05/monsters', staff.id)).toBe(false);
    expect(isBaked('v05/characters', null)).toBe(false);
    expect(bakedAttr('v05/characters', 'knight_a_01')).toEqual({ 'data-baked': '' });
    expect(bakedAttr('v05/characters', 'no_such_look')).toEqual({});
  });
});
