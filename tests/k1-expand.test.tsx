// @vitest-environment jsdom
// K1, building levels (docs/92): the shared "Expand" section, against a fake engine shaped like H1's contract. It
// renders nothing until the engine is registered; then the 1–5 track names each step's unlocks, the next level shows
// cost, timer and requirement with Upgrade (disabled with the engine's reason), and an upgrade in progress shows a
// countdown and "Finish now" for gems.
import { act as reactAct } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { BuildingExpand } from '../src/v04/ui/kit/expand/BuildingExpand';
import { countdownText, registerBuildingLevels, requirementText, timerText, type BuildingLevelsApi, type BuildingLevelRow } from '../src/v04/ui/kit/expand/api';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
beforeAll(async () => { await import('../src/v04/ui/kit/expand/ExpandSection'); }); // the lazy chunk, loaded before the first mount
afterEach(() => { registerBuildingLevels(null); document.body.innerHTML = ''; vi.useRealTimers(); });

const ROWS: BuildingLevelRow[] = [
  { level: 1, unlocks: [], cost: 0, timerMs: 0 },
  { level: 2, unlocks: ['treasury', 'forge'], cost: 400, requires: { clear: 1 }, timerMs: 0 },
  { level: 3, unlocks: [], cost: 70_000, requires: { clear: 3 }, timerMs: 15 * 60_000 },
  { level: 4, unlocks: [], cost: 80e6, requires: { clear: 5 }, timerMs: 3_600_000 },
  { level: 5, unlocks: ['item_audits'], cost: 5e9, requires: { clear: 7 }, timerMs: 4 * 3_600_000 },
];
type Slice = { level: number; upgrading?: { to: number; doneAt: number } };
function fake(slice: Slice, check: { ok: true } | { ok: false; reason: string } = { ok: true }): BuildingLevelsApi & { started: number; finished: number } {
  const f = {
    started: 0, finished: 0,
    buildingLevel: () => slice.level,
    nextBuildingLevel: () => ROWS.find(r => r.level === slice.level + 1) ?? null,
    canUpgradeBuilding: () => check,
    startBuildingUpgrade: (c: CompanyState) => { f.started++; return c; },
    buildingLevels: () => ROWS,
    buildingUpgrade: () => slice.upgrading,
    finishUpgradeCost: () => 25,
    finishBuildingUpgrade: (c: CompanyState) => { f.finished++; return c; },
  };
  return f;
}
async function mount(c: CompanyState = newCompany('k1-expand')) {
  const acts: ((c: CompanyState) => CompanyState)[] = [];
  const host = document.createElement('div'); document.body.appendChild(host);
  const root = createRoot(host);
  await reactAct(async () => { root.render(<BuildingExpand company={c} act={fn => { acts.push(fn); }} building="blacksmith" name="Blacksmith" />); await new Promise(r => setTimeout(r, 0)); });
  return { host, acts, c };
}

