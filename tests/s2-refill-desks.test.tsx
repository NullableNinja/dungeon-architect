// @vitest-environment jsdom
// S2 places S3's "Refill desks · Free" (the lead, behind `flatHires`): on the Dungeons page (a chip in the tools row, no
// board height) and on a
// clear's statement (for the new, empty dungeon). One tap fills every empty desk; with the switch off it isn't there.
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { dungeonOf, newDungeon } from '../src/v04/engine/dungeon';
import { setFeature } from '../src/v04/engine/features';
import { finishRaid, startRaid } from '../src/v04/engine/raid';
import { emptyDesksIn } from '../src/v04/engine/refill';
import { autoStaff } from '../src/v04/engine/staffing';
import { DungeonChips } from '../src/v04/ui/dungeons/DungeonChips';
import { DungeonsScreen } from '../src/v04/ui/DungeonsScreen';
import type { Act } from '../src/v04/ui/act';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let host: HTMLDivElement, root: Root;
beforeEach(() => { host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
afterEach(() => { reactAct(() => root.unmount()); host.remove(); document.body.innerHTML = ''; setFeature('flatHires', null); });
const noop = () => {};
/** The lazy chunk lands after a few ticks. */
async function settle(sel: string) {
  for (let i = 0; i < 40 && !document.querySelector(sel); i++) await reactAct(async () => { await new Promise(r => setTimeout(r, 10)); });
}
const base = (): CompanyState => { const c = newCompany('s2-refill'); return { ...c, counters: { ...c.counters, raids: 3 }, seen: ['orientation', 'forks', 'cards', 'unlocks:baseline'] }; };

describe('Refill desks on the Dungeons page', () => {
  it('with flatHires on and empty desks: a chip in the tools row, and one tap fills the dungeon', async () => {
    setFeature('flatHires', true);
    const c = base(), d = dungeonOf(c, 1);
    expect(emptyDesksIn(c, 1)).toBeGreaterThan(0);
    let next: CompanyState | null = null;
    const act: Act = f => { next = f(c); };
    await reactAct(async () => { root.render(<DungeonChips company={c} act={act} d={d} raidNo={1} total={10} isFrontier now={0} onSupervisor={noop} onRemodel={noop} onHome={noop} />); });
    await settle('[data-refill-desks]');
    const btn = host.querySelector<HTMLButtonElement>('[data-refill-desks="1"]')!;
    expect(btn, 'the Refill desks chip').toBeTruthy();
    expect(btn.textContent).toMatch(/^Refill desksFree · \d+ empty: \d+ (from the break room|free hires?)/); // the visible words, then the split (sr-only)
    expect(btn.closest('[data-dungeon-chips]'), 'in the tools row (no board height)').toBeTruthy();
    expect(btn.hasAttribute('aria-label'), 'named by its visible words').toBe(false);
    reactAct(() => btn.click());
    expect(next).toBeTruthy();
    expect(emptyDesksIn(next!, 1)).toBe(0);
  });
  it('with the switch off: no button (and its chunk is never asked for)', async () => {
    setFeature('flatHires', false);
    const c = base();
    await reactAct(async () => { root.render(<DungeonChips company={c} act={noop} d={dungeonOf(c, 1)} raidNo={1} total={10} isFrontier now={0} onSupervisor={noop} onRemodel={noop} onHome={noop} />); });
    await reactAct(async () => { await new Promise(r => setTimeout(r, 50)); });
    expect(host.querySelector('[data-refill-desks]')).toBeNull();
  });
});

describe('Refill desks after a clear', () => {
  /** D1 cleared on this raid, D2 open and empty (as tests/v092-gameplay-ui's R-021). */
  const clearedStatement = (): CompanyState => {
    const c0 = autoStaff(base(), 1);
    const c: CompanyState = { ...c0, dungeons: [{ ...dungeonOf(c0, 1), raidsWon: 4 }] };
    let won = finishRaid(startRaid(c, 1), true);
    if (!won.lastOutcome?.newDungeon) won = { ...won, dungeons: [...won.dungeons.map(d => ({ ...d, cleared: true })), ...(won.dungeons.some(d => d.n === 2) ? [] : [newDungeon(won.seed, 2, 0)])], lastOutcome: { ...won.lastOutcome!, cleared: true, newDungeon: 2 } };
    return { ...won, tavern: { ...won.tavern, candidates: [] } };
  };
  it('the statement offers one free tap for the new dungeon, beside Staff the new dungeon', async () => {
    setFeature('flatHires', true);
    const c = clearedStatement();
    expect(emptyDesksIn(c, 2)).toBeGreaterThan(0);
    await reactAct(async () => { root.render(<DungeonsScreen company={c} act={noop} speed={1} onSpeed={noop} autopilot="off" />); });
    await settle('[data-grand-continue]');
    const grand = document.querySelector<HTMLButtonElement>('[data-grand-continue]'); if (grand) reactAct(() => grand.click());
    await settle('[data-refill-desks="2"]');
    expect(document.querySelector('[data-refill-desks="2"]'), 'Refill desks for Dungeon 2').toBeTruthy();
    expect([...document.querySelectorAll('button')].some(b => b.textContent === 'Staff the new dungeon')).toBe(true);
  });
});
