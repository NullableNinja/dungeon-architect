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
import { RAID_DIALOGS, RaidView, type Autopilot } from '../src/v04/ui/RaidView';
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

// K1 (the lead's audit, 2026-12-28, B13/B33): in the raid the toast sits in one lane just above the action dock, never
// over the board's top (shell/Toast.tsx measures the dock; tests/e2e/k1-raid-toast.e2e.mjs measures the layout); while
// the Statement is open it waits (Toast.tsx), and the Statement's own rule keeps it above the GO bar after.
describe('toasts: just above the dock in the raid, just above the GO bar on the statement', () => {
  const rule = (file: string, sel: RegExp) => { const css = readFileSync(file, 'utf8') as string; const m = css.match(sel); expect(m, `${file}: ${sel}`).toBeTruthy(); return m![0]; };
  it('in the raid (raidHud.css): just above the dock (the measured --k1-toast-bottom), never at the board\u2019s top', () => {
    const r = rule('src/v04/ui/raid/raidHud.css', /\.v6-raid-mode \.ds-toast \{[^}]*\}/);
    expect(r).toMatch(/bottom: var\(--k1-toast-bottom, /);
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

describe('the raid dialogs are in the queue, so a game takeover (the performance review) waits for them (Q3: 7 stacks in 6 runs)', () => {
  it('the Incident Report holds the modal lane; the review takes its turn only after Open the doors', () => {
    mount(startRaid(newCompany('s2-lane'), 1));
    expect(card()).toBeTruthy();
    expect(overlays.snapshot().modal.map(m => m.id)).toEqual([RAID_DIALOGS[0]]);
    reactAct(() => overlays.request('takeover:pkga-review:1', 'takeover', { origin: 'game' }));
    expect(overlays.isShown('takeover:pkga-review:1')).toBe(false); // waits: no second aria-modal over the report
    const go = [...document.querySelectorAll<HTMLButtonElement>('.v5-intro button')].find(b => b.textContent === 'Open the doors')!;
    reactAct(() => go.click());
    expect(card()).toBeNull();
    expect(overlays.isShown('takeover:pkga-review:1')).toBe(true);
    expect(overlays.snapshot().modal.map(m => m.id)).toEqual(['takeover:pkga-review:1']);
  });
  it('a sheet the player opens from the report still opens over it (a stacked sheet, not a queued popup), and the report keeps its place', () => {
    mount(startRaid(newCompany('s2-lane'), 1));
    reactAct(() => overlays.request('test:threat', 'sheet', { origin: 'player' }));
    expect(overlays.isShown('test:threat')).toBe(true);
    expect(card()).toBeNull();
    expect(overlays.isShown(RAID_DIALOGS[0])).toBe(true); // still holds the lane underneath
    reactAct(() => overlays.request('takeover:pkga-review:1', 'takeover', { origin: 'game' }));
    reactAct(() => overlays.release('test:threat'));
    expect(card()).toBeTruthy(); // back first; the review still waits
    expect(overlays.isShown('takeover:pkga-review:1')).toBe(false);
  });
  it('the Big Call holds the lane too while it is up', async () => {
    resetBigCalls();
    reactAct(() => root.render(<RaidView company={decodeSave(readFileSync('tests/fixtures/saves/raid-fork.json', 'utf8') as string)} act={() => {}} speed={1} onSpeed={() => {}} autopilot="off" onAutopilot={() => {}} />));
    await reactAct(async () => { await new Promise(r => setTimeout(r, 50)); });
    expect(document.querySelector('[data-big-call]')).toBeTruthy();
    reactAct(() => overlays.request('takeover:pkga-review:1', 'takeover', { origin: 'game' }));
    expect(overlays.isShown('takeover:pkga-review:1')).toBe(false);
  });
});

describe('the Champion intro is its own Takeover in the queue, and the raid counts it as its own', () => {
  it('stays up (no hide-and-remount loop), holds the lane, and the review waits for it; then the Incident Report follows', async () => {
    const c = startRaid(newCompany('s2-champ'), 1);
    const champ = { ...c, raid: { ...c.raid!, seed: `${c.raid!.seed}:champ-test`, info: { ...c.raid!.info, champion: true } } } as CompanyState;
    mount(champ);
    for (let i = 0; i < 10; i++) await reactAct(async () => { await new Promise(r => setTimeout(r, 20)); }); // its card mounts a frame after the board
    const intro = document.querySelector('[data-champion-intro]');
    expect(intro).toBeTruthy();
    expect(overlays.snapshot().modal.map(m => m.id)).toEqual([`takeover:champion:${champ.raid!.seed}`]);
    await reactAct(async () => { await new Promise(r => setTimeout(r, 100)); });
    expect(document.querySelector('[data-champion-intro]')).toBe(intro); // the same node: never unmounted
    reactAct(() => overlays.request('takeover:pkga-review:1', 'takeover', { origin: 'game' }));
    expect(overlays.isShown('takeover:pkga-review:1')).toBe(false);
    reactAct(() => (document.querySelector('[data-champion-go]') as HTMLButtonElement).click());
    await reactAct(async () => { await new Promise(r => setTimeout(r, 50)); });
    expect(document.querySelector('[data-champion-intro]')).toBeNull();
    // the review was waiting first, so it takes the turn; the Incident Report waits behind it, then shows
    expect(overlays.isShown('takeover:pkga-review:1')).toBe(true);
    expect(card()).toBeNull();
    reactAct(() => overlays.release('takeover:pkga-review:1'));
    expect(card()).toBeTruthy();
  });
});
