// @vitest-environment jsdom
// docs/audits/61_QA_V011.md, the two Tavern findings (20261225-claude-fixes-001): a free hire's button says it is free
// and what the next hire costs; the "Hired ✓" rest belongs to the recruit who was hired, not to the card's slot.
import { act as reactAct, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { hireCostFor } from '../src/v04/engine/roster';
import { TUNING } from '../src/v04/engine/data';
import { abbreviate } from '../src/v04/engine/format';
import type { Act } from '../src/v04/ui/act';
import { HIRE_COOLDOWN_MS, HiringBoard } from '../src/v04/ui/TavernScreen'; // v1.0 S3: monster hiring is the HiringBoard (the Mixer's Recruit; the Tavern is adventurers)
// v0.36.1 (S3): this file tests the legacy Tavern board; Recruit tiers (live from v0.36.1) are tests/s3-recruit-tiers.test.tsx
import { afterAll as afterAllTiers, beforeAll as pinTiersOff } from 'vitest';
import { setFeature as setTiers } from '../src/v04/engine/features';
import { oldPrices } from './fixtures/oldPrices'; // S3: flatHires is live
pinTiersOff(() => setTiers('recruitTiers', false));
afterAllTiers(() => setTiers('recruitTiers', null));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let host: HTMLDivElement, root: Root;
beforeEach(() => { host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
afterEach(() => { reactAct(() => root.unmount()); host.remove(); document.body.innerHTML = ''; vi.useRealTimers(); });
const mount = (ui: React.ReactNode) => reactAct(() => root.render(ui));
const cards = () => [...host.querySelectorAll<HTMLElement>('.v4-candidates [data-candidate]')];
const buyOf = (card: HTMLElement) => card.querySelector<HTMLButtonElement>('.v4-buy')!;
/** A company with exactly `n` on staff (clones of the starting crew), so `TUNING.freeHires - n` free hires are left. */
const staffed = (seed: string, n: number, gold: number): CompanyState => {
  const c = newCompany(seed);
  return { ...c, gold, monsters: Array.from({ length: n }, (_, i) => ({ ...c.monsters[i % c.monsters.length]!, uid: `m:qa${i}` })) };
};

function Live({ start }: { start: CompanyState }) {
  const [company, setCompany] = useState(start);
  const act: Act = fn => setCompany(cur => { try { return fn(cur); } catch { return cur; } });
  return <HiringBoard company={company} act={act} />;
}

describe('QA 61 #2: a free hire says it is free, and what the next one costs', () => {
  it('with one free hire left, every free card reads "Hire · Free" and names the next price', () => {
    oldPrices(); // the old price ladder: flatHires off for this test
    const c = staffed('qa61-free', TUNING.freeHires - 1, 0);
    const freeLeft = TUNING.freeHires - c.monsters.length;
    expect(freeLeft).toBe(1); // the audit's case: four on staff, one free hire left
    mount(<HiringBoard company={c} act={() => {}} />);
    const next = abbreviate(hireCostFor(c, 'goblin_grunt', 'common', c.monsters.length + freeLeft));
    expect(cards().length).toBeGreaterThan(1);
    for (const card of cards()) {
      const b = buyOf(card);
      expect(b.disabled).toBe(false); // tapping any of them spends the free hire
      expect(b.textContent).toMatch(/^Hire · Free/);
      expect(b.textContent).toContain('Your last free hire');
      expect(b.textContent!.replace(/\s+/g, ' ')).toContain(`next from ${next}`);
      expect(b.textContent).not.toContain('after your free hire');
    }
  });
  it('with free hires to spare there is no next-price note; with none left the price is plain', () => {
    oldPrices(); // the old price ladder: flatHires off for this test
    const spare = staffed('qa61-spare', 0, 0); // more free hires left than cards on the board
    mount(<HiringBoard company={spare} act={() => {}} />);
    expect(cards().length).toBeLessThanOrEqual(TUNING.freeHires);
    for (const card of cards()) expect(buyOf(card).textContent).toBe('Hire · Free');
    const paid = staffed('qa61-paid', TUNING.freeHires, 1e6);
    mount(<HiringBoard company={paid} act={() => {}} />);
    for (const card of cards()) expect(buyOf(card).textContent).not.toMatch(/Free|free hire/);
  });
});

describe('QA 61 #3: "Hired ✓" belongs to the recruit, not the card slot', () => {
  it('the replacement recruit in the same slot shows its own Hire action, resting only through the double-tap window', () => {
    vi.useFakeTimers();
    mount(<Live start={{ ...newCompany('qa61-hired'), gold: 1e6 }} />);
    const before = cards()[1]!.querySelector('strong')!.textContent;
    reactAct(() => { buyOf(cards()[1]!).click(); });
    const card = cards()[1]!;
    expect(card.querySelector('strong')!.textContent).not.toBe(before); // a new face took the seat
    expect(buyOf(card).textContent).not.toContain('Hired ✓');
    expect(buyOf(card).textContent).toMatch(/^Hire · /);
    expect(buyOf(card).disabled).toBe(true); // the playtest-audit guard: a double-tap cannot hire the unseen replacement
    expect(host.textContent).not.toContain('Hired ✓');
    reactAct(() => { vi.advanceTimersByTime(HIRE_COOLDOWN_MS + 1); });
    expect(buyOf(cards()[1]!).disabled).toBe(false);
  });
  it('while the hired recruit is still on the card (the hire not yet applied), the card says Hired ✓', () => {
    vi.useFakeTimers();
    const c: CompanyState = { ...newCompany('qa61-pending'), gold: 1e6 };
    mount(<HiringBoard company={c} act={() => {}} />); // an act that never applies: the same recruit stays in the seat
    reactAct(() => { buyOf(cards()[0]!).click(); });
    expect(buyOf(cards()[0]!).textContent).toBe('Hired ✓');
    expect(buyOf(cards()[1]!).textContent).not.toContain('Hired ✓');
  });
});

describe('QA 61 #1: the build sheet scrolls the board clear of itself', () => {
  it('a board that fits above the sheet is scrolled just far enough to clear it', async () => {
    const { clearanceScroll } = await import('../src/v04/ui/board/sheetClear');
    // 390×844 from the audit: the board spans y316–616, the sheet starts at y456.
    expect(clearanceScroll({ top: 8, bottom: 448 }, { top: 316, bottom: 616 }, { top: 460, bottom: 508 })).toBe(168);
    // 360×640: the sheet starts at y346; the 300 px board still fits above it.
    expect(clearanceScroll({ top: 8, bottom: 338 }, { top: 316, bottom: 616 }, { top: 460, bottom: 508 })).toBe(278);
    // Already clear: nothing moves. Scrolled past the top: it comes back down.
    expect(clearanceScroll({ top: 8, bottom: 448 }, { top: 100, bottom: 400 }, null)).toBe(0);
    expect(clearanceScroll({ top: 8, bottom: 448 }, { top: -50, bottom: 250 }, null)).toBe(-58);
  });
  it('a board taller than the room left centres the spotlit tile in it', async () => {
    const { clearanceScroll } = await import('../src/v04/ui/board/sheetClear');
    expect(clearanceScroll({ top: 8, bottom: 208 }, { top: 300, bottom: 700 }, { top: 480, bottom: 520 })).toBe(392);
    expect(clearanceScroll({ top: 8, bottom: 208 }, { top: 300, bottom: 700 }, null)).toBe(392);
  });
});
