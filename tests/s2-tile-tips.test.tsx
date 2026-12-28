// @vitest-environment jsdom
// S2 (audit B14, the lead): a board tile's tooltip opens only when the player asks for it (a long press, or a tile reached
// with Tab), never on its own: not on a resting mouse, not when the game moves focus to a tile (a fork, a coach step).
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useTileTips } from '../src/v04/ui/boardLegibility';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let host: HTMLDivElement, root: Root;
beforeEach(() => { vi.useFakeTimers(); host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
afterEach(() => { reactAct(() => root.unmount()); host.remove(); vi.useRealTimers(); });

function Board() {
  const { tip, props } = useTileTips(0);
  return <><button type="button" data-tile="3" {...props(3)}>Bond Registry</button>{tip && <div role="tooltip">DANGER</div>}</>;
}

describe('tile tooltips (audit B14)', () => {
  it('a resting mouse never opens one', () => {
    reactAct(() => root.render(<Board />));
    const tile = host.querySelector('button')!;
    reactAct(() => { tile.dispatchEvent(new PointerEvent('pointerover', { bubbles: true, pointerType: 'mouse' })); tile.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' })); });
    reactAct(() => { vi.advanceTimersByTime(1000); });
    expect(host.querySelector('[role="tooltip"]')).toBeNull();
  });
  it('the game moving focus to a tile never opens one', () => {
    reactAct(() => root.render(<Board />));
    reactAct(() => { host.querySelector('button')!.focus(); });
    reactAct(() => { vi.advanceTimersByTime(1000); });
    expect(host.querySelector('[role="tooltip"]')).toBeNull();
  });
  it('a long press still does', () => {
    reactAct(() => root.render(<Board />));
    const tile = host.querySelector('button')!;
    reactAct(() => { tile.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch', clientX: 10, clientY: 10 })); });
    reactAct(() => { vi.advanceTimersByTime(1000); });
    expect(host.querySelector('[role="tooltip"]')).not.toBeNull();
  });
});
