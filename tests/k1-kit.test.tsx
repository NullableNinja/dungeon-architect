// @vitest-environment jsdom
// K1 (doc 78 §1.5): the Redesign v2 kit in React. A story test: every gallery screen renders without errors, and each
// component keeps the contract rooms rely on (classes the v2 CSS styles, accessible names, aria state, callbacks).
import { act as rAct, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  Chip, DetailPanel, FootBar, ItemTile, KitBar, KitButton, KitDefend, LockChip, NextCard, PaperTabs, PlaceCard, PortraitCard, RARITY, ReadyCard, SoftWallLine,
  StreetArrow, TitleBar, WalletPill,
} from '../src/v04/ui/kit';
import { KitGallery, KIT_SCREENS } from '../src/v04/ui/kit/KitGallery';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
afterEach(() => { document.body.innerHTML = ''; });

function mount(node: ReactNode) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = createRoot(host);
  rAct(() => root.render(node));
  return host;
}
const click = (el: Element | null) => rAct(() => { (el as HTMLElement).click(); });

describe('K1 kit gallery (story test)', () => {
  for (const screen of KIT_SCREENS) {
    it(`renders the ${screen} screen with no console errors`, () => {
      const err = vi.spyOn(console, 'error').mockImplementation(() => {});
      const host = mount(<KitGallery screen={screen} />);
      expect(host.textContent!.length).toBeGreaterThan(20);
      expect(err).not.toHaveBeenCalled();
      err.mockRestore();
    });
  }
  it('the mock rebuilds sit in the live shell frame (header, panel, five-slot bar)', () => {
    const host = mount(<KitGallery screen="gear" />);
    expect(host.querySelector('main.v4-app.ds-app > header.ds-hud')).toBeTruthy();
    expect(host.querySelector('main.ds-app > .v4-content')).toBeTruthy();
    const bar = host.querySelector('nav.ds-bar5')!;
    expect([...bar.querySelectorAll('.ds-tab > span:not(.ds-badge)')].map(s => s.textContent)).toEqual(['Town', 'Dungeons', 'Crew', 'HQ']);
    expect(bar.children[2]!.querySelector('.ds-defend')!.textContent).toContain('Defend');
  });
});

