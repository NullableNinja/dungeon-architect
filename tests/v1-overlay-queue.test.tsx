// @vitest-environment jsdom
// Package D §9 (prototype 07): the one overlay queue. Never two surfaces at once; the game's own surfaces wait in tier
// order (takeover > popup > sheet), first come first served on a tie; the player's sheet opens at once and a drill joins
// it; toasts take turns and collapse repeats; Back (doc 42's back stack) follows the queue.
import { act as reactAct, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { overlays, TIER, useOverlay } from '../src/v04/ui/shell/overlay';
import { pushToast, resetToasts, ToastHost, TOAST_MS } from '../src/v04/ui/shell/Toast';
import { backStack } from '../src/v04/ui/nav';
import { Drawer, OverlayTurn } from '../src/v04/ui/paper';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
beforeEach(() => { overlays.reset(); resetToasts(); });

describe('the queue', () => {
  it('shows one modal at a time; the game’s own surfaces wait and come in tier order, ties first come first served', () => {
    overlays.request('away', 'sheet', { origin: 'game', tier: TIER.sheet + 1.5 });
    overlays.request('memo', 'popup');
    overlays.request('report', 'popup');
    overlays.request('promotion', 'takeover');
    expect(overlays.isShown('away')).toBe(true); // first in, first shown
    expect(overlays.snapshot().waiting.map(w => w.id)).toEqual(['promotion', 'memo', 'report']); // in turn order
    overlays.release('away');
    expect(overlays.isShown('promotion')).toBe(true); // a takeover jumps the queue
    overlays.release('promotion');
    expect(overlays.isShown('memo')).toBe(true);
    overlays.release('memo');
    expect(overlays.isShown('report')).toBe(true);
    expect(overlays.snapshot().modal).toHaveLength(1);
  });

  it('boot order (doc 42): the promotion, then the away sheet, then memos', () => {
    // everything arrives in the same frame on a cold start
    overlays.request('blocker', 'sheet'); // the player's sheet holds the screen while they arrive
    overlays.request('memo', 'popup');
    overlays.request('away', 'sheet', { origin: 'game', tier: TIER.sheet + 1.5 });
    overlays.request('promotion', 'takeover');
    overlays.release('blocker');
    const order: string[] = [];
    for (let i = 0; i < 3; i++) { const top = overlays.snapshot().modal[0]!.id; order.push(top); overlays.release(top); }
    expect(order).toEqual(['promotion', 'away', 'memo']);
  });

  it('the player’s sheet opens at once and a drill joins it; it never opens over a popup', () => {
    overlays.request('crew-file', 'sheet');
    overlays.request('handbook', 'sheet');
    expect(overlays.snapshot().modal.map(m => m.id)).toEqual(['crew-file', 'handbook']);
    overlays.request('memo', 'popup');
    expect(overlays.isShown('memo')).toBe(false); // waits for the sheets
    overlays.release('handbook'); overlays.release('crew-file');
    expect(overlays.isShown('memo')).toBe(true);
    overlays.request('wallet', 'sheet');
    expect(overlays.isShown('wallet')).toBe(false); // waits for the memo
  });

  it('toasts take turns, collapse repeats by key, and wait while a popup or takeover is up', () => {
    overlays.request('t1', 'toast', { key: 'levelup' });
    overlays.request('t2', 'toast', { key: 'levelup' });
    overlays.request('t3', 'toast');
    expect(overlays.toast()?.id).toBe('t1');
    expect(overlays.toast()?.count).toBe(2);
    overlays.request('promotion', 'takeover');
    overlays.release('t1');
    expect(overlays.toast()).toBeNull(); // the promotion holds the screen
    overlays.release('promotion');
    expect(overlays.toast()?.id).toBe('t3');
    overlays.request('sheet', 'sheet');
    overlays.release('t3');
    overlays.request('t4', 'toast');
    expect(overlays.toast()?.id).toBe('t4'); // over the player's sheet: the feedback for their tap
  });
});

describe('in the app: Back follows the queue, toasts collapse', () => {
  let host: HTMLDivElement, root: Root;
  beforeEach(() => { host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
  afterEach(() => { reactAct(() => root.unmount()); host.remove(); document.body.innerHTML = ''; });

  function Surface({ id, kind, want }: { id: string; kind: 'popup' | 'sheet'; want: boolean }) {
    const shown = useOverlay(id, kind, want, kind === 'sheet' ? { origin: 'game' } : {});
    return shown ? <div data-surface={id} /> : null;
  }
  it('a waiting surface is not on screen and does not take the phone’s Back; the shown one does', () => {
    let open!: (on: boolean) => void;
    function App() {
      const [memo, setMemo] = useState(false); open = setMemo;
      return <><Drawer open onClose={() => {}} title="Personnel file">x</Drawer><Surface id="memo" kind="popup" want={memo} /></>;
    }
    reactAct(() => root.render(<App />));
    const before = backStack.size;
    reactAct(() => open(true));
    expect(document.querySelector('[data-surface="memo"]')).toBeNull();
    expect(backStack.size).toBe(before); // the waiting memo registered nothing
    expect(document.querySelector('[role="dialog"][aria-label="Personnel file"]')).toBeTruthy();
  });
  it('a sheet inside a surface that holds the turn joins that turn', () => {
    overlays.request('memo', 'popup');
    reactAct(() => root.render(<OverlayTurn.Provider value="memo"><Drawer open onClose={() => {}} title="New departments">y</Drawer></OverlayTurn.Provider>));
    expect(document.querySelector('[role="dialog"][aria-label="New departments"]')).toBeTruthy();
    expect(overlays.snapshot().modal.map(m => m.id)).toEqual(['memo']);
  });
  it('three level-ups at once are one toast; it leaves after its time', async () => {
    reactAct(() => root.render(<ToastHost collapsed={(n, names) => `${n} level-ups · ${names.join(', ')}`} />));
    reactAct(() => { pushToast('Grunt reached level 5', { key: 'levelup', name: 'Grunt' }); pushToast('Pip reached level 3', { key: 'levelup', name: 'Pip' }); pushToast('Bob reached level 9', { key: 'levelup', name: 'Bob' }); });
    expect(document.querySelectorAll('.ds-toast')).toHaveLength(1);
    expect(document.querySelector('.ds-toast')!.textContent).toBe('3 level-ups · Grunt, Pip, Bob');
    await reactAct(async () => { await new Promise(r => setTimeout(r, TOAST_MS + 50)); });
    expect(document.querySelector('.ds-toast')).toBeNull();
  });
});
