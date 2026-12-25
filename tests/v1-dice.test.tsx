// @vitest-environment jsdom
// Package D §8 (prototype 06): roll to landing. Hand rolls always tumble (a fork roll too) and land at +880 ms at ×1;
// autopilot at ×4 lands at once; the walk starts 120 ms after the thunk (it waited 400–700 ms); the 3D cube falls back to
// the face swap where preserve-3d is missing and under reduced motion; hold to roll charges the Roll button.
import { act as rAct, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { RaidDie, rollTiming, supports3d, useHoldToRoll } from '../src/v04/ui/dice/RaidDie';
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
  it('hand roll at ×1: throw 280 + tumble 600, land at 880, the first hop 120 ms later', () => {
    expect(rollTiming(1, { hand: true })).toEqual({ throwMs: 280, tumbleMs: 600, landAt: 880, hopAt: 1000 });
  });
  it('divides by speed with floors; a hand roll always tumbles, even at ×4', () => {
    const x2 = rollTiming(2, { hand: true }), x4 = rollTiming(4, { hand: true });
    expect(x2.landAt).toBe(440);
    expect(x4.landAt).toBe(260);
    expect(x4.hopAt - x4.landAt).toBe(80);
  });
  it('autopilot at ×4 lands at once; reduced motion swaps the face at once', () => {
    expect(rollTiming(4).landAt).toBe(0);
    expect(rollTiming(4).hopAt).toBe(120);
    expect(rollTiming(1, { hand: true, reduced: true })).toEqual({ throwMs: 0, tumbleMs: 0, landAt: 0, hopAt: 300 });
  });
  it('the die settles well before the walk: 120 ms at ×1 (was 400–700 ms)', () => {
    const t = rollTiming(1, { hand: true });
    expect(t.hopAt - t.landAt).toBe(120);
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
    expect(stage.getAttribute('data-tumble-ms')).toBe('880');
    expect(host.querySelector('.v5-dice-result')).toBeNull(); // no spoiler mid-tumble
    expect(heard).toContain('dice_shake');
    await rAct(async () => { vi.advanceTimersByTime(890); });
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
