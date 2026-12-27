// @vitest-environment jsdom
// Package D §6 (prototype 04 variant D): the first paycheck, once per company and safe for old saves.
// @ts-ignore -- Node built-ins for reading the fixtures
import { readFileSync } from 'node:fs';
import { act as rAct } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { CompanyState } from '../src/v04/engine/company';
import { afterFirstSessionRaid, stampInterim } from '../src/v04/engine/firstSession';
import { newPlayerCompany } from '../src/v04/engine/newPlayer';
import { decodeSave } from '../src/v04/engine/save';
import { FIRST_PAYCHECK, FirstPaycheck, firstPaycheckDue } from '../src/v04/ui/hq/FirstPaycheck';
import { hasSeen } from '../src/v04/ui/help/seen';
import { overlays } from '../src/v04/ui/shell/overlay';
import { setMotionChoice } from '../src/v04/ui/system/feel';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const HOUR = 3_600_000;
/** A new company that has won its first raid: the Interim Supervisor clocked in at t0. */
function paidCompany(t0 = 1_000_000): CompanyState {
  return stampInterim(afterFirstSessionRaid(newPlayerCompany('paycheck', 0), 1, true), t0);
}
// The sheet is a lazy chunk (FirstPaycheckBody.tsx, for the entry budget): load it once, then let each render settle.
beforeAll(async () => { await import('../src/v04/ui/hq/FirstPaycheckBody'); });
const settle = () => new Promise(r => setTimeout(r, 0));
beforeEach(() => { overlays.reset(); setMotionChoice('reduced'); });
afterEach(() => { setMotionChoice(null); document.body.innerHTML = ''; });

describe('when the first paycheck is due', () => {
  it('a new company whose Interim Supervisor has takings', () => {
    const c = paidCompany();
    expect(firstPaycheckDue(c, 1_000_000)).toBeNull(); // nothing earned yet
    const due = firstPaycheckDue(c, 1_000_000 + HOUR)!;
    expect(due.d.n).toBe(1);
    expect(due.gold).toBeGreaterThan(0);
  });
  it('never again once seen or once anything was collected; never during a raid', () => {
    const c = paidCompany();
    expect(firstPaycheckDue({ ...c, seen: [FIRST_PAYCHECK] } as CompanyState, 1_000_000 + HOUR)).toBeNull();
    expect(firstPaycheckDue({ ...c, stats: { ...c.stats, collects: 1 } }, 1_000_000 + HOUR)).toBeNull();
    expect(firstPaycheckDue({ ...c, raid: {} as CompanyState['raid'] }, 1_000_000 + HOUR)).toBeNull();
  });
  it('old saves never see it (the golden saves, loaded unchanged)', () => {
    for (const name of ['0.5h', '1h', '3h', '8h', '20h', 'fresh', 'state-buyout']) {
      const c = decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8'));
      expect(firstPaycheckDue(c, Date.now() + 24 * HOUR), name).toBeNull();
    }
  });
});

describe('the pop-up', () => {
  it('shows through the overlay queue; Collect pays the branch (the engine claim) and files it for good', async () => {
    let c = paidCompany(Date.now() - HOUR);
    const host = document.createElement('div'); document.body.appendChild(host); const root = createRoot(host);
    const act = (fn: (x: CompanyState) => CompanyState) => { c = fn(c); };
    await rAct(async () => { root.render(<FirstPaycheck company={c} act={act} now={Date.now()} calm />); await settle(); });
    const dialog = document.querySelector('[role="dialog"][aria-label="First paycheck"]')!;
    expect(dialog).toBeTruthy();
    expect(dialog.querySelector('[data-first-paycheck]')!.getAttribute('data-tier')).toBe('M');
    expect(dialog.textContent).toMatch(/\+\d/);
    const gold = c.gold;
    await rAct(async () => { dialog.querySelector<HTMLButtonElement>('.pc-go')!.click(); await new Promise(r => setTimeout(r, 50)); });
    expect(c.gold).toBeGreaterThan(gold);
    expect(hasSeen(c, FIRST_PAYCHECK)).toBe(true);
    expect(firstPaycheckDue(c, Date.now() + HOUR)).toBeNull();
    await rAct(async () => root.unmount());
  });
  it('waits while something else holds the screen (not calm), and closing files it without paying', async () => {
    let c = paidCompany(Date.now() - HOUR);
    const host = document.createElement('div'); document.body.appendChild(host); const root = createRoot(host);
    const act = (fn: (x: CompanyState) => CompanyState) => { c = fn(c); };
    await rAct(async () => root.render(<FirstPaycheck company={c} act={act} now={Date.now()} calm={false} />));
    expect(document.querySelector('[aria-label="First paycheck"]')).toBeNull();
    await rAct(async () => { root.render(<FirstPaycheck company={c} act={act} now={Date.now()} calm />); await settle(); });
    const gold = c.gold;
    await rAct(async () => { document.querySelector<HTMLButtonElement>('[aria-label="First paycheck"] [aria-label="Close"]')!.click(); });
    expect(c.gold).toBe(gold);
    expect(hasSeen(c, FIRST_PAYCHECK)).toBe(true);
    await rAct(async () => root.unmount());
  });
});
