// @ts-ignore -- Node built-in test fixture; the browser app deliberately has no Node type dependency.
import { readFileSync } from 'node:fs';
// @vitest-environment jsdom
// K1, building levels (docs/92): H1's engine, in its own names (src/v04/engine/buildings.ts), drives the Expand section
// through `registerBuildingsEngine` (kit/expand/fromEngine.ts), with the section's interface unchanged for the page
// owners and the Town cards. Also the Blacksmith's extras registry.
import { act as reactAct } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { BuildingExpand } from '../src/v04/ui/kit/expand/BuildingExpand';
import { buildingExtraOpen, registerBuildingsEngine, type BuildingsEngine, type EngineLevel } from '../src/v04/ui/kit/expand/fromEngine';
import { chestCap } from '../src/v04/engine/treasury';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
beforeAll(async () => { await import('../src/v04/ui/kit/expand/ExpandSection'); });
afterEach(() => { registerBuildingsEngine(null); document.body.innerHTML = ''; });

const TRACK: EngineLevel[] = [
  { level: 2, unlocks: ['treasury', 'forge'], extras: [], label: 'Treasury, The Forge', cost: 400, requires: { cleared: 1 }, timerMs: 0 },
  { level: 3, unlocks: [], extras: ['gear_tier_3'], label: 'Gear tier 3 in Treasury chests', cost: 70_000, requires: { cleared: 3 }, timerMs: 15 * 60_000 },
  { level: 4, unlocks: [], extras: ['gear_tier_4'], label: 'Gear tier 4', cost: 80e6, requires: { cleared: 5 }, timerMs: 3_600_000 },
  { level: 5, unlocks: ['item_audits'], extras: [], label: 'Item Audits (past the Forge cap)', cost: 5e9, requires: { cleared: 7 }, timerMs: 4 * 3_600_000 },
];
function engine(level: number, upgrading: { to: number; doneAt: number } | null = null, refuse?: string): BuildingsEngine & { calls: string[] } {
  const calls: string[] = [];
  return {
    calls,
    BUILDING_BASE: { dungeons: 'Raids', mixer: 'Hiring', tavern: 'Heroes', blacksmith: 'Gear (auto-equip)', headoffice: 'Rank, Daily Briefing', noticeboard: "The Board's letters" },
    buildingTrack: () => TRACK,
    buildingLevel: () => level,
    buildingUpgrading: () => upgrading,
    nextBuildingLevel: () => TRACK.find(l => l.level === level + 1) ?? null,
    canUpgradeBuilding: () => (refuse ? { ok: false, reason: 'requires', line: refuse } : { ok: true }),
    startBuildingUpgrade: c => { calls.push('start'); return c; },
    buildingSkipCost: () => (upgrading ? 3 : 0),
    finishBuildingNow: c => { calls.push('finish'); return c; },
    buildingExtra: (_c, id) => level >= (id === 'gear_tier_3' ? 3 : id === 'gear_tier_4' ? 4 : 1),
  };
}
async function mount() {
  const acts: ((c: CompanyState) => CompanyState)[] = [];
  const host = document.createElement('div'); document.body.appendChild(host);
  const c = { ...newCompany('k1-expand-engine'), gems: 10 } as CompanyState;
  await reactAct(async () => { createRoot(host).render(<BuildingExpand company={c} act={fn => { acts.push(fn); }} building="blacksmith" name="Blacksmith" />); await new Promise(r => setTimeout(r, 0)); });
  return { host, acts, c };
}

