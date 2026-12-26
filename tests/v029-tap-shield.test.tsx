// @vitest-environment jsdom
// REX29-02 and REX29-03 (docs/audits/2026-12-26-v029-final-qa.md): a tap train on a control that closes a pop-up or
// re-renders under the finger hit what came next: a triple tap on the Takeover's "File the report" landed on a goal, then
// on the Division tab (a division switch); a double tap on the loss fix's "Do it" bought the next fix too. The shield
// swallows pointer clicks at the same spot for a moment after such a tap. Keyboard and synthetic clicks (detail 0) pass.
// @ts-ignore -- Node built-in test fixtures
import { readFileSync } from 'node:fs';
import { act as reactAct, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { CompanyState } from '../src/v04/engine/company';
import { decodeSave } from '../src/v04/engine/save';
import type { RaidOutcome } from '../src/v04/engine/raid';
import { overlays } from '../src/v04/ui/shell/overlay';
import { resetTapShield } from '../src/v04/ui/shell/tapShield';
import { DungeonsScreen } from '../src/v04/ui/DungeonsScreen';
import { lossPauseRead } from '../src/v04/ui/ux2/LossPause';
import type { Act } from '../src/v04/ui/act';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const tap = (el: Element, x = 195, y = 702) => el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1, clientX: x, clientY: y }));
let host: HTMLDivElement, root: Root;
beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(1_800_000_000_000); host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); overlays.reset(); resetTapShield(); });
afterEach(() => { reactAct(() => root.unmount()); host.remove(); document.body.innerHTML = ''; overlays.reset(); vi.useRealTimers(); });

describe('REX29-02: after a pop-up or takeover closes on a tap, the next taps at that spot are swallowed', () => {
  it('a triple tap that closes a takeover reaches nothing under it; another spot, a later tap and a keyboard click do', () => {
    const under = document.createElement('button'); document.body.appendChild(under);
    const hits: string[] = [];
    under.addEventListener('click', e => hits.push(`${(e as MouseEvent).clientX},${(e as MouseEvent).detail}`));
    const closer = document.createElement('button'); document.body.appendChild(closer);
    closer.addEventListener('click', () => overlays.release('t1'));
    overlays.request('t1', 'takeover', { origin: 'player' });
    expect(overlays.isShown('t1')).toBe(true);
    tap(closer); // tap 1 closes the takeover
    expect(overlays.isShown('t1')).toBe(false);
    vi.advanceTimersByTime(150); tap(under); // tap 2, same spot
    vi.advanceTimersByTime(150); tap(under); // tap 3, same spot
    expect(hits).toEqual([]);
    tap(under, 40, 120); // another spot: a deliberate tap
    under.click(); // a keyboard or synthetic click (detail 0)
    vi.advanceTimersByTime(1000); tap(under); // later: a new tap
    expect(hits).toEqual(['40,1', '0,0', '195,1']);
  });
});

