// @vitest-environment jsdom
// K1 (the lead's audit, 2026-12-28, B13): a toast shows for 2.6 s from when it first shows. A repeat that collapses into
// it ("N level-ups · …") updates its line but no longer restarts the clock, so a stream of level-ups cannot pin one
// toast over the raid for the whole raid. Also B33: while the Quarterly Statement is open the toast waits.
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { pushToast, resetToasts, TOAST_MS, ToastHost } from '../src/v04/ui/shell/Toast';
import { overlays } from '../src/v04/ui/shell/overlay';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let host: HTMLDivElement, root: Root;
beforeEach(() => { vi.useFakeTimers(); host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
afterEach(() => { reactAct(() => root.unmount()); host.remove(); document.body.innerHTML = ''; resetToasts(); overlays.reset?.(); vi.useRealTimers(); });
const toast = () => document.querySelector('.ds-toast');
const collapsed = (n: number, names: string[]) => `${n} level-ups · ${names.join(', ')}`;
const tick = (ms: number) => reactAct(() => { vi.advanceTimersByTime(ms); });

describe('the toast lane', () => {
  it('a stream of collapsing level-ups does not keep one toast up: gone 2.6 s after it first showed', () => {
    reactAct(() => root.render(<ToastHost collapsed={collapsed} />));
    reactAct(() => pushToast('Pip reached level 2', { key: 'levelup', name: 'Pip' }));
    expect(toast()?.textContent).toBe('Pip reached level 2');
    for (let i = 0; i < 4; i++) { tick(500); reactAct(() => pushToast('Bob reached level 3', { key: 'levelup', name: `Bob${i}` })); }
    expect(toast()?.textContent).toMatch(/^5 level-ups · Pip, Bob0/); // the line updates…
    tick(TOAST_MS - 2000 + 10);
    expect(toast()).toBeNull(); // …but the clock did not restart
  });

  it('while the Quarterly Statement is open the toast waits, then shows for its full 2.6 s', async () => {
    const sheet = document.createElement('div'); sheet.className = 'pa-sheet'; sheet.dataset.kind = 'statement'; document.body.appendChild(sheet);
    reactAct(() => root.render(<ToastHost />));
    reactAct(() => pushToast('Vernon → Enforcer'));
    tick(10);
    expect(toast()).toBeNull();
    tick(TOAST_MS * 2);
    expect(toast()).toBeNull(); // still waiting, its clock not started
    await reactAct(async () => { sheet.remove(); await Promise.resolve(); });
    tick(10);
    expect(toast()?.textContent).toBe('Vernon → Enforcer');
    tick(TOAST_MS - 100);
    expect(toast()).not.toBeNull();
    tick(200);
    expect(toast()).toBeNull();
  });
});

describe('k1-086: a calm raid\u2019s choice (S7 docs/96)', () => {
  it('while the calm dock shows a choice prompt the toast waits; it shows once the choice is made', async () => {
    const raid = document.createElement('div'); raid.className = 'v6-raid-mode';
    raid.innerHTML = '<div class="v5-raid is-calm"><div class="v5-board-wrap"></div><div class="v5-raid-controls rc-dock is-prompt"><p data-raid-prompt>Pick a tile</p></div></div>';
    document.body.appendChild(raid);
    reactAct(() => root.render(<ToastHost />));
    reactAct(() => pushToast('Percival reached level 4'));
    tick(10);
    expect(toast()).toBeNull();
    await reactAct(async () => { raid.querySelector('[data-raid-prompt]')!.remove(); await Promise.resolve(); });
    tick(10);
    expect(toast()?.textContent).toBe('Percival reached level 4');
    raid.remove();
  });
});

describe('k1-086: a calm raid\u2019s choice cards (the build site, a pick, a memo)', () => {
  it('while the choice cards are up the toast waits (the spotlit tile stays clear)', async () => {
    const raid = document.createElement('div'); raid.className = 'v6-raid-mode';
    raid.innerHTML = '<div class="v5-raid is-calm"><div class="v5-board-wrap"></div><section class="v5-raid-controls rc-dock rc-cards" data-calm-cards></section></div>';
    document.body.appendChild(raid);
    reactAct(() => root.render(<ToastHost />));
    reactAct(() => pushToast('Percival reached level 4'));
    tick(10);
    expect(toast()).toBeNull();
    await reactAct(async () => { raid.querySelector('[data-calm-cards]')!.remove(); await Promise.resolve(); });
    tick(10);
    expect(toast()?.textContent).toBe('Percival reached level 4');
    raid.remove();
  });
});
