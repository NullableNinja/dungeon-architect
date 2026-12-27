// @vitest-environment jsdom
// K1 (the lead's ruling, 2026-12-27): E6's post-clear quiet period. While it holds, no guidance surface takes the turn
// (unlock memos, explainers, Spotlight tours, the shift report); the memo that was due waits and shows once it ends.
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { newDungeon } from '../src/v04/engine/dungeon';
import { encodeSave, V04_SAVE_KEY } from '../src/v04/engine/save';
import { pendingAnnouncements } from '../src/v04/engine/unlocks';
import { claimGuide, guideFree, guideQuiet, releaseGuide, resetGuide, setGuideQuiet } from '../src/v04/ui/guide/queue';
import { endTour } from '../src/v04/ui/guide/Spotlight';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('the quiet period in the guidance queue', () => {
  beforeEach(() => resetGuide());
  afterEach(() => resetGuide());

  it('while it holds nobody may take the turn; overlapping reasons all have to end', () => {
    expect(guideFree('memo', 'unlocks')).toBe(true);
    setGuideQuiet('clear', true);
    setGuideQuiet('crew-lesson', true);
    expect(guideQuiet()).toBe(true);
    expect(guideFree('memo', 'unlocks')).toBe(false);
    expect(claimGuide('explainer', 'forge')).toBe(false);
    expect(claimGuide('spotlight', 'dept:traps')).toBe(false);
    setGuideQuiet('clear', false);
    expect(claimGuide('memo', 'unlocks')).toBe(false); // the Crew lesson still holds it
    setGuideQuiet('crew-lesson', false);
    expect(guideQuiet()).toBe(false);
    expect(claimGuide('memo', 'unlocks')).toBe(true);
  });

  it('a surface already holding the turn keeps it; it is free again once released and quiet ends', () => {
    expect(claimGuide('report', 'shift')).toBe(true);
    setGuideQuiet('clear', true);
    expect(guideFree('report', 'shift')).toBe(true);
    releaseGuide('report', 'shift');
    expect(guideFree('report', 'shift')).toBe(false);
    setGuideQuiet('clear', false);
    expect(guideFree('report', 'shift')).toBe(true);
  });

  it('setting it twice is a no-op; resetGuide clears it (tests)', () => {
    setGuideQuiet('clear', true); setGuideQuiet('clear', true);
    setGuideQuiet('clear', false);
    expect(guideQuiet()).toBe(false);
    setGuideQuiet('x', true); resetGuide();
    expect(guideQuiet()).toBe(false);
  });
});

describe('V04App: the unlock memo waits out the quiet period, then shows one building', () => {
  let host: HTMLDivElement, root: Root;
  beforeEach(() => { resetGuide(); endTour(); host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
  afterEach(() => { reactAct(() => root.unmount()); host.remove(); document.body.innerHTML = ''; endTour(); resetGuide(); localStorage.clear(); });

  it('no memo while quiet; Trap building and Workplace Incidents after', async () => {
    const { V04App } = await import('../src/v04/ui/V04App');
    const base = newCompany('k1-quiet', 0);
    const d1 = { ...base.dungeons[0]!, cleared: true, raidsWon: 5 };
    const c: CompanyState = { ...base, dungeons: [d1, newDungeon(base.seed, 2, 0)], counters: { ...base.counters, raids: 6, raidsWon: 5 },
      seen: ['orientation', 'orientation-offer', 'forks', 'cards', 'managers', 'unlocks:baseline'] };
    expect(pendingAnnouncements(c)).toEqual(['traps', 'treasury', 'forge', 'incidents']);
    localStorage.setItem(V04_SAVE_KEY, encodeSave(c, 0));
    const settle = async (ms: number) => { await reactAct(async () => { await new Promise(r => setTimeout(r, ms)); }); };
    const rows = () => [...document.querySelectorAll('.v8u-card [data-unlock]')].map(e => e.getAttribute('data-unlock'));
    setGuideQuiet('e6:post-clear', true);
    reactAct(() => root.render(<V04App />));
    await settle(1200);
    expect(rows()).toEqual([]); // the clear ceremony's run: nothing else speaks
    reactAct(() => setGuideQuiet('e6:post-clear', false));
    await settle(1200);
    expect(rows()).toEqual(['traps', 'incidents']); // then one building, the rest paced
  }, 30_000); // renders the whole V04App
});
