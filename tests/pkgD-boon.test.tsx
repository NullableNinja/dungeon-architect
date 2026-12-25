// @vitest-environment jsdom
// Package D §7 (prototype 05 B tier): boon cards deal on the big beat; the first early tap skips, never picks.
import { act as rAct } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { BoonDeal } from '../src/v04/ui/system/BoonDeal';
import { resetLadderGate } from '../src/v04/ui/system/ladder';
import { setMotionChoice } from '../src/v04/ui/system/feel';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
beforeEach(() => resetLadderGate());
afterEach(() => { setMotionChoice(null); document.body.innerHTML = ''; });

async function deal(key: string, onPick: (n: number) => void) {
  const host = document.createElement('div'); document.body.appendChild(host); const root = createRoot(host);
  await rAct(async () => root.render(<BoonDeal dealKey={key} art={<b>shrine</b>}><div className="v4-cards">
    {[0, 1, 2].map(i => <button key={i} type="button" className="v4-card" onClick={() => onPick(i)}>Card {i}</button>)}</div></BoonDeal>));
  return { host, root };
}

describe('boon cards', () => {
  it('deal on the B tier; the first tap before the deal ends skips to the dealt state, the next one picks', async () => {
    const picks: number[] = [];
    const { host, root } = await deal('a', n => picks.push(n));
    const boon = host.querySelector('.ds-boon')!;
    expect(boon.getAttribute('data-tier')).toBe('B');
    expect(boon.getAttribute('data-dealt')).toBeNull();
    expect((boon as HTMLElement).style.getPropertyValue('--boon-at')).toBe('800ms');
    expect(host.querySelector('.ds-boon-burst')).toBeTruthy();
    await rAct(async () => { host.querySelectorAll<HTMLButtonElement>('.v4-card')[1]!.click(); });
    expect(picks).toEqual([]);
    expect(boon.getAttribute('data-dealt')).toBe('true');
    expect(boon.getAttribute('data-skipped')).toBe('true');
    await rAct(async () => { host.querySelectorAll<HTMLButtonElement>('.v4-card')[1]!.click(); });
    expect(picks).toEqual([1]);
    await rAct(async () => root.unmount());
  });
  it('a second big offer within a minute deals on the M beat (the ladder cap on game-started ceremonies)', async () => {
    const a = await deal('a', () => {}); await rAct(async () => a.root.unmount());
    const b = await deal('b', () => {});
    expect(b.host.querySelector('.ds-boon')!.getAttribute('data-tier')).toBe('M');
    expect(b.host.querySelector('.ds-boon-burst')).toBeNull();
    await rAct(async () => b.root.unmount());
  });
  it('Reduced motion: dealt at once, the first tap picks', async () => {
    setMotionChoice('reduced');
    const picks: number[] = [];
    const { host, root } = await deal('r', n => picks.push(n));
    expect(host.querySelector('.ds-boon')!.getAttribute('data-dealt')).toBe('true');
    await rAct(async () => { host.querySelector<HTMLButtonElement>('.v4-card')!.click(); });
    expect(picks).toEqual([0]);
    await rAct(async () => root.unmount());
  });
});
