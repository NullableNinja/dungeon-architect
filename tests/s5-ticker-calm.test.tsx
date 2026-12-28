// @vitest-environment jsdom
// S5 with S7 (Q3's calm gate): under raidCalm nothing draws over the board. The ticker shows no strip and no floor banner;
// its line goes to the status band (tickerLine) instead, and is cleared when the ticker goes.
import { act as rAct } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { newCompany } from '../src/v04/engine/company';
import { startRaid, type Landing, type RaidState } from '../src/v04/engine/raid';
import { RaidTicker } from '../src/v04/ui/system/RaidTicker';
import { useTickerLine } from '../src/v04/ui/system/tickerLine';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
afterEach(() => { document.body.innerHTML = ''; });
function Band() { const l = useTickerLine(); return <p data-band>{l?.text ?? ''}</p>; }

describe('the ticker under the calm raid', () => {
  it('draws nothing over the board; the band gets the card\u2019s headline, then nothing once the ticker goes', async () => {
    const c = newCompany('calm-ticker'); const r0 = startRaid(c, 1).raid!;
    const host = document.createElement('div'); document.body.appendChild(host); const root = createRoot(host);
    const draw = (r: RaidState, ticker = true) => rAct(async () => root.render(<><Band />{ticker && <RaidTicker company={c} raid={r} speed={1} autopilot={false} ready blocked={false} calm><i data-narration /></RaidTicker>}</>));
    await draw(r0);
    const e = { turn: r0.turn + 1, kind: 'trap', tile: 2, text: 'Spike Pit fires.', ev: { trap: 'spikes', heroes: 2, pct: 12, level: 1 } } as unknown as Landing;
    await draw({ ...r0, log: [...r0.log, e] });
    expect(host.querySelector('[data-ticker-card]')).toBeNull();
    expect(host.querySelector('[data-floor-banner]')).toBeNull();
    expect(host.querySelector('[data-band]')!.textContent).toMatch(/HP to 2 heroes/);
    await draw({ ...r0, log: [...r0.log, e] }, false);
    expect(host.querySelector('[data-band]')!.textContent).toBe('');
    await rAct(async () => root.unmount());
  });
});
