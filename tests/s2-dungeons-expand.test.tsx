// @vitest-environment jsdom
// S2 × K1, building levels (docs/92): the shared Expand section on the Dungeons page, right under the board-first
// header. It renders nothing until the engine is registered (buildingLevels on), then names the Dungeons building.
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { newCompany } from '../src/v04/engine/company';
import { HomeScreen } from '../src/v04/ui/HomeScreen';
import { registerBuildingLevels, type BuildingLevelInfo, type BuildingLevelsApi } from '../src/v04/ui/kit/expand/api';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let host: HTMLDivElement, root: Root;
beforeAll(async () => { await import('../src/v04/ui/kit/expand/ExpandSection'); }); // the lazy chunk
beforeEach(() => { host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
afterEach(() => { reactAct(() => root.unmount()); host.remove(); registerBuildingLevels(null); });

// DEMO-1 (v0.36.1 merge): K1 065 registers H1's engine as is, so the fake is H1's API (the track is Lv 2..5; the section adds Lv 1).
const TRACK: BuildingLevelInfo[] = [2, 3, 4, 5].map(level => ({ level, unlocks: [], extras: [], label: `Level ${level}`, cost: level * 100, requires: { cleared: 0 }, timerMs: 0 }));
const seen: string[] = [];
const fake: BuildingLevelsApi = {
  buildingTrack: () => TRACK,
  buildingLevel: (_c, id) => { seen.push(id); return 1; },
  buildingUpgrading: () => null,
  nextBuildingLevel: () => TRACK[0]!,
  canUpgradeBuilding: () => ({ ok: true }),
  startBuildingUpgrade: c => c,
  buildingSkipCost: () => 0,
  finishBuildingNow: c => c,
};
const mount = async () => {
  await reactAct(async () => { root.render(<HomeScreen company={newCompany('s2-expand')} act={() => {}} />); });
  for (let i = 0; i < 20; i++) await reactAct(async () => { await new Promise(r => setTimeout(r, 25)); });
};

describe('the Expand section on the Dungeons page', () => {
  it('renders nothing while the engine is not registered', async () => {
    await mount();
    expect(host.querySelector('[data-board-first]')).toBeTruthy();
    expect(host.querySelector('[data-board-first] .k-expand-step')).toBeNull();
  });
  it('once registered, sits right under the header and expands the Dungeons building', async () => {
    registerBuildingLevels(fake);
    await mount();
    const head = host.querySelector('[data-board-first] > .df-head')!;
    expect(head).toBeTruthy();
    expect(host.querySelectorAll('[data-board-first] .k-expand-step')).toHaveLength(5);
    expect(host.querySelector('[data-board-first] h2:not(.v10-home-name)')?.textContent).toBe('Expand Dungeons · Lv 1');
    expect(head.nextElementSibling?.querySelector('.k-expand-step')).toBeTruthy(); // the section is the header's next sibling
    expect(seen).toContain('dungeons');
  });
});
