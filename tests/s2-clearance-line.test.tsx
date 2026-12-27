// @vitest-environment jsdom
// S2 × E9 leapfrog (preview): the Market Research clearance line on the Dungeons page, under the board-first header.
// Lazy, and only while leapfrog's gate holds the next dungeon; its button goes to the Tavern's Competitor Analysis.
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { setFeature } from '../src/v04/engine/features';
import { clearanceLevel } from '../src/v04/engine/leapfrogView';
import { stampLeapfrog } from '../src/v04/engine/leapfrogSteps';
import { HomeScreen } from '../src/v04/ui/HomeScreen';
import { setNavHandler } from '../src/v04/ui/help/runStep';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let host: HTMLDivElement, root: Root;
beforeEach(() => { setFeature('rivalLadder', true); host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
afterEach(() => { reactAct(() => root.unmount()); host.remove(); setFeature('rivalLadder', null); setFeature('leapfrog', null); });
/** D1 and D2 cleared, the heroes at ladder step 0: the gate holds D3 (as tests/leapfrog-ui). */
const gated = (): CompanyState => {
  const c = newCompany('s2-lf');
  const s = stampLeapfrog({ ...c, dungeons: c.dungeons.map(d => ({ ...d, cleared: true })), milestones: { cleared: 2 }, rivalLadder: { best: 0, current: 1, lfBase: 0 } });
  return { ...s, dungeons: [...s.dungeons, { ...s.dungeons[0]!, n: 2, cleared: true }] };
};
const mount = async (c: CompanyState) => {
  await reactAct(async () => { root.render(<HomeScreen company={c} act={() => {}} />); });
  await reactAct(async () => { await new Promise(r => setTimeout(r, 30)); }); // the lazy chunk
};

describe('the clearance line on the Dungeons page', () => {
  it('shows under the header while the gate holds, and goes to the Tavern', async () => {
    setFeature('leapfrog', true);
    const c = gated();
    expect(clearanceLevel(c)).not.toBeNull();
    let target: unknown = null;
    setNavHandler(t => { target = t; }); // the app's own navigation (V04App registers it)
    await mount(c);
    const line = host.querySelector('[data-board-first] [data-clearance-line]');
    expect(line).toBeTruthy();
    expect(line!.previousElementSibling?.classList.contains('df-head')).toBe(true); // right under the header
    reactAct(() => (host.querySelector('[data-clearance-go]') as HTMLButtonElement).click());
    setNavHandler(null);
    expect(target).toEqual({ room: 'tavern', section: 'competitor' }); // not 'hire' (now the Mixer's Recruit, S3)
  });
  it('renders nothing with the switch off', async () => {
    setFeature('leapfrog', false);
    await mount(gated());
    expect(host.querySelector('[data-clearance-line]')).toBeNull();
  });
});
