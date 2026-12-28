// @vitest-environment jsdom
// Package D §8 (prototype 06), retimed by the lead (Tommy: "I don't even SEE the dice roll"): every roll tumbles (a fork
// roll and an autopilot roll too) and lands at +600 ms at ×1 with the thunk; the face holds 350 ms (at least 150 ms at any
// speed) before the walk; reduced motion shows the face for 400 ms; the 3D cube falls back to
// the face swap where preserve-3d is missing and under reduced motion; hold to roll charges the Roll button.
import { act as rAct, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { RaidDie, rollTiming, stepMs, supports3d, useHoldToRoll } from '../src/v04/ui/dice/RaidDie';
import { setMotionChoice } from '../src/v04/ui/system/feel';
import { onSfx } from '../src/v04/ui/sound';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
afterEach(() => { setMotionChoice(null); vi.useRealTimers(); document.body.innerHTML = ''; });
async function mount(node: React.ReactNode) {
  const host = document.createElement('div'); document.body.appendChild(host);
  const root = createRoot(host);
  await rAct(async () => root.render(node));
  return { host, root };
}

describe('rollTiming', () => {
  it('×1: throw 200 + tumble 400, land at 600, the face holds 350 ms before the first step', () => {
    expect(rollTiming(1, { hand: true })).toEqual({ throwMs: 200, tumbleMs: 400, landAt: 600, hopAt: 950 });
  });
  it('the board 2× is no more than 1.6× the 1× pace (the lead), and the landed face always shows for at least 150 ms', () => {
    const x1 = rollTiming(1), x2 = rollTiming(2);
    expect(x2.landAt).toBe(375); // 125 + 250: 600 / 1.6
    expect(x2.hopAt - x2.landAt).toBe(219); // 350 / 1.6
    expect(x1.hopAt / x2.hopAt).toBeLessThanOrEqual(1.6 + 1e-9);
    expect(rollTiming(4)).toEqual(x2); // no board 4×: an old setting paces like 2×
    for (const sp of [1, 2, 4]) expect(rollTiming(sp).hopAt - rollTiming(sp).landAt).toBeGreaterThanOrEqual(150);
  });
  it('autopilot rolls play the same animation at their speed (no instant landing); reduced motion: the face alone for 400 ms', () => {
    expect(rollTiming(4)).toEqual(rollTiming(4, { hand: true }));
    expect(rollTiming(4).landAt).toBeGreaterThan(0);
    expect(rollTiming(1, { hand: true, reduced: true })).toEqual({ throwMs: 0, tumbleMs: 0, landAt: 0, hopAt: 400 });
  });
  it('the hero steps tile by tile: about 180 ms a tile at ×1, 2× no more than 1.6× faster', () => {
    expect(stepMs(1)).toBe(180);
    expect(stepMs(2)).toBe(113);
    expect(stepMs(1) / stepMs(2)).toBeLessThanOrEqual(1.6);
    expect(stepMs(4)).toBe(stepMs(2));
  });
});

describe('<RaidDie>', () => {
  it('a WebView without preserve-3d gets the face swap; it lands on the seeded value with the rattle and the thunk', async () => {
    vi.useFakeTimers();
    setMotionChoice('full');
    const real = (globalThis as { CSS?: unknown }).CSS;
    (globalThis as { CSS?: unknown }).CSS = { supports: () => false };
    expect(supports3d()).toBe(false);
    const heard: string[] = []; const off = onSfx(s => heard.push(s));
    const { host, root } = await mount(<RaidDie value={5} speed={1} hand />);
    const stage = host.querySelector('.v5-dice-stage')!;
    expect(stage.classList.contains('is-flat')).toBe(true);
    expect(stage.getAttribute('data-settled')).toBe('false');
    expect(stage.getAttribute('data-tumble-ms')).toBe('600');
    expect(host.querySelector('.v5-dice-result')).toBeNull(); // no spoiler mid-tumble
    expect(heard).toContain('dice_shake');
    await rAct(async () => { vi.advanceTimersByTime(610); });
    expect(stage.getAttribute('data-settled')).toBe('true');
    expect(host.querySelector('.v5-dice-result')!.textContent).toBe('5');
    expect(host.querySelectorAll('.v5-die i.on')).toHaveLength(5);
    expect(heard).toContain('dice_land');
    (globalThis as { CSS?: unknown }).CSS = real;
    off(); await rAct(async () => root.unmount());
  });
  it('reduced motion: the value at once, still the landing sound', async () => {
    setMotionChoice('reduced');
    const heard: string[] = []; const off = onSfx(s => heard.push(s));
    const { host, root } = await mount(<RaidDie value={2} speed={1} hand />);
    expect(host.querySelector('.v5-dice-result')!.textContent).toBe('2');
    expect(heard).toEqual(['dice_land']);
    off(); await rAct(async () => root.unmount());
  });
  it('with preserve-3d it builds a six-face cube resting on the seeded face', async () => {
    setMotionChoice('full');
    const real = (globalThis as { CSS?: unknown }).CSS;
    (globalThis as { CSS?: unknown }).CSS = { supports: () => true };
    const { host, root } = await mount(<RaidDie value={6} speed={1} hand />);
    expect(host.querySelectorAll('.dd-face')).toHaveLength(6);
    expect(host.querySelector('.dd-cube')!.getAttribute('data-face')).toBe('6');
    expect((host.querySelector('.dd-cube') as HTMLElement).style.transform).toBe('rotateX(0deg) rotateY(180deg)');
    (globalThis as { CSS?: unknown }).CSS = real;
    await rAct(async () => root.unmount());
  });
});

describe('hold to roll', () => {
  function Roll({ enabled }: { enabled: boolean }) {
    const hold = useHoldToRoll(enabled);
    const [n, setN] = useState(0);
    return <button type="button" className="v5-roll" {...hold} onClick={() => setN(n + 1)} data-n={n}>Roll dice</button>;
  }
  it('pointer-down charges, release stops; the click still rolls (a tap rolls at once)', async () => {
    const { host, root } = await mount(<Roll enabled />);
    const b = host.querySelector('button')!;
    await rAct(async () => { b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0 })); });
    expect(b.getAttribute('data-hold')).toBe('charging');
    await rAct(async () => { b.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); b.click(); });
    expect(b.getAttribute('data-hold')).toBeNull();
    expect(b.getAttribute('data-n')).toBe('1');
    expect(b.textContent).toBe('Roll dice'); // the name the e2e tours use is unchanged
    await rAct(async () => root.unmount());
  });
  it('does nothing while the raid is not waiting for a roll', async () => {
    const { host, root } = await mount(<Roll enabled={false} />);
    const b = host.querySelector('button')!;
    await rAct(async () => { b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0 })); });
    expect(b.getAttribute('data-hold')).toBeNull();
    await rAct(async () => root.unmount());
  });
});
