// @vitest-environment jsdom
// S5 for R5 (doc 78; Lane 4 prototype `branch-offices`): one summary, income by dungeon, a filter, one status per row
// (folded past 8), and Level all saying what it buys before it is pressed, beside the payback-window chip.
// @ts-ignore -- Node built-ins for reading the fixtures
import { readFileSync } from 'node:fs';
import { act as rAct } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it } from 'vitest';
import type { CompanyState } from '../src/v04/engine/company';
import { decodeSave } from '../src/v04/engine/save';
import { DEFAULT_WINDOW, branchRows, levelAllPlan, totalTakings } from '../src/v04/engine/branches';
import { abbreviate } from '../src/v04/engine/format';
import { BranchOfficesRoom, levelAllLine } from '../src/v04/ui/hq/BranchOfficesRoom';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const load = (name: string): CompanyState => decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8'));
const T = 1_800_000_000_000;
async function render(c: CompanyState) {
  const host = document.createElement('div'); document.body.appendChild(host);
  const root = createRoot(host);
  const calls: ((c: CompanyState) => CompanyState)[] = [];
  await rAct(async () => root.render(<BranchOfficesRoom company={c} act={fn => { calls.push(fn); }} now={() => T} />));
  return { host, calls, done: async () => { await rAct(async () => root.unmount()); host.remove(); } };
}

describe('Branch Offices (Lane 4)', () => {
  it('the summary says the total, how many supervisors, the banking limit, and how many run without one', async () => {
    const c = load('v022-40h');
    const rows = branchRows(c, 'next', T), without = rows.filter(r => r.state === 'unsupervised').length;
    const r = await render(c);
    const sum = r.host.querySelector('[data-summary]')!.textContent!;
    expect(sum).toContain(`${abbreviate(totalTakings(c))}/h`);
    expect(sum).toContain(`gold from ${rows.length - without} supervisor`);
    expect(sum).toMatch(/banks up to \d+ (h|min) away/);
    expect(!!r.host.querySelector('[data-without]')).toBe(without > 0);
    await r.done();
  });
  it('one row per branch, folded past 8 behind "Show N more"; the filter narrows the list', async () => {
    const c = load('v022-40h');
    const rows = branchRows(c, 'next', T);
    const r = await render(c);
    expect(r.host.querySelectorAll('.bo-row')).toHaveLength(Math.min(8, rows.length));
    if (rows.length > 8) {
      expect(r.host.querySelector('[data-show-more]')!.textContent).toBe(`Show ${rows.length - 8} more`);
      await rAct(async () => r.host.querySelector<HTMLButtonElement>('[data-show-more]')!.click());
      expect(r.host.querySelectorAll('.bo-row')).toHaveLength(rows.length);
    }
    await rAct(async () => [...r.host.querySelectorAll<HTMLButtonElement>('.k-chip')].find(b => b.textContent!.startsWith('No supervisor'))!.click());
    const none = rows.filter(x => x.state === 'unsupervised').length;
    expect(r.host.querySelectorAll('.bo-row')).toHaveLength(Math.min(8, none));
    await r.done();
  });
  it('Level all says what it buys before it is pressed (or why not), and buys exactly that', async () => {
    const c = load('20h');
    const plan = levelAllPlan(c, DEFAULT_WINDOW, T);
    const r = await render(c);
    const btn = r.host.querySelector<HTMLButtonElement>('[data-level-all]')!;
    if (plan.buys.length) {
      expect(btn.textContent).toContain(levelAllLine(plan));
      await rAct(async () => btn.click());
      expect(r.calls).toHaveLength(1);
    } else {
      expect(btn.getAttribute('aria-disabled')).toBe('true');
      expect(btn.textContent).toContain(plan.reason!);
    }
    await r.done();
  });
  it('a fresh company: no branches yet, one line says how the first opens', async () => {
    const r = await render(load('fresh'));
    expect(r.host.querySelector('[data-empty]')!.textContent).toMatch(/Clear a dungeon to open your first Branch Office/);
    await r.done();
  });
});