describe('the Expand section', () => {
  it('renders nothing until the engine is registered (the buildingLevels switch is off)', async () => {
    const { host } = await mount();
    expect(host.innerHTML).toBe('');
  });
  it('the track: five steps, each with its unlocks named; the current level is the step', async () => {
    registerBuildingLevels(fake({ level: 1 }));
    const { host } = await mount();
    const steps = [...host.querySelectorAll('.k-expand-step')];
    expect(steps).toHaveLength(5);
    expect(host.querySelector('[aria-current="step"]')!.textContent).toMatch(/^Lv 1/);
    expect(steps[1]!.textContent).toContain('Treasury');
    expect(steps[1]!.getAttribute('data-step')).toBe('next');
    expect(host.querySelector('h2')!.textContent).toBe('Expand Blacksmith · Lv 1');
  });
  it('the next level: cost, timer, requirement, and Upgrade runs the engine', async () => {
    const api = fake({ level: 1 });
    registerBuildingLevels(api);
    const { host, acts, c } = await mount();
    expect(host.querySelector('.k-expand-meta')!.textContent).toBe('400 goldinstantNeeds Dungeon 1 cleared');
    const up = host.querySelector<HTMLButtonElement>('[data-expand-upgrade]')!;
    expect(up.textContent).toContain('Upgrade to Lv 2');
    expect(up.getAttribute('aria-disabled')).toBeNull();
    reactAct(() => up.click());
    expect(acts).toHaveLength(1);
    acts[0]!(c);
    expect(api.started).toBe(1);
  });
  it('Upgrade is disabled with the engine’s reason when it cannot run', async () => {
    registerBuildingLevels(fake({ level: 2 }, { ok: false, reason: 'Needs Dungeon 3 cleared' }));
    const { host, acts } = await mount();
    const up = host.querySelector<HTMLButtonElement>('[data-expand-upgrade]')!;
    expect(up.getAttribute('aria-disabled')).toBe('true');
    expect(host.textContent).toContain('Needs Dungeon 3 cleared');
    reactAct(() => up.click());
    expect(acts).toHaveLength(0);
  });
  it('while upgrading: a countdown that ticks, and Finish now for gems', async () => {
    vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] });
    vi.setSystemTime(new Date('2026-12-27T12:00:00Z'));
    const api = fake({ level: 2, upgrading: { to: 3, doneAt: Date.now() + 15 * 60_000 } });
    registerBuildingLevels(api);
    const { host, acts, c } = await mount({ ...newCompany('k1-expand-2'), gems: 100 } as CompanyState);
    const timer = host.querySelector('[role="timer"]')!;
    expect(timer.textContent).toBe('15:00');
    reactAct(() => { vi.advanceTimersByTime(61_000); });
    expect(timer.textContent).toBe('13:59');
    expect(host.querySelector('[data-step="building"]')!.textContent).toMatch(/^Lv 3/);
    expect(host.querySelector('[data-expand-upgrade]')).toBeNull();
    const finish = host.querySelector<HTMLButtonElement>('[data-expand-finish]')!;
    expect(finish.textContent).toBe('Finish now · 25 gems');
    reactAct(() => finish.click());
    acts[0]!(c);
    expect(api.finished).toBe(1);
  });
  it('at the top level: every level is open, no Upgrade', async () => {
    registerBuildingLevels(fake({ level: 5 }));
    const { host } = await mount();
    expect(host.textContent).toContain('Every level is open.');
    expect(host.querySelector('[data-expand-upgrade]')).toBeNull();
    expect(host.querySelector('h2')!.textContent).toContain('fully expanded');
  });
  it('the words: timers, countdowns and requirements', () => {
    expect([timerText(0), timerText(15 * 60_000), timerText(3_600_000), timerText(90 * 60_000)]).toEqual(['instant', '15 min', '1 h', '1 h 30 min']);
    expect([countdownText(59_500), countdownText(3_723_000), countdownText(-5)]).toEqual(['1:00', '1:02:03', '0:00']);
    expect([requirementText({ clear: 3 }), requirementText('Act 2'), requirementText(null)]).toEqual(['Dungeon 3 cleared', 'Act 2', null]);
  });
});

describe('k1-082: the BL2 copy (H1 h1-049) on the Expand section', () => {
  const COPY: BuildingLevelRow[] = ROWS.map(r => (r.level === 1 ? { ...r, title: 'Tavern' }
    : { ...r, title: `Level ${r.level} name`, opens: `Opens thing ${r.level}`, flavour: r.level === 3 ? 'Word gets around: better people start asking for work.' : undefined }));
  it('names the current level in the heading and each level on its chip; the next card has its name, "Opens …" line and flavour', async () => {
    const f = { ...fake({ level: 2 }), buildingLevels: () => COPY, nextBuildingLevel: () => COPY[2]! };
    registerBuildingLevels(f);
    await mount();
    expect(document.querySelector('.k-expand-h small')!.textContent).toBe('Blacksmith · Lv 2 Level 2 name');
    expect([...document.querySelectorAll('.k-expand-title')].map(e => e.textContent!.trim())).toEqual(['Tavern', 'Level 2 name', 'Level 3 name', 'Level 4 name', 'Level 5 name']);
    expect(document.querySelector('[data-next="3"] .k-expand-line')!.textContent).toBe('Lv 3 · Level 3 name Opens thing 3');
    expect(document.querySelector('[data-expand-flavour]')!.textContent).toBe('Word gets around: better people start asking for work.');
  });
  it('without the copy (before h1-049 lands) nothing new renders', async () => {
    registerBuildingLevels(fake({ level: 2 }));
    await mount();
    expect(document.querySelector('.k-expand-title')).toBeNull();
    expect(document.querySelector('[data-expand-flavour]')).toBeNull();
    expect(document.querySelector('[data-next="3"] .k-expand-line')!.textContent).toMatch(/^Lv 3 opens /);
  });
});
