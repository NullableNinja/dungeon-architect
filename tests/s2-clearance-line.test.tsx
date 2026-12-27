// @vitest-environment jsdom
// S2 × E9 leapfrog (preview): the Market Research clearance line on the Dungeons page, under the board-first header.
// Lazy, and only while leapfrog's gate holds the next dungeon; its button goes to the Tavern's Competitor Analysis.
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { setFeature } from '../src/v04/engine/features';
import { clearanceLevel } from '../src/v04/engine/leapfrogView';
import { stampLeapfrog } from '../src/v04/engine/leapfrogSteps';
import { HomeScreen } from '../src/v04/ui/HomeScreen';
import { DungeonsScreen, prefetchStatement } from '../src/v04/ui/DungeonsScreen';
import { finishRaid, startRaid } from '../src/v04/engine/raid';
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
  await settle(); // the lazy chunk
};
/** Wait (up to ~2 s) for the lazy line, or for nothing to come when it shouldn't (the switch off). */
const settle = async (want = true) => {
  for (let i = 0; i < 40; i++) {
    await reactAct(async () => { await new Promise(r => setTimeout(r, 50)); });
    if (!want || host.querySelector('[data-clearance-line]')) return;
  }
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

describe('the clearance line while a statement is up (the Dungeons room shows the statement then)', () => {
  beforeAll(async () => { await prefetchStatement(); });
  it('shows on the statement page too, and goes to the Tavern', async () => {
    setFeature('leapfrog', true);
    const done = finishRaid(startRaid(gated(), 1), true);
    expect(done.lastOutcome).toBeTruthy();
    expect(clearanceLevel(done)).not.toBeNull();
    let target: unknown = null;
    setNavHandler(t => { target = t; });
    await reactAct(async () => { root.render(<DungeonsScreen company={done} act={() => {}} speed={1} onSpeed={() => {}} autopilot="off" />); });
    await settle();
    expect(host.querySelector('.pa-outcome, .v5-outcome')).toBeTruthy();
    expect(host.querySelector('[data-clearance-line]')).toBeTruthy();
    reactAct(() => (host.querySelector('[data-clearance-go]') as HTMLButtonElement).click());
    setNavHandler(null);
    expect(target).toEqual({ room: 'tavern', section: 'competitor' });
  });
});
