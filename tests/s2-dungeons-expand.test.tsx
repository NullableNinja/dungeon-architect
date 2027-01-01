// @vitest-environment jsdom
// S2 × K1, building levels (docs/92): the Dungeons page's Expand section. I2 / the lead: on the board-first page it takes no
// board height (dungeons-first's board share), so it is a chip under the board ("Expand · Dungeons · Lv N") that opens the
// section in its sheet. Nothing shows until the engine is registered (buildingLevels on).
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { newCompany } from '../src/v04/engine/company';
import { HomeScreen } from '../src/v04/ui/HomeScreen';
import { registerBuildingLevels, type BuildingLevelRow, type BuildingLevelsApi } from '../src/v04/ui/kit/expand/api';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let host: HTMLDivElement, root: Root;
beforeAll(async () => { await import('../src/v04/ui/kit/expand/ExpandSection'); }); // the lazy chunk
beforeEach(() => { host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
afterEach(() => { reactAct(() => root.unmount()); host.remove(); registerBuildingLevels(null); });

const ROWS: BuildingLevelRow[] = [1, 2, 3, 4, 5].map(level => ({ level, unlocks: [], cost: level * 100, timerMs: 0 }));
const seen: string[] = [];
const fake: BuildingLevelsApi = {
  buildingLevel: (_c, id) => { seen.push(id); return 1; },
  nextBuildingLevel: () => ROWS[1]!,
  canUpgradeBuilding: () => ({ ok: true }),
  startBuildingUpgrade: c => c,
  buildingLevels: () => ROWS,
};
const mount = async () => {
  await reactAct(async () => { root.render(<HomeScreen company={newCompany('s2-expand')} act={() => {}} />); });
  for (let i = 0; i < 20; i++) await reactAct(async () => { await new Promise(r => setTimeout(r, 25)); });
};

/** S6 (the lead's ruling b): Expand is under the chip row's "More · N", in its sheet. */
const chip = () => document.querySelector<HTMLButtonElement>('[data-more-tools] [data-dchip="expand"]');
const openMore = async () => { const more = host.querySelector<HTMLButtonElement>('[data-board-first] [data-dchip="more"]'); if (more) await reactAct(async () => { more.click(); }); };
describe('the Expand section on the Dungeons page', () => {
  it('shows nothing while the engine is not registered', async () => {
    await mount();
    expect(host.querySelector('[data-board-first]')).toBeTruthy();
    expect(host.querySelector('[data-dungeon-chips]')).toBeTruthy();
    await openMore();
    expect(chip()).toBeNull();
    expect(document.querySelector('.k-expand-step')).toBeNull();
  });
  it('once registered: a chip under the board, never a section over it; the chip opens the section in a sheet', async () => {
    registerBuildingLevels(fake);
    await mount();
    expect(host.querySelector('[data-board-first] > .k-expand, [data-board-first] > * > .k-expand')).toBeNull(); // no board height taken
    expect(document.querySelector('.k-expand-step')).toBeNull();
    await openMore();
    const c = chip()!;
    expect(c).toBeTruthy();
    expect(c.closest('[data-more-tools]')).toBeTruthy(); // a chip, in the tools sheet
    expect(c.textContent).toContain('Dungeons · Lv 1');
    expect(c.querySelector('.v8-goal-dot')).toBeTruthy(); // the next level can be bought
    await reactAct(async () => { c.click(); });
    for (let i = 0; i < 20 && !document.querySelector('.k-expand-step'); i++) await reactAct(async () => { await new Promise(r => setTimeout(r, 25)); });
    expect(document.querySelectorAll('.k-expand-step')).toHaveLength(5);
    expect(document.querySelector('.k-expand-h')?.textContent).toBe('Expand Dungeons · Lv 1');
    expect(seen).toContain('dungeons');
  });
});
