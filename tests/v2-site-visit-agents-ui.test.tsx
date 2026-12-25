// @vitest-environment jsdom
// Competitor Analysis v2 P8 (docs/58 §5, §13.1): the Field Agents page on the screen. Choose an agent opens the agent's
// file with the paper doll, the applicants and the 16-slot roster; recruiting fills a slot; a kit slot opens the Field
// Kit sheet (in the overlay queue) with Auto-equip best and Merge all; the Album opens; Send goes as the roster agent,
// with the Chaperone in the fight. axe clean.
import { act as reactAct, type ReactElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import axe from 'axe-core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { newDungeon } from '../src/v04/engine/dungeon';
import { pickAppearance } from '../src/v04/engine/appearances';
import { deptAt } from '../src/v04/engine/siteVisit';
import { addItems, rosterOf } from '../src/v04/engine/siteVisitAgents';
import { SiteVisitScreen } from '../src/v04/ui/siteVisit/SiteVisitScreen';
import { overlays } from '../src/v04/ui/shell/overlay';
import type { Act } from '../src/v04/ui/act';
import type { ClassId } from '../src/v04/engine/types';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const AXE_RULES = ['aria-allowed-attr', 'aria-allowed-role', 'aria-prohibited-attr', 'aria-required-children', 'aria-required-parent', 'aria-valid-attr-value',
  'button-name', 'label', 'list', 'listitem', 'nested-interactive', 'duplicate-id-aria', 'aria-dialog-name', 'image-alt', 'role-img-alt', 'link-name'];
const axeNow = async () => { vi.useRealTimers(); try { return (await axe.run(document.body, { runOnly: { type: 'rule', values: AXE_RULES }, resultTypes: ['violations'] })).violations.map(v => `${v.id}: ${v.nodes.map(n => n.target.join(' ')).join(' | ')}`); } finally { vi.useFakeTimers(); } };
function at(seed: string): CompanyState {
  const c = newCompany(seed);
  const done = [1, 2, 3].map(n => ({ ...(n === 1 ? c.dungeons[0]! : newDungeon(c.seed, n, 0)), cleared: true }));
  const album = Object.fromEntries((['knight', 'mage', 'rogue'] as ClassId[]).map(cls => [pickAppearance(cls, `${seed}:${cls}`), 2]));
  const base: CompanyState = { ...c, dungeons: [...done, { ...newDungeon(c.seed, 4, 0), raidsWon: 3 }], album, seen: ['orientation', 'forks', 'cards', 'unlocks:baseline'] };
  const d = deptAt(base, 0)!;
  return { ...base, siteVisits: addItems(d, [{ d: 'kit_stapler', g: 1 }, { d: 'kit_stapler', g: 1 }, { d: 'kit_stapler', g: 1 }, { d: 'kit_jacket', g: 1 }, { d: 'kit_mug', g: 1 }], 'ui') };
}
let host: HTMLDivElement, root: Root;
beforeEach(() => { host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); window.localStorage.clear(); overlays.reset(); });
afterEach(() => { reactAct(() => root.unmount()); host.remove(); document.body.innerHTML = ''; vi.useRealTimers(); window.localStorage.clear(); overlays.reset(); });
function screen(start: CompanyState) {
  window.localStorage.setItem('dungeon-architect:site-visit:prefs', JSON.stringify({ auto: false, speed: 1 }));
  let c = start;
  const act: Act = fn => { c = fn(c); render(); };
  const view = (x: CompanyState): ReactElement => <SiteVisitScreen company={x} act={act} onClose={() => {}} />;
  const render = () => reactAct(() => root.render(view(c)));
  render();
  return { get: () => c };
}
const q = <T extends Element = HTMLElement>(sel: string) => document.querySelector<T & HTMLElement>(sel);
const click = (el: Element | null) => reactAct(() => { (el as HTMLElement).click(); });

describe('the Field Agents page (docs/58 §5, §13.1)', () => {
  it('recruit, dress the paper doll, open the Album, and send the agent with a Chaperone', async () => {
    vi.useFakeTimers();
    overlays.request('sheet:hq-company', 'sheet');
    const s = screen(at('ui-agents'));
    click(q('.sv-pin[data-pin="1"]'));
    click(q('[data-choose-agent]'));
    expect(document.querySelectorAll('[data-roster-slot]')).toHaveLength(16);
    expect(document.querySelectorAll('[data-applicant]')).toHaveLength(3);
    expect(q('[data-applicant-file]')).toBeTruthy();
    expect(await axeNow()).toEqual([]);
    click(q('[data-recruit]'));
    expect(rosterOf(s.get().siteVisits)).toHaveLength(1);
    const file = q('[data-agent-file]')!;
    expect(file.querySelector('[data-perk]')!.textContent!.length).toBeGreaterThan(10);
    expect(file.querySelectorAll('.sv-slot')).toHaveLength(5); // four kit slots and the Chaperone
    expect(q('[data-field-rating] b')!.textContent).toMatch(/\d/);
    // The Weapon slot: three staplers merge into a Rare one; Auto-equip puts the best on.
    click(q('[data-slot="weapon"]'));
    expect(q('[data-sheet="kit"]')).toBeTruthy();
    expect(overlays.isShown('sv:kit')).toBe(true);
    click(q('[data-merge-all]'));
    expect(s.get().siteVisits!.items!.filter(i => i.d === 'kit_stapler').map(i => i.g)).toEqual([2]);
    click(q('[data-auto-equip]'));
    const a = rosterOf(s.get().siteVisits)[0]!;
    expect(Object.keys(a.kit ?? {}).sort()).toEqual(['armour', 'trinket', 'weapon']);
    expect(await axeNow()).toEqual([]);
    click(q('[data-sheet="kit"] [data-primary]'));
    expect(q('[data-slot="weapon"]')!.dataset.grade).toBe('2');
    // The Album.
    click(q('[data-album]'));
    expect(q('[data-sheet="album"]')).toBeTruthy();
    expect(document.querySelectorAll('[data-page]')).toHaveLength(8);
    expect(await axeNow()).toEqual([]);
    click(q('[data-sheet="album"] [data-primary]'));
    // Send them.
    click(q('[data-start-visit]'));
    const v = s.get().siteVisit!;
    expect(v.agent.card).toBe(a.card);
    expect(v.chaperone).toMatchObject({ type: 'slime_intern' });
    expect(v.owned.kit_stapler).toBe(2);
  }, 30_000);
});
