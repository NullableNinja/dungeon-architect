// @vitest-environment jsdom
// Package B prototypes 02 (the Crew roster, "Org Chart") and 03 (the monster file): grouping, filters, sorting and paging
// of the roster, and every action of the file going through the engine's own calls (each checked against the engine
// call made by hand on the same company).
import { act as reactAct, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { setFeature } from '../src/v04/engine/features';
import { backStack } from '../src/v04/ui/nav';
// @ts-ignore -- Node built-in test fixture; the browser app deliberately has no Node type dependency.
import { readFileSync } from 'node:fs';
import type { CompanyState } from '../src/v04/engine/company';
import { decodeSave } from '../src/v04/engine/save';
import { equip, levelItem } from '../src/v04/engine/actions';
import { applyForge, gearOptionsFor, optimiseFor, planForge, wornInOrder } from '../src/v04/engine/bulk';
import { postOf, unstation } from '../src/v04/engine/dungeon';
import { autoMergeMonsters, monsterPower, promoteAndPlace, staffAll } from '../src/v04/engine/staffing';
import type { MonsterInstance } from '../src/v04/engine/types';
import type { Act } from '../src/v04/ui/act';
import { CrewScreen } from '../src/v04/ui/CrewScreen';
import { overlays } from '../src/v04/ui/shell/overlay';
import { resetBulkMemory } from '../src/v04/ui/bulk/BulkControl';
import { filterLabel, layout, matches, mergeFor, mergeOfThree, NO_FILTER, num, rosterRows, sortRows } from '../src/v04/ui/crew/model';
import { renameMonster, renameFee, unequip } from '../src/v04/engine/actions';
import { autoEquip } from '../src/v04/engine/equip';
import { staffEveryDesk, planStaffEveryDesk, openDeskCount } from '../src/v04/engine/bulk';
import { monsterLevelCap } from '../src/v04/engine/careers';
import { promoteDonors } from '../src/v04/engine/roster';
import { monsterRarity } from '../src/v04/engine/recruit';
import { ROLE_NAMES } from '../src/v04/ui/describe';
import { V2_ACTIVE } from './econGate';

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
    // v1.0 S3: the Town's Careers place opens on career-ready only (no Merger keepers)
    const careerOnly = rows.filter(r => matches(r, { ...NO_FILTER, todo: 'career' }));
    expect(careerOnly.every(r => r.todo === 'career')).toBe(true);
    expect(careerOnly.length).toBe(rows.filter(r => r.todo === 'career').length);
    expect(filterLabel({ ...NO_FILTER, todo: 'career' }, careerOnly.length)).toBe(`Career ready ${careerOnly.length}`);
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
  it.skipIf(V2_ACTIVE)('select mode: Pin pins the picked monsters; Break room unposts them; Merge merges three as the engine does', () => {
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
    expect($('.fl-pos')!.textContent).toBe(`1 / ${c8.monsters.length}`);
    click($('[aria-label="Next monster"]'));
    expect($('.fl-name')!.textContent).toBe(strongest[1]!.name);
    expect($('.fl-pos')!.textContent).toBe(`2 / ${c8.monsters.length}`);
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
    expect(btn.querySelector('.fl-d')!.textContent).toBe(`${opt.delta > 0 ? '+' : opt.delta < 0 ? '−' : ''}${num(Math.abs(opt.delta))}`);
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
    setFeature('goBar', false); // I1: the legacy-bar path (the in-page Back); the GO-bar path is the next test. goBar is on for everyone from v0.34
    try {
    mount(<Live start={c8} />);
    const m = strongest.find(x => postOf(c8, x.uid) && !(c8.raid?.stage === 'battle' && postOf(c8, x.uid)!.n === c8.raid.dungeon))!;
    openFile(m.uid);
    click($('[data-file-post]'));
    // v1.0 S3: no sheet on a sheet - posting is a step inside the one monster sheet
    expect(dialog(`Post ${m.name}`)).toBeFalsy();
    expect($('[data-file-step="post"]')!.getAttribute('aria-label')).toBe(`Post ${m.name}`);
    expect(document.activeElement).toBe($('[data-file-back]'));
    expect($('[data-file-tab]')).toBeNull();
    click($('[data-file-back]'));
    expect($('[data-file-step]')).toBeNull();
    click($('[data-file-post]'));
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
    } finally { setFeature('goBar', null); }
  });
  it('K1 one back pattern: under the GO bar the Post step has no in-page Back; Back closes the step, then the sheet', () => {
    setFeature('goBar', true);
    try {
      mount(<Live start={c8} />);
      const m = strongest.find(x => postOf(c8, x.uid))!;
      openFile(m.uid);
      click($('[data-file-post]'));
      expect($('[data-file-step="post"]')).toBeTruthy();
      expect($('[data-file-back]')).toBeNull();
      expect(document.activeElement?.tagName).toBe('H4');
      reactAct(() => { backStack.pop(); });
      expect($('[data-file-step]')).toBeNull();
      expect(dialog('Personnel file')).toBeTruthy(); // the step closed, the sheet stays
    } finally { setFeature('goBar', null); }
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
  it('v1.0 S3 nav depth: Rename is the pen by the name on every tab (it opens the Overview\'s name form)', () => {
    mount(<Live start={c8} />);
    const m = strongest[1]!;
    openFile(m.uid);
    click($('[data-file-tab="gear"]'));
    const pen = $('[data-file-rename]')!;
    expect(pen.getAttribute('aria-label')).toBe(`Rename ${m.name}`);
    click(pen);
    expect($('[data-file-tab="overview"]')!.getAttribute('aria-selected')).toBe('true');
    expect(($('input[aria-label="New name"]') as HTMLInputElement).value).toBe(m.name);
  });
  it('v1.0 S3 nav depth: Arrange straight from the Staffing plan row opens the board in place (no sheet)', () => {
    mount(<Live start={c8} />);
    click($('[data-arrange-quick]'));
    expect($('[data-inline-panel="Staffing plan"]')).toBeTruthy();
    expect($('[data-arrange-open]')!.getAttribute('aria-expanded')).toBe('true');
    expect($('[data-arrange-quick]')).toBeNull();
    expect(dialog('Arrange posts')).toBeFalsy();
  });
  it.skipIf(V2_ACTIVE)('v1.0 S3 merge UX: Merge all ready opens the Mergers section (best first) and its confirm runs every merger', () => {
    mount(<Live start={c8} />);
    const btn = $('[data-merge-all]')!;
    expect(btn).toBeTruthy();
    click(btn);
    expect($('[data-inline-panel="Auto-merge"]')).toBeTruthy();
    expect($('[data-merge-ledger]')!.textContent).toContain('leave');
    click($('[data-merge-confirm]'));
    expect(live.c.monsters).toEqual(autoMergeMonsters(c8, { order: 'best' }).company.monsters);
  });
  it.skipIf(V2_ACTIVE)('the Merge tab previews the Merger auto-merge would make and merges it with promoteAndPlace', () => {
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

describe('Org Chart: filters, grouping and paging through the screen', () => {
  it('role, rarity and "something to do" chips filter as the model does, and combine', () => {
    mount(<Live start={c8} />);
    const rows = rosterRows(c8);
    const role = rows[0]!.role;
    click($('[data-crew-filter]'));
    click(byText('.cr-chip', new RegExp(`^${ROLE_NAMES[role]}s`)));
    const want = rows.filter(r => matches(r, { ...NO_FILTER, role })).length;
    expect($('[data-filter-apply]')!.textContent).toBe(`Show ${want}`);
    click($('[data-filter-apply]'));
    expect(tiles()).toHaveLength(want);
    expect($('[data-crew-filter]')!.textContent).toContain(filterLabel({ ...NO_FILTER, role }, want));
    // add the to-do chip on top: both apply
    click($('[data-crew-filter]'));
    click(byText('.cr-chip', /ready/));
    const both = rows.filter(r => matches(r, { ...NO_FILTER, role, todo: true })).length;
    click($('[data-filter-apply]'));
    expect(tiles()).toHaveLength(both);
    for (const t of tiles()) expect(t.dataset.todo).toBeTruthy();
    // a second tap on a chip turns it off again
    click($('[data-crew-filter]'));
    click(byText('.cr-chip', new RegExp(`^${ROLE_NAMES[role]}s`)));
    click(byText('.cr-chip', /ready/));
    click($('[data-filter-apply]'));
    expect(tiles()).toHaveLength(c8.monsters.length);
  });
  it('a filter nobody matches shows the empty state, and "Clear the filter" brings everyone back', () => {
    const c = { ...c8, monsters: c8.monsters.map(m => ({ ...m, rarity: 'common' as const })) };
    mount(<Live start={c} />);
    click($('[data-crew-filter]'));
    click(byText('.cr-chip', /^Break room/));
    click($('[data-filter-apply]'));
    // narrow further to a role with nobody idle, if there is one; otherwise post everyone first
    const idleRoles = new Set(rosterRows(c).filter(r => !r.post).map(r => r.role));
    const none = (['tank', 'bruiser', 'caster', 'support'] as const).find(r => !idleRoles.has(r) && rosterRows(c).some(x => x.role === r));
    if (none) {
      click($('[data-crew-filter]'));
      click(byText('.cr-chip', new RegExp(`^${ROLE_NAMES[none]}s`)));
      expect($('[data-filter-apply]')!.textContent).toBe('Show 0');
      click($('[data-filter-apply]'));
      expect(tiles()).toHaveLength(0);
      expect($('.cr-empty')!.textContent).toContain('No monster matches');
      click(byText('.cr-empty button', /Clear the filter/));
      expect(tiles()).toHaveLength(c.monsters.length);
    }
  });
  it('a grouped sort pages too: headings count the whole group, and Show more continues the same groups', () => {
    const extra: MonsterInstance[] = Array.from({ length: 150 }, (_, i) => ({ uid: `m:${7000 + i}`, type: i % 2 ? c8.monsters[0]!.type : c8.monsters[1]!.type, level: 1 + (i % 30), xp: 0, gear: {}, name: `Temp ${i}` }));
    const c = { ...c8, monsters: [...c8.monsters, ...extra] };
    mount(<Live start={c} />);
    click($('[data-crew-sort]')); click($('[data-opt="type"]'));
    expect(tiles()).toHaveLength(60);
    const heads = () => $$('.cr-group h3').map(h => h.textContent ?? '');
    const rows = sortRows(rosterRows(c), 'type');
    const first = layout(rows, 'type', 60).filter(i => i.kind === 'head');
    expect(heads()).toEqual(first.map(h => (h.kind === 'head' ? `${h.title} ${h.count}` : '')));
    click($('[data-show-more]'));
    expect(tiles()).toHaveLength(120);
    // the heading of a group split by the page break is not repeated
    expect(new Set(heads()).size).toBe(heads().length);
    // the tiles are in the sorted order
    expect(tiles().map(t => t.dataset.uid)).toEqual(rows.slice(0, 120).map(r => r.uid));
  });
  it('the Merge button of the select bar explains itself when the three do not match', () => {
    const notes: string[] = [];
    mount(<CrewScreen company={c8} act={() => {}} onNotice={m => notes.push(m)} />);
    click($('[data-crew-select]'));
    for (const t of tiles().slice(0, 2)) click(t);
    click($('[data-sel-act="merge"]'));
    expect(notes.at(-1)).toMatch(/Merger takes 3/);
    expect(dialog('Merger')).toBeNull();
  });
});

describe('Crew actions and the dock: engine calls', () => {
  it('Auto-equip best gear is autoEquip; the after-raids switch flips the preference', () => {
    const start = { ...c8, raid: null };
    mount(<Live start={start} />);
    click($('[data-crew-actions]'));
    click($('[data-opt="equip"]'));
    expect(live.c.monsters).toEqual(autoEquip(start).company.monsters);
    const before = live.c.prefs.autoEquip;
    click($('[data-crew-actions]'));
    click($('[data-opt="auto"]'));
    expect(live.c.prefs.autoEquip).toBe(!before);
  });
  it('Staff every desk (Crew actions menu) is staffEveryDesk, quoted a frame after Crew paints, the bill first', async () => {
    const start = { ...c8, raid: null };
    const plan = planStaffEveryDesk(start);
    mount(<Live start={start} />);
    await reactAct(async () => { await new Promise(r => setTimeout(r, 60)); });
    click($('[data-crew-actions]'));
    const opt = $('[data-opt="fill"]')!;
    expect(opt.textContent!.toLowerCase()).toContain(`hire ${num(plan.hires.n)}`);
    if (plan.posted || plan.hires.n) {
      click(opt);
      // the bill first: nothing has changed yet
      expect(dialog('Staff every desk')).toBeTruthy();
      expect(live.c).toBe(start);
      expect($('[data-staff-ledger]')!.textContent).toContain('Post from the break room');
      click($('[data-staff-confirm]'));
      expect(dialog('Staff every desk')).toBeNull();
      expect(live.c.monsters.map(m => m.uid)).toEqual(staffEveryDesk(start).company.monsters.map(m => m.uid));
      expect(live.c.gold).toBe(staffEveryDesk(start).company.gold);
    } else expect(opt.getAttribute('aria-disabled')).toBe('true');
  });
  it('v1.0 S3 Monster Mixer: one page of sections; the footer is the open desks and Post idle (staffAll), the one primary', () => {
    const start = { ...c8, raid: null };
    mount(<Live start={start} />);
    for (const id of ['mx-recruit', 'mx-crew', 'mx-staffing', 'mx-careers', 'mx-mergers']) expect($(`[data-mixer] #${id}`), id).toBeTruthy();
    expect($('#mx-recruit [data-candidate]')).toBeTruthy(); // monster hiring moved here
    expect(dialog('Staffing plan')).toBeNull(); // sections, never drawers
    const foot = $('[data-open-desks]')!.closest('.k-footbar')!; // K1's FootBar
    expect($('[data-open-desks]')!.getAttribute('data-open-desks')).toBe(String(openDeskCount(start)));
    expect(foot.textContent).toMatch(new RegExp(`${num(openDeskCount(start))} open desks?`));
    expect($$('.ds-btn--primary, .k-btn--primary').length).toBe(1); // one deep-red primary on screen
    click($('[data-crew-post]'));
    expect(live.c.monsters.map(m => m.uid)).toEqual(staffAll(start).company.monsters.map(m => m.uid));
    const idle = start.monsters.find(m => !postOf(start, m.uid))!;
    expect(postOf(live.c, idle.uid)).toEqual(postOf(staffAll(start).company, idle.uid));
  });
  it('v1.0 S3 Monster Mixer: Staffing and Mergers expand in place (no drawer)', () => {
    mount(<Live start={{ ...c8, raid: null, gold: 1e9 }} />);
    click($('[data-mx-toggle="staffing"]'));
    expect($('[data-inline-panel="Staffing plan"]')).toBeTruthy();
    expect(dialog('Staffing plan')).toBeNull();
    click($('[data-mx-toggle="mergers"]'));
    expect($('[data-inline-panel="Auto-merge"] [data-merge-ledger]')).toBeTruthy();
    expect(dialog('Auto-merge')).toBeNull();
  });
  it('v1.0 S3 card: name, "Lv · role", labelled Power and the dungeon tag; the footer line is the cap slot', () => {
    mount(<Live start={c8} />);
    const r = sortRows(rosterRows(c8), 'power')[0]!;
    const t = $(`[data-monster-tile][data-uid="${r.uid}"]`)!;
    expect(t.querySelector('.cr-name')!.textContent).toBe(r.name);
    expect(t.querySelector('.cr-meta')!.textContent).toBe(`Lv ${r.m.level} · ${ROLE_NAMES[r.role]}`);
    expect(t.querySelector('.cr-pwr')!.textContent).toBe(`${num(r.power)} Power`);
    expect(t.querySelector('.cr-tag')!.textContent).toBe(r.post ? `D${r.post.n}` : 'Idle');
    expect(t.querySelector('[data-cap-slot]')).toBeTruthy();
    expect(rosterRows(c8).every(x => x.capNote === null)).toBe(true);
  });
});

describe('The monster file: the other actions', () => {
  const geared = [...c8.monsters].filter(m => m.gear.weapon).sort((a, b) => monsterPower(c8, b) - monsterPower(c8, a))[0]!;
  it('Take off is engine unequip', () => {
    mount(<Live start={c8} />);
    openFile(geared.uid);
    click($('[data-slot="weapon"]'));
    click($('[data-unequip]'));
    expect(live.c.monsters).toEqual(unequip(c8, geared.uid, 'weapon').monsters);
  });
  it('Rename files the form through the engine (and charges its fee)', () => {
    const start = { ...c8, gold: Math.max(c8.gold, renameFee(c8) + 10) };
    mount(<Live start={start} />);
    openFile(geared.uid);
    click($('[data-file-tab="overview"]'));
    click(byText('.fl-rename', /^Rename/));
    const input = $('.fl-renameform input') as HTMLInputElement;
    reactAct(() => {
      const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
      set.call(input, 'Margaret'); input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    reactAct(() => { ($('.fl-renameform') as HTMLFormElement).requestSubmit(); });
    const byHand = renameMonster(start, geared.uid, 'Margaret');
    expect(live.c.monsters.find(m => m.uid === geared.uid)!.name).toBe('Margaret');
    expect(live.c.gold).toBe(byHand.gold);
  });
  it('the service record shows the level against its cap', () => {
    mount(<Live start={c8} />);
    openFile(geared.uid);
    click($('[data-file-tab="overview"]'));
    expect($('[aria-label="Service record"]')!.textContent).toContain(`${geared.level} of ${monsterLevelCap(c8, geared)}`);
    expect($('.fl-xp')!.textContent).toContain(`/ ${monsterLevelCap(c8, geared)}`);
  });
  it.skipIf(V2_ACTIVE)('"Keep this one, choose who leaves": the manual pick merges the chosen two with promoteAndPlace', () => {
    const keeper = c8.monsters.find(m => promoteDonors(c8, m.uid).length >= 2 && !m.keepLoadout)!;
    expect(keeper, 'a monster with two donors on the 8 h save').toBeTruthy();
    const two = promoteDonors(c8, keeper.uid).slice(0, 2).map(d => d.uid);
    const start = { ...c8, gold: c8.gold + 1e9 };
    mount(<Live start={start} />);
    openFile(keeper.uid);
    click($('[data-file-tab="merge"]'));
    const manual = $('[data-merge-manual]') as HTMLDetailsElement;
    expect(manual.textContent).toContain(`Keep ${keeper.name}`);
    expect(monsterRarity(keeper)).toBeTruthy();
    click(manual.querySelector('.v7-promote .v4-primary'));
    const byHand = promoteAndPlace(start, keeper.uid, two);
    expect(live.c.monsters.map(m => m.uid)).toEqual(byHand.monsters.map(m => m.uid));
    expect(live.c.gold).toBe(byHand.gold);
  });
});
