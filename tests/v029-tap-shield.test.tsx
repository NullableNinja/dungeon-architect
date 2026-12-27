// @vitest-environment jsdom
// REX29-02 (docs/audits/2026-12-26-v029-final-qa.md): a triple tap on the Hostile Takeover's "File the report" filed and
// closed the overlay, then landed on the goal underneath (which opens the Office drawer) and on the drawer's Division tab
// (a division switch). The tap shield (shell/tapShield.ts) swallows the rest of that tap train at the same spot. It is
// armed only by commit buttons that close or replace what is under the finger (here File; the loss fix, REX29-03), not
// by every pop-up close: a pop-up that closes over another surface (the away sheet over the raid's "Open the doors") must
// let the next tap through. Keyboard and synthetic clicks (detail 0) always pass, and a new pop-up takes its tap.
// @ts-ignore -- Node built-in test fixtures
import { readFileSync } from 'node:fs';
import { act as reactAct, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { CompanyState } from '../src/v04/engine/company';
import { decodeSave } from '../src/v04/engine/save';
import { startTakeover, takeoverRoll, PROJECTS } from '../src/v04/engine/projects';
import { overlays } from '../src/v04/ui/shell/overlay';
import { armTapShield, resetTapShield } from '../src/v04/ui/shell/tapShield';
import { TakeoverView } from '../src/v04/ui/results/ProjectsViews';
import type { Act } from '../src/v04/ui/act';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const tap = (el: Element, x = 195, y = 702) => el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1, clientX: x, clientY: y }));
let host: HTMLDivElement, root: Root;
beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(1_800_000_000_000); host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); overlays.reset(); resetTapShield(); });
afterEach(() => { reactAct(() => root.unmount()); host.remove(); document.body.innerHTML = ''; overlays.reset(); resetTapShield(); vi.useRealTimers(); });

describe('REX29-02: the tap shield', () => {
  it('a triple tap on the Takeover\'s File the report files once and reaches nothing under the closed overlay', () => {
    let c = decodeSave(readFileSync('tests/fixtures/saves/20h.json', 'utf8'));
    c = startTakeover({ ...c, raid: null }, Date.now());
    for (let g = 0; g < PROJECTS.takeover.maxTurns + 2 && !c.projects!.takeover!.done; g++) c = takeoverRoll(c);
    expect(c.projects!.takeover!.done).toBe(true);
    const under: string[] = [];
    let latest: CompanyState = c;
    function Host() {
      const [x, setX] = useState(c);
      const [open, setOpen] = useState(true);
      latest = x;
      return <>
        <button type="button" data-goal onClick={() => under.push('goal')}>Seat a Director</button>
        {open && <TakeoverView company={x} act={(fn => setX(y => fn(y))) as Act} onClose={() => setOpen(false)} />}
      </>;
    }
    reactAct(() => root.render(<Host />));
    const file = document.querySelector<HTMLButtonElement>('[data-file-takeover]')!;
    expect(file).toBeTruthy();
    const goal = document.querySelector<HTMLButtonElement>('[data-goal]')!;
    reactAct(() => { tap(file); });
    expect(document.querySelector('[data-file-takeover]')).toBeNull();
    expect(latest.projects?.takeover).toBeFalsy();
    reactAct(() => { vi.advanceTimersByTime(150); tap(goal); });
    reactAct(() => { vi.advanceTimersByTime(150); tap(goal); });
    expect(under).toEqual([]);
    reactAct(() => { tap(goal, 40, 120); }); // a deliberate tap elsewhere
    reactAct(() => { goal.click(); }); // keyboard or synthetic (detail 0)
    reactAct(() => { vi.advanceTimersByTime(1000); tap(goal); }); // later
    expect(under).toEqual(['goal', 'goal', 'goal']);
  });

  it('closing a pop-up by itself does not swallow the next tap at that spot (the away sheet over "Open the doors")', () => {
    const doors = document.createElement('button'); document.body.appendChild(doors);
    const hits: string[] = [];
    doors.addEventListener('click', () => hits.push('doors'));
    const closer = document.createElement('button'); document.body.appendChild(closer);
    closer.addEventListener('click', () => overlays.release('away'));
    overlays.request('away', 'popup', { origin: 'game' });
    tap(closer);
    vi.advanceTimersByTime(60); tap(doors);
    expect(hits).toEqual(['doors']);
  });

  it('a pop-up that opens after the shield arms takes the tap (the next surface is not what was under it)', () => {
    const sheet = document.createElement('div'); sheet.setAttribute('role', 'dialog'); document.body.appendChild(sheet); // open under it
    const old = document.createElement('button'); sheet.appendChild(old);
    const hits: string[] = [];
    old.addEventListener('click', () => hits.push('old'));
    const commit = document.createElement('button'); document.body.appendChild(commit);
    commit.addEventListener('click', () => armTapShield());
    tap(commit);
    const next = document.createElement('div'); next.setAttribute('role', 'dialog'); next.setAttribute('aria-modal', 'true'); document.body.appendChild(next);
    const doors = document.createElement('button'); next.appendChild(doors);
    doors.addEventListener('click', () => hits.push('doors'));
    vi.advanceTimersByTime(100); tap(old); // still under: swallowed
    vi.advanceTimersByTime(100); tap(doors); // the new pop-up's button: taken
    expect(hits).toEqual(['doors']);
  });
});
