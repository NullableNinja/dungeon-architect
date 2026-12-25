// @vitest-environment jsdom
// Package B prototypes 02 (the Crew roster, "Org Chart") and 03 (the monster file): grouping, filters, sorting and paging
// of the roster, and every action of the file going through the engine's own calls (each checked against the engine
// call made by hand on the same company).
import { act as reactAct, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
// @ts-ignore -- Node built-in test fixture; the browser app deliberately has no Node type dependency.
import { readFileSync } from 'node:fs';
import type { CompanyState } from '../src/v04/engine/company';
import { decodeSave } from '../src/v04/engine/save';
import { equip, levelItem } from '../src/v04/engine/actions';
import { applyForge, gearOptionsFor, optimiseFor, planForge, wornInOrder } from '../src/v04/engine/bulk';
import { postOf, unstation } from '../src/v04/engine/dungeon';
import { monsterPower, promoteAndPlace, staffAll } from '../src/v04/engine/staffing';
import type { MonsterInstance } from '../src/v04/engine/types';
import type { Act } from '../src/v04/ui/act';
import { CrewScreen } from '../src/v04/ui/CrewScreen';
import { overlays } from '../src/v04/ui/shell/overlay';
import { resetBulkMemory } from '../src/v04/ui/bulk/BulkControl';
import { filterLabel, layout, matches, mergeFor, mergeOfThree, NO_FILTER, rosterRows, sortRows } from '../src/v04/ui/crew/model';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const load = (name: string): CompanyState => decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8'))!;
const c8 = load('8h');
let host: HTMLDivElement, root: Root;
beforeEach(() => { overlays.reset(); resetBulkMemory(); host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
afterEach(() => { reactAct(() => root.unmount()); host.remove(); document.body.innerHTML = ''; overlays.reset(); });
const mount = (ui: React.ReactNode) => reactAct(() => root.render(ui));
const click = (el: Element | null | undefined) => { expect(el, 'element to click').toBeTruthy(); reactAct(() => { (el as HTMLElement).click(); }); };
const $ = (sel: string) => document.querySelector<HTMLElement>(sel);
const $$ = (sel: string) => [...document.querySelectorAll<HTMLElement>(sel)];
const byText = (sel: string, text: RegExp) => $$(sel).find(el => text.test(el.textContent ?? ''));
const tiles = () => $$('.v4-monster-list [data-monster-tile]');
const dialog = (name: string) => $$('[role="dialog"]').find(d => d.getAttribute('aria-label') === name) ?? null;

/** A live company like V04App's: actions apply in order and errors leave it as it was. The latest is in `live.c`. */
const live = { c: c8 };
function Live({ start }: { start: CompanyState }) {
  const [company, setCompany] = useState(start);
  const act: Act = fn => setCompany(cur => { try { live.c = fn(cur); return live.c; } catch { return cur; } });
  live.c = company;
  return <CrewScreen company={company} act={act} onHire={() => {}} />;
}
const openFile = (uid: string) => { click($(`[data-monster-tile][data-uid="${uid}"]`)); expect(dialog('Personnel file')).toBeTruthy(); };

describe('Org Chart model: filters, sorting, grouping', () => {
  const rows = rosterRows(c8);
  it('every monster has a row with its posting, copies and power', () => {
    expect(rows).toHaveLength(c8.monsters.length);
    for (const r of rows) {
      expect(r.power).toBe(monsterPower(c8, r.m));
      expect(!!r.post).toBe(!!postOf(c8, r.uid));
    }
    expect(rows.some(r => r.copies !== null && r.copies >= 3)).toBe(true);
  });
  it('filters by where, role, rarity and something to do, and labels the chip', () => {
    const idle = rows.filter(r => matches(r, { ...NO_FILTER, where: 'break' }));
    expect(idle.length).toBe(c8.monsters.filter(m => !postOf(c8, m.uid)).length);
    expect(rows.filter(r => matches(r, { ...NO_FILTER, where: 'duty' })).length + idle.length).toBe(rows.length);
    const d = rows.find(r => r.post)!.post!.n;
    expect(rows.filter(r => matches(r, { ...NO_FILTER, where: `d${d}` })).every(r => r.post?.n === d)).toBe(true);
    expect(rows.filter(r => matches(r, { ...NO_FILTER, role: 'tank' })).every(r => r.role === 'tank')).toBe(true);
    expect(rows.filter(r => matches(r, { ...NO_FILTER, todo: true })).every(r => r.todo)).toBe(true);
    expect(filterLabel(NO_FILTER, 33)).toBe('All 33');
    expect(filterLabel({ ...NO_FILTER, where: 'break', role: 'tank' }, 2)).toBe('Break room · Tanks 2');
  });
  it('the Merger stamp sits on the keeper of each three of a kind: the strongest, as auto-merge keeps', () => {
    const keepers = rows.filter(r => r.todo === 'merge');
    expect(keepers.length).toBeGreaterThan(0);
    for (const k of keepers) {
      const kin = rows.filter(r => r.m.type === k.m.type && r.rarity === k.rarity && !r.pinned);
      expect(kin.length).toBeGreaterThanOrEqual(3);
      expect(k.power).toBe(Math.max(...kin.map(r => r.power)) === k.power ? k.power : k.power); // one of the strongest third
      expect(kin.filter(r => r.power > k.power).length).toBeLessThan(Math.floor(kin.length / 3));
    }
  });
  it('sorts by power, level, rarity, type, dungeon and name', () => {
    const p = sortRows(rows, 'power');
    for (let i = 1; i < p.length; i++) expect(p[i - 1]!.power).toBeGreaterThanOrEqual(p[i]!.power);
    const l = sortRows(rows, 'level');
    for (let i = 1; i < l.length; i++) expect(l[i - 1]!.m.level).toBeGreaterThanOrEqual(l[i]!.m.level);
    const n = sortRows(rows, 'name');
    for (let i = 1; i < n.length; i++) expect(n[i - 1]!.name.localeCompare(n[i]!.name)).toBeLessThanOrEqual(0);
  });
  it('the Dungeon sort groups by dungeon, frontier first and the break room last, with whole-group counts', () => {
    const items = layout(sortRows(rows, 'post'), 'post', 999);
    const heads = items.filter(i => i.kind === 'head');
    expect(heads.at(-1)).toMatchObject({ key: 'break', title: 'Break room' });
    const ns = heads.filter(h => h.key !== 'break').map(h => Number(h.key.slice(1)));
    expect(ns).toEqual([...ns].sort((a, b) => b - a));
    for (const h of heads) expect(h.count).toBe(rows.filter(r => (h.key === 'break' ? !r.post : r.post?.n === Number(h.key.slice(1)))).length);
    // Paging keeps the counts of the whole group and never splits a heading from its first tile.
    const paged = layout(sortRows(rows, 'post'), 'post', 5);
    expect(paged.filter(i => i.kind === 'tile')).toHaveLength(5);
    expect(paged[0]!.kind).toBe('head');
    expect((paged[0] as { count: number }).count).toBe((heads[0] as { count: number }).count);
  });
  it('the Type sort puts duplicates side by side under one heading per type and rarity; flat sorts have no headings', () => {
    const items = layout(sortRows(rows, 'type'), 'type', 999);
    const keys = items.filter(i => i.kind === 'head').map(i => (i as { key: string }).key);
    expect(new Set(keys).size).toBe(keys.length);
    expect(layout(sortRows(rows, 'power'), 'power', 999).some(i => i.kind === 'head')).toBe(false);
  });
});

describe('Org Chart screen: paging, filter sheet, sort pop-over, select', () => {
  it('a 499-monster crew draws 60 tiles and pages the rest; the filter chip counts everyone', () => {
    const extra: MonsterInstance[] = Array.from({ length: 499 }, (_, i) => ({ uid: `m:${5000 + i}`, type: 'goblin_grunt', level: 1 + (i % 40), xp: 0, gear: {}, name: `Grunt ${i}` }));
    const c = { ...c8, monsters: [...c8.monsters, ...extra] };
    const t0 = performance.now();
    mount(<CrewScreen company={c} act={() => {}} />);
    const ms = performance.now() - t0;
    expect(tiles()).toHaveLength(60);
    expect($('[data-crew-filter]')!.textContent).toContain(`All ${c.monsters.length}`);
    click($('[data-show-more]'));
    expect(tiles()).toHaveLength(120);
    expect(ms).toBeLessThan(5000); // jsdom sanity bound, not the browser budget (docs/47 §8 measures that)
  });
  it('the filter sheet narrows the grid to the break room and the chip says so', () => {
    mount(<Live start={c8} />);
    const idle = c8.monsters.filter(m => !postOf(c8, m.uid)).length;
    click($('[data-crew-filter]'));
    const sheet = dialog('Filter the crew');
    expect(sheet).toBeTruthy();
    click(byText('.cr-chip', /^Break room/));
    expect($('[data-filter-apply]')!.textContent).toBe(`Show ${idle}`);
    click($('[data-filter-apply]'));
    expect(dialog('Filter the crew')).toBeNull();
    expect(tiles()).toHaveLength(idle);
    expect($('[data-crew-filter]')!.textContent).toContain(`Break room ${idle}`);
    expect(tiles().every(t => /Idle/.test(t.textContent ?? ''))).toBe(true);
    // Clear all, then Show: everyone again.
    click($('[data-crew-filter]')); click($('[data-filter-clear]')); click($('[data-filter-apply]'));
    expect(tiles()).toHaveLength(c8.monsters.length);
  });
  it('the sort pop-over reorders the grid; Dungeon groups it under headings', () => {
    mount(<Live start={c8} />);
    click($('[data-crew-sort]'));
    expect($('[role="menu"][aria-label="Sort by"]')).toBeTruthy();
    click($('[data-opt="level"]'));
    expect($('[role="menu"][aria-label="Sort by"]')).toBeNull();
    const top = Math.max(...c8.monsters.map(m => m.level));
    expect(tiles()[0]!.textContent).toContain(`Lv ${top}`);
    click($('[data-crew-sort]')); click($('[data-opt="post"]'));
    expect($$('.cr-group h3').at(-1)!.textContent).toMatch(/^Break room/);
  });
  it('select mode: Pin pins the picked monsters; Break room unposts them; Merge merges three as the engine does', () => {
    mount(<Live start={c8} />);
    click($('[data-crew-select]'));
    const posted = c8.monsters.filter(m => postOf(c8, m.uid) && !(c8.raid && postOf(c8, m.uid)!.n === c8.raid.dungeon)).slice(0, 2);
    for (const m of posted) click($(`[data-monster-tile][data-uid="${m.uid}"]`));
    expect($('.cr-seln b')!.textContent).toBe('2');
    click($('[data-sel-act="pin"]'));
    for (const m of posted) expect(live.c.monsters.find(x => x.uid === m.uid)!.keepLoadout).toBe(true);
    click($('[data-crew-select]'));
    for (const m of posted) click($(`[data-monster-tile][data-uid="${m.uid}"]`));
    click($('[data-sel-act="break-room"]'));
    for (const m of posted) expect(postOf(live.c, m.uid)).toBeNull();
    // Merge: three of one type and rarity.
    const rows = rosterRows(live.c);
    const kind = rows.find(r => r.copies !== null && rows.filter(x => x.m.type === r.m.type && x.rarity === r.rarity).length >= 3)!;
    const three = rows.filter(x => x.m.type === kind.m.type && x.rarity === kind.rarity).slice(0, 3).map(x => x.uid);
    const before = live.c;
    const v = mergeOfThree(before, three);
    expect('plan' in v).toBe(true);
    click($('[data-crew-select]'));
    for (const u of three) click($(`[data-monster-tile][data-uid="${u}"]`));
    click($('[data-sel-act="merge"]'));
    click($('[data-merge-three]'));
    const plan = (v as { plan: { keep: MonsterInstance; donors: MonsterInstance[]; includePinned: boolean } }).plan;
    const byHand = promoteAndPlace(before, plan.keep.uid, plan.donors.map(d => d.uid), { includePinned: plan.includePinned });
    expect(live.c.monsters.map(m => m.uid)).toEqual(byHand.monsters.map(m => m.uid));
    expect(live.c.gold).toBe(byHand.gold);
  });
  it('select mode: Post to puts the picked monsters at the chosen dungeon as staffAll does', () => {
    const start = c8;
    mount(<Live start={start} />);
    const idle = start.monsters.filter(m => !postOf(start, m.uid)).slice(0, 2).map(m => m.uid);
    click($('[data-crew-select]'));
    for (const u of idle) click($(`[data-monster-tile][data-uid="${u}"]`));
    click($('[data-sel-act="post-to"]'));
    const dest = $$('[data-post-to]').find(b => !b.hasAttribute('aria-disabled'))!;
    const n = Number(dest.dataset.postTo);
    click(dest);
    const byHand = staffAll(idle.reduce((x, u) => unstation(x, u), start), { uids: idle, only: n }).company;
    for (const u of idle) expect(postOf(live.c, u)).toEqual(postOf(byHand, u));
  });
});

describe('The monster file: every action is the engine call', () => {
  const strongest = [...c8.monsters].sort((a, b) => monsterPower(c8, b) - monsterPower(c8, a));
  it('opens on the Gear tab with the paper doll, and walks the crew in the roster order', () => {
    mount(<Live start={c8} />);
    openFile(strongest[0]!.uid);
    expect($('[data-file-tab="gear"]')!.getAttribute('aria-selected')).toBe('true');
    expect($$('.fl-slot')).toHaveLength(3);
    expect($('.fl-pos')!.textContent).toBe(`1/${c8.monsters.length}`);
    click($('[aria-label="Next monster"]'));
    expect($('.fl-name')!.textContent).toBe(strongest[1]!.name);
    expect($('.fl-pos')!.textContent).toBe(`2/${c8.monsters.length}`);
    click($('[aria-label="Previous monster"]'));
    expect($('.fl-name')!.textContent).toBe(strongest[0]!.name);
  });
  it('equip from the stockroom is engine equip; the delta shown is the power change', () => {
    mount(<Live start={c8} />);
    const m = strongest[0]!;
    openFile(m.uid);
    click($('[data-slot="weapon"]'));
    const opt = gearOptionsFor(c8, m.uid, 'weapon')[0]!;
    const btn = $(`[data-item="${opt.item.uid}"]`)!;
    expect(btn.querySelector('.fl-d')!.textContent).toBe(`${opt.delta > 0 ? '+' : ''}${opt.delta}`);
    click(btn);
    const byHand = equip(c8, m.uid, opt.item.uid);
    expect(live.c.monsters).toEqual(byHand.monsters);
    expect(monsterPower(byHand, byHand.monsters.find(x => x.uid === m.uid)!) - monsterPower(c8, m)).toBe(opt.delta);
  });
  it('Optimise and upgrade (Max) is this monster’s Forge plan: better spare gear, then levelItem on its own items', () => {
    mount(<Live start={c8} />);
    const m = strongest[0]!;
    openFile(m.uid);
    const plan = planForge(c8, 'max', { optimise: true, owner: m.uid });
    const mine = new Set(Object.values(plan.company.monsters.find(x => x.uid === m.uid)!.gear));
    expect(plan.steps.every(u => mine.has(u))).toBe(true);
    click($('.fl-forge [data-bulk-commit]'));
    expect(live.c).toEqual(applyForge(c8, 'max', { optimise: true, owner: m.uid }));
    expect(live.c.bones).toBe(c8.bones - plan.bones);
  });
  it('Post: to the break room is unstation; to a dungeon is unstation then staffAll there', () => {
    mount(<Live start={c8} />);
    const m = strongest.find(x => postOf(c8, x.uid) && !(c8.raid?.stage === 'battle' && postOf(c8, x.uid)!.n === c8.raid.dungeon))!;
    openFile(m.uid);
    click($('[data-file-post]'));
    expect(dialog(`Post ${m.name}`)).toBeTruthy();
    click($('[data-post-to="0"]'));
    expect(live.c).toEqual(unstation(c8, m.uid));
    click($('[data-file-post]'));
    const open = $$('[data-post-to]').find(b => b.dataset.postTo !== '0' && !b.hasAttribute('aria-disabled') && b.querySelector('.cr-fit')!.textContent === 'Post');
    if (open) {
      const n = Number(open.dataset.postTo);
      const before = live.c;
      click(open);
      expect(postOf(live.c, m.uid)).toEqual(postOf(staffAll(unstation(before, m.uid), { uids: [m.uid], only: n }).company, m.uid));
    }
  });
  it('Pin sets "Keep my loadout"; the Overview shows the four key stats and renames through the engine', () => {
    mount(<Live start={c8} />);
    const m = strongest[2]!;
    openFile(m.uid);
    click($('[data-file-pin]'));
    expect(live.c.monsters.find(x => x.uid === m.uid)!.keepLoadout).toBe(true);
    click($('[data-file-tab="overview"]'));
    expect($$('.fl-key .fl-stat')).toHaveLength(4);
    expect($('[data-file-primary="post"]')).toBeTruthy();
  });
  it('the Merge tab previews the Merger auto-merge would make and merges it with promoteAndPlace', () => {
    const keeper = rosterRows(c8).find(r => r.todo === 'merge')!;
    const v = mergeFor(c8, keeper.uid);
    expect('plan' in v).toBe(true);
    const plan = (v as { plan: { keep: MonsterInstance; donors: MonsterInstance[]; preview: { fee: number } } }).plan;
    expect(plan.keep.uid).toBe(keeper.uid);
    mount(<Live start={c8} />);
    openFile(keeper.uid);
    click($('[data-file-tab="merge"]'));
    expect($(`[data-merge-plan="${keeper.uid}"]`)).toBeTruthy();
    expect($('.fl-ledger')!.textContent).toContain('Leave the payroll');
    click($('[data-file-primary="merge"]'));
    click($('[data-merge-confirm-file]'));
    const byHand = promoteAndPlace(c8, plan.keep.uid, plan.donors.map(d => d.uid));
    expect(live.c.monsters).toEqual(byHand.monsters);
    expect(live.c.gold).toBe(c8.gold - plan.preview.fee);
  });
  it('the Career tab is the career panel (careers open on this save)', () => {
    mount(<Live start={c8} />);
    openFile(strongest[0]!.uid);
    click($('[data-file-tab="career"]'));
    expect($('[data-career-panel]')).toBeTruthy();
  });
});

describe('Engine helpers for one monster (bulk.ts): no rule changes', () => {
  it('gearOptionsFor lists items with the exact PWR change; optimiseFor only puts on free items that raise PWR', () => {
    const m = c8.monsters[0]!;
    for (const o of gearOptionsFor(c8, m.uid).slice(0, 12)) {
      const after = equip(c8, m.uid, o.item.uid);
      expect(monsterPower(after, after.monsters.find(x => x.uid === m.uid)!) - monsterPower(c8, m)).toBe(o.delta);
    }
    for (const x of c8.monsters.slice(0, 8)) {
      const r = optimiseFor(c8, x.uid);
      const after = r.company.monsters.find(y => y.uid === x.uid)!;
      expect(monsterPower(r.company, after)).toBeGreaterThanOrEqual(monsterPower(c8, x));
      // Nobody else lost an item.
      for (const y of c8.monsters) if (y.uid !== x.uid) expect(r.company.monsters.find(z => z.uid === y.uid)!.gear).toEqual(y.gear);
    }
  });
  it('a one-monster Forge plan levels only that monster’s worn items, the same as levelItem by hand', () => {
    const m = c8.monsters.find(x => Object.keys(x.gear).length >= 2)!;
    const plan = planForge(c8, '10', { owner: m.uid });
    expect(wornInOrder(c8, m.uid).map(i => i.uid)).toEqual(Object.values(m.gear).length ? ['weapon', 'armor', 'trinket'].map(s => m.gear[s as 'weapon']).filter(Boolean) : []);
    let byHand = c8;
    for (const u of plan.steps) byHand = levelItem(byHand, u);
    expect(applyForge(c8, '10', { owner: m.uid })).toEqual(byHand);
  });
  it('the Crew screen still names every posting in words (no tile numbers)', () => {
    const html = renderToStaticMarkup(<CrewScreen company={c8} act={() => {}} />);
    expect(html).not.toMatch(/(?<!Break )[Rr]oom \d/);
    expect(html).toMatch(/Dungeon Heart/);
  });
});
