// @vitest-environment jsdom
// S5 places E9's Villains ↔ Heroes gauge (system/SideGauge, lazy) in Head Office's Rank section; it renders nothing while
// the `leapfrog` switch (or the rival ladder) is off.
// @ts-ignore -- Node built-ins for reading the fixtures
import { readFileSync } from 'node:fs';
import { act as rAct } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { CompanyState } from '../src/v04/engine/company';
import { featureOn, setFeature } from '../src/v04/engine/features';
import { decodeSave } from '../src/v04/engine/save';
import { HqDesk } from '../src/v04/ui/hq/HqDesk';
import { hqGroups } from '../src/v04/ui/rooms';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const TODAY = '2026-12-25';
const was = featureOn('leapfrog'), ladder = featureOn('rivalLadder');
afterEach(() => { setFeature('leapfrog', was); setFeature('rivalLadder', ladder); });

describe('Head Office: the Villains ↔ Heroes gauge', () => {
  it('sits in the Rank section with leapfrog on, and is absent with it off', async () => {
    await import('../src/v04/ui/system/SideGauge'); // warm the lazy chunk
    const c = decodeSave(readFileSync('tests/fixtures/saves/8h.json', 'utf8')) as CompanyState, now = Date.now();
    for (const on of [true, false]) {
      setFeature('leapfrog', on); setFeature('rivalLadder', true); // leapfrogOn needs both
      const host = document.createElement('div'); document.body.appendChild(host);
      const root = createRoot(host);
      await rAct(async () => { root.render(<HqDesk company={c} act={() => {}} now={now} today={TODAY} groups={hqGroups(c, now, TODAY)} onGo={() => {}} onAtoZ={() => {}} />); await new Promise(r => setTimeout(r, 0)); });
      if (on) await vi.waitFor(() => expect(host.querySelector('#ho-rank [data-side-gauge]')).toBeTruthy());
      else expect(host.querySelector('[data-side-gauge]')).toBeNull();
      if (on) expect(host.querySelector('[data-side-gauge] [role="meter"]')?.getAttribute('aria-valuetext')).toMatch(/^(Even|Villains lead by \d|Heroes lead by \d)$/);
      await rAct(async () => root.unmount()); host.remove();
    }
  });
});
