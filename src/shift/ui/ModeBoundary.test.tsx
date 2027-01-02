// @vitest-environment jsdom
// K1 (Q3 e): a render crash inside a mode shows where it went wrong and a Town button, never a blank page; around the
// map, "Try again" draws it afresh.
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ModeBoundary } from './ModeBoundary';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let host: HTMLDivElement, root: Root;
beforeEach(() => { host = document.createElement('div'); document.body.append(host); root = createRoot(host); vi.spyOn(console, 'error').mockImplementation(() => {}); });
afterEach(() => { act(() => root.unmount()); host.remove(); vi.restoreAllMocks(); });
let broken = true;
function Crashy() { if (broken) throw new Error('boom'); return <p data-ok>fine</p>; }

describe('ModeBoundary', () => {
  it('a crash in a mode: one line naming it and a Town button that goes home', () => {
    const home = vi.fn(); broken = true;
    act(() => root.render(<ModeBoundary name="the Adventurer's Guild" onHome={home}><Crashy /></ModeBoundary>));
    expect(host.querySelector('[role="alert"]')!.textContent).toBe("Something went wrong in the Adventurer's Guild. Your progress is saved.");
    const town = host.querySelector<HTMLButtonElement>('[data-modes]')!;
    expect(town.textContent).toBe('Town');
    act(() => town.click());
    expect(home).toHaveBeenCalledOnce();
  });
  it('around the map: Try again draws it afresh', () => {
    broken = true;
    act(() => root.render(<ModeBoundary name="the town map"><Crashy /></ModeBoundary>));
    const again = [...host.querySelectorAll('button')].find(b => b.textContent === 'Try again')!;
    broken = false;
    act(() => again.click());
    expect(host.querySelector('[data-ok]')).not.toBeNull();
  });
  it('no crash: the mode as it is', () => {
    broken = false;
    act(() => root.render(<ModeBoundary name="Defense" onHome={() => {}}><Crashy /></ModeBoundary>));
    expect(host.querySelector('[data-ok]')).not.toBeNull();
  });
});
