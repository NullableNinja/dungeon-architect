// @vitest-environment jsdom
// S5 (the lead, E6's first-run package b): "New: Auto rolls for you" rings the board's Autopilot chip only: never while a
// battle is up (the battle's Speed button sits where the chip is and the ring latched onto it), never when something
// covers the chip, and it follows the chip's live rect.
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { CompanyState } from '../src/v04/engine/company';
import { newPlayerCompany } from '../src/v04/engine/newPlayer';
import { FEATURES } from '../src/v04/engine/features';
import { BEAT_CARDS, dueCoaches, markIntro } from '../src/v04/engine/intro';
import { IntroLayer } from '../src/v04/ui/intro/IntroLayer';
import { BOARD_ONLY_TARGETS } from '../src/v04/ui/intro/api';
import { resetGuide } from '../src/v04/ui/guide/queue';
import '../src/v04/engine/intro/postClear'; // E6: the post-clear marks (lazy in the app, with IntroLayer)

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let host: HTMLDivElement, root: Root;
const rect = (left: number, top: number) => ({ left, top, width: 120, height: 48, right: left + 120, bottom: top + 48, x: left, y: top, toJSON() {} }) as DOMRect;
let chipAt = { left: 100, top: 600 };
beforeEach(() => {
  FEATURES.intro = true; resetGuide(); chipAt = { left: 100, top: 600 };
  host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host);
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    return (this as HTMLElement).dataset?.intro ? rect(chipAt.left, chipAt.top) : ({ left: 0, top: 0, width: 0, height: 0, right: 0, bottom: 0, x: 0, y: 0, toJSON() {} } as DOMRect);
  });
});
afterEach(() => { reactAct(() => root.unmount()); host.remove(); FEATURES.intro = false; vi.restoreAllMocks(); delete (document as { elementFromPoint?: unknown }).elementFromPoint; });

/** A walkthrough company at b6 (two D1 raids won): "New: Auto rolls for you" is due. */
function atB6(): CompanyState {
  const c = markIntro(newPlayerCompany('b6-auto'), BEAT_CARDS.premise);
  return { ...c, dungeons: c.dungeons.map((d, i) => (i === 0 ? { ...d, raidsWon: 2 } : d)) };
}
const draw = (c: CompanyState, board: React.ReactNode) => reactAct(() => { root.render(<>{board}<IntroLayer company={c} act={() => {}} onDefend={() => {}} /></>); });
const chip = <button type="button" data-intro="auto" data-raid-mode-chip>Autopilot</button>;
const coach = () => document.querySelector('[data-coach-mark="b6.auto"]');

describe('the Auto hint is a board-only mark', () => {
  it('b6 is due on the chip, which is a board-only target', () => {
    expect(dueCoaches(atB6()).some(m => m.id === 'b6.auto')).toBe(true);
    expect(BOARD_ONLY_TARGETS).toContain('auto');
  });
  it('rings the board chip; never while a battle is up', async () => {
    await draw(atB6(), <div className="v5-raid">{chip}</div>);
    expect(coach()?.textContent).toBe('Auto rolls for you. Tap it and take a coffee break.' /* docs/95 (E6 e6-041) */);
    await draw(atB6(), <div className="v5-raid" data-battle-up="">{chip}<button type="button" data-coach="battle.speed">Speed 1×</button></div>);
    await reactAct(async () => { await new Promise(r => setTimeout(r, 250)); });
    expect(coach()).toBeNull();
    expect(document.querySelector('.ix-ring')).toBeNull();
  });
  it('not while something covers the chip; and the ring follows its live rect', async () => {
    const cover = document.createElement('div'); document.body.appendChild(cover);
    let covered = true;
    (document as { elementFromPoint?: unknown }).elementFromPoint = () => (covered ? cover : document.querySelector('[data-raid-mode-chip]'));
    await draw(atB6(), <div className="v5-raid">{chip}</div>);
    expect(coach()).toBeNull();
    covered = false;
    await reactAct(async () => { await new Promise(r => setTimeout(r, 250)); });
    expect(coach()).not.toBeNull();
    chipAt = { left: 40, top: 500 };
    await reactAct(async () => { window.dispatchEvent(new Event('scroll')); });
    const ring = document.querySelector<HTMLElement>('.ix-ring')!;
    expect(ring.style.left).toBe('34px'); // 40 − the 6 px pad: the live rect, not a stale one
    expect(ring.style.top).toBe('494px');
    cover.remove();
  });
});
