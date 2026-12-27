// @vitest-environment jsdom
// S2, two of the lead's rulings (from Q3 and K1, 40 h at 360×740):
// 1. The raid's Incident Report waits while the overlay queue's modal lane holds a popup, a takeover (the performance
//    review) or any sheet (the player's own too, the lead's follow-up), as it already waits under the away sheet.
//    The Big Call follows the same rule: it waits, and neither its countdown nor the autopilot's pick runs unseen.
// 2. Toasts during a raid and on the statement sit at the bottom, just above the GO bar, never over the HUD or the title.
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
// @ts-ignore -- Node built-in
import { readFileSync } from 'node:fs';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { startRaid } from '../src/v04/engine/raid';
import { decodeSave } from '../src/v04/engine/save';
import { RaidView, type Autopilot } from '../src/v04/ui/RaidView';
import { resetBigCalls } from '../src/v04/ui/ux2/BigCall';
import { overlays } from '../src/v04/ui/shell/overlay';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let host: HTMLDivElement, root: Root;
beforeEach(() => { overlays.reset(); localStorage.clear(); host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
afterEach(() => { reactAct(() => root.unmount()); host.remove(); document.body.innerHTML = ''; overlays.reset(); });
const mount = (c: CompanyState, autopilot: 'off' | 'continue' = 'off') => reactAct(() => root.render(<RaidView company={c} act={() => {}} speed={1} onSpeed={() => {}} autopilot={autopilot} onAutopilot={() => {}} />));
const card = () => document.querySelector('.v5-intro[role="dialog"][aria-label^="Incident report"]');
const boardInert = () => document.querySelector('.s2-board-host')?.hasAttribute('inert') ?? false;

describe('the Incident Report and the modal lane', () => {
  it('shows at once when the lane is empty', () => {
    mount(startRaid(newCompany('s2-lane'), 1));
    expect(card()).toBeTruthy();
  });
  for (const [kind, label] of [['popup', 'a popup'], ['takeover', 'a takeover (the performance review)']] as const) {
    it(`waits while ${label} holds the lane, then shows when it closes`, () => {
      reactAct(() => overlays.request(`test:${kind}`, kind));
      expect(overlays.snapshot().modal.map(m => m.id)).toEqual([`test:${kind}`]);
      mount(startRaid(newCompany('s2-lane'), 1));
      expect(card()).toBeNull();
      expect(boardInert()).toBe(false); // nothing modal of the raid's own is up, so the board isn't fenced off
      reactAct(() => overlays.release(`test:${kind}`));
      expect(card()).toBeTruthy();
    });
  }
  for (const origin of ['game', 'player'] as const) {
    it(`waits for any sheet (the lead: literally, so a ${origin}-opened sheet too), then shows when it closes`, () => {
      reactAct(() => overlays.request(`test:${origin}-sheet`, 'sheet', { origin }));
      mount(startRaid(newCompany('s2-lane'), 1));
      expect(card()).toBeNull();
      reactAct(() => overlays.release(`test:${origin}-sheet`));
      expect(card()).toBeTruthy();
    });
  }
  it('a sheet the player opens over the card (the threat read) hides it until it closes', () => {
    mount(startRaid(newCompany('s2-lane'), 1));
    expect(card()).toBeTruthy();
    reactAct(() => overlays.request('test:threat', 'sheet', { origin: 'player' }));
    expect(card()).toBeNull();
    reactAct(() => overlays.release('test:threat'));
    expect(card()).toBeTruthy();
  });
  it('under Auto-continue it never counts down unseen: it is still up after the queue frees, until its own read time', async () => {
    reactAct(() => overlays.request('test:review', 'takeover'));
    mount(startRaid({ ...newCompany('s2-lane'), dungeons: newCompany('s2-lane').dungeons.map(d => ({ ...d, cleared: true })) }, 1), 'continue');
    await reactAct(async () => { await new Promise(r => setTimeout(r, 4300)); }); // longer than its auto-close at speed 1 (4,000 ms)
    reactAct(() => overlays.release('test:review'));
    expect(card()).toBeTruthy();
  });
});

describe('toasts sit just above the GO bar in the raid and on the statement', () => {
  const rule = (file: string, sel: RegExp) => { const css = readFileSync(file, 'utf8') as string; const m = css.match(sel); expect(m, `${file}: ${sel}`).toBeTruthy(); return m![0]; };
  it('in the raid (raidHud.css): bottom above the GO bar, no top', () => {
    const r = rule('src/v04/ui/raid/raidHud.css', /\.v6-raid-mode \.ds-toast \{[^}]*\}/);
    expect(r).toMatch(/bottom: calc\(var\(--gobar-h, 0px\) \+ var\(--s2\)\)/);
    expect(r).toMatch(/top: auto/);
    expect(readFileSync('src/v04/ui/raid/raidHud.css', 'utf8')).not.toMatch(/s2-board-top/);
  });
  it('on the statement (statementFix.css, which the Statement imports): the same', () => {
    const r = rule('src/v04/ui/raid/statementFix.css', /html:has\(\.pa-sheet\[data-kind='statement'\]\) \.ds-toast \{[^}]*\}/);
    expect(r).toMatch(/bottom: calc\(var\(--gobar-h, 0px\) \+ var\(--s2\)\)/);
    expect(r).toMatch(/top: auto/);
    expect(readFileSync('src/v04/ui/results/Statement.tsx', 'utf8')).toMatch(/import '\.\.\/raid\/statementFix\.css';/);
  });
});

describe('the Big Call and the modal lane (the lead: the same rule)', () => {
  const fork = () => decodeSave(readFileSync('tests/fixtures/saves/raid-fork.json', 'utf8') as string);
  const bigCall = () => document.querySelector('[data-big-call]');
  const run = (c: CompanyState, autopilot: Autopilot, acts: unknown[]) =>
    reactAct(() => root.render(<RaidView company={c} act={fn => { acts.push(fn); }} speed={1} onSpeed={() => {}} autopilot={autopilot} onAutopilot={() => {}} />));
  beforeEach(() => resetBigCalls());
  it('shows at the fork when the lane is empty', async () => {
    run(fork(), 'off', []);
    await reactAct(async () => { await new Promise(r => setTimeout(r, 50)); });
    expect(bigCall()).toBeTruthy();
  });
  for (const [kind, origin] of [['sheet', 'player'], ['popup', 'game'], ['takeover', 'game']] as const) {
    it(`waits under a ${origin} ${kind}, and the autopilot doesn't take the fork meanwhile; it shows when the lane clears`, async () => {
      reactAct(() => overlays.request(`test:${kind}`, kind, { origin }));
      const acts: unknown[] = [];
      run(fork(), 'path', acts);
      await reactAct(async () => { await new Promise(r => setTimeout(r, 1500)); }); // past the autopilot's step delay
      expect(bigCall()).toBeNull();
      expect(acts).toHaveLength(0); // no corridor taken unseen
      reactAct(() => overlays.release(`test:${kind}`));
      await reactAct(async () => { await new Promise(r => setTimeout(r, 50)); });
      expect(bigCall()).toBeTruthy();
      expect(bigCall()!.querySelector('[data-big-call-timer="8"]')).toBeTruthy(); // its countdown starts only now
    });
  }
});
