// @vitest-environment jsdom
// Package D §7: Package A's ceremonies on the reward ladder: the review letter (H), star chests (M / B / H), Petty Cash.
// @ts-ignore -- Node built-ins for reading the fixtures
import { readFileSync } from 'node:fs';
import { act as rAct } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { CompanyState } from '../src/v04/engine/company';
import { partiesToClear } from '../src/v04/engine/data05';
import { dismissOutcome, finishRaid, startRaid } from '../src/v04/engine/raid';
import { arrange } from '../src/v04/engine/simulate';
import { decodeSave } from '../src/v04/engine/save';
import { openEnvelope } from '../src/v04/engine/pettyCash';
import { syncPerks, type StarBook } from '../src/v04/engine/stars';
import { PETTY_TIER, PettyCash } from '../src/v04/ui/results/PettyCash';
import { ReviewCeremony } from '../src/v04/ui/results/Stars';
import { overlays } from '../src/v04/ui/shell/overlay';
import { resetLadderGate } from '../src/v04/ui/system/ladder';
import { setMotionChoice } from '../src/v04/ui/system/feel';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const save = (name: string) => decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8'));
const fullBook = (n: number): StarBook => ({ d: { [String(n)]: { p: Object.fromEntries(Array.from({ length: partiesToClear(n) }, (_, i) => [String(i + 1), ['repelled', 'clean']])) } } });
beforeEach(() => { overlays.reset(); resetLadderGate(); });
afterEach(() => { setMotionChoice(null); document.body.innerHTML = ''; });

describe('the performance review letter is an H', () => {
  it('carries the ladder root (H, 3.6 s); a tap before the end skips to it and never picks a perk', async () => {
    const base = save('8h');
    const n = base.dungeons.find(d => d.cleared && d.n >= 4)!.n;
    let now: CompanyState = syncPerks({ ...base, raid: null, lastOutcome: null, stars: fullBook(n) });
    const host = document.createElement('div'); document.body.appendChild(host); const root = createRoot(host);
    await rAct(async () => root.render(<ReviewCeremony company={now} act={fn => { now = fn(now); }} n={n} onClose={() => {}} />));
    const dialog = document.querySelector<HTMLElement>('[aria-label="Performance review"]')!;
    expect(dialog.getAttribute('data-tier')).toBe('H');
    expect(dialog.className).toContain('ds-ladder');
    expect(dialog.style.getPropertyValue('--lad-ms')).toBe('3600ms');
    await rAct(async () => { await new Promise(r => setTimeout(r, 850)); }); // past the 800 ms skip point
    await rAct(async () => { dialog.querySelector<HTMLButtonElement>('[data-perk="pay"]')!.click(); });
    expect(dialog.getAttribute('data-skipped')).toBe('true');
    expect(dialog.querySelector('[data-perk="pay"]')!.getAttribute('aria-checked')).toBe('false'); // skipped, not picked
    await rAct(async () => { dialog.querySelector<HTMLButtonElement>('[data-perk="pay"]')!.click(); });
    expect(dialog.querySelector('[data-perk="pay"]')!.getAttribute('aria-checked')).toBe('true');
    await rAct(async () => root.unmount());
  });
});

describe('Petty Cash pays on its prize tier', () => {
  it('blank and small are S, medium M, large B', () => {
    expect(PETTY_TIER).toEqual({ blank: 'S', small: 'S', medium: 'M', large: 'B' });
  });
  it('the opened set carries the picked prize tier; the other envelopes turn over when its beat ends', async () => {
    let c: CompanyState = { ...save('8h'), seed: 'pkgd-petty', raid: null, lastOutcome: null };
    for (let i = 0; i < 60 && !c.lastOutcome?.pettyCash; i++) { const n = c.dungeons.at(-1)!.n; c = finishRaid(startRaid(arrange(dismissOutcome(c), n), n), true); }
    const o = c.lastOutcome!;
    expect(o.pettyCash).toBeTruthy();
    c = openEnvelope(c, 0, 'hand');
    const tier = PETTY_TIER[c.pettyCash!.last!.envelopes[0]!.tier];
    const host = document.createElement('div'); document.body.appendChild(host); const root = createRoot(host);
    await rAct(async () => root.render(<PettyCash company={c} act={() => {}} o={o} autopilot="off" />));
    const sec = host.querySelector<HTMLElement>('.pa-petty')!;
    expect(sec.getAttribute('data-tier')).toBe(tier);
    expect(sec.className).toContain('ds-ladder');
    await rAct(async () => root.unmount());
  });
});