describe('K1 kit components', () => {
  it('ItemTile: level, rarity letter, wearer corner, selected state and a full accessible name', () => {
    const onClick = vi.fn();
    const host = mount(<ItemTile art="bow.webp" level={21} rarity="mythic" name="Performance Bow" wearer="w.webp" wearerName="Rivet" selected onClick={onClick} />);
    const b = host.querySelector('button.k-tile.k-tile--item')!;
    expect(b.getAttribute('aria-pressed')).toBe('true');
    expect(b.getAttribute('aria-label')).toBe('Performance Bow, Mythic, level 21, worn by Rivet');
    expect(b.querySelector('.k-tile-lv')!.textContent).toBe('Lv 21');
    expect(b.querySelector('.k-rar')!.textContent).toBe('M');
    expect(b.querySelector('.k-wearer img')).toBeTruthy();
    expect((b as HTMLElement).style.getPropertyValue('--rc')).toBe(RARITY.mythic.color);
    click(b); expect(onClick).toHaveBeenCalledOnce();
  });
  it('every rarity has a distinct letter (colour is never alone)', () => {
    const letters = Object.values(RARITY).map(r => r.letter);
    expect(new Set(letters).size).toBe(letters.length);
  });
  it('PortraitCard: name, meta, power in teal, foot; idle and selection', () => {
    const host = mount(<PortraitCard art="m.webp" tag="D13" name="Rivet" meta="Lv 26 · Tank" power="30.0K" foot="Idle" idle selected={false} />);
    const c = host.querySelector('.k-pcard')!;
    expect(c.classList.contains('is-idle')).toBe(true);
    expect(c.getAttribute('aria-pressed')).toBe('false');
    expect(c.querySelector('.k-pcard-tag')!.textContent).toBe('D13');
    expect(c.querySelector('.k-pcard-pow')!.textContent).toBe('30.0K Power');
  });
  it('KitButton: deep-red primary with a caption; a reason disables it but keeps it focusable and says why', () => {
    const onClick = vi.fn();
    const host = mount(<><KitButton variant="primary" sub="44 gold" onClick={onClick}>Upgrade</KitButton><KitButton variant="outline" reason="Nothing to equip" onClick={onClick}>Equip best</KitButton></>);
    const [primary, blocked] = [...host.querySelectorAll('button')];
    expect(primary!.className).toContain('k-btn--primary');
    expect(primary!.querySelector('.k-btn-sub')!.textContent).toBe('44 gold');
    click(primary!); expect(onClick).toHaveBeenCalledOnce();
    expect(blocked!.getAttribute('aria-disabled')).toBe('true');
    expect(blocked!.hasAttribute('disabled')).toBe(false);
    expect(document.getElementById(blocked!.getAttribute('aria-describedby')!)!.textContent).toBe('Nothing to equip');
    click(blocked!); expect(onClick).toHaveBeenCalledOnce();
  });
  it('PaperTabs: one selected tab, roving tabindex, arrows move the selection', () => {
    const onChange = vi.fn();
    const host = mount(<PaperTabs label="Gear" value="inv" onChange={onChange} items={[{ id: 'inv', label: 'Inventory' }, { id: 'forge', label: 'Forge' }, { id: 'treasury', label: 'Treasury' }]} />);
    const tabs = [...host.querySelectorAll('[role="tab"]')];
    expect(tabs.map(t => t.getAttribute('aria-selected'))).toEqual(['true', 'false', 'false']);
    expect(tabs.map(t => t.getAttribute('tabindex'))).toEqual(['0', '-1', '-1']);
    rAct(() => { host.querySelector('[role="tablist"]')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true })); });
    expect(onChange).toHaveBeenCalledWith('treasury');
    click(tabs[1]!); expect(onChange).toHaveBeenLastCalledWith('forge');
  });
  it('Chip: pressed state; a menu chip opens a list instead', () => {
    const host = mount(<><Chip pressed>All</Chip><Chip menu>Rarity</Chip></>);
    const [all, menu] = [...host.querySelectorAll('button')];
    expect(all!.getAttribute('aria-pressed')).toBe('true');
    expect(menu!.hasAttribute('aria-pressed')).toBe(false);
    expect(menu!.getAttribute('aria-haspopup')).toBe('listbox');
  });
  it('DetailPanel: name, rarity meta, before → after stat rows, affix, one action', () => {
    const host = mount(<DetailPanel art="bow.webp" rarity="mythic" name="Performance Bow" titleId="t" meta="Mythic · Lv 21"
      stats={[{ label: 'ATK', from: '+99', to: '+102' }, { label: 'SPD', from: '+69', to: '+60', tone: 'down' }]} affix="Affix +20 SPD" action={<KitButton variant="primary">Upgrade</KitButton>} />);
    const d = host.querySelector('section.k-detail')!;
    expect(d.getAttribute('aria-labelledby')).toBe('t');
    expect(d.querySelector('h2')!.textContent).toBe('Performance Bow');
    const rows = [...d.querySelectorAll('.k-statrow')];
    expect(rows).toHaveLength(2);
    expect(rows[0]!.querySelector('.k-up')!.textContent).toBe('+102');
    expect(rows[1]!.querySelector('.k-down')!.textContent).toBe('+60');
    expect(d.querySelector('.k-affix')!.textContent).toBe('Affix +20 SPD');
    expect(d.querySelectorAll('.k-detail-act button')).toHaveLength(1);
  });
  it('FootBar, PlaceCard, StreetArrow and TitleBar carry their named actions', () => {
    const go = vi.fn(), back = vi.fn(), next = vi.fn();
    const host = mount(<>
      <FootBar count="72" label="empty posts"><KitButton variant="primary">Fill every post</KitButton></FootBar>
      <PlaceCard name="Tavern" line="3 candidates" onGo={go} titleId="p" />
      <StreetArrow dir="next" label="Next place: Treasury" onClick={next} />
      <TitleBar back="Town" onBack={back} title="Gear" />
    </>);
    expect(host.querySelector('.k-footcount')!.textContent).toBe('72 empty posts');
    click(host.querySelector('.k-place .k-btn--primary')); expect(go).toHaveBeenCalledOnce();
    click(host.querySelector('[aria-label="Next place: Treasury"]')); expect(next).toHaveBeenCalledOnce();
    click(host.querySelector('[aria-label="Back to Town"]')); expect(back).toHaveBeenCalledOnce();
  });
  it('WalletPill: the whole pill opens the wallet; the + can be turned off (LANGUAGE §6b)', () => {
    const open = vi.fn();
    const host = mount(<><WalletPill currency="gold" icon="g.webp" value="702.7K" label="Gold 702.7K. Open the wallet" onOpen={open} /><WalletPill icon="s.webp" value="2" label="Souls 2" onOpen={open} plus={false} /></>);
    const [gold, souls] = [...host.querySelectorAll('button.ds-coin')];
    expect(gold!.querySelector('.ds-coin-plus')).toBeTruthy();
    expect(souls!.querySelector('.ds-coin-plus')).toBeNull();
    click(gold!); expect(open).toHaveBeenCalledOnce();
  });
  it('KitBar: five slots with Defend in the middle; the active tab is aria-current; a blocked Defend does not fire', () => {
    const onGo = vi.fn(), defend = vi.fn();
    const host = mount(<KitBar active="crew" onGo={onGo} tabs={[{ id: 'town', label: 'Town', icon: 'a' }, { id: 'dungeons', label: 'Dungeons', icon: 'b' }, { id: 'crew', label: 'Crew', icon: 'c' }, { id: 'hq', label: 'HQ', icon: 'd' }]}
      defend={<KitDefend status="Risky" blocked onDefend={defend} />} />);
    const slots = [...host.querySelector('nav')!.children];
    expect(slots).toHaveLength(5);
    expect(slots[2]!.querySelector('.ds-defend svg')).toBeTruthy();
    expect(host.querySelector('[aria-current="page"]')!.textContent).toBe('Crew');
    click(host.querySelector('[data-bar="hq"]')); expect(onGo).toHaveBeenCalledWith('hq');
    click(host.querySelector('.ds-defend')); expect(defend).not.toHaveBeenCalled();
  });
  it('economy placeholders: soft-wall line, lock chip, Ready card (until E1b selectors land)', () => {
    const go = vi.fn();
    const host = mount(<><SoftWallLine hours="2 h" dungeon={4} mult={12} /><LockChip what="Rare unlocks at" dungeon={5} /><LockChip what="Level cap 30" dungeon={3} />
      <ReadyCard dungeon={4} onGo={go} /><NextCard done title="A good place to stop." /></>);
    expect(host.querySelector('.k-softwall')!.textContent).toBe('Each level now takes ~2 h · Dungeon 4 pays ×12');
    expect([...host.querySelectorAll('.k-lockchip')].map(l => l.textContent)).toEqual(['Rare unlocks at Dungeon 5', 'Level cap 30 · Dungeon 3']);
    const ready = host.querySelector('.k-next.k-ready')!;
    expect(ready.textContent).toContain('Ready for Dungeon 4');
    click(ready); expect(go).toHaveBeenCalledOnce();
    expect(host.querySelector('.k-next.is-done')!.textContent).toContain('All caught up');
  });
});
