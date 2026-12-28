// @vitest-environment jsdom
// S5 (doc 96, the calm raid): a "+N gold" float when gold changes during a raid; quick changes add up to one float;
// it leaves by itself; a loss reads "−N"; reduced motion swaps the rise for a fade (CSS); decorative (aria-hidden).
import { act as rAct } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GOLD_FLOAT_GATHER_MS, GOLD_FLOAT_MS, GoldFloat } from '../src/v04/ui/system/GoldFloat';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
afterEach(() => { document.body.innerHTML = ''; vi.useRealTimers(); });

describe('GoldFloat', () => {
  it('nothing until gold changes; quick changes add up; it leaves by itself', async () => {
    vi.useFakeTimers();
    const host = document.createElement('div'); document.body.appendChild(host); const root = createRoot(host);
    const draw = (gold: number) => rAct(async () => root.render(<GoldFloat gold={gold} />));
    await draw(100);
    expect(host.querySelector('[data-gold-float]')).toBeNull();
    await draw(140); await draw(1_340);
    await rAct(async () => { vi.advanceTimersByTime(GOLD_FLOAT_GATHER_MS); });
    const f = host.querySelector('[data-gold-float]')!;
    expect(f.getAttribute('data-gold-float')).toBe('1240');
    expect(f.textContent).toBe('+1.2K gold');
    expect(f.getAttribute('aria-hidden')).toBe('true');
    await rAct(async () => { vi.advanceTimersByTime(GOLD_FLOAT_MS); });
    expect(host.querySelector('[data-gold-float]')).toBeNull();
    await draw(1_200);
    await rAct(async () => { vi.advanceTimersByTime(GOLD_FLOAT_GATHER_MS); });
    expect(host.querySelector('.gf-float.is-loss')!.textContent).toBe('−140 gold');
    await rAct(async () => root.unmount());
  });
});
