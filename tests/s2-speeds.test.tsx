// @vitest-environment jsdom
// S2, the lead (Tommy: "The battle should be a separate speed from the board play… 1× speed is daunting"): two settings.
// `speed` is the board's (dice, movement, board events); `battleSpeed` is the fights' (room, mini-boss, boss, champion).
// Each control changes its own and shows its own value ("Board 1×", "Battle 2×"). Defaults board 1×, battle 2×; a save
// from before keeps its board speed and fights at max(old, 2×). E6's walkthrough lock is the board's only.
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
// @ts-ignore -- Node built-in
import { readFileSync } from 'node:fs';
import { decodeSave } from '../src/v04/engine/save';
import { setFeature } from '../src/v04/engine/features';
import { newPlayerCompany } from '../src/v04/engine/newPlayer';
import { introActive } from '../src/v04/engine/intro/progress';
import { RaidView, boardSpeeds } from '../src/v04/ui/RaidView';
import { BATTLE_SPEEDS, defaultBattleSpeed } from '../src/v04/ui/raid/battleSpeed';
import { readSettings, SETTINGS_KEY } from '../src/v04/ui/V04App';
import { overlays } from '../src/v04/ui/shell/overlay';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let host: HTMLDivElement, root: Root;
beforeEach(() => { overlays.reset(); localStorage.clear(); host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
afterEach(() => { reactAct(() => root.unmount()); host.remove(); document.body.innerHTML = ''; overlays.reset(); setFeature('intro', null); });
const store = (v: unknown) => ({ getItem: (k: string) => (k === SETTINGS_KEY ? JSON.stringify(v) : null) });

describe('the settings: board and battle speeds, and the migration', () => {
  it('defaults: board 1×, battle 2×', () => {
    const s = readSettings(store({}));
    expect(s.speed).toBe(1);
    expect(s.battleSpeed).toBe(2);
  });
  it('a save from before the split keeps its board speed; battle is max(old, 2×)', () => {
    expect(readSettings(store({ speed: 1 }))).toMatchObject({ speed: 1, battleSpeed: 2 });
    expect(readSettings(store({ speed: 2 }))).toMatchObject({ speed: 2, battleSpeed: 2 });
    expect(readSettings(store({ speed: 4 }))).toMatchObject({ speed: 2, battleSpeed: 4 }); // the board has no 4× any more; its fights keep it
    expect(defaultBattleSpeed(undefined)).toBe(2);
  });
  it('the two are independent once set', () => {
    expect(readSettings(store({ speed: 2, battleSpeed: 1 }))).toMatchObject({ speed: 2, battleSpeed: 1 });
    expect(readSettings(store({ speed: 1, battleSpeed: 4 }))).toMatchObject({ speed: 1, battleSpeed: 4 });
  });
});

describe('the walkthrough lock touches the board only', () => {
  it('a walkthrough company: the board has at most 2× (no board 4× at all); fights offer 1×, 2× and 4×', () => {
    setFeature('intro', true);
    const c = newPlayerCompany('s2-speeds');
    expect(introActive(c)).toBe(true);
    expect(boardSpeeds(c)).not.toContain(4);
    expect([...BATTLE_SPEEDS]).toEqual([1, 2, 4]);
  });
});

describe('in the raid: each control changes its own speed and shows its own value', () => {
  it('the fight shows "Battle 2×" and its 4× sets the battle speed only; the board keeps its own', async () => {
    const c = decodeSave(readFileSync('tests/fixtures/saves/raid-battle.json', 'utf8') as string);
    const board: number[] = [], battle: number[] = [];
    await reactAct(async () => { root.render(<RaidView company={c} act={() => {}} speed={1} onSpeed={v => board.push(v)} battleSpeed={2} onBattleSpeed={v => battle.push(v)} autopilot="off" onAutopilot={() => {}} />); });
    for (let i = 0; i < 20 && !document.querySelector('[data-battle-speed]'); i++) await reactAct(async () => { await new Promise(r => setTimeout(r, 25)); });
    const chip = document.querySelector<HTMLButtonElement>('[data-battle-speed]')!;
    expect(chip).toBeTruthy();
    expect(chip.textContent).toBe('Battle2×');
    expect(document.querySelector('.v5-arena')?.getAttribute('data-speed')).toBe('2'); // the fight runs at the battle speed
    await reactAct(async () => { chip.click(); });
    const seg = [...document.querySelectorAll<HTMLButtonElement>('[aria-label="Battle speed"] .rr-seg button')];
    expect(seg.map(b => b.textContent)).toEqual(['1×', '2×', '4×']);
    await reactAct(async () => { seg[2]!.click(); });
    expect(battle).toEqual([4]);
    expect(board).toEqual([]);
    const boardChip = document.querySelector('[data-raid-speed-chip]');
    if (boardChip) expect(boardChip.textContent).toBe('Board1×');
  });
});
