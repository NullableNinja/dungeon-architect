// @vitest-environment jsdom
// S5 (spec from S2's brief): the speaker dialogue pop-up. A named-speaker line is a centred dialogue card in the overlay
// queue's modal lane: portrait, name and role, the whole line, Continue (focused). Once per speaker per scope; one at a
// time; auto-dismiss when asked (Autopilot, 4×); Back continues; no portrait shows initials.
import { act as rAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { SpeakerHost, showSpeaker, speakers } from '../src/v04/ui/system/speakerQueue';
import { fitCrop } from '../src/v04/ui/system/SpeakerDialog';
import { overlays } from '../src/v04/ui/shell/overlay';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
beforeAll(async () => { await import('../src/v04/ui/system/SpeakerDialog'); });
let host: HTMLDivElement, root: Root;
beforeEach(() => { overlays.reset(); speakers.reset(); host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
afterEach(() => { rAct(() => root.unmount()); host.remove(); document.body.innerHTML = ''; overlays.reset(); speakers.reset(); vi.useRealTimers(); });

const pip = { speakerId: 'pip', name: 'Pip', role: 'Your narrator', portrait: '/pip.webp', line: 'Welcome to the basement. Mind the paperwork.' };
const dialog = () => document.querySelector<HTMLElement>('[role="dialog"][data-speaker]');
async function mount() { await rAct(async () => { root.render(<SpeakerHost />); }); await rAct(async () => { await new Promise(r => setTimeout(r, 0)); }); }

describe('the speaker dialogue card', () => {
  it('shows portrait, name, role, the whole line and Continue (focused), as a dialog', async () => {
    await mount();
    await rAct(async () => { showSpeaker(pip, { onceKey: 'raid-1' }); });
    await rAct(async () => { await new Promise(r => setTimeout(r, 0)); });
    const d = dialog()!;
    expect(d).toBeTruthy();
    expect(d.getAttribute('aria-modal')).toBe('true');
    expect(d.getAttribute('aria-label')).toBe('Pip, Your narrator');
    expect(d.textContent).toContain(pip.line);
    expect(d.querySelector<HTMLImageElement>('img.sp-face')!.style.objectFit).toBe('cover');
    const go = d.querySelector<HTMLButtonElement>('[data-speaker-continue]')!;
    expect(document.activeElement).toBe(go);
    expect(overlays.isShown('popup:speaker:pip')).toBe(true); // the modal lane
    await rAct(async () => { go.click(); });
    expect(dialog()).toBeNull();
  });
  it('once per speaker per scope; a new scope says it again; lines queue one at a time', async () => {
    await mount();
    expect(showSpeaker(pip, { onceKey: 'raid-1' })).toBe(true);
    expect(showSpeaker(pip, { onceKey: 'raid-1' })).toBe(false);
    expect(showSpeaker({ speakerId: 'champ', name: 'Sir Audit', line: 'Paperwork first.' }, { onceKey: 'raid-1' })).toBe(true);
    await rAct(async () => { await new Promise(r => setTimeout(r, 0)); });
    expect(document.querySelectorAll('[role="dialog"][data-speaker]')).toHaveLength(1);
    expect(dialog()!.dataset.speaker).toBe('pip');
    await rAct(async () => { dialog()!.querySelector<HTMLButtonElement>('[data-speaker-continue]')!.click(); });
    await rAct(async () => { await new Promise(r => setTimeout(r, 0)); });
    expect(dialog()!.dataset.speaker).toBe('champ');
    expect(dialog()!.querySelector('.sp-initials')!.textContent).toBe('SA'); // no portrait: initials
    expect(showSpeaker(pip, { onceKey: 'raid-2' })).toBe(true);
  });
  it('auto-dismisses after the given time (Autopilot, 4×)', async () => {
    await mount();
    vi.useFakeTimers();
    await rAct(async () => { showSpeaker(pip, { autoDismissMs: 5000 }); });
    await rAct(async () => { vi.advanceTimersByTime(0); });
    expect(dialog()).toBeTruthy();
    await rAct(async () => { vi.advanceTimersByTime(4900); });
    expect(dialog()).toBeTruthy();
    await rAct(async () => { vi.advanceTimersByTime(200); });
    expect(dialog()).toBeNull();
  });
  it('waits while another modal holds the lane', async () => {
    await mount();
    overlays.request('popup:other', 'popup');
    await rAct(async () => { showSpeaker(pip); });
    await rAct(async () => { await new Promise(r => setTimeout(r, 0)); });
    expect(dialog()).toBeNull();
    await rAct(async () => { overlays.release('popup:other'); });
    expect(dialog()).toBeTruthy();
  });
  it('fitCrop centres on the focal point', () => {
    expect(fitCrop({ x: 40, y: 20 })).toEqual({ objectFit: 'cover', objectPosition: '40% 20%' });
  });
});
