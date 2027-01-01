// K1, the one overlay queue (shell/overlay.ts): a toast already showing when a popup or a takeover takes the screen
// steps back and shows again after it (Q3's C1 rerun via I1: "3 level-ups" sat over the unlock memo's title).
import { afterEach, describe, expect, it } from 'vitest';
import { overlays } from '../src/v04/ui/shell/overlay';

afterEach(() => overlays.reset());

describe('toasts yield to popups and takeovers', () => {
  it('a showing toast steps back while a popup is up, then shows again (first in line)', () => {
    overlays.request('toast:a', 'toast', { key: 'level' });
    expect(overlays.toast()?.id).toBe('toast:a');
    overlays.request('popup:memo', 'popup');
    expect(overlays.isShown('popup:memo')).toBe(true);
    expect(overlays.toast()).toBeNull();
    overlays.request('toast:b', 'toast');
    overlays.release('popup:memo');
    expect(overlays.toast()?.id).toBe('toast:a'); // the one that was cut short comes back first
  });
  it('a takeover does the same; a sheet does not (a one-line toast may show over a sheet)', () => {
    overlays.request('toast:a', 'toast');
    overlays.request('sheet:x', 'sheet', { origin: 'player' });
    expect(overlays.toast()?.id).toBe('toast:a');
    overlays.release('sheet:x');
    overlays.request('takeover:review', 'takeover', { origin: 'player' });
    expect(overlays.toast()).toBeNull();
    overlays.release('takeover:review');
    expect(overlays.toast()?.id).toBe('toast:a');
  });
  it('a collapsed count survives the step back', () => {
    overlays.request('toast:a', 'toast', { key: 'level' });
    overlays.request('toast:a2', 'toast', { key: 'level' });
    expect(overlays.toast()?.count).toBe(2);
    overlays.request('popup:p', 'popup');
    overlays.release('popup:p');
    expect(overlays.toast()?.count).toBe(2);
  });
});
