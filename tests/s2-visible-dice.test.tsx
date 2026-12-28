// @vitest-environment jsdom
// S2, the lead from Tommy ("I don't even SEE the dice roll; I just hear a bleep and then the character has moved"): a real
// roll in the raid view, with fake timers. The die tumbles, lands with the thunk at that moment (not before), its face
// holds before the hero takes any step, then the hero steps tile by tile with the path lit ahead of it.
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
// @ts-ignore -- Node built-in
import { readFileSync } from 'node:fs';
import type { CompanyState } from '../src/v04/engine/company';
import { decodeSave } from '../src/v04/engine/save';
import { RaidView } from '../src/v04/ui/RaidView';
import { overlays } from '../src/v04/ui/shell/overlay';
import { rollTiming, stepMs } from '../src/v04/ui/dice/RaidDie';
import { setMotionChoice } from '../src/v04/ui/system/feel';
import { onSfx } from '../src/v04/ui/sound';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let host: HTMLDivElement, root: Root;
beforeEach(() => { overlays.reset(); localStorage.clear(); host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
afterEach(() => { reactAct(() => root.unmount()); host.remove(); document.body.innerHTML = ''; overlays.reset(); setMotionChoice(null); vi.useRealTimers(); });

const fixture = (): CompanyState => decodeSave(readFileSync('tests/fixtures/saves/raid-roll.json', 'utf8') as string);
/** Mount the raid; `act` applies the move and re-renders, as the app does. */
function play(speed = 1) {
  let c = fixture();
  const render = () => reactAct(() => root.render(<RaidView company={c} act={fn => { c = fn(c); render(); }} speed={speed} onSpeed={() => {}} autopilot="off" onAutopilot={() => {}} />));
  render();
  return () => c;
}
const tokenAt = () => [...document.querySelectorAll('.bs-tap')].findIndex(t => t.classList.contains('here'));
const advance = async (ms: number) => { await reactAct(async () => { vi.advanceTimersByTime(ms); }); };

describe('a roll you can see', () => {
  it('×1: the die lands with its thunk, its face holds, and only then the hero steps tile by tile along a lit path', async () => {
    vi.useFakeTimers();
    setMotionChoice('full');
    const heard: { s: string; at: number }[] = []; let now = 0;
    const off = onSfx(s => heard.push({ s, at: now }));
    play(1);
    await advance(400); // the board mounts and settles
    const roll = document.querySelector<HTMLButtonElement>('.v5-roll')!;
    expect(roll.disabled).toBe(false);
    const start = tokenAt();
    expect(start).toBeGreaterThanOrEqual(0);
    await reactAct(async () => { roll.click(); });
    const t = rollTiming(1, { hand: true });
    const stage = () => document.querySelector('.v5-dice-stage');
    expect(stage()).toBeTruthy();
    expect(stage()!.getAttribute('data-settled')).toBe('false');
    // tumbling: no thunk yet, and the hero hasn't moved
    now = t.landAt - 20; await advance(t.landAt - 20);
    expect(heard.some(h => h.s === 'dice_land')).toBe(false);
    expect(tokenAt()).toBe(start);
    // landing: the thunk now, the face up, and still no step
    now = t.landAt + 10; await advance(30);
    expect(heard.some(h => h.s === 'dice_land')).toBe(true);
    expect(stage()!.getAttribute('data-settled')).toBe('true');
    expect(document.querySelector('.v5-dice-result')).toBeTruthy();
    expect(tokenAt()).toBe(start); // the face is visible before any position change
    await advance(t.hopAt - t.landAt - 40);
    expect(tokenAt()).toBe(start); // held for the face (350 ms at ×1)
    // the walk: the path lights 1→N and the hero steps one tile at a time
    await advance(60);
    const lit = [...document.querySelectorAll('.bs-tap.reach .bs-step')].map(e => Number(e.getAttribute('data-badge')));
    expect(lit.length).toBeGreaterThan(0);
    expect(Math.min(...lit)).toBe(1);
    const seen = new Set<number>([start]);
    for (let i = 0; i < 8; i++) { await advance(stepMs(1)); seen.add(tokenAt()); }
    expect(seen.size).toBeGreaterThan(2); // more than a jump from start to finish
    off();
  });
  it('reduced motion: no tumble; the face shows for 400 ms, then the move', async () => {
    vi.useFakeTimers();
    setMotionChoice('reduced');
    play(1);
    await advance(400);
    const start = tokenAt();
    await reactAct(async () => { document.querySelector<HTMLButtonElement>('.v5-roll')!.click(); });
    expect(document.querySelector('.v5-dice-stage')!.getAttribute('data-settled')).toBe('true'); // the face at once
    await advance(380);
    expect(tokenAt()).toBe(start);
    let moved = false; for (let k = 0; k < 4 && !moved; k++) { await advance(stepMs(1)); moved = tokenAt() !== start; } // the first step after the face
    expect(moved).toBe(true);
  });
});