describe('H1’s engine through the adapter', () => {
  it('the track: Lv 1 is the building’s base line, each later step its own label', async () => {
    registerBuildingsEngine(engine(2));
    const { host } = await mount();
    expect([...host.querySelectorAll('.k-expand-opens')].map(s => s.textContent)).toEqual(['Gear (auto-equip)', 'Treasury, The Forge', 'Gear tier 3 in Treasury chests', 'Gear tier 4', 'Item Audits (past the Forge cap)']);
    expect(host.querySelector('[aria-current="step"]')!.textContent).toMatch(/^Lv 2/);
  });
  it('next level: "Needs Dungeon 3 cleared"; Upgrade runs startBuildingUpgrade', async () => {
    const e = engine(2);
    registerBuildingsEngine(e);
    const { host, acts, c } = await mount();
    expect(host.querySelector('.k-expand-meta')!.textContent).toBe('70.0K gold15 minNeeds Dungeon 3 cleared');
    reactAct(() => host.querySelector<HTMLButtonElement>('[data-expand-upgrade]')!.click());
    acts[0]!(c);
    expect(e.calls).toEqual(['start']);
  });
  it('a refusal shows the engine’s own line', async () => {
    registerBuildingsEngine(engine(2, null, 'Lv 3 needs Dungeon 3 cleared'));
    const { host } = await mount();
    expect(host.querySelector('[data-expand-upgrade]')!.getAttribute('aria-disabled')).toBe('true');
    expect(host.textContent).toContain('Lv 3 needs Dungeon 3 cleared');
  });
  it('while upgrading: Finish now costs buildingSkipCost gems and runs finishBuildingNow', async () => {
    const e = engine(2, { to: 3, doneAt: Date.now() + 15 * 60_000 });
    registerBuildingsEngine(e);
    const { host, acts, c } = await mount();
    const f = host.querySelector<HTMLButtonElement>('[data-expand-finish]')!;
    expect(f.textContent).toBe('Finish now · 3 gems');
    reactAct(() => f.click());
    acts[0]!(c);
    expect(e.calls).toEqual(['finish']);
  });
  it('the extras: open with no engine (the switch off); otherwise the engine says', () => {
    const c = newCompany('k1-extras');
    expect(buildingExtraOpen(c, 'gear_tier_3')).toBe(true);
    registerBuildingsEngine(engine(2));
    expect(buildingExtraOpen(c, 'gear_tier_3')).toBe(false);
    registerBuildingsEngine(engine(3));
    expect([buildingExtraOpen(c, 'gear_tier_3'), buildingExtraOpen(c, 'gear_tier_4')]).toEqual([true, false]);
    registerBuildingsEngine(null);
    expect(buildingExtraOpen(c, 'gear_tier_4')).toBe(true);
  });
  it('registering the engine sets the Treasury chests’ cap from the Blacksmith’s level; unregistering removes it', () => {
    const c = newCompany('k1-chest-cap');
    for (const [lv, cap] of [[1, 'uncommon'], [3, 'rare'], [4, 'epic']] as const) { registerBuildingsEngine(engine(lv)); expect(chestCap(c), `Lv ${lv}`).toBe(cap); }
    registerBuildingsEngine({ ...engine(5), buildingLevel: () => 5 });
    expect(chestCap(c)).toBeNull();
    registerBuildingsEngine(null);
    expect(chestCap(c)).toBeNull();
  });
});

describe('k1-071: the adapter keeps the building table out of the entry (h1-040)', () => {
  it('fromEngine.ts imports engine/buildings as a type at most, never as a value', () => {
    const src = readFileSync('src/v04/ui/kit/expand/fromEngine.ts', 'utf8');
    const valueImports = [...src.matchAll(/^\s*import\s+(?!type\b)[^;]*from\s+['"]([^'"]+)['"]/gm)].map(m => m[1]);
    expect(valueImports.filter(m => /engine\/buildings|content\/buildings/.test(m))).toEqual([]);
    expect(src).not.toMatch(/^\s*import\s*\(\s*['"][^'"]*buildings['"]\s*\)/m);
  });
});

describe('k1-082: H1 h1-049’s BL2 copy passes through the adapter', () => {
  it('title, the "Opens …" line and flavour reach the section', async () => {
    const withCopy = (l: EngineLevel): EngineLevel => ({ ...l, title: `Smithy ${l.level}`, opens: `Opens ${l.label}`, flavour: `Flavour ${l.level}.`, done: `Done ${l.level}.` });
    const e = engine(2);
    registerBuildingsEngine({ ...e, buildingTrack: () => TRACK.map(withCopy), nextBuildingLevel: () => withCopy(TRACK[1]!) });
    const { host } = await mount();
    expect([...host.querySelectorAll('.k-expand-title')].map(s => s.textContent!.trim())).toEqual(['Smithy 2', 'Smithy 3', 'Smithy 4', 'Smithy 5']);
    expect(host.querySelector('[data-next="3"] .k-expand-line')!.textContent).toBe('Lv 3 · Smithy 3 Opens Gear tier 3 in Treasury chests');
    expect(host.querySelector('[data-expand-flavour]')!.textContent).toBe('Flavour 3.');
  });
});
