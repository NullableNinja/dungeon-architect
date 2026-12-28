// @vitest-environment jsdom
// v1.0 S3, the lead's rulings after Tommy: "Not sure why I have clickable rooms if I can't even hire or assign from the
// popup." A room sheet staffs that room in place: hire for this room when nobody is idle, move a guard in from another
// post, every change applies at once with Undo (no Save button), and no hiring copy points at the Tavern any more.
import { act as reactAct, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { postOf, stationedIn, unstation } from '../src/v04/engine/dungeon';
import { FILL_BEST_REASON, fillAllReason } from '../src/v04/engine/whyNot';
import type { Act } from '../src/v04/ui/act';
import { ManageDrawer, type ManageTarget } from '../src/v04/ui/ManageDrawer';
import { oldPrices } from './fixtures/oldPrices'; // S3: flatHires is live

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let root: Root | null = null;
afterEach(() => { if (root) reactAct(() => root!.unmount()); root = null; document.body.innerHTML = ''; });

/** A fresh company (the starters guard the Heart), rich, and its first minion room. */
function start(): { c: CompanyState; tile: number } {
  const c = { ...newCompany('s3-room-sheet'), gold: 1e9 };
  const tile = c.dungeons[0]!.tiles.findIndex(t => t.kind === 'minion_room');
  return { c, tile };
}
const live = { c: null as unknown as CompanyState };
function mount(c0: CompanyState, target: ManageTarget) {
  live.c = c0;
  function Live() {
    const [c, setC] = useState(c0);
    const act: Act = fn => setC(cur => { live.c = fn(cur); return live.c; });
    return <ManageDrawer company={c} act={act} n={1} target={target} onClose={() => {}} />;
  }
  const host = document.createElement('div'); document.body.appendChild(host);
  root = createRoot(host);
  reactAct(() => root!.render(<Live />));
}
const $ = (s: string) => document.querySelector<HTMLElement>(s);
const click = (el: HTMLElement | null) => { expect(el, 'element').toBeTruthy(); reactAct(() => el!.click()); };
const inRoom = (c: CompanyState, tile: number) => c.dungeons[0]!.rooms[String(tile)] ?? [];

describe('a room sheet staffs the room in place', () => {
  it('no Save button, and no hiring copy points at the Tavern', () => {
    const { c, tile } = start();
    mount(c, { tile });
    const html = document.body.innerHTML;
    expect(html).not.toContain('Save assignments');
    expect(html).not.toMatch(/Tavern/);
    expect(FILL_BEST_REASON).not.toMatch(/Tavern/);
    expect(fillAllReason(0, 0)).not.toMatch(/Tavern/);
  });
  it('hire for this room: with nobody idle, one tap hires the strongest plain recruit and posts it here', () => {
    const { c, tile } = start();
    mount(c, { tile });
    const btn = $('[data-room-hire-one]')!;
    expect(btn.textContent).toMatch(/^Hire for this room · /);
    const before = live.c.monsters.length;
    click(btn);
    expect(live.c.monsters.length).toBe(before + 1);
    const hired = live.c.monsters.at(-1)!;
    expect(['common', 'uncommon']).toContain(hired.rarity ?? 'common');
    expect(inRoom(live.c, tile)).toContain(hired.uid);
    expect($('[data-staff-undo-line]')!.textContent).toMatch(/^Hired /);
  });
  it('hire for this room says how much gold is missing when short', () => {
    oldPrices(); // the old price ladder: flatHires off for this test
    const { c, tile } = start();
    // past the free hires (a bigger payroll, every one posted in the Heart), with no gold
    const pad = Array.from({ length: 6 }, (_, i) => ({ ...c.monsters[0]!, uid: `m:pad${i}` }));
    const d0 = c.dungeons[0]!;
    const poor: CompanyState = { ...c, gold: 0, monsters: [...c.monsters, ...pad], dungeons: [{ ...d0, bosses: { ...d0.bosses, mid: pad.map(m => m.uid) } }, ...c.dungeons.slice(1)] };
    mount(poor, { tile });
    const btn = $('[data-room-hire-one]') as HTMLButtonElement;
    expect(btn.disabled).toBe(true);
    expect(btn.textContent).toMatch(/Need .+ more gold/);
  });
  it('move here: "Show monsters on other posts" lists them inline; a tap moves one in at once, with a note and Undo', () => {
    const { c, tile } = start();
    mount(c, { tile });
    click($('[data-show-other-posts]'));
    const heart = c.dungeons[0]!.bosses.final;
    const uid = heart[0]!;
    click($(`[data-roster-uid="${uid}"]`));
    expect(inRoom(live.c, tile)).toEqual([uid]);
    expect(postOf(live.c, uid)!.post).toEqual({ kind: 'room', tile });
    expect($('[data-staff-undo-line]')!.textContent).toMatch(/moved here from/);
    click($('[data-staff-undo]'));
    expect(inRoom(live.c, tile)).toEqual([]);
    expect(live.c.dungeons[0]!.bosses.final).toEqual(heart); // put back where it was
  });
  it('Fill with best available posts idle monsters at once (no Save), and the room’s roster rows apply on tap', () => {
    const { c, tile } = start();
    const idle = unstation(c, c.dungeons[0]!.bosses.final[0]!);
    mount(idle, { tile });
    click($('[data-fill-best]'));
    expect(inRoom(live.c, tile).length).toBe(1);
    const uid = inRoom(live.c, tile)[0]!;
    click($(`[data-roster-uid="${uid}"]`)); // tap a guard here: back to the break room
    expect(inRoom(live.c, tile)).toEqual([]);
    expect(stationedIn(live.c.dungeons[0]!).includes(uid)).toBe(false);
  });
});
